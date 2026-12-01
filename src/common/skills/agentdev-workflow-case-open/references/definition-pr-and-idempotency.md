# STEP-4 / STEP-5: 実変更判定・設計PR作成と冪等再実行（definition-pr-and-idempotency）

> 本 reference は `agentdev-workflow-case-open` SKILL.md の制御平面（STEP 一覧）STEP-4、STEP-5 詳細である。
> SKILL.md は control plane として STEP 遷移を管理し、本 reference は両 STEP の実行詳細を提供する。

## Purpose

canonical Definition との実変更を判定し、実変更がある場合のみ設計PRを作成する。
再実行時は既存 Root Case と既存設計PRを再利用し、不足分だけを処理して重複生成しない。

## Input Resolution

1. SSoT 再構成: Definition Package（STEP-3 生成）、canonical Definition（merge 済み main の docs 永続文書（REQ / Decision / Design）と Issue / Epic 構造の確定状態）
2. identifier 保持: 対象 REQ 番号、Root Case Issue 番号、既存設計PR番号
3. 最小 scalar: 実変更判定結果
4. runtime artifact: canonical Definition との差分

## Preconditions

- STEP-3 の Definition Package 生成と関連付けが完了している
- canonical Definition が取得できること。判定対象を取得できない場合は実変更判定を行わず停止する（停止理由を報告する）

## Procedure

### STEP-4: 実変更判定と設計PR作成

#### extension rules の前置読込（最初の書込みより前）

設計PR作成に伴う最初の docs 編集・PR 本文作成・GitHub 書込みに先立って、project extension（`.agentdev/extensions/skills/agentdev-workflow-case-open.yaml`）の rules を解決する（不在・破損時は `agentdev-project-extensions` の契約に従い標準動作を継続する）。rules が要求する前処理（推敲・lint 等）は各 rule の when 条件に従い、本 STEP 以降の最初の該当書込みの前に適用済みとする。rules の解決を最初の書込みの後段に配置し、投稿後の遡及適用になる配置順序違反を発生させない。投稿後の検査（配布依存境界 checker、integrity 検査等）を前置規律の代替にしない。STEP-2 で rules を解決済みの再実行でも、書込み対象が変わった場合は再解決する。

設計PR作成の機械工程（`prepare_definition_pr` script 呼び出し契約、品質ゲート入力の固定生成と事前検証、traceability check の gate 判定仕様と計測日収束、worktree junction 伝播状態確認、frontmatter updated 再実測対象範囲の特定、PR 作成手順、投影不備判明時の正規訂正経路差し戻し）の詳細は、[prepare-definition-pr-script.md](prepare-definition-pr-script.md)、[quality-gates-and-traceability-gate.md](quality-gates-and-traceability-gate.md)、[definition-pr-adjacent-procedures.md](definition-pr-adjacent-procedures.md) を参照する。

STEP-5 の冪等再実行確認（既存成果物の検出手順、重複生成の排除、不足分のみの処理）および issue_list の絞り込み規律の詳細は [step5-idempotency-and-search-discipline.md](step5-idempotency-and-search-discipline.md) を参照する。

### GitHub I/O 失敗時の gh CLI 切替継続手順（冪等検出）

冪等検出（既存 Root Case、既存設計PRの検出）は `agentdev_gh` の読み取り操作（issue_list、issue_read、pr_read 等）に依存する。`agentdev_gh` の読み取り操作が失敗（Tool 異常、API エラー）し、冪等検出が完了できない場合、検出自体を放棄せず次の手順で継続する。

1. **切替判定**: 読み取り操作の失敗を検知した場合、同一操作を1回再試行する。再試行でも失敗する場合に gh CLI へ切替する（単発の timeout・一時的 API エラーで即切替しない）
2. **切替範囲の限定**: gh CLI による切替は**読み取り専用の検出**（`gh issue list`、`gh issue view`、`gh pr list`、`gh pr view` 等）に限定する。書込み操作（作成、更新、クローズ、merge）を gh CLI で代替しない（GitHub I/O の正規経路は Custom Tool `agentdev_gh` に限定する契約を維持する）
3. **検出基準の不変性**: gh CLI で検出した結果も、`agentdev_gh` で検出した場合と同一の冪等キー基準で解釈する。切替により再利用判定・重複生成判定の基準を変えない
4. **切替の記録**: 切替理由（失敗した操作と失敗内容）、使用した gh CLI コマンド、検出結果を検証記録（実行記録）へ残す
5. **切替後も検出不能な場合**: gh CLI でも検出が完了しない場合は検出不能として報告し停止する。検出不能のまま既存成果物の有無を確認せずに新規生成へ進むことは、重複生成を誘発するため行わない

### 横断依存検査（STEP-5 実行時）

共通契約の正規所有はワークフロー契約 Design「Case 投入時の横断依存検査契約」節である。本節は case-open 側（STEP-5）の実行手順を定める（case-open 実行契約 REQ の横断依存検査行に対応する）。

- **検出源の限定**: draft の `artifact_actions` が宣言する変更対象成果物パスと、未クローズ Case 群の宣言（Issue 本文の execution contract 系セクションが宣言する変更対象成果物）に限定する。合意済み宣言以外の読み取り、一般的な変更影響探索・依存関係探索を行わず、対象範囲を再決定しない
- **スキャン範囲**: 未クローズ Case 群の全体とする。時間窓による狭域化はしない
- **機械的比較の実行**: 検出源を検査入力 JSON に組み、本スキル配下の共有エンジンを実行する:
  `bun .agents/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts --input <input.json> --root <repo-root>`
  （投影先パスから実行する。worktree で投影が利用できない場合は worktree 構造的制約の fallback 手順に従う。入力 JSON の構成は `scripts/README.md` 参照）
- **検出条件**: 2 以上の Case 間で変更対象成果物の同一パスが重複する場合、警告として投入者に提示する
- **警告時の挙動**: エラーではなく警告とし、投入者（HITL）へ (1) 先行整備 Case の切り出し提案、(2) 既存 Case への登録責務の割り当て、(3) このまま並行投入、の選択肢を提示する。整備 Case を自動作成せず、マージ順序を自動決定しない。case-auto 配下では警告検出時の判断を decision_context による親判断解決へ委譲する
- **警告のみでの阻止禁止**: 警告のみで Root Case の確立を自動阻止しない。警告の提示記録を完了報告へ含める
- **検出源取得不能時**: 未クローズ Case 群の取得に失敗した場合は比較を省略せず、検出不能として報告する（検査入力の `source_failures` に失敗を記録し、報告の `detection_unavailable` に出力する）
- **Epic 経路の委譲境界**: draft の構成ヒント（`case_open_hints`）が Epic 構成を示す投入では、同一投入内（Epic 配下 Wave 内）の重複検出は Wave 重複前置検出（case-ready Design「v3 epic-wave-model Design からの吸収」節の前置検出契約）へ委譲し二重検査としない。Epic をまたぐ Case 間の重複は本検査が検出対象とする
- **冪等再実行時の再提示**: 再実行時も本検査を再実行し、警告を再提示する（エンジンは同一入力から同一の報告を返す）

## Result

- 実変更判定結果（実変更あり / なし）
- 設計PR作成結果（実変更時のみ。Case 単位 1 件）
- head branch push 結果（実変更時のみ。push 済み HEAD hash と remote branch 名、refspec 確認済み）
- 並行 case-open 実行時の PR 作成前隔離検査結果（自 Case 差分のみの確認、スタック検出時は差分再構成救済の実施）
- 冪等確認結果（既存成果物の再利用、重複生成なし、不足分のみ処理）
- 横断依存検査結果（警告の提示記録、または検出不能報告。警告のみで Root Case の確立は阻止しない）
- 投影不備判明時の差し戻し結果（判明時のみ。非公式補完を行わないことの確認、不備内容の記録、正規の訂正経路への差し戻し）

## Evidence

- 実変更判定根拠（canonical Definition との差分）、作成した PR 番号、既存成果物の検出結果
- REQ 行変更または Decision 変更を伴う場合の `generate_indexes.ts` 実行結果、再生成された派生物一覧、および派生物が同一 PR に含まれることの確認結果
- REQ 追加を伴う Definition 変更時の docs/README.md 手動管理区間件数照合の実行証跡（AUTOGEN ブロック件数と手動管理区間の機械検索突合結果、不一致検出時の検出内容と明示パス指定補正 commit の記録）
- head branch push の実行証跡（push 出力による refspec 確認結果、push 済み HEAD hash と remote branch 名。実変更時のみ）
- 並行 case-open 実行時の PR 作成前隔離検査実行証跡（merge-base / diff --stat の結果、救済実施時は差分再構成の記録）
- 横断依存検査の実行証跡（検査入力、エンジンの報告 JSON、投入者への選択肢提示とその応答）
- 投影不備判明時の差し戻し証跡（判明した不備の内容、非公式補完を行わない確認、差し戻し先と理由。判明時のみ）

## Completion Verification

- 実変更がない Case について設計PRが存在しないこと
- 実変更がある Case について設計PRが 1 件であること
- 実変更がある Case について、pr_create の前段で head branch push が実行され、push 先 refspec の確認が記録されていること
- REQ 行変更を伴う Case について、PR 作成前の missing-design 0 件ゲート確認が行われていること
- REQ 追加を伴う Definition Package 生成時、docs/README.md 手動管理区間の件数照合が手順上必須として実行され、派生物補正の証跡が残っていること（REQ 追加のない Case では適用なし）
- 並行 case-open 実行時に、PR 作成前隔離検査（自 Case 差分のみ・明示パスステージ・1-writer 侵害検知時の早期断念）が実行されていること
- 再実行時に Root Case と設計PRの件数が増加しないこと
- 再利用判定が instruction 単位・Issue 節単位の完了度照合に基づいていること（ファイル単位の近似照合で部分完了を完了扱いにしていないこと）
- 横断依存検査が実行され、警告検出時は提示記録が、検出源取得不能時は検出不能報告が残っていること
- Definition 確定後に投影不備が判明した場合、消費済み入力での非公式補完が行われておらず、不備内容の記録と正規の訂正経路（req-define 再合意を経る case-revise 等）への差し戻しが完了していること（未判明時は適用なし）

## Resume-Idempotency

- 実変更判定は読取と判定のみで副作用を持たない。PR 作成は既存 PR がある場合は skip する。再実行時は冪等キーで同一の再利用判定に到達する

## resume point

- 実変更判定結果、PR 作成状態、既存成果物の検出結果

## 関連 STEP

- 前: STEP-2 / STEP-3（root-case-and-definition-package）
- 次: STEP-6（capture-and-completion）
