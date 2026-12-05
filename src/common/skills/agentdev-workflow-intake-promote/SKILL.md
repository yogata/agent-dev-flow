---
name: agentdev-workflow-intake-promote
description: "intake-promote workflow 本体。intake item の review・確定・永続化を STEP 単位で制御する。USE FOR: 会話経由の intake capture 入口と公開知識節の参照。DO NOT USE FOR: intake-promote workflow 本体の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# intake-promote workflow スキル

intake-promote workflow の実装本体である（backlog-auto stage 2 が Workflow Skill 連携で駆動する内部 workflow）。
`.agentdev/backlog/intake/inbox/` 内の intake item を直接読み込み、内部 review フェーズで分類したのち、採用 item を `backlog-review` に渡せる採用済み成果物に整形する制御構造を所有する。
classification → review → HITL → persistence → destructive handling の各段階を独立 resume point として構成する。

intake-promote の呼出元は backlog-auto workflow（stage 2 intake 系統）であり、入出力契約・ガードレール・分類値契約は本スキルと intake-promote Design が所有する（責務3層分化と1:N分割原則、intake pipeline 要件〔蓄積・capture 整理・分類確定・配置先限定〕）。
各 item の分類確定は、横断契約Designの HITL 判断確定原則に基づき、取得可能な根拠から正規契約からの導出または委譲された裁量の範囲で確定できる item を自律確定し、人間判断への引き上げ条件（intake 分類確定契約。`<foundations/responsibility-boundaries>` Design「人間判断への引き上げ条件」節）に該当する item のみを HITL 対象とする（後述「自律確定とHITL境界」）。
会話経由の intake capture 入口（intake-from-github を含む）の知識を公開知識節として併せ持つ（「公開知識節（intake pipeline）」節）。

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

## 公開知識節（intake pipeline）

本節は公開知識節である（workflow STEP を持たず、宣言的定義と判断基準のみを持つ）。担当する workflow は intake-promote である。他の Workflow Skill と Capability Skill は本節を intake-promote スキルの公開知識として名レベルで参照し、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ依存しない。

### 対象 workflow・入口

| 対象 | 目的 |
|----------|------|
| 会話経由の intake capture（本節） | ユーザー手動入力やクローズ済み Case Issue/PR の残課題抽出（role: tracking の追跡Issueは抽出対象外）を inbox item として保存する |
| intake-promote workflow（backlog-auto stage 2 駆動） | inbox item を review、分類、整形、振り分けし promoted/ に保存する |

### 永続成果物と Input Resolution

本節が扱う intake item（`.agentdev/backlog/intake/inbox/*.md`）、採用済み成果物（`.agentdev/backlog/intake/promoted/*.md`）は永続状態の優先順位に従う。
(1) SSoT 再構成（inbox/ promoted/ 配下の永続ファイル、REQ/Decision/Design は docs/ 配下）、(2) identifier 保持（item path、promoted item path）、(3) 最小 scalar、(4) runtime artifact（暫定分類、評価結果、adversarial-review findings、caller 統合共通契約の finding lifecycle）。
優先順位の詳細は `<foundations/durable-state-and-recovery>` Design 参照。

intake-promote workflow の各 STEP は本節が扱う出力（採用済み成果物、分類結果レポート）を STEP の result evidence として扱い、次 STEP の Input Resolution で再取得できる。
STEP reference 8 要素は `<foundations/durable-state-and-recovery>` Design 参照。

### 継続コラボレーションループにおける位置づけ

intake capture（intake-from-github を含む）と intake-promote は継続コラボレーションループ（`<workflows/collaboration-loop>` Design）の Intake 段の実現手段であり、intake-from-github のクローズ済み成果物からの抽出は Observe 段の実現手段の一部でもある。
受容した観測結果は inbox に未評価 Observation として蓄積され、採用後に backlog-review を経て RU へ合流する。

### 詳細 reference

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| ファイル | 内容 |
|----------|------|
| `references/intake-extraction.md` | GitHub残課題抽出ロジック: 期間解釈、データ取得、構造検出、LLM全文解析、intake item生成 |
| `references/intake-promotion.md` | intake-promote詳細手順: Inbox確認、Review観点、分類提示、ユーザー確認、採用item整形、保存と振り分け、Git永続化、adversarial-review候補判断と内部手続き（intake-promote） |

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
- **inbox 空**: STEP-1 で終了（HITL を発生させない「対象なし」報告として正常完了）
- **review unresolved 残存時**: 該当 item は自律確定せず STEP-3 の既存 HITL 経由で扱い、保存、inbox 削除等の不可逆処理へ進まない
詳細は [step-dependencies.md](references/step-dependencies.md) を参照。

### adversarial-review 候補判断と内部手続き（intake-promote）

intake-promote の review 候補判断と内部手続きの実行詳細は references/intake-promotion.md に保持する。
正典は `agentdev-intake-pipeline` Design「adversarial-review 候補判断と内部挿入」節（caller 統合要件の intake 挿入条項）であり、本節は重複定義しない（caller 統合共通契約の一つの意味の一つの原本への集約条項）。

| 項目 | 要件 | 概要 |
|---|---|---|
| 挿入位置 | caller 統合要件・intake 挿入条項 | STEP-1（暫定分類）完了後、STEP-3（ユーザー確認）開始前 |
| 発動条件判定 / review 呼出 Step 分離 | caller 統合要件・Step 分離条項 | 発動条件判定 Step と review 呼出 Step を独立手順として分離 |
| default-on と skip 条件 | caller 統合要件・default-on 条項 | 原則発動。skip 条件（重複確実等）該当時は省略して従来フローを継続。ユーザー明示指示は通常の指示としてその場で実行する（専用の検出・フラグ・保存・伝播を持たない） |
| 条件非該当時の従来フロー維持 | caller 統合要件・skip 時従来フロー継続条項 | 条件非該当時は従来フローを維持 |

挿入境界、発動条件、戻り先は intake-promote command Design「adversarial-review 挿入境界（intake-promote）」節が正であり、共通契約（任意性、副作用禁止、accepted finding 反映責務、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（caller 統合共通契約の正規所有条項）が正とする。

## 自律確定とHITL境界・再開プロトコルの分割先

自律確定とHITL境界、再開プロトコル（永続状態による再開）、current STEP 再構成規則は references/resume-and-hitl-protocol.md を参照する。

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する。他 Skill の内部構造（protocol 名、Step 名、Section 名、見出し名、references 内部パス）へ直接依存しない。

- intake pipeline の公開知識（会話経由の intake capture 入口と、inbox 確認、Review 観点、分類提示形式、採用 item 整形、保存と振り分け、Git 永続化の判定基準）は Capability Skill ではなく本スキルの公開知識節が所有する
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
- **`agentdev-workflow-lifecycle`**: work_type 判定基準、フェーズ定義
- **backlog-review workflow（backlog-auto 内部工程、`agentdev-workflow-backlog-auto`）**: 採用済み成果物から RU への変換
- **intake-promote command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
