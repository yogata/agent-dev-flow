---
title: `backlog-integration` Design
status: accepted
created: 2026-06-21
updated: 2026-11-18
---
<!-- ADF-COVERS(implementation): REQ-004-016, REQ-004-017, REQ-039-001, REQ-039-002, REQ-039-003 -->
<!-- ADF-COVERS(implementation): REQ-127-002 -->
<!-- ADF-COVERS(implementation): REQ-127-003 -->
<!-- ADF-COVERS(implementation): REQ-127-004 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(design): REQ-039-007 -->

# `backlog-integration` Design

## 目的

backlog-review における採用済み成果物の統合、分割判定、矛盾検出、RU 生成、depends_on 依存解決の知識ベース。

## 適用対象

- 採用済み成果物（`.agentdev/backlog/intake/promoted/`、`.agentdev/backlog/learning/promoted/`、`.agentdev/backlog/inspect/promoted/`）の統合、分割判定
- 矛盾検出
- RU 生成ルール
- depends_on 依存解決

## 提供する判断、操作

- N:1 統合判定 / 1:N 分割判定
- 矛盾検出（矛盾する artifact を RU 化せずユーザーに確認、矛盾しない artifact は通常通り RU 化、partial success）
- RU 生成（frontmatter、構成、採番。採番はディレクトリ現状の最大番号+1に加えて git 履歴上の使用番号〔消費済み・削除済み RU を含む〕を検査し、衝突する番号を採番せず次の未使用番号を採番する。履歴検査の実施を進捗記録に残し、検査が実行できない環境では採番を確定せず理由を報告する）
- depends_on 依存解決基準（RU-ID のみ許容、採用済み成果物パス指定不可）

## 参照する references

- `references/integration-knowledge.md`

## 現在の動作

- `promoted/` 配下の artifact を読み込み、分析、統合、矛盾検出を経て RU を生成
- 採用済み成果物の単純コピー（パススルー）は禁止（REQ-008）
- 矛盾検出時の自動解決は行わない（ユーザー確認）
- depends_on に RU-ID のみ許容

## 対象外

- intake 抽出、promote（`agentdev-workflow-intake-promote` 担当）
- REQ 構造診断（`agentdev-workflow-inspect-docs` 担当）
- work_type 判定（`agentdev-workflow-lifecycle` 担当）

## 検証観点

- 統合/分割ロジックの正確性（N:1 / 1:N）
- 矛盾検出の網羅性
- RU スキーマの適合性（frontmatter、構成、採番。採番の検証にはディレクトリ現状と git 履歴の使用番号検査を含める）
- depends_on に RU-ID のみが指定されているか

## See Also

- [intake-pipeline.md](../../../commands/intake-promote/references/intake-pipeline.md)
- [learning-pipeline.md](../../../commands/learning-promote/references/learning-pipeline.md)
- [commands/backlog-auto/references/review-stage.md](../../../commands/backlog-auto/references/review-stage.md)
- [../workflows/collaboration-loop.md](../../../workflows/collaboration-loop.md)（継続コラボレーションループ: RU 生成・合流のループ統合、v3 backlog-artifact-lifecycle Design からの吸収記録）
- REQ-008（RU lifecycle）
- REQ-039（バックログ統合）

## adversarial-review 候補判断と内部挿入

本節は backlog-review における adversarial-review の候補判断基準と内部手続き（候補確定位置、呼出タイミング、矛盾検出への引き渡し）を正典として所有する（REQ-014-011、REQ-015）。
共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` であり（REQ-014-003）、本節は domain skill 固有の判断基準、内部手続きのみを所有する。
挿入境界（発動条件、Step 構造、順序）の正規所有者は review-stage Design であり、本節は再定義せず参照する。

### 候補判断基準

backlog-review の review 対象は構成完了時点の RU 構成案（統合・分割判定結果、depends_on 解決結果、暫定分類付与結果）である。
adversarial-review 候補は次のいずれかを満たす RU 構成案を対象とする。

- 複数採用済み成果物を統合する RU（N:1 統合）で、統合理由の妥当性が self-evident でないもの
- 1成果物を複数 RU へ分割する（1:N 分割）で、分割境界の妥当性が self-evident でないもの
- depends_on 依存を含み、依存順序、循環性、並べ替え可能性に判断余地があるもの
- 暫定分類（tentative_classification）が複数候補から迷い得るもの

候補判断基準は review 対象の意味的型を整理するための補助情報であり、自動発動の根拠ではない。
各呼出元は default-on（REQ-015-002）と skip 条件（REQ-015-003）で発動を判定し、候補該当の有無を発動条件に含めない。

### 内部手続き

#### 候補確定位置

review 対象の RU 構成案は backlog-review command Step 4（統合・分割判定 + depends_on 依存解決）の完了時点で確定する。
候補確定前の暫定分類、未解決依存、未確定統合判定は review 対象としない。

#### 呼出タイミング

adversarial-review の呼出は、Step 4 完了後、Step 5（矛盾検出）開始前に挿入する（REQ-015-008 構成→review→承認の順）。
ユーザー承認（STEP-5 承認 / STEP-6 矛盾検出時追加判断）の前に review を実行し、review 結果を踏まえて承認段階へ進む。
呼出タイミングの正規所有者は review-stage Design であり、本節は参照レベルに留める。

#### 矛盾検出への引き渡し

adversarial-review 審議で採用済み成果物間の矛盾が指摘された場合、当該矛盾は本 Design「提供する判断、操作」節の矛盾検出ロジック、reference `integration-knowledge.md`「矛盾検出 + ユーザー承認」節（既存矛盾検出）へ引き渡す。
adversarial-review 自身は矛盾を自動解決せず（REQ-015-008）、矛盾の判定、部分成功（partial success）扱い、ユーザー追加判断への委ね（REQ-003-009）は既存矛盾検出ロジックが正である。

### 副作用境界と委譲契約

adversarial-review は delegation-contracts Design の `semantic_review`（書き込み禁止型）として適用する。
許可操作は `read_files`、`inspect_content`、`return_summary`、`return_evidence`、`return_artifact_body_when_requested` に限定し、`file_write`、`issue_pr_update`、`commit`、`push`、`user_confirmation` を forbidden とする（REQ-014-004）。
審議結果は中間成果として呼出元へ返却し、新規正規 artifact を生成しない（REQ-014-005）。

呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し（REQ-014-010）、利用不能を報告した上で従来フローと既存 QG/HITL を維持する。

### 正規所有者マトリックス参照

本節と共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014-011）、delegation-contracts Design references/adversarial-review-delegation.md「adversarial-review との委譲契約接続」節、review-stage Design「adversarial-review 挿入境界（backlog-review）」節との間で意味の重複、矛盾を生じない。
挿入境界、発動条件、順序は review-stage Design を正とし、本節は domain skill 固有の候補判断基準、内部手続き（候補確定位置、呼出タイミング、矛盾検出への引き渡し）のみを所有する。


## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: semantic classification（統合・分割判定）
- **決定的処理委譲先**: dependency graph（depends_on 依存解決）は委譲先未整備の債務
- **知識提供**: 分析メタデータ・RU 生成基準
