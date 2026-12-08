---
name: agentdev-workflow-case-close
description: "case-close workflow 本体。PR merge、QG-4、docs 検証、Design 確定、Wave クローズを制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-close workflow スキル

case-auto の内部段階として単一 Issue または Epic Issue と PR 番号（省略時は検出）を受け取る。最終受入判定、main への squash merge、Issue 終了と作業領域の回収を所有する。マージや Issue 終了だけを要求充足の証拠としない。ファイル編集は対象 worktree に限定し、外部副作用は確認済みの権限と安全条件の範囲で行う。

## 制御平面（STEP 一覧）

| STEP | 実行と出口条件 | 詳細 |
|---|---|---|
| STEP-1 | Issue・PR を解決し、単一 Issue と Epic Wave を分岐 | [Issue 解決と QG-4](references/issue-resolution-and-qg4.md) |
| STEP-2 | 正規完了条件を再読込し、独立検証サブエージェントによる証拠照合結果を受領して観点8の評価範囲でチェックボックスを評価・更新。未達・証拠不足は停止 | [Issue 解決と QG-4](references/issue-resolution-and-qg4.md) |
| STEP-3 | QG-4 合格後に targeted docs、拡張整合、配布依存境界 最終 gate、最終試験を実施。Design は全件を棚卸しし整合する draft のみ昇格 | [references/docs-and-design-promotion.md](references/docs-and-design-promotion.md) |
| STEP-4 | gate 合格後、HEAD を記録して main へ squash merge。Level 1 rebase 失敗は case-auto の Level 2/3 へ | [マージとコンフリクト](references/pr-merge-and-conflict.md) |
| STEP-5 | マージ後の CI を確認し、検査済み完了記録と本文結果を反映して Issue を閉じる | [クリーンアップと Capture](references/cleanup-and-capture.md) |
| STEP-6 | 安全に worktree・ローカルブランチを削除し、同期・Capture・永続化・一時ファイル回収後に報告 | [クリーンアップと Capture](references/cleanup-and-capture.md) |
| STEP-E1〜E6 | Epic 実行構成表から現在 Wave を処理（配布依存境界 最終 gate を含む）。最終 Wave なら終了、それ以外は残 Wave を通知 | [references/epic-wave-close.md](references/epic-wave-close.md) |

- **PR なし**: 直接 push 済みの適格な `docs_chore` は既存 commit、verify-only closure は case-run の SSoT コメントで QG-4 を評価する。後者でコメント・検証結果が欠ける場合は完了しない。PR 依存処理を適用しない条件は STEP-2 の参照を読む。
- **配布依存境界**: STEP-3-1 と STEP-E4-1 の双方で `check_distribution_boundary.ts` の同一 detector をマージ前に実行する。違反はマージ停止、Wave では当該子 Issue を `blocked` とする。
- **試験義務**: リポジトリ全体が義務なら full integrity suite を機械受理される形で実行する。選択範囲では対象・結果・除外根拠と変更との対応を記録し、範囲内を省略しない。未実行、機械受理失敗、根拠なしの除外、0件の成功扱いは完了を阻止する。
- **終了判定**: 契約状態記録の未コミット・未追跡残存、検証用一時資材の回収・引継ぎ、終了判定記録の扱いは [終了前の機械検査と後片付け](references/close-acceptance-evidence.md) を適用する。通常は当該実行の `.agentdev/tmp/`、Wave はさらに当該 Wave の一時成果物の残存がないことを終了条件にする。
- **QG-4 独立再検査と実作業委譲**: トレーサビリティ check の完了阻止条件、検査不能時の扱い、読取り・検証の実作業委譲、判断主体の保持の詳細は [qg4-and-closing-steps.md](references/qg4-and-closing-steps.md) を参照。

### 再開と書込み境界

Issue 本文と正規記録、PR・HEAD、Design status、worktree、Capture ファイルから未完了 STEP を復元する。マージ済み PR を再マージせず、確定済み判定を再実行しない。停止報告には Root Case 指定の case-close 再開入口を残し、active を維持する。Local の残件は `## 残課題` に記録し、closed から遷移しない。
通知や clean のみで終了とせず、PR の取り込みコミット、Issue 状態、受入の対象版、記録反映、資源回収を個別に読み戻す。正常終了・skip・追跡解決・closed・reopen の全経路でこの照合を維持する。closed や resolved のみを受入証拠にせず、reopen は現行の正規条件へ照合する。成果確定後の retained・reclamation-failed を reclaimed と報告せず、未反映の後処理だけから再開する。

機械工程は `scripts/src/close_mechanical_steps.ts` の pre-merge / post-merge を利用する。観点評価、警告・失敗・Design 確定の意味判断はモデルが行う。Issue 更新と PR マージ・Issue 終了は `agentdev_gh` を用いる。Local の `pr_merge` は取り込み結果の記録であり取り込みは case-close が行う。`--delete-branch` は使用せず、ローカル削除は別 STEP、リモート削除は GitHub に委譲する。

## 不可逆な安全境界

- HITL 承認境界: QG-4 合格後のみ squash merge、Issue close、Capture 回収を自動実行する。QG-4 不合格・検査不能時はマージせず停止し、ユーザー判断を求める
- mergeable UNKNOWN ポーリングの停止条件: 上限超過時はマージへ進まず、機械工程 Script は warn と終了コード 2 で報告する
- ファイル編集は対象 worktree に限定する（メインリポジトリ・他 worktree への変更禁止）

## 統合・クローズ工程の実作業委譲と判断主体保持

完了条件チェックボックスの評価と更新、進行判断、永続化、Issue/PR 状態遷移、commit、push、merge、ユーザー確認は case-close が保持する。
詳細は [qg4-and-closing-steps.md](references/qg4-and-closing-steps.md) を参照。

## トレーサビリティ能力の利用（QG-4 独立再検査）

必須検査が検査不能の場合は合格として扱わず、検査不能の旨を報告して完了判定とマージへ進まない。
詳細は [qg4-and-closing-steps.md](references/qg4-and-closing-steps.md) を参照。

## 重要変更の通知と結果説明（完了報告接続）

QG-4 と完了記録には、case-run の Issue 記録と PR 本文に照らして重要変更の実際の成立状況を反映する。実際に変更した重要事項、事前の見込みと実績の違い、残る影響、未完了事項を含める。事前通知したが実施されなかった変更を実施済みと判定・記録せず、一部成功・一部失敗・未確認・中断を実際の成立状況に応じて区別して記録する。証拠照合を通知で代替しない。通知を合格条件に追加せず、承認権限・安全境界・完了阻止条件を弱めない。

## 記録とクローズ

- 完了条件チェックボックスは case-close のみが更新する。QG-4 後の完了記録は判定根拠を含め、結果セクションに成果物・最終判定・残件の扱いを記録する。`agentdev-workflow-case-run/scripts/record-comments.ts` で検査後、`comment_create` / `issue_update` を行う。
- **委譲結果サマリとゲート確認の詳細参照先**: 委譲実行（case-run）の結果は、`agentdev-workflow-case-run` スキルの「実行担当委譲契約（外部実行アダプター）」節が所有する構造化サマリの様式で受け取りうる。完了判定（QG-4）はサマリ本文を根拠とせず、詳細参照先（PR 本文の検証差分・Issue コメント SSoT・検証記録）の原文・証拠を参照して行う。
- 各検証を対応記録コメントへ記録する。形式は検証差分セクション規約に従い、case-run の PR 本文を比較元として、新規、修正済み、既出、撤回、無効を区別する。
- Epic 本文は case-close の単一書込みとし、closing 書込みと取りまとめを同一の per-Epic 排他制御・局所直列化の下で最新取得・マージ・更新する。Wave の Design 判定は直列集約し、既存の取りまとめ記録を消さない。
- Capture は PR 本文のみを入力に intake / learning を分離し、各経路の規則で永続化する。コミットは Issue の意図しない自動終了を起こさない参照形式を使う。
- 定型状態確認集約（case-open スキル配下の読取専用の単一実装。実行時パス `.agents/skills/agentdev-workflow-case-open/scripts/src/collect_status_summary.ts`）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認の機械的集約。本スキルは複製実装を持たない（重複実装禁止）

## 局所読取と checkpoint 引き継ぎ

大型の設計・決定文書と一時証跡は見出し・行番号で検索し、範囲指定で必要な箇所だけを参照する。長大な工程の境界では `.agentdev/tmp/<case>/checkpoint.md` に引き継ぎ情報を 2〜3 KB 以内で保存する。Issue・PR・Git 状態などの正規状態を権威とし、checkpoint を第二の原本にしない。完了済み作業を重複させず未完了部分から再開する。手順の詳細は [references/local-read-and-checkpoint.md](references/local-read-and-checkpoint.md) を参照する。
