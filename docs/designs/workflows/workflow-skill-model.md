---
title: Workflow Skill Model
status: accepted
created: 2026-08-10
updated: 2026-12-06
---
<!-- ADF-COVERS(design): REQ-125-013 -->
<!-- ADF-COVERS(implementation): REQ-002-001, REQ-002-002, REQ-002-003, REQ-002-004, REQ-002-017, REQ-002-018, REQ-002-034 -->
<!-- ADF-COVERS(implementation): REQ-027-001, REQ-027-002, REQ-027-003 -->
<!-- ADF-COVERS(design): REQ-125-004, REQ-125-005, REQ-125-008, REQ-125-024, REQ-125-025, REQ-125-026 -->
<!-- ADF-COVERS(design): REQ-125-027, REQ-125-028, REQ-125-029, REQ-125-030 -->
<!-- ADF-COVERS(design): REQ-002-001, REQ-027-002 -->

# Workflow Skill Model

## 目的

Command / Workflow Skill / Capability Skill の責務、依存方向、1:N分割基準、配置契約を定義する。
DEC-076（責務3層分化と1:N分割原則）の実装詳細を正規所有する。
本 Design は REQ-027-001 に基づき Capability Skill model（定義・配置・参照契約・1:N分割基準・依存方向）の正規所有者となる。
REQ-027 は境界宣言のみを持ち、本節が詳細実装を正規所有する。

## Command 責務

Command は利用者向け入口、引数の受渡し、Workflow Skill への委譲宣言を正規所有する。入出力契約（入力契約・最終出力）、
利用者から見える重大な副作用・確認境界は正規所有せず、対応する公開 Workflow Skill が正規所有する
（REQ-002-001）。workflow の工程一覧、STEP、内部順序、公開順序の要約を正規所有しない。

- Command が記述するもの: 入口と引数の受渡し、Workflow Skill への委譲宣言
- Command が記述しないもの: 入力契約、最終出力、利用者から見える重大な副作用・確認境界（公開 Workflow Skill が
  正規所有する。Command 単体では契約の全文を確認できない）、工程表、STEP 一覧、公開順序の要約、
  Workflow Skill の内部構造（reference パス、STEP 識別子）、型由来の標準契約（継承により省略）、実装手順
- Command は Workflow Skill 名レベルで委譲し、内部 STEP・reference パスへ依存しない（REQ-002-017 維持）

## Workflow Skill 責務

workflow 実装本体。
SKILL.md = control plane（STEP transition・STEP間参照）、STEP = resume point 単位。
1:1 または 1:N で Command に対応する。
1:N 分割基準: 制御構造に実質差異がある場合に分割評価。
operation 差だけの不必要分割は回避。

Workflow Skill は workflow STEP を所有し、特定 Command の制御構造を持つ（REQ-002-002）。
公開操作に対応する Workflow Skill は、当該公開操作の業務契約（入出力契約、利用者から見える重大な副作用・確認境界）を正規所有する（REQ-002-001）。
対応する Command からの起動と直接起動のいずれでも同一の業務契約が適用される。

### Workflow 型分類と標準構成（STEP model 対象型と対象外型）

Workflow Skill は STEP model の適用有無により次の4型に分類される（REQ-027-003）。

| 型 | 対象 | STEP model | resume point / export / import |
|---|---|---|---|
| 標準型 | req-define、case-open、case-ready、case-revise、case-run、case-close、case-auto、intake-promote、learning-promote、backlog-auto、inspect-docs | 対象 | 持つ（DEC-011）。backlog-auto は backlog-review 工程を、inspect-docs は診断工程と処分工程（inspect-promote）を内部工程として持つ |
| capture-only 型 | なし（型の定義は維持する） | 対象外 | 持たない。工程は逐次実行し、中断時は先頭から再実行する。intake capture 前段処理は intake-promote 内部 workflow の入力経路であり、単独 command としては存在しない |
| read-only-diagnostic 型 | なし（型の定義は維持する） | 対象外 | 持たない。工程一覧のラベルは順序ラベルであり、中断時は先頭から再実行する |
| 対話操作完結型 | issue、migrate | 対象外 | 持たない。各操作が1完結単位であり、追跡Issue自体が durable state（管理単位・永続状態）であるため、中断時は同一指示から再実行して現在状態を再構成できる。migrate の移行操作は1完結単位であり、移行の実態（.agentdev/ 配下の配置）が durable state であるため、中断後の同一要求再実行では実在配置の再観測から現状を再構成する |

read-only-diagnostic 型の SKILL.md、および標準型の Workflow Skill が持つ読み取りと診断結果の出力に限定する工程（inspect-docs の診断工程。skill 構造診断（inspect-skills）はその工程内の診断単位であり、独立の節構成は持たない）は、次の標準セクション構成を工程単位で持つ。

1. 型判定節（read-only-diagnostic 型の SKILL.md は read-only-diagnostic 型である旨と、STEP model 対象外である旨を、標準型内の工程は読み取りと診断結果の出力に限定する工程である旨と STEP model 対象外である旨を宣言する）
2. 工程一覧（STEP ラベルは順序ラベルであり resume point ではない旨の宣言を伴う）
3. 冪等性の根拠（診断が読み取りと検出事項ファイル生成のみの副作用であり、中断時は先頭から再実行できる根拠）
4. 終了条件（termination）

capture-only 型も同様に型判定節と工程一覧を持ち、保存専用 workflow であることを宣言する。
対話操作完結型も同様に型判定節と工程一覧を持ち、対話操作完結型（STEP model 対象外）であることを宣言する。

### 1:N 分割基準の適用実例（case-run）

case-run は単一 Issue 実行へ収斂しており、Wave 実行制御（Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動）は case-auto の orchestration stage 3 が単一所有する（REQ-031-015、DEC-075）。


1:N 分割基準自体（制御構造の実質差異による分離）は維持され、本節は実例の記述を上記へ差し替えたものである。

### workflow skill 本文における内蔵ツール使用規律（RU-0162）

各 workflow skill の本文と references は、ファイル検索・内容検索・ディレクトリ列挙を bash 内蔵コマンド（grep、ls 等）で実行する指示を標準手順として含めず、実行基盤の内蔵ツール（ファイル検索、内容検索、読み取り）の使用を明記する。bash 実行が本来必要な処理（script 呼び出し、git 操作等）は本規律の対象外とする。機械工程の script 呼び出し契約（各 command Design の RU-0162 節）への移行後も、残余の探索・読取手順に本規律を適用する。

## Capability Skill 責務

複数workflow で共通する能力を一次情報として所有する。
workflow 固有STEP から横断抽出し、workflow 制御構造を持たない（REQ-002-003、REQ-027-001、DEC-076）。

Capability Skill は workflow STEP を所有しない。
各 Workflow Skill が所有する STEP から名レベルで参照される宣言的定義と判断基準を提供する。決定的処理は script / Custom Tool として公開され、参照される（DEC-073）。

### Capability Skill の判定基準

ある skill が以下の3要件を全て満たす場合、Capability Skill として分類する。

1. **workflow STEP 非所有**: workflow の STEP transition、resume point、control plane を所有しない
2. **複数 workflow からの参照**: 2つ以上の Workflow Skill から参照される、または参照予定である
3. **workflow 制御構造からの分離**: workflow 制御（STEP 順序、分岐、停止条件）から独立して記述できる能力である

要件 1 は Workflow Skill との区別（REQ-002-018）を担保する。
要件 2 は1Workflow で完結する能力を Workflow Skill 内 `references/` 配下へ配置する基準との区別を担保する。
要件 3 は workflow 制御と混在しない単一責務境界を担保する。
3要件を満たす場合でも、特定の workflow 系の入力経路または実行機構の一部として成立し、単独の制御構造を持たない能力は、Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置する（REQ-002-003、REQ-027-001。「Capability Skill と Workflow Skill の責務境界」節の「Workflow Skill の公開知識節」）。この例外は、複数の Workflow Skill または Capability Skill から名レベルで参照される公開知識節として当該 Workflow Skill が提供することを前提とし、1Workflow で完結する能力を Workflow Skill 内 `references/` 配下へ配置する基準を替えるものではない。
要件 3 への照合にあたり、当該能力が閉じた意味評価・開いた推論として所有すべき判断（判断方法3分類の正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）のいずれにも該当しない場合、その能力は決定的処理側（script / Custom Tool）または知識提供層（[../foundations/responsibility-boundaries.md](../foundations/responsibility-boundaries.md)）への配置を検討する（新要件は設けない。語彙の正典は DEC-048 と同 Design「v4 責務分類語彙の後継」節が所有する）。

### Capability Skill の配置と命名

- **配置**: `src/common/skills/agentdev-*/` 配下（REQ-002-008、REQ-002-019）
- **原本と投影**: 原本は `src/common/skills/`、実行時投影先はスキルの入口投影 `.agents/skills/`（OpenCode の接続投影は `.opencode/`。REQ-002-007。配備形態の正は DEC-049）
- **命名**: `agentdev-{機能領域名}` 形式を推奨する。`agentdev-workflow-*` プレフィックスは Capability Skill にも残存する（後述「workflow-* プレフィックスを持つ Capability Skill 的スキル」）。Workflow/Capability 区別は命名ではなく本節の判定基準に基づく。新規作成は機能領域名（`req-*`、`spec-*`、`intake-*`、`learning-*`、`git-*`、`gh-*`、`quality-gates` 等）を推奨する

### Capability Skill の参照契約（過剰共通 reference 化の回避）

Workflow Skill は Capability Skill を**名レベルで参照**する（REQ-002-017）。
Capability Skill の内部構造（`references/` 配下のファイル、`scripts/` 配下、protocol 名、Step 名、Section 名、見出し名）へ**直接依存しない**。

この制約は、workflow 固有STEP が過剰に共通 reference を import することを回避する（REQ-027-001）。
workflow 側は Capability Skill 名とその用途のみを知り、Capability Skill 内部の再構成は Capability Skill 側へ委ねる。

許容される参照:

- Capability Skill 名（`agentdev-req-file-manager` 等）と USE FOR に基づく起動
- Capability Skill の公開操作契約（入力、出力、停止条件）の参照

禁止される参照:

- Capability Skill の `references/*.md` 内部パスへの直接依存
- Capability Skill 内部の見出し、セクション、テーブル名への直接依存
- Capability Skill 間の内部構造結合（Capability Skill 間も名レベル参照）

Workflow Skill は主要 Capability Skill 連携セクション（`## 主要 Capability Skill 連携` 等）を通じて参照先 Capability Skill 名とその用途を公開する。
このセクションは名レベル参照契約の履行証拠となる。

### Capability Skill 間の依存

Capability Skill 同士の依存も名レベル参照とし、循環依存を禁止する。
複数 Capability Skill を協調させる workflow は Workflow Skill 側が制御する。
Capability Skill は他 Capability Skill を直接呼び出さず、呼出元 Workflow Skill が協調順序を決定する。

## Capability Skill と Workflow Skill の責務境界（REQ-002-018）

Capability Skill と Workflow Skill は異なる責務境界・判断モデルを持ち、同一 skill として混在させない（REQ-002-003、REQ-002-018）。

| 側面 | Workflow Skill | Capability Skill |
|---|---|---|
| workflow STEP | 所有する（resume point、control plane） | 所有しない |
| 対応 Command | 1:1 または 1:N | N:N（複数 Workflow Skill から参照） |
| 制御構造 | STEP 順序、分岐、停止条件 | なし（宣言的定義、判断基準。決定的処理は script/Tool として参照） |
| 責務境界 | 特定 workflow の実装本体 | 複数 workflow 共通能力 |
| 判断モデル | workflow 状態遷移に基づく制御判断 | 宣言的ルール、分類基準（決定的変換は script/Tool 参照） |

1つの skill が両側面を持つ場合、責務境界を明示的に分離し、2つの skill へ分割する。ただし、同一の workflow 系に属する内部工程と、他の Workflow Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して Workflow Skill 内に併せ持つ場合は分割の対象外とする（「Workflow Skill の公開知識節」節、REQ-002-003）。
新規に作成する skill は作成時にどちらの層へ属するかを判定基準（「Capability Skill の判定基準」節）に照らして確定する。

### Workflow Skill の公開知識節（REQ-002-003）

Workflow Skill は、同一の workflow 系に属する内部工程と、他の Workflow Skill または Capability Skill から名レベルで参照される公開知識を、節単位で責務境界と判断モデルを明示して併せ持つことができる（REQ-002-003 の例外）。

公開知識節は workflow STEP を持たず、宣言的定義と判断基準のみを持つ。制御構造（STEP 順序、分岐、停止条件）を持つ部分は公開知識節に含めず、内部工程として区分する。

内部工程は同じ Workflow Skill の SKILL.md または references/ 配下に工程別の節として配置し、開始条件、入出力、停止条件を工程単位で宣言する。同じ Workflow Skill 内の工程間の委譲も名レベルで行い、呼出側の工程は委譲先工程の内部構造に依存しない。

節を追加する Workflow Skill は、節の先頭にその節が公開知識節（STEP を持たない）か内部工程（STEP を持つ）かの別と、担当する workflow 名を宣言する。SKILL.md の USE FOR / DO NOT USE FOR は併せ持つ節の責務境界と矛盾しない（REQ-002-018）。DO NOT USE FOR の単独起動防止のトリガー項は workflow 本体（内部工程）の起動に限定し、公開知識節への参照とコマンドを持たない会話経由の入口は USE FOR に宣言する。

参照元の Workflow Skill と Capability Skill は、公開知識節と内部工程を提供する Workflow Skill の名前と用途のみを知り、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ直接依存しない（REQ-002-017。Capability Skill の参照契約と同じ拘束力を持つ）。

Capability Skill の判定基準のうち「複数 workflow からの参照」を満たす能力であっても、特定の workflow 系の入力経路または実行機構の一部として成立し、単独の制御構造を持たない能力は、Capability Skill として抽出せず、当該 Workflow Skill の公開知識節または内部工程として配置する（REQ-027-001 の例外。「Capability Skill の判定基準」節）。

### Workflow / Capability 機械分類規則

決定的 checker（check_extensions.ts）が適用する Workflow Skill / Capability Skill の機械判定規則を次の分類表として正規所有する。
checker 実装と本表は同一規則を反映し、乖離は検査で検出対象とする。

| 判定要素 | Workflow Skill | Capability Skill |
|---|---|---|
| workflow STEP の所有 | SKILL.md に STEP 一覧と遷移を記述する | 記述しない（宣言的定義のみ） |
| 対応 Command | dispatch 元 Command を1以上に持つ | 特定 Command 固有の dispatch を持たない |
| 制御構造の記述 | STEP 順序、分岐、停止条件を本文で所有する | workflow 制御構造を本文に持たない |
| 呼称の例外 | なし | `agentdev-workflow-*` プレフィックスの一部スキルは Capability Skill として運用する（「workflow-* プレフィックスを持つ Capability Skill 的スキル」節） |

case-open、case-ready、case-revise、case-run、case-close は内部工程であり（DEC-055）、公開コマンドがなくても Workflow Skill に分類する。

## 決定論的処理との責務接続（DEC-073）

Command / Workflow Skill / Capability Skill の3層構造（DEC-076）を維持したまま、決定的処理を次の責務分離で接続する（DEC-073、REQ-002-035）。意味判断 Skill と決定的処理 code の分類基準（判断方法3分類）の語彙正典は DEC-048 と [../foundations/responsibility-boundaries.md](../foundations/responsibility-boundaries.md)「v4 責務分類語彙の後継」節が所有し、本節は再掲しない。

| 層 | 責務 |
|---|---|
| Command | 利用者向け入口、引数の受渡し、Workflow Skill への委譲（入出力契約・確認境界は Workflow Skill が正規所有） |
| Workflow Skill | 処理手順、分岐、停止条件、処理手順上の状態遷移（STEP model） |
| Capability Skill | 複数の処理手順で共通する判断基準・能力（宣言的ルール、分類基準） |
| 決定論的処理 | 規則に基づき一意に判定・変換できるテスト可能な処理（採番、整合性検査、見出し検索等） |

- Capability Skill は決定論的処理の公開操作契約を参照できる（例: `agentdev-artifact-validation` の公開検証契約、`agentdev-req-file-manager` の採番スクリプト）。決定的処理の実体は script / Custom Tool として公開・参照され、workflow の処理順序、分岐、停止条件の移管は行わず、それらは Workflow Skill が所有したまま参照する。
- 決定論的処理は既存の script 種別（決定的でテスト可能な実行ロジック、`scripts/` 配下の TypeScript、I/O 契約: argv/stdin → stdout JSON）へ接続し、新たな層や成果物種別を導入しない。決定論的に処理できる事項を理由なく LLM の推論だけへ委ねない（REQ-002-035）。

## Capability Skill 横断抽出（DEC-076 Inventory に基づく）

DEC-076 の Workflow Architecture Inventory が Capability Skill 横断抽出候補を裏付ける（AG-001）。
本節は候補の分類と既存 Capability Skill との対応を正規所有する。

### 共通 Capability 領域と既存 Capability Skill

複数 workflow 共通能力は既存 Capability Skill として既に集約されている領域が大半である。
新規 Capability Skill 抽出を検討する前に、既存 Capability Skill の再利用を優先する。

| 共通領域 | 既存 Capability Skill | 利用 Workflow Skill |
|---|---|---|
| git worktree 並列実行安全ステージング | `agentdev-git-worktree` | case-open、case-close、case-auto、case-run |
| project extension 読込（5セクション、fail-open） | `agentdev-project-extensions` | 全 Workflow Skill |
| commit message 規約 | `agentdev-workflow-lifecycle` | case-close、case-run を含む全 commit 発行 workflow |
| REQ/Decision ファイル管理 | `agentdev-req-file-manager`、`agentdev-decision-file-manager` | case-open、case-close（RU 削除、Form Zero）、req-define、case-ready、case-revise（Definition 保存内部責務） |
| Design ファイル管理 | `agentdev-design-file-manager` | case-close（Design status 昇格）、case-ready、case-revise（Design 保存内部責務） |
| 決定的検証スクリプト | `agentdev-artifact-validation` | Definition 保存 / Design 保存内部責務、inspect-docs を含む品質検証 workflow |
| GitHub I/O（Issue/PR 操作） | Custom Tool `agentdev_gh`（Tool 操作契約。Capability Skill ではなく、正規 Design は responsibilities/custom-tool-contracts.md） | 全 GitHub 操作を行う workflow |
| Issue 操作の安全手続き | `agentdev-issue-management` | case-open、case-ready、case-revise、case-close |
| Epic 進捗・Wave 構成 | `agentdev-epic-tracker` | case-open、case-close、case-auto |
| 品質ゲート | `agentdev-quality-gates` | case-open（QG-2）、case-close（QG-4）、req-define |
| Capture 境界・学び検知 | `agentdev-workflow-intake-promote`、`agentdev-workflow-learning-promote`（公開知識節） | case-close、case-auto、intake-from-github、intake-promote |
| 対論型レビュー | `agentdev-adversarial-review` | req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run の実行担当サブエージェント委譲内（7呼出元）。case-auto は停止伝播のみ受領 |
| case-run 実行担当サブエージェント委譲契約 | `agentdev-workflow-case-run`（内部工程の委譲契約） | case-run、case-auto |
| 要件分析の品質基準 | `agentdev-workflow-req-define`（公開知識節） | req-define、agentdev-quality-gates（QG-1） |
| REQ 構造診断・docs 横断診断 | `agentdev-workflow-inspect-docs`（公開知識節） | inspect-docs の診断工程、req-define（REQ 構造診断の SPLIT 観点） |

公開知識節・内部工程を提供元に持つ行は Capability Skill ではなく、Workflow Skill が公開知識節または内部工程として提供する能力である（「Workflow Skill の公開知識節」節）。

### workflow-* プレフィックスを持つ Capability Skill 的スキル

以下のスキルは `agentdev-workflow-*` プレフィックスを持つが、実態は Capability Skill の判定基準（workflow STEP 非所有、複数 workflow からの参照、workflow 制御構造からの分離）を満たす。
各スキルは本文で「本スキル自身は workflow STEP を所有せず、各 command の Workflow Skill が所有する STEP から参照される」と宣言する。
現行のスキル名を維持し、Capability Skill として運用する。

| スキル | 提供能力 | 参照元 Workflow Skill |
|---|---|---|
| `agentdev-workflow-lifecycle` | work_type/scale 判定、SSoT 遷移、上位引き継ぎ停止判定、review NG 時の次コマンド推論、拒否タイプ分類 | req-define、case-open、case-revise、case-run、case-close、case-auto |
| `agentdev-workflow-templates` | Issue/PR/comment template 選定とセクション規約 | case-open、case-ready、case-revise、case-close |

## 依存方向

Command → Workflow Skill（名レベル参照）→ STEP reference（references/ 配下）。
Workflow Skill → Capability Skill（名レベル参照）。
Workflow Skill → 他の Workflow Skill の公開知識節・内部工程（名レベル参照。節の内部構造には依存しない）。
循環依存禁止。委譲で呼出元と実行を担う側になる Workflow Skill 間の往復参照（呼出元が実行を委譲し、実行を担う側が呼出元の再開契約を参照するもの）は循環依存の集計から除外する。Capability Skill が Workflow Skill を参照し、その Workflow Skill の公開知識節を同じ Capability Skill が参照する往復も循環依存の集計から除外する。他の Workflow Skill の references/ 内部への相対リンクは置かない。
Capability Skill → Capability Skill（名レベル参照、循環依存禁止）。
Capability Skill → Workflow Skill の公開知識節（名レベル参照。節の内部構造には依存しない）。
backlog-auto が工程を委譲・接続する inspect-docs、req-define、learning-promote から backlog-auto の公開知識節へ、プロジェクト知識の保存先を特定するためだけに置く名レベル参照は、実行の循環ではない。この参照はスキルごとに 1 本、計 3 本とし、同じ目的の言及はまとめて数える。参照は読み取りのみで、再起動や再委譲を起こさない。この 3 本以外の Workflow Skill 間の往復参照には、循環依存の禁止とこの節の除外の規定が適用される。

## soft guard の二層様式

Workflow Skill の単独起動防止（soft guard）は OpenCode 1.18.15 が skill 直接起動を機械的に防止できないため、宣言による様式で担保する。
guard の適用対象は Workflow Skill の公開性で区分する（REQ-002-001、REQ-027-002）。
公開操作に対応する 9 公開 Workflow Skill（req-define、case-auto、phase-tasks-create、phase-tasks-update、phase-artifacts-update、phase-review、phase-transition、backlog-auto、migrate）は soft guard を持たず、直接起動できる。公開操作の集合の正は正規参照表（src/common/commands/agentdev/README.md）である。
内部 lifecycle 5 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動 3 Workflow Skill（intake-promote、learning-promote、inspect-docs）は単独起動防止の soft guard を維持する。backlog-review は公開 Workflow Skill である backlog-auto の内部工程、inspect-promote は guard を維持する inspect-docs の処分工程であり、いずれも単独で起動できる skill を持たない。両工程に対して新たな guard は設けない。両者は単独で起動できる単位を持たず、guard の目的は構造的に成立する。8 件の列挙の原則は DEC-076 決定5 を部分置換する後継 Decision が所有し、この節は現行の一覧を所有する。
guard を維持する Workflow Skill の実効層は次のとおりである。

| 層 | 実装 | guard 維持 Workflow Skill（8）での実装有無 |
|---|---|---|
| Skill 層 | Workflow Skill description の DO NOT USE FOR に置く簡潔なトリガー項（「単独起動（対応する /agentdev/* コマンド経由で利用すること）」） | guard 維持対象の 8 Workflow Skill で実装（実効の主層） |
| Command 層 | command 定義本文 workflow 節の soft guard 宣言節（grep 可能な `soft guard` マーカー） | guard 維持対象の 8 Workflow Skill は case-auto または backlog-auto が駆動する内部 workflow であり、対応する command 定義本文を持たない。Skill 層のみで実効する |

マーカー語、内部 ID、運用規則の散文は description に置かない。

command 定義本文に宣言節を持たない構成でも Skill 層の DO NOT USE FOR トリガーにより soft guard は実効する。
トリガー項の適用範囲は workflow 本体（内部工程）の起動に限定する。公開知識節への参照、読み取りと診断結果の出力に限定する診断単位の利用、コマンドを持たない会話経由の入口（intake capture、learning capture、skill 構造診断）は単独起動に含めない。該当する Workflow Skill の description は USE FOR に入口を宣言し、DO NOT USE FOR のトリガー項は起動を禁止する工程名で限定する。
Command Design の delegated responsibility 記述は、当該 command の実効層構成（二層または Skill 層のみ）を反映する。

## 実行時 SKILL 本文と条件付き参照

対象の本文は入口判定、必須ステップ順序、禁止事項、停止条件、ゲート条件、詳細参照の発火条件とリンクを保持する。通常経路は SKILL.md 単体で完結させる。例外処理、復旧、詳細例、テンプレート、スキーマ、判定基準を展開するチェック観点は、対応する `references/` に置き、該当時だけ読む。連番による機械的な本文の分割ファイルを新設しない。確率的・単発事象への個別対応はプロンプトに置かない（入口統制、DEC-080）。通常経路の一括読込や参照先への規範の置き忘れを生じさせない。

配布対象文書の行数とサイズの上限による検出は行わない（REQ-125-015）。`lint_skills` は description の個別・集約予算、構造、投影同期と整合性を検査し、個別ファイルの本文サイズの上限は検査しない。全配布 `SKILL.md` に対し、公開節名（B2-1・B2-2）および必須規範を保持したまま `references/` へ詳細手順・長大表を分離する（REQ-125-013）。本文の膨張は推奨しない。

inspect-docs、req-define、backlog-auto、learning-promote の 4 Workflow Skill の配下には、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）、`docs/` またはその配下のパス文字列、連番による機械的な本文の分割ファイルを置かない（REQ-125-027）。Design の規範が必要な場合は配布物の側で完結した本文として書き、Design の文書名・節名・パスには依存しない。4 Workflow Skill は適用プロジェクトの文書の各領域の場所をパス文字列で書かず、次の配置規則で特定する。(1) 要件・Decision・Design の各領域の保存先の正は各ファイル管理 Capability Skill（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`agentdev-design-file-manager`）が持ち、4 Workflow Skill はこれを名レベル参照で受ける。(2) 文書ルートは、`agentdev-req-file-manager` が公開契約で宣言している要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとする。これは、同スキルの保存手順が更新対象とする文書ハブ（同スキルの CREATE / APPEND / UPDATE の定義表ではドキュメントハブ）の親ディレクトリと同じである。ルートの判定に実ファイル探索を使わず、宣言された既定位置を使う。文書ルート配下を診断・探索の対象とするときも同じ定義を使う。文書ルートの定義を各スキルが書く場合は `agentdev-req-file-manager` の宣言への名レベル参照の形で書き、同一規則の重複には数えない。(3) プロジェクト知識領域は文書ルート直下の `knowledge` ディレクトリとする。その配置と保存の契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」が持ち、領域の位置と文書ルートの定義は backlog-auto の SKILL.md のこの節の本文に 1 文で書き、backlog-auto の references/ 配下とほかの節には書かない。ほかのスキルは、プロジェクト知識の保存先を特定するために契約を名前で参照する。(4) 文書ハブは `agentdev-req-file-manager` が SKILL.md とそこから辿れる資料で更新対象として挙げるものを指し、履歴記録領域（Report）は `agentdev-traceability` が SKILL.md とそこから辿れる資料で走査対象から除外する領域として定めるものを指す。4 Workflow Skill がこれらを参照するときは所有スキルの名前と領域名で参照し、資料のパスには依存しない。配置の特定はファイル管理スキルおよび公開知識節の配置契約を再利用して行い、パス文字列を分割したり `docs` の語で書き替えたりして 0 件に見せない。



Design 参照の行き先は次で選ぶ。実行に必須の規範（必須規範、禁止事項、停止条件、HITL 承認境界、Gate レベルの合否基準、取り込み・昇格経路の昇格の入口フィルタ〔Anti-Bloat Gate〕）は、Design が供給されるかどうかによらず同じ挙動になるよう配布物の側で完結した本文として書く。出所の注記や補足説明は削除するか、その言及を除いても配布物だけで実行に必要な規範が失われない範囲で概念名による参照として残す。同一の Design 節を複数の Workflow Skill が参照している規範は、各スキルが各自に取り込まず、所有箇所を 1 つ決めて他は名レベル参照にする。所有箇所は対象 4 スキルの公開知識節に置き、対象 4 スキルの外に所有箇所が要る場合は利用者判断とする。



4 Workflow Skill の references/ は論理的な単位に統合し、統合由来の同一規則の重複を単一化し、一般知識の再記述を置かない（REQ-125-028）。SKILL.md が現在持つ禁止事項・停止条件・HITL 承認境界・Gate レベルの合否基準と、取り込み・昇格経路の昇格の入口フィルタ（Anti-Bloat Gate）を欠落なく保持し、references/ にある項目は SKILL.md か references/ のいずれかに保持する（REQ-125-029）。公開知識節の節名は名レベル参照の識別子であるため、統合に伴う節の改名は公開契約の変更として扱う（「反復規則の共通参照化と参照形式（B2-1・B2-2）」節）。節名にも `docs/` のパス文字列を含めない（REQ-125-027）。Markdown ファイル数の目標は一回限りの到達目標であり、行数・バイト数の上限と恒久的なゲートは設けない（REQ-125-015、REQ-125-030）。

## artifact-contracts.md からの委譲

artifact-contracts.md の肥大化シグナル（500行超）に対応し、Workflow Skill 固有契約は本Design へ委譲する。

## 反復規則の共通参照化と参照形式（B2-1・B2-2）

- 同一規則の文言が複数の command・Workflow Skill・Capability Skill に反復して配置される場合、規則本文の原本を1箇所へ集約できる。集約先は既存の公開契約面（対象ファイル群が参照可能な既存 Capability Skill の公開契約、または既存の共通参照文書）とし、新規の公開コマンド・正規成果物・管理機構を新設しない
- 集約は名レベル参照契約（REQ-002-017、REQ-027-001）と両立する形式で行う。各ファイルは対象範囲と呼出条件と原本への名レベル参照のみを保持し、原本側の skill 内部構造（references 内部パス、見出し、Section 名）へ直接依存しない。原本の配置変更は公開契約の変更として扱う
- 集約対象は反復実体（同一規則の文言複製）に限定し、各工程固有の対象範囲・呼出条件は各ファイルに残す。集約前後で各工程の報告・出力に含まれる要素が同一であることを対比で証明する
- 集約後の参照経路は静的に機械確認する（Command→SKILL.md→references の連鎖）。参照形態が異なる場合は形態ごとに代表的な実行経路を展開して適用を検証し、全経路の通し試験は要求しない
- 配布後の環境で原本が参照先として実際に読み込めること（相対パス解決・配布対象への同梱）を検証する
- 障害対応知識（文字コード破壊・実行形態差等）は docs/knowledge/ を参照先とする条件付き参照へ整理でき、例外回復の規則は必要なときだけ参照される構造にできる。通常工程の常時手順が縮小しても障害時の回復手順へ到達できることを維持する
- B2-1 の集約先選定と節構成の確定（Epic #4026）: 共通報告・Decision・自律確定規則の原本を lifecycle skill（agentdev-workflow-lifecycle）SKILL.md の「共通報告・Decision・自律確定規約（反復規則の単一原本）」節へ集約し、小節4種（完了報告の必須要素 / decision 成果物の役割と基準の優先度への参照 / promote 系操作の自律確定と HITL 境界 / inspect-* コマンド選択 routing）の節構成を確定した。節名は名レベル参照の識別子として使用する公開契約面であり、配置変更は公開契約の変更として扱う
- B2-2 の集約先選定と節構成の確定（Epic #4026）: 文章品質・書込み規則の原本を同一 SKILL.md の「文章品質・書込み規約（反復規則の単一原本）」節へ集約し、小節2種（書込み guard の拒否対象・許可対象と拒否後の回復 / 障害対応知識の条件付き参照）の節構成と集約先選定を確定した。7工程拡張 rules は節名を名レベル参照の識別子として使用する
- gh 書込み guard の拒否対象・許可対象は、原本節の表形式で検出器の実効範囲と一致する運用契約として規定する（B2-2）。guard の lib 実装は検出対象と代表例で文面と一致させ、実装詳細の Design 反映を要求しない
