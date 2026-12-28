---
id: 2026-12-29-case-open-4575-req-010-scope-retired-transfer-history-residue
created_at: 2026-12-29T04:58:00+09:00
source: case-open capture (Root Case #4575〔RU-0362〕の case-open で新たに観測した対象外の所見。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# REQ-010 の適用範囲に残る retired・移管の経緯記述（REQ-010.md の対象外箇条書き）

- **課題**: `docs/requirements/REQ-010.md` の適用範囲の対象外箇条書きに「IR 体系の実効性監査と存在条件厳格化（REQ-028、retired。恒常契約は DEC-013 と検出と診断コマンド群側移管行が所有）」という記述があり、廃止（retired）と移管の経緯が REQ 本文に残留している。AGENTS.md 最上位制約 9（Working Tree ＝ 現在の姿）と REQ-001-014（本文は過去前提・移行経緯を含まない）に照らすと RU-0362 が処理した作業履歴・経緯記述（ISP REQ-11）と同種の所見である。RU-0362 の ISP REQ-09 は REQ-010-087・090 の検出ロジックのみを対象とし、適用範囲の箇条書きは対象外だった。REQ-028 を退役済みとして REQ 行から参照する形が残る。
- **実証根拠**: main fcc3246b4 の `docs/requirements/REQ-010.md:67`（設計PR #4576 の適用後 7dcc2fe31 でも不変）。Root Case #4575 の case-open の適用前検証で実施した 11 REQ ファイルの走査（読取専用の子エージェントによる機械的検索と read による確認）。
- **期待する処置**: backlog-review で、当該箇条書きを現在の姿（恒常契約の所有先への参照のみを残す）へ整形する REQ 行編集として扱うか、REQ-028 への参照整理（RU-0361 の 3 REQ 参照整理と同種の後片付け）として扱うかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4575（RU-0362 の case-open）の完了報告コメント、設計PR #4576 本文「後続への引継ぎ」節。
