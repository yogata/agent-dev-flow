# STEP-4: review（adversarial-review）

learning-promote の STEP 詳細（analysis-and-review.md）から分割した STEP-4 review（adversarial-review）の Purpose、Input Resolution、Preconditions、Procedure、Result、Evidence、Completion Verification、Resume-Idempotency である。

## STEP-4: review（adversarial-review）

### Purpose

evaluation-report.md を adversarial-review で検証し、accepted finding を判定対象へ反映する。
発動条件判定と review 呼出を分離して実施する。

### Input Resolution

- STEP-2 / STEP-3 の結果が反映された evaluation-report.md（durable state）
- learning-promote の候補判断、呼出タイミング、evaluation-report 戻しループの実行詳細は references/promote-judgment-logic.md と本スキルの公開知識節（learning pipeline 共通知識）の契約に従う
- 共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` である

### Preconditions

- evaluation-report.md が STEP-2 で生成・更新済みであり、STEP-3（廃棄判定）と既存対策確認の結果が反映されていること
- 挿入境界、発動条件の正は learning-promote command Design の adversarial-review 挿入境界節である

### Procedure

1. **発動条件判定**: 次のいずれも満たす場合に発動する（default-on）。
evaluation-report.md 反映済み、skip 条件非該当。
skip 条件は inbox.md エントリが1件のみで既存対策との重複が確実（新規性なし、廃棄判定確定）、または inbox.md 空。
skip 判断のためだけの新規 HITL、承認点は追加しない
2. **ユーザー明示指示時**: ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行する（専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない）。ただし evaluation-report.md 反映済みは引き続き必須とする
3. **review 呼出**: 発動と判定された場合のみ `agentdev-adversarial-review` を起動する。
review 対象は evaluation-report.md のみとする（正規化結果、問題クラス分類、多軸評価の評価根拠、廃棄判定、既存対策照合結果）。
inbox → deferred 移動、prune、commit/push 等の不可逆処理は未実行であることを確認する
4. **accepted finding 反映**: 本 workflow が責任を持って判定対象へ反映する。adversarial-review 自身は反映を行わない
5. **evaluation-report 戻しループ**: review 反映時（review 対象の意味内容が変更された場合）は STEP-2 へ戻り、STEP-2（evaluation-report 生成・更新）→ STEP-3（廃棄判定）→ STEP-4 発動条件判定 → 再 review 発動条件（新たな本質的争点が生じ得る場合）を満たす場合のみ再 review、の順で再実行する。
停止条件（4点）を満たした時点でループを離脱し STEP-5 へ進む。
新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票を禁止する
6. **unresolved 扱い**: unresolved な本質的争点またはユーザー判断事項が残る場合、STEP-5（判定確定）、STEP-6（deferred 移動、prune、commit/push）等の不可逆処理へ進まない。unresolved は既存の HITL（STEP-5 のユーザー承認）または blocker 扱いへ振り向ける
7. **呼出失敗時**: silent skip を禁止し、利用不能を報告した上で従来フロー（STEP-5 以降）と既存 HITL を維持する

### Result

- review 結果反映済み evaluation-report.md（skip 時、呼出失敗時は従来フローを継承）

### Evidence

- 発動条件判定結果（発動/ skip と根拠）、review 呼出記録、accepted finding と反映結果（発動時）

### Completion Verification

- 発動条件判定が記録されていること（発動・skip いずれも）
- 発動時は accepted finding の反映結果が evaluation-report.md へ反映済みであること
- ループ離脱時に unresolved が残っていないこと（残る場合は不可逆処理へ進んでいないこと）

### Resume-Idempotency

- review は書き込み禁止型（`semantic_review`）のため再呼出に副作用がない。evaluation-report.md 実ファイルから反映状態を再構築できる
