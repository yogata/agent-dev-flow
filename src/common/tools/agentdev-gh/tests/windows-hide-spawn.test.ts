import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const AGENTDEV_GH_DIR = resolve(import.meta.dir, "..");

interface CapturedSpawnCall {
  file: string;
  args: string[];
  windowsHide: boolean | undefined;
}

function runInIsolatedBunTest(snippet: string): CapturedSpawnCall[] {
  const dir = mkdtempSync(join(tmpdir(), "adf-winhide-probe-"));
  const testFile = join(dir, "probe.test.ts");
  const outFile = join(dir, "calls.json");
  const code = `
    import { test, mock } from "bun:test";
    import { writeFileSync } from "node:fs";
    const calls: Array<{ file: string; args: string[]; windowsHide: boolean | undefined }> = [];
    mock.module("node:child_process", () => ({
      spawnSync(file: string, args: readonly string[], options?: { windowsHide?: boolean }) {
        calls.push({ file, args: [...args], windowsHide: options?.windowsHide });
        return { status: 0, stdout: "", stderr: "" };
      },
    }));
    test("probe", async () => {
      ${snippet}
      writeFileSync(${JSON.stringify(outFile)}, JSON.stringify(calls), "utf8");
    });
  `;
  try {
    writeFileSync(testFile, code, "utf8");
    const r = Bun.spawnSync([process.execPath, "test", testFile], {
      cwd: AGENTDEV_GH_DIR,
      stdout: "pipe",
      stderr: "pipe",
      windowsHide: true,
    });
    if (r.exitCode !== 0) {
      throw new Error(
        `isolated bun test failed (exit=${r.exitCode}):\nSTDOUT:\n${r.stdout.toString("utf8")}\nSTDERR:\n${r.stderr.toString("utf8")}`,
      );
    }
    return JSON.parse(require("node:fs").readFileSync(outFile, "utf8")) as CapturedSpawnCall[];
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("agentdev_gh in-process spawnSync windowsHide regression", () => {
  test("repo-resolution.ts passes windowsHide: true when resolving repo via gh", () => {
    const tmp = mkdtempSync(join(tmpdir(), "adf-winhide-repo-"));
    try {
      const moduleUrl = new URL("../repo-resolution.ts", import.meta.url).href;
      const calls = runInIsolatedBunTest(`
        delete process.env.AGENTDEV_GH_REPO;
        const { defaultResolveRepo } = await import(${JSON.stringify(moduleUrl)});
        defaultResolveRepo(${JSON.stringify(tmp)});
      `);
      expect(calls.length).toBeGreaterThanOrEqual(1);
      expect(calls[0]?.file).toBe("gh");
      expect(calls[0]?.windowsHide).toBe(true);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  test("runner-cli.ts passes windowsHide: true in defaultGhExec", () => {
    const moduleUrl = new URL("../runner-cli.ts", import.meta.url).href;
    const calls = runInIsolatedBunTest(`
      const { defaultGhExec } = await import(${JSON.stringify(moduleUrl)});
      defaultGhExec()("gh", ["--version"]);
    `);
    expect(calls.length).toBe(1);
    expect(calls[0]?.file).toBe("gh");
    expect(calls[0]?.windowsHide).toBe(true);
  });

  test("close-acceptance.ts passes windowsHide: true in gitCommonDir", () => {
    const tmp = mkdtempSync(join(tmpdir(), "adf-winhide-close-"));
    try {
      const moduleUrl = new URL("../close-acceptance.ts", import.meta.url).href;
      const calls = runInIsolatedBunTest(`
        const { defaultCloseAcceptanceIo } = await import(${JSON.stringify(moduleUrl)});
        defaultCloseAcceptanceIo().gitCommonDir(${JSON.stringify(tmp)});
      `);
      expect(calls.length).toBe(1);
      expect(calls[0]?.file).toBe("git");
      expect(calls[0]?.windowsHide).toBe(true);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });

  test("local/runner-local.ts passes windowsHide: true in verifyCommitExists", () => {
    const tmp = mkdtempSync(join(tmpdir(), "adf-winhide-local-"));
    try {
      const issuesDir = join(tmp, ".agentdev", "issues");
      const moduleUrl = new URL("../local/runner-local.ts", import.meta.url).href;
      const calls = runInIsolatedBunTest(`
        const { LocalRunner } = await import(${JSON.stringify(moduleUrl)});
        const runner = new LocalRunner({ issuesDir: ${JSON.stringify(issuesDir)} });
        (runner as unknown as { verifyCommitExists: (h: string) => unknown }).verifyCommitExists("deadbeef");
      `);
      expect(calls.length).toBe(1);
      expect(calls[0]?.file).toBe("git");
      expect(calls[0]?.windowsHide).toBe(true);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
