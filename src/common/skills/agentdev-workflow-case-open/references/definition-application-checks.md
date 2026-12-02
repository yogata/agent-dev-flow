# Definition Package 適用検証（definition-application-checks）

> 本 reference は `agentdev-workflow-case-open` references `root-case-and-definition-package.md` STEP-3 の手順 1.5〜4.6（artifact_actions 適用前検証、対象セクションの適用直前照合、トレーサビリティポリシー追随、ADF-COVERS 宣言追随、意味変更行の design 対応事前確認、traceability 実行手順、対応宣言の集合一致前置確認）および受け入れ義務の忠実性照合（STEP-3 実行時）である。

1.5. **artifact_actions 適用前検証**: draft/RU の実測時点と適用時点の間で並行 merge 等により合意入力が陳腐化している可能性があるため、Definition Package の docs への適用（書込み）前に次の5点を検証する。（1）採番衝突検査: REQ 行 ID・Decision 番号の採番（max+1 割当て等）後に、適用時点の現行コーパスとの既存 ID 突合により衝突 0 件を確認する。（2）target 系パス実在検証: `artifact_actions` の target 系パス（target_design 等）の実在とドメイン配置（designs/ 配下の適切なドメインディレクトリ）を確認する。（3）可変メタデータ再実測: frontmatter の `updated` 等の可変メタデータは draft/RU 実測時点の値を引き継がず、適用時点で再実測・確定する。（4）content 完全性検証: update 系操作（REQ・Decision・Design とも）の content が対象セクション・対象行の全文を含む完全な content であることを、適用対象セクションの現行全文との突合で確認する。部分差分の適用により対象セクション内の既存記述を黙示的に削除しない。既存記述の欠落を検出した場合は適用を中止して要件doc・RU へ差し戻す。（5）対応宣言集合一致検証: inline ADF-COVERS 宣言と traceability sidecar のロール付き関係宣言（artifact パス × role × 要件行 ID）の集合を適用前に両方向で突合し、一致を確認する。inline のみ・sidecar のみに存在する関係を差分として検出した場合は適用を中断して報告する。突合手順は `agentdev-traceability` の sidecar と検証スコープポリシー手順（「inline 宣言と sidecar の集合一致の適用前確認」節）を参照する。いずれかの検証で差異を検出した場合は適用を中止して要件doc・RU へ差し戻し、非公式の補完を行わない
1.6. **対象セクションの適用直前照合**: append / update を既存文書へ書き込む直前に、組立時に使用した対象セクション・anchor・旧文と適用先の現状を照合する。一致した場合のみ、既存の Definition 保存内部責務（case-ready / case-revise）を通じて適用する。不一致の場合は書込み前に停止し、差異を提示して影響する変更・判断を再確認する。古い本文で新しい編集を上書きしない。見出しは完全一致のみで照合する。正規契約は case-ready Design「Definition 適用直前の対象セクション照合」節が所有し、本手順は新しい適用経路を設けない
2. REQ 行追加を伴う Definition Package 生成時、トレーサビリティポリシー更新の追随要否を確認する。REQ 行の新設・追記を含む場合は、当該行のトレーサビリティポリシー（検証対応を任意とする要件行の明示登録）への追随要否を確認し、必要な policy エントリ追加を Definition Package の構成要素として含める。policy 編集は当該要件行の変更と同一の Definition 変更として扱うため設計PR経由以外の適用経路を取らない（直接 main へ適用しない）。policy 登録が不要と判断した場合は、その判断理由を Definition Package 構成案に記録する
3. REQ 行変更（新規行の追加・移管・廃止等）を伴う場合、対象 REQ 行をカバーする Design の ADF-COVERS 宣言（design、implementation 役割）の追随要否を確認する。宣言の追加・更新が必要な場合は Definition Package の構成要素として含める。設計PRの作成前にトレーサビリティ check（`agentdev-traceability`）で当該 REQ 行の missing-design が 0 件であることを確認する（missing-design 0 件ゲート）
4. 意味変更行の design 対応事前確認: 対象要件行のうち既存行の意味変更を含む場合、`agentdev-traceability` の coverage --req による当該行の design 対応有無の事前確認を実施する。design 対応が欠落する意味変更行を検出した場合は、当該行の design 対応を artifact_actions（artifact: design）へ組込んだ上で合意を完了する。事前確認を省略した Case は case-ready の lifecycle gate completeness（fail-closed）で停止し得る（missing-design 既知債務の範囲で発生余地がある）。missing-design 0 件ゲート（上記3）が増分ベース〔新規行のみ〕であることへの予防手順として位置づける（正規所有は case-open Design「意味変更行の design 対応事前確認」節）
4.5. **traceability 実行手順（coverage/check の役割分担と参照追随の網羅検索）**: トレーサビリティ確認は coverage と check を役割分担に従って併用する。coverage（`--req` は要件行 ID の個別カンマ指定）は advisory な実測確認・欠落特定（design・implementation・verification 対応の有無の実測帰着確認）に用い、check が正規の完全性判定（fail-closed）を担う。check は `--req` で完全性検査の対象行を限定しても形式検査系 findings（malformed-declarations 等）はコーパス全体に対して出力されるため、結果解釈で対象限定の範囲を区別する。REQ 行の廃止・移管を伴う場合の参照追随は、sidecar 全件検索（repository top-level `traceability/` 配下）と inline 宣言（`.agentdev/extensions/skills/*.yaml` の ADF-COVERS 宣言を含む）の網羅検索で実施し、対照実行（変更前後の check 結果の対照）により検出差分の変更起因を分離する。`docs/reports/` 配下は履歴記録領域として corpus 走査対象から除外されており、Report 文書内の REQ 行 ID 参照は対応関係管理対象外である（除外の正規根拠は checker 実行契約 Design「検出対象除外規定」）
4.6. **対応宣言の集合一致前置確認**: REQ 行変更・対応宣言の追加・更新・移行を伴う Definition 適用では、inline ADF-COVERS 宣言と traceability sidecar のロール付き関係宣言（artifact パス × role × 要件行 ID）の集合一致を適用の前置として確認する。手順 1.5（5）の集合一致検証と同一の突合（両方向の差分）を、手順 3・4.5 の宣言追随確認の後段で実行する。inline のみ・sidecar のみに存在する関係（片側逸脱）を検出した場合は適用を中断して報告し、いずれか一方への追加・撤去で集合を一致させてから適用する。既存の事後検知（check の `duplicate-inconsistencies`）と本前置確認は両面運用であり、検出機構の代替にも変更にもしない

### 受け入れ義務の忠実性照合（STEP-3 実行時）

既存文書を更新する `artifact_actions` は、適用直前に現行原文の対象見出しと旧文を照合する。見出しは完全一致で一意に特定し、旧文の期待件数も一致した場合だけ既存の case-ready / case-revise Definition 保存内部責務で適用する。差異または曖昧性があれば書込みを中止して要件doc・RU へ差し戻し、新しい適用経路を設けない。

正規所有は case-open Design「受け入れ義務保存の投影」節であり、本節は STEP-3 の実行手順を提供する。

1. **照合対象の確定**: 合意済み入力（最新の RU・要件doc）から必須受け入れ義務（目的、対象範囲、禁止、対象外、受け入れ条件、必須検証義務）を列挙する。照合の起点は投影後の成果物ではなく最新の合意済み入力とする
2. **忠実性照合（最新の合意済み入力起点）**: 列挙した各義務について、Definition Package（Root Case 本文候補を含む投影後成果物）の対応する記載を確認する。投影後の成果物だけの自己整合確認（Package 内項目の整合確認）を忠実性確認の代替としない。欠落（義務に対応する記載がない）、縮小（義務の評価範囲・対象範囲が合意済み入力より狭い）、反転（義務と逆の意味の記載）を検出した場合は Root Case の確定・実行へ進まず、Definition Package の構成へ戻して該当箇所を修正する
3. **義務対応の意味保持確認**: 各義務の対応先について、対応先の存在確認に留まらず元の義務の意味、評価範囲、禁止事項が保持されていることを確認する
4. **投影不完全の処置**: どこにも対応しない受け入れ義務を検出した場合は、非該当（not applicable）として扱わず投影不完全として処置する。Definition Package の構成へ戻して対応先を追加し、対応先のない義務を残したまま手順 7 以降へ進まない
5. **下流検証基準への確定**: 必要情報と確認根拠を Definition Package へ保持した後、当該成果物を下流の検証基準とする

