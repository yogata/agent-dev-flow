import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { buildPhaseContext, formatPhaseContextMarkdown } from "../src/collab/context.ts";
import { AdfStore } from "../src/core/store.ts";
import {
  addTheme,
  applyAdoption,
  retireTheme,
  startInitiative,
  transitionPhase,
} from "../src/engine/phase.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

function runAdf(args: string[]) {
  return Bun.spawnSync(["bun", "run", CLI_ENTRY, ...args]);
}

describe("Slice 2: phase-driven engine and collaboration context", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice2-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("startInitiative validates duplicates and configured phases", () => {
    const store = new AdfStore(tempDir);
    store.init({ phases: ["requirements", "design", "implementation"] });

    const created = startInitiative(store, {
      id: "init-1",
      title: "Workflow Core",
      targetVersion: "1.0.0",
    });
    expect(created.currentPhase).toBe("requirements");
    expect(created.terminated).toBe(false);

    expect(() =>
      startInitiative(store, { id: "init-1", title: "Dup", targetVersion: "1.0.0" }),
    ).toThrow(/already exists/);

    expect(() =>
      startInitiative(store, {
        id: "init-2",
        title: "Bad Phase",
        targetVersion: "1.0.0",
        initialPhase: "unknown",
      }),
    ).toThrow(/Invalid initial phase/);
  });

  test("themes separate required and candidates and carry unresolved items on merge", () => {
    const store = new AdfStore(tempDir);
    store.init();
    startInitiative(store, { id: "init-1", title: "Demo", targetVersion: "0.1.0" });

    const required = addTheme(store, {
      id: "th-req",
      initiativeId: "init-1",
      title: "Auth requirements",
      unresolved: ["Q1"],
    });
    const candidate = addTheme(store, {
      id: "th-cand",
      initiativeId: "init-1",
      title: "Optional SSO",
      isCandidate: true,
      unresolved: ["Q2"],
    });

    expect(required.isCandidate).toBe(false);
    expect(candidate.isCandidate).toBe(true);

    expect(() =>
      retireTheme(store, { id: "th-cand", action: "merged", reason: "no target" }),
    ).toThrow(/requires at least one successorId/);

    const { retired, updatedSuccessors } = retireTheme(store, {
      id: "th-cand",
      action: "merged",
      successorIds: ["th-req"],
      reason: "Consolidated into auth requirements",
    });
    expect(retired.status).toBe("merged");
    expect(updatedSuccessors).toHaveLength(1);
    expect(updatedSuccessors[0].unresolved).toEqual(["Q1", "Q2"]);

    const ctx = buildPhaseContext(store, "init-1");
    expect(ctx.themes.required.map((t) => t.id)).toEqual(["th-req"]);
    expect(ctx.themes.candidates).toEqual([]);
    expect(ctx.themes.retiredCount).toBe(1);
    expect(ctx.unresolvedItems).toEqual(["Q1", "Q2"]);
  });

  test("applyAdoption requires approver, is idempotent for identical digest, and rejects conflicts", () => {
    const store = new AdfStore(tempDir);
    store.init();
    startInitiative(store, { id: "init-1", title: "Demo", targetVersion: "0.1.0" });

    expect(() =>
      applyAdoption(store, {
        id: "dec-1",
        initiativeId: "init-1",
        approvedBy: "  ",
        summary: "Adopt Local-first",
      }),
    ).toThrow(/approvedBy/);

    const first = applyAdoption(store, {
      id: "dec-1",
      initiativeId: "init-1",
      approvedBy: "alice",
      summary: "Adopt Local-first",
      affectedArtifacts: ["docs/arch.md"],
    });
    expect(first.duplicate).toBe(false);

    const retry = applyAdoption(store, {
      id: "dec-1",
      initiativeId: "init-1",
      approvedBy: "alice",
      summary: "Adopt Local-first",
      affectedArtifacts: ["docs/arch.md"],
    });
    expect(retry.duplicate).toBe(true);
    expect(retry.record.bodyDigest).toBe(first.record.bodyDigest);

    expect(() =>
      applyAdoption(store, {
        id: "dec-1",
        initiativeId: "init-1",
        approvedBy: "alice",
        summary: "Changed summary",
      }),
    ).toThrow(/digest mismatch/);
  });

  test("transitionPhase enforces explicit approval, carries unresolved items, is idempotent, and handles termination", () => {
    const store = new AdfStore(tempDir);
    store.init({ phases: ["requirements", "design"] });
    startInitiative(store, { id: "init-1", title: "Demo", targetVersion: "0.1.0" });
    addTheme(store, {
      id: "th-1",
      initiativeId: "init-1",
      title: "Core reqs",
      unresolved: ["open-q1"],
    });

    expect(() =>
      transitionPhase(store, { initiativeId: "init-1", approvedBy: "" }),
    ).toThrow(/explicit user approval/);

    const t1 = transitionPhase(store, {
      initiativeId: "init-1",
      approvedBy: "bob",
      adopted: ["REQ-A"],
      upstreamConstraints: ["local-first"],
      unresolved: ["open-q2"],
      candidates: ["future-idea"],
    });
    expect(t1.duplicate).toBe(false);
    expect(t1.initiative.currentPhase).toBe("design");
    expect(t1.transition.carryOver.unresolved).toEqual(["open-q1", "open-q2"]);

    const t1Dup = transitionPhase(store, {
      initiativeId: "init-1",
      approvedBy: "bob",
      toPhase: "design",
    });
    expect(t1Dup.duplicate).toBe(true);

    const md = formatPhaseContextMarkdown(buildPhaseContext(store, "init-1"));
    expect(md).toContain("`design`");
    expect(md).toContain("open-q1");
    expect(md).toContain("open-q2");

    const end = transitionPhase(store, { initiativeId: "init-1", approvedBy: "bob" });
    expect(end.transition.toPhase).toBeNull();
    expect(end.initiative.terminated).toBe(true);

    expect(() =>
      addTheme(store, { id: "th-after-end", initiativeId: "init-1", title: "Too late" }),
    ).toThrow(/terminated/);
  });

  test("CLI E2E completes one full phase cycle and carries upstream context forward", () => {
    expect(runAdf(["init", "--root", tempDir, "--phases", "req,design", "--json"]).exitCode).toBe(0);
    expect(
      runAdf([
        "phase",
        "start",
        "--root",
        tempDir,
        "--id",
        "init-e2e",
        "--title",
        "E2E",
        "--version",
        "1.0.0",
        "--json",
      ]).exitCode,
    ).toBe(0);
    expect(
      runAdf([
        "phase",
        "tasks",
        "add",
        "--root",
        tempDir,
        "--initiative",
        "init-e2e",
        "--id",
        "t1",
        "--title",
        "Scope",
        "--unresolved",
        "Q-scope",
        "--json",
      ]).exitCode,
    ).toBe(0);
    expect(
      runAdf([
        "phase",
        "apply",
        "--root",
        tempDir,
        "--initiative",
        "init-e2e",
        "--id",
        "d1",
        "--approved-by",
        "owner",
        "--summary",
        "Adopt scope",
        "--artifacts",
        "docs/scope.md",
        "--json",
      ]).exitCode,
    ).toBe(0);

    const tr = runAdf([
      "phase",
      "transition",
      "--root",
      tempDir,
      "--initiative",
      "init-e2e",
      "--approved-by",
      "owner",
      "--adopted",
      "scope-v1",
      "--json",
    ]);
    expect(tr.exitCode).toBe(0);

    const nextCtx = runAdf(["context", "--root", tempDir, "--initiative", "init-e2e", "--json"]);
    expect(nextCtx.exitCode).toBe(0);
    const parsed = JSON.parse(nextCtx.stdout.toString("utf8"));
    expect(parsed.initiative.currentPhase).toBe("design");
    expect(parsed.upstreamCarryOver.adopted).toEqual(["scope-v1"]);
    expect(parsed.unresolvedItems).toEqual(["Q-scope"]);
  });
});
