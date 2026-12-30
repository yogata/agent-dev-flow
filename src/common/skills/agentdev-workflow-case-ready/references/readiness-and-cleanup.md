# 検証ゲート、ready 遷移、クリーンアップ、冪等再実行（STEP-6 / STEP-7）

## STEP-6: 検証ゲートと ready 遷移

### トレーサビリティ完全性ゲートの例外手順

- 確認は `agentdev-traceability` の check を用いる。実行失敗・空結果時は対応宣言コーパスの直接読取で代替する（fail-open）。代替読取でも Design 対応 0 件の行が特定できない場合は検出不能として報告し ready へ遷移しない
- 対象要件行に Design 対応 0 件の行（missing-design）または policy 不正が残る場合は ready へ遷移させず、該当行一覧と停止理由を報告する。required 行の verification 対応欠落（missing-verification）は本ゲートの ready 拒否条件に含めない

### draft 内部 ID 残存の報告専用呼び出し（QG-2 判定に先立ち実行）

- **実行時点と呼出し**: QG-2 の判定に先立って、機械工程の script `scripts/src/accept_definition_checks.ts` を phase `draft-id-residue-report` で 1 回呼び出す。入力 JSON の契約・終了コード・報告 JSON の構造は scripts README「報告専用呼び出し（phase 値 draft-id-residue-report）」節を参照する（本節で CLI 引数を二重定義しない）
- **入力の受け渡し**: 必須入力は Issue 本文ファイルのパス（`issueBodyPaths`）のみである。Root Case〔Epic〕本文と子 Issue 本文、Standard Case では Root Case 本文のみを対象とし、`agentdev_gh` の読み取り操作（issue_read）の body_out_file で Tool に出力させた本文ファイルをファイル経由で渡す。GitHub I/O・merge・削除・commit 等の副作用を持たない（報告専用）
- **検出結果の取扱い**: 検出 0 件（status pass）は後続の QG-2 判定へ進む。1 件以上（status warn・終了コード 2・要判断）の場合も script の報告だけで合否を確定せず、合否の確定は親エージェントが QG-2 判定で行う。検出を未展開の draft 内部 ID と判別した場合は Issue 本文を修正した上で本呼び出しを再度実行して解消を確認する。正規成果物（REQ 行本文・Design 見出し）の引用と判別した場合はその出典と根拠を QG-2 の記録へ残す。偽陽性に対する許可リストや免除台帳を設けず、親エージェントが QG-2 の記録に取扱いを残す
- **呼び出し不能時**: script 実行体不在・入力検証拒否（Issue 本文ファイルの指定なし、読取不能・不在のパス）の場合は検出を省略せず停止し、検出 0 件の成功扱いにしない

### Epic の子 Issue 分割時のみの QG-2 独立検証委譲（QG-2 判定に先立ち実行）

- **発動条件**: Epic（子 Issue を 1 件以上持つ構成）に限り発動する。子 Issue を持たない Standard Case では委譲を行わず、親エージェントによる QG-2 の直接判定を維持する（Standard Case では本節の委譲手順を実行しない）
- **実行主体と時点**: 実行主体分類は subagent（読取専用サブエージェント。Issue 本文の作成者とは別の実行体）とし、QG-2 の判定に先立って委譲する。委譲契約と観点は case-ready が組み立て、判定基準は `agentdev-quality-gates`（QG-2 reference）が所有する
- **委譲の入力（2 点限定）**: (1) 最新の合意済み draft（削除前。合意内容の原本は削除前の draft に限定する）、(2) 作成済み Epic・子 Issue 本文の読み戻し結果（`agentdev_gh` の issue_read の body_out_file で出力した本文ファイル）。この 2 点以外を委譲入力へ含めない
- **委譲先の検証の観点（3 点限定）**: (1) 必須受け入れ義務の欠落・縮小・反転、(2) 対象範囲の勝手な狭め込み、(3) 完了条件の到達可能性・前提矛盾。この 3 観点以外の検証を委譲先へ要求しない
- **委譲時最小契約（4 key）**:
  - `inputs`: scope は合意内容の原本（最新の合意済み draft〔削除前〕）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点、constraints は `agentdev-quality-gates` の QG-2 判定基準と上記 3 観点
  - `side_effect_boundary`: allowed は read_files、inspect_content、return_summary、return_evidence。forbidden は file_write、issue_pr_update、commit、push、user_confirmation
  - `output_contract`: status（pass / warn / fail / partial）、summary、evidence（根拠となる Issue 本文の箇所）、parent_decision_required、side_effects: none
  - `capture_handoff`: intake_candidates、learning_candidates（保存は親エージェントが判断する）
- **出力の取扱い（委譲接続点の尊重）**: サブエージェントは候補と根拠のみを返す。QG-2 全観点の判定と最終の pass / fail の確定（QG-2 の結果状態 pass / warn / fail の確定を含む）は親エージェントが行い、返却された status と候補・根拠を QG-2 判定の入力として取込み、返却 status を含めて判定結果を記録する。QG-2 自体を委譲・縮小しない
- **停止記録**: 合意済み draft を取得できない場合、委譲を起動できない場合、返却 status が partial の場合は、独立検証が実行されないか完結していないものとして QG-2 の判定を実施せず、判定が実行されなかった場合の既存契約（case-ready を完了として扱わない）に従い停止理由を報告する

### 横断依存検査（case-ready 固有の実行手順）

本節は case-ready 固有の実行手順を定める（比較手続きの委譲は SKILL.md STEP-6 どおり）。

- **検出源と範囲**: canonical Definition（確定済み execution contract が宣言する変更対象成果物と対象要件行）と未クローズ Case 群の宣言（Issue 本文の execution contract 系セクション）に限定する。合意済み宣言以外の読み取り、一般的な変更影響探索・依存関係探索を行わない。スキャン範囲は未クローズ Case 群の全体とする
- **検出条件**: (a) 変更対象成果物の同一パス重複、(b) 2 以上の Case の対象要件行が同一共有領域（トレーサビリティポリシー、対応関係データ等の登録宣言を保持するファイルの集合を意味とする領域）への未登録行を含む重複需要
- **入力の構成規律**: Epic 化済み Root Case の検査では入力の epic_ref に当該 Epic の識別子を設定する（null は誤り）。領域の対象ファイルの列挙は workflow が構成しない（拡張の paths または利用者の確認回答をそのまま file_paths へ渡し、ディレクトリ要素の展開は CLI が担う）。入力 JSON の置き場所は `agentdev-workflow-case-open` scripts README「検査入力 JSON の置き場所指針」節に従う
- **共有領域の定義の解決（case-ready モードのみ）**: 共有領域の定義は自らの Workflow Extension の context のうち kind を持つエントリから解決する（kind を持たない context エントリは従来どおり文脈として扱う。id を領域 ID、paths を対象ファイルパス、purpose を表示名、kind を読取方式へ対応付ける）。case-open の STEP-5 は shared_areas を渡さない。kind を持つエントリがない場合は、検査入力 JSON を組む前に利用者へ領域 ID・読取方式（req-row-list / adf-covers-declarations / req-row-mentions から選択）・対象パス・表示名を確認し、確認結果を当該実行の shared_areas へ対応付ける（「共有領域なし」の回答は shared_areas を空として渡す）。実行順序は、利用者確認 → shared_areas の構成 → 検査入力 JSON の組立 → CLI 実行の順とする。確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込まない。継続して使う場合は、Workflow Extension の context へ共有領域の定義を追記するよう利用者へ伝える（workflow が工程外の設定ファイルを書く経路は新設しない）。paths の指定規律を含む詳細手続きは `agentdev-workflow-case-open` references definition-pr-and-idempotency.md「横断依存検査（STEP-5 実行時）」節の同項に従う
- **警告時の挙動**: エラーではなく警告とし、`agentdev-workflow-case-open` references definition-pr-and-idempotency.md「横断依存検査」節の警告時の挙動（3選択肢の提示）に従う。整備 Case を自動作成せず、マージ順序を自動決定しない。case-auto 配下では decision_context による親判断解決へ委譲する
- **ready 遷移判定への非影響**: 警告の提示記録を完了報告へ含める。検出源取得不能時は比較を省略せず検出不能として報告する。再実行時も本検査を再実行し警告を再提示する。Epic 経路の Wave 内重複は STEP-5 の重複前置検出へ委譲し二重検査としない

### docs 文言期待テスト影響確認（Definition 品質検査）

Definition 変更が docs 文言を期待するテスト（リポジトリ固有の checker fixture を含む）に影響するかを確認する。変更で変化する docs 文書の見出し・文言・構造を抽出し、それらを期待するテスト・fixture の有無を検索する。テスト更新は実現面の変更であり realization_actions 経由で case-run へ割り当てる。影響の有無の判定と根拠を完了報告へ含める。

## STEP-7: draft / RU 削除と同期確認

### draft / RU 削除（機械工程の script 呼び出し）

- 削除対象は draft（`.agentdev/drafts/req-draft-*.md`）と RU（`.agentdev/backlog/req-units/RU-*.md`）。canonical 再取得後の削除（`git rm` と明示パス指定 commit）は、script `scripts/src/accept_definition_checks.ts`（phase: canonical-and-cleanup、removalPaths に削除対象を指定）の呼び出しで実行する
- **Form Zero**: 削除と commit は script 内の同一工程で完結し、その間に別操作を挟まない。スイープ操作（`git add -A` 等）は行わない
- **削除操作の前置確認**: 実行前に（1）削除対象パスの実在確認（実在しないパスを含めない）、（2）git rm 失敗時は後続操作へ進まず `git status --short` でステージ汚染を確認してから再試行、（3）履歴操作の前に tracked / untracked の状態を確認し、削除ステージが別 commit に混入しないことを確認する
- **canonical 再取得失敗時の分岐検出接続**: script の報告の分岐検出結果は検出事実の確認に留める。script は分岐を自動解消せず、解消は `agentdev-git-worktree` references `git-common-procedures.md`「Squash merge 後分岐ハンドリング手順」に接続して行う。独立変更に該当する場合は自動 rebase・自動 reset を行わずユーザー判断を要求する。分岐検出が理由付きで検出不能と報告された場合は比較不能として扱い、記録を含めて呼び出し元の判断へ報告する

### 設計側 worktree・ローカル設計系ブランチの削除

設計PR を merge した Case では、merge 完結後に draft / RU 削除と同一の lifecycle 位置で設計側 worktree（`.worktrees/{N}-definition`）とローカル設計系ブランチ（`definition/issue-{N}`）を削除する（削除手順は `agentdev-git-worktree` に従う）。遠隔の設計系ブランチは削除せず GitHub の deleteBranchOnMerge に委譲する。実変更なしの Case ではこの削除も作成も行わない。削除に失敗した場合は警告表示して停止する（残存対象と再開条件を報告）。

### main 同期確認

draft / RU 削除後に main ブランチの作業ディレクトリとリモートの同期を確認する。永続化または同期操作の前に `git branch --show-current` で current branch が `main` であることを確認する。不一致を検出した場合は同期状況と差分を報告する。

### GitHub I/O 失敗時の gh CLI 切替継続手順（冪等再実行の再利用検出）

再利用判定は `agentdev_gh` の読み取り操作に依存する。読み取り操作が失敗した場合: 同一操作を 1 回再試行し、失敗継続時に gh CLI へ切替する。切替は読み取り専用の検出に限定し、merge、Issue 更新、draft / RU 削除の git 永続化等の書込み操作を gh CLI で代替しない。切替後も同一の冪等キー基準で解釈する。切替理由、使用したコマンド、検出結果を検証記録へ残す。切替後も検出不能な場合は報告して停止し、検出不能のまま新規生成へ進まない。

## 完了報告

case-ready 完了報告テンプレートに従い、結果（ready 遷移、execution contract 確定、実行構造、設計PR merge の有無、横断依存検査結果（警告の提示記録または検出不能報告）、capture 結果〔保存した成果物のパス・分類・保存結果〕）を報告する。停止時は停止理由の分類（HITL 判断事項、CI 失敗、構成不備、受理不能 Decision、missing-design / policy 不正残存、同期不一致、infra-transient（ツール基盤故障））と再開条件を報告する。infra-transient と分類した場合は Case 失敗と区別して報告し、回復経路（harness 再起動による回復の見込みと durable state からの冪等再開）を含める。

## v5 有限実行モードにおける設計確定の独立終了

本スキルが確定する設計（設計PR受入・Decision 受理・canonical Definition 確定）は、v5 責務分割における設計確定の責務である。v5 有限実行モードでは、この設計確定は後続の実装構築・Issue 協調を強制されずに独立終了できる。段階案件では本工程の確定完了をもって工程単独の確定・終了が成立し、設計確定と最終的な要求充足の判定は別に扱う。現行標準モードでは ready 遷移後に case-run へ進行する現行実行経路を維持する。
