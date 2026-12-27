# STEP-E1〜E6: Epic Wave クローズ（epic-wave-close）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面 STEP-E1〜E6 詳細である。

## 入口と出口

Epic Issue 番号入力時（実行構成表存在時）に現在 Wave の子Issue を一括マージ・クローズし、実行構成表の子状態を更新、最終 Wave 判定を行う。出口は全子Issue マージ・クローズ完了（E4-1 gate 違反子Issue は `blocked` で対象外）、実行構成表の子状態更新（単一書き手 case-close）、最終 Wave 判定。

### E1: Epic Issue 本文読込・実行構成表解析

実行構成表（`agentdev-epic-tracker` の `| Wave | Issue | 前提 | 状態 |`）を解析する。解析・現在 Wave 特定・子状態更新適用の決定的部分は script `scripts/src/close_mechanical_steps.ts`（phase: pre-merge）の epic-table-analysis step が実行し、本文書込みは E5 で agentdev_gh 経由。

### E2: 現在 Wave 特定

永続状態（非終端行を含む最小 Wave）から決定的に導出する（script の deriveCurrentWave）。

### E3: PR 作成済み子Issue 特定

現在 Wave の `running` 状態の子Issue を特定する。`pending`/ `ready`/ `blocked`/ `failed` は対象外（べき等性）。

### E4: 各子Issue のマージ・クローズ・チェックボックス評価・Capture 回収・コンフリクト解消の準並列化

PR マージ前に当該 PR HEAD で配布依存境界の最終 gate（E4-1）を必ず実行し、single-Issue ルート（STEP-3-1）と Epic Wave ルートのどちらかだけ gate を省略しない。

#### E4-1: 各子Issue の配布依存境界 最終 gate（マージ前、single-Issue STEP-3-1 と同一手続き）

当該 PR の変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、checker `check_distribution_boundary.ts` による最終 gate を実行する（含まない PR はスキップ、checker は PR HEAD 検査。実行コマンド・stdout 退避形式・検査エラーの扱いは STEP-3-1 と同一）。gate 違反子Issue は E4-2 の対象外とし、E5 Epic status table で `blocked` として記録する（`completed` へ上書きしない）。検出事項は PR 本文 `## Findings / Capture候補` に `### distribution-boundary` 小見出しで記録する（case-run 記録済みは追記のみ）。

#### E4-2: 各子Issue のマージ並列シーケンス（gate 合格子Issue のみ）

E4-1 を合格した子Issue について準並列で実行する: PR マージ（STEP-4 準拠）、子Issue クローズ、チェックボックス評価・更新（QG-4 観点8）、Capture 回収（intake/learning 分離）、コンフリクト解消（Level 2/3 は case-auto エスカレーション）。PR マージ後は「squash merge 後確認（6 項目）」を単一の確認手順として適用する（[終了前の機械検査と後片付け](close-acceptance-evidence.md)）。

#### E4-3: Design 状態評価の Wave 内集約（直列集約段で一元評価）

現在 Wave の各子Issue の棚卸し列挙（正規所有者は STEP-3-2）を子Issue 単位で実行し Wave 内で集約し、全件評価は直列集約段（E4-2 完了後）で一元実行する（同一 draft Design の統合、二重評価・見送り記録の二重生成防止。冪等除外は STEP-3-2 と同一）。統合後 0 件なら 0 件確認を記録、未評価候補残存時は当該 Wave を完了扱いにしない。

### E5: Epic Issue 本文更新（実行構成表の子状態更新、単一書き手 case-close のみ）

**取りまとめ反映との直列化（per-Epic 単一書き手）**: 取りまとめによる記録契機別の Epic 反映は closing 書き込みと同一の per-Epic 排他制御・局所直列化の下で直列化する（手順と様式の正は `agentdev-epic-tracker`）。E5 の更新は直列化区間内での最新取得（issue_read の body_out_file）→マージ（機械的な置換・追記で編集した本文ファイル）→更新（body_file で渡す issue_update）で該当子の追跡テーブル行のみ変更し、他の子の状態を消去せず終了状態の行は上書きしない。

#### E5-1: 完了条件チェックボックス最終評価・更新

QG-4 観点8 のスコープ切替（中間 Wave vs 最終 Wave）でチェックボックスを最終評価・更新する。副項目（a/b 形式）は副項目単位でスコープ決定し、中間 Wave では範囲外副項目を保留（未達としない）。最終 Wave では受入評価（`evaluateFinalAcceptance`、subjectKind `epic`）の母集団を正規完了条件から独立導出し、実行担当の報告は照合対象。拒否・未確定時はチェックボックス更新・Epic 終了へ進まず修正・再検証へ戻す。

### E6: 最終 Wave 判定

- **E6-1 一時成果物残留確認**: 当該 Wave スコープの一時成果物（draft、RU、検出事項等のドメイン状態）の残留を確認し、残留時は当該 Wave を完了扱いにせず構造化エラーで停止する（自動削除しない）。当該実行の `.agentdev/tmp/` 一時ファイルは回収の対象を削除し、削除できなかったものと対象外のものを完了報告の未処理事項として一覧で含め、一時ファイルの残存と削除失敗を当該 Wave の完了扱いの拒否の理由にしない（一覧のパスは Issue/PR の本文とコメントへ転記しない）
- **E6-2 廃止キーワード全文検索**: 操作廃止系変更を含む Wave では、廃止操作名・旧名称でリポジトリ全文（配布ソース面含む）を検索し、残存参照検出時は当該 Wave を完了扱いにせず停止する。検索対象は廃止した識別子・語の完全一致に限定せず、番号の残骸と述語の語形のクラスを含める（語形クラスの規定は `agentdev-workflow-case-run` references `self-healing-and-errors.md` を参照する）
- **E6-3 親横断義務の Epic 最終終了時評価**: Epic 自身の横断義務の成立を最終終了時のみ評価し、中間 Wave では評価しない。受入評価（`evaluateFinalAcceptance`、`crossObligations` 入力）で構造的に消費し、case-auto の Wave クローズ・Epic 最終終了判定（`canCloseEpic` の `epicAcceptance`）へ接続する。模擬判定のみの検証記録は成立証拠にしない。未成立義務を warn 等で通過させず、条件を満たした子Issue を親横断義務の未完了だけを理由に終了禁止しない
- **判定**: 全子Issue completed かつ Wave スコープの一時成果物（ドメイン状態）残留なし かつ 親横断義務成立 → Epic Issue クローズ。以外 → 残 Wave 通知

## 対象外・禁止事項

- `pending`/ `ready`/ `blocked`/ `failed` 状態の子Issue は対象外、`blocked`/ `failed` を `completed` に上書きしない（べき等性）
- Epic 自動クローズは全子Issue CLOSED の場合のみ。実行構成表の更新は case-close 単一書き手（case-run は読み取りのみ、case-auto は再試行の pending 戻し〔repairReady 確認後・再 dispatch 前〕を除き直接書込まない）
- `agentdev-epic-tracker` 準拠。詳細判定基準・再読込 VERIFY・未達項目残存時の停止条件は同 skill を正とする

## 関連 Capability Skill

- `agentdev-epic-tracker`: E1〜E6 判定基準・子Issue 状態 enum・単一書き手制約
- integrity checker skill（自己ホストリポジトリ固有）: E4-1 配布依存境界 最終 gate（STEP-3-1 と同一 detector）
