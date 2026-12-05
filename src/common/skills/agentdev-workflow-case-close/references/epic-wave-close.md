# STEP-E1〜E6: Epic Wave クローズ（epic-wave-close）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-E1〜E6 詳細である。

## Purpose

Epic Issue 番号入力時（実行構成表存在時）に現在 Wave の子Issue を一括マージ・クローズし、実行構成表の子状態を更新、最終 Wave 判定を行う。

## Input Resolution

1. SSoT 再構成: Epic Issue 本文（実行構成表）、現在 Wave の子Issue 本文・PR 本文群
2. identifier 保持: Epic / 子Issue / PR 番号群
3. 最小 scalar: なし
4. runtime artifact: なし

## Preconditions

- STEP-1 で Epic Issue と判定（実行構成表存在）

## Result

- 全子Issue マージ・クローズ完了（E4-1 gate 違反子Issue は `blocked` で対象外、Epic status table 反映）
- Design 状態評価の Wave 内集約評価完了（E4-3。全候補に昇格/見送りの評価結果、または 0 件確認）
- Epic 実行構成表の子状態更新完了（単一書き手 case-close）
- 完了条件チェックボックス最終評価・更新（QG-4 観点8 スコープ切替）
- 一時成果物残留確認結果（E6-1。残留時は完了扱いにしない）
- 最終 Wave 判定結果（Epic クローズ または 残 Wave 通知）

## Procedure

現在 Wave の PR 作成済み子Issue を一括マージ、クローズし、Epic 実行構成表の子状態を更新する。最終 Wave 判定後に Epic Issue クローズ または 残 Wave 通知を行う。

### E1: Epic Issue 本文読込・実行構成表解析

Epic Issue 本文を読み込み、実行構成表（`agentdev-epic-tracker` の `| Wave | Issue | 前提 | 状態 |`）を解析。解析・現在 Wave 特定・子状態更新適用の決定的部分は script `scripts/src/close_mechanical_steps.ts`（phase: pre-merge）の epic-table-analysis step（epicBodyPath / epicChildStatusUpdates 入力）が実行し、本文書込みは E5 で agentdev_gh 経由。

### E2: 現在 Wave 特定

実行構成表から現在 Wave（完了処理対象子Issue を含む Wave）を特定。永続状態（非終端行を含む最小 Wave）から決定的に導出し、スロット型キューの投入順序に依存しない（script の deriveCurrentWave）。

### E3: PR 作成済み子Issue 特定

現在 Wave の PR 作成済み子Issue（`running` 状態）を特定。`pending`/ `ready`/ `blocked`/ `failed` 状態の子Issue は対象外（べき等性）。

### E4: 各子Issue のマージ・クローズ・チェックボックス評価・Capture 回収・コンフリクト解消の準並列化

各子Issue について次を**準並列**で実行する。ただし PR マージ前に当該 PR HEAD で配布依存境界の最終 gate（STEP-3-1 と同一手続き）を必ず実行し、single-Issue ルート（STEP-3）と Epic Wave ルート（本 STEP）のどちらかだけ gate を省略しない（配布依存境界 Design）。

#### E4-1: 各子Issue の配布依存境界 最終 gate（マージ前、single-Issue STEP-3-1 と同一手続き）

当該 PR の変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、checker `check_distribution_boundary.ts` による最終 gate を実行する（含まない PR はスキップ、checker は PR HEAD 検査。正規所有者は STEP-3-1 と同一）。stdout 退避形式、違反時の `## Findings / Capture候補` 記録と E4-2 除外・`blocked` 記録（`completed` 上書き禁止）の詳細は [epic-wave-final-gates.md](epic-wave-final-gates.md) を参照する。

#### E4-2: 各子Issue のマージ並列シーケンス（gate 合格子Issue のみ）

E4-1 を合格した子Issue について次を**準並列**で実行する。gate 違反子Issue は本シーケンスの対象外とする。

- PR マージ（STEP-4 準拠: mergeable UNKNOWN ポーリング、squash merge、先行 commit 検出、Level 1 rebase）
- 子Issue クローズ、チェックボックス評価・更新（QG-4 観点8）、Capture 回収（PR 本文 `## Findings / Capture候補` から intake/learning 分離）、コンフリクト解消（Level 2/3 は case-auto エスカレーション）

#### E4-3: Design 状態評価の Wave 内集約

現在 Wave の各子Issue の棚卸し列挙（正規所有者は STEP-3-2）を子Issue 単位で実行し Wave 内で集約し、全件評価は直列集約段で一元実行する（同一 draft Design の統合、二重評価・見送り記録の二重生成防止。冪等除外は STEP-3-2 と同一）。PR 本文「Design 確定候補」申告も統合し、統合後 0 件なら 0 件確認を記録、未評価候補残存時は当該 Wave を完了扱いにしない。詳細は [epic-wave-final-gates.md](epic-wave-final-gates.md) を参照する。

### E5: Epic Issue 本文更新（実行構成表の子状態更新、単一書き手 case-close のみ）

Epic Issue 本文の実行構成表を更新。**単一書き手制約**: case-close のみが実施（case-run は読み取りのみ、case-auto は直接書き込まない、last-write-wins 競合防止）。

**取りまとめ反映との直列化（per-Epic 単一書き手）**: 取りまとめによる記録契機別の Epic 反映は本 closing 書き込みと同一の per-Epic 排他制御・局所直列化の下で直列化する（手順と様式の正は `agentdev-epic-tracker`、詳細は `references/epic-reflect-coordination.md`）。E5 の更新は直列化区間内での最新取得→マージ→更新で該当子の追跡テーブル行のみ変更し、他の子の状態を消去せず終了状態の行は上書きしない（べき等性）。

#### E5-1: 完了条件チェックボックス最終評価・更新

QG-4 観点8 のスコープ切替（中間 Wave vs 最終 Wave）で Epic Issue の完了条件チェックボックスを最終評価・更新する。副項目（a/b 形式）を含む場合は副項目単位でスコープ決定し、中間 Wave では範囲外副項目を保留（未達としない）。最終 Wave では受入評価（`evaluateFinalAcceptance`、subjectKind `epic`）の母集団を正規完了条件から独立導出し、実行担当の報告は照合対象（削除・重複・空化は突合で検出し終了を拒否）。拒否・未確定時はチェックボックス更新・Epic 終了へ進まず修正・再検証へ戻す（`isCloseOperationPermitted` の消費契約は [issue-resolution-and-qg4.md](issue-resolution-and-qg4.md) STEP-2 参照）

### E6: 最終 Wave 判定

- **E6-1 一時成果物残留確認**: 当該 Wave スコープの一時成果物（draft、RU、検出事項等）と当該実行の `.agentdev/tmp/` 一時ファイルの残留を確認し、残留時は当該 Wave を完了扱いにせず構造化エラーで停止する（自動削除しない）
- **E6-2 廃止キーワード全文検索**: 操作廃止系変更を含む Wave では、廃止操作名・旧名称でリポジトリ全文（配布ソース面含む）を検索し、残存参照検出時は当該 Wave を完了扱いにせず停止する。全子Issue completed かつ残留なし かつ親横断義務成立で Epic クローズ、以外は残 Wave 通知
- **E6-3 親横断義務の Epic 最終終了時評価**: Epic 自身の横断義務の成立を最終終了時のみ評価（中間 Wave では評価しない。未成立残存時は Epic をクローズせず子完了との分離を維持）。受入評価（`evaluateFinalAcceptance`、`crossObligations` 入力）で構造的に消費し `canCloseEpic` の `epicAcceptance` へ接続。詳細は [epic-wave-final-gates.md](epic-wave-final-gates.md) を参照する

## 重要: 対象外・禁止事項

- `pending`/ `ready`/ `blocked`/ `failed` 状態の子Issue は対象外、`blocked`/ `failed` を `completed` に上書きしない（べき等性）
- `agentdev-epic-tracker` 準拠。詳細手順、判定基準、再読込 VERIFY、未達項目残存時の停止条件は同 skill を正とする。

## Evidence

- Epic Issue 本文読取結果、E4-1 gate の JSON 結果（子Issue 別）、E4-3 の棚卸し・統合・全件評価結果、マージ・クローズ結果、子状態更新 VERIFY 結果、一時成果物残留確認結果、最終 Wave 判定根拠
- 最終 Wave クローズ時: E6-3 親横断義務の評価結果（成立 / 未成立と証拠、横断最終検証義務の実行記録と結果の成立確認）

## Completion Verification

- E4-2 対象が E4-1 合格子Issue のみ、`blocked`/`failed` の `completed` 上書きなし、実行構成表子状態更新後の再読込 VERIFY 合格であること
- E4-3 で STEP-3 と同一の棚卸し・全件評価ゲート適用済み（直列集約段で一元評価、二重評価・見送り記録の二重生成なし、未評価候補残存時の完了扱いなし）であること
- E6-1 で一時成果物（draft、RU、検出事項等）と `.agentdev/tmp/` 一時ファイルの残留を確認済みで、残留時の完了扱いがないこと
- 最終 Wave の Epic クローズ時は E6-3 の親横断義務評価を実施済みで未成立残存なし。中間 Wave では親横断義務を評価せず、条件を満たした子Issue を親横断義務の未完了だけを理由に終了禁止していないこと

## Resume-Idempotency

- Epic Issue 本文の実行構成表（durable state、case-close 単一書き手）で子Issue のマージ・クローズ進捗を再構成する。処理済み子Issue の再マージを行わない

## resume point

- Epic Issue 本文、実行構成表解析状態、現在 Wave 特定状態
- 子Issue 一覧、E4-1 gate 結果（合格 / 違反 / スキップ）と E4-2 マージ・クローズ・評価状態
- E4-3 棚卸し・統合候補一覧、評価結果（昇格 / 見送り）、0 件確認の有無
- 子状態更新状態、チェックボックス評価状態
- E6-1 残留確認状態、E6-3 親横断義務評価状態、最終 Wave 判定結果

## 関連 STEP

- 前: STEP-1（issue-resolution-and-qg4、Epic ルート分岐）。次: なし（Epic Wave クローズ workflow 終了、または case-auto Wave 反復制御へ戻る）

## 関連 Capability Skill

- `agentdev-epic-tracker`: E1〜E6 詳細手順・判定基準・子Issue 状態 enum・再読込 VERIFY・停止条件
- Custom Tool `agentdev_gh`: Epic Issue 本文読込・更新、子Issue PR マージ・クローズ、対応記録コメント（pr_mergeable の UNKNOWN ポーリングは workflow 側）
- `agentdev-git-worktree`: squash merge 後分岐ハンドリング、コンフリクト解消 rebase（Level 1）
- `agentdev-quality-gates`: QG-4 チェックボックス評価・更新、観点8 スコープ切替
- `agentdev-workflow-case-run`: capture 境界（intake/learning 分離、Epic 横断回収）
- `agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote`: Capture 回収
- integrity checker skill（自己ホストリポジトリ固有）: E4-1 配布依存境界 最終 gate（STEP-3-1 と同一 detector）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（Epic 自動クローズは全子Issue CLOSED の場合のみ。未達チェックボックス残存時の構造化エラー停止、更新後の再読込 VERIFY 必須、チェックボックス評価・更新は case-close 専任責務）
- ガードレール・不変条件（実行構成表の更新は case-close 単一書き手、case-run は読み取りのみ、case-auto は直接書込まない、`POL-epic-tracking-single-writer`。現在 Wave の完了処理対象子Issue のみ対象、`blocked`/ `failed` を `completed` に上書きしない、べき等性）
- E4-1 gate 違反子Issue は `blocked` へ遷移し E4-2 対象外、`completed` 上書きなし（べき等性）
- 不変条件（E6-1 は一時成果物（draft、RU、検出事項等）残留と当該実行で作成した `.agentdev/tmp/` 一時ファイル残存を確認し、残留時は当該 Wave を完了扱いにしない）
