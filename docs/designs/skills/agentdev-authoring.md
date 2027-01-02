---
title: `agentdev-authoring` Design
status: accepted
created: 2026-12-04
updated: 2027-01-01
---

<!-- ADF-COVERS(implementation): REQ-002-013, REQ-002-014, REQ-002-015 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(verification): REQ-002-004 -->
<!-- ADF-COVERS(design): REQ-002-049, REQ-002-050 -->

# `agentdev-authoring` Design

## 目的

ADF の配布成果物（command、skill、template）を新規作成、変更、分割、統合する際に適用する ADF 固有の契約、境界、様式を提供する知識ベースである。世の中の標準仕様、公式ガイド、モデルが既に保持する一般論の再記述は保持せず、ADF 固有の差分のみを記述する（Delta-Only）。

## 適用対象

- command、Workflow Skill、Capability Skill、template の新規作成、変更、分割、統合
- 配布成果物の frontmatter、配置、参照、委譲定義、完了報告の様式
- 共通ポリシー識別子（`POL-` 接頭辞）の定義と参照
- 配布成果物の記述基準（lint_skills が参照する正典）

## 提供する判断、操作

### frontmatter と命名の規約

- skill の frontmatter は `name` と `description` の 2 フィールドのみとする。`name` は YAML スカラーとしてディレクトリ名と同じ値を書き、バッククォートを付与しない（引用符ごと値として解釈され、ディレクトリ名との不一致を生じるため）。`description` は 3 人称で書く
- command の frontmatter は `description` のみとする。`agent`、`pattern`、`workflow_route`、`branch_type`、`labels` を宣言しない。実行エージェントの固定は harness 側の設定へ委譲する
- ADF 固有の frontmatter フィールドを追加しない。プレースホルダと frontmatter の拡張は harness の仕様に従う

### 配置境界

- 実行時に配布物として読まれるか、執筆時にだけ参照される資料かで配置を判定する。実行時配布物は skill、script、template へ配置し、執筆時にだけ参照される規範は Design、Decision、guide へ配置する
- skill の `references/` には実行時配布物のみを含め、執筆時にだけ参照される資料を含めない
- command 固有の実行手順を skill にせず command に置く。複数 workflow 共通の能力は Capability Skill とし、workflow 固有の工程は Workflow Skill が所有する。両者を同一 skill に混在させない
- command 本文と skill 本文が参照するパスは実行時パス（配布 skill は共有スキル入口投影の `.agents/skills/` 配下、command、tool、plugin は `.opencode/` 配下）とする。source ツリー（`src/` 配下）のパスは導入先環境に投影されないため、配布物の本文に書かない。導入 script が配置しない旧配置（`.opencode/skills/agentdev-*`）のパスは書かない
- command は Workflow Skill を名レベルで参照し、STEP 内部のパスに直接依存しない。command 固有の Step 番号を skill 側に保持しない
- 参照は実在するパスか概念名で示し、自然言語のラベルだけで参照しない。skill から command を参照するときは Step 番号ではなく概念名を使う

#### 他 skill の references/ 内部へのパスと削除時の検索
- command と skill の本文は、他 skill の `references/` 内部へのパスを書かない。他 skill は skill 名と責務名までで参照し、必要な references の読込判断は参照先の skill に委ねる。skill 自身が自分の `references/` を案内する形式はこの制限の対象外とする。違反は検証エンジンの参照実在検査が検出する
- 配布物の分割・統合・移動でファイルを削除する手順は、削除・移動するパスを全配布物（command、SKILL.md、`references/`）から検索し、残る参照を同じ変更で解消してから削除する

### 配布物ゼロ汚染（配布依存境界）

- 発番済みの識別子（要件行 ID、Decision 番号等）を配布物の本文に書かない。規範を参照する場合は宣言フィールド名または概念名で参照する
- 記載例とサンプルは fenced code block とプレースホルダ表記で書く。プレースホルダは `REQ-{NNNN}-{NNN}`、`TS-{NNN}` のような digits を持たないトークンとし、具象の識別子を本文の行内に書かない
- 検証エンジンの識別子分類規則（プレースホルダ形式は具象 ID として検出しない）は変えない前提の運用規律である
- ADF-COVERS 対応宣言は docs 配下の正規成果物に配置し、配布物の本体には書かない
- 配布物の本文と references に `docs/designs/**` の内部パスを固定知識として直接記述しない。project docs の参照は skill extension に集約し、その配置と読込契約は project extensions の Design が正規所有する
- 具象 ID の実例が不可欠な場合は、PR 作成の前に配布依存境界の検査（check_distribution_boundary.ts の --root <パス> と --profile source）を実行し、新規違反 0 件を確認する
- 公開対象版の release projection に含まれるファイルにも同じ制約を適用する。whole-line 形式の対応宣言コメントは配布依存境界の検査の既存の除外（IR-059）の対象であり、release projection 内での宣言配置を制限しない
- 操作の廃止を伴う Case で test strategy に全文検索の対象を定義する際は、repo-local の実体（`.opencode/skills/` 配下の checker やテスト）を検査対象に含めるか否かを明示的に判断する
- 配布物を変更する場合は配布依存境界の検査を変更のたびに実行する

### 共通ポリシー識別子

- 複数箇所から参照、検査、強制される共通ポリシーに限り、`POL-` 接頭辞と kebab-case からなる安定した識別子を付ける。意味に基づいて名付け、定義は 1 回だけ行う
- 識別子の定義一覧は `references/common-policy-identifiers.md` が所有する。配布物からは識別子全体をコードスパンで参照する。定義されていない参照、重複定義、廃止した番号の残存は検証エンジンの規則が検出する
- command 固有の利用者向け境界には識別子を付けず本文に記述する

### Workflow Skill Soft Guard（REQ-027-002）

- 単独起動を防止すべき Workflow Skill の description の DO NOT USE FOR に置く簡潔なトリガー項: 単独起動（対応する /agentdev/* コマンド経由で利用すること）
- 適用対象は内部 lifecycle 段階の 5 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動の 5 Workflow Skill（backlog-review、inspect-docs、inspect-promote、intake-promote、learning-promote）である。公開操作に対応する 9 Workflow Skill は soft guard を持たず直接起動できるため適用対象外である。公開操作の集合の正は正規参照表（src/common/commands/agentdev/README.md）である
- 二層様式の正規所有は workflow-skill-model Design「soft guard の二層様式」である。description には soft guard のマーカー語、内部 ID、運用規則の散文を置かない

### skill 記述基準（層1〜3）

#### 層1: description のコスト抑制

- description は機能概要とトリガーを伝える最小限の長さとする。編集時の目安は 1〜2 文、120 文字以内とする。単体上限 600 文字（検証不通過）、集約予算は平均 350 文字 × N（N = SKILL.md 実ファイル数、超過時 warn）、OpenCode 仕様上限 1024 文字は検証不通過の安全線とする
- description に運用規則、内部 ID、soft guard マーカー語（`soft guard`、`直接起動`）を含めない。それらは本文または権威文書へ置く

#### 層2: 記述の単一所属

- description は skill の役割を 1 文で述べ、発火条件を必要な最小限の長さで続ける。誤トリガー対策が必要な場合に限り DO NOT USE FOR に少数項目を置く。`USE FOR:` / `DO NOT USE FOR:` の記載を必須としない。他スキルの責務一覧を DO NOT USE FOR として列挙しない。経路案内は README 入口表へ集約する
- 本文に `## USE FOR` / `## DO NOT USE FOR` セクションを description と二重に保持しない
- 制約・ガードレールは command か skill のいずれか一方だけが所有する。「詳細は〜参照」の定型はファイル内 1 回まで。機械検査化に必要な例外規則は次のとおり: (1) project extensions 読込の boilerplate 行（5セクション読み込み手順の定型参照行）は消費対象、(2) project-extensions スキル本文の定義言及（extension 機構そのものの説明としての参照）は例外扱いとする
- references/ の分割は相互排他または稀にしか併用しない文脈に限る。頻用併用の内容は分割しない。300 行超の参照ファイルは目次を付ける
- 頻用併用信号規則: 参照選択表の同一行に複数の reference が併記されている状態は頻用併用の信号であり、統合候補として審査する。併記が常態化する場合は当該 references の統合を検討する

#### 層3: 指示のスタイル

- 工程は前提条件・出力契約・検証基準で記述する。決定論性は検証（QG・validator）で保証する
- 同一スキル内のルールは少数の不変条件へ集約する（目安: 主要不変条件 10 件以内/スキル、超過時は変換対照表へ例外理由を記録）
- 否定命令は硬い境界（課金・認証・破壊的操作の禁止等）に限って使う。工程上の選好は肯定形の不変条件で表現する
- harness や実行基盤の責務・既定動作の再説明を配布物に書かない
- Markdown 見出し・表などの構造は維持し、削るのは分量と手続き性とする

### 機械検査

検証不通過: 1024 超過、単体 600 超過、USE FOR 二重保持、description 内マーカー語・内部 ID、簡潔トリガー項欠落、300 行超 references の目次欠落。warn: 集約予算（平均 350×N）超過。実装は lint_skills（repo-agentdev-integrity）である。120 文字の目安は機械検査の対象としない。

加えて `AG-006`（スキル文書サイズ予算・肥大化ラチェット）を機械強制する:
- 対象 28 スキルは単一ファイル自己完結（全 `.md` 合計 10,000 B 以下、`references/` ディレクトリ禁止）。
- 全配布スキル Markdown 合計は上限 **`250,000 B`** 以下（違反は hard NG）。

### テスト対象（プロンプト本文の文言を固定しない）

- テストはコード / CLI の振る舞いと構造不変条件のみを対象とする。SKILL.md や references/ のプロンプト本文の日本語文言を文字列照合で固定する検証を書かない
- 記述削減・抽象化・機械的リライトに先立つ固定トークンの事前 grep は行わない。変更により構造不変条件が変わった場合は、構造を固定する契約テストの期待値を更新する
- Workflow Skill の単独起動防止トリガー項など、ハーネスの起動判定が依存する構造要素は構造不変条件として検証できる

### 委譲定義の執筆基準

- command や Workflow Skill がサブエージェントへ委譲する場合、委譲定義は入力、副作用境界、出力契約、capture と引継ぎの 4 必須欄で記述する
- 許可する操作は具体名列挙とし、包括値を用いない。サブエージェントに保存、Issue や PR の更新、commit、push、ユーザー確認を委譲しない
- 中間成果は部分採用、修正、却下の別と却下理由を記録する。Design、REQ、Decision、コードは逐語で置換し、Issue、PR、報告は意味を保った書き直しとする
- 他 skill の `references/` 内部へのパスを書かない規則は「配置境界」節が所有する（command と skill の両方に適用する）
- 委譲時の判断、承認、副作用発動の境界の正規所有は REQ-003、委譲契約の様式の正規所有は delegation-contracts Design であり、本 Design は執筆時の適用のみを記述する

### command の構成基準

- 最上位の Step は整数のみとし、細分番号（4-1 等）は skill へ置く。`10.5`、`10a` の表記は使わない。保存、commit、push、ユーザー確認を伴う処理は最上位 Step に置く
- 工程の要約は前提条件、出力契約、検証基準を表形式（前得出力検証表）で記述する。様式の詳細は本 Design が正規所有する
- 権威情報源の宣言はコマンド本文に 1 回までとする（dispatch と soft guard の宣言節を除く）
- ガードレールは硬い境界と肯定形の不変条件へ分類して集約し、工程上の選好を番号付きで列挙しない
- 要件行には振る舞い、制約、状態のみを書き、Step 番号への参照やコマンド実装の詳細を混入させない
- 完了報告の種別は本文に直接保持せず、種別のパスと選択条件と置換変数のみを保持する
- 共通処理は共通の skill または script に集約する。`references/` を正規のパスとし、`reference/` 等の別名を使わない

### サブエージェント編集安全性

- サブエージェントは worktree の root の外を編集しない。編集前にパスの前置確認とファイルの存在確認を行う
- source path（`src/` 配下）と投影先（`.opencode/` 配下）を区別する

### 文章品質観点（作成時）

skill 作成時に次の文章品質観点を検査し、違反を残さない。文章表層品質の判定基準は各リポジトリの textlint 運用（標準 textlint CLI・.textlintrc）に従い、契約は配布物の文章品質契約 REQ（REQ-053）である。

- メタ指示残留: 実行時に意味を持たない LLM 宛指示文を残さない
- 文の完結性: 主述が完結しない文を残さない
- 自然な日本語: 無根拠な英単語混在を行わない。英字は用語政策の許容リストに基づく用語に限る
- 規範関係明示: 「〜を正とする」「〜が正」は規範原本への参照を伴い、定義元・参照元・所有関係のいずれかを一義的に判断できる場合に限り使用する
- 名詞連結: 過長な名詞連結列を残さず、読み手の切れ目を示す
- 条件連結: 1 文に 3 以上の条件節を連結しない

## 参照する references

- `references/common-policy-identifiers.md`（共通ポリシー識別子の定義一覧。検証エンジンの共通ポリシー識別子の規則が参照する）
- `references/command-authoring-standards.md`（command の構成基準と Step 表記の詳細）
- `references/delegation-standards.md`（委譲定義の執筆基準の詳細）
- `references/review-checklist.md`（配布成果物を変更する際の確認観点）
- `references/placement-and-granularity.md`（配置判断フローと粒度の詳細）
- `references/design-principles.md`（参照記述規則と See Also 記述規約）
- `references/review-protocol.md`（frontmatter の name 規約とサブエージェント編集安全性）
- `references/runtime-path-rules.md`（実行時パスと source path の対応）

## 現在の動作

- ADF 固有の契約、境界、様式のみを記述し、公式ガイドや標準仕様の翻訳・再記述を保持しない
- lint_skills は本 Design の skill 記述基準（層1〜3）と機械検査を正典として参照する
- 共通ポリシー識別子の検査は `references/common-policy-identifiers.md` を定義の実体として参照する

## 対象外

- 一般的な skill、command の執筆方法論（公式ガイドや標準仕様に由来する内容）
- workflow の工程設計、要件分析、Decision 判断（各 Workflow Skill、Capability Skill が担当）
- 個別の実装手順（文字コード、シェル呼出方法、一時ファイル操作は script またはプロジェクト知識が担当）
- 検証エンジンの実装（repo-agentdev-integrity が担当。本 Design は lint_skills が参照する記述基準の正典を提供する）

## 検証観点

- frontmatter と命名の規約に従っているか（lint_skills の frontmatter 検査）
- description が記述基準（層1〜3）に従っているか（単体上限、集約予算、マーカー語、内部 ID、二重保持、簡潔トリガー項）
- 配布物に発番済み識別子や docs 参照が混入していないか（配布依存境界の検査）
- `POL-` 識別子の定義と参照が一意か（検証エンジンの規則による検出）
- references に執筆時にだけ参照される資料が混入していないか

## See Also

- [workflow-skill-model.md](../workflows/workflow-skill-model.md)
- [project-extensions.md](../foundations/project-extensions.md)
- [skill-structure-diagnostics.md](../commands/inspect-docs/references/skill-structure-diagnostics.md)
- REQ-002（配布成果物の責務境界）
