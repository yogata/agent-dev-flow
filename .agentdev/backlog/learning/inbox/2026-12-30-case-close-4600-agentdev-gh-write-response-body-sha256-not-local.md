---
id: 2026-12-30-case-close-4600-agentdev-gh-write-response-body-sha256-not-local
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-close で、agentdev_gh の書き込み応答の bodySha256 がローカル本文の sha256 と一致せず、読み戻し本文の sha256 は一致したことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: `agentdev_gh` の書き込み応答（comment_create / pr_create / issue_update）の `bodySha256` は GitHub 側の正規化後の値でローカル本文と一致しないことがある。記録同一性の証明は comment_list / pr_read / issue_read の読み戻し本文（LF 正規化・UTF-8 no BOM）とローカル本文の sha256 突合で行う

- **問題事象**: `agentdev_gh` の comment_create / pr_create / issue_update の応答 `bodySha256` は GitHub 側の正規化後の値となり、投稿元ローカルファイルの sha256 と一致しないことがある。Epic #4600 の case-close では、comment_create 8207127710 の応答 sha256 は 38be2aa0…、issue_update の応答は 789f0b34… だったのに対し、ローカルの LF 正規化本文はそれぞれ 784712cc…、98a0401a… で、comment_list / issue_read の読み戻し本文の sha256 はローカルと一致した。子 10 件の case-close でも同じ事象があった（stage3 記録コメント 8206251017 の Findings）。
- **発生局面**: case-run / case-close の記録コメント投稿と Issue 本文更新後の同一性確認。
- **検知方法**: 書き込み応答の `bodySha256` とローカル本文 sha256 の比較、comment_list（body_out_dir）/ issue_read（body_out_file）の読み戻し sha256 との比較。
- **根本原因**: 応答の `bodySha256` は GitHub が保存した本文（正規化後）の値で、投稿元のバイト列とは別である。書き込み応答は同一性の証明には使えない。
- **自律対応内容**: 書き込み応答の sha256 を同一性の証明に使わず、投稿後に comment_list / issue_read の読み戻し本文（LF 正規化・UTF-8 no BOM）とローカル本文の sha256 を突合した。Epic #4600 では記録コメント 8207127710 と本文更新（読み戻し 98a0401a…）の両方で一致を確認した。軽微な運用判断として読み戻し突合を採り、Tool の操作契約は変更していない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なしと判断する（Tool の操作契約は変更しない。記録同一性の確認手順に関する運用上の知見）。
- **横展開観点**: `agentdev_gh` の本文を持つ書き込み操作（comment_create / comment_update / issue_create / issue_update / pr_create / pr_update）すべて。
- **再発条件**: 書き込み応答の `bodySha256` をローカル本文との一致確認に使う場合。
- **予防策候補**: (1) 記録コメント投稿手順と Issue 本文更新手順に「同一性は読み戻し本文との sha256 突合で証明し、書き込み応答の `bodySha256` はローカル本文と一致しないことを前提に扱う」ことを明記する。(2) 何もしない（現行の読み戻し運用で支障なし）。
- **想定反映先**: `agentdev-issue-management` の Comment 規律・Issue 操作の安全手順、`agentdev-workflow-case-run` / `agentdev-workflow-case-close` の記録コメント手順。
- **関連**: learning `2026-12-29-case-close-4588-comment-list-readback-trailing-newline-normalize-sha256`（読み戻し本文の末尾改行の正規化）、Epic #4600、記録コメント 8207127710、stage3 記録コメント 8206251017。
- **タグ**: `#agentdev-gh` `#sha256` `#readback` `#case-close`
