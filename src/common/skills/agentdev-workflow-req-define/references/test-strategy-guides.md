# test strategy 記述ガイド（test-strategy-guides）

test strategy 策定時の記述基準である。pass_criteria 記述基準と数値閾値策定ガイドを集約する。
pass_criteria は REQ content が pipeline stage によって表現を変えることに起因する QG-4 評価時の食い違いを防ぐ。
数値閾値ガイドは QG-2（`agentdev-quality-gates` references `qg-2-acceptance-criteria-coverage.md`「数値閾値到達可能性検証」（QG-2 観点6））と連動し、req-define から case-open まで一貫した数値閾値運用を担保する。

## 目次

- [pass_criteria 記述基準](#pass_criteria-記述基準)
- [数値閾値策定ガイド](#数値閾値策定ガイド)

## pass_criteria 記述基準

test strategy 策定時に pass_criteria を記述する際の指針である。

### 適用範囲

- test strategy の pass_criteria 策定時
- 複数 REQ にまたがる共通 pass_criteria、変更対象外 REQ 検証の pass_criteria を含む
- 完了条件チェックボックスの記述にも適用可能

数値閾値（LF 数、行数、件数等）の策定は本ファイルの「数値閾値策定ガイド」節を参照。
本節は表現、検証対象の使い分けに限定する。

### 検索型合格条件の解釈注記指針

検索型合格条件（rg 等の検索で合格判定する条件）を作成する際は、REQ 本体の定義行・網羅範囲外領域（履歴記録領域等・完了条件文言に従う領域）を計上対象外とする解釈注記を条件へ事前に含める。解釈注記を欠く検索型条件は、REQ 本体や検証手順そのものへの自己ヒットを不合格として計上し、機械的達成不能となる。対象の範囲（追跡対象全体か、対象の範囲の明示か）と必須の成果物が同じ語を含む場合の扱いを条件の定義時に解決しておく。

### pipeline stage モデル

AgentDevFlow では REQ content が以下の pipeline stage 間で表現を変える:

| pipeline stage | REQ content の表現 |
|---|---|
| draft（壁打ち） | 要件doc 本文、要件テーブル |
| Issue 本文（構造的実行） | Issue 完了条件、要約 REQ 行 |
| PR 本文（レビュー完了） | 実装概要、変更ファイル一覧 |

pass_criteria が特定 stage の文字列表現に依存すると、表現差により他 stage での評価で食い違いが生じる。

### 意味的等価許容

**判定要件**: pass_criteria は以下を満たすことで意味的等価性を担保する:

1. **核心の表現**: 対象 REQ content の核心（対象、状態、振る舞い）を過不足なく表現する
2. **文字列表現の差異許容**: 見出し表記、助詞、句読点、句の順序の差異は意味的等価性を妨げない
3. **識別子一致**: REQ ID、ファイルパス、セクション名等の識別子は一致を必須とする

**記述例**:

```yaml
# ✅ 許容される表現
pass_criteria: |
  pass_criteria 記述基準セクションが追加されていること

# ✅ 許容される表現（表現差異あり、意味的等価）
pass_criteria: |
  「pass_criteria 記述基準」セクションが存在すること

# ❌ 許容されない表現（識別子不一致）
pass_criteria: |
  記述基準セクションが存在すること
  # "pass_criteria" が識別子から外れ、対象セクションが特定できない
```

**QG-4 との連動**: QG-4 は意味的等価性で pass_criteria 充足を判定する（`agentdev-quality-gates` references `qg-4-final-acceptance.md` の QG-4 観点6「test strategy 処理完了」、観点9「識別子中心評価の運用実例集」）。
req-define は意味的等価を許容する表現で pass_criteria を策定することで、QG-4 評価時の食い違いを未然に防ぐ。

### 「存在しないこと」と「変更されていないこと」の使い分け

pass_criteria が「存在」「変更」を検証する場合、対象に応じて表現を使い分ける。
誤用は QG-4 評価で検証不能、または無意味な検証となる。

**使い分け表**:

| pass_criteria 表現 | 適用対象 | 検証方法 | 典型例 |
|---|---|---|---|
| 「存在しないこと」 | 新規作成禁止 | 当該識別子、ファイルが存在しないことを確認（`glob`、`grep` で0件、`test -f` で偽） | 「`REQ-{NNNN}` が存在しないこと」「新規ファイル X が存在しないこと」 |
| 「変更されていないこと」 | 既存 REQ、既存ファイルの変更がないこと | 当該ファイルに diff がないことを確認（`git diff --quiet` で終了コード0） | 「`REQ-{NNNN}` が変更されていないこと」「既存 Design ファイル X が変更されていないこと」 |

**誤用例**:

- ❌「既存 `REQ-{NNNN}` が存在しないこと」
  - 既存 REQ は存在するため、検証が常に偽となり有意でない
  - 意図が「当該 REQ を変更しないこと」であれば「変更されていないこと」を使用する
- ❌「新規ファイル X が変更されていないこと」
  - 存在しないファイルは diff 対象にならない
  - 意図が「X を新規作成しないこと」であれば「存在しないこと」を使用する

**正用例**:

- ✅「新規予定 `REQ-{NNNN}` が存在しないこと」
  - 当該 REQ を新規作成しないことの検証として有意
  - 検証: 要件領域（`agentdev-req-file-manager` が宣言する REQ ファイルの保存先ディレクトリ）配下の REQ-番号.md ファイルが glob で 0 件
- ✅「既存 `REQ-{NNNN}` が変更されていないこと」
  - 既存 REQ に diff がないことの検証として有意
  - 検証: 要件領域配下の REQ-番号.md に対する `git diff --quiet` で終了コード0

### 共通 pass_criteria と正規所有

複数 REQ にまたがる共通 pass_criteria リスク、REQ 個別期待値推奨、変更対象外 REQ 検証の正しい表現、存在確認の使用条件、工程の順序を完了条件に含める場合の条件の選び方の運用基準は test strategy 記述ガイドライン（`agentdev-workflow-templates` が正規所有）に従う。
本節は意味的等価許容、存在確認と diff 確認の使い分けに限定する。

## 数値閾値策定ガイド

test strategy 策定時に完了条件の数値閾値（LF 数、行数、ファイル数、件数等の定量化基準）を設定する際の具体的指針である。

### 適用範囲

- 完了条件、テスト戦略 pass_criteria に数値閾値を設定する場合
- 対象となる数値閾値の例: LF 数、ファイル行数、ファイル数、NG 件数、IR 違反件数、coverage %、実行時間 ms

数値閾値を設定しない完了条件（識別子存在、ファイル存在、定性評価等）は本節の対象外。

### 数値閾値策定プロセス

**Step 1: 対象成果物の同種既存例抽出**

同じ性質の成果物（同じ Design、同じ command、同じ種別のファイル等）で既存のものを抽出する。

- 例: Markdown ファイルの LF 数 → 同ディレクトリの既存 Markdown ファイル群
- 例: command ファイル行数 → `.opencode/commands/agentdev/` 配下の既存 command 群
- 例: NG 件数 → 過去の検出事項データ（`.agentdev/backlog/intake/`、過去 PR 等）

同種例が存在しない場合、類似種別から推定する。
類似すらない場合は本 Step で「閾値設定根拠が薄弱」を明示する。

**Step 2: 実測値の取得**

抽出した同種既存例を実測する。コマンド例:

- LF 数: `wc -l <file>` または `git ls-files 'path/*.md' | xargs wc -l`
- ファイル行数: `wc -l`
- NG 件数: `rg -c '<pattern>' <path>` または integrity check 実行結果
- coverage: coverage tool 実行結果

実測値は中央値、最小値、最大値を把握する。

**Step 3: 対象成果物の自然な構造での到達可能性評価**

実測値の分布と、今回の対象成果物の自然な構造（セクション構成、ファイル構成等）を照合し、設定閾値が到達可能か評価する。

評価観点:

- **構造的要件**: 対象成果物が必要なセクション、要素を含むか（Markdown セクション構造、関数群等）
- **同種例との乖離**: 実測値の中央値と設定閾値の比が異常でないか（10 倍以上等の極端な差）
- **過剰/過小でないか**: 閾値が異常に大きい（意味のない水準）、または異常に小さい（実質的に意味を持たない）

**Step 4: 閾値の記述**

採用した閾値は test strategy の pass_criteria に記述する。
あわせて同種既存例の実測値を参考情報として併記し、設定根拠を明示する。

記述例:

```yaml
- id: `TS-{NNN}`
  target_item: AG-{NNN}
  verification: |
    対象ファイルの LF 数を wc -l で計測する
  pass_criteria: |
    対象ファイルの LF 数が {N} 以上であること
    （参考: 同種既存例 central=O, min=A, max=B）
  on_failure: |
    fix-and-reverify。LF 数が閾値に届かない場合、セクション構造を見直し再計測
```

### 数値閾値設定の失敗パターン

到達可能性検証が欠けていた場合のパターンと対策:

| 失敗パターン | 症状 | 対策 |
|-------------|------|------|
| 根拠なき高閾値 | 同種例の中央値を大きく上回り、自然な構造で到達不能 | 実測値ベースで閾値を再設定 |
| スナップショット誤用 | 過去某時点の実測値を閾値化したが、現在の構造と不整合 | 最新の同種例を再実測 |
| 平均の罠 | 平均値を閾値化したが、外れ値に引っ張られて中央値から乖離 | 中央値（median）ベースを基本 |
| 範囲無視 | 最小値を下回る閾値で実質意味を持たない | min/max/central の3点を把握 |

### traceability 数値期待の増減理由型記述

トレーサビリティ check の件数期待（missing-design、missing-implementation、missing-verification、policy-invalid 等）を完了条件や test strategy の pass_criteria に数値で記述する場合、固定スナップショット値ではなく増減理由型で記述する。REQ 行の追加は、対応宣言（ADF-COVERS 宣言・sidecar 登録）とポリシー登録が揃うまで missing 計上の必然的な増加要因であるため、固定値のみの期待は必然増加を誤検出する。

増減理由型の構成要素:

- **baseline**: 基準時点（基準 commit 等）で計測した件数
- **新規行数**: 当該変更で追加される要件行数（missing 計上の増加要因）
- **宣言解消数**: 当該変更で追加・解消される対応宣言（ADF-COVERS 宣言・sidecar 登録）の件数（missing 計上の減少要因）
- **policy 効果**: トレーサビリティポリシー（検証対応を任意とする要件行の登録）の追加・削除による missing-verification 計上範囲の変化

記述例:

```yaml
- id: `TS-{NNN}`
  target_item: AG-{NNN}
  verification: |
    トレーサビリティ check を実行し件数を確認する
  pass_criteria: |
    policy-invalid 0 件。missing-verification が baseline・新規行数・policy 効果の内訳と整合すること
    （内訳: baseline N 件〔基準 commit {c} 時点〕・新規 REQ 行 M 件・policy 登録により検証対応任意化される行数 K 件）
  on_failure: |
    fix-and-reverify。増減内訳と不整合な場合、対象行・宣言・policy の差分を特定して再計測
```

実際の計測値が期待と乖離した場合は、乖離の内訳（どの要件行・対応宣言・policy 登録の差分によるか）を検証記録に残す。本様式は新規に策定する test strategy への適用であり、既存 Definition（過去 Issue の test strategy）の数値期待を遡って本様式へ書き換えることを要求しない。

### QG-2 観点6 との連動

QG-2（case-open 完了条件網羅性検証）の観点6「数値閾値到達可能性検証」は、本節に従って策定された数値閾値を入力とする。
本節で根拠が不明確な閾値は QG-2 で fail または warn となる。

連動フロー:

```
req-define (本節で数値閾値を策定)
  → case-open Step 2-1 (QG-2 観点6 で到達可能性検証)
    → case-ready (Definition 保存内部責務が test_strategy に数値閾値を保存)
      → case-run (test strategy 項目として検証)
        → case-close (QG-4 で最終確認)
```

## See Also

- `agentdev-quality-gates`（QG-2 観点6 数値閾値到達可能性検証、QG-4 観点8 PR 範囲 vs 全体 判定マトリクス、観点9 識別子中心評価）
- [analysis-viewpoints.md](analysis-viewpoints.md)（検証手段の質基準）
