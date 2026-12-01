# 設計PR受入の前置確認と機械工程詳細（definition-acceptance）

> 本 reference は `agentdev-workflow-case-ready` references `definition-acceptance.md`（STEP-1 / STEP-2）の詳細資料である。
> acceptance_gates 前置確認と受入検査の機械工程・検査証拠保存の規律を扱う。

## acceptance_gates 前置確認（merge 前の受入検査）

workflow extension（`.agentdev/extensions/skills/*.yaml`）に acceptance_gates が宣言されている場合、merge 判定の前に当該 acceptance_gates の内容を確認する。

- **前置確認の位置付け**: 本確認は merge 前の受入検査であり、merge 判定と接続する。確認を経ない merge を行わず、merge 後の確認で代替しない
- **欠落・不備検出時**: acceptance_gates の確認で欠落・不備を検出した場合は設計PRを merge せず、CI 失敗時と同一の経路（既存 PR を保持したまま停止、修復後の case-ready 再実行）へ進む。検出を warning 化して merge を継続する経路は存在しない
- **coverage 確認の既存要件行対象**: coverage 確認の対象は新規要件行のみではなく、既存要件行を含む。既存要件の検証行の退行（既存テスト・検証手段の喪失・除外）を、新規行の検証だけで合格とせず、退行を検出した場合は本前置確認の merge 抑止と同一に扱う

## 受入検査の機械工程と検査証拠の保存（acceptance-checks phase）

品質ゲートの実行（integrity gates、overlap 突合、AUTOGEN 再生成差分検出、traceability check）は、工程別 script `scripts/src/accept_definition_checks.ts`（phase: acceptance-checks）の 1 呼び出しで行う。

- **検査証拠の保存**: 報告 JSON の各 step detail には、標準出力・標準エラーの全文、終了コード、対象版（実行時点の HEAD を targetRevision）、実行条件（実行コマンド・引数・作業ディレクトリ・実行上限を executedCommand）を同じ検査実行から保存する。要約（summary）や件数文字列は既存 field として併存するが、原結果の全文は detail で確認できる。終了コードや証拠の再取得を目的とした同一条件の再実行を行わない。非ゼロ終了の integrity gate は証拠を保存した上で後続ゲートを実行しない（後続抑止の維持）
- **overlap 突合の要約確認と stdout 原証跡検査（consumer 側の規律）**: overlap-cross-check step の summary は、engine 報告 JSON 契約（CrossDependencyInspectionReport）に従い condition_a.warnings と detection_unavailable を実件数で反映する。consumer は警告の有無を確認する際、summary の件数文字列だけで判断せず、同じ step detail に保存された engine 報告 JSON の stdout 原証跡を読み、警告の内容（重複パス、検出不能源とその理由）を確認する。要約は確認の入口であり、原結果の全文による確認を省略しない。対応要件行は repository top-level の traceability sidecar（agentdev-workflow-case-ready.yaml）を正とする
- パス引数の絶対パス構成前置規律: checker・機械工程 script のパス引数（--root、gate spec の --input 等の入力パス）の解決基点は checker・script 起動時の作業ディレクトリ（cwd）であり repo root ではない。gate spec のパス引数は絶対パスで構成する標準とし、絶対パスで構成しない場合は gate spec の cwd からの相対解決を意図したパスであることを呼出側が明示的に管理する（repo root 基準の相対パスを渡さない）。gate spec の --input は非空検査のみ・解決基準は呼出側責任の現行 flag 契約を変更しない（規律の明示のみ）。checker 実行記録（検証差分・証跡）には root 等のパス引数の解決先（実測絶対パス）を明記する。恒久契約の正は checker-execution-contracts.md「link profile 実効実行要件」節の一般化規定
- **品質ゲート入力の固定生成と事前検証**: gate 実行仕様（GateCommandSpec）は、既知入力型と下位検査の契約から固定生成する（script 配下の `buildKnownTraceabilityCheckSpec`、`buildKnownWorkflowIntegrityGateSpec`、`buildKnownOverlapCheckSpec`、`buildKnownGenerateIndexesSpec`）。script は高価な検査の開始前に既知 flag 契約（--req は REQ 行 ID の個別カンマ列挙のみ、--profile は source と link、--workflow は形式妥当性、--root と --input 等のパス引数は非空）に従い各 gate spec を検証し、不正な値は検査を開始せず終了コード 1 で拒否する。正当な入力では必要検査が実行される。未知 flag は検証対象外であり、任意コマンドの汎用解釈器は作らない
- **workflow 値付き integrity gate の下位契約（targeted docs guard）**: `buildKnownWorkflowIntegrityGateSpec` が生成する `--workflow <name>` `--root <path>` に加え、下位 checker（検証エンジン cli.ts）の契約は明示対象指定（`--files <path...>` または `--base-ref <git-ref>` のいずれか）を必須とする。呼出側は scriptArgs 側にコミット後・push 前の `--base-ref`（または `--files` 明示指定）を含めて gate spec を構成する。検査実行体が配置先に存在しない場合は可用性検査（gate-availability step）が fail-closed で停止し、正規の代替経路（証跡化、手動相当手順、対照実行による悪化ゼロ件の機械証明）の履行なしに検査を省略して成功扱いにしない（検査実体不在時の代替経路要件は producer 側の配布依存境界要件が定める）
- **境界の維持**: 本機械工程は既存の受入判断（忠実性・整合性・品質検査）と必須ゲートを維持し、判断材料の保存と結果消費の規律を追加提供する。意味判断はモデルが担当する
