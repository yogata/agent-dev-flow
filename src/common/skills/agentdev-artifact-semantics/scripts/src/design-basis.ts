// CLI: design-basis — 単一の有効規約解決を消費する設計責務判定。
//
// 入力:
//   --root（検証対象リポジトリのルート。絶対パス推奨）
//   --req（要件行ID。1行）
//   --coverage-report-file（agentdev-traceability coverage --req <reqId> の stdout JSON を
//     保存したファイル。宣言解析の正規所有者からの報告を消費する）
// 採用規約の解決は対象 root の正規配置先（.agentdev/adopted-conventions.yaml）から
// 採用規約機構の解決器が行う単一の有効規約解決であり、本 CLI は独自の解決経路を持たない。
//
// 出力: stdout に JSON。解決が判断留保（unresolvable）のときは解決結果の語彙と理由を
// 出力し終了コード 0 で返す（解決器の公開操作契約と同一。移行期デフォルトへ降格しない）。
// 決定性: 同一入力から同一の JSON を返す。

import { readFileSync } from "node:fs";
import { assessDesignBasis, DesignBasisError } from "../lib/design-basis.ts";
import { emitJson, fail, parseArgs, resolveRoot } from "../lib/cli_utils.ts";

export function main(argv: readonly string[]): void {
  const args = parseArgs(argv);
  const root = args.get("root");
  const req = args.get("req");
  const coverageReportFile = args.get("coverage-report-file");
  if (!root || !req || !coverageReportFile) {
    fail(
      "使い方: bun src/design-basis.ts --root <repo-root> --req <REQ-{NNNN}-{MMM}> --coverage-report-file <coverage.json>",
    );
  }
  const resolvedRoot = resolveRoot(root!);
  let coverageJson: string;
  try {
    coverageJson = readFileSync(coverageReportFile!, "utf-8");
  } catch {
    fail(`coverage 報告ファイルを読み取れない（${coverageReportFile}）`);
  }
  let result;
  try {
    result = assessDesignBasis(resolvedRoot, coverageJson);
  } catch (error) {
    if (error instanceof DesignBasisError) {
      fail(error.message);
    }
    fail(`design-basis の実行に失敗した: ${error instanceof Error ? error.message : "unknown error"}`);
  }
  emitJson(result);
}

if (import.meta.main) {
  main(process.argv.slice(2));
}
