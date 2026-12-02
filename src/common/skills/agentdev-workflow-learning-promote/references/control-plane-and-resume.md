# learning-promote の制御平面（STEP 一覧）と再開プロトコル

learning-promote workflow スキルの制御平面（STEP 一覧）と再開プロトコル（永続状態による再開）、current STEP 再構成規則である。親文書は SKILL.md である。

## 制御平面（STEP 一覧）

learning-promote workflow は次の7 STEP で構成する。
各 STEP は再開ポイント（resume point）を持ち（STEP resume point と会話記憶非依存、`docs/designs/<foundations/durable-state-and-recovery>.md`）、会話コンテキストに依存せず、永続状態（inbox/ / deferred/ / evaluation-report.md / promoted/ の実ファイル状態、分類確定状態）から再開点を再構成する。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | 入力読込・正規化 | inbox/ にエントリ存在 | 正規化済みエントリ群（deferred/ 読込含む） | [references/analysis-and-review.md](references/analysis-and-review.md) |
| STEP-2 | 評価（分類・意味評価・evaluation-report） | 正規化済みエントリ確定 | 問題クラス分類、多軸評価の評価根拠、evaluation-report.md 生成・更新 | [references/analysis-and-review.md](references/analysis-and-review.md) |
| STEP-3 | 判定（廃棄判定・既存対策確認） | evaluation-report.md 反映済み | 処分区分判定（7カテゴリ + duplicate）、既存対策照合結果、昇華可能性評価 | [references/analysis-and-review.md](references/analysis-and-review.md) |
| STEP-4 | review（adversarial-review） | evaluation-report.md に STEP-2/STEP-3 結果反映済み | review 結果反映（evaluation-report 戻しループ含む。skip 時は従来フロー継承） | [references/analysis-and-review.md](references/analysis-and-review.md) |
| STEP-5 | 判定確定（自律確定・HITL） | STEP-3 完了、STEP-4 skip または反映済み | 判定確定（自律確定分はユーザー承認なし、ユーザー判断必要分はユーザー承認済み。promote/defer/reject/duplicate） | [references/hitl-and-persistence.md](references/hitl-and-persistence.md) |
| STEP-6 | 永続化（成果物生成・deferred 移動・prune・commit/push） | 判定確定（自律確定またはユーザー承認） | 採用済み成果物、deferred 移動済み、prune 済み、処理済み inbox ファイル削除済み、commit/push | [references/hitl-and-persistence.md](references/hitl-and-persistence.md) |
| STEP-7 | 完了報告 | 永続化完了 | 評価サマリ、判定結果、後続ルート、git 永続化結果を含む完了報告 | [references/hitl-and-persistence.md](references/hitl-and-persistence.md) |

## 再開プロトコル（永続状態による再開）

会話コンテキストを権威情報源とせず、永続状態から current STEP を再構成する（STEP resume point と会話記憶非依存）。
優先順位は `<foundations/durable-state-and-recovery>` Design に従う。

1. SSoT 再構成: `.agentdev/backlog/learning/` 配下の inbox/、deferred/、evaluation-report.md、promoted/ の実ファイル状態
2. identifier 保持: エントリ区切り（`---`）、問題クラス、採用済み成果物パス
3. 最小 scalar: promote/defer/reject/duplicate の件数、評価結果サマリ
4. runtime artifact: 正規化結果、adversarial-review findings（caller 統合共通契約の finding 反映・再 review 条件）

### current STEP 再構成規則

| 永続状態の観察結果 | 再開 STEP | 承認状態の解釈 |
|---|---|---|
| inbox/ にエントリ残存、evaluation-report.md なしまたは未反映 | STEP-1 / STEP-2 | 未承認（分析を再構築し HITL をやり直す） |
| evaluation-report.md 生成済み、inbox/ エントリ残存（deferred 未移動）、promoted なし | STEP-3 / STEP-4 / STEP-5 | 未承認（evaluation-report は判定資料であり承認証跡ではない） |
| promoted に採用済み成果物生成済み、または inbox 処理済みファイル削除・deferred/ 移動済み | STEP-6（残処理から） | 承認済み（永続化成果物が承認証跡。再承認を求めない） |
| inbox 処理済みファイル削除済み、promoted なし（全 defer/reject/duplicate） | STEP-6（prune / commit から） | 承認済み |
| 全永続化と commit/push 完了 | STEP-7（完了報告のみ） | 承認済み |

HITL（STEP-5）の承認状態は単独では永続状態に記録されない。
採用済み成果物（promoted/）、inbox 処理済みファイルの削除、deferred/ への移動のいずれかを承認証跡として扱い、証跡がない場合は未承認と解釈して STEP-5 をやり直す。
ただし自律確定分の証跡はユーザー承認ではなく evaluation-report.md の自律確定記録（判定結果、主要根拠、HITL 不要理由）であり、当該記録と永続化成果物の双方から再構成できる。
不可逆処理（deferred 移動、prune、採用済み成果物生成）は判定確定（自律確定またはユーザー承認）後にのみ実行する。
