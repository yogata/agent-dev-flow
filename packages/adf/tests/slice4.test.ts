import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { AdfStore } from "../src/core/store.ts";
import { closeCase, openCase, transitionCaseStatus } from "../src/engine/case.ts";
import { computeNextActions } from "../src/engine/next.ts";
import { startInitiative } from "../src/engine/phase.ts";
import { runVerify } from "../src/engine/verify.ts";
import { addTraceLink, addTraceNode } from "../src/trace/graph.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

function runAdf(args: string[]) {
  return Bun.spawnSync(["bun", "run", CLI_ENTRY, ...args]);
}

describe("Slice 4: case engine, next actions, verify gate, and full WF->Agile E2E", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice4-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("openCase and transitionCaseStatus enforce criteria, initiative ref, and mode rules", () => {
    const store = new AdfStore(tempDir);
    store.init();

    expect(() =>
      openCase(store, { id: "c1", title: "Empty", mode: "fast", acceptanceCriteria: [] }),
    ).toThrow(/acceptance criterion/);

    expect(() =>
      openCase(store, {
        id: "c1",
        title: "Bad init",
        mode: "fast",
        initiativeId: "missing-init",
        acceptanceCriteria: ["ok"],
      }),
    ).toThrow(/not found/);

    const defineCase = openCase(store, {
      id: "c-def",
      title: "Feature",
      mode: "define",
      acceptanceCriteria: ["spec agreed"],
    });
    expect(defineCase.status).toBe("open");
    expect(() =>
      transitionCaseStatus(store, { id: "c-def", status: "running" }),
    ).toThrow(/Transition to "ready" first/);

    transitionCaseStatus(store, { id: "c-def", status: "ready" });
    expect(transitionCaseStatus(store, { id: "c-def", status: "running" }).status).toBe("running");

    const fastCase = openCase(store, {
      id: "c-fast",
      title: "Bugfix",
      mode: "fast",
      acceptanceCriteria: ["fixed"],
    });
    expect(fastCase.status).toBe("open");
    expect(transitionCaseStatus(store, { id: "c-fast", status: "running" }).status).toBe("running");
  });

  test("closeCase fails closed without evidence or when trace check fails", () => {
    const store = new AdfStore(tempDir);
    store.init();

    openCase(store, { id: "c1", title: "Fix", mode: "fast", acceptanceCriteria: ["pass"] });
    transitionCaseStatus(store, { id: "c1", status: "running" });

    expect(() => closeCase(store, { id: "c1", evidence: [] })).toThrow(/evidence/);

    addTraceNode(store, { id: "ORPHAN", kind: "code" });
    expect(() => closeCase(store, { id: "c1", evidence: ["bun test: pass"] })).toThrow(
      /trace check failed/,
    );

    addTraceNode(store, { id: "REQ-1", kind: "requirement" });
    addTraceLink(store, { from: "ORPHAN", to: "REQ-1", relation: "implements" });
    const closed = closeCase(store, {
      id: "c1",
      evidence: ["bun test: pass"],
    });
    expect(closed.caseState.status).toBe("closed");
    expect(closed.caseState.evidence).toEqual(["bun test: pass"]);
    expect(closed.traceReport.ok).toBe(true);
  });

  test("computeNextActions prioritizes lock, trace errors, cases, initiatives, and idle", () => {
    const store = new AdfStore(tempDir);
    store.init();

    expect(computeNextActions(store).actions[0].kind).toBe("idle");

    startInitiative(store, { id: "i1", title: "Init", targetVersion: "1.0.0" });
    expect(computeNextActions(store).actions[0].kind).toBe("continue-phase");

    openCase(store, { id: "c1", title: "Def", mode: "define", acceptanceCriteria: ["ok"] });
    expect(computeNextActions(store).actions[0].kind).toBe("ready-case");

    transitionCaseStatus(store, { id: "c1", status: "ready" });
    expect(computeNextActions(store).actions[0].kind).toBe("run-case");

    transitionCaseStatus(store, { id: "c1", status: "running" });
    expect(computeNextActions(store).actions[0].kind).toBe("close-case");

    transitionCaseStatus(store, { id: "c1", status: "blocked", reason: "waiting" });
    expect(computeNextActions(store).actions[0].kind).toBe("unblock-case");

    addTraceNode(store, { id: "ORPHAN", kind: "code" });
    expect(computeNextActions(store).actions[0].kind).toBe("fix-trace");

    store.acquireLock("agent-x", "updating");
    expect(computeNextActions(store).actions[0].kind).toBe("wait-lock");
  });

  test("runVerify fails closed when any gate or command fails", () => {
    const store = new AdfStore(tempDir);
    store.init();

    const passReport = runVerify(store, {
      commands: ["echo ok"],
      runner: () => ({ exitCode: 0, stdout: "ok\n", stderr: "" }),
    });
    expect(passReport.ok).toBe(true);
    expect(passReport.gates.map((g) => g.passed)).toEqual([true, true, true, true]);

    const failReport = runVerify(store, {
      commands: ["failing-test"],
      runner: () => ({ exitCode: 1, stdout: "", stderr: "assertion failed" }),
    });
    expect(failReport.ok).toBe(false);
    expect(failReport.gates[3].passed).toBe(false);
    expect(failReport.gates[3].detail).toContain("assertion failed");
  });

  test("Full WF -> Agile CLI E2E in read-only GitHub mode", () => {
    expect(
      runAdf(["init", "--root", tempDir, "--github-mode", "read-only", "--phases", "requirements,design,implementation", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["phase", "start", "--root", tempDir, "--id", "i-main", "--title", "Main", "--version", "1.0.0", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["phase", "apply", "--root", tempDir, "--initiative", "i-main", "--id", "d1", "--approved-by", "owner", "--summary", "Adopt reqs", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["phase", "transition", "--root", tempDir, "--initiative", "i-main", "--approved-by", "owner", "--json"]).exitCode,
    ).toBe(0);

    expect(
      runAdf(["trace", "node", "add", "--root", tempDir, "--id", "REQ-1", "--kind", "requirement", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["trace", "node", "add", "--root", tempDir, "--id", "CODE-1", "--kind", "code", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["trace", "link", "add", "--root", tempDir, "--from", "CODE-1", "--to", "REQ-1", "--relation", "implements", "--json"]).exitCode,
    ).toBe(0);

    expect(
      runAdf(["case", "open", "--root", tempDir, "--id", "c1", "--title", "Implement REQ-1", "--mode", "fast", "--initiative", "i-main", "--criteria", "tests pass", "--json"]).exitCode,
    ).toBe(0);

    const nextBefore = JSON.parse(runAdf(["next", "--root", tempDir, "--json"]).stdout.toString("utf8"));
    expect(nextBefore.actions[0].kind).toBe("run-case");

    expect(runAdf(["case", "run", "--root", tempDir, "--id", "c1", "--json"]).exitCode).toBe(0);
    expect(runAdf(["verify", "--root", tempDir, "--json"]).exitCode).toBe(0);
    expect(
      runAdf(["case", "close", "--root", tempDir, "--id", "c1", "--evidence", "verify:pass", "--json"]).exitCode,
    ).toBe(0);

    const status = JSON.parse(runAdf(["status", "--root", tempDir, "--json"]).stdout.toString("utf8"));
    expect(status.githubCapabilities).toEqual({ mode: "read-only", canRead: true, canWrite: false });
    expect(status.initiativesCount).toBe(1);
    expect(status.casesCount).toBe(1);
  });
});
