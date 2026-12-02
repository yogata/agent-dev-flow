---
name: agentdev-workflow-intake-promote
description: "intake-promote workflow 本体（backlog-auto stage 2 が駆動）。inbox 内 intake item の classification（確認・読込・評価・暫定分類・自律確定候補判定）、review（adversarial-review）、HITL（ユーザー判断必要 item の承認・分類確定）、persistence（採用 item 整形・promoted 保存）、destructive handling（振り分け・inbox 削除・破壊的変更の明示承認・git 永続化）の各 STEP を独立 resume point として所有する。USE FOR: intake-promote 実行時の workflow 制御。DO NOT USE FOR: inbox item の新規保存、単独起動（backlog-auto stage 2 経由で利用すること）。"
---

# intake-promote workflow スキル

intake-promote workflow の実装本体である（backlog-auto stage 2 が Workflow Skill 連携で駆動する内部 workflow）。
`.agentdev/backlog/intake/inbox/` 内の intake item を直接読み込み、内部 review フェーズで分類したのち、採用 item を `backlog-review` に渡せる採用済み成果物に整形する制御構造を所有する。
classification → review → HITL → persistence → destructive handling の各段階を独立 resume point として構成する。

intake-promote の呼出元は backlog-auto workflow（stage 2 intake 系統）であり、入出力契約・ガードレール・分類値契約は本スキルと intake-promote Design が所有する（責務3層分化と1:N分割原則、intake pipeline 要件〔蓄積・capture 整理・分類確定・配置先限定〕）。
各 item の分類確定は、横断契約Designの HITL 判断確定原則に基づき、取得可能な根拠から正規契約からの導出または委譲された裁量の範囲で確定できる item を自律確定し、人間判断への引き上げ条件（intake 分類確定契約。`<foundations/responsibility-boundaries>` Design「人間判断への引き上げ条件」節）に該当する item のみを HITL 対象とする（後述「自律確定とHITL境界」）。

## 入力

- backlog-auto stage 2（workflow 連携）から渡される intake item 群（`.agentdev/backlog/intake/inbox/` 内の Markdown ファイル）
- ユーザーによる追加コンテキスト、分類修正指示（対話的に）

## 出力

- 採用 item の採用済み成果物（`.agentdev/backlog/intake/promoted/*.md`、フラット構造、`backlog-review` 用）
- 分類結果レポート（採用/ 保留/ 却下）
- git 永続化結果を含む完了報告

## 副作用

- `.agentdev/backlog/intake/promoted/` 配下へのファイル作成
- 採用 item の inbox 元ファイル削除、reject item の即時削除（保留 item は inbox に残置）
- `.agentdev/backlog/intake/` 配下の変更の commit / push
- 当該 Workflow Skill は worktree root 配下以外を編集しない（intake-promote command の worktree 隔離に従う）

## 制御平面（STEP 一覧）

intake-promote workflow は次の6 STEP で構成する。
各 STEP は再開ポイント（resume point）を持ち（STEP resume point と会話記憶非依存、`docs/designs/<foundations/durable-state-and-recovery>.md`）、classification / review / HITL / persistence / destructive handling の5段階がそれぞれ独立した再開ポイントである。
会話コンテキストに依存せず、永続状態（inbox / promoted の実ファイル状態、分類確定状態）から再開点を再構成する。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | classification（inbox 確認・item 読込・評価・暫定分類提示・自律確定候補判定） | inbox item 存在 | 暫定分類表（採用/保留/却下、根拠、自律確定候補/ユーザー判断必要の判定） | [references/classification-and-review.md](references/classification-and-review.md) |
| STEP-2 | review（adversarial-review） | 暫定分類の意味的決定が存在、またはユーザー明示指定 | review 経由を要する自律確定候補は review 完了後に確定。反映済み暫定分類（skip 時は STEP-1 結果をそのまま継承） | [references/classification-and-review.md](references/classification-and-review.md) |
| STEP-3 | HITL（ユーザー確認・分類承認） | ユーザー判断必要 item が残存（全 item 自律確定時は HITL 提示を省略し確定内容を報告） | 分類確定（自律確定 item は根拠に基づく確定、ユーザー判断必要 item はユーザー承認済み） | [references/hitl-persistence-and-destructive.md](references/hitl-persistence-and-destructive.md) |
| STEP-4 | persistence（採用 item 整形・promoted 保存） | 分類確定（採用 item あり） | `.agentdev/backlog/intake/promoted/` 配下の採用済み成果物 | [references/hitl-persistence-and-destructive.md](references/hitl-persistence-and-destructive.md) |
| STEP-5 | destructive handling（振り分け・削除・git 永続化） | 分類確定 + 採用済み成果物保存済み（保留のみ確定時は振り分けから） | inbox 振り分け完了（採用削除・保留残置・reject 即時削除）、commit/push 済み | [references/hitl-persistence-and-destructive.md](references/hitl-persistence-and-destructive.md) |
| STEP-6 | 完了報告 | 振り分け・永続化完了 | 分類結果と git 永続化結果を含む完了報告 | [references/hitl-persistence-and-destructive.md](references/hitl-persistence-and-destructive.md) |

### STEP 間の依存と分岐

- **正常経路**: STEP-1 → STEP-2（skip 条件該当時は省略）→ STEP-3（ユーザー判断必要 item のみ）→ STEP-4（採用 item あり時）→ STEP-5 → STEP-6
- **全 item 自律確定時**: STEP-3 の HITL 提示を省略し、確定内容（分類、主要根拠、HITL不要理由）を報告して STEP-4 へ進む
- **保留・却下のみ確定時**: STEP-3 → STEP-5（STEP-4 を省略し振り分けから実行）
- **inbox 空**: STEP-1 で終了（HITL を発生させない「対象なし」報告として正常完了）
- **review unresolved 残存時**: 該当 item は自律確定せず STEP-3 の既存 HITL 経由で扱い、保存、inbox 削除等の不可逆処理へ進まない


## 自律確定とHITL境界・再開プロトコルの分割先

自律確定とHITL境界、再開プロトコル（永続状態による再開）、current STEP 再構成規則は references/resume-and-hitl-protocol.md を参照する。

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する。他 Skill の内部構造（protocol 名、Step 名、Section 名、見出し名、references 内部パス）へ直接依存しない。

- `agentdev-intake-pipeline`: inbox 確認、Review 観点、分類提示形式、採用 item 整形、保存と振り分け、Git 永続化の判定基準。intake-promote の review 候補判断と内部手続き
- `agentdev-adversarial-review`: intake-promote の review 呼出（共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review`。caller 統合共通契約の正規所有条項）
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ（並列実行安全ステージング、構造化エラー形式）
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）

## 共通制約

- **分類承認後の自動実行**: 分類が確定した場合（STEP-3 のユーザー承認、または STEP-1/STEP-2 での自律確定）、STEP-4〜STEP-5（採用 item 整形 / promoted 保存 / inbox 削除 / git pull / commit-push）は追加確認なしで自動実行する。分類未確定、修正中の場合は進まない
- **破壊的変更の明示承認**: inbox 大量削除、重要 item の誤分類是正等の破壊的変更は STEP-3 の分類承認とは別に明示承認を維持する（`POL-destructive-change-explicit-approval` の詳細実装）
- **保存先**: `.agentdev/backlog/intake/promoted/` 直下のみ（フラット構造）。整形結果に frontmatter（route/status 等）、重複排除キー、後続成果物参照を含めない（command 不変条件）
- **元 item 不変**: intake item の元の内容は改変しない（整理、構造化のみ、command 不変条件）。元 item の本文に整形結果を書き込まない
- **accepted/ 廃止**: `.agentdev/backlog/intake/accepted/` を参照、使用しない（command 不変条件）
- **git 永続化**: `.agentdev/backlog/intake/` 配下の変更のみを対象とする。commit message は `chore(agentdev): review and promote intake items`（Conventional Commits 形式）。reject item を含む場合は commit message に却下理由を含める（監査証跡の補強。現行の原本は intake-promote command Design の監査証跡条項）。変更なし時は commit/push せず「変更なし」と報告。push 失敗時は構造化エラー形式で停止（完了扱いにしない）
- **実行前同期**: `git pull --ff-only` 失敗時は構造化エラーメッセージを表示して停止する（自動解消しない）
- **完了報告**: template は `.opencode/commands/agentdev/templates/intake-promote/standard.md` に従う。分類結果（採用、保留、却下の件数、一覧。自律確定 item は主要根拠とHITL不要理由を含む）と git 永続化結果を含める

## See Also

- **`<foundations/responsibility-boundaries>` Design**: HITL 判断確定原則（人間判断への引き上げ条件）の集約所有者
- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 固有契約の正規所有者
- **`<foundations/durable-state-and-recovery>` Design**: STEP reference 構造、resume point
- **`<foundations/durable-state-and-recovery>` Design**: 永続状態の優先順位、current STEP 再構成
- **責務3層分化と1:N分割原則**: Command は公開入口、Workflow Skill は工程の実装、Capability Skill は共通能力を所有する。Workflow Skill の分割は制御構造の実質差異に基づき評価し、操作の違いだけでは分割しない
- **STEP resume point と会話記憶非依存**: 安定した STEP 識別子と永続情報から再開点を再構成する。再開点を決める契約と、実行基盤による現在 STEP の選択処理を区別する。
- **intake-promote command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
