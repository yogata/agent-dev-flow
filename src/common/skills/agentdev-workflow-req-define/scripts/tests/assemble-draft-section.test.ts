import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  ASSEMBLY_CHECKER,
  assembleDraftSection,
  findTargetAreaHeadings,
  headingMatchesTarget,
} from "../src/assemble-draft-section.ts";

describe("heading matching", () => {
  test("uses exact heading text only", () => {
    expect(headingMatchesTarget("目的", "目的")).toBe(true);
    expect(headingMatchesTarget("目的と背景", "目的")).toBe(false);
    expect(findTargetAreaHeadings("## 目的", "## 目的\n\n### 目的と背景\n")).toHaveLength(1);
  });
});

describe("assembleDraftSection replace", () => {
  const original = "# Doc\n\n## Target\n\nold phrase\nkeep this\n\n## Other\nuntouched\n";

  test("replaces only the expected text in the exact target section", () => {
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.assembled_content).toBe(original.replace("old phrase", "new phrase"));
    expect(result.replaced_count).toBe(1);
    expect(result.diff_summary.hunks[0]?.before).toEqual(["old phrase"]);
    expect(result.evidence.target_content_sha256).toHaveLength(64);
    expect(result.checks.pre.every((check) => check.ok)).toBe(true);
    expect(result.checks.post.every((check) => check.ok)).toBe(true);
  });

  test("rejects a missing target heading", () => {
    const result = assembleDraftSection({
      operation: "replace", target_file: "doc.md", target_area: "Missing",
      old_text: "old phrase", new_text: "new phrase",
    }, original);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("not found");
  });

  test("rejects ambiguous headings", () => {
    const result = assembleDraftSection({
      operation: "replace", target_file: "doc.md", target_area: "Target",
      old_text: "old phrase", new_text: "new phrase",
    }, `${original}\n## Target\nsecond\n`);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("ambiguous");
  });

  test("detects level-mixed duplicate headings without interpreting order", () => {
    const result = assembleDraftSection({
      operation: "replace", target_file: "doc.md", target_area: "## Target",
      old_text: "old phrase", new_text: "new phrase",
    }, `${original}\n### Target\nmisplaced\n`);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toContain("ambiguous");
      expect(result.match_count).toBe(2);
      expect(result.checks.pre[0]?.detail).toContain("matches: 2");
    }
  });

  test("rejects an unexpected old-text count", () => {
    const result = assembleDraftSection({
      operation: "replace", target_file: "doc.md", target_area: "Target",
      old_text: "keep", new_text: "changed", expected_old_count: 2,
    }, original);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("count");
  });
});

describe("assembleDraftSection append", () => {
  test("appends to the exact anchor section without altering other content", () => {
    const original = "# Doc\n\n## Target\n\nbody\n\n## Other\nother body\n";
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Target", content: "new item",
    }, original);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.assembled_content).toBe("# Doc\n\n## Target\n\nbody\n\nnew item\n\n## Other\nother body\n");
    expect(result.replaced_count).toBe(1);
    expect(result.checks.post.every((check) => check.ok)).toBe(true);
  });

  test("rejects an incorrect append anchor", () => {
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Missing", content: "new item",
    }, "## Target\nbody\n");

    expect(result.ok).toBe(false);
  });
});

describe("assembly evidence", () => {
  const original = "# Doc\n\n## Target\n\nold phrase\nkeep this\n\n## Other\nuntouched\n";

  test("identifies the checker, version, settings, and result-affecting references", () => {
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");
    if (!result.ok) throw new Error("expected success");

    expect(result.evidence.checker).toEqual(ASSEMBLY_CHECKER);
    expect(result.evidence.result_affecting_references.heading_match_rule).toContain("search-target-area.ts");
    expect(result.evidence.result_affecting_references.scan_scope).toContain("target section");
  });

  test("records pre/post check summary and compact diff in the evidence", () => {
    const result = assembleDraftSection({
      operation: "append",
      target_file: "doc.md",
      anchor: "Target",
      content: "new item",
    }, original, "2026-01-01T00:00:00.000Z");
    if (!result.ok) throw new Error("expected success");

    expect(result.evidence.checks_summary.pre.all_ok).toBe(true);
    expect(result.evidence.checks_summary.post.all_ok).toBe(true);
    expect(result.evidence.checks_summary.pre.count).toBe(result.checks.pre.length);
    expect(result.evidence.checks_summary.post.count).toBe(result.checks.post.length);
    expect(result.evidence.diff_compact.added).toBe(result.diff_summary.added);
    expect(result.evidence.diff_compact.removed).toBe(result.diff_summary.removed);
    expect(result.evidence.diff_compact.changed_lines_count).toBe(result.diff_summary.changed_lines_count);
  });

  test("keeps the checker version in sync with the package version", () => {
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf-8")) as { version: string };
    const checkerVersion: string = ASSEMBLY_CHECKER.version;
    expect(checkerVersion).toBe(pkg.version);
  });

  test("does not carry raw assembled content into the evidence", () => {
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");
    if (!result.ok) throw new Error("expected success");

    expect(JSON.stringify(result.evidence)).not.toContain("old phrase");
    expect(JSON.stringify(result.evidence)).not.toContain("new phrase");
  });

  test("records the code-fence scan rule in result-affecting references", () => {
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");
    if (!result.ok) throw new Error("expected success");

    expect(result.evidence.result_affecting_references.heading_match_rule).toContain("code-fence");
  });
});

describe("code fence awareness (見出し検出と節境界判定の双方へ適用)", () => {
  test("keeps the section scope across a closed fence containing a heading-like line", () => {
    const original = [
      "# Doc",
      "",
      "## Target",
      "",
      "```bash",
      "## Fake",
      "echo run",
      "```",
      "",
      "old phrase",
      "",
      "## Other",
      "untouched",
      "",
    ].join("\n");
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.evidence.check_scope.end_line).toBe(original.split("\n").indexOf("## Other"));
    expect(result.assembled_content).toBe(original.replace("old phrase", "new phrase"));
    expect(result.checks.pre.every((check) => check.ok)).toBe(true);
    expect(result.checks.post.every((check) => check.ok)).toBe(true);
  });

  test("keeps the section scope when the fence is unclosed (ファイル末尾まで内側)", () => {
    const original = [
      "# Doc",
      "",
      "## Target",
      "",
      "```",
      "## Fake",
      "echo run",
      "",
      "old phrase",
      "",
      "## Other",
      "untouched",
      "",
    ].join("\n");
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.evidence.check_scope.end_line).toBe(original.split("\n").length);
    expect(result.assembled_content).toBe(original.replace("old phrase", "new phrase"));
  });

  test("does not match a target heading inside a code fence", () => {
    const content = "## Target\n\n```\n## Target\n```\n";
    expect(findTargetAreaHeadings("Target", content)).toHaveLength(1);
  });
});

describe("HTML comment awareness (見出し検出と節境界判定の双方へ適用)", () => {
  test("does not match a target heading inside an HTML comment", () => {
    const content = "## Target\n\n<!--\n## Target\n-->\n";
    expect(findTargetAreaHeadings("Target", content)).toHaveLength(1);
  });

  test("keeps the section scope across a multi-line comment containing a heading-like line", () => {
    const original = [
      "# Doc",
      "",
      "## Target",
      "",
      "<!--",
      "```",
      "## Fake",
      "note text",
      "-->",
      "",
      "old phrase",
      "",
      "## Other",
      "untouched",
      "",
    ].join("\n");
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.evidence.check_scope.end_line).toBe(original.split("\n").indexOf("## Other"));
    expect(result.assembled_content).toBe(original.replace("old phrase", "new phrase"));
  });

  test("matches a heading whose trailing HTML comment is stripped before comparison", () => {
    const content = "## 目的 <!-- 注釈 -->\n\nbody\n";
    const matches = findTargetAreaHeadings("目的", content);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.heading).toBe("## 目的 <!-- 注釈 -->");
  });
});

describe("parent/child duplicate headings (適用順に依存せず停止)", () => {
  test("holds append when parent and child share the same anchor text", () => {
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Target", content: "new item",
    }, "## Target\nparent\n### Target\nchild\n");
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("ambiguous anchor was accepted");
    expect(result.reason).toContain("ambiguous");
    expect(result.match_count).toBe(2);
  });

  test("holds assembly when a child heading duplicates the parent text inside its section", () => {
    const original = "# Doc\n\n## Target\n\n### Target\nchild body\n\nparent body\n\n## Other\nuntouched\n";
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "parent body",
      new_text: "replaced body",
    }, original);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toContain("ambiguous");
      expect(result.match_count).toBe(2);
    }
  });
});

describe("empty content handling (空content)", () => {
  test("rejects an append with empty content without assembling", () => {
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Target", content: "",
    }, "# Doc\n\n## Target\n\nbody\n");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("non-empty");
  });

  test("rejects an append with whitespace-only content", () => {
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Target", content: "   \n  ",
    }, "# Doc\n\n## Target\n\nbody\n");

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toContain("non-empty");
  });
});

describe("CRLF preservation (対象外原文の byte 保全)", () => {
  test.each(["\n", "\r\n"])("appends after a final line without an EOL using %j separators", (eol) => {
    const original = ["# Doc", "", "## Target", "body"].join(eol);
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Target", content: "new item",
    }, original);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.reason);
    expect(result.assembled_content).toBe(original + eol + eol + "new item" + eol + eol);
  });

  test("keeps mixed EOLs and a multiline old-text replacement exact", () => {
    const original = "# Doc\r\n\n## Target\r\nold\r\nphrase\r\n\r\n## Other\nuntouched";
    const result = assembleDraftSection({
      operation: "replace", target_file: "doc.md", target_area: "Target",
      old_text: "old\r\nphrase", new_text: "new\r\nphrase",
    }, original);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.reason);
    expect(result.assembled_content).toBe("# Doc\r\n\n## Target\r\nnew\r\nphrase\r\n\r\n## Other\nuntouched");
  });

  test("keeps out-of-scope CRLF byte-for-byte on replace", () => {
    const original = ["# Doc", "", "## Target", "", "old phrase", "keep this", "", "## Other", "untouched", ""].join("\r\n");
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "old phrase",
      new_text: "new phrase",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.assembled_content).toBe(original.replace("old phrase", "new phrase"));
    expect(result.assembled_content.split("\r\n").length).toBe(original.split("\r\n").length);
  });

  test("replaces the last line of a section and preserves the trailing newline", () => {
    const original = "# Doc\n\n## Target\n\nfirst\nlast\n";
    const result = assembleDraftSection({
      operation: "replace",
      target_file: "doc.md",
      target_area: "## Target",
      old_text: "last",
      new_text: "replaced",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.assembled_content).toBe("# Doc\n\n## Target\n\nfirst\nreplaced\n");
  });

  test("preserves CRLF for untouched lines on append", () => {
    const original = "# Doc\r\n\r\n## Target\r\n\r\nbody\r\n\r\n## Other\r\nother body\r\n";
    const result = assembleDraftSection({
      operation: "append", target_file: "doc.md", anchor: "Target", content: "new item",
    }, original, "2026-01-01T00:00:00.000Z");

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.assembled_content).toBe("# Doc\r\n\r\n## Target\r\n\r\nbody\r\n\r\nnew item\r\n\r\n## Other\r\nother body\r\n");
  });
});
