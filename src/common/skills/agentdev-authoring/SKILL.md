---
name: agentdev-authoring
description: ADF 配布成果物（command、skill、template）の作成・変更・分割・統合に適用する ADF 固有の契約、配置、記述基準を提供する。workflow の工程設計、要件分析、Decision 判断には使用しない。
---

# 配布成果物のオーサリング基準

ADF の配布成果物（command、skill、template）を新規作成、変更、分割、統合する際に適用する ADF 固有の契約、境界、様式を提供する。標準仕様や公式ガイドに由来する一般論は保持せず、ADF 固有の差分のみを記述する。

## 入力

- 作成・変更対象の配布成果物（既存改善または新規）

## 出力

- 記述基準を満たす配布成果物

## 副作用

- `src/common/skills/{skill}/`、`src/common/commands/agentdev/` 配下の更新

## 常に守る不変条件

- skill の frontmatter は `name` と `description` の 2 フィールドのみとする。`name` は YAML スカラーとしてディレクトリ名と同じ値を書き、バッククォートを付与しない。`description` は 3 人称で書く
- command の frontmatter は `description` のみとする。`agent`、`pattern`、`workflow_route`、`branch_type`、`labels` を宣言しない。実行エージェントの固定は harness 側の設定へ委譲する
- ADF 固有の frontmatter フィールドを追加しない。プレースホルダと frontmatter の拡張は harness の仕様に従う
- 参照深度は SKILL.md から 1 階層までとし、300 行超の参照ファイルには目次を付ける
- skill の `references/` には実行時配布物のみを含め、執筆時にだけ参照される資料を含めない

## 配置境界

- 実行時に配布物として読まれるか、執筆時にだけ参照される資料かで配置を判定する。実行時配布物は skill、script、template へ配置し、執筆時にだけ参照される規範は Design、Decision、guide へ配置する
- command 固有の実行手順を skill にせず command に置く。複数 workflow 共通の能力は Capability Skill とし、workflow 固有の工程は Workflow Skill が所有する。両者を同一 skill に混在させない
- command 本文と skill 本文が参照するパスは実行時パス（`.opencode/` 配下）とする。source ツリーのパスは導入先環境に投影されないため、配布物の本文に書かない
- command は Workflow Skill を名レベルで参照し、STEP 内部のパスに直接依存しない。command 固有の Step 番号を skill 側に保持しない
- 参照は実在するパスか概念名で示し、自然言語のラベルだけで参照しない。skill から command を参照するときは Step 番号ではなく概念名を使う

## 配布物ゼロ汚染（配布依存境界）

- 発番済みの識別子（要件行 ID、Decision 番号等）を配布物の本文に書かない。規範を参照する場合は宣言フィールド名または概念名で参照する
- 記載例とサンプルは fenced code block とプレースホルダ表記で書く。プレースホルダは digits を持たないトークンとし、具象の識別子を本文の行内に書かない
- 対応宣言は docs 配下の正規成果物に配置し、配布物の本体には書かない
- project docs の内部パスを固定知識として配布物に直接記述しない。project docs の参照は skill extension に集約する
- 具象 ID の実例が不可欠な場合は、PR 作成の前に配布依存境界の検査を実行し、新規違反 0 件を確認する。配布物を変更する場合は配布依存境界の検査を変更のたびに実行する

## 共通ポリシー識別子

- 複数箇所から参照、検査、強制される共通ポリシーに限り、`POL-` 接頭辞と kebab-case からなる安定した識別子を付ける。意味に基づいて名付け、定義は 1 回だけ行う
- 識別子の定義一覧は `references/common-policy-identifiers.md` が所有する。配布物からは識別子全体をコードスパンで参照する
- command 固有の利用者向け境界には識別子を付けず本文に記述する

## Workflow Skill の単独起動防止トリガー項

- 単独起動を防止すべき Workflow Skill の description の DO NOT USE FOR に置く簡潔なトリガー項: 単独起動（対応する /agentdev/* コマンド経由で利用すること）
- 適用対象は内部 lifecycle 段階の 5 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動の 3 Workflow Skill（inspect-docs、intake-promote、learning-promote）である（backlog-review と inspect-promote は単独で起動できる skill を持たない内部工程のため対象外）。公開操作に対応する 9 Workflow Skill はトリガー項を持たず直接起動できるため適用対象外である。公開操作の集合の正は command README の正規参照表である
- 二層様式の正規所有は workflow-skill-model Design「単独起動防止トリガー項の二層様式」である。description にはトリガー項以外のマーカー語、内部 ID、運用規則の散文を置かない

## skill 記述基準（層1〜3）

### 層1: description のコスト抑制

- description は機能概要とトリガーを伝える最小限の長さとする。編集時の目安は 1〜2 文、120 文字以内とする。単体上限 600 文字（検証不通過）、集約予算は平均 350 文字 × N（N = SKILL.md 実ファイル数、超過時 warn）、OpenCode 仕様上限 1024 文字は検証不通過の安全線とする
- description に運用規則、内部 ID、単独起動防止のマーカー語を含めない。それらは本文または権威文書へ置く

### 層2: 記述の単一所属

- description は skill の役割を 1 文で述べ、発火条件を必要な最小限の長さで続ける。誤トリガー対策が必要な場合に限り DO NOT USE FOR に少数項目を置く。`USE FOR:` / `DO NOT USE FOR:` の記載を必須としない。他 skill の責務一覧を DO NOT USE FOR として列挙しない。経路案内は README 入口表へ集約する
- 本文に `## USE FOR` / `## DO NOT USE FOR` セクションを description と二重に保持しない
- 制約・ガードレールは command か skill のいずれか一方だけが所有する。「詳細は〜参照」の定型はファイル内 1 回まで
- references/ の分割は相互排他または稀にしか併用しない文脈に限る。頻用併用の内容は分割しない。参照選択表の同一行に複数の reference が併記されている状態は頻用併用の信号であり、統合候補として審査する

### 層3: 指示のスタイル

- 工程は前提条件・出力契約・検証基準で記述する。決定論性は検証（QG・validator）で保証する
- 同一スキル内のルールは少数の不変条件へ集約する（目安: 主要不変条件 10 件以内/スキル）
- 否定命令は硬い境界（課金・認証・破壊的操作の禁止等）に限って使う。工程上の選好は肯定形の不変条件で表現する
- harness や実行基盤の責務・既定動作の再説明を配布物に書かない
- Markdown 見出し・表などの構造は維持し、削るのは分量と手続き性とする

## 機械検査

検証不通過: 1024 超過、単体 600 超過、USE FOR 二重保持、description 内マーカー語・内部 ID、簡潔トリガー項欠落、300 行超 references の目次欠落。warn: 集約予算（平均 350×N）超過。実装は lint_skills である。120 文字の目安は機械検査の対象としない。

## テスト対象（プロンプト本文の文言を固定しない）

- テストはコード / CLI の振る舞いと構造不変条件のみを対象とする。SKILL.md や references/ のプロンプト本文の日本語文言を文字列照合で固定する検証を書かない
- 変更により構造不変条件が変わった場合は、構造を固定する契約テストの期待値を更新する
- Workflow Skill の単独起動防止トリガー項など、ハーネスの起動判定が依存する構造要素は構造不変条件として検証できる

## 委譲定義の執筆基準

- command や Workflow Skill がサブエージェントへ委譲する場合、委譲定義は入力、副作用境界、出力契約、capture と引継ぎの 4 必須欄で記述する
- 許可する操作は具体名列挙とし、包括値を用いない。サブエージェントに保存、Issue や PR の更新、commit、push、ユーザー確認を委譲しない
- 中間成果は部分採用、修正、却下の別と却下理由を記録する。Design、REQ、Decision、コードは逐語で置換し、Issue、PR、報告は意味を保った書き直しとする
- command は他 skill の `references/` の内部パスを直接指定せず、skill 名と責務名までで参照する

## command の構成基準

- 最上位の Step は整数のみとし、細分番号（4-1 等）は skill へ置く。`10.5`、`10a` の表記は使わない。保存、commit、push、ユーザー確認を伴う処理は最上位 Step に置く
- 工程の要約は前提条件、出力契約、検証基準を表形式（前得出力検証表）で記述する
- 権威情報源の宣言はコマンド本文に 1 回までとする（dispatch と単独起動防止の宣言節を除く）
- ガードレールは硬い境界と肯定形の不変条件へ分類して集約し、工程上の選好を番号付きで列挙しない
- 要件行には振る舞い、制約、状態のみを書き、Step 番号への参照やコマンド実装の詳細を混入させない
- 完了報告の種別は本文に直接保持せず、種別のパスと選択条件と置換変数のみを保持する
- 共通処理は共通の skill または script に集約する。`references/` を正規のパスとし、`reference/` 等の別名を使わない

## サブエージェント編集安全性

- サブエージェントは worktree の root の外を編集しない。編集前にパスの前置確認とファイルの存在確認を行う
- source path（`src/` 配下）と投影先（`.opencode/` 配下）を区別する

## 文章品質観点（作成時）

skill、command 作成時に次の文章品質観点を検査し、違反を残さない。文章表層品質の判定基準は textlint 共通基盤の規則構成（標準規則とプロジェクト用語 prh 辞書）、契約は配布物の文章品質契約である。

- メタ指示残留: 実行時に意味を持たない LLM 宛指示文を残さない
- 文の完結性: 主述が完結しない文を残さない
- 自然な日本語: 無根拠な英単語混在を行わない。英字は用語政策の許容リストに基づく用語に限る
- 規範関係明示: 「〜を正とする」「〜が正」は規範原本への参照を伴い、定義元・参照元・所有関係のいずれかを一義的に判断できる場合に限り使用する
- 名詞連結: 過長な名詞連結列を残さず、読み手の切れ目を示す
- 条件連結: 1 文に 3 以上の条件節を連結しない

## reference 選択表

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| 共通ポリシー識別子（`POL-`）の付与と定義参照が必要な場合 | [references/common-policy-identifiers.md](references/common-policy-identifiers.md) |
| 委譲定義の最小構成、delegated_check、中間成果基準、verbatim 置換方針、他 Skill 参照境界が必要な場合 | [references/delegation-standards.md](references/delegation-standards.md) |
| 配布成果物の作成・改定時の確認観点（サイズ、責務、正規パス、実行時パス、完了報告種別、語彙境界）が必要な場合 | [references/review-checklist.md](references/review-checklist.md) |
| 実行時パスと source path の対応と OK/NG 例が必要な場合 | [references/runtime-path-rules.md](references/runtime-path-rules.md) |
| 配置判断フロー（Skill/ Script/ Template/ Design/ Decision/ Guide の選択）、スキル粒度と参照妥当性が必要な場合 | [references/placement-and-granularity.md](references/placement-and-granularity.md) |
| 参照記述規則（command→skill、skill→command、規範参照、See Also 記述規約）が必要な場合 | [references/design-principles.md](references/design-principles.md) |
| frontmatter の `name:` 規約（バッククォート禁止）とサブエージェント編集安全性の詳細が必要な場合 | [references/review-protocol.md](references/review-protocol.md) |
| command の構成基準（行数目安、Steps 数目安、Step 表記規則）の詳細が必要な場合 | [references/command-authoring-standards.md](references/command-authoring-standards.md) |

## See Also

- **agentdev-workflow-inspect-docs**: 配布成果物の意味構造診断
- **agentdev-project-extensions**: project docs 参照の集約先
