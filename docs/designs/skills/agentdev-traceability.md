---
title: agentdev-traceability Design
status: accepted
created: "2026-08-21"
updated: "2026-12-27"
---

<!-- ADF-COVERS(design): REQ-012-027, REQ-012-028, REQ-012-033, REQ-012-042, REQ-012-045, REQ-012-046, REQ-012-047, REQ-012-048, REQ-012-051, REQ-012-054, REQ-012-055, REQ-012-058 -->
<!-- ADF-COVERS(design): REQ-107-001, REQ-107-002, REQ-107-003, REQ-107-004, REQ-107-005, REQ-107-006 -->
<!-- ADF-COVERS(design): REQ-012-043, REQ-012-044, REQ-012-049, REQ-012-050 -->
<!-- ADF-COVERS(design): REQ-106-001, REQ-106-002, REQ-106-003, REQ-106-004, REQ-106-005, REQ-106-006, REQ-106-007, REQ-106-010, REQ-106-011 -->
<!-- ADF-COVERS(implementation): REQ-012-030, REQ-012-043, REQ-012-044, REQ-012-045, REQ-012-046, REQ-012-047, REQ-012-048, REQ-012-049, REQ-012-050, REQ-012-051 -->
<!-- ADF-COVERS(implementation): REQ-021-030 -->

## 目的

標準配布スキル `agentdev-traceability` は、ADF v4 Traceability モデル（foundations/traceability-model.md。v5 追跡語義を含む）に基づき、要件と成果物の明示的な対応関係について coverage、impact、check の3能力を提供する。
標準関係は covers 対応関係に加え、プロジェクトの採用した工程に基づく隣接工程間の対応関係を有界な標準関係として含む（REQ-012-027、REQ-107-001）。
正規成果物を直接走査して対応関係を解決する（REQ-012、DEC-074）。

## 適用対象

**USE FOR**: coverage、impact、check の実行、sidecar と policy.yaml の読み込みと正規化、inline declaration の解析と検査、sidecar の作成・更新手順と検証スコープポリシーの利用手順の提供
**DO NOT USE FOR**: 一般文書探索、任意経路探索、構造診断、依存関係探索、対応関係の意味推定

## 対応関係データの取得と正規化

- 本 skill が解決する標準関係の語義は、covers 対応関係と採用された隣接工程間対応である（traceability-model Design「標準関係の構造」節）。covers 対応関係は本節の sidecar・inline declaration から解決する。採用された隣接工程間対応（links）も sidecar の links 宣言と inline 宣言から解決し、機械解決の実装面は本 skill が所有する（SKILL.md「隣接工程間対応（links）」節・「links 宣言」節、`scripts/src/links.ts`）
- 対応関係データの正規情報源は、リポジトリ top-level `traceability/` 配下の component / package 単位 sidecar（`traceability/<component-slug>.yaml`）と検証スコープポリシー（`traceability/policy.yaml`）、および producer-only artifact に許容された inline declaration とする
- sidecar と policy.yaml のスキーマは ADF v4 Traceability モデル（foundations/traceability-model.md）が所有する。本 skill は sidecar を読み込み、component、artifact パス、role、要件行 ID の組を論理的な対応関係へ正規化する。本 skill は ADF 自身の個別 REQ と個別成果物との対応データを保持しない
- inline declaration は `ADF-COVERS(<role>): <REQ-ID>{, <REQ-ID>}*` 形式（role は decision / design / implementation / verification、REQ-ID は `REQ-{NNNN}-{MMM}` 形式の要件行ID）とし、producer-only artifact の各ファイル種別のコメント記法（Markdown は HTML コメント、TypeScript は `//` 等）の内部に1行で記述する。マーカー文字列 `ADF-COVERS(...)` 自体はファイル種別に依存しない。consumer distribution closure（src/opencode/**）に含まれる成果物では使用しない
- sidecar と inline declaration は同一の論理的な対応関係へ正規化され、coverage、impact、check から同一に扱われる。同一論理関係の不整合な重複は check が検出する
- 解析は行単位のパターン照合で行い、意味推定を行わない。存在しない要件IDへの参照は check が検出する
- 解析対象は正規宣言位置（ファイル種別のコメント記法内部の宣言行、および `traceability/` 配下の YAML）に限定する。本文 prose（見出し・段落・箇条書き等の本文テキスト）内の宣言マーカー形状の言及は、正規宣言位置の文字列一致対象から除外する（説明文コンテキスト対象外判定）。対象外判定は真の malformed 宣言（正規位置にあるが形式不備の宣言）の検出を縮退させない
- 宣言の REQ-ID は子要件行 ID（`REQ-{NNNN}-{MMM}` 形式）で指定する。親要件 ID のみの参照（子行番号を伴わない bare ID）は対応宣言の配置対象とならず、check は bare ID 参照を欠落報告の計上対象とし得るため、参照側は子行 ID の個別指定運用をとる
- sidecar の作成・更新は case-run（実装対応・検証対応）と Design 確定工程（Design 対応）が担う。本 skill は sidecar の作成・更新方法と検証スコープポリシーの利用方法、要件・Design・実装・検証変更時の対応関係更新手順、check 結果の解釈を利用知識として提供する
- 実行記録・docs 本文では宣言マーカー形状を例示しない。形状の言及が必要な文脈では、解析で宣言と解釈されない一般化表現（パターン名・契約名での記述）を使う。この規則は表現回避の運用規則であり、正規宣言の削除・変更を要求しない
- 本節の役割名「要件文書自己対応宣言」により、要件行の実現実体が要件文書自体である場合（到達状態 REQ 等）、要件文書は自力行の implementation 役割を inline 宣言できる。配置は frontmatter 終了行の直後とする。design 役割の自己宣言は本規定の対象外である。併せて本 Design の inline declaration 形式定義に、ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を置ける旨、新規記述時の注記内の要件行 ID とコメント終端子の禁止、検査による注記内 ID の対応計上除外、既存注記の残置を追記し、本 Design を注記様式の原本とする（運用記述は配布 skill の運用文書が保持する）。

## 公開能力

### coverage

- 要件起点: 対応する Decision、Design 文書、実装成果物、検証手段を役割付きで返す
- 成果物起点: 当該成果物が対応する要件を返す
- 明示された対応関係を全件返し、候補数上限、ランキング、探索深度によって黙って切り捨てない
- 役割付き出力の解釈は呼出側の責務であり、coverage 側で役割毎の絞り込みを行わない。coverage を配布物の ADF-COVERS 除去可否判定（cleanup 突合）における集約済み実装対応の認定根拠として使用しない。配布対象成果物の対応関係は sidecar のみに保持され、配布物本体に対応宣言は存在しないため、cleanup 突合の判定根拠は配布物本文の producer 側 metadata 0件突合へ置き換わる（integrity/distribution-boundary.md 参照）

### impact

- 要件起点: 当該要件へ明示的に対応する成果物を変更時の再確認候補として返す
- 成果物起点: 当該成果物が対応する要件を経由して、同じ要件へ対応する他成果物を再確認候補として返す
- 成果物 ↔ 要件 ↔ 成果物の範囲を超えて探索しない（任意深度のグラフ探索を行わない）
- 空結果を「影響なし」の証明として扱わない。空結果である旨を明示して返す

### impact 拡張（差分候補）

impact は明示的な対応関係に基づく再確認候補取得であり、その契約（固定2ホップ、空結果の明示）を変更しない。
本節は、既存の下流成果物が依拠した上流の状態と現在の上流状態の比較に基づく差分候補の取得を設計する。
正規基準は「ADF v5 差分・変更影響と増分更新」の要件である。本変更は設計記録に限定し、現行 CLI の引数・出力は変更しない。

- **依拠版の特定**: 下流成果物ごとに、参照する上流のパス・節と旧版・現行版を特定する。旧版を工程開始時点のコミットやタグから機械的に仮定しない。まず正規成果物や Case の承認・検証記録から依拠先を確認する。明示記録がなければ Git 履歴を調べ、下流の内容形成と上流版を結び付ける根拠を確認する。更新日時や直近コミットだけでは依拠版を確定しない。複数の版に依拠する場合は比較を分け、特定できない範囲を未確認として残す。sidecar の対応宣言は版情報の代わりにしない
- **Git ベース比較**: 特定した版の実体を `git show <revision>:<path>` で取得する。`git diff --name-status -M <old> <current> -- <paths>` で追加・更新・削除・移動を抽出し、同じ比較範囲の本文差分を取得する。削除・移動元は旧版から読み、現行版の走査だけで候補を落とさない。未コミットの再合意案は比較対象本文とその識別情報を記録し、作業ツリー全体を新しい上流とみなさない。Git の変更事実は意味変更の確定ではなく、内容・意味上の判断は影響評価に必要な箇所に限定する
- **差分候補抽出**: 影響候補は impact の明示対応（成果物 ↔ 要件 ↔ 成果物）に加え、差分ファイルから正規成果物・実体参照を README 索引、正規成果物の直接読取、`rg` 等で調べた追加候補を対象とする。明示対応が空でも無影響の証明として扱わない
  - 明示対応は旧版と現行版の両方を確認し、削除された対応先も候補として残す。追加調査は変更した上流の参照箇所に限定し、対応グラフを任意深度で探索しない
  - 差分候補には、変更起点、比較した版・本文、変更箇所、候補の発見元を記録する。影響候補には対象成果物・工程、分類、判断根拠、確認範囲、残る未確認範囲を記録する。既存の変更・検証記録で保持し、専用履歴データベースや全成果物の版台帳を新設しない
- **影響候補の分類**: 影響候補ごとに、更新必要、更新不要、作成、未確認の4区分とその根拠を付して返す。
  - 更新必要: 上流の変更内容と下流の本文・動作・検証条件を照合し、修正または再検証の必要性を確認した。対応関係への到達だけでこの分類を確定しない
  - 更新不要: 現行上流との整合を確認し、修正・再検証が不要である根拠を示せる。未変更という事実や対応関係の空結果だけを根拠にしない
  - 作成: 採用済み規約または合意済み対象範囲から必要と確認した下流成果物が存在しない。存在しない旧下流成果物との比較を要求しない。採用規約の確認は「ADF v5 採用規約機構」Design「解決手順」節に従い、未採用の参照例を作成対象にしない
  - 未確認: 依拠版の特定不能、比較基準の特定不能、根拠不在。根拠が示されない限り「影響なし」や「完了」と判定しない
- **変更起点の伝播**: 変更の起点は、中間工程で更新不要と評価されても後続工程へ引き継がれる。変更値が元に戻り正味差分がゼロの場合でも、中間版に依拠する下流成果物への影響を無条件に除外しない
- **判定性格**: 既存 impact と同一の advisory・fail-open。差分候補の空結果は「影響なし」の証明ではなく、空結果である旨を明示して返す。比較基準を特定できない場合、代替整合確認の対象・結果・判断根拠が示されているときだけその確認範囲で判断する
- **工程接続**: 本節は能力の提供面のみを所有し、工程側の判断を複製しない。case-revise が Definition 変更の影響再評価で本能力を利用する接続は case-revise Design「差分影響の再評価」節が所有する。req-define が変更影響候補の確認で本能力を利用する接続は req-define Design「トレーサビリティ能力の利用」節が所有する

### check

次を決定的に検査する。
検査結果は項目ごとに pass / fail（欠落種別、対象要件、対象成果物付き）で返す。

- 不正な対応関係記述（sidecar および inline declaration の形式・構文違反）
- 未知の成果物役割（decision / design / implementation / verification 以外の role）
- 存在しない要件行への参照（sidecar、inline declaration、policy.yaml の optional 列挙を含む）
- 存在しない、または取得不能な artifact path（sidecar 参照先のファイル不在・読取不能を含む）
- 隣接工程間対応を含む対応関係の参照不整合（関係の存在と参照整合の検査。採用された隣接工程間対応は宣言の形式・方向の不正と参照先の不存在を検出し、宣言の不在は不合格に計上しない。SKILL.md「links 宣言」節、scripts/README.md「check の12種検査」節）
- プロジェクトの採用した工程・成果物規約が要求する設計根拠対応の欠落（独立 Design 文書を必須とする採用の場合は Design 対応の欠落。現行の移行期デフォルトでは独立 Design 文書を必須とする運用が実効しているため、全現行要件行が計上対象として解決される）
- 実装対応の欠落（現行要件行で0件。全現行要件行が計上対象）
- 検証対応の欠落（検証スコープポリシーが required と判定する現行要件行で0件。Decision 対応の欠落は計上しない）
- 検証スコープポリシーの不正（`traceability/policy.yaml` のスキーマ違反、default 値不正、optional 列挙の要件行 ID 形式違反、存在しない要件行の列挙、policy 読取不能）
- 同一対応関係の重複宣言の不整合（同一 artifact パス × role × 要件行 ID の組み合わせが sidecar と inline declaration の間、または同一情報源内で矛盾する状態）
- 導出済み対応宣言と手動宣言の整合（B3-6・Epic #4026）: 重複は導出と同一論理関係の手動残存、矛盾は導出対象範囲の論理関係で部分重複しつつ集合不一致、交差なしの共存は手動付与対象の正当な残存として非検出とする

check の判定範囲は [traceability-model.md](../foundations/traceability-model.md)「構造検査と意味品質検証の分離」節に従う（REQ-107-004〜006）。

検証スコープポリシーは `traceability/policy.yaml` から解決する。
policy.yaml が存在しない場合、全現行要件行を検証対応 required として扱う（未指定 = required の安全側既定）。
policy.yaml が読取不能またはスキーマ不適合の場合、検証対応の要否判定を不能として当該検査を不合格にする（完全性判定不能を合格として扱わない）。
Decision 対応の欠落は不合格としない。

### relied-diff（依拠版に基づく差分・変更影響 CLI）

依拠版（--relied）と現行版の差分から、影響候補（update / up-to-date / unverified・propagationRequired）、
下流作成分類（create）、旧検証証拠の上流整合（confirmed / stale / unconfirmed）、
変更反映完了判定（fullyPropagated: yes / no / undetermined）を出力する。

- Git 実行不能（git 不在・非 git リポジトリ・履歴取得失敗）は構造化エラーで非ゼロ終了し、空の変更集合として正常扱いしない。
- 正味差分ゼロでも中間変更があるパスは propagationRequired とし、変更起点を後続へ引き継ぐ。
- 比較基準が指定なし・解決不能の場合は unverified レポートを返し、「影響なし」「完了」の判定を出さない。
- 後続工程（工程駆動・変更駆動）は本 CLI の出力を影響評価の入力として取得する。
- パスは git 出力の引用を解除した実パスで返す。符号化の詳細は実装に委ねる

## 正規成果物の棚卸しと宣言外候補の発見

正規成果物を、宣言済みの対応関係と独立に確認（棚卸し）できる（REQ-107-003）。棚卸しは coverage・check の宣言解析を入力にせず、正規成果物の直接走査（README 索引、正規成果物の直接読取、`rg` 等の探索）で行う。

- 宣言外の実在成果物・追跡候補は、発見候補（advisory・fail-open）として扱う。発見候補を対応関係の欠落と誤判定しない
- 宣言されていない成果物の不在は正である。採用されていない参照例の工程・成果物を判定基準に含めない点は、adopted-conventions Design「未採用参照例を欠落と誤判定しない判定規則」節に従う
- 棚卸しの結果は候補提供であり、対応関係の作成・修正の最終判断は各工程（case-open、case-run、Design 確定工程）が所有する

## advisory 能力と品質ゲートとしての check の境界

- coverage と impact は補助的・advisory な能力であり、対応関係と変更影響の確認を支援する
- coverage / impact を補助情報として利用する工程では、当該機能の不在または実行失敗のみを理由に workflow を恒常停止させず、独立した正規成果物確認へ fallback できる（fail-open）
- workflow が対応完全性を完了条件として要求する時点（case-ready の ready 遷移条件、case-close の最終完全性検査）では、check が正常に完全性判定できていない状態（実行不能、読取不能、判定不能）を pass として扱わない（fail-closed）
- 「対応関係が完全である」と「完全性を検査できなかった」を区別して返す
- 対応関係の存在と要求内容の充足の責務境界は [traceability-model.md](../foundations/traceability-model.md)「構造検査と意味品質検証の分離」節を参照する

## 実装構成

- 標準実装は `traceability/` 配下の sidecar・policy.yaml と、正規成果物（docs/requirements/、docs/designs/、実装・検証成果物）を直接走査する。`.agentdev/graph/` 等の派生 Graph を必須入力・必須生成物としない
- sidecar および policy.yaml の読み込みは決定的な YAML 解析で行い、スキーマ不適合・未知キーを黙って読み飛ばさない（checker 実行契約 Design の宣言的データの silent skip 禁止と同一規定）
- 将来、直接走査が実運用上の問題として観測された場合、coverage、impact、check の外部契約を変えずにキャッシュまたは索引を追加できる構造とする
- OpenFastTrace、Eclipse Capra、専用グラフDBを標準実行依存として導入しない
- 導出規約は `traceability/derivations.yaml`（repository-local 配置。REQ-012-057 の配布スキルは個別プロジェクトデータを含まない契約との整合）で宣言する。schema は test-verifications 配下の tests-dirs 配列であり、本ファイルは対応関係データを保持せず導出の対象範囲のみを宣言する（B3-6・Epic #4026）

## 対象外

- ワークフロー統合の工程割り当て（REQ-021、各 command Design）
- 性能の数値基準（受け入れ基準を設けない）
- トレーサビリティ機構への意味品質検証ゲートの追加（DEC-054 が禁止する。構造検査と意味的品質検証の分離は本 Design が契約として維持する）
- 採用された隣接工程間対応の完全性検査（links 宣言の不在は不合格に計上しない。SKILL.md「隣接工程間対応（links）」節）

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: 0 件（対応解釈は知識提供）
- **決定的処理委譲先**: traceability extraction / evidence aggregation / validation → scripts/src/check.ts・coverage.ts・impact.ts + lib
- **知識提供**: coverage/impact/check の解釈
