//
// Antigravity ホストの agentdev_gh adapter のテスト。
//
// gh に固定された実行経路を gh CLI のステートフル stub で通しで検証する
// （実ネットワーク・実 gh なし）。主要操作系列が共通判定（読み戻し検証）
// を通過すること、gh の事前確認が失敗すれば操作の前に停止すること、操作
// 失敗が別経路への切り替えなく構造化失敗として返ることを検証する。CLI は
// 実起動（bun spawn）で引数異常を検証する。
//

import { describe, expect, test } from "bun:test";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { spawnSync } from "node:child_process";
import {
  assertGitHubSequenceOutcomes,
  createGitHubStub,
  executeStepOnSurface,
  runSurfaceSequence,
} from "../../common/tools/agentdev-gh/tests/four-combination-shared.ts";
import type { GhExec } from "../../common/tools/agentdev-gh/runner-cli.ts";
import {
  createAgentdevGhAdapterSurface,
  type AgentdevGhAdapterDeps,
} from "../../common/tools/agentdev-gh/gh-adapter.ts";
import { antigravityAgentdevGhAdapterDeps } from "../github/agentdev-gh-adapter.ts";

const REPO = "owner/repo";

function makeTempRoot(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "antigravity-adapter-"));
}

function rmrf(p: string): void {
  fs.rmSync(p, { recursive: true, force: true });
}

/** gh CLI の stub（事前確認 gh repo view と操作系 gh api の両方を横取り）。 */
function stubExecOf(stub: ReturnType<typeof createGitHubStub>, repoViewStatus = 0): GhExec {
  return (file, args) =>
    args[0] === "repo"
      ? repoViewStatus === 0
        ? { status: 0, stdout: JSON.stringify({ nameWithOwner: REPO }), stderr: "" }
        : { status: repoViewStatus, stdout: "", stderr: "gh: auth required" }
      : stub.exec(file, args);
}

function depsOf(exec: GhExec): AgentdevGhAdapterDeps {
  return {
    ...antigravityAgentdevGhAdapterDeps,
    resolveRepo: () => ({ repo: REPO }),
    execGh: exec,
  };
}

describe("Antigravity adapter / gh 固定経路の操作契約", () => {
  test("主要操作系列が共通判定（読み戻し検証）を通過する", async () => {
    const stub = createGitHubStub();
    const root = makeTempRoot();
    try {
      const surface = createAgentdevGhAdapterSurface(depsOf(stubExecOf(stub)));
      const outcomes = await runSurfaceSequence(surface, root, "1");
      assertGitHubSequenceOutcomes(outcomes, stub);
    } finally {
      rmrf(root);
    }
  });

  test("gh の事前確認が失敗すれば GitHub 操作の前に停止する（config-uninterpretable）", async () => {
    const stub = createGitHubStub();
    const root = makeTempRoot();
    try {
      const surface = createAgentdevGhAdapterSurface(depsOf(stubExecOf(stub, 1)));
      const outcome = await executeStepOnSurface(surface, root, {
        operation: "issue_read",
        args: { number: 1 },
      });
      expect(outcome.ok).toBe(false);
      expect(outcome.failure?.kind).toBe("config-uninterpretable");
      expect(stub.issues).toHaveLength(0);
    } finally {
      rmrf(root);
    }
  });

  test("操作失敗は別経路への切り替えなく構造化失敗として返る", async () => {
    const stub = createGitHubStub();
    const root = makeTempRoot();
    try {
      let apiCalls = 0;
      const exec: GhExec = (file, args) => {
        if (args[0] === "api") {
          apiCalls += 1;
          if (args[1] === "-X") {
            return { status: 1, stdout: "", stderr: "gh: HTTP 500" };
          }
        }
        return stubExecOf(stub)(file, args);
      };
      const surface = createAgentdevGhAdapterSurface(depsOf(exec));
      const bodyFile = path.join(root, "body.md");
      fs.writeFileSync(bodyFile, "b", "utf8");
      const outcome = await executeStepOnSurface(surface, root, {
        operation: "issue_create",
        args: { title: "t", body_file: bodyFile, labels: [], role: "tracking" },
      });
      expect(outcome.ok).toBe(false);
      expect(outcome.failure?.kind).toBe("operation-failed");
      expect(apiCalls).toBe(1);
      expect(stub.issues).toHaveLength(0);
    } finally {
      rmrf(root);
    }
  });
});

describe("Antigravity adapter / CLI の実起動", () => {
  const ADAPTER = path.resolve(import.meta.dir, "../github/agentdev-gh-adapter.ts");

  test("要求ファイルが JSON でない場合は invalid-input で終了 1（実 gh に触れない）", () => {
    const root = makeTempRoot();
    try {
      const requestFile = path.join(root, "request.json");
      fs.writeFileSync(requestFile, "not-json{{{", "utf8");
      const r = spawnSync("bun", [ADAPTER, "--input", requestFile], {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env },
      });
      expect(r.status).toBe(1);
      const parsed = JSON.parse(r.stdout ?? "") as { ok: boolean; failure: { kind: string; detail: string } };
      expect(parsed.ok).toBe(false);
      expect(parsed.failure.kind).toBe("invalid-input");
      expect(parsed.failure.detail).toContain("not valid JSON");
    } finally {
      rmrf(root);
    }
  }, 60000);
});
