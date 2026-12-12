# 判定確定と永続化の STEP 詳細（STEP-5〜STEP-7）

本 reference は `agentdev-workflow-learning-promote` SKILL.md の制御平面（STEP 一覧）STEP-5〜STEP-7 の実行詳細である。
SKILL.md は control plane として STEP 遷移を管理し、本 reference は各 STEP の実行詳細を提供する。
自律確定可否の判定基準（確定権限 3 分類と人間判断への引き上げ条件）は本スキルの公開知識節（learning pipeline 共通知識）の「自律確定と HITL 境界（確定権限 3 分類と引き上げ条件）」節に従う。採用済み成果物スキーマ、prune 方針は [references/disposition-and-artifacts.md](disposition-and-artifacts.md) を参照する。

## 目次

- [STEP-5: 判定確定（自律確定・HITL）](#step-5-判定確定自律確定hitl)
- [STEP-6: 永続化（成果物生成・deferred 移動・prune・commit/push）](#step-6-永続化成果物生成deferred-移動prune-commitpush)
- [STEP-7: 完了報告](#step-7-完了報告)

## STEP-5: 判定確定（自律確定・HITL）

### Purpose

各問題クラスについて自律確定可否を判定し、取得可能な根拠で処置を確定できる項目をユーザー承認なしで確定する。人間判断への引き上げ条件に該当する項目のみを提示し、確認、修正の機会を経て明示的な承認を得て確定する（判断の確定）。

### Input Resolution

- STEP-2〜STEP-4 の評価・判定結果（中断時は evaluation-report.md と inbox/ 実ファイルから再構築する）
- 自律確定可否の判定基準（確定権限 3 分類の判定表、人間判断への引き上げ条件の完全な一覧）は本スキルの公開知識節（learning pipeline 共通知識）の「自律確定と HITL 境界（確定権限 3 分類と引き上げ条件）」節に従う
- 提示形式、承認フローは本スキルの公開知識節（learning pipeline 共通知識）の契約に従う

### Preconditions

- STEP-3 完了、STEP-4 skip または反映済みであること
- unresolved な本質的争点またはユーザー判断事項が残っていないこと（残る場合は本 STEP の判定確定へ進まない）

### Procedure

1. **自律確定判定**: 各問題クラスごとに、評価結果（問題クラス分類、多軸評価、廃棄判定、昇華可能性、既存対策照合）から処置を確定権限 3 分類（正規契約からの導出・委譲された裁量・人間に留保された判断）に従って判定する。モデルの自己申告による確信度や固定パーセンテージのみで可否を判定しない
2. **自律確定の実行**: 正規契約からの導出または委譲された裁量の範囲で確定できる項目はユーザー承認なしで確定する（promote/defer/reject/duplicate）。自律確定の共通規律（ユーザー承認の擬制ではない、保留・未処理の対象を自動削除しない安全境界の維持）の単一原本は `agentdev-workflow-lifecycle` の「promote 系操作の自律確定と HITL 境界」小節であり、本節では繰り返さない
3. **部分自律確定**: 自律確定可能項目とユーザー判断必要項目が混在する場合、未決項目に依存しない自律確定可能項目を先行確定する。自律確定可能項目を HITL 待ちにしない
4. **HITL 提示（ユーザー判断必要項目のみ）**: 人間判断への引き上げ条件に該当する項目のみを対象に、廃棄判定結果、多軸評価の評価根拠を表形式で提示する（クラスタ/ テーマ/ 評価根拠/ 廃棄判定/ 既存対策/ 理由）。統計サマリ（昇華対象、保留、却下、重複の件数）を併記し、アーカイブ移動の承認もあわせて求める
5. **ユーザーの確認、修正**: ユーザーが各問題クラスの判定を確認、修正する。判定の変更指示があれば廃棄判定、既存対策確認を再実行する。承認しない場合は「昇華をキャンセルしました」と報告して終了する
6. **証跡記録**: 自律確定項目の判定結果、主要根拠、HITL 不要と判断した理由を evaluation-report.md に記録する（既存成果物を優先利用し、新規永続成果物を必須としない）
7. **全項目自律確定時**: ユーザー判断必要項目が残らない場合、HITL を発生させず STEP-6 へ進む
8. **破壊的変更の明示承認**: 破壊的変更（inbox/ 配下の一括削除、大量エントリ一括削除等）は本 STEP の確定とは別に明示承認を維持する

### Result

- 判定確定（promote/defer/reject/duplicate）。自律確定分はユーザー承認なし、ユーザー判断必要分はユーザー承認済み。STEP-6 は追加確認なしで自動実行する（prune も判定確定と同時に承認済みとみなす）

### Evidence

- 自律確定項目: evaluation-report.md の自律確定記録（判定結果、主要根拠、HITL 不要理由）
- HITL 対象項目: 判定提示とユーザー承認の対話記録（確定した判定結果）

### Completion Verification

- 全問題クラスの判定が確定済みであること（自律確定またはユーザー承認のいずれか）
- 自律確定分の証跡（判定結果、主要根拠、HITL 不要理由）が evaluation-report.md から確認できること

### Resume-Idempotency

- 承認状態の扱い（承認証跡として扱う成果物と証跡なし時の未承認解釈）は SKILL.md の「再開プロトコル（永続状態による再開）」節「current STEP 再構成規則」が正である。証跡がない場合は未承認と解釈して本 STEP をやり直す。自律確定分は evaluation-report.md の自律確定記録と永続化成果物の双方から再構成できる。承認前の再実行に副作用はない

## STEP-6: 永続化（成果物生成・deferred 移動・prune・commit/push）

### Purpose

判定確定に基づいて採用済み成果物を生成し、deferred 移動（原子的操作）、prune、git 永続化を実行する。

### Input Resolution

- STEP-5 で確定した判定（durable state: inbox/ / deferred/ / promoted/ 実ファイル）
- 採用済み成果物スキーマ、prune 方針は [references/disposition-and-artifacts.md](disposition-and-artifacts.md) に従う。deferred 移動の原子的操作契約は本ファイルの「deferred 移動（原子的操作）」節に従う
- ドメイン状態永続化プロシージャは `agentdev-git-worktree` に従う

### Preconditions

- 判定確定済み（STEP-5 完了。自律確定またはユーザー承認）
- 破壊的変更に該当する場合は明示承認済みであること

### Procedure

1. `git pull --ff-only` を実行する。失敗時は共通 template（`.opencode/commands/agentdev/templates/common/git-error-messages.md`）の該当形式で表示して停止する（自動解消しない）
2. 採用済み成果物を `.agentdev/backlog/learning/promoted/{disposal-category}-{name}.md` に生成する（staging 領域のみ。`.opencode/` 直接書込、`case-run` への直接受け渡し禁止）
3. deferred 移動（原子的操作）を実行する（本ファイルの「deferred 移動（原子的操作）」節）
4. prune を実行する。
   対象は staged（採用済み成果物生成済み）/ rejected / duplicate のエントリのみ。
   deferred / 未処理のエントリは残す。
   staged エントリ除去時に採用済み成果物の「元learning item/ 根拠」セクションに証拠を保存する。
   追加確認なしで削除する（STEP-5 の判定確定と同時に承認済みとみなす）
5. `git diff --name-only` で `.agentdev/backlog/learning/` 配下の変更を確認する。変更なし時は commit/push せず STEP-7 で「変更なし」と報告する
6. 変更あり時、`git add` は `.agentdev/backlog/learning/` 配下を対象とする（明示パス指定、並列実行安全ステージングプロシージャ準拠）。
   `git commit -- <paths>`（--only pathspec 形式）でコミットする。
   `.agentdev/` 全体の一括スコープ、スイープ操作（`git add -A`/ `git add .` 等）は禁止
7. commit message は `chore(agentdev): promote learning findings` とする
8. `git push` を実行する。push 失敗時は共通 template の該当形式で表示して停止する（完了扱いにしない）

### Result

- 採用済み成果物（`.agentdev/backlog/learning/promoted/`）
- 移動済み deferred/、prune 適用済み deferred/、処理済み inbox/ エントリファイル削除済み
- commit/push 済み（変更あり時）

### Evidence

- 生成済み成果物パス一覧、deferred 移動の検証結果、prune 結果、commit hash、push 成否

### Completion Verification

- 採用判定分の成果物が promoted/ に存在すること
- inbox/ の処理済みエントリファイルが削除されていること
- prune 対象外（deferred / 未処理）のエントリが deferred/ に残存していること

### Resume-Idempotency

- 生成済みの採用済み成果物は再生成しない。promoted/、deferred/、inbox/ の実ファイル状態から未完了の処理を特定し、残処理のみ実行する
- deferred 移動は原子的操作であり、検証失敗時は inbox/ が変更されていないため再実行可能である
- commit 未実行の変更がある場合は git 永続化（手順 5〜8）から再開する

### deferred 移動（原子的操作）

inbox/ の全エントリファイルを deferred/ へ原子的に移行する。3サブステップ（移動、検証、削除）を原子的に実行し、中断時のデータ喪失を防止する。

前提:

- STEP-5 の採用済み成果物生成が完了していること
- inbox/、deferred/ のエントリが13フィールド schema（[references/capture-guide.md](capture-guide.md) の基準テンプレート）に従うこと

手順:

1. **移動（追記相当）**: inbox/ の全エントリファイルを deferred/ へ移動する。各エントリに `**移動日**: YYYY-MM-DD` フィールドを追加する
2. **検証**: 移動が正しく完了したか、移動エントリ数をカウント照合して検証する
3. **削除（クリア相当）**: Step 2 の検証成功時のみ、inbox/ の処理済みエントリファイルを削除する

機械実行時の実装規律:

機械実行（node/bun スクリプト等による一括処理）では、3サブステップを段階的書込の実装にせず、次の順序で実装する。

1. **メモリ完結**: 移動後の deferred/ エントリ群（移動日フィールド追加済み）と削除対象ファイル一覧をメモリ上で構築する。この時点ではどのファイルにも書き込まない
2. **全検証**: 構築した内容に対し、見出し数、処分判定数、文字化け、BOM/CRLF 等の検証をすべて実行する
3. **一括原子書込**: 検証がすべて成功した後にのみ、移動（書込）と削除を一括で実行する。検証に 1 件でも失敗があれば何も書き込まずに停止する

この規律は 3サブステップの手順構成（移動、検証、削除）を置換するものではなく、機械実行時に段階的書込構成を採用しないための実装規律として併記する。段階的書込を許す構成では、検証で例外が発生したタイミングに関係なく「元の状態」または「完了状態」のどちらにもならない中間状態が残る。一括機械処理で inbox/ の削除済みと deferred/ の未移動が同時に発生した実害がある。

失敗時の扱い:

- Step 2（検証）失敗時 → inbox/ を変更せず、エラー内容を報告する。inbox/ のデータは保持されたままとなる
- Step 3（削除）は Step 2 成功時のみ実行する。Step 2 失敗時に Step 3 を実行してはならない
- 機械実行で検証が失敗した場合も、メモリ完結規律によりファイルへの書き込みは発生しない。中間状態の git 復元を前提とした運用にしない

## STEP-7: 完了報告

### Purpose

評価サマリ、判定結果、後続ルート、git 永続化結果を報告して workflow を終了する。

### Input Resolution

- STEP-5〜STEP-6 の結果（durable state: promoted/、deferred/、inbox/、commit hash）

### Preconditions

- 永続化が完了していること（または変更なしと確認済みであること）

### Procedure

1. 完了報告 template（`.opencode/commands/agentdev/templates/learning-promote/standard.md`）に従って出力する
2. 評価サマリ、判定結果（promote/defer/reject/duplicate 件数、自律確定と HITL 確定の内訳）、後続ルート（backlog-review workflow（backlog-auto stage 3 駆動））、git 永続化結果（変更有無、ファイル一覧、commit hash、push 成否）を含める

### Result

- 完了報告

### Evidence

- 完了報告の出力

### Completion Verification

- 判定結果と git 永続化結果が完了報告に含まれていること

### Resume-Idempotency

- 報告は出力のみのため再実行に副作用がない
