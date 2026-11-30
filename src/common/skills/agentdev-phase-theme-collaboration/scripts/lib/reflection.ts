/**
 * 受領・採用・反映の状態照合と再実行の確定状態の読み直し（決定的処理）。
 * - 受領（内容の由来）・採用判断（正式な採用根拠）・反映済み（正規成果物への反映の完了）を
 *   区別する機械的な状態導出を提供する。受領記録だけでは採用済みと扱わず、
 *   採用判断があっても反映が未完了なら反映済みと扱わない
 * - 採用項目と正規成果物の機械照合は行集合包含（normalizeBody と同一の正規化規則）の
 *   決定的判定である。合格は反映の必要条件であり、意味のある増分（言い換え）の反映を
 *   漏らさない保証はない。未反映の列挙は反映確認対象の限定であり、適用前の実ファイル
 *   照合と採用判断を代替しない
 * - 受領記録（received/ の恒久実ファイル）から重複判定表と採用照合対象を再構築する。
 *   採否記録 JSON の恒久保存経路に依存しない
 * - 同一入力から同一の結果を返す（決定的）
 */

import { digestBody, extractEntries, normalizeBody, normalizeInput, type PriorDigestTable } from "./receive.ts";
import type { ReceivedRecordMeta } from "./schema.ts";

/** 受領側のライフサイクル状態（受領・採用判断・反映の分離の機械的部分）。 */
export type ReceivedPhaseState =
  | "not-received"
  | "received-only"
  | "adopted-not-reflected"
  | "reflected";

/**
 * 受領記録の有無・採用根拠・反映の有無から受領側の状態を導出する。
 * received が null は未受領。採用根拠のない受領は受領のみの状態であり
 * 採用済みと扱わない。採用判断があっても反映未完了なら反映済みと扱わない。
 */
export function deriveReceivedPhaseState(
  received: Pick<ReceivedRecordMeta, "adoptionBasis"> | null,
  reflectedToCanonical: boolean,
): ReceivedPhaseState {
  if (received === null) return "not-received";
  if (received.adoptionBasis === null) return "received-only";
  return reflectedToCanonical ? "reflected" : "adopted-not-reflected";
}

/**
 * 照合対象の行集合（重複判定・内容照合の共通正規化）。
 * 行末の空白は除去し、行頭のインデントは保持し、実質空の行は除去する。
 */
export function normalizeReflectionLines(text: string): readonly string[] {
  const body = normalizeBody(normalizeInput(text).split("\n"));
  return body.length === 0 ? [] : body.split("\n");
}

/**
 * 受領記録から重複判定表（--prior-received の機械様式）を構築する（O(n)）。
 * 受領本文をエントリ解析し、エントリごとの正規化 digest を再算出する。
 * 受領は採否とは独立した事実であり、判定表は採否区分に依存しない。
 */
export function priorDigestsFromReceivedRecord(
  file: string,
  body: string,
): PriorDigestTable {
  const digests = new Map<string, string>();
  for (const raw of extractEntries(normalizeInput(body))) {
    const entryBody = normalizeBody(raw.body);
    if (entryBody.length === 0) continue;
    digests.set(`${raw.id ?? ""}\u0000${raw.title}`, digestBody(entryBody));
  }
  return { kind: "received-record-digests", digests, label: file };
}

/** 採用照合対象の項目（受領記録から構築する）。 */
export interface AdoptedItem {
  readonly id: string;
  readonly title: string;
  readonly bodyDigest: string;
  /** 正規化済み本文。照合の内部入力であり、照合結果の出力には複写しない（証跡量契約）。 */
  readonly normalizedBody: string;
}

/**
 * 受領記録から採用照合対象の項目を構築する（O(n)）。
 * 採用判断は受領記録の採用根拠（adoptionBasis）のみから判定する（由来だけで採用済みと扱わない）。
 * 採用根拠のない受領（全エントリ不採用）は照合対象 0 件。
 * 受領単位の採用根拠ではエントリ単位の絞り込みはできないため、採用根拠のある受領の
 * 全エントリを照合対象とする（過剰包含は確認対象の増加のみであり重複適用を生まない）。
 */
export function adoptedItemsFromReceivedRecord(
  meta: Pick<ReceivedRecordMeta, "adoptionBasis">,
  body: string,
): readonly AdoptedItem[] {
  if (meta.adoptionBasis === null) return [];
  const items: AdoptedItem[] = [];
  for (const raw of extractEntries(normalizeInput(body))) {
    const entryBody = normalizeBody(raw.body);
    if (entryBody.length === 0) continue;
    items.push({ id: raw.id ?? "", title: raw.title, bodyDigest: digestBody(entryBody), normalizedBody: entryBody });
  }
  return items;
}

/** 機械照合の対象となる正規成果物の内容。 */
export interface ArtifactContent {
  readonly path: string;
  readonly text: string;
}

/** 1採用項目の機械照合結果。 */
export interface ItemReflectionAssessment {
  readonly id: string;
  readonly title: string;
  readonly bodyDigest: string;
  /** 行集合包含の機械照合上の反映済み。合格は反映の必要条件であり十分条件ではない。 */
  readonly reflected: boolean;
  /** reflected の場合に一致した成果物のパス。未反映は null。 */
  readonly reflectedPath: string | null;
}

/**
 * 採用項目と正規成果物の機械照合（行集合包含の決定的判定）。
 * 項目本文の実質行が成果物の実質行集合にすべて含まれるとき reflected とする。
 * 1項目に複数の成果物が一致する場合は入力順の先頭を報告する。
 */
export function assessReflection(
  items: readonly AdoptedItem[],
  artifacts: readonly ArtifactContent[],
): readonly ItemReflectionAssessment[] {
  const artifactLines = artifacts.map((artifact) => ({
    path: artifact.path,
    lines: new Set(normalizeReflectionLines(artifact.text)),
  }));
  return items.map((item) => {
    const itemLines = normalizeReflectionLines(item.normalizedBody);
    const matched = artifactLines.find((artifact) => itemLines.every((line) => artifact.lines.has(line)));
    return {
      id: item.id,
      title: item.title,
      bodyDigest: item.bodyDigest,
      reflected: matched !== undefined,
      reflectedPath: matched?.path ?? null,
    };
  });
}
