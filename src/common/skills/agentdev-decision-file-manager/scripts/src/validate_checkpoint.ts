// checkpoint.md 引き継ぎ情報の決定的検証
// 使用: bun validate_checkpoint.ts <checkpoint-path>
// 出力: 検証結果 JSON（stdout）
// 検査: 存在、UTF-8（BOM なし）、必須節（現在工程 / 次のステップ / 証跡 / 再開条件）、サイズ目安（2〜3 KB）
import { readFileSync, existsSync } from "node:fs";

const TARGET_BYTES = 3 * 1024;
const REQUIRED_SECTIONS = ["## 現在工程", "## 次のステップ", "## 証跡", "## 再開条件"] as const;

interface CheckpointValidation {
  readonly ok: boolean;
  readonly path: string;
  readonly sizeBytes: number;
  readonly withinTarget: boolean;
  readonly missingSections: readonly string[];
  readonly errors: readonly string[];
}

function validateCheckpoint(raw: Uint8Array): Omit<CheckpointValidation, "path"> {
  const errors: string[] = [];
  let text: string;
  let sizeBytes = raw.length;
  if (raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
    errors.push("UTF-8 BOM が付与されている（BOM なし UTF-8 で保存すること）");
    text = new TextDecoder("utf-8").decode(raw.slice(3));
  } else {
    text = new TextDecoder("utf-8").decode(raw);
  }
  const missingSections = REQUIRED_SECTIONS.filter((s) => !text.includes(s));
  for (const s of missingSections) errors.push(`必須節が欠落: ${s}`);
  const withinTarget = sizeBytes <= TARGET_BYTES;
  return { ok: errors.length === 0, sizeBytes, withinTarget, missingSections, errors };
}

function main(): void {
  const path = process.argv[2];
  if (!path) {
    console.error("使用方法: bun validate_checkpoint.ts <checkpoint-path>");
    process.exit(2);
  }
  if (!existsSync(path)) {
    const result: CheckpointValidation = {
      ok: false,
      path,
      sizeBytes: 0,
      withinTarget: false,
      missingSections: [...REQUIRED_SECTIONS],
      errors: ["checkpoint ファイルが存在しない"],
    };
    console.log(JSON.stringify(result, null, 2));
    process.exit(1);
  }
  const raw = readFileSync(path);
  const core = validateCheckpoint(raw);
  const result: CheckpointValidation = { ok: core.ok, path, ...core };
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.ok ? 0 : 1);
}

main();
