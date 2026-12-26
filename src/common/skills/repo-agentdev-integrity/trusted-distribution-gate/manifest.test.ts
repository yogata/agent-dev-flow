// Tests for the manifest builder.
//
// The manifest builder produces the canonical distribution manifests per
// the distribution boundary Design "projection の分離": source and link.
// The release projection is the publicized tag/commit Git tree inspected
// directly by the trusted gate (no producer archive). Each manifest entry
// records path + SHA-256 + size. The builder consumes the candidate tree's
// git tree entries and classifies each entry into the collection it
// belongs to. Source has two internal subsets (runtime, bootstrap); these
// subsets are not public projection labels.

import { describe, expect, test } from "bun:test";
import {
  buildSourceManifest,
  buildLinkManifest,
  isRequiredRuntimePath,
  isRequiredBootstrapPath,
  classifySourceSubset,
  mapRuntimeToLinkPath,
  RUNTIME_PREFIXES,
  type ManifestEntryInput,
} from "./manifest.ts";
import { manifestEntryEquals, diffManifests } from "./manifest-diff.ts";

function entry(path: string, sha: string, size: number): ManifestEntryInput {
  return { path, sha256: sha, size };
}

describe("manifest / isRequiredRuntimePath", () => {
  test("accepts commands/agentdev/**", () => {
    expect(isRequiredRuntimePath("src/common/commands/agentdev/case-run.md")).toBe(true);
    expect(isRequiredRuntimePath("src/common/commands/agentdev/sub/x.md")).toBe(true);
  });
  test("accepts skills/agentdev-*/**", () => {
    expect(isRequiredRuntimePath("src/common/skills/agentdev-foo/SKILL.md")).toBe(true);
    expect(isRequiredRuntimePath("src/common/skills/agentdev-bar/references/x.md")).toBe(true);
  });
  test("rejects the repo-local skill area under skills/", () => {
    expect(isRequiredRuntimePath("src/common/skills/repo-agentdev-integrity/SKILL.md")).toBe(false);
  });
  test("accepts tools/agentdev-*/** and plugins/agentdev-*/** (REQ-052 distribution kinds)", () => {
    expect(isRequiredRuntimePath("src/common/tools/agentdev-gh/index.ts")).toBe(true);
    expect(isRequiredRuntimePath("src/common/tools/agentdev-gh/tests/engine-fail-closed.test.ts")).toBe(true);
    expect(isRequiredRuntimePath("src/opencode/plugins/agentdev-gh-write-guard/plugin.ts")).toBe(true);
    expect(isRequiredRuntimePath("src/opencode/plugins/agentdev-gh-write-guard/lib/guard-config.ts")).toBe(true);
  });
  test("accepts the guard area and the host connection areas", () => {
    expect(isRequiredRuntimePath("src/common/guards/gh-write/guard.ts")).toBe(true);
    expect(isRequiredRuntimePath("src/senpi/skill-discovery/discovery.ts")).toBe(true);
    expect(isRequiredRuntimePath("src/codex/commands/agentdev/req-define.md")).toBe(true);
    expect(isRequiredRuntimePath("src/antigravity/skills/agentdev-x/SKILL.md")).toBe(true);
  });
  test("rejects unrelated commands", () => {
    expect(isRequiredRuntimePath("src/opencode/commands/repo/x.md")).toBe(false);
    expect(isRequiredRuntimePath("src/common/commands/agentdev-other/x.md")).toBe(false);
  });
  test("rejects unrelated skills", () => {
    expect(isRequiredRuntimePath("src/opencode/skills/repo-integrity/SKILL.md")).toBe(false);
  });
  test("rejects non-agentdev tools/plugins entries (repo-local, REQ-052-006)", () => {
    expect(isRequiredRuntimePath("src/opencode/tools/local-tool/index.ts")).toBe(false);
    expect(isRequiredRuntimePath("src/opencode/plugins/local-guard/plugin.ts")).toBe(false);
  });
  test("includes tests, fixtures, README, package.json, tsconfig, lockfiles, and metadata", () => {
    expect(isRequiredRuntimePath("src/common/skills/agentdev-foo/scripts/x.test.ts")).toBe(true);
  });
  test("excludes root traceability data from the distribution expectation", () => {
    expect(isRequiredRuntimePath("traceability/repo-agentdev-integrity.yaml")).toBe(false);
    expect(isRequiredRuntimePath("traceability/policy.yaml")).toBe(false);
    expect(isRequiredBootstrapPath("traceability/policy.yaml")).toBe(false);
  });
});

describe("manifest / isRequiredBootstrapPath", () => {
  test("accepts the public entry, its runtime dependency modules, and the version marker", () => {
    expect(isRequiredBootstrapPath("scripts/install.ps1")).toBe(true);
    expect(isRequiredBootstrapPath("scripts/consumer/common.ps1")).toBe(true);
    expect(isRequiredBootstrapPath("scripts/consumer/install-sync-common.ps1")).toBe(true);
    expect(isRequiredBootstrapPath("scripts/consumer/distribution-exclusion.ps1")).toBe(true);
    expect(isRequiredBootstrapPath("src/common/VERSION")).toBe(true);
  });
  test("rejects unrelated scripts", () => {
    expect(isRequiredBootstrapPath("scripts/self/release/trusted-distribution-gate.ps1")).toBe(false);
    expect(isRequiredBootstrapPath("scripts/self/maintenance/apply-mechanical-replacement.ps1")).toBe(false);
  });
});

describe("manifest / classifySourceSubset", () => {
  test("runtime for area-table original area paths", () => {
    expect(classifySourceSubset("src/common/commands/agentdev/x.md")).toBe("runtime");
    expect(classifySourceSubset("src/common/skills/agentdev-foo/SKILL.md")).toBe("runtime");
    expect(classifySourceSubset("src/common/guards/gh-write/guard.ts")).toBe("runtime");
    expect(classifySourceSubset("src/senpi/x.ts")).toBe("runtime");
    expect(classifySourceSubset("src/codex/x.md")).toBe("runtime");
    expect(classifySourceSubset("src/antigravity/x.md")).toBe("runtime");
  });
  test("bootstrap for the public entry, its dependency modules, and the version marker", () => {
    expect(classifySourceSubset("scripts/install.ps1")).toBe("bootstrap");
    expect(classifySourceSubset("scripts/consumer/common.ps1")).toBe("bootstrap");
    expect(classifySourceSubset("scripts/consumer/install-sync-common.ps1")).toBe("bootstrap");
    expect(classifySourceSubset("scripts/consumer/distribution-exclusion.ps1")).toBe("bootstrap");
    expect(classifySourceSubset("src/common/VERSION")).toBe("bootstrap");
  });
  test("null for unrelated paths", () => {
    expect(classifySourceSubset("docs/specs/foo.md")).toBeNull();
    expect(classifySourceSubset("README.md")).toBeNull();
    expect(classifySourceSubset("scripts/consumer/archive/install.ps1")).toBeNull();
  });
});

describe("manifest / buildSourceManifest", () => {
  test("includes runtime + bootstrap entries", () => {
    const inputs: ManifestEntryInput[] = [
      entry("src/common/commands/agentdev/case-run.md", "a".repeat(64), 10),
      entry("src/common/skills/agentdev-foo/SKILL.md", "b".repeat(64), 20),
      entry("src/common/guards/gh-write/guard.ts", "2".repeat(64), 35),
      entry("src/senpi/skill-discovery/discovery.ts", "3".repeat(64), 36),
      entry("src/codex/commands/agentdev/req-define.md", "4".repeat(64), 37),
      entry("src/antigravity/skills/agentdev-x/SKILL.md", "5".repeat(64), 38),
      entry("scripts/install.ps1", "d".repeat(64), 40),
      entry("scripts/consumer/common.ps1", "e".repeat(64), 50),
      entry("scripts/consumer/install-sync-common.ps1", "0".repeat(64), 55),
      entry("scripts/consumer/distribution-exclusion.ps1", "1".repeat(64), 56),
      entry("src/common/VERSION", "6".repeat(64), 57),
      entry("README.md", "f".repeat(64), 60),
    ];
    const m = buildSourceManifest(inputs);
    expect(m.projection).toBe("source");
    expect(m.entries.map((e) => e.path).sort()).toEqual([
      "scripts/consumer/common.ps1",
      "scripts/consumer/distribution-exclusion.ps1",
      "scripts/consumer/install-sync-common.ps1",
      "scripts/install.ps1",
      "src/antigravity/skills/agentdev-x/SKILL.md",
      "src/codex/commands/agentdev/req-define.md",
      "src/common/VERSION",
      "src/common/commands/agentdev/case-run.md",
      "src/common/guards/gh-write/guard.ts",
      "src/common/skills/agentdev-foo/SKILL.md",
      "src/senpi/skill-discovery/discovery.ts",
    ]);
  });

  test("rejects zero-target manifest (no entries)", () => {
    expect(() => buildSourceManifest([])).toThrow();
  });

  // 空経路の fail-closed（loadAndClassify の blobs が空で届いた場合）:
  // runtime エントリのみで必須 bootstrap パスが欠ける候補ツリーは
  // "missing required bootstrap path" で拒否され、空の source manifest
  // が黙って成立する経路を残さない。
  test("rejects when required bootstrap paths are missing (empty-path guard)", () => {
    const runtimeOnly: ManifestEntryInput[] = [
      entry("src/common/skills/agentdev-foo/SKILL.md", "a".repeat(64), 20),
    ];
    expect(() => buildSourceManifest(runtimeOnly)).toThrow(/missing required bootstrap path/);
  });

  test("rejects invalid sha256", () => {
    const inputs: ManifestEntryInput[] = [
      entry("src/common/skills/agentdev-foo/SKILL.md", "short", 1),
    ];
    expect(() => buildSourceManifest(inputs)).toThrow();
  });
});

describe("manifest / buildLinkManifest", () => {
  test("maps source runtime entries to the area-table placements with identical digests", () => {
    const runtime = [
      entry("src/common/commands/agentdev/case-run.md", "a".repeat(64), 10),
      entry("src/common/skills/agentdev-foo/SKILL.md", "b".repeat(64), 20),
      entry("src/common/tools/agentdev-gh/index.ts", "0".repeat(64), 15),
      entry("src/common/guards/gh-write/guard.ts", "2".repeat(64), 16),
      entry("src/opencode/plugins/agentdev-gh-write-guard/plugin.ts", "1".repeat(64), 25),
      entry("src/senpi/skill-discovery/discovery.ts", "3".repeat(64), 26),
      entry("src/codex/commands/agentdev/req-define.md", "4".repeat(64), 27),
      entry("src/antigravity/skills/agentdev-x/SKILL.md", "5".repeat(64), 28),
    ];
    const m = buildLinkManifest(runtime);
    expect(m.entries.map((e) => e.path).sort()).toEqual([
      ".agents/agentdev/antigravity/skills/agentdev-x/SKILL.md",
      ".agents/agentdev/codex/commands/agentdev/req-define.md",
      ".agents/agentdev/common/guards/gh-write/guard.ts",
      ".agents/agentdev/senpi/skill-discovery/discovery.ts",
      ".agents/skills/agentdev-foo/SKILL.md",
      ".opencode/commands/agentdev/case-run.md",
      ".opencode/plugins/agentdev-gh-write-guard/plugin.ts",
      ".opencode/tools/agentdev-gh/index.ts",
    ]);
    // Identical digests required.
    for (const e of m.entries) {
      const original = runtime.find((r) => r.sha256 === e.sha256);
      expect(original).toBeDefined();
    }
  });

  // 空経路の fail-closed: bootstrap エントリのみで runtime が空の候補ツリーは
  // source manifest としては成立するが、link（runtime の配置写像）が
  // "zero target entries" で拒否され、空の link manifest が黙って成立する
  // 経路を残さない。
  test("rejects zero target entries (runtime-empty candidate tree)", () => {
    expect(() => buildLinkManifest([])).toThrow(/zero target entries/);
  });
});

describe("manifest / placement mapping coverage (source prefix per mapping)", () => {
  test("every runtime prefix maps to a placement path", () => {
    const samples: readonly [string, string][] = [
      ["src/common/commands/agentdev/x.md", ".opencode/commands/agentdev/x.md"],
      ["src/common/skills/agentdev-foo/SKILL.md", ".agents/skills/agentdev-foo/SKILL.md"],
      ["src/common/tools/agentdev-gh/index.ts", ".opencode/tools/agentdev-gh/index.ts"],
      ["src/common/guards/gh-write/guard.ts", ".agents/agentdev/common/guards/gh-write/guard.ts"],
      ["src/opencode/plugins/agentdev-gh-write-guard/plugin.ts", ".opencode/plugins/agentdev-gh-write-guard/plugin.ts"],
      ["src/senpi/discovery.ts", ".agents/agentdev/senpi/discovery.ts"],
      ["src/codex/req-define.md", ".agents/agentdev/codex/req-define.md"],
      ["src/antigravity/x.md", ".agents/agentdev/antigravity/x.md"],
    ];
    for (const [runtimePath, expected] of samples) {
      expect(mapRuntimeToLinkPath(runtimePath)).toBe(expected);
    }
  });

  test("each exported source runtime prefix resolves through the placement mapping (drift guard)", () => {
    expect(RUNTIME_PREFIXES.length).toBeGreaterThan(0);
    for (const prefix of RUNTIME_PREFIXES) {
      const sample = prefix.endsWith("/") ? `${prefix}sample-entry.md` : `${prefix}sample/skill.md`;
      expect(() => mapRuntimeToLinkPath(sample)).not.toThrow();
    }
  });

  test("a runtime path with no placement mapping fails the manifest build (never maps silently)", () => {
    expect(() => mapRuntimeToLinkPath("scripts/install.ps1")).toThrow(/not a runtime path/);
    expect(() => buildLinkManifest([entry("scripts/install.ps1", "a".repeat(64), 1)])).toThrow(/not a runtime path/);
    expect(() => mapRuntimeToLinkPath("src/common/README.md")).toThrow(/not a runtime path/);
  });

  test("bootstrap paths are excluded from the link projection", () => {
    expect(isRequiredRuntimePath("src/common/VERSION")).toBe(false);
    expect(classifySourceSubset("src/common/VERSION")).toBe("bootstrap");
  });
});

describe("manifest / manifestEntryEquals", () => {
  test("equal when all fields match", () => {
    const a = entry("a.md", "x".repeat(64), 5);
    const b = entry("a.md", "x".repeat(64), 5);
    expect(manifestEntryEquals(a, b)).toBe(true);
  });
  test("unequal on size differ", () => {
    const a = entry("a.md", "x".repeat(64), 5);
    const b = entry("a.md", "x".repeat(64), 6);
    expect(manifestEntryEquals(a, b)).toBe(false);
  });
});

describe("manifest / diffManifests", () => {
  test("returns empty diff for identical manifests", () => {
    const entries = [
      entry("a.md", "x".repeat(64), 5),
      entry("b.md", "y".repeat(64), 6),
    ];
    const diff = diffManifests(entries, entries);
    expect(diff.extra).toEqual([]);
    expect(diff.missing).toEqual([]);
    expect(diff.digest_mismatches).toEqual([]);
  });
  test("detects extra entry in actual", () => {
    const expected = [entry("a.md", "x".repeat(64), 5)];
    const actual = [
      entry("a.md", "x".repeat(64), 5),
      entry("b.md", "y".repeat(64), 6),
    ];
    const diff = diffManifests(expected, actual);
    expect(diff.extra.map((e) => e.path)).toEqual(["b.md"]);
  });
  test("detects missing entry in actual", () => {
    const expected = [
      entry("a.md", "x".repeat(64), 5),
      entry("b.md", "y".repeat(64), 6),
    ];
    const actual = [entry("a.md", "x".repeat(64), 5)];
    const diff = diffManifests(expected, actual);
    expect(diff.missing.map((e) => e.path)).toEqual(["b.md"]);
  });
  test("detects digest mismatch", () => {
    const expected = [entry("a.md", "x".repeat(64), 5)];
    const actual = [entry("a.md", "z".repeat(64), 5)];
    const diff = diffManifests(expected, actual);
    expect(diff.digest_mismatches.map((e) => e.path)).toEqual(["a.md"]);
  });
});
