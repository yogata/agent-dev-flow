/**
 * パス同士の重なり判定（純関数。I/O なし）。
 * 兄弟間の実変更交差検出（sibling-changes.ts）が使う。大文字小文字を区別せず、
 * 同一パスまたは親子関係（prefix/）にあるときに重なると判定する。
 */

export function overlap(a: string, b: string): boolean {
  a = a.toLowerCase();
  b = b.toLowerCase();
  return a === b || a.startsWith(b + "/") || b.startsWith(a + "/");
}
