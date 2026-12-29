---
id: 2026-12-29-case-close-4588-index-md-164-responsibility-summary-keeps-moved-section-name
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。case-run の統括が記録した観察のうち、docs/designs/INDEX.md の 164 行目の責務概要欄に references/ へ移動した節名の言及が残ることを監督指示により登録。処理は backlog-auto に委ねる)
status: unreviewed
---

# docs/designs/INDEX.md の 164 行目（multi-host-canonical-model.md 行）の責務概要欄に、references/ へ移動した節名「バックエンド×ホスト接続構成」の言及が残る

- **課題**: Epic #4588（RU-0363）の設計PR #4589 は、`docs/designs/foundations/multi-host-canonical-model.md` の節「バックエンド×ホスト接続構成」を `docs/designs/foundations/references/backend-host-connection.md` へ分離した。分離後も `docs/designs/INDEX.md` の 164 行目（親 Design 行）の責務概要欄は「…投影モデルと installer 対象選択、バックエンド×ホスト接続構成、guard 編集解釈の分離（REQ-099）」のままで、節名の言及が残る。この言及は相対リンクでもアンカー付きリンクでもないため、監督決定により読み替え済みの機械基準 REQ-128-005（docs/designs 配下の相対リンクが解決すること、4 親へのアンカー付きリンクが 0 件）には違反しない。一方で INDEX.md の記述は Design の現状（節が references/ にある）と合わなくなっている。INDEX.md の編集は本 Case の対象外（ACT-DESIGN-019・OU-014。CR-002 により RU-0364 の完了後に監督が別 RU として切り出す）。Epic #4588 の本文は INDEX.md の短縮と節名で言及する 6 箇所（4 ファイル）を未達として記録しているが、164 行目の責務概要欄の文言の更新は明示していない。
- **実証根拠**: 子 #4598 の検証証拠コメント 8182876408 の未達事項 4（`docs/designs/INDEX.md` の 164 行目に節名の言及が残存。相対リンク・アンカー付きリンクではない）。Epic #4588 の case-close 評価記録コメント 8184811860（INDEX.md は変更なし、29673 B）。main 2a93d234d の `docs/designs/INDEX.md` 164 行目の実読。
- **期待する処分**: backlog-review で、INDEX.md の短縮（ACT-DESIGN-019・OU-014）を切り出す RU の対象範囲に、164 行目の責務概要欄を分離後の構成へ合わせて更新することを含めるか否かを判断する。個別の修正は行っていない。
- **出典**: Epic #4588、子 #4598 の検証証拠コメント 8182876408、`docs/designs/INDEX.md` 164 行目、`docs/designs/foundations/multi-host-canonical-model.md` と `docs/designs/foundations/references/backend-host-connection.md`、intake `2026-12-29-case-open-4588-references-split-moved-section-name-references-location.md`。
