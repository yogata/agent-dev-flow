import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { type CommandRunner, normalizeBodyDigest } from "../src/adapters/github.ts";
import { runGhCommand } from "../src/cli/commands/gh.ts";
import { AdfStore } from "../src/core/store.ts";
import { openCase, transitionCaseStatus } from "../src/engine/case.ts";
import { addTheme, startInitiative, transitionPhase } from "../src/engine/phase.ts";
import { runVerify } from "../src/engine/verify.ts";
import { addTraceLink, addTraceNode } from "../src/trace/graph.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

function runAdf(args: string[]) {
  return Bun.spawnSync(["bun", "run", CLI_ENTRY, ...args]);
}

describe("Slice 7: hardening (locks, gh CLI, invariants, case context, doc verify, trace remove)", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice7-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("write CLI commands fail closed when foreign lock is held and release lock after success", () => {
    const store = new AdfStore(tempDir);
    store.init();

    store.acquireLock("foreign-owner", "busy");
    expect(
      runAdf(["phase", "start", "--root", tempDir, "--id", "i1", "--title", "T", "--version", "1.0.0", "--json"]).exitCode,
    ).toBe(1);
    expect(
      runAdf(["case", "open", "--root", tempDir, "--id", "c1", "--title", "C", "--mode", "fast", "--criteria", "ok", "--json"]).exitCode,
    ).toBe(1);
    expect(
      runAdf(["trace", "node", "add", "--root", tempDir, "--id", "REQ-1", "--kind", "requirement", "--json"]).exitCode,
    ).toBe(1);
    expect(
      runAdf([
        "learning",
        "add",
        "--root",
        tempDir,
        "--id",
        "L1",
        "--category",
        "design",
        "--title",
        "t",
        "--insight",
        "i",
        "--json",
      ]).exitCode,
    ).toBe(1);
    expect(store.readLock()?.owner).toBe("foreign-owner");

    // init --force also rejects when lock is held
    expect(() => store.init({ force: true })).toThrow(/lock is held/);

    store.releaseLock("foreign-owner");

    expect(
      runAdf(["phase", "start", "--root", tempDir, "--id", "i1", "--title", "T", "--version", "1.0.0", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["case", "open", "--root", tempDir, "--id", "c1", "--title", "C", "--mode", "fast", "--criteria", "ok", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["trace", "node", "add", "--root", tempDir, "--id", "REQ-1", "--kind", "requirement", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf([
        "learning",
        "add",
        "--root",
        tempDir,
        "--id",
        "L1",
        "--category",
        "design",
        "--title",
        "t",
        "--insight",
        "i",
        "--json",
      ]).exitCode,
    ).toBe(0);

    expect(store.readLock()).toBeNull();
  });

  test("adf gh enforces modes, verifies body digest on read-back, and supports --body-file", () => {
    const store = new AdfStore(tempDir);
    store.init({ githubMode: "none" });
    expect(runGhCommand(["issue", "view", "--number", "1", "--root", tempDir, "--json"]).exitCode).toBe(1);

    store.init({ githubMode: "read-only", repo: "example/repo", force: true });
    const roRunner: CommandRunner = {
      run: (_cmd, args) => {
        if (args[0] === "issue" && args[1] === "view") {
          return {
            exitCode: 0,
            stdout: JSON.stringify({
              number: 5,
              title: "RO Issue",
              state: "OPEN",
              url: "https://github.com/example/repo/issues/5",
              body: "hello",
            }),
            stderr: "",
          };
        }
        return { exitCode: 1, stdout: "", stderr: "unexpected" };
      },
    };
    const roView = runGhCommand(["issue", "view", "--number", "5", "--root", tempDir, "--json"], {
      runner: roRunner,
    });
    expect(roView.exitCode).toBe(0);
    expect(JSON.parse(roView.stdout).issue.number).toBe(5);
    expect(
      runGhCommand(
        ["issue", "create", "--title", "Nope", "--body", "x", "--root", tempDir, "--json"],
        { runner: roRunner },
      ).exitCode,
    ).toBe(1);

    store.init({ githubMode: "sync", repo: "example/repo", force: true });
    const bodyFile = join(tempDir, "body.md");
    writeFileSync(bodyFile, "line1\nline2\n", "utf8");

    const syncRunner: CommandRunner = {
      run: (_cmd, args) => {
        if (args[0] === "issue" && args[1] === "create") {
          return { exitCode: 0, stdout: "https://github.com/example/repo/issues/77\n", stderr: "" };
        }
        if (args[0] === "issue" && args[1] === "view") {
          return {
            exitCode: 0,
            stdout: JSON.stringify({
              number: 77,
              title: "Synced",
              state: "OPEN",
              url: "https://github.com/example/repo/issues/77",
              body: "line1\r\nline2",
            }),
            stderr: "",
          };
        }
        return { exitCode: 1, stdout: "", stderr: "unexpected" };
      },
    };

    const created = runGhCommand(
      ["issue", "create", "--title", "Synced", "--body-file", "body.md", "--root", tempDir, "--json"],
      { runner: syncRunner },
    );
    expect(created.exitCode).toBe(0);
    expect(JSON.parse(created.stdout).issue.bodyDigest).toBe(normalizeBodyDigest("line1\nline2"));

    // mutually exclusive body options
    expect(
      runGhCommand(
        ["issue", "create", "--title", "Bad", "--body", "a", "--body-file", "body.md", "--root", tempDir, "--json"],
        { runner: syncRunner },
      ).exitCode,
    ).toBe(1);

    // read-back mismatch
    const mismatchRunner: CommandRunner = {
      run: (_cmd, args) => {
        if (args[0] === "issue" && args[1] === "create") {
          return { exitCode: 0, stdout: "https://github.com/example/repo/issues/78\n", stderr: "" };
        }
        return {
          exitCode: 0,
          stdout: JSON.stringify({
            number: 78,
            title: "Bad",
            state: "OPEN",
            url: "https://github.com/example/repo/issues/78",
            body: "tampered",
          }),
          stderr: "",
        };
      },
    };
    expect(
      runGhCommand(
        ["issue", "create", "--title", "Bad", "--body", "original", "--root", tempDir, "--json"],
        { runner: mismatchRunner },
      ).exitCode,
    ).toBe(1);
  });

  test("invariants reject --skip-trace-check and candidate theme promotion in phase transition", () => {
    const store = new AdfStore(tempDir);
    store.init();

    openCase(store, { id: "c1", title: "C", mode: "fast", acceptanceCriteria: ["ok"] });
    transitionCaseStatus(store, { id: "c1", status: "running" });

    const skipRes = runAdf([
      "case",
      "close",
      "--root",
      tempDir,
      "--id",
      "c1",
      "--evidence",
      "ok",
      "--skip-trace-check",
      "--json",
    ]);
    expect(skipRes.exitCode).toBe(1);
    expect(skipRes.stdout.toString("utf8")).toContain("Unknown option");

    startInitiative(store, { id: "i1", title: "Init", targetVersion: "1.0.0" });
    addTheme(store, { id: "CAND-1", initiativeId: "i1", title: "Candidate", isCandidate: true });
    expect(() =>
      transitionPhase(store, {
        initiativeId: "i1",
        approvedBy: "user",
        adopted: ["CAND-1"],
      }),
    ).toThrow(/candidate theme "CAND-1"/);
  });

  test("adf context supports --case and rejects missing or mutually exclusive flags", () => {
    const store = new AdfStore(tempDir);
    store.init();
    startInitiative(store, { id: "i1", title: "Init", targetVersion: "1.0.0" });
    openCase(store, {
      id: "c1",
      title: "Case One",
      mode: "define",
      initiativeId: "i1",
      acceptanceCriteria: ["spec agreed"],
    });

    const jsonRes = runAdf(["context", "--root", tempDir, "--case", "c1", "--json"]);
    expect(jsonRes.exitCode).toBe(0);
    const parsed = JSON.parse(jsonRes.stdout.toString("utf8"));
    expect(parsed.caseState.id).toBe("c1");
    expect(parsed.initiative.id).toBe("i1");
    expect(parsed.traceSummary.ok).toBe(true);

    const mdRes = runAdf(["context", "--root", tempDir, "--case", "c1"]);
    expect(mdRes.exitCode).toBe(0);
    expect(mdRes.stdout.toString("utf8")).toContain("# Case Context: Case One (c1)");

    expect(runAdf(["context", "--root", tempDir, "--json"]).exitCode).toBe(1);
    expect(
      runAdf(["context", "--root", tempDir, "--initiative", "i1", "--case", "c1", "--json"]).exitCode,
    ).toBe(1);
  });

  test("adf verify docs gate validates linked markdown documents", () => {
    const store = new AdfStore(tempDir);
    store.init();

    const goodDoc = join(tempDir, "good.md");
    writeFileSync(goodDoc, "---\ntitle: Good Doc\n---\n\n# Good Doc\n\nBody.\n", "utf8");
    addTraceNode(store, { id: "REQ-GOOD", kind: "requirement", path: "good.md" });
    expect(runVerify(store).ok).toBe(true);

    const bomDoc = join(tempDir, "bom.md");
    writeFileSync(bomDoc, "\uFEFF# BOM Doc\n", "utf8");
    addTraceNode(store, { id: "REQ-BOM", kind: "requirement", path: "bom.md" });
    const bomReport = runVerify(store);
    expect(bomReport.ok).toBe(false);
    expect(bomReport.gates.find((g) => g.name === "docs")?.detail).toContain("BOM");

    const noHeadingDoc = join(tempDir, "no-heading.md");
    writeFileSync(noHeadingDoc, "Just text without heading.\n", "utf8");
    addTraceNode(store, { id: "REQ-NH", kind: "requirement", path: "no-heading.md" });
    expect(runVerify(store).gates.find((g) => g.name === "docs")?.detail).toContain("heading");

    const badFmDoc = join(tempDir, "bad-fm.md");
    writeFileSync(badFmDoc, "---\ntitle:\n---\n\n# Title\n", "utf8");
    addTraceNode(store, { id: "REQ-FM", kind: "requirement", path: "bad-fm.md" });
    expect(runVerify(store).gates.find((g) => g.name === "docs")?.detail).toContain("title");
  });

  test("adf trace supports removing links and unreferenced nodes via CLI", () => {
    const store = new AdfStore(tempDir);
    store.init();
    addTraceNode(store, { id: "REQ-1", kind: "requirement" });
    addTraceNode(store, { id: "CODE-1", kind: "code" });
    addTraceLink(store, { from: "CODE-1", to: "REQ-1", relation: "implements" });

    // node with remaining link cannot be removed
    expect(
      runAdf(["trace", "node", "remove", "--root", tempDir, "--id", "REQ-1", "--json"]).exitCode,
    ).toBe(1);

    // remove link first, then nodes
    expect(
      runAdf([
        "trace",
        "link",
        "remove",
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
    expect(
      runAdf(["trace", "node", "remove", "--root", tempDir, "--id", "CODE-1", "--json"]).exitCode,
    ).toBe(0);
    expect(
      runAdf(["trace", "node", "remove", "--root", tempDir, "--id", "REQ-1", "--json"]).exitCode,
    ).toBe(0);
    expect(store.loadTraceGraph().nodes.length).toBe(0);
    expect(store.loadTraceGraph().links.length).toBe(0);
  });
});
