---
id: 2026-12-21-case-close-4480-req-draft-yaml-extract-mechanical-replace-no-transcription-error
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補〔learning〕)
status: unreviewed
---

## 2026-12-21: 要件ドラフトの draft-data YAML ブロックを解析して文字列を取り出し、3 段階の機械置換で適用すると宣言行やブロックコメントの転記誤りが起きない

- **問題事象**: 再合意した Definition 変更（REQ-133.md の ADF-COVERS(implementation) 宣言行 1 行と、traceability/policy.yaml の verification.optional への登録 3 行とブロックコメント 1 行）を正規成果物へ適用するとき、原文の行を手で写すと転記誤りが起きうる
- **発生局面**: Root Case #4480 の case-revise（設計修正PR #4489、branch `definition-amend/issue-4480` の commit `98648daa5be8c02d059a8b81653782e780f7ec1e`）
- **検知方法**: 適用後の sha256 の照合（REQ-133.md が f1ff46b4d5861af1cbe39784daebb6056f81c6378912823f3c4ae539a2ae5047、policy.yaml が 642e736c2e32bbcd5d13bf6327e51e210532929f68d45bf00f4c82844296a736）と、機械置換の 3 段階の確認（old 側実在確認、置換、置換後 MISS 確認）。すべて成立した
- **根本原因**: 該当しない（工夫による未然防止）。原文の行を写す場合の誤りの原因は転記にある
- **自律対応内容**: 要件ドラフトの draft-data YAML ブロックを解析して AG と ACT の content の文字列を取り出し、3 段階の機械置換で worktree の正規成果物へ適用した。折り返しの folded scalar は解析後に空白の畳み込みが済んでいるため、原文の行から写すよりも確実だった
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 要件ドラフトの draft-data に内容を文字列として持つ作業項目を正規成果物へ投影する処理全般。GitHub の長い本文の書き込み（文字列引数で渡す）でも、写しの元を機械的に取り出して表示するのがよい
- **再発条件**: 要件ドラフトの文言を正規成果物へ手で写すとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: learning の `2026-12-21-case-close-4480-long-body-write-transcription-slips-redisplay-before-write`
- **タグ**: `#case-revise` `#req-draft` `#mechanical-replace`

---
