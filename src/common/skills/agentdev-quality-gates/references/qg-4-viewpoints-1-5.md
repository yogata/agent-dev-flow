# QG-4 検査観点 1〜5

QG-4 Final Acceptance Gate の v4 Quality モデルへの接続、検査観点 1〜5 の判定基準、完了条件（識別子中心）である。親文書は qg-4-final-acceptance.md である。

## v4 Quality モデルへの接続

本 Gate は ADF v4 Quality モデル（quality-gate-model Design）の lifecycle 級 semantic Gate 群として再導出された QG-4（Final Acceptance）である。
本ファイルの 3 層は同 Design「再導出結果（lifecycle 級 semantic Gate 群）」表の QG-4 行と次のように対応する。

| 層 | 対応内容 |
|---|---|
| Verification Obligation | test strategy 3 要素完全性・リスクから test strategy への投影完全性・正規契約から導出した検証義務の履行確認（検証義務がリポジトリ全体の試験を要求する対象では full integrity suite 受入れ。試験範囲の選択は case-close 実行契約 REQ の最終検証の検証義務に基づく試験範囲選択要件行が所有）・traceability check 前提手順・verify-only 証拠ソース・正規契約からの検証義務導出（判断方法 3 分類・確定権限区分の適用）と完了判定の双方向忠実性・not applicable 根拠確認・完了条件単位の最終評価（証拠の意味対応、全称・不存在条件の反例探索、非循環証拠、反例の対象外化禁止、検証方法弱化禁止、必須未達存在時の close 拒否、親横断義務の Epic/Root 最終終了時評価）（quality-gate-model Design「QG-2 / QG-4 の受け入れ義務保存拡張」節） |
| Verifier | deterministic + semantic |
| Evidence | QG-4 結果コメント・suite 実行ログ・SSoT コメント（機械的証拠） |

- 対象遷移（v4 lifecycle deterministic gate predicate 接続点）: closing 前（子 Issue・Epic・Root Case の close 前）
- 判定値と Gate predicate の写像: `pass`/ `warn` のみ close 可。QG-4 は `partial` を不可として扱い、再判定は当該 close 内で完了させる。写像の正規定義は quality-gate-model Design「判定値と遷移接続」節と [common-gate-contract.md](common-gate-contract.md)「5 概念への写像」を参照する
- 証拠分類の直交: 上表 Evidence の証拠分類（機械的）は Evidence の属性であり、Verifier 分類（deterministic/ semantic）とは直交する。正規定義は quality-gate-model Design「証拠種別と Verifier 分類の直交」節を参照する
- v3 からの処遇: 保持（verify-only closure 証拠ソースと full suite 受入れ基準を維持。同 Design「QG-1〜QG-4 個別処遇対応表」の QG-4 行）
- 責務分界: Gate の意味契約の正は quality-gate-model Design が所有し、full integrity suite 受入れ基準・bun test 正規形・機械受理基準の正規形は本スキル Design（本ファイルおよび references）が原本として保持する（二重管理を行わない）



### 1. 完了条件チェックボックス全達成

Issue 本文の `完了条件` セクションの全チェックボックスが `[x]`（達成）になっているか。

- **fail**: 未達チェックボックス（`- [ ]`）が残る。構造化エラーで停止（case-close の完了条件評価専任責務、`POL-completion-checkbox-single-writer`）。
- **pass**: 全チェックボックスが `[x]`。

#### 達成判定

unchecked 項目を達成判定する。
証拠ソース（コミット、PR、CI 結果等）に基づき、`agentdev-workflow-orchestration` のプロトコルに従い達成可否を判定する。

#### 未達項目の取り扱い

- 達成不可項目 → case-run への差し戻し（case-close の完了条件評価専任責務）。
- 今回の完了条件に含まれる未対応事項を intake に逃がして完了扱いにしない（case-close 不変条件）。
- スコープ外項目は `> ℹ️ 別途確認: {項目名}` 形式に変換（case-run STEP-S5 の責務）。

#### verify-only PR と verify-only closure の証拠ソース契約

完了条件評価の証拠ソースは、変更の有無に応じて次の2経路を区別する。

verify-only PR（実装差分0件、検証のみ）の場合、完了条件評価は PR 本文の verify-only 根拠欄（実装差分を含まない理由、根拠成果物または commit、検証対象、検証結果）を証拠ソースとして認める。
verify-only PR の判定基準（PR 変更ファイル一覧が空配列、根拠欄の記載十分性、受け入れ基準の検証充足）は case-close 側の規則が定め、QG-4 は当該判定を経た PR のみを PASS とする。

verify-only closure（PR も carrier commit も存在しない Issue 完了）の場合、完了条件評価は case-run が記録した SSoT コメント（Issue コメント）の実行コマンド列、検証結果、および実行する検証と実行しない検証の範囲およびその根拠の記載を証拠ソースとして認める。検証義務がリポジトリ全体の試験を要求する場合は integrity suite 全件の結果を含める。変更が存在しないことのみを理由に必要な検証を省略しない。
verify-only closure では SSoT コメントが存在しない場合、または検証結果の記載が欠落する場合は完了扱いとしない。
verify-only closure の判定条件（execution contract での事前確定または実行結果による変更不要確定）は case-run・case-close の各 command Design が定め、QG-4 は当該判定を経た完了のみを PASS とする。

carrier commit（差分捏造）による verify-only PR 作成の禁止は case-run の実行契約（command Design）が所有する規則であり、本 reference は引用形式で言及するにとどめる。
docs_chore 特例フロー（main 直接 commit が存在する PR なし完了）は、直接 commit 内容で QG-4 を検証する別経路であり、verify-only PR・verify-only closure のいずれの証拠ソース契約とも区別する。

### 2. CI 通過確認

PR の CI が全て通過しているか。

- **fail**: CI 失敗。case-run に差し戻し（case-close 前出出力検証表 STEP-4 の検証基準）。
- **partial**: CI 実行中（pending）。CI 完了を待ってから再試行。
- **pass**: CI 全通過。

### 3. docs 整合性（機能追加固有）

機能追加の場合、以下が満たされているか。

- REQ 作成、インデックス記載
- Design 更新
- Decision 作成（必要な場合）
- 関連ドキュメント整合性確認
- README 索引整合性確認

- **warn**: 不足項目がある。不足の原因を分類する（失敗原因分類条項）。証拠不足は証拠再取得、実装不具合・上流成果物の不備は正規所有工程〔case-run 差し戻し、case-close STEP-3 docs 検証・確定〕への処置、人間判断への引き上げ条件（人間判断移行条項、`<foundations/responsibility-boundaries>` Design「人間判断への引き上げ条件」節）に該当する場合のみユーザー判断へ（case-close 不変条件・最終工程の判断権限条項）。
- **pass**: 全て確認済み、または機能追加以外で docs 影響なし。

### 4. 文書分類ポリシー適合

最終ドキュメント状態が document-model Design の Document Classification Policy に適合しているか。

- **warn**: 分類ポリシーとの不適合候補がある。不適合の原因を分類して警告表示し、修正の実行は Gate が所有せず正規所有工程（case-close STEP-3 の docs 検証・確定）へ任せる。人間判断への引き上げ条件に該当する場合のみユーザー判断へ。
- **pass**: 分類ポリシーに適合。

### 5. close 時 Design/ commands/ skills 更新漏れ（局所確認）

今回の変更に伴う更新漏れの局所確認（case-close STEP-3-1）。

- Design 本文と実装の最終矛盾
- command 定義の更新漏れ
- skill 責務境界の変更漏れ

- **warn**: 更新漏れ候補がある。警告表示し、修正の実行は Gate が所有せず正規所有工程（case-close STEP-3 の docs 検証・確定）へ任せる。人間判断への引き上げ条件に該当する場合のみユーザー判断へ。
- **pass**: 更新漏れなし。

> **局所予防の範囲**: この確認は close 時の局所的な漏れ検出であり、inspect-docs workflow（backlog-auto stage 1 駆動）の全体意味レビューの代替ではない。

## 完了条件（識別子中心）

- [ ] `agentdev-workflow-case-run` Workflow Skill（`.agents/skills/agentdev-workflow-case-run/SKILL.md`）に staleness check Step が追加されていること
- [ ] 解消対象の NG 違反が解消されていること
- [ ] IR 違反が 0 件であること（参考: 現行 3 件）
```

**実例2: QG-3 前置 staleness check**

case-run の QG-3 前置 staleness check は完了条件の識別子（ファイルパス、NG ID、IR ID）を入力として、検出時点から起票時点までの状態変動を検出する。
件数（補助値）は変動するため主軸にしない。

**実例3: QG-4 完了条件最終評価**

case-close は完了条件を主評価値（識別子）で最終評価する。
補助値（件数等）は QG-4 観点8「PR 対象範囲 vs 全体 判定マトリクス」に従い全体再評価した最新値を参照する。

判定:

- **pass**: 完了条件が識別子中心で記載され、補助値が補助値として明示されている。
- **warn**: 完了条件が実測値中心で記載されており、識別子ベースの staleness check が困難。可能であれば識別子中心への記載見直しを推奨。
- **N/A**: 完了条件が識別子を含まない性質（例: テキスト品質の主観評価）の場合、本観点は skip する。
