---
id: 2026-12-25-case-close-4504-req101-021-reopen-unit-wording-confusable-with-routine-report-exclusion
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# 対象要件 REQ-101-021 の記録単位名「停止と対応する再開」が REQ-101-006 の定型的報告コメント除外と初読で混同しやすい

- **課題**: 対象要件（REQ-101-021）の記録単位名「停止と対応する再開」と REQ-101-006 の「着手・引き渡し・再開の定型的な報告コメントを生成しない」は初読で混同しやすい。記録単位の「停止と対応する再開」は再開単体のコメント生成を意味せず、Design 確定事項の「再開に伴ってコメントを生成せず、停止のコメントを更新しない」と整合する。表現の明確化は REQ 文書側の検討候補。
- **期待する処分**: REQ-101-021 の記録単位名の表現明確化（REQ 文書側の文言検討）。REQ 変更は正規経路（req-define からの要件化）での判断対象であり、本 item は混同の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（実行担当記載）。REQ-101-021、REQ-101-006、docs/designs/workflows/issue-lifecycle-records.md の「確定事項」節。
- **実証根拠**: Issue #4504 の実行中に完了条件 1 の読み下しで 2 条項の初読混同が発生し、Design 確定事項との照合で解消した経過（PR #4507 本文の完了条件 1 の達成記録）。
