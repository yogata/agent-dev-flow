// Senpi guard 接続（guard 共通判定への接続点）。
//
// マルチホスト原本モデル Design「guard 編集解釈の分離」節に
// 従い、Senpi ホスト接続側は生の書込み経路の意味論を解釈レイヤ
//（lib/command-write-interpreter.ts）で正準化し、gh WRITE 迂回検出の
// 共通判定（src/common/guards/gh-write/）へ接続する。本モジュールは
// Senpi ホストの plugin/hook 配線から消費される接続契約を提供する
//（実配備の hook 形状は Wave 3 の全組合せ試験で確定する）。
//
// fail-closed:
//   - コマンド解釈の検査不能（command 引数の欠落・非 string・空文字列）: block
//   - 検出器の異常終了: block
//   - gh WRITE 迂回の検出: block
//   - 本接続は副作用を持たない（fs 書込みなし）。block は副作用前の停止であり、
//     実行強制（throw）は enforce 関数が担う。

import {
  detectGhWriteCommand,
  formatBlockReason,
  type GhWriteVerdict,
} from "../../../../common/guards/gh-write/gh-command-detector.ts";
import { interpretSenpiRawWriteCommand } from "./command-write-interpreter.ts";

export type GuardConnectionVerdict =
  | { readonly outcome: "allow" }
  | { readonly outcome: "block"; readonly reason: string };

export class GuardBlockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GuardBlockError";
  }
}

export function allow(): GuardConnectionVerdict {
  return { outcome: "allow" };
}

export function block(reason: string): GuardConnectionVerdict {
  return { outcome: "block", reason };
}

/**
 * Senpi 生の書込み経路（コマンド実行系）を gh WRITE 迂回検出の共通判定へ接続
 * して判定する。コマンド文字列が検証不能な場合は検査不能の成功扱いを避ける
 * ため block を返す（fail-closed）。
 */
export function evaluateSenpiRawWriteCommand(
  args: Record<string, unknown>,
): GuardConnectionVerdict {
  const interpretation = interpretSenpiRawWriteCommand(args);
  if (!interpretation.ok) {
    return block(
      `agentdev-guard-connection (Senpi): cannot verify command invocation (${interpretation.detail}); blocked per fail-closed`,
    );
  }
  let verdict: GhWriteVerdict;
  try {
    verdict = detectGhWriteCommand(interpretation.command);
  } catch (e) {
    return block(
      `agentdev-guard-connection (Senpi): detection crashed (${e instanceof Error ? e.message : String(e)}); blocked per fail-closed`,
    );
  }
  if (verdict.kind === "block") {
    return block(formatBlockReason(verdict));
  }
  return allow();
}

/**
 * 判定を強制適用する。block 判定なら GuardBlockError を投げて呼出側の
 * 副作用実行を停止させる。allow 判定は何もしない。
 */
export function enforceSenpiRawWriteCommand(args: Record<string, unknown>): void {
  const verdict = evaluateSenpiRawWriteCommand(args);
  if (verdict.outcome === "block") throw new GuardBlockError(verdict.reason);
}
