---
id: 2026-12-29-case-ready-4588-draft-id-residue-report-labels-vs-unexpanded
created_at: 2026-12-29T15:20:00+09:00
source: case-ready capture (Epic #4588〔RU-0363〕の case-ready STEP-6 で draft-id-residue-report が 225 件を検出し、すべて本文へ内容を展開済みのラベルとしての ID であったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# draft-id-residue-report は本文へ内容を展開済みのラベルとしての AG-/TS-/CR- ID と未展開の draft 内部 ID を区別せず、Epic 構成の case-ready では毎回 warn となる

- **課題**: `accept_definition_checks.ts`（phase `draft-id-residue-report`）は Issue 本文の `TS-`、`AG-`、`RA-`、`CR-` 接頭辞の ID をトークン一致で検出し、未展開の draft 内部 ID（ドラフトを参照しないと意味が確定しない言及）と、内容を本文へ展開済みのラベルとしての ID を区別しない。Epic 構成の Issue 本文は合意項目・検証義務・紛争解決の識別子をラベルとして保持するため（参照 Epic #4575 も同じ）、case-ready の Epic 経路では常に warn（終了コード 2）となり、親エージェントが全件を判断して QG-2 記録へ取扱いを残す。
- **実証根拠**: Epic #4588 と子 #4590〜#4599 の読み戻し本文 11 ファイルで 225 件（AG 110 件、TS 89 件、CR 26 件。distinct 21 ID: AG-001〜008、TS-001〜TS-008、CR-001〜005）。RA- は 0 件（本 Case は実現面なし）。21 ID はすべてドラフト内に存在する ID で、CR-001〜005 は Epic 本文「合意の確定根拠」に全文展開、TS-001〜008 は子 Issue の完了条件に条件・検証方法・合格条件・反例条件を展開、AG-001〜008 は Epic 本文「対象要件」と子 Issue「対象要件」に展開している。検出件数は Epic 本文 95 件、子 10 件で 10〜16 件/件。
- **期待する処置**: backlog-review で、(1) 報告へ展開済みラベルと区別する分類（例: ID のドラフト側 content が当該 Issue 本文へ逐語存在する場合は展開済みラベルとして分類し、残りを未展開として扱う）を載せる、(2) 現行の「許可リストなし・親判断」設計を維持する、のいずれかを判断する。設計意図（偽陽性に対する許可リストや免除台帳を設けず、親エージェントが QG-2 の記録に取扱いを残す）は `agentdev-workflow-case-ready` references `readiness-and-cleanup.md` の STEP-6 節に明記があるため、本項は運用コストの観測として登録する。個別の修正は行っていない。
- **出典**: Epic #4588 の case-ready STEP-6（draft-id-residue-report の実行結果と QG-2 判定の記録コメント）。
