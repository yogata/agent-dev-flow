# `agentdev-artifact-semantics` scripts

成果物の意味と工程別正式確定の決定的判定器。

## 構成

```
scripts/
├── package.json
├── tsconfig.json
├── lib/
│   ├── roles.ts             # 成果物役割（要求・Decision・設計・実装・検証）の決定的判定（宣言優先・配置規約補助・複数役割許容）
│   ├── coverage-report.ts   # agentdev-traceability coverage CLI 出力の消費用型と検証
│   ├── design-basis.ts      # 単一の有効規約解決を消費する設計根拠の構造的判定（欠落検出・妥当性非合格の構造保証）
│   ├── finalization.ts      # 工程別正式確定の構造的成立と証拠一覧の提供（要求充足の別判定）
│   └── cli_utils.ts         # argv 解析、JSON 出力、エラー終了
├── src/
│   ├── classify.ts          # CLI: classify
│   ├── design-basis.ts      # CLI: design-basis
│   └── finalize.ts          # CLI: finalize
└── tests/
    ├── roles.test.ts
    ├── design-basis.test.ts
    └── finalization.test.ts
```

対応宣言（covers）の解析は所有しない。`agentdev-traceability` coverage CLI の出力を
入力として消費する（宣言解析の正規所有者は agentdev-traceability）。
採用規約の解決も所有しない。採用規約機構の解決器（`agentdev-adopted-conventions` の
resolve 公開操作契約）が返す単一の有効規約解決を消費する（解決の正規配置先は
対象 root の `.agentdev/adopted-conventions.yaml`）。

## I/O 契約（共通）

- 入力: argv（`--root` と各操作のパラメータ）
- 出力: stdout に JSON
- エラー: 非ゼロ終了コード + stderr にエラーメッセージ
- 決定性: 同一入力から同一の JSON を返す

## 実行方法

`--root` には検証対象リポジトリのルートを指定する。絶対パスを推奨する。
相対パスは実行時のカレントディレクトリ基準で解決される。

```bash
# 型チェック
bun run tsc --noEmit

# 成果物役割の判定（classify）
bun src/classify.ts --root <repo-root> --files docs/designs/x.md,src/y.ts

# 設計責務判定（design-basis）
# 事前に coverage 報告を生成する
bun ../../agentdev-traceability/scripts/src/coverage.ts --root <repo-root> --req REQ-{NNNN}-{MMM} > /tmp/coverage.json
bun src/design-basis.ts --root <repo-root> --req REQ-{NNNN}-{MMM} --coverage-report-file /tmp/coverage.json

# 工程別正式確定判定（finalize）
# 事前に coverage 報告を生成する
bun ../../agentdev-traceability/scripts/src/coverage.ts --root <repo-root> --artifact <path> > /tmp/coverage.json
bun src/finalize.ts --root <repo-root> --artifact <path> --phase design --upstream REQ-{NNNN}-{MMM} --verification <test.ts> --coverage-report-file /tmp/coverage.json
```

## 判定規約の要点

- 役割判定は成果物の自らの宣言（frontmatter `artifact_roles`）を優先し、宣言が無い
  場合に配置規約の既定役割（要求文書配置 → requirement、Decision 文書配置 →
  decision、Design 文書配置 → design、テスト → verification。各配置の判定は
  producer 側リポジトリの文書種別配置規約に従う）を適用する。
  どちらでも解決できない成果物は unclassified として報告する（誤解決しない）
- 設計根拠判定は coverage 報告の design 宣言を、独立設計書型（Design 文書配置規約に
  従う成果物）と代替成果物型に分類し、単一の有効規約解決の結果に基づいて構造的事実
  （宣言一覧と欠落事実 missingReason）を返す。確定を表す判定値（confirmed）は返さない。
  宣言参照先成果物が実在しない場合、宣言は根拠に数えない。設計妥当性そのものは常に
  `not-evaluated-by-this-tool` を返す（対応宣言の存在を妥当性の合格根拠にしない構造保証）
- 採用規約の解決は単一の有効規約解決である。解決の状態（adopted / transition-default /
  unresolvable）を出力の basis へそのまま投影する。移行期デフォルトは同一の解決手順の
  不在時分支から接続し、現に実効している運用を機械事実（両フラグ true）として反映する。
  解決が判断留保のとき（読取不能、schema 不適合、循環・不正日付・パス脱出の拒否）は
  解決を実行せず、移行期デフォルトへ自動降格せず、構造的な判定も下さない
- 正式確定判定は、成果物実在・工程役割の所有・上流整合（現行要件行の存在+対応宣言）・
  必要な検証の成立という構造的成立と証拠一覧を返す。確定を表す判定値（finalized）は
  返さず、正式確定可否の意味判断は Workflow 側が所有する。後続工程の成果物を要求しない。
  requirementSatisfaction は常に `not-assessed-by-this-tool` を返す
  （正式確定をもって要求充足済みと判定しない構造保証）
- 判定は確定操作を伴わない。本判定器は副作用を持たず、判定の実行によって成果物の
  frontmatter、一覧、索引の状態は変化しない。確定状態の反映は、各成果物種別の既存状態
  規則が定める正規の確定経路（変更駆動では case-close の Design 確定フロー、工程駆動では
  工程駆動モデルが定める確定権限と経路）で行う。機械事実だけを根拠に確定済みと反映しない
- 構造的成立は、上流との内容整合および必要な検証が実際に成立していること（検証実態）を
  評価しない。確定可否の判断では構造的成立と検証実態を区別して評価し、構造的成立または
  資料の存在だけを根拠に正式確定可能と判断しない（内容評価は閉じた意味判断で判定器へ組込まない）
- 判定は工程遷移および工程全体の完了を自動的に認定しない。成果物の確定と
  工程遷移は別々に判定でき、工程遷移は利用者判断による遷移操作で行う

## 採用規約の解決の消費

採用規約の解決は、採用規約機構の解決器が対象 root の正規配置先
（`.agentdev/adopted-conventions.yaml`）から行う単一の有効規約解決である。
本判定器はその解決結果を消費し、独自の解決経路・別フォールバックを持たない。

- 解決の状態は `basis` として出力へそのまま投影する（adopted / transition-default /
  unresolvable。新規の状態値を追加しない）
- 解決が判断留保（unresolvable）のときは、解決を実行せず移行期デフォルトへ自動降格せず、
  構造的な判定も下さない（理由と schema 検査結果を出力し、終了コード 0 で返す）
- 移行期デフォルト（採用宣言不在時）は、現に実効している運用の反映として
  independentDesignRequired: true、alternativeDesignBasisAllowed: true を機械事実とする
- 採用宣言がある場合は、採用された必須成果物の宣言が判定基準の投影になる
  （独立設計書型の必須成果物の有無、それ以外の型の必須成果物の有無）
