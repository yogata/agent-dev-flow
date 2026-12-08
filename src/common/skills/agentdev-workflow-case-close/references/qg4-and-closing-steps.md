# トレーサビリティ能力の利用（QG-4 独立再検査）

## トレーサビリティ能力の利用（QG-4 独立再検査）


Design 対応、implementation 対応、verification 対応（policy が required と判定する要件行）の完全性は、実行担当と独立な検証サブエージェントへ `agentdev-traceability` の `check --req` 実行と証拠照合を委譲して case-run と独立に再検査し、観点の評価と完了条件チェックボックスの確定は case-close が行う。inline declaration と top-level `traceability/` 配下の sidecar を同一に扱う。`missing-design` / `missing-implementation` / `missing-verification` と対象の未解決不合格は完了阻止とし、case-run へ差し戻す。Decision 対応の欠落は不合格条件に含めない。既定は required だが、policy が optional と明示した要件行の verification 対応欠落は完全性違反に含めない。全現行要件行の corpus 計数は診断用とし、今回の試験結果と恒常的な検証対応を区別する。

必須検査が検査不能の場合は合格として扱わず、検査不能の旨を報告して完了判定とマージへ進まない。機能不在、実行失敗、空結果、候補過多だけなら既存 gate・独立探索へ切り替える。同等以上の観測能力があり未証明範囲を増やさない代替手順を証跡化し、代替の履行なしに成功扱いしない。正規成果物側の実不整合は fail とする。

worktree で判定できなければ main 側 root で check を再実行し、トレーサビリティポリシー登録 commit の時系列を確認する。durable state 上で解消済みの対象行を本変更起因の失敗と誤判定しない。再実行は読取に限る。

## 統合・クローズ工程の実作業委譲と判断主体保持


- **読取り・検証の実作業委譲**: PR 差分確認、コンフリクト調査、テスト再実行、`check` 実行、証拠と正規成果物との照合は、読取りと検証を担当する書き込み禁止型サブエージェント（`gate_check` / `semantic_review` / `log_analysis`）へ委譲して行う。完了判定（QG-4）に用いる `check` 実行と証拠照合は、実行担当と独立な検証サブエージェントが行う。
- **書込みを伴う複数文書同期の区別**: 複数文書の同期や修正など書込みを伴う作業は、工程下部に新たな書込み権限付き委譲を設けず、既存の書込み許可のある工程委譲（case-auto からの工程委譲）の範囲内で case-close が行う。
- **判断主体の保持**: 完了条件チェックボックスの評価と更新、進行判断、永続化、Issue/PR 状態遷移、commit、push、merge、ユーザー確認は case-close が保持する。直接実行の上限と環境制約時の直接書込みフォールバックは `agentdev-workflow-case-run` スキルの「実行担当委譲契約（外部実行アダプター）」節に従う。
