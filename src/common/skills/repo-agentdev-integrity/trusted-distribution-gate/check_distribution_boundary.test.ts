/**
 * Tests for check_distribution_boundary.ts.
 *
 * Covers concrete-id / concrete-path / fixed-url detection, plus the
 * template-line exemptions and README.md allowance. Uses an in-memory
 * fixture tree so the test does not depend on the real repo state.
 */

import { expect, test, describe, beforeAll, afterAll } from "bun:test";
import {
  checkDistributionBoundary,
} from "./check_distribution_boundary.ts";
import { loadDistributionTargets } from "./distribution-boundary-rules.ts";
import { DEFAULT_DETECTOR_CONFIG, classifyBytes } from "./distribution-boundary.ts";
import { collectTargets, normalizeFileForBaseline } from "./distribution-boundary-fs.ts";
import { isBoundaryScanTarget } from "./boundary-scan-scope.ts";
import { runBoundaryDetector } from "./boundary-runner.ts";
import { classifySourceSubset } from "./manifest.ts";
import type { LoadedBlob } from "./blob-loader.ts";
import * as path from "path";
import * as os from "os";
import * as fs from "fs";

const TMP_ROOT = path.join(
  process.cwd(),
  ".worktrees-tmp-test-distribution-boundary",
);
const EMPTY_ROOT = path.join(
  process.cwd(),
  ".worktrees-tmp-test-distribution-boundary-empty",
);

function writeFile(rel: string, content: string): void {
  const full = path.join(TMP_ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf-8");
}

beforeAll(() => {
  fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  fs.mkdirSync(TMP_ROOT, { recursive: true });

  // Public command body with each violation category.
  writeFile(
    "src/common/commands/agentdev/sample.md",
    [
      "# sample command",
      "",
      "Read ADR-0135 first.",
      "See docs/adr/README.md for the index.",
      "Template form docs/designs/<domain>/<design>.md is allowed.",
      "Glob form docs/requirements/REQ-*.md is allowed.",
      "Bad: docs/requirements/REQ-0149.md is a concrete ref.",
      "Bad: <https://github.com/yogata/agent-dev-flow/blob/main/docs/foo.md>",
      "Bad: raw.githubusercontent.com/yogata/agent-dev-flow/main/x.md",
      "",
    ].join("\n"),
  );

  // Public skill body, all-clean.
  writeFile(
    "src/common/skills/agentdev-foo/SKILL.md",
    [
      "# foo skill",
      "",
      "References must flow via extension layer.",
      "Pattern docs/designs/** is fine.",
      "ID template REQ-{NNNN} is fine.",
      "",
    ].join("\n"),
  );

  // Non-agentdev skill should be ignored even if it has refs.
  writeFile(
    "src/common/skills/other-skill/SKILL.md",
    "Ignore: ADR-9999 and docs/adr/ADR-9999.md\n",
  );

  // README.md under commands should still be scanned (it is in commands/).
  writeFile(
    "src/common/commands/agentdev/README.md",
    "# commands index\nNo concrete refs here.\n",
  );

  // tests/ directories are detection-stimulus regions on canonical-tree
  // paths (Issue #2480): src/common and src/opencode plugin tests both stay
  // exempt from violation scanning in the source projection.
  writeFile(
    "src/common/skills/agentdev-foo/tests/plugin.test.ts",
    [
      "const samples = [",
      "  \"ADR-0123\",",
      "  \"docs/requirements/REQ-0123.md\",",
      "  \"https://github.com/yogata/agent-dev-flow/blob/main/docs/foo.md\",",
      "];",
      "export default samples;",
      "",
    ].join("\n"),
  );
  writeFile(
    "src/opencode/plugins/agentdev-foo/tests/plugin.test.ts",
    [
      "const leaked = \"ADR-0456\";",
      "export default leaked;",
      "",
    ].join("\n"),
  );

  // A tests-named arrangement inside the PLACED tree (.opencode/**) is NOT
  // exempted in the link projection: placed copies are not canonical-tree
  // paths, so the detection-stimulus exemption does not apply there
  // (no tests-name exemption loophole).
  writeFile(
    ".opencode/plugins/agentdev-foo/tests/placed-violation.md",
    [
      "# placed violation",
      "",
      "Bad: ADR-0456 inside a placed tests-named arrangement.",
      "",
    ].join("\n"),
  );

  // tools/<name>/local/: producer-internal Local runner area excluded from
  // the distribution set (REQ-009-016); its producer metadata is out of scope.
  writeFile(
    "src/common/tools/agentdev-gh/local/runner-local.ts",
    [
      "// agentdev-gh Custom Tool の Local 実現（GhRunner）。",
      "// ADF-COVERS(implementation): REQ-011-024",
      "",
    ].join("\n"),
  );

  // TS-012 deliberate contamination fixtures (REQ-029-010): inline
  // declaration, traceability sidecar, and policy-style files carrying
  // producer-side traceability metadata inside the consumer distribution
  // closure. Detected via the ADF-COVERS declaration marker signal with no
  // role or path filter; the gate failure decision is deferred to the Wave 4
  // enforcement switch.
  writeFile(
    "src/common/skills/agentdev-foo/references/contaminated-inline.md",
    [
      "# contaminated reference",
      "",
      "<!-- ADF-COVERS(implementation): REQ-029-010 -->",
      "",
    ].join("\n"),
  );
  writeFile(
    "src/common/skills/agentdev-foo/traceability/covers-sidecar.md",
    [
      "# traceability sidecar",
      "",
      "<!-- ADF-COVERS(verification): REQ-029-011 -->",
      "",
    ].join("\n"),
  );
  writeFile(
    "src/common/skills/agentdev-foo/traceability/policy.md",
    [
      "# traceability policy",
      "",
      "<!-- ADF-COVERS(design): REQ-029-010 -->",
      "",
    ].join("\n"),
  );
});

afterAll(() => {
  fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  fs.rmSync(EMPTY_ROOT, { recursive: true, force: true });
});

describe("checkDistributionBoundary", () => {
  test("flags concrete IDs, concrete paths, and fixed URLs", () => {
    const report = checkDistributionBoundary(TMP_ROOT);
    expect(report.ok).toBe(false);

    const categories = report.failures.map((f) => f.category).sort();
    expect(categories).toContain("concrete-id");
    expect(categories).toContain("concrete-path");
    expect(categories).toContain("fixed-url");

    // Concrete ID: ADR-0135 on line 3 of sample.md
    const idHit = report.failures.find(
      (f) => f.category === "concrete-id" && f.matched === "ADR-0135",
    );
    expect(idHit).toBeDefined();
    expect(idHit!.line).toBe(3);

    // Concrete path: docs/requirements/REQ-0149.md
    const pathHit = report.failures.find(
      (f) => f.category === "concrete-path" && f.matched === "docs/requirements/REQ-0149.md",
    );
    expect(pathHit).toBeDefined();

    // Fixed URL
    const urlHit = report.failures.find((f) => f.category === "fixed-url");
    expect(urlHit).toBeDefined();
  });

  test("exempts template forms and README index", () => {
    const report = checkDistributionBoundary(TMP_ROOT);
    // README index path should NOT be flagged.
    const readmeHit = report.failures.find(
      (f) => f.matched === "docs/adr/README.md",
    );
    expect(readmeHit).toBeUndefined();

    // Template forms should NOT be flagged.
    const tmplHits = report.failures.filter(
      (f) =>
        f.matched.includes("docs/designs/<") ||
        f.matched.includes("REQ-*") ||
        f.matched.includes("{NNNN}"),
    );
    expect(tmplHits.length).toBe(0);
  });

  test("ignores non-agentdev skills", () => {
    const report = checkDistributionBoundary(TMP_ROOT);
    // other-skill had ADR-9999 but should not be scanned.
    const strangerHit = report.failures.find((f) =>
      f.file.includes("other-skill"),
    );
    expect(strangerHit).toBeUndefined();
  });

  test("stats are well-formed", () => {
    const report = checkDistributionBoundary(TMP_ROOT);
    expect(report.stats.scanned_files).toBeGreaterThan(0);
    expect(report.stats.concrete_id_hits).toBeGreaterThan(0);
    expect(report.stats.concrete_path_hits).toBeGreaterThan(0);
    expect(report.stats.fixed_url_hits).toBeGreaterThan(0);
  });

  test("canonical-tree tests/ stay exempt in source; placed tests-named violations are detected in link (no name loophole)", () => {
    const sourceReport = checkDistributionBoundary(TMP_ROOT, "source");
    const sourceTestsHits = sourceReport.failures.filter((f) =>
      f.file.replace(/\\/g, "/").includes("/tests/"),
    );
    // Canonical-tree tests/ arrangements (both src/common and src/opencode
    // plugin tests) are detection-stimulus regions and stay exempt.
    expect(sourceTestsHits).toEqual([]);

    const linkReport = checkDistributionBoundary(TMP_ROOT, "link");
    const linkTestsHits = linkReport.failures.filter((f) =>
      f.file.replace(/\\/g, "/").includes("/tests/"),
    );
    // Placed copies under tests-named arrangements carry no exemption.
    expect(linkTestsHits.length).toBe(1);
    expect(linkTestsHits[0]!.matched).toBe("ADR-0456");
  });

  test("excludes tools/<name>/local/ producer-internal area from violation scanning (REQ-009-016)", () => {
    const report = checkDistributionBoundary(TMP_ROOT);
    const localHits = report.failures.filter((f) =>
      f.file.replace(/\\/g, "/").includes("tools/agentdev-gh/local/"),
    );
    expect(localHits.length).toBe(0);
  });
});

describe("TS-002-b judgment parity: checker adapter vs trusted gate on the same tree", () => {
  test("both enforcement paths return the same detections for the same scan-target set", () => {
    const report = checkDistributionBoundary(TMP_ROOT, "source");
    const listing = collectTargets(TMP_ROOT, "source");
    const rel = (file: string): string => normalizeFileForBaseline(file, TMP_ROOT);
    const blobs: readonly LoadedBlob[] = [...listing.textFiles, ...listing.binaryFiles]
      .filter((f) => isBoundaryScanTarget(rel(f)))
      .map((f) => {
        const bytes = new Uint8Array(fs.readFileSync(f));
        const cls = classifyBytes(bytes);
        return {
          subset: classifySourceSubset(rel(f)) ?? "runtime",
          entry: { path: rel(f), sha256: "b".repeat(64), size: bytes.length },
          bytes,
          text: cls.kind === "text" ? cls.text ?? "" : null,
        };
      });
    const run = runBoundaryDetector({ blobs }, DEFAULT_DETECTOR_CONFIG);
    const gateSource = run.results.find((r) => r.projection === "source");
    expect(gateSource).toBeDefined();
    const key = (category: string, file: string, line: number, matched: string): string =>
      `${category}|${file.replace(/\\/g, "/")}|${line}|${matched}`;
    const gateKeys = [...gateSource!.failures, ...gateSource!.errors]
      .map((d) => key(d.category, d.file, d.line, d.matched))
      .sort();
    const checkerKeys = report.failures
      .map((f) => key(f.category, rel(f.file), f.line, f.matched))
      .sort();
    expect(checkerKeys).toEqual(gateKeys);
  }, 60000);
});

describe("TS-002-c long-line rejection (no scan-budget bypass)", () => {
  const LONG_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-long-line",
  );

  beforeAll(() => {
    fs.rmSync(LONG_ROOT, { recursive: true, force: true });
    fs.mkdirSync(path.join(LONG_ROOT, "src", "common", "commands", "agentdev"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(LONG_ROOT, "src", "common", "commands", "agentdev", "long.md"),
      `${"x".repeat(70000)} ADR-0123\n`,
      "utf-8",
    );
  });

  afterAll(() => {
    fs.rmSync(LONG_ROOT, { recursive: true, force: true });
  });

  test("a violation hidden past the scan budget is rejected as long-line (gate-not-passed)", () => {
    const report = checkDistributionBoundary(LONG_ROOT);
    expect(report.ok).toBe(false);
    const longLineHits = report.failures.filter((f) => f.category === "long-line");
    expect(longLineHits.length).toBe(1);
    expect(longLineHits[0]!.matched).toContain("long-line");
    expect(
      report.failures.some((f) => f.category === "concrete-id" && f.matched === "ADR-0123"),
    ).toBe(false);
  });
});

describe("TS-002-c post-exclusion zero-target rejection (gate-not-passed)", () => {
  const EXCL_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-excl-zero",
  );

  beforeAll(() => {
    fs.rmSync(EXCL_ROOT, { recursive: true, force: true });
    fs.mkdirSync(path.join(EXCL_ROOT, "src", "common", "skills", "agentdev-x", "tests"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(EXCL_ROOT, "src", "common", "skills", "agentdev-x", "tests", "stimulus.md"),
      "ADR-0123 stimulus\n",
      "utf-8",
    );
  });

  afterAll(() => {
    fs.rmSync(EXCL_ROOT, { recursive: true, force: true });
  });

  test("a tree whose every entry is excluded resolves to gate-not-passed, not clean", () => {
    const report = checkDistributionBoundary(EXCL_ROOT, "source");
    expect(report.ok).toBe(false);
    expect(report.failures.some((f) => f.matched === "[zero-targets:source]")).toBe(true);
  });
});

describe("zero-targets pre-warning channel (RA-004)", () => {
  test("emits a zero-targets pre-warning separate from the invalid-run failure", () => {
    fs.mkdirSync(EMPTY_ROOT, { recursive: true });
    const report = checkDistributionBoundary(EMPTY_ROOT, "link");
    // The adapter-failure stays the sole gate-accounted invalid-run record.
    const zeroTargetFailure = report.failures.find(
      (f) => f.matched === "zero-targets:link",
    );
    expect(zeroTargetFailure).toBeDefined();
    expect(zeroTargetFailure!.category).toBe("adapter-failure");
    expect(report.ok).toBe(false);
    expect(report.warnings).toHaveLength(1);
    const warning = report.warnings?.[0] ?? "";
    expect(warning).toContain("zero-targets pre-warning");
    expect(warning).toContain("'link'");
    expect(warning).toContain("junction propagation state");
    expect(report.failures.some((f) => f.snippet.includes("pre-warning"))).toBe(false);
  });

  test("keeps warnings empty for a populated scan", () => {
    const report = checkDistributionBoundary(TMP_ROOT);
    expect(report.warnings).toEqual([]);
  });
});

describe("producer-side traceability metadata detection (DEC-030 decision 5)", () => {
  test("report mode counts deliberate contamination without failing the gate", () => {
    const report = checkDistributionBoundary(TMP_ROOT, "source", {
      ...DEFAULT_DETECTOR_CONFIG,
      producer_metadata_enforcement: "report",
    });
    // inline + sidecar + policy fixtures are all detected by the marker signal.
    expect(report.stats.producer_metadata_hits).toBe(3);
    const metaFailures = report.failures.filter(
      (f) => f.category === "producer-metadata",
    );
    expect(metaFailures.length).toBe(0);
  });

  test("enforce mode turns deliberate contamination into gate violations", () => {
    const report = checkDistributionBoundary(TMP_ROOT, "source", {
      ...DEFAULT_DETECTOR_CONFIG,
      producer_metadata_enforcement: "enforce",
    });
    const meta = report.failures.filter(
      (f) => f.category === "producer-metadata",
    );
    expect(meta.length).toBe(3);
    expect(meta.length).toBe(report.stats.producer_metadata_hits);
    expect(report.ok).toBe(false);
    const inlineHit = meta.find((f) =>
      f.file.replace(/\\/g, "/").includes("contaminated-inline.md"),
    );
    expect(inlineHit).toBeDefined();
    expect(inlineHit!.matched).toBe("ADF-COVERS");
    expect(inlineHit!.line).toBe(3);
  });

  test("marker signal has no role filter and no path filter", () => {
    const report = checkDistributionBoundary(TMP_ROOT, "source", {
      ...DEFAULT_DETECTOR_CONFIG,
      producer_metadata_enforcement: "enforce",
    });
    const meta = report.failures.filter(
      (f) => f.category === "producer-metadata",
    );
    const snippets = meta.map((f) => f.snippet).join(" ");
    for (const role of ["implementation", "verification", "design"]) {
      expect(snippets).toContain(`ADF-COVERS(${role})`);
    }
    const files = meta.map((f) => f.file.replace(/\\/g, "/"));
    expect(files.some((f) => f.includes("/references/"))).toBe(true);
    expect(files.some((f) => f.includes("/traceability/"))).toBe(true);
  });
});
describe("checkDistributionBoundary: strict UTF-8 enforcement (no silent replacement)", () => {
  const STRICT_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-strict",
  );

  beforeAll(() => {
    fs.rmSync(STRICT_ROOT, { recursive: true, force: true });
    fs.mkdirSync(path.join(STRICT_ROOT, "src", "common", "commands", "agentdev"), {
      recursive: true,
    });
    // Invalid UTF-8: 0xFF is never valid in UTF-8.
    fs.writeFileSync(
      path.join(STRICT_ROOT, "src", "common", "commands", "agentdev", "bad.md"),
      Buffer.from([0x68, 0xff, 0x69, 0x0a]),
    );
    // NUL byte.
    fs.writeFileSync(
      path.join(STRICT_ROOT, "src", "common", "commands", "agentdev", "nul.md"),
      Buffer.from([0x68, 0x00, 0x69, 0x0a]),
    );
  });

  afterAll(() => {
    fs.rmSync(STRICT_ROOT, { recursive: true, force: true });
  });

  test("invalid UTF-8 bytes in .md produce adapter-failure Detection (no silent replacement)", () => {
    const report = checkDistributionBoundary(STRICT_ROOT);
    expect(report.ok).toBe(false);
    const adapterFailures = report.failures.filter(
      (f) => f.category === "adapter-failure" && f.file.endsWith("bad.md"),
    );
    expect(adapterFailures.length).toBe(1);
    expect(adapterFailures[0]!.matched).toContain("invalid-utf8");
  });

  test("NUL byte in .md produces adapter-failure Detection", () => {
    const report = checkDistributionBoundary(STRICT_ROOT);
    const nulFailures = report.failures.filter(
      (f) => f.category === "adapter-failure" && f.file.endsWith("nul.md"),
    );
    expect(nulFailures.length).toBe(1);
    expect(nulFailures[0]!.matched).toContain("invalid-utf8");
  });
});

describe("checkDistributionBoundary: unknown extension fails closed", () => {
  const UNKNOWN_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-unknown-ext",
  );

  beforeAll(() => {
    fs.rmSync(UNKNOWN_ROOT, { recursive: true, force: true });
    fs.mkdirSync(path.join(UNKNOWN_ROOT, "src", "common", "commands", "agentdev"), {
      recursive: true,
    });
    // Unknown extension that is neither text nor binary.
    fs.writeFileSync(
      path.join(UNKNOWN_ROOT, "src", "common", "commands", "agentdev", "blob.xyz"),
      "ADR-9999 reference inside\n",
    );
  });

  afterAll(() => {
    fs.rmSync(UNKNOWN_ROOT, { recursive: true, force: true });
  });

  test("unknown extension file produces adapter-failure Detection (not silently scanned)", () => {
    const report = checkDistributionBoundary(UNKNOWN_ROOT);
    expect(report.ok).toBe(false);
    const unknownFailures = report.failures.filter(
      (f) => f.category === "adapter-failure" && f.file.endsWith("blob.xyz"),
    );
    expect(unknownFailures.length).toBe(1);
    expect(unknownFailures[0]!.matched).toContain("unknown-extension");
  });
});

describe("checkDistributionBoundary: mandatory repository_identity", () => {
  const EMPTY_IDENTITY_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-empty-identity",
  );

  beforeAll(() => {
    fs.rmSync(EMPTY_IDENTITY_ROOT, { recursive: true, force: true });
    fs.mkdirSync(
      path.join(EMPTY_IDENTITY_ROOT, "src", "common", "commands", "agentdev"),
      { recursive: true },
    );
    fs.writeFileSync(
      path.join(EMPTY_IDENTITY_ROOT, "src", "common", "commands", "agentdev", "ok.md"),
      "no violations here\n",
    );
  });

  afterAll(() => {
    fs.rmSync(EMPTY_IDENTITY_ROOT, { recursive: true, force: true });
  });

  test("empty owner_slash_name produces adapter-failure Detection (no silent scan)", () => {
    const report = checkDistributionBoundary(EMPTY_IDENTITY_ROOT, "source", {
      ...DEFAULT_DETECTOR_CONFIG,
      repository_identity: { owner_slash_name: "", default_branch: "" },
    });
    expect(report.ok).toBe(false);
    const identityFailures = report.failures.filter(
      (f) =>
        f.category === "adapter-failure" &&
        f.matched.includes("missing-repository-identity"),
    );
    expect(identityFailures.length).toBe(1);
  });
});

describe("checkDistributionBoundary: GITHUB.COM host detection (integration)", () => {
  const UPPER_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-uppercase-host",
  );

  beforeAll(() => {
    fs.rmSync(UPPER_ROOT, { recursive: true, force: true });
    fs.mkdirSync(path.join(UPPER_ROOT, "src", "common", "commands", "agentdev"), {
      recursive: true,
    });
    fs.writeFileSync(
      path.join(UPPER_ROOT, "src", "common", "commands", "agentdev", "upper.md"),
      "Bad: <https://GITHUB.COM/yogata/agent-dev-flow/blob/main/docs/foo.md>\n",
    );
  });

  afterAll(() => {
    fs.rmSync(UPPER_ROOT, { recursive: true, force: true });
  });

  test("GITHUB.COM uppercase host is detected as fixed-url violation", () => {
    const report = checkDistributionBoundary(UPPER_ROOT);
    const urlHits = report.failures.filter((f) => f.category === "fixed-url");
    expect(urlHits.length).toBe(1);
    expect(urlHits[0]!.matched).toMatch(/GITHUB\.COM/i);
  });
});
describe("loadDistributionTargets: canonical yaml loading (REQ-047-009)", () => {
  test("loads IR-047/048 signals from the canonical yaml", () => {
    const targets = loadDistributionTargets(findRepoRoot(process.cwd()));
    expect(targets.ir047Allowed).toContain("agentdev-gh");
    expect(typeof targets.ir048Prefix).toBe("string");
    expect(targets.ir048Prefix.length).toBeGreaterThan(0);
  });

  test("resolves from the checker placement for non-producer projection roots", () => {
    const targets = loadDistributionTargets("/nonexistent-repo-root-for-projection");
    expect(targets.ir047Allowed).toContain("agentdev-gh");
  });

  test("fails closed when the yaml is missing at both the repo root and the checker placement", () => {
    expect(() =>
      loadDistributionTargets(
        "/nonexistent-repo-root-for-ts006",
        "/nonexistent-checker-placement-data/distribution-targets.yaml",
      ),
    ).toThrow(/fail-closed.*distribution targets file is missing/i);
  });
});

function findRepoRoot(startDir: string): string {
  let current = path.resolve(startDir);
  for (;;) {
    if (fs.existsSync(path.join(current, ".git"))) return current;
    const parent = path.dirname(current);
    if (parent === current) return current;
    current = parent;
  }
}

describe("checkDistributionBoundary: host connection areas of the source projection", () => {
  const HOST_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-hosts",
  );
  const HOST_AREAS = ["src/codex", "src/antigravity"];

  function writeHost(rel: string, content: string): void {
    const full = path.join(HOST_ROOT, ...rel.split("/"));
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content, "utf-8");
  }

  function listedTextFiles(projection: "source" | "link"): string[] {
    return collectTargets(HOST_ROOT, projection).textFiles.map((f) =>
      f.replace(/\\/g, "/"),
    );
  }

  beforeAll(() => {
    fs.rmSync(HOST_ROOT, { recursive: true, force: true });
    writeHost(
      "src/common/commands/agentdev/case-run.md",
      "# case-run\nNo concrete refs here.\n",
    );
    for (const area of HOST_AREAS) {
      writeHost(area + "/README.md", "# host connection\n");
      writeHost(area + "/skill-discovery/discovery.ts", "export const discovery = 1;\n");
    }
  });

  afterAll(() => {
    fs.rmSync(HOST_ROOT, { recursive: true, force: true });
  });

  for (const area of HOST_AREAS) {
    test(`source projection enumerates ${area}`, () => {
      const listed = listedTextFiles("source");
      expect(listed.some((f) => f.endsWith(`/${area}/README.md`))).toBe(true);
      expect(
        listed.some((f) => f.endsWith(`/${area}/skill-discovery/discovery.ts`)),
      ).toBe(true);
    });

    test(`concrete reference planted in ${area} fails the gate`, () => {
      const planted = `${area}/guide.md`;
      writeHost(planted, "Bad: docs/requirements/REQ-0149.md is a concrete ref.\n");
      try {
        const report = checkDistributionBoundary(HOST_ROOT, "source");
        expect(report.ok).toBe(false);
        const hit = report.failures.find(
          (f) =>
            f.category === "concrete-path" &&
            f.matched === "docs/requirements/REQ-0149.md" &&
            f.file.replace(/\\/g, "/").endsWith(`/${planted}`),
        );
        expect(hit).toBeDefined();
      } finally {
        fs.rmSync(path.join(HOST_ROOT, ...planted.split("/")), { force: true });
      }
    });
  }

  test("installed projection does not enumerate the host connection areas", () => {
    const listed = listedTextFiles("link");
    for (const area of HOST_AREAS) {
      expect(listed.some((f) => f.includes(`/${area}/`))).toBe(false);
    }
  });
});

describe("link projection exclusion on canonical real paths (3-projection-common scope)", () => {
  // Canonical fixture: a skill with a tests/ arrangement carrying detection
  // stimulus, and a tool with a local/ area carrying producer metadata.
  // The link placement is a junction to these canonical dirs, so the
  // exclusion must resolve the placed entries back to their canonical real
  // paths BEFORE the .opencode mapping (Design: the exclusion is common to
  // every projection; junction-referenced out-of-scope files are out of
  // scope for the link projection too).
  function makeCanonicalRepo(): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "dist-boundary-link-excl-"));
    const skillSrc = path.join(root, "src", "common", "skills", "agentdev-ljx");
    fs.mkdirSync(path.join(skillSrc, "tests"), { recursive: true });
    fs.writeFileSync(path.join(skillSrc, "SKILL.md"), "# ljx skill\n", "utf-8");
    fs.writeFileSync(
      path.join(skillSrc, "tests", "stimulus.test.ts"),
      "const samples = [\"ADR-0789\"];\nexport default samples;\n",
      "utf-8",
    );
    const toolLocal = path.join(root, "src", "common", "tools", "agentdev-ljt", "local");
    fs.mkdirSync(toolLocal, { recursive: true });
    fs.writeFileSync(
      path.join(toolLocal, "runner-local.ts"),
      "// ADF-COVERS(implementation): REQ-009-016\n",
      "utf-8",
    );
    fs.mkdirSync(path.join(root, ".opencode", "skills"), { recursive: true });
    fs.mkdirSync(path.join(root, ".opencode", "tools"), { recursive: true });
    return root;
  }

  function createJunction(root: string, target: string, linkName: string): boolean {
    const linkPath = path.join(root, ".opencode", linkName);
    try {
      const kind = process.platform === "win32" ? "junction" : "dir";
      fs.symlinkSync(target, linkPath, kind);
      return fs.existsSync(linkPath);
    } catch {
      return false;
    }
  }

  function createCanonicalJunctions(root: string): boolean {
    return (
      createJunction(
        root,
        path.join(root, "src", "common", "skills", "agentdev-ljx"),
        path.join("skills", "agentdev-ljx"),
      ) &&
      createJunction(
        root,
        path.join(root, "src", "common", "tools", "agentdev-ljt"),
        path.join("tools", "agentdev-ljt"),
      )
    );
  }

  test("junction-referenced canonical tests/ and tools/<name>/local/ stay out of scope in the link projection", () => {
    const root = makeCanonicalRepo();
    try {
      if (!createCanonicalJunctions(root)) {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }
      const linkReport = checkDistributionBoundary(root, "link");
      const scanFailures = linkReport.failures.filter(
        (f) => f.category !== "adapter-failure",
      );
      expect(scanFailures).toEqual([]);
      expect(linkReport.failures.some((f) => f.matched === "ADR-0789")).toBe(false);
      expect(linkReport.failures.some((f) => f.category === "producer-metadata")).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("real copies under tests-named / local-named placements stay detected in the link projection", () => {
    const root = makeCanonicalRepo();
    try {
      const copyTests = path.join(root, ".opencode", "skills", "agentdev-ljcopy", "tests");
      fs.mkdirSync(copyTests, { recursive: true });
      fs.writeFileSync(
        path.join(copyTests, "placed-violation.md"),
        "# placed\nBad: ADR-0901 in a real tests-named copy.\n",
        "utf-8",
      );
      const copyLocal = path.join(root, ".opencode", "tools", "agentdev-ljtcopy", "local");
      fs.mkdirSync(copyLocal, { recursive: true });
      fs.writeFileSync(
        path.join(copyLocal, "placed-local.md"),
        "<!-- ADF-COVERS(implementation): REQ-009-016 -->\n",
        "utf-8",
      );

      const linkReport = checkDistributionBoundary(root, "link");
      expect(linkReport.failures.some((f) => f.matched === "ADR-0901")).toBe(true);
      expect(
        linkReport.failures.some(
          (f) => f.category === "producer-metadata" &&
            f.file.replace(/\\/g, "/").includes("agentdev-ljtcopy/local/"),
        ),
      ).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("check_distribution_boundary CLI argument contract (child-process)", () => {
  const CLI_SCRIPT = path.join(import.meta.dir, "check_distribution_boundary.ts");
  const CLI_CLEAN_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-cli-clean",
  );
  const CLI_EMPTY_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-cli-empty",
  );
  const CLI_ALL_EXCLUDED_ROOT = path.join(
    process.cwd(),
    ".worktrees-tmp-test-distribution-boundary-cli-all-excluded",
  );

  beforeAll(() => {
    fs.mkdirSync(
      path.join(CLI_CLEAN_ROOT, "src", "common", "skills", "agentdev-cli-fixture"),
      { recursive: true },
    );
    fs.writeFileSync(
      path.join(CLI_CLEAN_ROOT, "src", "common", "skills", "agentdev-cli-fixture", "SKILL.md"),
      "# cli fixture\nNo concrete refs here.\nPattern docs/designs/** is fine.\n",
      "utf-8",
    );
    fs.mkdirSync(CLI_EMPTY_ROOT, { recursive: true });
    fs.mkdirSync(
      path.join(CLI_ALL_EXCLUDED_ROOT, "src", "common", "skills", "agentdev-cli-fixture", "tests"),
      { recursive: true },
    );
    fs.writeFileSync(
      path.join(CLI_ALL_EXCLUDED_ROOT, "src", "common", "skills", "agentdev-cli-fixture", "tests", "stimulus.md"),
      "detection stimulus only: ADR-0123\n",
      "utf-8",
    );
  });

  afterAll(() => {
    fs.rmSync(CLI_CLEAN_ROOT, { recursive: true, force: true });
    fs.rmSync(CLI_EMPTY_ROOT, { recursive: true, force: true });
    fs.rmSync(CLI_ALL_EXCLUDED_ROOT, { recursive: true, force: true });
  });

  function runCli(args: string[]): Promise<{ exitCode: number; stdout: string; stderr: string }> {
    const proc = Bun.spawn(["bun", "run", CLI_SCRIPT, ...args], {
      cwd: process.cwd(),
      stdout: "pipe",
      stderr: "pipe",
      stdin: "ignore",
    });
    return (async () => {
      const stdout = await new Response(proc.stdout).text();
      const stderr = await new Response(proc.stderr).text();
      const exitCode = await proc.exited;
      return { exitCode, stdout, stderr };
    })();
  }

  test("no arguments: exits 2 before any scan", async () => {
    const r = await runCli([]);
    expect(r.exitCode).toBe(2);
    expect(r.stderr).toContain("--root");
    expect(r.stdout).toBe("");
  }, 30000);

  test("--root <path> scans the given root and exits 0", async () => {
    const r = await runCli(["--root", CLI_CLEAN_ROOT]);
    expect(r.exitCode).toBe(0);
    expect(r.stdout).toContain("ok: true");
    expect(r.stdout).toContain(CLI_CLEAN_ROOT);
    expect(r.stderr).toBe("");
  }, 30000);

  test("--root= (empty value): exits 2 without scanning", async () => {
    const r = await runCli(["--root="]);
    expect(r.exitCode).toBe(2);
    expect(r.stderr).toContain("--root");
    expect(r.stdout).toBe("");
  }, 30000);

  test("--root followed by an empty string: exits 2 without scanning", async () => {
    const r = await runCli(["--root", ""]);
    expect(r.exitCode).toBe(2);
    expect(r.stderr).toContain("--root");
    expect(r.stdout).toBe("");
  }, 30000);

  test("positional argument instead of --root: exits 2 without scanning", async () => {
    const r = await runCli([CLI_CLEAN_ROOT]);
    expect(r.exitCode).toBe(2);
    expect(r.stderr).toContain("Unexpected argument");
    expect(r.stdout).toBe("");
  }, 30000);

  test("unknown flag (--help): exits 2 without scanning", async () => {
    const r = await runCli(["--help"]);
    expect(r.exitCode).toBe(2);
    expect(r.stderr).toContain("Unknown option");
    expect(r.stdout).toBe("");
  }, 30000);

  test("--profile with an invalid value: exits 2", async () => {
    const r = await runCli(["--root", CLI_CLEAN_ROOT, "--profile", "bogus"]);
    expect(r.exitCode).toBe(2);
    expect(r.stderr).toContain("--profile must be source|link (got 'bogus')");
    expect(r.stdout).toBe("");
  }, 30000);

  test("zero-targets empty projection: exits 1 with adapter-failure zero-targets", async () => {
    const r = await runCli(["--root", CLI_EMPTY_ROOT]);
    expect(r.exitCode).toBe(1);
    expect(r.stdout).toContain("[adapter-failure]");
    expect(r.stdout).toContain("matched=zero-targets:source");
    expect(r.stderr).toContain("zero-targets pre-warning");
    expect(r.stderr).toContain("--root <path>");
  }, 30000);

  test("zero-targets all excluded: exits 1 with unclassified-entry [zero-targets]", async () => {
    const r = await runCli(["--root", CLI_ALL_EXCLUDED_ROOT]);
    expect(r.exitCode).toBe(1);
    expect(r.stdout).toContain("[unclassified-entry]");
    expect(r.stdout).toContain("matched=[zero-targets:source]");
    expect(r.stdout).not.toContain("[adapter-failure]");
  }, 30000);
});
