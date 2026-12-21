---
id: 2026-12-11-bun-regex-angle-design-count-backtick-tolerant
created_at: 2026-12-11T14:52:00+09:00
source: case-close capture (PR #4426 の Findings/learning。Epic #4411 Wave-2 #4415)
status: deferred
moved_at: 2026-12-21
---

# bun の正規表現で `<…>` Design（コードスパン直後の Design 言及）を数えるときは閉じ括弧と Design の間のバッククォート 1 文字を許容する

- **問題事象**: Markdown 中の `<…> Design` 形式（コードスパン直後の Design 言及）を数える正規表現が、バッククォートを許容しない書き方だと一致 0 件になる。Phase A の基線計測（case-ready 7 行）を再現する検査で 0 行しか数えられない逸脱が起きた
- **発生局面**: 実装（Epic #4411 Wave-2 #4415 の case-run STEP-S3 基線再現実行）
- **検知方法**: 手動確認（基線値 7 行に対する再現実行の結果が 0 行で一致しないことの突合。PR #4426 の Findings/learning に記録）
- **根本原因**: 対象の本文では Design 言及が `` `<…>` Design `` の形で書かれ、閉じ山括弧と Design の間にコードスパン終端のバッククォートが 1 文字入る。`<[^<>\n]+> ?Design` のようにバッククォートを許容しないパターンではこの形に一致しない
- **自律対応内容**: 計数パターンを `<[^<>\n]+>`? ?Design`（閉じ括弧と Design の間のバッククォート 1 文字を許容）へ修正し、基線 7 行を再現した。PR #4426 の受入 grep（acceptance-grep.ts の angle-Design パターン・QG-4 再検証でも同一パターンで再実行）に反映
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 同じ `<…> Design` 計数パターンを使う後続単位（#4425 の case-open・quality-gates 適用、#4416 の最終受入測定）の基線計測でも同じ許容が必要
- **再発条件**: バッククォートを許容しない山括弧 Design 言及の計数パターンを、コードスパン付きの本文へ適用したとき
- **予防策候補**: 山括弧 + 直後の装飾文字（バッククォート等）を許容する計数パターンを検証手順の規定に統一し、基線値での再現確認を最初の検証ステップに含める
- **想定反映先**: 受入 grep スクリプト（受入時一回限りの実行用。恒久 checker の新設は対象外）、#4425・#4416 の検証手順
- **関連**: PR #4426（`## Findings / Capture候補` の learning 項）、.agentdev/tmp/4415/case-run/acceptance-grep.ts、Issue #4415
- **タグ**: `#bun` `#正規表現` `#design-reference-counting`
