---
id: 2026-12-06-case-close-condition-id-hand-transcription-error
created_at: 2026-12-06T00:21:46+09:00
source: case-close capture (Root Case #4377 の case-close STEP-5 の機械工程で観測した逸脱)
status: unreviewed
---

# 機械工程入力の条件 ID を報告本文の表から手転記したことに由来するハッシュ部の誤記

- **課題**: 完了条件の条件 ID (`cond-<行番号>-<ハッシュ>`) を、報告本文の条件一覧表を経由して手転記すると、ハッシュ部の誤記が入り、機械工程の受入評価が violations として返す。機械抽出の結果から入力へ渡せば起きない誤りが、報告本文という中間媒体を挟むことで発生した
- **期待する処分**: 条件 ID を報告本文の表を経由させず、機械抽出の結果 (extractCompletionCheckboxes の出力) から機械工程入力へ渡す規律を case-close の手順または検証記録の様式に持たせるか、入力検証の violations に一致候補を提示するかを判断する
- **出典**: Root Case #4377 の case-close (STEP-5 の機械工程 pre-merge、1 回目の実行)
- **実証根拠**: AC-004 の条件 ID の正は `cond-122-c7112d706876173d`。報告本文の条件一覧表はハッシュ部が 1 文字誤っていた (`...7087...`)。1 回目の実行の violations 2 件はこの転記誤りに由来し、機械抽出の結果から ID を読み直して修正した
- **関連**: learning `2026-12-01-long-jp-transcription-byte-verify-w5.md` と `2026-12-02-long-issue-body-hand-transfer-byte-exact.md` (手転記の byte 検証の既存の学び)
