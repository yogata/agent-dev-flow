# 品質ゲート入力と traceability check gate 判定（quality-gates-and-traceability-gate）

> 本 reference は `agentdev-workflow-case-open` references `definition-pr-and-idempotency.md` の「品質ゲート入力の固定生成と事前検証、検査証拠の保存」節および「traceability check の gate 判定仕様と計測日収束」節である。

#### 品質ゲート入力の固定生成と事前検証、検査証拠の保存

品質ゲート実行仕様（GateCommandSpec）の入力 JSON は、既知入力型と下位検査の契約から固定生成する。

- パス引数の絶対パス構成前置規律: checker・機械工程 script のパス引数（--root、gate spec の --input 等の入力パス）の解決基点は checker・script 起動時の作業ディレクトリ（cwd）であり repo root ではない。gate spec のパス引数は絶対パスで構成する標準とし、絶対パスで構成しない場合は gate spec の cwd からの相対解決を意図したパスであることを呼出側が明示的に管理する（repo root 基準の相対パスを渡さない）。gate spec の --input は非空検査のみ・解決基準は呼出側責任の現行 flag 契約を変更しない（規律の明示のみ）。checker 実行記録（検証差分・証跡）には root 等のパス引数の解決先（実測絶対パス）を明記する。恒久契約の正は checker-execution-contracts.md「link profile 実効実行要件」節の一般化規定
- **固定生成**: traceability check、workflow 値付き integrity gate 等の既知ゲートは、script 配下の固定生成関数（`buildKnownTraceabilityCheckSpec`、`buildKnownWorkflowIntegrityGateSpec`、`buildKnownCheckIntegritySpec`、`buildKnownGenerateIndexesSpec`）で既知入力型の値（root、REQ 行 ID、workflow 値とその下位契約の許容集合）から組み立てる。workflow 値は下位 checker 契約の許容集合から選択し、許容集合外の値は spec の生成時に拒否される。REQ 行 ID は生成時に形式検証される
- **事前検証**: script は高価な検査と worktree 操作の開始前に、既知 flag 契約（--req は REQ 行 ID の個別カンマ列挙のみで範囲構文は非対応、--profile は source と link、--workflow は形式妥当性、--root と --input 等のパス引数は非空）に従い各 gate spec を検証する。不正な値は検査を開始せず終了コード 1 で拒否する。正当な入力では必要検査が実行される。未知 flag は検証対象外であり、任意コマンドの汎用解釈器は作らない
- **検査証拠の保存**: 報告 JSON の各 step detail には、標準出力・標準エラーの全文、終了コード、対象版（実行時点の HEAD を targetRevision）、実行条件（実行コマンド・引数・作業ディレクトリ・実行上限を executedCommand）を同じ検査実行から保存する。末尾切り捨て（stderrTail）と要約（summary）は既存 field として併存するが、原結果の全文は detail で確認できる。終了コードや証拠の再取得を目的とした同一条件の再実行を行わない。非ゼロ終了の整合性検査は証拠を保存した上で後続ゲートを実行しない（後続抑止の維持）

#### traceability check の gate 判定仕様と計測日収束

- **gate 判定仕様**: traceability check の gate 判定は終了コードだけで決めず、報告 JSON の各 check status と完備性を確認する。対象 REQ 行を gate 入力に明示し、`completenessScope` が同じ集合であること、11 種 check の結果・summary・policy 状態が整合することを検証する。報告の欠落、不正、対象 scope の不一致、終了コードとの不整合、policy 未解決は fail-closed とする。

  - **Definition 段階の必須条件**: `missing-design` は対象 REQ 行について判定し、対象行の findings が 0 件なら pass、1 件以上なら fail とする。対象外 REQ 行の `missing-design` はこの Case の gate を変えない。対象行の missing-design が残る場合、既存 Definition と同じ行の対応が欠落している場合を含め、PR を作成せず Definition Package の設計対応を修正する。
  - **後続段階へ引き継ぐ対応**: 対象 REQ 行の `missing-implementation` と `missing-verification` は checker の raw report 上で fail のまま保持する。Definition 段階では、両 check の findings が対象 REQ 行に限られ、報告の他の構造・policy 条件に異常がない場合に限り、それらを fail として記録したうえで case-run / case-close の未完了義務として列挙する。ケースごとの gate status は warn とし、この限定した結果だけを理由に設計PR を拒否しない。implementation 対応の作成・更新は case-run が担い、最終的な implementation / verification 完全性は case-close が検査する。`missing-implementation` / `missing-verification` の raw status を pass に書き換えず、対応宣言や verification policy の optional 登録を作成して不足を隠さない。
  - **その他の check**: `malformed-declarations`、`unknown-roles`、`unknown-req-refs`、`invalid-artifact-paths`、`policy-invalid`、`duplicate-inconsistencies`、`malformed-links`、`dangling-links` の fail は Definition 段階でもすべて blocking とする。missing-design 以外の fail を warn へ読み替えず、既存債務との対照救済を新規対象 REQ 行へ適用しない。
  - **case-ready readiness との接続**: case-ready は、Design 対応と policy 有効性を ready 条件として検査する。missing-implementation / missing-verification は ready 拒否条件に含めず、case-run の対応作成・更新と case-close の最終完全性検査へ引き継ぐ。この gate consumption は checker の検査内容・status・policy を変更せず、工程別の結果消費のみを定める。

  対象行外の既存債務（corpus 全体の missing-implementation 等）が他の既存経路で gate fail を生じた場合の対照救済は、従来の契約に従う。対照救済は worktree HEAD と main HEAD の両方で check を実行し、findings が完全一致・差分 0 件であることを機械証明して本変更起因の検出悪化 0 件を根拠づけ、PR 作成可と判断する手順である。新規対象行の missing-implementation / missing-verification をこの救済へ読み替えず、raw failure を case-run / case-close の deferred obligations として記録する。証拠は PR 本文へ残す。
- **計測日収束**: `generate_indexes` は commit 前配置で実行されるため、frontmatter `updated` の追随は commit author date からの導出の関係で 1 日遅れの値になり得る。計測日が対象ファイルの最終内容変更日とずれた場合は、同一 PR 内で派生物を再生成・再 commit して収束させる。計測日のずれを内容変更として扱わない。収束は req-updated-freshness による frontmatter updated 追随を同一 PR 内の追加 commit で収束させて初めて「計測日収束完了」と扱う。本収束は script 内 step（`prepare_definition_pr.ts` の `measurement-convergence` step）として機械化済みであり、check_integrity 報告の req-updated-freshness NG を trigger 条件として、(a) frontmatter updated の commit author date 追随、(b) 明示パス指定の補正 commit を script が完結する。対象抽出は req-updated-freshness 報告の REQ ファイル名のみ形式（docs/requirements/ プレフィックスなしのファイル名のみ報告）とプレフィックス付き形式の双方を捕捉し、NG 報告対象と補正適用対象の差分検査（補正漏れの fail-closed 検出）を step に含める。trigger 条件が満たされない場合の既存一巡実行の挙動は変化しない。手動 contingency は本 step が fail した場合の救済経路として維持する
- **generate_indexes 派生物の事後突合**: generate_indexes の派生物（docs/README.md 等）は script 実行後に確定するため、stagePaths への事前包含は構造的に不能である。commit 後の changedFiles 事後突合と stagePaths 外派生物の明示パス指定による補正 commit を標準 contingency として扱う。本補正は既存の工程順序契約（check_integrity / traceability-check は commit 後実行、generate_indexes は commit 前配置維持）と矛盾しない
- **docs/README.md 手動管理区間の件数照合**: REQ 追加を伴う Definition Package 生成時は、docs/README.md 手動管理区間の件数記述の照合を初回の変更・検証範囲に含める。generate_indexes は AUTOGEN ブロック（`readme-req-summary-count` 等）のみを更新し、ブロック外の本文に手動で記述された件数（例: AUTOGEN ブロック直後に続く「現行要件はN件である」等の記述）は更新しないため、REQ 追加で AUTOGEN 件数が変化した場合は手動管理区間の記述が旧件数のまま残り得る。script 実行後、AUTOGEN ブロック内の件数と手動管理区間の件数記述を機械検索で突合し、不一致を検出した場合は docs/README.md の明示パス指定補正 commit で手動管理区間を新件数へ追随させる。検出・補正・証跡を PR 本文の検証記録へ残す。件数不一致の残存を成功扱いにしない（fail-closed）。事後突合と明示パス指定補正 commit は「generate_indexes 派生物の事後突合」の標準 contingency と同一手順であり、REQ 行数由来の派生物が stage paths に事前包含できない場合もこれに従う

