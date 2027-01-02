import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { AdfStore } from "../src/core/store.ts";
import { recordLearning } from "../src/engine/learning.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

function runAdf(args: string[]) {
  return Bun.spawnSync(["bun", "run", CLI_ENTRY, ...args]);
}

describe("Slice 5: purified learning module", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice5-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("records and filters learnings across the 4 allowed categories", () => {
    const store = new AdfStore(tempDir);
    store.init();

    recordLearning(store, {
      id: "l-dom",
      category: "domain",
      title: "Billing cutoff",
      insight: "Month-end cutoff uses UTC.",
    });
    recordLearning(store, {
      id: "l-arch",
      category: "architecture",
      title: "Local-first state",
      insight: "Keep engine state authoritative locally.",
      sourceRef: "DEC-LOCAL",
    });

    expect(store.listLearnings()).toHaveLength(2);
    expect(store.listLearnings("domain").map((r) => r.id)).toEqual(["l-dom"]);
    expect(store.listLearnings("architecture").map((r) => r.sourceRef)).toEqual(["DEC-LOCAL"]);
    expect(store.listLearnings("design")).toEqual([]);
  });

  test("rejects duplicates and non-allowed categories fail-closed", () => {
    const store = new AdfStore(tempDir);
    store.init();

    expect(() =>
      recordLearning(store, {
        id: "l-bad",
        // @ts-expect-error testing runtime fail-closed validation
        category: "prompt-patch",
        title: "Add reminder",
        insight: "Tell LLM not to skip steps",
      }),
    ).toThrow(/Invalid learning category/);

    recordLearning(store, {
      id: "l-1",
      category: "collaboration",
      title: "Explicit approval",
      insight: "Surface tradeoffs before asking approval.",
    });
    expect(() =>
      recordLearning(store, {
        id: "l-1",
        category: "collaboration",
        title: "Dup",
        insight: "Dup",
      }),
    ).toThrow(/already exists/);
  });

  test("CLI learning add/list E2E works and rejects invalid category", () => {
    expect(runAdf(["init", "--root", tempDir, "--json"]).exitCode).toBe(0);

    const bad = runAdf([
      "learning",
      "add",
      "--root",
      tempDir,
      "--id",
      "l-bad",
      "--category",
      "prompt-patch",
      "--title",
      "Bad",
      "--insight",
      "Nope",
      "--json",
    ]);
    expect(bad.exitCode).toBe(1);

    const add = runAdf([
      "learning",
      "add",
      "--root",
      tempDir,
      "--id",
      "l-des",
      "--category",
      "design",
      "--title",
      "DAG links",
      "--insight",
      "Represent traceability links as a DAG.",
      "--json",
    ]);
    expect(add.exitCode).toBe(0);

    const list = runAdf(["learning", "list", "--root", tempDir, "--category", "design", "--json"]);
    expect(list.exitCode).toBe(0);
    const parsed = JSON.parse(list.stdout.toString("utf8"));
    expect(parsed.items.map((i: { id: string }) => i.id)).toEqual(["l-des"]);
  });
});
