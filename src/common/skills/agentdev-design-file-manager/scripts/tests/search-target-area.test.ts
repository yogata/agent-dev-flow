import { test, expect, describe } from "bun:test";
import {
  headingMatchesTarget,
  findTargetAreaHeadings,
  searchTargetArea,
  normalizeTargetArea,
} from "../src/search-target-area.ts";

describe("headingMatchesTarget", () => {
  test("exact match", () => {
    expect(headingMatchesTarget("目的", "目的")).toBe(true);
  });

  test("no prefix match (exact match only per Design)", () => {
    expect(headingMatchesTarget("目的と背景", "目的")).toBe(false);
  });

  test("no match when heading does not start with target", () => {
    expect(headingMatchesTarget("別の見出し", "目的")).toBe(false);
  });
});

describe("findTargetAreaHeadings", () => {
  test("finds only exact-matching heading lines", () => {
    const content = `# Title

## 目的

本文

### 目的 - 詳細

more text`;
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(3);
  });

  test("returns empty when no headings match", () => {
    const content = "# Title\n\nbody without target";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toEqual([]);
  });

  test("does not match non-heading lines", () => {
    const content = `本文中に 目的 という単語があっても`;
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toEqual([]);
  });

  test("normalizes ## prefix in target_area before matching", () => {
    const content = "## 目的\n\nbody";
    const matches = findTargetAreaHeadings("## 目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(1);
  });

  test("normalizes ### prefix in target_area before matching", () => {
    const content = "### IR-{NNN}\n\nbody";
    const matches = findTargetAreaHeadings("### IR-{NNN}", content, "design.md");
    expect(matches).toHaveLength(1);
  });

  test("prefix-less target_area still works (backward compat)", () => {
    const content = "## 目的\n\nbody";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
  });
});

describe("normalizeTargetArea", () => {
  test("strips ## prefix", () => {
    expect(normalizeTargetArea("## 目的")).toBe("目的");
  });

  test("strips ### prefix", () => {
    expect(normalizeTargetArea("### IR-{NNN}")).toBe("IR-{NNN}");
  });

  test("strips # prefix", () => {
    expect(normalizeTargetArea("# Title")).toBe("Title");
  });

  test("passes through text without prefix", () => {
    expect(normalizeTargetArea("目的")).toBe("目的");
  });

  test("trims whitespace", () => {
    expect(normalizeTargetArea("  目的  ")).toBe("目的");
  });
});

describe("searchTargetArea", () => {
  test("aggregates matches across multiple files (exact match only)", () => {
    const files = [
      { path: "a.md", content: "## 目的\nbody" },
      { path: "b.md", content: "# 目的と概要\nbody" },
      { path: "c.md", content: "## 別のセクション\nbody" },
    ];
    const result = searchTargetArea("目的", files);
    expect(result.ok).toBe(true);
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0]!.file).toBe("a.md");
  });

  test("returns empty matches when nothing found (not an error)", () => {
    const files = [{ path: "a.md", content: "## 別\nbody" }];
    const result = searchTargetArea("目的", files);
    expect(result.ok).toBe(true);
    expect(result.matches).toEqual([]);
  });
});

describe("code fence awareness (見出し走査はコード囲みの内側の # 行を見出しとして扱わない)", () => {
  test("does not treat a # line inside a code fence as a heading", () => {
    const content = `# Title

## 目的

\`\`\`bash
## 目的
echo example
\`\`\`

more body`;
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(3);
  });

  test("treats a language-tagged fence opener as a fence (言語指定の有無は受理条件としない)", () => {
    const content = "## 目的\n\n```ts\n## 目的\nconst x = 1;\n```\n";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(1);
  });

  test("treats an unclosed fence as extending to end of file (閉じの ``` がない場合はファイル末尾まで内側)", () => {
    const content = "## 目的\n\n```\n## 目的\nbody after unclosed fence";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(1);
  });

  test("does not recognize ~~~ alternative fences (~~~ 等の代替囲み記法は認識しない)", () => {
    const content = "## 目的\n\n~~~\n## 目的\n~~~\n";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(2);
    expect(matches[1]!.line).toBe(4);
  });
});

describe("HTML comment awareness (見出し走査は HTML コメント内部の # 行を見出しとして扱わない)", () => {
  test("ignores fence delimiters inside comments without hiding later headings", () => {
    const content = "<!--\n```\n## Target\n-->\n## Target\nbody\n";
    expect(findTargetAreaHeadings("Target", content, "design.md")).toEqual([
      { file: "design.md", line: 5, text: "## Target" },
    ]);
  });

  test("ignores comment openers inside real fences", () => {
    const content = "```\n<!--\n```\n## Target\nbody\n";
    expect(findTargetAreaHeadings("Target", content, "design.md")).toEqual([
      { file: "design.md", line: 4, text: "## Target" },
    ]);
  });

  test("does not treat a # line inside a multi-line HTML comment as a heading", () => {
    const content = `# Title

## 目的

<!--
## 目的
-->

more body`;
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(3);
  });

  test("finds real headings before and after a comment block", () => {
    const content = "# 目的\n\n<!-- note -->\n\n## 目的\nbody\n";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(2);
    expect(matches[0]!.line).toBe(1);
    expect(matches[1]!.line).toBe(5);
  });

  test("matches a heading whose trailing HTML comment is stripped before comparison", () => {
    const content = "## 目的 <!-- 注釈 -->\n\nbody\n";
    const matches = findTargetAreaHeadings("目的", content, "design.md");
    expect(matches).toHaveLength(1);
    expect(matches[0]!.line).toBe(1);
  });
});
