---
title: `learning-pipeline` Design
status: accepted
created: 2026-06-21
updated: "2026-12-03"
---
<!-- ADF-COVERS(implementation): REQ-003-024, REQ-038-001, REQ-038-002, REQ-038-005 -->
<!-- ADF-COVERS(implementation): REQ-127-002 -->
<!-- ADF-COVERS(implementation): REQ-127-003 -->
<!-- ADF-COVERS(implementation): REQ-127-004 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(design): REQ-038-007, REQ-125-020, REQ-125-021 -->
<!-- ADF-COVERS(design): REQ-038-006（deferred 読込の委譲表現化の構造判断） -->
<!-- ADF-COVERS(design): REQ-125-022 -->

# `learning-pipeline` Design

## 目的

Learning pipeline（capture → promote）の共通知識。
スキーマ、分類基準、意味評価、prune 方針を定義する。

## 適用対象

- learning-promote の実行時参照
- pipeline の拡張、変更時の基準確認

## 提供する判断、操作

- inbox entry スキーマ（13フィールド。見出しは `## YYYY-MM-DD: タイトル` 形式）。スキーマの詳細実体は `references/promote-analysis.md` の「inbox entry schema（13フィールド）と正規化ルール」節が所有する
- 問題クラス分類基準
- 意味評価の方針（固定軸・点数採点を設けず、評価根拠を意味記述する。観測数を評価の成立条件・優先度入力にせず、単一の観測も評価対象とする）
- Anti-Bloat Gate（確率的・単発事象のルール化の棄却、Code over Prompt の対策優先順位、最小記述・既存置換。プロンプトを変更する昇格には構造的欠陥または複数回再現の証拠を必須とする。REQ-088-003）。取り込み・昇格の段階ではプロンプトへの注意書きのみを対策とする候補の棄却として適用し、実現先の選択は req-define が行う
- Delta-Only の昇格フィルタ（世の中の標準仕様、公式ガイド、モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を、採用済み成果物の生成対象から棄却し、ADF 固有の契約と境界の差分のみを採用対象とする）。該当するクラスタは処分区分の rejected として処理し、棄却理由に Delta-Only への該当を記録する。注意書きの追加だけを対策とする提案の棄却と同じ入口フィルタとして適用する
- evaluation-report スキーマ
- prune 方針（昇華時必須）
- 処分区分（7処分区分 + duplicate）
- artifact lifecycle（inbox → deferred → promoted）。`deferred/` は deferred カテゴリ（7廃棄判定カテゴリの1つ）のエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の living pool である
- 構造改善先分類（学びの反映先評価。REQ-038-005）

## 構造改善先分類

learning pipeline は学びを保存するだけでなく、learning 固有の評価責務として、学習価値、問題クラス、多軸評価、change_nature、再発条件、知識としての保存適否（docs/knowledge/ 候補判定）、重複・陳腐化、保留要否を判定する（REQ-038-005）。
既存 command / 既存 skill / 新規 skill / 新規 command を処分区分の先頭に置く分類、knowledge → skill、procedures → command、constraints → command/skill 等の固定的な反映先マッピングは持たない。処分区分は実現物種別を先頭前提にせず、learning 固有の評価結果（保存適否、重複・陳腐化、保留等）と、req-define へ引き渡す問題・根拠・望ましい状態・制約・既存事実の整備状況を中心に構成する。

learning-promote は反映先を直接変更しない。
learning-promote → backlog-review → RU → req-define の承認・要件化経路を維持し、採用済み成果物は req-define が再調査なしに変更方針を確定できる自足性で保持する。
具体的な実現先（既存 REQ / Decision / Design、Skill、Command、script、checker、hook、Custom Tool、通常の Issue 等のどの実現面を変更するか）の選択は req-define の変更影響分析が確定する責務であり、learning-promote が先取りしない。
プロジェクト知識候補は知識としての保存適否の判定結果を保持し、backlog-review の利用者承認後に docs/knowledge/ へ直接保存される（REQ-056）。
## 参照する references

- なし（SKILL.md 本文に集約）

## 現在の動作

- capture と promote の責務分界を明確化（capture は learning-promote workflow の capture 層）
- promote が本スキルを参照してスキーマ、基準を取得
- 既存対策優先（新規 X 化より既存 X へ反映）

## 対象外

- capture 層の詳細（`learning-capture` Design 参照）
- req-define（参照のみ）
- 一般的なコマンド作成

## 検証観点

- 分類の整合性
- 意味評価の妥当性
- スキーマ遵守
- prune ポリシーの適用（昇華時必須）

## See Also

- [learning-capture.md](./learning-capture.md)
- [backlog-integration.md](../../../skills/agentdev-workflow-backlog-auto/references/backlog-integration.md)
- [commands/learning-promote.md](../../learning-promote.md)
- REQ-038（学習パイプライン（learning））

## adversarial-review 候補判断と内部挿入

本節は learning-promote における review 候補判断基準と内部手続きを正典として所有する（ACT-SPEC-013、REQ-015-007）。
learning-promote の発動条件、挿入位置、戻り先、Step 6 戻しループは learning-promote command Design「adversarial-review 挿入境界（learning-promote）」節が正規所有し、本節は再定義しない。
共通 caller integration 契約（任意性、副作用禁止、accepted finding 反映、再 review 条件と停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review` が正規所有する。
本節は learning-promote が参照する本 skill 内部の候補判断、呼出タイミング、evaluation-report 反映、Step 6 戻しループの実装詳細を所有する。

### 候補判断基準

review 候補は learning-promote command Design「発動条件判定 Step」が定める条件を満たす場合に確定する。
本 skill は候補確定に必要な入力（正規化結果、問題クラス分類、多軸評価、廃棄判定、既存対策照合結果）を evaluation-report.md へ集約し、候補判断が evaluation-report.md のみを参照して完結するよう保証する。
候補判断基準は次のとおり。

- ユーザーが review を明示要求していること（REQ-015-002）。明示要求がない場合は候補を確定しない
- evaluation-report.md が Step 6 で生成・更新済みであり、Step 7（廃棄判定）と Step 8（既存対策確認）の結果が反映されていること
- review 対象が未確定の判定要素を含まないこと。inbox → deferred 移動、prune、promoted 成果物生成等の不可逆処理が実行されていないこと

### 内部手続き

#### 候補確定位置

候補は Step 8（既存対策確認）完了直後、Step 9（ユーザーへの判定結果提示）前に確定する。
候補確定位置は learning-promote command Design「発動条件判定 Step」と同一位置である。
候補確定後、review 呼出 Step へ進む。

#### 呼出タイミング

呼出タイミングは候補確定直後であり、Phase 5 へ進む前である。
review 対象は evaluation-report.md のみとし、handoff.md、promoted/、deferred/ への反映前とする。
この順序により、accepted finding の反映結果が evaluation-report.md へ集約され、後続の不可逆処理（Phase 6 deferred 移動、prune、commit/push）へ混入しない。

呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止する（REQ-014-010）。
learning-promote は利用不能を報告し、従来フロー（Phase 5 ユーザーへの判定結果提示以降）と既存 HITL（Phase 5 ユーザー承認）を維持する。

#### evaluation-report 反映

accepted finding は learning-promote が責任を持って判定対象（正規化結果、問題クラス分類、多軸評価、廃棄判定、既存対策照合結果）へ反映する（REQ-014-006）。
adversarial-review 自身は反映を行わない。
反映結果は evaluation-report.md へ集約し、Phase 5 の提示内容、Phase 6 の deferred 移動、Phase 6 の prune、promoted 成果物が反映後の evaluation-report.md と整合するよう維持する。

#### Step 6 戻しループ

accepted finding を反映し、review 対象の意味内容が変更された場合は Step 6 へ戻し、関連 Step を再実行する（REQ-015-007）。
ループの実行手続きは次のとおり。

1. accepted finding を判定対象へ反映する（REQ-014-006）
2. Step 6（evaluation-report 生成、更新）へ戻り、反映結果を evaluation-report.md へ集約する
3. Step 7（廃棄判定、7カテゴリ + duplicate）を再実行する
4. Step 8（既存対策確認）を再実行する
5. 発動条件判定 Step を再実行し、review 呼出 Step を再実行する（REQ-014-007）。再 review の発動は反映により review 対象の意味内容が変更され、新たな本質的争点が生じ得る場合にのみ許容する
6. 再 review 停止条件（REQ-014-008）を満たした時点でループを離脱し、Phase 5 へ進む

ループ中に unresolved な本質的争点またはユーザー判断事項が残る場合、Phase 5（判定結果提示・ユーザー承認）、Phase 6（deferred 移動、prune、commit/push）等の不可逆処理へ進まない（REQ-014-009）。
unresolved は既存の HITL（Phase 5 ユーザー承認）または blocker 扱いへ振り向ける。
adversarial-review 自体を恒久的な統制ゲートとしない。

### 正規所有者と参照関係

| 意味 | 正規所有者 |
|---|---|
| learning-promote の発動条件、挿入位置、戻り先、Step 6 戻しループ（command 視点） | learning-promote command Design（ACT-SPEC-009） |
| 候補判断基準、内部手続き（候補確定位置、呼出タイミング、evaluation-report 反映、Step 6 戻しループの実装詳細） | 本 Design（learning-pipeline Design、ACT-SPEC-013） |
| 共通 caller integration 契約 | 共通配布 Skill `agentdev-adversarial-review` |

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: learning evaluation（多軸評価の意味記述）
- **決定的処理委譲先**: なし
- **知識提供**: evaluation-report スキーマ・prune 方針
