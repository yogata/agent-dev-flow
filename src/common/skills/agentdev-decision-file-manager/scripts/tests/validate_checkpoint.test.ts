// validate_checkpoint.ts の検証ロジック
import { describe, expect, test, afterAll } from "bun:test";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function runValidate(target: string): { code: number; json: { ok: boolean; sizeBytes: number; withinTarget: boolean; missingSections: string[]; errors: string[] } } {
  const proc = Bun.spawnSync(["bun", join(import.meta.dir, "..", "src", "validate_checkpoint.ts"), target]);
  const stdout = proc.stdout.toString();
  return { code: proc.exitCode ?? 1, json: stdout.length > 0 ? JSON.parse(stdout) : { ok: false, sizeBytes: 0, withinTarget: false, missingSections: [], errors: [] } };
}

const VALID_CHECKPOINT = [
  "# checkpoint",
  "",
  "## 現在工程",
  "",
  "case-close STEP-5 を実行済み。",
  "",
  "## 次のステップ",
  "",
  "STEP-6 の同期と Capture 回収から再開する。",
  "",
  "## 証跡",
  "",
  ".agentdev/tmp/case-1234/verify-1.json",
  "",
  "## 再開条件",
  "",
  "push 完了後に再開する。",
].join("\n");

describe("validate_checkpoint.ts: 検証ロジック", () => {
  const dir = mkdtempSync(join(tmpdir(), "adf-checkpoint-"));

  test("全必須節を持ち 2〜3 KB 以内の checkpoint は ok", () => {
    const p = join(dir, "ok.md");
    writeFileSync(p, VALID_CHECKPOINT, "utf-8");
    const { code, json } = runValidate(p);
    expect(code).toBe(0);
    expect(json.ok).toBe(true);
    expect(json.withinTarget).toBe(true);
    expect(json.missingSections).toEqual([]);
  });

  test("必須節欠落は失敗する（failing case の成立証明）", () => {
    const p = join(dir, "missing.md");
    const broken = VALID_CHECKPOINT.replace("## 証跡", "## 退避先");
    writeFileSync(p, broken, "utf-8");
    const { code, json } = runValidate(p);
    expect(code).toBe(1);
    expect(json.ok).toBe(false);
    expect(json.missingSections).toContain("## 証跡");
  });

  test("存在しない checkpoint は失敗する", () => {
    const { code, json } = runValidate(join(dir, "absent.md"));
    expect(code).toBe(1);
    expect(json.ok).toBe(false);
  });

  test("BOM 付きは検証エラーになる", () => {
    const p = join(dir, "bom.md");
    writeFileSync(p, Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(VALID_CHECKPOINT, "utf-8")]));
    const { json } = runValidate(p);
    expect(json.ok).toBe(false);
    expect(json.errors.some((e) => e.includes("BOM"))).toBe(true);
  });

  test("3KB を超える checkpoint は withinTarget=false を報告する", () => {
    const p = join(dir, "big.md");
    const big = VALID_CHECKPOINT + "\n<!-- 詰め物 -->\n" + "x".repeat(3200);
    writeFileSync(p, big, "utf-8");
    const { json } = runValidate(p);
    expect(json.withinTarget).toBe(false);
    expect(json.sizeBytes).toBeGreaterThan(3 * 1024);
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });
});
