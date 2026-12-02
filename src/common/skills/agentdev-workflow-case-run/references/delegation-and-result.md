# 共通委譲・result 処理（delegation-and-result）


> 本 reference は `agentdev-workflow-case-run` SKILL.md の共通 STEP 詳細である。
> STEP-S4（実行担当サブエージェント委譲）と STEP-S5（result 処理・配布依存境界 最終 gate）を所有する。
> single workflow（単一 Issue 実行）から参照される。

## 目次

- 分離先 reference
  - [delegation-launch.md](delegation-launch.md): STEP-S4: 実行担当サブエージェント委譲（前半）
  - [delegation-procedure-details.md](delegation-procedure-details.md): STEP-S4 委譲手続詳細（後半）
  - [result-processing.md](result-processing.md): STEP-S5: result 処理・配布依存境界 最終 gate（前半）
  - [distribution-boundary-final-gate.md](distribution-boundary-final-gate.md): STEP-S5（後半）

## STEP-S4: 実行担当サブエージェント委譲（adapter 委譲内 adversarial-review 含む）

詳細は [delegation-launch.md](delegation-launch.md)・[delegation-procedure-details.md](delegation-procedure-details.md) を参照。

## STEP-S5: result 処理・配布依存境界 最終 gate

詳細は [result-processing.md](result-processing.md)・[distribution-boundary-final-gate.md](distribution-boundary-final-gate.md) を参照。

## 関連 STEP

- 前: STEP-S3（single.md）
- 次: STEP-S6（single.md）

## 関連 Capability Skill

- `agentdev-case-run-execution-adapter`: adapter protocol、result 契約、adapter 委譲内 adversarial-review、異常終了時事後処理
- `agentdev-workflow-orchestration`: 障害伝播、capture 境界
- `agentdev-quality-gates`: QG-4 bun test フル suite 正規形（機械受理基準）
- integrity checker skill（repo 固有）: check_distribution_boundary.ts（--profile source / --profile link）、generate_indexes.ts（AUTOGEN 索引再生成）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（単一 Issue のみ処理、委譲1件の実装実行委譲、result 4状態契約。Epic・Wave の実行制御は case-auto orchestration stage 3 が単一所有）
- ガードレール（完了条件チェックボックスの評価・更新は case-close QG-4 の責務、`POL-completion-checkbox-single-writer`）
- 不変条件（blocked/failed の SSoT は Issue コメント、completed の SSoT は PR 本文。verify-only closure では検証証跡は SSoT コメントへ記録し carrier commit を作成しない）
- 不変条件（外部実行ハーネス中間成果物の非扱い、PR URL 受領）
- 不変条件（Design確定候補は PR 本文の別セクションに記録）
