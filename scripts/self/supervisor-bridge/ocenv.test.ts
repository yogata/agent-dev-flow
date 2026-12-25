/**
 * ocenv / opencode bridge shim の実 shim 経路試験（合成値のみ）。
 * 実環境の HKCU\Environment には触れない。列挙コマンド（powershell.exe）を PATH 上の
 * 模擬で置き換え、実秘密の値は一切使わない（REQ-091-002, REQ-091-005）。
 * ADF-COVERS(implementation): REQ-091-001, REQ-091-002, REQ-091-005
 */
import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const DIR = import.meta.dir;
const OCENV = path.join(DIR, "ocenv");
const SHIM = path.join(DIR, "opencode");

// 環境前提条件: PATH 上の bash の解決先が MSYS 互換であること（橋のガイドの前提。
// Git Bash / MSYS2 環境を想定）。判定は PATH 上の bash の解決先のパスで行い、
// MSYS 互換でない bash.exe（C:\Windows\System32 配下の WSL 起動用のもの）は
// 試験のために起動しない。前提を満たさない場合は bun:test の正式な skip として
// 表示し、解決した bash と正規整備手段を示す（無条件の恒常 skip ではない）。
function resolveBashOnPath(): string | null {
  const name = process.platform === "win32" ? "bash.exe" : "bash";
  for (const dir of (process.env.PATH ?? "").split(path.delimiter)) {
    if (dir === "") continue;
    const candidate = path.join(dir, name);
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

const bashResolvedPath = resolveBashOnPath();
const system32BashPrefix = path.join(
  process.env.SystemRoot ?? "C:\\Windows", "System32",
).toLowerCase() + path.sep;
const bashResolvedIsWslLauncher = bashResolvedPath !== null &&
  process.platform === "win32" &&
  bashResolvedPath.toLowerCase().startsWith(system32BashPrefix);
const bashPreconditionOk = bashResolvedPath !== null && !bashResolvedIsWslLauncher;
const ocenvSuite = bashPreconditionOk ? describe : describe.skip;
const bashSkipNote = bashPreconditionOk ? "" : bashResolvedPath === null
  ? "（skip: PATH 上に bash が解決されない。正規整備手段: docs/guides/supervisor-credential-bridge.md の前提どおり Git Bash / MSYS2 環境を整備すること）"
  : `（skip: PATH 上の bash の解決先 ${bashResolvedPath} は MSYS 互換でない（WSL 起動用）。正規整備手段: docs/guides/supervisor-credential-bridge.md の前提どおり Git Bash / MSYS2 を PATH で先に解決される位置へ導入すること）`;

const FAKE_DIR = mkdtempSync(path.join(tmpdir(), "ocenv-fake-"));
afterAll(() => {
  rmSync(FAKE_DIR, { recursive: true, force: true });
});

/** 列挙コマンドを模擬へ差し替える環境変数（PATH の先頭に powershell.exe の模擬を置く）。 */
function fakeEnumerator(enumCmd: string): Record<string, string> {
  const fake = path.join(FAKE_DIR, "powershell.exe");
  writeFileSync(fake, `#!/usr/bin/env bash\n${enumCmd}\n`);
  chmodSync(fake, 0o755);
  return { PATH: `${FAKE_DIR}${path.delimiter}${process.env.PATH ?? ""}` };
}

// 合成値の 1 エントリ（"name=value" の UTF-8 base64）を列挙出力へ整形する。
function payload(entries: string[]): string {
  const lines = entries.map((e) => Buffer.from(e, "utf8").toString("base64"));
  return `printf '%s\\n' ${lines.map((l) => `'${l}'`).join(" ")}`;
}

function runOcenv(args: string[], opts: {
  entries: string[];
  env?: Record<string, string>;
  enumExit?: number;
}): { status: number; stdout: string; stderr: string } {
  const enumCmd = opts.enumExit !== undefined
    ? `exit ${opts.enumExit}`
    : payload(opts.entries);
  const r = spawnSync("bash", [OCENV, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...fakeEnumerator(enumCmd), ...opts.env },
  });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

// 子プロセス内で環境変数の値を <name>|<value>| の形で厳密に吐く（値の改行も保持）。
function dumpArgs(names: string[]): string[] {
  return ["bash", "-c", `for n in ${names.map((n) => `'${n}'`).join(" ")}; do printf '%s|%s|\\n' "$n" "\${!n}"; done`];
}

ocenvSuite(`ocenv 値保全（合成値・実 shim 経路）${bashSkipNote}`, () => {
  test("通常の合成値を未設定変数へ供給する", () => {
    const r = runOcenv(dumpArgs(["ADF_T4268_PLAIN"]), { entries: ["ADF_T4268_PLAIN=plain-value"] });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("ADF_T4268_PLAIN|plain-value|");
  });

  test("等号を含む値を完全に供給する", () => {
    const r = runOcenv(dumpArgs(["ADF_T4268_EQ"]), { entries: ["ADF_T4268_EQ=a=b=c"] });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("ADF_T4268_EQ|a=b=c|");
  });

  test("末尾改行を含む値を失わずに供給する", () => {
    const r = runOcenv(dumpArgs(["ADF_T4268_NL"]), { entries: ["ADF_T4268_NL=abc\n\n"] });
    expect(r.status).toBe(0);
    expect(r.stdout).toBe("ADF_T4268_NL|abc\n\n|\n");
  });

  test("ocenv の内部変数名と衝突する名前も供給する", () => {
    const names = ["line", "entry", "name", "value", "PAIRS", "ENUM_OUTPUT", "ENUM_STATUS", "ENUM_PS"];
    const entries = names.map((n, i) => `${n}=collide-${i}`);
    const r = runOcenv(dumpArgs(names), { entries });
    expect(r.status).toBe(0);
    for (let i = 0; i < names.length; i++) {
      expect(r.stdout).toContain(`${names[i]}|collide-${i}|`);
    }
  });

  test("既存の値を上書きしない（空文字列設定を含む）", () => {
    const r = runOcenv(dumpArgs(["ADF_T4268_EXIST", "ADF_T4268_EMPTY"]), {
      entries: ["ADF_T4268_EXIST=from-registry", "ADF_T4268_EMPTY=from-registry"],
      env: { ADF_T4268_EXIST: "from-parent", ADF_T4268_EMPTY: "" },
    });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("ADF_T4268_EXIST|from-parent|");
    expect(r.stdout).toContain("ADF_T4268_EMPTY||");
  });

  test("既存の空値がレジストリ側の空値でも区別して保持する", () => {
    const r = runOcenv(dumpArgs(["ADF_T4268_REGEMPTY"]), {
      entries: ["ADF_T4268_REGEMPTY="],
    });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("ADF_T4268_REGEMPTY||");
  });

  test("大文字小文字が異なる名前は別変数として判定し、既存の小文字名を保護する", () => {
    const r = runOcenv(dumpArgs(["adf_t4268_case", "ADF_T4268_CASE"]), {
      entries: ["adf_t4268_case=from-registry", "ADF_T4268_CASE=from-registry"],
      env: { adf_t4268_case: "from-parent" },
    });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain("adf_t4268_case|from-parent|");
    expect(r.stdout).toContain("ADF_T4268_CASE|from-registry|");
  });

  test("不正な変数名のエントリは供給せず跳ね、実行先は起動する", () => {
    const r = runOcenv(dumpArgs(["ADF_T4268_OK"]), {
      entries: ["BAD-NAME=x", "9START=x", "ADF_T4268_OK=ok"],
    });
    expect(r.status).toBe(0);
    expect(r.stderr).toContain("invalid variable name");
    expect(r.stdout).toContain("ADF_T4268_OK|ok|");
    expect(r.stdout).not.toContain("BAD-NAME|");
  });

  test("不正 base64 のエントリは供給せず跳ね、実行先は起動する", () => {
    const enumCmd = `printf '%s\\n' '!!!not-base64!!!' '${Buffer.from("ADF_T4268_OK=ok").toString("base64")}'`;
    const r = spawnSync("bash", [OCENV, ...dumpArgs(["ADF_T4268_OK"])], {
      encoding: "utf8",
      env: { ...process.env, ...fakeEnumerator(enumCmd) },
    });
    expect(r.status).toBe(0);
    expect(r.stderr).toContain("bad base64");
    expect(r.stdout).toContain("ADF_T4268_OK|ok|");
  });

  test("列挙失敗では実行先を起動せず終了コード 1（fail-closed）", () => {
    const r = runOcenv(["bash", "-c", "echo started"], { entries: [], enumExit: 7 });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("fail-closed");
    expect(r.stdout).not.toContain("started");
  });
});

ocenvSuite(`引数と終了値の引渡し${bashSkipNote}`, () => {
  test("空白・等号を含む引数と実行先の終了値がそのまま渡る", () => {
    const r = runOcenv(["bash", "-c", 'printf \'%s|\' "$1" "$2"; exit 23', "--", "a b", "x=y"], {
      entries: ["ADF_T4268_PLAIN=v"],
    });
    expect(r.status).toBe(23);
    expect(r.stdout).toContain("a b|x=y|");
  });

  test("起動不能な実行先は終了コード 127", () => {
    const r = runOcenv(["/nonexistent/adf-t4268-no-such-command"], { entries: [] });
    expect(r.status).toBe(127);
  });

  test("引数なしは使い方を表示して終了コード 64", () => {
    const r = runOcenv([], { entries: [] });
    expect(r.status).toBe(64);
    expect(r.stderr).toContain("usage:");
  });
});

ocenvSuite(`opencode bridge shim（実 shim 経路）${bashSkipNote}`, () => {
  test("shim が ocenv 経由で本体を起動し、合成値の供給と引数・終了値が渡る", () => {
    const body = path.join(DIR, "test-fixture-body.sh");
    const r = spawnSync("bash", [SHIM, "arg one", "x=y"], {
      encoding: "utf8",
      env: {
        ...process.env,
        ...fakeEnumerator(payload(["ADF_T4268_VIA_SHIM=through-shim"])),
        OPENCODE_BODY: body,
      },
    });
    expect(r.status).toBe(23);
    expect(r.stdout).toContain("ADF_T4268_VIA_SHIM|through-shim|");
    expect(r.stdout).toContain("args|arg one|x=y|");
  });

  test("本体が実在しないパスでは shim は失敗する", () => {
    const r = spawnSync("bash", [SHIM], {
      encoding: "utf8",
      env: { ...process.env, ...fakeEnumerator(payload([])), OPENCODE_BODY: "/nonexistent/adf-t4268-body" },
    });
    expect(r.status).toBe(127);
  });
});



