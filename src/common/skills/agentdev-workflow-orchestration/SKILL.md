---
name: agentdev-workflow-orchestration
description: case-run の状態機械、サブエージェント protocol、self-healing loop、CI 対応 loop、1 Issue オーケストレーションの知識ベース。USE FOR: case-run の再開ポイント判定、自律修正ループ判定、CI 対応、subagent起動、障害伝播。DO NOT USE FOR: 単一 Issue の基本的な Step 実行手順、子 Issue 選択や Wave 構成生成。
---

# case-run オーケストレーションナレッジベース

case-run コマンドの状態機械、サブエージェントプロトコル、自律修正ループ、CI 対応ループ、エラー回復の判定基盤を提供する。

## 状態機械

case-run は常に単一 Issue を処理する（委譲は単一 Issue あたり1件。Epic・Wave を処理対象とする実行契約は廃止され、Wave 実行制御は case-auto の orchestration stage 3 が単一所有する）。Epic 全体（複数 Wave）の一括実行、Wave 境界（PR マージ）は扱わない（Wave 構成生成は case-open、Wave 境界クローズは case-close の責務）。
Epic 全体の進行は case-auto が orchestration stage 3 の共有 active Issue task 枠で子 Issue へインライン case-run を反復制御する形で担い、Wave 内の子Issue 選択、実行並列制御は case-auto stage 3 が、Wave 境界クローズ、Epic Issue 本文実行構成表の子状態更新は case-close(#epic) が担う（単一書き手: runtime-execution-model Design「直列化単位表」）。

### case-run internal lifecycle フェーズ構成

case-run は orchestration stage（case-auto が管理する command 間進行、Case 実行オーケストレーション要件 / case-auto 所有）と区別し、単一 Issue の case-run internal lifecycle（Case 実行オーケストレーション要件 / case-run 所有）として次のフェーズを管理する。
本節のフェーズは case-run internal lifecycle に属し、orchestration stage とは混同しない（delegation-contracts Designcase-execution-terms.md「case 実行責務の 4 用語と委譲」参照）。

| フェーズ | Steps | 再開条件 |
|----------|-------|----------|
| 準備フェーズ | 1-4 | worktree+ブランチが存在しない |
| 実装フェーズ | 5-6 | work planが未完了 または チェックボックス未完了 |
| 提出フェーズ | 7-11 | PRが未作成 |

## STEP model（workflow STEP 契約・STEP resume point と会話記憶非依存）

本スキルは Workflow Skill として case-run workflow の STEP transition を所有する（制御平面）。
STEP 識別子は workflow 内安定識別子であり、STEP reference 8 要素（Purpose / Input Resolution / Preconditions / Procedure / Result / Evidence / Completion Verification / Resume-Idempotency）は `<foundations/durable-state-and-recovery>` Design に従う。
STEP 識別子と永続状態から current STEP を復元する契約は `<foundations/durable-state-and-recovery>` Design に従う。

### STEP 識別子（case-run workflow）

case-run internal lifecycle フェーズ構成の各フェーズが STEP resume point に対応する。
STEP 識別子は command 固定番号（STEP-1, STEP-2 等）とは区別する。

| STEP 識別子 | 対応フェーズ | 再開条件（precondition） |
|---|---|---|
| `prepare` | 準備フェーズ（Steps 1-4） | worktree+ブランチが存在しない |
| `execute` | 実装フェーズ（Steps 5-6） | work plan未完了 または チェックボックス未完了 |
| `submit` | 提出フェーズ（Steps 7-11） | PR未作成 |

### 永続状態（case-run workflow）

compaction や中断再開後に current STEP と必要入力を復元するための永続状態。
優先順位は `<foundations/durable-state-and-recovery>` Design に従う。

1. **SSoT 再構成**: Issue 本文、要件doc、REQ/Decision/Design から再取得・再検証
2. **identifier 保持**: Issue 番号、PR 番号、worktree ブランチ名、STEP 識別子
3. **最小 scalar**: なし（case-run は scalar 状態を保持しない）
4. **runtime artifact**: 要件doc draft、検出事項（一時成果物のライフサイクル契約に従う）

### Input Resolution（case-run workflow）

各 STEP の開始時に入力を解決する。
自然言語の前STEP result のみに依存せず、永続状態の優先順位に従って入力を再構成する。
compaction 後も STEP 識別子と永続状態から current STEP を決定し、必要入力を復元できる。

AgentDevFlow 配布契約は「STEP 識別子と永続状態から current STEP を復元できる契約」のみを所有する。
ToDo 使用、compaction 検出、current STEP 選択の実処理は harness 固有（AGENTS.md、harness reference）であり、本スキルでは規定しない。

### 並列child task 復元（case-auto orchestration stage 3）

case-run は常に単一 Issue を処理するため、case-run workflow 内に並列 child task は存在しない。Epic・Wave 実行時の child identity（子Issue 番号）と status（`completed-pr` / `blocked` / `failed` / `delegation-unavailable`）の Harness からの復元、完了済み child 状態の durable domain state との再構成、fan-in 判定は case-auto の orchestration stage 3 が所有する。
並列実行を伴う他 workflow（case-auto、backlog-auto 等）の child identity / status 復元と fan-in 判定は各 workflow が support する。

### 準備フェーズの既知の制約（Windows + ジャンクション環境）

- メインリポジトリで `self-sync.ps1`/ `install.ps1` が作成する `.opencode/` 配下のジャンクションリンクは、git worktree（`.worktrees/{N}`）へ伝播しない。worktree 作成後に個別に再作成が必要になる場合がある。
- worktree 内でジャンクション依存の整合性検査（`source-projection-sync` 等）を実行すると、projection 側が存在せず失敗することがある。提出フェーズのローカル検証に整合性検査を含める場合は、projection 未伝播による検査失敗の可能性を踏まえて実行する。
- ジャンクション再作成は既存手順に準拠し、本スキルで新規手順は定義しない。詳細、復旧手順は `references/self-healing-and-errors.md` の該当セクションを参照。
- この制約は Windows + ジャンクション環境固有。`resolvePathWithFallback`によるランタイムパス→ソースパスの部分フォールバックはあるが、source/projection 双方向比較を要する検査までは補完しない。

### driver サブエージェント引き継ぎプロンプト制約

Windows + ジャンクション環境の worktree では `.agents/skills/agentdev-*`、`.opencode/commands/agentdev/` が空になる（ジャンクション未伝播）。
実行担当サブエージェントへ引き継ぐプロンプトには、以下を**必須項目**として明記する。

- 構造化文脈（10意味）を構造化して含めること。意味の一覧と直列化形式は `agentdev-case-run-execution-adapter` スキルの委譲プロンプト雛形「構造化文脈の直列化（委譲時）」を参照
- worktree 内 `.opencode/` は空（ジャンクション未伝播）であること
- source（`src/` 配下）と projection（`.opencode/`）の編集は手動両辺編集を行うこと
- 同期スクリプト（`self-sync.ps1` 等）には依存しないこと
- 起動プロンプトテンプレートは `references/subagent-protocol.md` の「driver 起動プロンプトテンプレート（Windows + ジャンクション環境）」を参照

## 重要変更の通知と結果説明（委譲 protocol 接続）

委譲起動（委譲 prompt 構築）では、委譲先に重要変更の識別と報告を指示する項目を含める。委譲先は、実装・検証中に既存の正規成果物や既存前提への重要変更、外部仕様・互換性・データ・セキュリティへの重要な影響、進行中の別作業への重大な影響、当初想定からの重大な変更を、判明した時点で親側へ報告する（委譲契約の正は `agentdev-case-run-execution-adapter`「実行担当の報告契約」節）。

親側（委譲元 workflow）は、委譲先からの重要変更の報告を途中報告経路で受領し、記録契機の反映で利用者へ提示する。並列・委譲実行下でも、委譲先で判明した重要変更の通知を親側の実行・結果報告によって失われず、正規反映の前に利用者へ表示する経路を維持する。委譲先ごとに実質的に同じ内容の通知を繰り返さず、親側は同一の意味を持つ変更単位で通知を集約する。

## 参照先

詳細は以下の reference files を参照:

| トピック | 参照先 |
|----------|--------|
| キャプチャ境界定義 | `references/capture-boundaries.md`（Intake/Learning 境界、分割ルール、コマンド責務境界） |
| 自律修正ループ、CI 対応ループ、エラー | `references/self-healing-and-errors.md`（自律修正ループ、CI対応、エラー回復マップ） |
| case-auto 中断回復・stage 復帰 | `references/case-auto-recovery.md`（中断回復プロトコル）、`references/stage-return-and-parallel-recovery.md`（stage モデルへの復帰・並列委譲の bg task 破棄回復） |
| サブエージェント編集安全手順 | `references/subagent-protocol.md`（oldString最小化、Read検証、大規模ファイル分割、AST-grep推奨、driver 起動プロンプトテンプレート（Windows + ジャンクション環境）） |

case-run 内部 lifecycle 段階の実装本体は `agentdev-workflow-case-run` Workflow Skill（`.agents/skills/agentdev-workflow-case-run/SKILL.md`）。
command 本文内で case-run を参照する場合はこちらを使用。

## See Also

- **agentdev-workflow-lifecycle**: work_type 判定基準、フェーズ定義
- **agentdev-epic-tracker**: Epic 実行構成表の子状態更新プロトコル
