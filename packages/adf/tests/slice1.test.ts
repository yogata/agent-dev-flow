import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createGithubAdapter } from "../src/adapters/github.ts";
import { AdfStore } from "../src/core/store.ts";
import { type CaseState, DEFAULT_PHASES, type InitiativeState } from "../src/core/types.ts";

const CLI_ENTRY = resolve(import.meta.dir, "../src/cli/main.ts");

describe("AdfStore and Slice 1 foundation", () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "adf-slice1-"));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  test("init creates default config, supports custom config, and rejects double init without force", () => {
    const store = new AdfStore(tempDir);
    expect(store.isInitialized()).toBe(false);

    const config = store.init();
    expect(store.isInitialized()).toBe(true);
    expect(config).toEqual({
      schemaVersion: 1,
      phases: [...DEFAULT_PHASES],
      github: { mode: "none" },
      trace: { stage: "manufacturing" },
    });

    expect(() => store.init()).toThrow(/Already initialized/);

    const updated = store.init({
      phases: ["req", "design", "impl"],
      githubMode: "read-only",
      repo: "example/repo",
      traceStage: "v-model",
      force: true,
    });
    expect(updated).toEqual({
      schemaVersion: 1,
      phases: ["req", "design", "impl"],
      github: { mode: "read-only", repo: "example/repo" },
      trace: { stage: "v-model" },
    });
    expect(store.loadConfig()).toEqual(updated);
  });

  test("loadConfig fails closed on corrupted JSON, invalid github.mode, or empty phases", () => {
    const store = new AdfStore(tempDir);
    store.init();

    writeFileSync(store.paths.configPath, "{ broken json", "utf8");
    expect(() => store.loadConfig()).toThrow(/Invalid JSON/);

    writeFileSync(
      store.paths.configPath,
      JSON.stringify({
        schemaVersion: 1,
        phases: ["requirements"],
        github: { mode: "invalid-mode" },
        trace: { stage: "manufacturing" },
      }),
      "utf8",
    );
    expect(() => store.loadConfig()).toThrow(/invalid github\.mode/);

    writeFileSync(
      store.paths.configPath,
      JSON.stringify({
        schemaVersion: 1,
        phases: [],
        github: { mode: "none" },
        trace: { stage: "manufacturing" },
      }),
      "utf8",
    );
    expect(() => store.loadConfig()).toThrow(/non-empty array/);
  });

  test("initiatives and cases round-trip cleanly", () => {
    const store = new AdfStore(tempDir);
    store.init();

    const initiative: InitiativeState = {
      id: "init-001",
      title: "Core Workflow",
      targetVersion: "1.0.0",
      currentPhase: "requirements",
      terminated: false,
      transitions: [],
      updatedAt: "2027-01-02T00:00:00.000Z",
    };
    const caseState: CaseState = {
      id: "case-001",
      title: "Add local store",
      mode: "fast",
      status: "open",
      initiativeId: "init-001",
      acceptanceCriteria: ["store persists json"],
      evidence: [],
      updatedAt: "2027-01-02T00:00:00.000Z",
    };

    store.saveInitiative(initiative);
    store.saveCase(caseState);

    expect(store.listInitiatives()).toEqual([initiative]);
    expect(store.listCases()).toEqual([caseState]);
  });

  test("lock enforces exclusive ownership and fails closed on foreign owner", () => {
    const store = new AdfStore(tempDir);
    store.init();

    expect(store.readLock()).toBeNull();
    const lock = store.acquireLock("agent-a", "phase-transition");
    expect(lock.owner).toBe("agent-a");
    expect(store.readLock()?.owner).toBe("agent-a");

    expect(() => store.acquireLock("agent-b", "case-run")).toThrow(/already held by "agent-a"/);
    expect(() => store.releaseLock("agent-b")).toThrow(/Cannot release lock held by "agent-a"/);

    store.releaseLock("agent-a");
    expect(store.readLock()).toBeNull();

    const reacquired = store.acquireLock("agent-b", "case-run");
    expect(reacquired.owner).toBe("agent-b");
  });

  test("GithubAdapter enforces none / read-only / sync boundaries", () => {
    const none = createGithubAdapter("none");
    expect(none.capabilities()).toEqual({ mode: "none", canRead: false, canWrite: false });
    expect(() => none.assertReadAllowed("issue_read")).toThrow(/disabled/);
    expect(() => none.assertWriteAllowed("issue_create")).toThrow(/disabled/);

    const readOnly = createGithubAdapter("read-only");
    expect(readOnly.capabilities()).toEqual({ mode: "read-only", canRead: true, canWrite: false });
    expect(() => readOnly.assertReadAllowed("issue_read")).not.toThrow();
    expect(() => readOnly.assertWriteAllowed("issue_create")).toThrow(/disabled/);

    const sync = createGithubAdapter("sync");
    expect(sync.capabilities()).toEqual({ mode: "sync", canRead: true, canWrite: true });
    expect(() => sync.assertReadAllowed("issue_read")).not.toThrow();
    expect(() => sync.assertWriteAllowed("issue_create")).not.toThrow();
  });

  test("CLI init and status work end-to-end and status fails when uninitialized", () => {
    const uninit = Bun.spawnSync(["bun", "run", CLI_ENTRY, "status", "--root", tempDir, "--json"]);
    expect(uninit.exitCode).toBe(1);
    const uninitJson = JSON.parse(uninit.stdout.toString("utf8"));
    expect(uninitJson.initialized).toBe(false);

    const initProc = Bun.spawnSync([
      "bun",
      "run",
      CLI_ENTRY,
      "init",
      "--root",
      tempDir,
      "--github-mode",
      "read-only",
      "--json",
    ]);
    expect(initProc.exitCode).toBe(0);
    const initJson = JSON.parse(initProc.stdout.toString("utf8"));
    expect(initJson.initialized).toBe(true);
    expect(initJson.config.github.mode).toBe("read-only");

    const statusProc = Bun.spawnSync(["bun", "run", CLI_ENTRY, "status", "--root", tempDir, "--json"]);
    expect(statusProc.exitCode).toBe(0);
    const statusJson = JSON.parse(statusProc.stdout.toString("utf8"));
    expect(statusJson.initialized).toBe(true);
    expect(statusJson.githubCapabilities).toEqual({
      mode: "read-only",
      canRead: true,
      canWrite: false,
    });
    expect(statusJson.initiativesCount).toBe(0);
    expect(statusJson.casesCount).toBe(0);
    expect(statusJson.lock).toBeNull();
  });
});
