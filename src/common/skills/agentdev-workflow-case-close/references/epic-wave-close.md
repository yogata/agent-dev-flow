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

各子Issue の PR マージへ進む前に、当該 PR の変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、配布依存境界の最終 gate を実行する。
含まない PR（docs のみ等）ではスキップする。
trigger 条件は detector の `--profile source` が分類する配布ソース面を基準とする（case-run command STEP-S5 と同一）。
手続きの正規所有者は STEP-3-1（[docs-and-design-promotion.md](docs-and-design-promotion.md)）であり、本 STEP は同一手続きを Epic Wave の各子Issue に適用する。

- **実行コマンド**: `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json`（`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>`）。検査対象は当該子Issue PR の HEAD（マージ前の実際の PR ブランチ内容）。現在の main 状態ではなく、PR で提案されている実際の変更内容を検査する
- **checker コマンドの stdout 退避形式**: 本 gate の checker コマンドは exit code が意味を持つコマンド（非ゼロ exit = 違反検出）であるため、実行と stdout 取得は 検証コマンドの stdout 証跡退避形式（`spawnSync` による status/ stdout 分離取得 + `fs.writeFileSync` の UTF‑8 明示書き出し）。非ゼロ exit 時も JSON レポートを証跡として保持する（手続きの正規所有者は STEP-3-1 と同一）
- **`--profile source`**: case-close は PR マージ前に実行され、配布ソース面を検査するため `source` を使用する（junction は原本への鏡像）
- **検査エラーの扱い**: 読込不能、未分類エントリ、adapter 起動失敗は全て gate-not-passed として扱う。clean として通過させない
- **gate 違反時**: 当該子Issue の PR マージを中止し、PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録する（既に case-run command STEP-S5 で記録済みの場合は上書きせず、case-close で新たに検出された事項のみ追記）。当該子Issue は後続 E4-2 シーケンスへ進めず、E5 Epic status table で `blocked` 状態として記録する（`agentdev-epic-tracker` 準拠、`completed` へ上書きしない、べき等性）

#### E4-2: 各子Issue のマージ並列シーケンス（gate 合格子Issue のみ）

E4-1 を合格した子Issue について次を**準並列**で実行する。
gate 違反子Issue は本シーケンスの対象外とする。

- PR マージ（STEP-4 の PR マージ手続きに準拠、mergeable UNKNOWN ポーリング、squash merge、先行 commit 検出、コンフリクト Level 1 rebase）
- 子Issue クローズ（Issue close 手続き）
- 完了条件チェックボックス評価・更新（QG-4、観点8 PR対象範囲 vs 全体）
- Capture 回収（PR 本文の `## Findings / Capture候補` から intake/learning 分離）
- コンフリクト解消（Level 1 rebase パス、Level 2/3 は case-auto エスカレーション）

#### E4-3: Design 状態評価の Wave 内集約（直列集約段で一元評価）

現在 Wave の各子Issue の棚卸し列挙（対象 REQ を ADF-COVERS 宣言（implementation 役割）でカバーする draft Design の列挙。手続きの正規所有者は STEP-3-2「Design 状態評価フロー（棚卸し制）」）を子Issue 単位で実行し、列挙結果を Wave 内で集約する。
同一 draft Design が複数子Issue から列挙された場合も 1 候補にまとめ、全件評価は直列集約段（E4-2 完了後）で一元実行する（子Issue 並列評価による二重評価・競合評価〔片昇格と片見送りの混在〕・見送り記録の二重生成を防止）。

- 全件評価・見送り記録・冪等除外（accepted 済みの評価対象除外、既存見送り記録の評価結果認定）は STEP-3-2 と同一手続きを適用する
- 各子Issue PR 本文「Design 確定候補」セクションの申告候補も列挙結果へ統合する（重複は 1 候補にまとめる。申告は補助入力であり、申告の不在を理由に棚卸しを省略しない）
- 統合後の候補が 0 件の場合は 0 件確認を記録して Design 状態評価を正常完了する
- 評価結果のない候補（未評価）が残る場合、当該 Wave を完了扱いにしない（STEP-3 と同一の完了ゲート）

### E5: Epic Issue 本文更新（Epic 実行構成表の子状態更新、完了条件チェックボックス評価、単一書き手 case-close のみ）

Epic Issue 本文の実行構成表を更新。
**単一書き手制約**: case-close のみが実施（case-run は読み取りのみ、case-auto は Wave 反復制御のみで直接書き込まない、last-write-wins 競合防止）。

**取りまとめ反映との直列化（per-Epic 単一書き手）**: Case Issue 工程記録の取りまとめによる記録契機別の Epic 反映（実行構成表の子状態列への状態反映）は、本 closing 書き込みと同一の per-Epic 排他制御・局所直列化の下で直列化される（手順と様式の正は `agentdev-epic-tracker`、詳細は `references/epic-reflect-coordination.md`）。E5 の更新は直列化区間内での最新取得→マージ→更新により、該当子の追跡テーブル行のみを変更し、他の子の状態を消去しない。既に終了状態の行は上書きしない（べき等性）。

#### E5-1: Epic Issue 完了条件チェックボックス最終評価・更新

QG-4 観点8 に基づく評価スコープ切替（中間 Wave vs 最終 Wave）を実施し、Epic Issue の完了条件チェックボックスを最終評価・更新する。

完了条件チェックボックスの項目が字母後綴（a/b）形式の副項目列挙（「(a) …」「(b) …」等）を含む場合は、チェックボックス単位ではなく副項目単位で評価スコープを決定する（観点8 判定マトリクスを各副項目に適用）。
中間 Wave では当該 Wave の PR 対象範囲に含まれる副項目のみ達成を評価し、範囲外の副項目は後続 Wave での評価対象として保留する（未達とは判定しない）。
チェックボックスは全副項目の達成が確認できるまで更新しない。

**評価範囲と母集団**: 最終 Wave の評価では、Epic Issue の完了条件と実行構成表（全子Issue の状態）から受入評価（`agentdev-workflow-case-close` スキル配下の `scripts/src/final-acceptance.ts` の `evaluateFinalAcceptance`。subjectKind は `epic`）の母集団を正規完了条件から独立導出し、中間 Wave では当該 Wave の評価スコープに含まれる副項目を母集団とする。実行担当の報告（case-run の合格申告・実行証拠報告）は母集団の正ではなく照合対象であり、報告から必須条件を削除・重複・空化しても母集団との突合で欠落・重複を検出して終了を拒否する。受入評価が拒否（close 可否判定の拒否）または未確定の場合は、Epic Issue のチェックボックス更新・Epic 終了へ進まず、修正・再検証へ戻す（機械工程の終了操作許可判定 `isCloseOperationPermitted` の消費契約は [issue-resolution-and-qg4.md](issue-resolution-and-qg4.md) STEP-2「受入評価の母集団導入と終了操作への接続」参照）

### E6: 最終 Wave 判定

#### E6-1: 当該 Wave スコープの一時成果物残留確認

最終 Wave 判定の前に、当該 Wave スコープの一時成果物（draft、RU、検出事項等のドメイン状態）の残留を確認する。
あわせて当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存を確認する（single-Issue ルートの STEP-6-6 と同一趣旨）。
残留を検出した場合は当該 Wave を完了扱いにせず、残留内容と対応方針を構造化エラーで報告して停止する（自動削除しない）。

#### E6-2: 廃止キーワード全文検索（操作廃止系変更を含む Wave 境界の定型手順）

現在 Wave の子Issue 群で操作廃止系の変更（コマンド・操作・手順の廃止、名称の変更を含む）を行った場合、廃止キーワードの全文検索を定型手順として実行する。
廃止した操作名・旧名称のキーワードでリポジトリ全文（配布 command/skill ソース面を含む）を検索し、残存参照を検出した場合は当該 Wave を完了扱いにせず、残存箇所と対応方針を構造化エラーで報告して停止する（Wave 境界での横断的残存の後続 Wave での遅延発覚を予防する）。

- **全子Issue completed かつ一時成果物残留なし かつ 親横断義務成立（E6-3）** → Epic Issue クローズ
- **以外** → 残 Wave 通知（次 Wave の case-run 実行をユーザーに促す）

#### E6-3: 親横断義務の Epic 最終終了時評価

最終 Wave で Epic Issue をクローズする前に、Epic 自身が負う横断義務（Epic 全体の完了条件・横断検証義務。Epic 本文の完了条件と Epic 横断最終検証義務を含む）の成立を評価する。

- **評価位置**: 親横断義務の評価は Epic/Root の最終終了時にのみ行う。中間 Wave のクローズ処理（E4/E5）では親横断義務を評価せず、子Issue のクローズは当該子が負う必須完了条件のみで判定する（条件を満たした子Issue を、親に残る横断義務の未完了だけを理由に終了禁止しない）
- **評価内容**: Epic が負う横断義務ごとに、正規契約から導出した検証義務と証拠を突合し、成立 / 未成立を判定する。Epic 横断最終検証義務（全経路回帰試験等）は、その実行記録と結果が Epic 終了の証拠として成立していることを確認する。模擬判定のみの検証記録、実経路に接続していない検証記録は成立証拠にしない。判定は受入評価（`scripts/src/final-acceptance.ts` の `evaluateFinalAcceptance`。subjectKind は `epic`、横断義務は `crossObligations` 入力）で構造的に消費され、評価結果（closeAllowed）は case-auto の Wave クローズ・Epic 最終終了判定（`scripts/src/wave-gate.ts` の `canCloseEpic` の `epicAcceptance` 消費）へ接続する。受入評価が拒否している場合、横断義務が成立していても Epic Issue をクローズしない
- **必須未達の取り扱い**: 横断義務に1件でも未成立が残る場合、Epic Issue をクローズせず、未成立義務と根拠を構造化エラーで報告する。未成立義務を Gate 全体の warn 等で通過させない
- **子完了との分離**: 条件を満たした子Issue の完了・クローズを親横断義務の評価結果へ連動させない（子の完了は子の必須条件で判定済み）。親横断義務の未成立は Epic クローズだけを阻止し、完了済み子Issue の状態を遡って変更しない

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
