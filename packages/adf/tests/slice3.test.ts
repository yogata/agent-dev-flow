import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { AdfStore } from "../src/core/store.ts";
import {
  addTraceLink,
  addTraceNode,
  checkTraceGraph,
  computeTraceCoverage,
  computeTraceImpact,
} from "../src/trace/graph.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

function runAdf(args: string[]) {
  return Bun.spawnSync(["bun", "run", CLI_ENTRY, ...args]);
}

describe("Slice 3: graph-based traceability engine", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice3-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("Stage 1 full chain passes check, reports coverage, and computes impact with distance", () => {
    const store = new AdfStore(tempDir);
    store.init({ traceStage: "manufacturing" });
    writeFileSync(join(tempDir, "impl.ts"), "export const ok = true;\n", "utf8");

    addTraceNode(store, { id: "REQ-1", kind: "requirement", title: "Local-first" });
    addTraceNode(store, { id: "ISS-1", kind: "issue", title: "Offline sync" });
    addTraceNode(store, { id: "DEC-1", kind: "decision", title: "Use JSON store" });
    addTraceNode(store, { id: "DES-B1", kind: "design-basic", title: "Store arch" });
    addTraceNode(store, { id: "DES-D1", kind: "design-detail", title: "Store API" });
    addTraceNode(store, { id: "CODE-1", kind: "code", path: "impl.ts" });

    addTraceLink(store, { from: "ISS-1", to: "REQ-1", relation: "resolves" });
    addTraceLink(store, { from: "DEC-1", to: "ISS-1", relation: "refines" });
    addTraceLink(store, { from: "DES-B1", to: "DEC-1", relation: "refines" });
    addTraceLink(store, { from: "DES-D1", to: "DES-B1", relation: "refines" });
    addTraceLink(store, { from: "CODE-1", to: "DES-D1", relation: "implements" });

    const check = checkTraceGraph(store);
    expect(check.ok).toBe(true);
    expect(check.errors).toEqual([]);
    expect(check.warnings).toEqual([]);

    const coverage = computeTraceCoverage(store);
    expect(coverage.requirementCount).toBe(1);
    expect(coverage.coveredCount).toBe(1);
    expect(coverage.items[0].downstreamCount).toBe(5);
    expect(coverage.items[0].byKind.code).toEqual(["CODE-1"]);

    const impact = computeTraceImpact(store, "DEC-1");
    expect(impact.impacted.map((i) => [i.id, i.distance])).toEqual([
      ["DES-B1", 1],
      ["DES-D1", 2],
      ["CODE-1", 3],
    ]);
  });

  test("rejects invalid relation matrix, self-loop, duplicate link, and cycle", () => {
    const store = new AdfStore(tempDir);
    store.init();

    addTraceNode(store, { id: "REQ-1", kind: "requirement" });
    addTraceNode(store, { id: "DEC-1", kind: "decision" });
    addTraceNode(store, { id: "DES-B1", kind: "design-basic" });
    addTraceNode(store, { id: "CODE-1", kind: "code" });

    expect(() =>
      addTraceLink(store, { from: "REQ-1", to: "CODE-1", relation: "implements" }),
    ).toThrow(/Invalid trace relation/);

    expect(() =>
      addTraceLink(store, { from: "REQ-1", to: "REQ-1", relation: "refines" }),
    ).toThrow(/Self-loop/);

    addTraceLink(store, { from: "DEC-1", to: "REQ-1", relation: "refines" });
    expect(() =>
      addTraceLink(store, { from: "DEC-1", to: "REQ-1", relation: "refines" }),
    ).toThrow(/Duplicate trace link/);

    addTraceLink(store, { from: "DES-B1", to: "DEC-1", relation: "refines" });
    // Cycle attempt (also rejected by relation matrix)
    expect(() =>
      addTraceLink(store, { from: "DEC-1", to: "DES-B1", relation: "refines" }),
    ).toThrow(/Invalid trace relation/);
  });

  test("check detects orphan artifacts and missing file paths", () => {
    const store = new AdfStore(tempDir);
    store.init();

    addTraceNode(store, { id: "REQ-1", kind: "requirement" });
    addTraceNode(store, { id: "CODE-ORPHAN", kind: "code", path: "does-not-exist.ts" });

    const check = checkTraceGraph(store);
    expect(check.ok).toBe(false);
    expect(check.errors.map((e) => e.code).sort()).toEqual(["missing-path", "orphan-artifact"]);
    expect(check.warnings.map((w) => w.code)).toEqual(["uncovered-requirement"]);
  });

  test("Stage 2 v-model checks test-unit, test-integration, and test-system links", () => {
    const store = new AdfStore(tempDir);
    store.init({ traceStage: "v-model" });

    addTraceNode(store, { id: "REQ-1", kind: "requirement" });
    addTraceNode(store, { id: "DES-B1", kind: "design-basic" });
    addTraceNode(store, { id: "CODE-1", kind: "code" });

    addTraceLink(store, { from: "DES-B1", to: "REQ-1", relation: "refines" });
    addTraceLink(store, { from: "CODE-1", to: "DES-B1", relation: "implements" });

    const before = checkTraceGraph(store);
    expect(before.ok).toBe(true);
    expect(before.warnings.map((w) => w.code).sort()).toEqual([
      "missing-integration-test",
      "missing-system-test",
      "missing-unit-test",
    ]);

    addTraceNode(store, { id: "UT-1", kind: "test-unit" });
    addTraceNode(store, { id: "IT-1", kind: "test-integration" });
    addTraceNode(store, { id: "ST-1", kind: "test-system" });

    addTraceLink(store, { from: "UT-1", to: "CODE-1", relation: "verifies" });
    addTraceLink(store, { from: "IT-1", to: "DES-B1", relation: "verifies" });
    addTraceLink(store, { from: "ST-1", to: "REQ-1", relation: "verifies" });

    const after = checkTraceGraph(store);
    expect(after.ok).toBe(true);
    expect(after.errors).toEqual([]);
    expect(after.warnings).toEqual([]);
  });

  test("CLI trace E2E runs node/link/check/coverage/impact", () => {
    expect(runAdf(["init", "--root", tempDir, "--json"]).exitCode).toBe(0);
    expect(
      runAdf(["trace", "node", "add", "--root", tempDir, "--id", "REQ-1", "--kind", "requirement", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["trace", "node", "add", "--root", tempDir, "--id", "CODE-1", "--kind", "code", "--json"]).exitCode,
    ).toBe(0);

    const failCheck = runAdf(["trace", "check", "--root", tempDir, "--json"]);
    expect(failCheck.exitCode).toBe(1);

    expect(
      runAdf([
        "trace",
        "link",
        "add",
        "--root",
        tempDir,
        "--from",
        "CODE-1",
        "--to",
        "REQ-1",
        "--relation",
        "implements",
        "--json",
      ]).exitCode,
    ).toBe(0);

    const passCheck = runAdf(["trace", "check", "--root", tempDir, "--json"]);
    expect(passCheck.exitCode).toBe(0);

    const cov = runAdf(["trace", "coverage", "--root", tempDir, "--json"]);
    expect(cov.exitCode).toBe(0);
    expect(JSON.parse(cov.stdout.toString("utf8")).coveredCount).toBe(1);

    const imp = runAdf(["trace", "impact", "--root", tempDir, "--id", "REQ-1", "--json"]);
    expect(imp.exitCode).toBe(0);
    expect(JSON.parse(imp.stdout.toString("utf8")).impacted).toEqual([
      { id: "CODE-1", kind: "code", distance: 1 },
    ]);
  });
});
