---
id: 2026-12-02-prepare-definition-pr-report-save-stdout
created_at: 2026-12-02T12:00:00+09:00
source: case-open (Root Case #4321 の Definition PR 作成、prepare_definition_pr.ts の実行)
status: unreviewed
---

# 機械工程 script の報告 JSON を stdout で受けると呼出側の出力上限で切り詰まり証拠の全文を失う

- **問題事象**: case-open の Definition PR 作成で `prepare_definition_pr.ts` を実行した際、報告 JSON は stdout に出力され、呼出側のツール出力上限 (context-budget-guard と tool 出力上限) で切り詰まった。報告 JSON の step detail (標準出力・終了コード・実行条件) が証拠として残らなかった
- **発生局面**: case-open (Definition PR 作成の機械工程)
- **検知方法**: 呼出し直後のツール出力が切り詰め表示となり、報告 JSON の step detail を読み取れないことで検知
- **根本原因**: script は報告 JSON を stdout に出力する契約 (scripts/README.md「出力: stdout に報告 JSON」) で、ファイル出力の flag を持たない。呼出側が stdout をファイルへ保存せずにツール出力だけで報告を読もうとした
- **自律対応内容**: commit と PR の成立は終了コードと git 状態、pr_read で確認して継続した。同じ Case の case-ready STEP-1 では acceptance-checks と横断依存検査エンジンの stdout を `.agentdev/integrity/reports/` 配下のファイルへ保存し (accept-report-4321.json、cross-dep-report-4321.json)、報告の全文を証拠として残した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 報告 JSON を stdout で返す機械工程 script は、呼出側で必ずファイルへ保存してから要点を抽出する。切り詰め後に証拠の再取得だけを目的とした同一条件の再実行をしない (acceptance-gates-and-machine-checks の「終了コードや証拠の再取得を目的とした同一条件の再実行を行わない」規律に従う)
- **再発条件**: 報告 JSON を stdout で返す script をファイルへ保存せずに実行し、ツール出力だけで報告を読む運用
- **予防策候補**: case-open の Definition PR 作成手順 (definition-pr-and-idempotency) に、script の stdout を `.agentdev/integrity/reports/` へ保存してから報告を読む規律を明記する
- **想定反映先**: agentdev-workflow-case-open の references (definition-pr-and-idempotency.md)、scripts/README.md の出力規律
- **関連**: Issue #4321、PR #4322、.agentdev/backlog/learning/inbox/2026-11-27-unsaved-probe-evidence-fails-final-acceptance.md、.agentdev/backlog/learning/inbox/2026-11-25-delegate-split-impl-and-pr-evidence-to-files.md
- **タグ**: `#evidence` `#case-open`
