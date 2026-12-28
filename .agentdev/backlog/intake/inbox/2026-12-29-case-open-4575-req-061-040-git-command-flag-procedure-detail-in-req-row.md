---
id: 2026-12-29-case-open-4575-req-061-040-git-command-flag-procedure-detail-in-req-row
created_at: 2026-12-29T04:58:00+09:00
source: case-open capture (Root Case #4575〔RU-0362〕の case-open で新たに観測した対象外の所見。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# REQ-061-040 行に残留する git コマンド・フラグの機械手順詳細

- **課題**: REQ-061-040 の行が、明示パス指定の commit の形式（`git commit -m "..." -- <path>`、`--only` pathspec 形式）と、commit 直前の `git status --short` によるステージ全体の確認と待機・再確認という、git コマンドとフラグによる機械手順の詳細を REQ 行に記述している。手順の所有先は Design と skill 参照文書（agentdev-workflow-case-ready の references/readiness-and-cleanup.md、agentdev-git-worktree の references/git-common-procedures.md）にあり、REQ-001-067（REQ 行は Design が所有する詳細を書かない）に照らすと RU-0362 が処理した REQ-061 のフィールド名・工程番号の残留（ISP REQ-03）と同種の設計詳細の残留である。ISP REQ-03 は REQ-061-051・052・053・055（と同種の -043）のみを対象とし、-040 は対象外だった。
- **実証根拠**: main fcc3246b4 の `docs/requirements/REQ-061.md:58`（設計PR #4576 の適用後 7dcc2fe31 でも不変）。Root Case #4575 の case-open の適用前検証で実施した 11 REQ ファイルの走査（読取専用の子エージェントによる機械的検索と read による確認）。
- **期待する処置**: backlog-review で、-040 の手順詳細を Design / skill への参照と状態の表現へ整形する REQ 行編集として扱うかを判断する。Form Zero 契約（削除と明示パス指定 commit の同一ステップ完結）と共有 working tree の並走 Case のステージ混入への被害側防御は義務を成す規定であり、RU-0362 の AG-004 は REQ-061-040 の Form Zero 契約を「変更しないこと」としているため、整形の可否と範囲は判断を要する。個別の修正は行っていない。
- **出典**: Root Case #4575（RU-0362 の case-open）の完了報告コメント、設計PR #4576 本文「後続への引継ぎ」節。
