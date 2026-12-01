---
name: agentdev-workflow-backlog-review
description: "backlog-review workflow 本体。採用済み成果物の分析・分類、統合/分割と依存解決、知識文書や backlog の処置、review・承認、矛盾検出、RU 生成・削除、永続化を独立 resume point として制御する。USE FOR: backlog-review の工程制御。DO NOT USE FOR: 単独起動（backlog-auto stage 3 経由で利用）。"
---

# backlog-review workflow スキル

backlog-review workflow の実装本体である（backlog-auto stage 3 が Workflow Skill 連携で駆動する内部 workflow）。
`.agentdev/backlog/intake/promoted/*.md`、`.agentdev/backlog/learning/promoted/*.md`、`.agentdev/backlog/inspect/promoted/*.md` の採用済み成果物を読み込み、分析、統合してユーザーに判定を提示し、承認後に直接 RU（Requirement Unit）を生成する制御構造を所有する。
backlog-review が docs/knowledge/ への知識文書保存へ処置すると判定した採用済み成果物（source type は問わない）は、利用者承認後に docs/knowledge/ へ直接保存され、RU 化を経ない。docs/knowledge/ への書き込みは git 永続化対象の副作用である。REQ / Decision / Design 反映、ガードレール移管、Project Extension 接続、通常の Issue による修正等の具体的実現先へのルーティングは learning 由来を含めて行わず、システム変更を必要とするものは RU として req-define へ渡す（バックログ統合要件の正規昇華経路規定）。
ユーザー承認は RU 作成承認を兼ねる。

backlog-review の呼出元は backlog-auto workflow（stage 3）であり、入出力契約・ガードレール・RU フォーマット委譲契約は本スキルと backlog-review Design が所有する（Command / Workflow Skill / Capability Skill 責務3層分化の Decision、バックログ統合要件の成果処理行）。

## 入力

- backlog-auto stage 3（workflow 連携）から渡される採用済み成果物（`.agentdev/backlog/intake/promoted/*.md`、`.agentdev/backlog/learning/promoted/*.md`、`.agentdev/backlog/inspect/promoted/*.md`）
- 引数指定時は指定されたファイルパスのみを対象とする。引数なしの場合は全ディレクトリの採用済み成果物を対象とする

## 出力

- `.agentdev/backlog/req-units/RU-*.md`（Requirement Unit）
- `docs/knowledge/` 配下の知識文書（利用者承認後に直接保存。書き込みは git 永続化対象の副作用）
- 成功した採用済み成果物の削除
- RU 生成結果、知識文書保存結果、backlog 自体の処置結果（知識の削除、保留）、git 永続化結果を含む完了報告（全成功 / partial success / 対象なしのテンプレート別）

## 副作用

- `.agentdev/backlog/req-units/` 配下への RU ファイル作成
- 承認済みの docs/knowledge/ 知識文書の新規、更新、置換、削除（利用者承認後のみ。承認なしの書き込みは行わない）
- RU 生成が成功した採用済み成果物、docs/knowledge/ への知識文書保存に成功した採用済み成果物の削除（`.agentdev/{intake,learning,inspect}/promoted/` 配下）
- `.agentdev/` 配下の変更と `docs/knowledge/` 配下の知識文書の commit / push（docs/knowledge/ は git 管理対象（ドメイン状態の永続化対象）であり、知識文書の書き込みは git 永続化対象の副作用である）
- 当該 Workflow Skill は worktree root 配下以外を編集しない（backlog-review command の worktree 隔離に従う）

## 制御平面（STEP 一覧）

backlog-review workflow は次の8 STEP で構成する。
各 STEP は再開ポイント（resume point）を持ち（STEP resume point と会話記憶非依存の Decision、`docs/designs/<foundations/durable-state-and-recovery>.md`）、会話コンテキストに依存せず、永続状態（promoted/ 残存成果物、RU-*.md 実ファイルと frontmatter、req-units/ 配下状態）から再開点を再構成する。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | 実行前同期・成果物検出 | backlog-review 起動 | 対象成果物一覧（0件時は正常終了） | [references/analysis-composition-and-review.md](references/analysis-composition-and-review.md) |
| STEP-2 | 分析・暫定分類付与 | 対象成果物 1件以上 | 分析結果、RU frontmatter の `tentative_classification` 付与、docs/knowledge/ 知識文書保存・知識の削除・保留の処置候補 | [references/analysis-composition-and-review.md](references/analysis-composition-and-review.md) |
| STEP-3 | 統合・分割判定・depends_on 依存解決 | 分析完了 | RU 構成案（統合・分割判定、depends_on 解決結果）、RU 以外の処置案（docs/knowledge/ 知識文書保存、知識の削除、保留） | [references/analysis-composition-and-review.md](references/analysis-composition-and-review.md) |
| STEP-4 | review（adversarial-review） | RU 構成案確定 | review 結果反映（矛盾は STEP-6 へ引継ぎ。skip 時は従来フロー継承） | [references/review-and-hitl.md](references/review-and-hitl.md) |
| STEP-5 | HITL（ユーザー承認、RU 生成承認を兼ねる） | RU 構成案確定、review skip または完了 | 承認確定（矛盾なし時は単一承認で RU 生成承認と同時に扱う） | [references/review-and-hitl.md](references/review-and-hitl.md) |
| STEP-6 | 矛盾検出・追加判断 | 承認確定 | 矛盾検出結果（なし / あり+追加判断、partial success 扱い） | [references/contradiction-ru-and-persistence.md](references/contradiction-ru-and-persistence.md) |
| STEP-7 | RU 生成・知識文書保存・成功成果物削除 | 承認確定、矛盾処理完了 | `.agentdev/backlog/req-units/RU-*.md`、承認済み docs/knowledge/ 知識文書の保存、RU 化・保存成功成果物の削除 | [references/contradiction-ru-and-persistence.md](references/contradiction-ru-and-persistence.md) |
| STEP-8 | Git 永続化・完了報告 | RU 生成・削除完了 | commit/push、完了報告（テンプレート別） | [references/git-persistence-and-report.md](references/git-persistence-and-report.md) |

### STEP 間の依存と分岐

- **正常経路**: STEP-1 → STEP-2 → STEP-3 → STEP-4（skip 条件該当時は省略）→ STEP-5 → STEP-6 → STEP-7 → STEP-8
- **構成、review、承認の順序**: STEP-3（統合、分割判定、depends_on 依存解決）で RU 構成案を確定し、続く STEP-4（adversarial-review 呼出、default-on）を経て、STEP-5（ユーザー承認）で承認を確定する。順序の正規所有者は backlog-review command Design「adversarial-review 挿入境界（backlog-review）」節である
- **矛盾なしの場合の単一承認**: 後続の STEP-6 で矛盾が検出されない場合、STEP-5 の統合、分割判定承認を RU 生成承認（STEP-7）としても扱う。単一承認で処理し、追加の HITL は不要
- **対象 0 件**: STEP-1 で正常終了（エラー扱いとしない。「対象なし」を報告）
- **review unresolved 残存時**: RU 生成（STEP-7）、採用済み成果物削除、Git 永続化（STEP-8）等の後続不可逆処理へ進まない

## 再開プロトコル（永続状態による再開）

会話コンテキストを権威情報源とせず、永続状態から current STEP を再構成する（STEP resume point と会話記憶非依存の Decision）。
優先順位は `<foundations/durable-state-and-recovery>` Design に従う。
SSoT 再構成、identifier 保持、最小 scalar、runtime artifact の 4 層優先順位と current STEP 再構成規則（再開 STEP と承認状態の解釈）の詳細は [references/resume-protocol.md](references/resume-protocol.md) を参照（遅延読み込み）。
HITL（STEP-5）の承認状態は単独では永続状態に記録されない。RU 実ファイルと docs/knowledge/ の知識文書実ファイル（STEP-7 の成果物）を承認証跡として扱い、証跡がない場合は未承認と解釈して STEP-5 をやり直す。不可逆処理（RU 生成、docs/knowledge/ 知識文書保存、採用済み成果物削除）は承認確定後にのみ実行する。

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する（配布成果物の skill 名レベル参照契約）。

- `agentdev-backlog-integration`: 採用済み成果物の読込、分析、統合・分割判定、depends_on 依存解決、矛盾検出、RU 生成ルール（frontmatter、セクション構成、採番、前工程からの引き継ぎ（upstream handoff）転記）、docs/knowledge/ 知識文書保存・知識の削除・保留の処置判定。backlog-review の review 候補判断と内部手続き
- `agentdev-adversarial-review`: backlog-review の review 呼出（共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review`、caller integration 共通契約）
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ（並列実行安全ステージング、構造化エラー形式）
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open。document-model Design の文書7分類モデルは extension 経由で参照）
- 定型状態確認集約（case-open スキル配下の読取専用の単一実装。実行時パス `.agents/skills/agentdev-workflow-case-open/scripts/src/collect_status_summary.ts`）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認の機械的集約。本スキルは複製実装を持たない（重複実装禁止）

## 候補探索（独立探索手段）

本スキルの既存正規成果物との関係候補の探索は、採用済み成果物に含まれる REQ、Decision、Design、canonical owner 等の明示情報を起点に、README 索引、正規成果物の直接読取、`rg` 等の独立探索手段で行う。
agentdev-traceability の coverage、impact、check を一般文書探索、構造診断、依存関係探索の用途に利用しない。
統合、分割、depends_on 依存解決（STEP-3）の補助 evidence 探索に利用する。

- 探索結果は候補提供であり、統合、分割、depends_on、意味的重複の判断は正規成果物本文と `rg` 等の独立探索での確認後に下す
- promoted artifact 自体を特定の探索機構の正規 node とすることは必須でない

## 共通制約

RU フォーマットと `tentative_classification`、session由来RU、単純コピー禁止、docs/knowledge/ 知識文書保存と backlog 自体の処置（直接保存の手順と操作種別判定）、削除条件、非更新対象、矛盾検出時の扱い、破壊的変更の明示承認、git 永続化（並列実行安全ステージング）、完了報告テンプレートの各制約の詳細は [references/common-constraints.md](references/common-constraints.md) を参照（遅延読み込み）。

## See Also

- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 固有契約の正規所有者
- **`<foundations/durable-state-and-recovery>` Design**: STEP reference 構造、resume point
- **`<foundations/durable-state-and-recovery>` Design**: 永続状態の優先順位、current STEP 再構成
- **Command / Workflow Skill / Capability Skill 責務3層分化と1:N分割原則の Decision**: 責務3層分化の採用記録（docs/decisions/ 配下）
- **STEP resume point と会話記憶非依存の Decision**: STEP resume point 採用の記録（docs/decisions/ 配下）
- **backlog-review command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
