---
name: agentdev-workflow-case-open
description: "case-open workflow 本体。Root Case 確立と設計PR 作成を制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-open workflow スキル

case-open command の workflow 実装本体である。合意済み要件doc（構造化 `draft-data`）から Root Case 確立、Definition Package 生成と関連付け、実変更判定と設計PR作成、冪等再実行、deviation capture までを所有する。Root Case 確立は有限作業における Issue の必要時利用であり、要求・設計の正規情報を再所有しない（合意済み入力の反映に限定）。

**非対象**: execution contract の確定、Standard / Epic の最終確定、Child Issue / Wave の作成、RU 削除、proposed Decision の受理評価は行わない。
case-open command は公開 interface と本スキルへの dispatch のみを持ち、本スキルが実装本体を提供する（Command / Workflow Skill / Capability Skill 責務3層分化の Decision）。

## 入力

- case-open command から渡される要件doc（構造化 `draft-data` 形式、`agreed_items` / `artifact_actions` / `operation_units` / `realization_actions` / `review_dispositions` / `case_open_hints` / `auto_gate` / `conflict_resolutions`。`conflict_resolutions` 記録済みの衝突は再確認しない）

## 出力

- Root Case GitHub Issue（ラベル付き、対象 REQ 番号埋め込み、open）
- Definition Package（要件doc から生成し Root Case に関連付け。構成は case-open / case-ready スキル間の正規仕様に従う）
- 設計PR（実変更時のみ。Case 単位 1 件）
- 完了報告（Root Case テンプレート）

## 副作用

- Root Case 作成、設計PR作成（Custom Tool `agentdev_gh` 経由。VERIFY は Tool 内部）
- 前提整備の commit（Root Case 作成前）: 未追跡分は明示パス指定で commit（スイープ禁止）。手順は STEP-1 の正本手順と [root-case-and-definition-package](references/root-case-and-definition-package.md)（sidecar 対応関係は repository top-level `traceability/` 配下）
- deviation capture 保存: 実観測した deviation を `agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote` へ委譲し、Split Rule に従い `.agentdev/backlog/intake/` または `.agentdev/backlog/learning/` へ保存（git 永続化は明示パス指定）
- worktree root 配下以外を編集しない（case-open command の worktree 隔離に従う）

## 制御平面（STEP 一覧）

6 STEP 構成。各 STEP は再開ポイント（resume point）を持ち、会話コンテキストに依存せず永続状態から再開点を再構成する（STEP resume point と会話記憶非依存の Decision）。

| STEP | 名称 | 開始条件 | 結果 | reference |
|---|---|---|---|---|
| STEP-1 | 引き継ぎ判定 | 要件doc 受領 | 引き継ぎ停止判定完了（継続 / consumer 停止） | [handoff](references/handoff.md) |
| STEP-2 | Root Case 確立 | STEP-1 継続確定 + adversarial-review 完了（skip 含む）+ preflight 設定検証の実施と警告報告 | Root Case Issue 作成済み | [root-case-and-definition-package](references/root-case-and-definition-package.md) |
| STEP-3 | Definition Package 生成 | Root Case 確立 | 生成・関連付け済み。REQ 行追加時は policy 追随確認、既存行の意味変更時は design 対応事前確認済み | [root-case-and-definition-package](references/root-case-and-definition-package.md) |
| STEP-4 | 実変更判定と設計PR作成 | Definition Package 確定 | 実変更時: 設計PR作成済み（機械工程は `scripts/src/prepare_definition_pr.ts` 1 呼出）。実変更なし: 作成しない | [definition-pr-and-idempotency](references/definition-pr-and-idempotency.md) |
| STEP-5 | 冪等再実行確認 | STEP-4 完了 | 既存再利用・重複なし。横断依存検査と警告提示記録（検出不能時は報告） | [definition-pr-and-idempotency](references/definition-pr-and-idempotency.md) |
| STEP-6 | deviation capture・完了報告 | STEP-5 完了 | deviation 保存（Split Rule 分類）、完了報告出力 | 本節「STEP-6 の要点」 |

### STEP 間の依存と分岐

- **基本順序**: STEP-1 → STEP-2 → STEP-3 → STEP-4 → STEP-5 → STEP-6
- **実変更なし分岐**: STEP-4 で差分が空の場合、設計PRを作成せず STEP-5 へ進む。空の PR を作成しない
- **冪等分岐**: 既存 Root Case / 既存設計PRは冪等キー（topic_slug + 主題語 + 対象 REQ 番号の複数トークン検索、ヒット 0 件時は主題語 + REQ 番号による二段検証）で検出して再利用し、不足分だけ処理する（2件目を重複生成しない）。issue_list search トークン選択性の規律は [definition-pr-and-idempotency](references/definition-pr-and-idempotency.md) の「issue_list の絞り込み規律」節（該当時のみ読む）
- **adversarial-review 挿入**: Root Case 本文候補と Definition Package 構成案確定後、STEP-2 の最初の GitHub Issue 作成前に挿入。詳細は [adversarial-review-integration](references/adversarial-review-integration.md)

### STEP-6 の要点（deviation capture・完了報告）

- 実観測した deviation の保存を `agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote` へ委譲し、Split Rule に従い保存先（`.agentdev/backlog/intake/inbox/` または `.agentdev/backlog/learning/`）へ保存する。git 永続化は明示パス指定。委譲範囲を超える直接変更を行わない
- 完了報告は `agentdev-workflow-templates` の Root Case テンプレートに従い、Root Case Issue 番号、Definition Package の生成・関連付け結果、設計PR作成結果（実変更なしの場合は不作成を記録）、Capture結果（パス・分類・保存結果）を含め、次のコマンドとして `case-ready` を記載する（Root Case 状態 open。ready への遷移は case-ready が実行する）
- draft / RU の削除、削除残存検証、main 同期確認は行わない（削除は case-ready が実行する）。capture 保存は既存項目を検出した場合は重複保存しない

### 再開プロトコル（resume protocol）

- 再開点は永続状態（draft-data、Root Case Issue、設計PR、capture 成果物）から再構成し、再実行時は冪等キーで既存を検出して再利用する

### 終了条件（termination）

- 正常終了: STEP-6 の完了報告出力まで
- 停止終了: 要件が曖昧で Root Case を確立できない、`auto_gate.auto_ready` が false、未解決質問、未解決衝突、repo 外操作、停止理由が残る、adversarial-review 由来の unresolved ユーザー判断事項、引き継ぎ停止（consumer）、実変更判定不能、Definition 確定後の投影不備（忠実性照合の欠落・縮小・反転、対応先のない義務の残存）。preflight の「設定無効」・「設定照会不能」は区別した警告として報告され、当該設定理由だけでは停止しない（実操作の認証・権限が確認できない場合は既存の安全契約に従い停止）

## 安全境界と HITL 承認境界

- **採用根拠照合（HITL 承認境界）**: 正式な採用の根拠は利用者の明示判断または有効な正規決定に限る。作業の継続指示、エージェントによる提案や具体化の存在、形式的に受理された採用指定を、利用者に留保された仕様判断の採用根拠として扱わない。明示採用された範囲を超える一括確定を行わず、一意に解決できない部分は保留して報告する
- **未決の無断解決禁止**: 生成では確定・未決・採用判断の区別を維持し、未決の無断解決・採用判断の変化をしない。未決判断に依存する正式実装は当該判断が成立するまで保留として記録し、利用者の明示的な指示・許可がない試作を開始しない。保留した判断の追跡は既存の未決事項管理（追跡Issue）へ接続する
- **Root Case 状態**: 確立後は open とし、実装開始を許可しない（ready 遷移は case-ready）
- **設計PR の忠実性の受け入れ義務**: Root Case 本文候補と Definition Package は最新の合意済み入力を起点に受け入れ義務の忠実性を照合し、欠落・縮小・反転を検出した場合は Root Case の確定・実行へ進まず構成へ戻す。対応先のない義務は非該当扱いにせず投影不完全として処置する。照合手順は [root-case-and-definition-package](references/root-case-and-definition-package.md)、投影不備判明時の差し戻しは [definition-pr-and-idempotency](references/definition-pr-and-idempotency.md)
- **Decision 非遷移**: 新規 Decision は proposed のまま（accepted へ遷移しない）
- **GitHub 書込み境界**: GitHub への書込みは Custom Tool `agentdev_gh` に限定する。gh CLI の直接書込み代替を行わない（読取系 contingency の限定は STEP-4/5 の reference を参照）
- **本文 verbatim**: Root Case 本文、PR 本文は Custom Tool `agentdev_gh` の操作引数としてそのまま渡す（`POL-gh-io-delegation`）
- **fail-closed**: 合否を判定できない状態で合格扱いや次工程への進行を行わない

## Root Case と Issue のタイトル書式

タイトル書式の本文は本節に本スキル配下の唯一の所在を持ち、`agentdev-workflow-case-ready` は本節への名レベル参照により利用する（本文を複製しない）。`agentdev-workflow-case-open` と `agentdev-workflow-case-ready` が付与・更新する 4 役割の書式は次のとおりである。

| 役割 | 書式 |
|---|---|
| 起票時の Root Case | `Case: 主題` |
| Epic として確定した Root Case | `Epic: 主題` |
| Epic 配下の子 Issue | `[Epic #<親番号>] Wave-N: 主題` |
| Case 直下の子 Issue | `[Case #<親番号>] 主題` |

- 子 Issue の書式に `Task:` 接頭辞を使わない
- Root Case のタイトルは合意済みの対象・目的から主題を生成する。主題は対象と目的が一読で分かる表現とし、判定不能な略語や番号のみの参照で構成しない

## 横断依存検査の契約要点

- 検査エンジン（`scripts/src/inspect_cross_dependencies.ts`）は STEP-5 比較の単一実装であり、case-ready 完全性ゲートも同一実装を共有する（重複実装禁止）。比較手続きの本文は本スキル配下の 1 箇所（[definition-pr-and-idempotency](references/definition-pr-and-idempotency.md) の「横断依存検査」節）に置く
- 警告のみで Root Case の確立を自動阻止しない。取得不能時は省略せず検出不能として報告する（警告時の判断は投入者への選択肢提示、case-auto 配下では decision_context による親判断解決へ委譲）

## トレーサビリティ能力の利用

- 対象要件行の設計根拠対応が未成立でも Root Case の確立を妨げない。設計根拠対応の成立判定（トレーサビリティ完全性ゲート）は case-ready が所有する
- req-define と重複して一般的な変更影響探索や依存関係探索を行わず、対象範囲を再決定しない。引き継ぎ情報に欠落があり実行契約候補の構成が不能な場合は、req-define へ差し戻す
- **トレーサビリティポリシー追随確認**: REQ 行追加時は policy 追随要否を工程上明示し、必要な policy エントリ追加を Definition Package 構成要素に含める。policy 編集は当該要件行の変更と同一の Definition 変更として扱い、設計PR経由のみ
- **design 対応事前確認（STEP-2 / STEP-3）**: 既存行の意味変更時は coverage --req で design 対応有無を事前確認し、欠落行の design 対応を artifact_actions（artifact: design）へ組込む（省略時は case-ready lifecycle gate completeness で停止し得る。手順は [root-case-and-definition-package](references/root-case-and-definition-package.md)）
- **検証用一時資材**: Root Case 確立に伴い検証用 remote・clone・退避ログ等の一時資材を作成する場合は、既存の配置規則と権限に従う領域で作成・利用し、終了時に安全条件が成立する範囲で回収し、結果・根拠・未処理事項を作業記録経路へ返す。作成を委譲する場合は委譲契約へ作成・利用・回収義務を含める

## 主要 Capability Skill 連携

- `agentdev-issue-management`（Issue 操作安全手続き）、`agentdev-workflow-templates`（テンプレート選定）、`agentdev-workflow-lifecycle`（引き継ぎ停止判定・work_type・ラベル付与）
- Custom Tool `agentdev_gh`: GitHub I/O 境界（issue_create、pr_create、comment_create）
- `agentdev-adversarial-review`（review 呼出）、`agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote`（deviation capture 委譲）、`agentdev-git-worktree`（並列実行安全ステージング）、`agentdev-project-extensions`（extension 読込、fail-open）
- 定型状態確認集約（本スキル配下 `scripts/src/collect_status_summary.ts`）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認を 1 回の実行で構造化 JSON サマリへ集約する読取専用の単一実装（gh 引数は読取サブコマンドの許可リストに限定。script 契約は本スキル配下 scripts/README.md）。case-run・case-close・backlog-review・req-define も同一実装を共有する（重複実装禁止）

## 共通制約

- **内蔵ツール使用規律**: ファイル検索・内容検索・列挙は内蔵ツールを使用し、bash 内蔵コマンドを標準手順としない（script・git 等の本来 bash が必要な処理は対象外）
- **Definition Package の非本文化**: Definition Package を独立した Issue 本文物項目として生成しない。所在は設計PR・case-ready の canonical 再取得経路から相関する
- **実行識別情報の非記録（Issue 本文）**: Issue 本文に実行識別情報セクションを設けない（PR テンプレートのみが持つ）
- **extension rules の前置読込**: 最初の docs 編集・GitHub 書込みの前に project extension rules を読み込む（手順は [root-case-and-definition-package](references/root-case-and-definition-package.md) と [definition-pr-and-idempotency](references/definition-pr-and-idempotency.md)）

## See Also

- **agentdev-workflow-case-ready**: 後続工程（execution contract 確定、Definition 受入、ready 遷移。タイトル書式は本スキルの「Root Case と Issue のタイトル書式」節を名レベル参照）
- **case-open command**: 呼出元（公開 interface と dispatch）
- **agentdev-adversarial-review**: caller integration 共通契約の正規所有者
