---
id: 2026-12-27-case-ready-4546-issue-write-result-sha-excludes-trailing-newline
created_at: 2026-12-27T22:20:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-5 の子 Issue 作成と Epic 本文更新の読み戻し確認)
status: unreviewed
---

# agentdev_gh の issue_create / issue_update の成功結果 bodySha256 は本文の末尾改行を除いた値で、body_file から計算した sha256 と一致しない

- **課題**: case-ready SKILL.md STEP-5 は「構成変更時は同期後に issue_update の成功結果の sha256 と本文ファイルから計算した値の機械比較と読み戻しで一致を確認し、不一致・更新失敗を同期完了としない」と定める。body_file が末尾改行で終わる通常の Markdown ファイルの場合、書込み結果の bodySha256 は末尾改行を除いた本文の sha256 であり、本文ファイルから計算した値と必ず一致しない。issue_read の body_out_file で出力した本文ファイルの sha256 と読み戻し結果の bodySha256 は一致する。
- **期待する処分**: (a) 書込み結果の sha の計算対象を読み戻しと同一の正規化へ揃える、または (b) 書込み結果の sha が末尾改行を除くことを README へ明記し、機械比較の正を読み戻し結果の bodySha256 と読み戻し本文ファイルの比較へ変更する。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/SKILL.md` STEP-5、`src/common/tools/agentdev-gh/`
- **実証根拠**: 2026-12-27 の case-ready 実行。Epic #4546 の更新（本文ファイル sha256 19c99366…）の書込み結果は 7effba7d… で、本文の末尾改行を除いた値の sha256 と一致した。子 Issue #4548〜#4552 の 5 件も同じ（例: #4548 は作成結果 47d8ebfb…、読み戻し 16021f44… = 本文ファイルの sha256）。読み戻し 6 件はいずれもツールの bodySha256 と本文ファイルの sha256 が一致した。
