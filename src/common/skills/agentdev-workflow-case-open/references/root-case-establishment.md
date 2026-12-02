# Root Case 確立の随伴手順（root-case-establishment）

> 本 reference は `agentdev-workflow-case-open` references `root-case-and-definition-package.md` STEP-2 の前提整備の commit、preflight 設定検証、Root Case 本文候補の生成手順、および並行 case-open の作業隔離の各節である。

#### 前提整備の commit（Root Case 作成前）

Root Case の作成に先立って、入力 RU・要件doc draft・および当該要件定義に伴い生成された git 管理契約の状態記録（正規契約で git 管理対象と宣言される記録）に未追跡分がないことを確認し、残存する場合は STEP-1 の入口 commit 手順で commit して git 管理状態へ置く（対応関係は repository top-level `traceability/` 配下 sidecar を参照）。検出・先行明示パス commit の手順の正は STEP-1（handoff）「入口の untracked domain state 検出と先行明示パス commit」節であり、本節は手順を複製しない。

1. 未追跡分の確認: STEP-1 の入口 commit 済み分を含め、この時点で残存する未追跡分の有無を確認する。確認範囲は当該要件定義に伴い生成された前提整備対象全体であり（全称条件は正規契約から導出した評価範囲で確認する）、実装担当が選択した一部のみの確認では代替しない
2. 残存未追跡分の commit: STEP-1（handoff）「入口の untracked domain state 検出と先行明示パス commit」節の手順（明示パス指定、スイープ操作の禁止、Root Case 作成・削除操作への先行）に従い commit する
3. 未追跡分がない場合は確認結果を記録するのみとし、空 commit を作成しない

#### preflight 設定検証（Root Case 確立の preflight）

GitHub Issue/PR を使用するリポジトリ種別のみ実施する。GitHub Issue/PR を使用しないローカル版では本検証をスキップする。

1. 読取専用の repo meta 照会（`gh repo view --json deleteBranchOnMerge` を正規手段）で GitHub repo 設定 deleteBranchOnMerge が true であることを検証する。Custom Tool `agentdev_gh` の操作カタログは拡張しない（読取専用 repo meta 照会はローカル環境確認〔gh auth status と同格〕扱いの bash 実行 Harness 依存。agentdev-gh Local 実装への影響なし）
2. 設定が true でない場合は「設定無効」として警告報告する
3. 照会自体が失敗する場合（gh 認証不良・ネットワーク不調等）は「設定照会不能」として警告報告する
4. 両者を区別した警告として報告し、当該設定理由だけでは case-open を blocked に停止しない。設定照会不能は実操作の安全性の証明ではない。実操作の認証・権限・必要な読取・書込み等の成立を確認できない場合は、既存の安全契約（agentdev_gh の config-uninterpretable fail-closed、実操作失敗時の警告と停止）に従って停止する

Root Case 本文候補の生成は preflight 設定検証の警告報告後に行う（最初の GitHub Issue 作成前に本検証を完了させる。設定理由による blocked 通過条件は撤廃済み）。

1. Root Case 本文候補を生成する。本文は要件doc の合意済み入力を投影し、機能要件、非機能要件、制約、対象外、受け入れ条件を新規に作成しない。テンプレートは `agentdev-workflow-templates` の選定ルールに従う（Root Case 用テンプレート、【必須】セクション完備）
2. Root Case のタイトルは合意済みの対象・目的から主題を生成し、`<workflows/issue-title-policy>` Design（Issue タイトル記述規則）の役割別書式に従う（Root Case は Case 接頭辞書式。書式の具体と主題原則は同 Design を参照し、本手順では複製しない）
3. 実行識別情報セクションを本文へ記録しない（Issue 本文には実行識別情報セクションを設けない。`agentdev-workflow-templates` Design「実行識別情報・検証差分のテンプレートセクション形式」節）
4. `review_dispositions` は本文へ全件転記しない。採用内容（accepted disposition）は本文の該当章（対象範囲、実現方針、完了条件の検証方法）へ反映し、必要な採否理由だけをコメントへ残す
4.5. 起票前重複確認（冪等検索の前置）: Root Case の起票（手順 5 の issue_create）に先立って、`agentdev_gh` の issue_list で既存オープン Issue に同一主題の Root Case が存在しないことを確認する。検索は STEP-5 の冪等キー検索と同一の基準（topic_slug + 主題語 + 対象 REQ 番号の複数トークン検索、ヒット 0 件時は主題語 + REQ 番号による二段検証）を起票前に前置して実施する。先行実行・中断再開で既存 Root Case を検出した場合は当該 Issue を正規 Root Case として再利用し、重複起票しない（起票後の STEP-5 検出を待たずに二重起票を排除する）
5. 曖昧性が残らず Root Case を確立できる場合にのみ、`agentdev_gh` の issue_create で Root Case を作成する（VERIFY）
6. `agentdev_gh` の issue_create の labels は Tool 契約上の必須フィールドであり、起票時は空配列以上を渡す。付与するラベル値の選択は任意である（検索・整理用ラベル〔work_type 等〕の任意付与契約は値の選択を指し、フィールド存在を免除しない）。起票時の既定付与は設けず、呼出側が都度判断する（検索・整理用ラベルの任意付与契約。正は対象要件定義の該当要件行）。構造・役割ラベルの物理写像は Tool 内部の責務であり本手順の対象外である
7. Root Case 確立後の状態は open とし、実装開始を許可しない


### 並行 case-open の作業隔離

並行して case-open を実行する場合、Definition 変更作業（branch 作成、ファイル編集）の起点で次の作業隔離手順を実行する。正規所有は case-open Design「並行 case-open の作業隔離規律」節であり、本節は STEP-2 / STEP-3 の実行手順を提供する。

1. **Case 専用 worktree の前置**: Definition 変更作業は Case 専用 worktree（`.worktrees/{N}-definition`）で行う。設計側 worktree・設計系ブランチ（`definition/issue-{N}`）の作成手順は `agentdev-git-worktree` 標準手順（type=definition）に従い、本節は作成手順を複製しない。作業隔離要件（作成元 origin/main HEAD・スタック構造禁止・1-writer 侵害検知・merge-base 起点差分検査）は case-open Design「並行 case-open の作業隔離規律」節が所有を維持する。共有 working tree での Definition 変更作業を行わない
2. **Definition branch の origin/main HEAD からの独立作成**: Definition branch は origin/main HEAD から独立して作成する（`git fetch origin` 後の origin/main HEAD を作成元とする）。兄弟 Case の Definition commit を含むスタック構造を作らない。branch 命名は既存規定に従い、本手順は branch 作成元と作業隔離のみを扱う
3. **1-writer 前提侵害の検知と早期断念**: worktree 内の `git status` 確認により、in-scope 外の書込み混入（worktree 1-writer 前提の侵害）を検知した場合は直ちに停止する（早期断念）。検知した書込みを Definition 変更に含めない

