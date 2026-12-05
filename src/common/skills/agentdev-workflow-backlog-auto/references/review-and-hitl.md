# STEP 詳細: review（adversarial-review）/ HITL（backlog-review）

> 本 reference は `agentdev-workflow-backlog-auto` SKILL.md「backlog-review 工程」節の制御平面（STEP 一覧）STEP-4〜STEP-5 詳細である。
> SKILL.md は control plane として STEP 遷移を管理し、本 reference は各 STEP の実行詳細を提供する。

## 目次

- STEP-4: review（adversarial-review）
- STEP-5: HITL（ユーザー承認、RU 生成承認を兼ねる）

## STEP-4: review（adversarial-review）

### Purpose

RU 構成案の意味的決定を adversarial-review で検証し、accepted finding を RU 構成案へ反映する。
発動条件判定と review 呼出を分離して実施する。

### Input Resolution

- STEP-3 で確定した RU 構成案（runtime artifact。中断時は promoted/ 実ファイルから再構築する）
- 候補判断基準、内部手続きは `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の判断基準に従う
- 共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` である

### Preconditions

- STEP-3 完了（RU 構成案確定済み）
- 挿入境界、発動条件、順序、矛盾取扱いの正規所有者は backlog-review command Design「adversarial-review 挿入境界（backlog-review）」節である

### Procedure

1. **発動条件判定**: RU 構成案（統合・分割判定、depends_on 依存解決）に意味的決定が存在する場合に発動する（default-on）。
ユーザー明示指定は通常発動の必須条件ではない。
skip 条件（RU 構成要素が1件のみで統合・分割判定不要、depends_on 解決不要、矛盾検出対象が存在しない）該当時は省略して従来フロー（STEP-5 以降）を継続する。
skip 判断のためだけの新規 HITL、承認点は追加しない。
ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行する（専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない）
2. **review 呼出**: 発動と判定された場合のみ `agentdev-adversarial-review` を起動する。
審議対象は RU 構成案（統合・分割判定結果、depends_on 解決結果、暫定分類付与結果）。
呼出契約、返却契約、副作用境界は `agentdev-adversarial-review` と delegation-contracts Design（`semantic_review`、書き込み禁止型）を正とする
3. **accepted finding 反映**: accepted finding の RU 構成案への反映は本 workflow（呼出元）の責務である。
反映後に RU 構成案の意味内容が変更された場合、必要な既存検証（depends_on 再解決、矛盾検出再実行）を行い、意味内容変更から新たな本質的争点が生じ得る場合のみ再 review を発動できる。
同一 finding を新証拠・新前提・異なる failure condition・未評価範囲なしに再起票しない
4. **矛盾の扱い**: review 審議で採用済み成果物間の矛盾が指摘された場合、当該矛盾は STEP-6（既存矛盾検出）へ引き渡す。adversarial-review 自身は矛盾を自動解決せず、矛盾の判定、partial success 扱い、ユーザー追加判断への委ねは STEP-6 の既存矛盾検出ロジックが正である
5. **unresolved 時の取扱い**: unresolved な本質的争点またはユーザー判断事項が残る場合、RU 生成（STEP-7）、採用済み成果物削除、Git 永続化（STEP-8）等の後続不可逆処理へ進まない
6. **呼出失敗時**: silent skip を禁止し、従来フロー（STEP-5 以降）を維持する

### Result

- review 結果反映済み RU 構成案（skip 時、呼出失敗時は STEP-3 の構成案をそのまま継承）

### Evidence

- 発動条件判定結果（発動/ skip と根拠）、review 呼出記録、accepted finding と反映結果（発動時）

### Completion Verification

- 発動条件判定が記録されていること（発動・skip いずれも）
- 発動時は accepted finding の反映結果が RU 構成案へ反映済みであること

### Resume-Idempotency

- review は書き込み禁止型（`semantic_review`）のため再呼出に副作用がない。promoted/ 実ファイルから RU 構成案を再構築し、発動条件判定からやり直す

## STEP-5: HITL（ユーザー承認、RU 生成承認を兼ねる）

### Purpose

RU 構成案をユーザーに提示し、明示的な承認を得る。
ユーザー承認は RU 作成承認を兼ねる。

### Input Resolution

- STEP-3 / STEP-4 の RU 構成案（中断時は promoted/ 実ファイルから再構築する）
- 承認フローは `agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識」の判断基準に従う

### Preconditions

- RU 構成案確定、STEP-4 skip または review 完了であること

### Procedure

1. RU 構成案（統合・分割判定、depends_on 解決結果、暫定分類）と RU 以外の処置案（docs/knowledge/ 知識文書保存、知識の削除、保留）をユーザーに提示する
2. ユーザーの修正指示を受け付け、必要に応じて STEP-3 をやり直す
3. 明示的な承認を得て承認を確定する
4. 後続の STEP-6 で矛盾が検出されない場合、本 STEP の統合、分割判定承認を RU 生成承認（STEP-7）としても扱う。単一承認で処理し、追加の HITL は不要
5. 破壊的変更（矛盾解消、要件仕様スコープ変更、大量成果物削除等）は明示承認を維持する
  6. RU 以外の処置（docs/knowledge/ 知識文書保存、知識の削除、保留を含む）もユーザーの明示承認を経る。docs/knowledge/ 知識文書保存は操作種別（新規、更新、置換、削除）ごとの変更内容（整形後の知識文書、対象ファイル、変更内容）を利用者へ提示し、承認を得る。未承認の処置は実行せず、当該成果物は promoted に残置する。承認なしの docs/knowledge/ 書き込みは行わない（docs/knowledge/ 知識文書契約の利用者承認要件）

### Result

- 承認確定（RU 生成承認を兼ねる）

### Evidence

- RU 構成案の提示とユーザー承認の対話記録

### Completion Verification

- RU 構成案がユーザー承認済みであること

### Resume-Idempotency

- 承認状態は単独では durable state に記録されない。RU 実ファイル（STEP-7 の成果物）を承認証跡として扱い、証跡がない場合は未承認と解釈して本 STEP をやり直す。承認前の再実行に副作用はない
