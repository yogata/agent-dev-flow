# STEP-E1〜E6: Epic Wave クローズ（epic-wave-close）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-E1〜E6 詳細である。
> Epic Issue 番号入力時（実行構成表存在時）の現在 Wave の一括クローズ、Epic 実行構成表の子状態更新、最終 Wave 判定を提供する。

## Purpose

Epic Issue 番号入力時（実行構成表存在時）に現在 Wave の子Issue を一括マージ・クローズし、Epic 実行構成表の子状態を更新、最終 Wave 判定を行う。

## Input Resolution

1. SSoT 再構成: Epic Issue 本文（実行構成表）、現在 Wave の子Issue 本文・PR 本文群
2. identifier 保持: Epic Issue番号、子Issue番号群、PR番号群
3. 最小 scalar: なし
4. runtime artifact: なし

## Preconditions

- STEP-1 で Epic Issue と判定（実行構成表存在）

## Result

- 現在 Wave の全子Issue マージ、クローズ完了（E4-1 最終 gate 違反子Issue は `blocked` としてマージ対象外、Epic status table へ反映）
- Design 状態評価（棚卸し制）の Wave 内集約評価完了（E4-3。統合後の全候補が昇格または見送りの評価結果を持つ、または 0 件確認を記録）
- Epic 実行構成表の子状態更新完了（単一書き手 case-close のみ）
- Epic Issue 完了条件チェックボックス最終評価・更新（QG-4 観点8、中間 Wave vs 最終 Wave 評価スコープ切替）
- 当該 Wave スコープの一時成果物残留確認結果（残留時は当該 Wave を完了扱いにしない）
- 最終 Wave 判定結果（Epic クローズ または 残 Wave 通知）

## Procedure

現在 Wave の PR 作成済み子Issue を一括マージ、クローズし、Epic 実行構成表の子状態を更新する。
最終 Wave 判定後に Epic Issue クローズ または 残 Wave 通知を行う。

### E1: Epic Issue 本文読込・実行構成表解析

Epic Issue 本文を読み込み、実行構成表（`agentdev-epic-tracker` の実行構成表（`| Wave | Issue | 前提 | 状態 |`））を解析。解析・現在 Wave 特定・子状態更新適用の決定的部分は、工程別 script `scripts/src/close_mechanical_steps.ts`（phase: pre-merge、epicBodyPath と epicChildStatusUpdates を入力）の epic-table-analysis step が実行する（`agentdev-epic-tracker` 配下の実行構成表 engine を再利用）。Epic Issue 本文の書込みは E5 でモデルが agentdev_gh 経由で行う。

### E2: 現在 Wave 特定

実行構成表から現在 Wave（完了処理対象の子Issue を含む Wave）を特定。現在 Wave は実行構成表の永続状態（非終端行を含む最小 Wave）から決定的に導出し、スロット型キューの投入順序に依存しない（script の deriveCurrentWave）。

### E3: PR 作成済み子Issue 特定

現在 Wave の PR 作成済み子Issue（`running` 状態）を特定。
`pending`/ `ready`/ `blocked`/ `failed` 状態の子Issue は対象外（べき等性）。

### E4: 各子Issue の PR マージ・子Issue クローズ・完了条件チェックボックス評価・Capture 回収・コンフリクト解消の準並列化

各子Issue について次を**準並列**で実行する。
ただし各子Issue の PR マージへ進む前に、当該子Issue の PR HEAD で配布依存境界の最終 gate（STEP-3-1「配布依存境界の最終変更経路 gate」と同一手続き）を必ず実行する。
single-Issue ルート（STEP-3）と Epic Wave ルート（本 STEP）で同一の最終 gate を経由し、どちらかのルートだけ gate を省略しない（配布依存境界 Design）。

#### E4-1: 各子Issue の配布依存境界 最終 gate（マージ前、single-Issue STEP-3-1 と同一手続き）

各子Issue の PR マージ前に、当該 PR の変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、配布依存境界の最終 gate を実行する（含まない PR はスキップ。手続きの正規所有者は STEP-3-1 と同一）。実行コマンド（checker は PR HEAD を検査）、stdout 退避形式、gate 違反時の `## Findings / Capture候補` 記録と E4-2 除外・`blocked` 状態記録（`completed` 上書き禁止）の詳細は [epic-wave-final-gates.md](epic-wave-final-gates.md) を参照する。

#### E4-2: 各子Issue のマージ並列シーケンス（gate 合格子Issue のみ）

E4-1 を合格した子Issue について次を**準並列**で実行する。
gate 違反子Issue は本シーケンスの対象外とする。

- PR マージ（STEP-4 の PR マージ手続きに準拠、mergeable UNKNOWN ポーリング、squash merge、先行 commit 検出、コンフリクト Level 1 rebase）
- 子Issue クローズ（Issue close 手続き）
- 完了条件チェックボックス評価・更新（QG-4、観点8 PR対象範囲 vs 全体）
- Capture 回収（PR 本文の `## Findings / Capture候補` から intake/learning 分離）
- コンフリクト解消（Level 1 rebase パス、Level 2/3 は case-auto エスカレーション）

#### E4-3: Design 状態評価の Wave 内集約（直列集約段で一元評価）

現在 Wave の各子Issue の棚卸し列挙（正規所有者は STEP-3-2）を子Issue 単位で実行し Wave 内で集約する（同一 draft Design は 1 候補に統合し、全件評価は直列集約段で一元実行して二重評価・見送り記録の二重生成を防止）。全件評価・見送り記録・冪等除外は STEP-3-2 と同一手続き、PR 本文「Design 確定候補」申告も統合し、統合後 0 件なら 0 件確認を記録、未評価候補が残る場合は当該 Wave を完了扱いにしない。詳細は [epic-wave-final-gates.md](epic-wave-final-gates.md) を参照する。

### E5: Epic Issue 本文更新（Epic 実行構成表の子状態更新、完了条件チェックボックス評価、単一書き手 case-close のみ）

Epic Issue 本文の実行構成表を更新。
**単一書き手制約**: case-close のみが実施（case-run は読み取りのみ、case-auto は Wave 反復制御のみで直接書き込まない、last-write-wins 競合防止）。

**取りまとめ反映との直列化（per-Epic 単一書き手）**: Case Issue 工程記録の取りまとめによる記録契機別の Epic 反映（実行構成表の子状態列への状態反映）は、本 closing 書き込みと同一の per-Epic 排他制御・局所直列化の下で直列化される（手順と様式の正は `agentdev-epic-tracker`、詳細は `references/epic-reflect-coordination.md`）。E5 の更新は直列化区間内での最新取得→マージ→更新により、該当子の追跡テーブル行のみを変更し、他の子の状態を消去しない。既に終了状態の行は上書きしない（べき等性）。

#### E5-1: Epic Issue 完了条件チェックボックス最終評価・更新

QG-4 観点8 に基づく評価スコープ切替（中間 Wave vs 最終 Wave）を実施し、Epic Issue の完了条件チェックボックスを最終評価・更新する。副項目（字母後綴 a/b 形式）を含む場合は副項目単位で評価スコープを決定し、中間 Wave では範囲外の副項目を保留する（未達としない、全副項目の達成確認までチェックボックスを更新しない）。最終 Wave では受入評価（`evaluateFinalAcceptance`、subjectKind `epic`）の母集団を正規完了条件から独立導出し、実行担当の報告は照合対象である（削除・重複・空化は突合で検出し終了を拒否）。受入評価の拒否・未確定時はチェックボックス更新・Epic 終了へ進まず、修正・再検証へ戻す（`isCloseOperationPermitted` の消費契約は [issue-resolution-and-qg4.md](issue-resolution-and-qg4.md) STEP-2「受入評価の母集団導入と終了操作への接続」参照）

### E6: 最終 Wave 判定

- **E6-1 一時成果物残留確認**: 最終 Wave 判定前に、当該 Wave スコープの一時成果物（draft、RU、検出事項等）と当該実行で作成した `.agentdev/tmp/` 一時ファイルの残留を確認し、残留時は当該 Wave を完了扱いにせず構造化エラーで停止する（自動削除しない）
- **E6-2 廃止キーワード全文検索**: 操作廃止系変更を含む Wave では、廃止操作名・旧名称でリポジトリ全文（配布ソース面を含む）を検索し、残存参照検出時は当該 Wave を完了扱いにせず停止する。全子Issue completed かつ残留なし かつ親横断義務成立で Epic Issue クローズ、以外は残 Wave 通知
- **E6-3 親横断義務の Epic 最終終了時評価**: Epic 自身の横断義務の成立を評価する（評価は最終終了時のみで中間 Wave では評価しない。横断義務に未成立が残る場合は Epic Issue をクローズせず、子完了との分離を維持する）。受入評価（`evaluateFinalAcceptance`、`crossObligations` 入力）で構造的に消費し `canCloseEpic` の `epicAcceptance` へ接続する。各評価の詳細は [epic-wave-final-gates.md](epic-wave-final-gates.md) を参照する

## 重要: 対象外・禁止事項

- `pending`/ `ready`/ `blocked`/ `failed` 状態の子Issue は対象外
- `blocked`/ `failed` を `completed` に上書きしない（べき等性）
- `agentdev-epic-tracker` 準拠

詳細手順、判定基準、再読込 VERIFY、未達項目残存時の停止条件は `agentdev-epic-tracker` を正とする。

## Evidence

- Epic Issue 本文読取結果、E4-1 最終 gate の JSON 結果（子Issue 別）、E4-3 Design 状態評価の棚卸し列挙結果・統合結果・全件評価結果（Wave 内一元評価）、マージ・クローズ結果、Epic 実行構成表の子状態更新の VERIFY 結果、一時成果物残留確認結果、最終 Wave 判定根拠
- 最終 Wave の Epic クローズ時: E6-3 親横断義務の評価結果（各横断義務の成立 / 未成立と証拠、Epic 横断最終検証義務の実行記録と結果の成立確認）

## Completion Verification

- E4-2 対象が E4-1 合格子Issue のみであること。`blocked`/`failed` を `completed` に上書きしていないこと。Epic 実行構成表の子状態更新後の再読込 VERIFY が合格であること
- E4-3 で単一 Issue ルート（STEP-3）と同一の棚卸し・全件評価ゲートを適用済みであること。同一 draft Design が複数子Issue から列挙された場合は直列集約段で一元評価済みであり、二重評価・見送り記録の二重生成がないこと。評価結果のない候補が残る場合に当該 Wave を完了扱いにしていないこと
- 当該 Wave スコープの一時成果物（draft、RU、検出事項等）の残留と当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存を E6-1 で確認済みであり、残留時は当該 Wave を完了扱いしていないこと
- 最終 Wave で Epic Issue をクローズする場合、E6-3 の親横断義務評価を実施済みであり、未成立の横断義務が残っていないこと（未成立残存時は Epic Issue をクローズしていないこと）。中間 Wave では親横断義務を評価せず、条件を満たした子Issue を親横断義務の未完了だけを理由に終了禁止していないこと

## Resume-Idempotency

- Epic Issue 本文の実行構成表（durable state、case-close 単一書き手）で子Issue のマージ・クローズ進捗を再構成する。処理済み子Issue の再マージを行わない

## resume point

- Epic Issue 本文、実行構成表解析状態
- 現在 Wave 特定状態
- PR 作成済み子Issue 一覧、各子Issue の E4-1 最終 gate 結果（合格 / 違反 / スキップ）
- 各子Issue のマージ・クローズ・評価状態（E4-2 対象は E4-1 合格子Issue のみ）
- E4-3 Design 状態評価の棚卸し列挙結果（子Issue 別）、Wave 内統合後の候補一覧、各候補の評価結果（昇格 / 見送り）、0 件確認の有無
- Epic 実行構成表の子状態更新状態、Epic Issue 完了条件チェックボックス評価状態
- 当該 Wave スコープの一時成果物残留確認状態（E6-1）
- 親横断義務の評価状態（E6-3。評価実施の有無、各横断義務の成立 / 未成立）
- 最終 Wave 判定結果

## 関連 STEP

- 前: STEP-1（issue-resolution-and-qg4、Epic ルート分岐）
- 次: なし（Epic Wave クローズ workflow 終了、または case-auto Wave 反復制御へ戻る）

## 関連 Capability Skill

- `agentdev-epic-tracker`: E1〜E6 詳細手順、判定基準、子Issue 状態 enum、再読込 VERIFY、未達項目残存時の停止条件
- Custom Tool `agentdev_gh`: Epic Issue 本文読込・更新、子Issue PR マージ・クローズ、pr_mergeable（UNKNOWN ポーリングは workflow 側）、comment_create による対応記録コメント
- `agentdev-git-worktree`: squash merge 後分岐ハンドリング、コンフリクト解消 rebase パス（Level 1）
- `agentdev-quality-gates`: QG-4 完了条件チェックボックス評価・更新、観点8 評価スコープ切替
- `agentdev-workflow-orchestration`: capture 境界（intake/learning 分離、Epic 横断回収）
- `agentdev-learning-capture` / `agentdev-intake-pipeline`: Capture 回収
- integrity checker skill（自己ホストリポジトリ固有）: E4-1 配布依存境界 最終 gate（check_distribution_boundary.ts、single-Issue STEP-3-1 と同一 detector）

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- ガードレール（Epic 自動クローズは全子Issue が CLOSED の場合のみ）
- ガードレール・不変条件（未達チェックボックスが残る場合の構造化エラー停止、チェックボックス更新後の再読込 VERIFY 必須、完了条件チェックボックス評価・更新は case-close 専任責務）
- ガードレール・不変条件（Epic Issue 本文実行構成表の更新は case-close 単一書き手、case-run は読み取りのみ、case-auto は直接書き込まない、Epic Wave クローズは現在 Wave の完了処理対象子Issue のみ対象、`blocked`/ `failed` を `completed` に上書きしない、べき等性、`POL-epic-tracking-single-writer`）
- E4-1 gate 違反子Issue は `blocked` へ遷移し E4-2 マージ並列シーケンスの対象外、`completed` へ上書きしない（べき等性、Epic テーブル単一書き手制約に準拠）
- 不変条件（E6-1 は当該 Wave スコープの一時成果物（draft、RU、検出事項等）残留と当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存を確認し、残留時は当該 Wave を完了扱いにしない）
