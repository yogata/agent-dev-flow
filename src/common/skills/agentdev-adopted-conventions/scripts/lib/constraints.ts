// 採用宣言の値制約検証（ISO 8601 日付、パス脱出、採用宣言の参照関係の循環）。
// v5 採用規約機構 Design「解決手順」節の fail-closed 事例（循環・不正日付・パス脱出）
// の機械検査を所有する。いずれも受理しない（検出は解決の実行前に行われ、
// schema 不適合として解決を実行せず判断留保とする。移行期デフォルトへ自動降格しない）。

import type { AdoptedProcess } from "./schema.ts";

const ISO_8601_DATE_RE =
  /^(\d{4})-(\d{2})-(\d{2})(T(\d{2}):(\d{2})(:(\d{2})(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 1: case 3: case 5: case 7: case 8: case 10: case 12:
      return 31;
    case 4: case 6: case 9: case 11:
      return 30;
    case 2:
      return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 29 : 28;
    default:
      return 0;
  }
}

/** ISO 8601 で解釈でき、かつ実在する日付か（決定的。timezone と現在時刻に依存しない）。 */
export function isRealIso8601Date(value: string): boolean {
  const match = ISO_8601_DATE_RE.exec(value);
  if (match === null) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month)) return false;
  const hour = match[5];
  const minute = match[6];
  const second = match[8];
  if (hour !== undefined && Number(hour) > 23) return false;
  if (minute !== undefined && Number(minute) > 59) return false;
  if (second !== undefined && Number(second) > 59) return false;
  return true;
}

/**
 * 採用宣言が参照するパスが対象リポジトリのルート外を指すか（受理しない事例）。
 * 正規化後のパスで判定する（バックスラッシュ置換と ./ セグメントの除去だけで済ませない）。
 * ルート外参照: .. セグメント、絶対パス、UNC、ドライブ文字、URL（scheme）形式。
 */
export function isEscapingArtifactPath(rawPath: string): boolean {
  const posix = rawPath.replaceAll("\\", "/");
  if (posix.startsWith("//") || posix.startsWith("/")) return true;
  const normalized = posix
    .split("/")
    .filter((segment) => segment !== "." && segment !== "")
    .join("/");
  if (normalized === "") return true;
  if (/^[A-Za-z]:/.test(normalized)) return true;
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(normalized)) return true;
  return normalized.split("/").some((segment) => segment === "..");
}

/**
 * 採用済み工程の参照関係（宣言が別の宣言を参照する関係: requires と restructuredFrom）
 * に循環がある場合、その閉路を構成する工程 id の列を返す。閉路がなければ null を返す。
 */
export function findProcessReferenceCycle(
  processes: readonly AdoptedProcess[],
): readonly string[] | null {
  const knownIds = new Set(processes.map((p) => p.id));
  const edges = new Map<string, readonly string[]>();
  for (const process of processes) {
    edges.set(
      process.id,
      [...process.requires, ...process.restructuredFrom].filter((target) => knownIds.has(target)),
    );
  }
  const done = new Set<string>();
  const visit = (path: readonly string[]): readonly string[] | null => {
    const id = path[path.length - 1];
    if (id === undefined || done.has(id)) return null;
    const earlier = path.indexOf(id);
    if (earlier >= 0 && earlier < path.length - 1) return path.slice(earlier);
    for (const target of edges.get(id) ?? []) {
      const cycle = visit([...path, target]);
      if (cycle !== null) return cycle;
    }
    done.add(id);
    return null;
  };
  for (const process of processes) {
    const cycle = visit([process.id]);
    if (cycle !== null) return cycle;
  }
  return null;
}
