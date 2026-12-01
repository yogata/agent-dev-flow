# Epic Wave 最終 gate・判定詳細（epic-wave-final-gates）

> 本 reference は `agentdev-workflow-case-close` SKILL.md の制御平面（STEP 一覧）STEP-E 詳細である。
> [epic-wave-close.md](epic-wave-close.md) から分割し、E4-1 配布依存境界 最終 gate、E4-3 Design 状態評価の Wave 内集約、E6-1〜E6-3 最終 Wave 判定系の詳細を所有する。

## E4-1: 各子Issue の配布依存境界 最終 gate（マージ前、single-Issue STEP-3-1 と同一手続き）

各子Issue の PR マージへ進む前に、当該 PR の変更ファイルが `--profile source` の配布 command/skill ソース面に含まれる場合、配布依存境界の最終 gate を実行する。
含まない PR（docs のみ等）ではスキップする。
trigger 条件は detector の `--profile source` が分類する配布ソース面を基準とする（case-run command STEP-S5 と同一）。
手続きの正規所有者は STEP-3-1（[docs-and-design-promotion.md](docs-and-design-promotion.md)）であり、本 STEP は同一手続きを Epic Wave の各子Issue に適用する。

- **実行コマンド**: `bun run <integrity-skill-root>/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json`（`<integrity-skill-root>` は OpenCode 導入時は `.opencode/skills/<integrity-detector-skill>`、OpenCode 非選択の Codex / Antigravity / Senpi 導入時は `.agents/agentdev/common/skills/<integrity-detector-skill>`、本体リポジトリでは `src/common/skills/<integrity-detector-skill>`）。検査対象は当該子Issue PR の HEAD（マージ前の実際の PR ブランチ内容）。現在の main 状態ではなく、PR で提案されている実際の変更内容を検査する
- **checker コマンドの stdout 退避形式**: 本 gate の checker コマンドは exit code が意味を持つコマンド（非ゼロ exit = 違反検出）であるため、実行と stdout 取得は 検証コマンドの stdout 証跡退避形式（`spawnSync` による status/ stdout 分離取得 + `fs.writeFileSync` の UTF‑8 明示書き出し）。非ゼロ exit 時も JSON レポートを証跡として保持する（手続きの正規所有者は STEP-3-1 と同一）
- **`--profile source`**: case-close は PR マージ前に実行され、配布ソース面を検査するため `source` を使用する（junction は原本への鏡像）
- **検査エラーの扱い**: 読込不能、未分類エントリ、adapter 起動失敗は全て gate-not-passed として扱う。clean として通過させない
- **gate 違反時**: 当該子Issue の PR マージを中止し、PR 本文の `## Findings / Capture候補` セクションに `### distribution-boundary` 小見出しで記録する（既に case-run command STEP-S5 で記録済みの場合は上書きせず、case-close で新たに検出された事項のみ追記）。当該子Issue は後続 E4-2 シーケンスへ進めず、E5 Epic status table で `blocked` 状態として記録する（`agentdev-epic-tracker` 準拠、`completed` へ上書きしない、べき等性）

## E4-3: Design 状態評価の Wave 内集約（直列集約段で一元評価）

現在 Wave の各子Issue の棚卸し列挙（対象 REQ を ADF-COVERS 宣言（implementation 役割）でカバーする draft Design の列挙。手続きの正規所有者は STEP-3-2「Design 状態評価フロー（棚卸し制）」）を子Issue 単位で実行し、列挙結果を Wave 内で集約する。
同一 draft Design が複数子Issue から列挙された場合も 1 候補にまとめ、全件評価は直列集約段（E4-2 完了後）で一元実行する（子Issue 並列評価による二重評価・競合評価〔片昇格と片見送りの混在〕・見送り記録の二重生成を防止）。

- 全件評価・見送り記録・冪等除外（accepted 済みの評価対象除外、既存見送り記録の評価結果認定）は STEP-3-2 と同一手続きを適用する
- 各子Issue PR 本文「Design 確定候補」セクションの申告候補も列挙結果へ統合する（重複は 1 候補にまとめる。申告は補助入力であり、申告の不在を理由に棚卸しを省略しない）
- 統合後の候補が 0 件の場合は 0 件確認を記録して Design 状態評価を正常完了する
- 評価結果のない候補（未評価）が残る場合、当該 Wave を完了扱いにしない（STEP-3 と同一の完了ゲート）

## E6-1: 当該 Wave スコープの一時成果物残留確認

最終 Wave 判定の前に、当該 Wave スコープの一時成果物（draft、RU、検出事項等のドメイン状態）の残留を確認する。
あわせて当該実行で `.agentdev/tmp/` に作成した一時ファイルの残存を確認する（single-Issue ルートの STEP-6-6 と同一趣旨）。
残留を検出した場合は当該 Wave を完了扱いにせず、残留内容と対応方針を構造化エラーで報告して停止する（自動削除しない）。

## E6-2: 廃止キーワード全文検索（操作廃止系変更を含む Wave 境界の定型手順）

現在 Wave の子Issue 群で操作廃止系の変更（コマンド・操作・手順の廃止、名称の変更を含む）を行った場合、廃止キーワードの全文検索を定型手順として実行する。
廃止した操作名・旧名称のキーワードでリポジトリ全文（配布 command/skill ソース面を含む）を検索し、残存参照を検出した場合は当該 Wave を完了扱いにせず、残存箇所と対応方針を構造化エラーで報告して停止する（Wave 境界での横断的残存の後続 Wave での遅延発覚を予防する）。

- **全子Issue completed かつ一時成果物残留なし かつ 親横断義務成立（E6-3）** → Epic Issue クローズ
- **以外** → 残 Wave 通知（次 Wave の case-run 実行をユーザーに促す）

## E6-3: 親横断義務の Epic 最終終了時評価

最終 Wave で Epic Issue をクローズする前に、Epic 自身が負う横断義務（Epic 全体の完了条件・横断検証義務。Epic 本文の完了条件と Epic 横断最終検証義務を含む）の成立を評価する。

- **評価位置**: 親横断義務の評価は Epic/Root の最終終了時にのみ行う。中間 Wave のクローズ処理（E4/E5）では親横断義務を評価せず、子Issue のクローズは当該子が負う必須完了条件のみで判定する（条件を満たした子Issue を、親に残る横断義務の未完了だけを理由に終了禁止しない）
- **評価内容**: Epic が負う横断義務ごとに、正規契約から導出した検証義務と証拠を突合し、成立 / 未成立を判定する。Epic 横断最終検証義務（全経路回帰試験等）は、その実行記録と結果が Epic 終了の証拠として成立していることを確認する。模擬判定のみの検証記録、実経路に接続していない検証記録は成立証拠にしない。判定は受入評価（`scripts/src/final-acceptance.ts` の `evaluateFinalAcceptance`。subjectKind は `epic`、横断義務は `crossObligations` 入力）で構造的に消費され、評価結果（closeAllowed）は case-auto の Wave クローズ・Epic 最終終了判定（`scripts/src/wave-gate.ts` の `canCloseEpic` の `epicAcceptance` 消費）へ接続する。受入評価が拒否している場合、横断義務が成立していても Epic Issue をクローズしない
- **必須未達の取り扱い**: 横断義務に1件でも未成立が残る場合、Epic Issue をクローズせず、未成立義務と根拠を構造化エラーで報告する。未成立義務を Gate 全体の warn 等で通過させない
- **子完了との分離**: 条件を満たした子Issue の完了・クローズを親横断義務の評価結果へ連動させない（子の完了は子の必須条件で判定済み）。親横断義務の未成立は Epic クローズだけを阻止し、完了済み子Issue の状態を遡って変更しない

## 関連 Capability Skill

- `agentdev-epic-tracker`: 実行構成表形式、子Issue 状態 enum、単一書き手制約
- integrity checker skill（自己ホストリポジトリ固有）: E4-1 配布依存境界 最終 gate（check_distribution_boundary.ts、single-Issue STEP-3-1 と同一 detector）
