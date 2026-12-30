# バックログレビュー統合知識の詳細（統合判定と知識処置）

> 本 reference は `agentdev-workflow-backlog-auto` SKILL.md 公開知識節「バックログレビュー統合知識（公開知識節）」の判断基準と詳細構造である。
> 採用済み成果物の判定ロジック、adversarial-review 候補判断と内部手続き、session由来RU の生成形式、プロジェクト知識の保存と backlog 自体の処置の契約を提供する。

## 目次

- バックログレビュー判定ロジック
- adversarial-review 候補判断と内部挿入（backlog-review）
- session由来RU の生成形式
- プロジェクト知識の保存と backlog 自体の処置（backlog-review）
- RU フォーマットと生成の共通制約

## バックログレビュー判定ロジック

採用済み成果物（promoted artifact）の読み込み、分析、統合、分割判定、矛盾検出、RU 生成ロジックを定義する。

### 成果物の読み込み、分析

各 採用済み成果物を読み込み、内容を分析する:

| 項目 | 内容 |
|------|------|
| 成果物パス | 元ファイルパス |
| source type | intake/ learning |
| 主要テーマ | 抽出された主論点 |
| 関連成果物群 | 同一趣旨の可能性がある他の成果物 |

**前工程からの引き継ぎ（upstream handoff）メタデータ付与**: 成果物が AgentDevFlow 本体の不具合、改善点を扱う場合、分析結果に `agentdev_handoff: true` を記録する。判定は `agentdev-workflow-lifecycle` の前工程からの引き継ぎ判定に従う

**暫定分類付与**: 各 RU 候補について extension 経由の document model の文書7分類モデル（REQ、挙動Design、カタログDesign、guide、learning維持、作業記録、対象外）を参照して暫定分類を付与する。
暫定分類は後続 `/agentdev/req-define` の Step 5-2 で最終確定される候補であり、backlog-auto が確定しない。
RU frontmatter の `tentative_classification` フィールドに記録する。

### 統合、分割判定 + depends_on 依存解決 + ユーザー承認

分析結果に基づき、RU への統合、分割を判定し、ユーザーに提示して承認を得る:

- **N:1 統合**: 同一関心領域の複数成果物 → 1 RU
- **1:N 分割**: 1成果物内の複数独立論点 → 複数 RU
- **1:1**: 特別な統合、分割不要

**depends_on 依存解決**:
- RU 間に依存関係がある場合、`depends_on` に RU-ID を指定する
- 依存先 RU が同一バッチ内または既存 RU（`.agentdev/backlog/req-units/`）として存在することを確認
- 循環依存が存在しないことを確認
- 依存順に並べ替え可能であることを確認
- 未解決、循環、同時処理対象外の依存がある場合、当該 RU を処理せず理由を提示

ユーザーの調整指示があれば反映する。

### 矛盾検出 + ユーザー承認

統合対象の成果物間に矛盾がないか確認し、矛盾があればユーザーに委ねる:

| 項目 | 内容 |
|------|------|
| 成果物ペア | `{artifact_A} vs {artifact_B}` |
| 矛盾の内容 | 両立不可能な要求の概要 |
| A の主張 | A の該当記述と要約 |
| B の主張 | B の該当記述と要約 |

矛盾する成果物は RU 化対象から除外し `promoted/` に残置する。
矛盾しない成果物は通常通り処理継続（partial success）。

### RU 生成

ユーザー承認済みの判定結果に基づいて RU を生成する:

1. `.agentdev/backlog/req-units/` が存在しない場合は作成
2. 各 RU について:
  - frontmatter 生成（source_type, generated_by, generated_at, status: draft, depends_on（任意）, tentative_classification, sources）
  - **前工程からの引き継ぎメタデータ転記**: 分析結果に `agentdev_handoff: true` が存在する場合、RU frontmatter に転記する。RU 本文に現在プロジェクトでは実装しない前工程からの引き継ぎ用 RU であることを記載する
  - Sources セクション: 各 source の要点（パススルー禁止）
  - Source Summary セクション: 統合サマリ
  - 統合理由セクション: N:1/1:N の理由
  - 要件化の方向セクション: req-define への推奨方向
3. ファイル名: `RU-{NNNN}.md`（既存ファイルの最大番号 +1 から採番。ただし git 履歴検査を先行させること）
   - **git 履歴検査（採番の前置）**: 採番の前に `git log --all` 相当の履歴走査（`git log --all --diff-filter=AD --name-only -- .agentdev/backlog/req-units/` 等、追加・削除を含む全履歴）で req-units 配下で使用されたことのある番号を収集し、ディレクトリ現状には存在しない消費済み・削除済み番号を含めて使用済み集合とする。提案番号が使用済み集合に衝突する場合は採番せず、次の未使用番号へ進む
   - **履歴検査不能時の fail-closed**: git リポジトリでない、履歴参照コマンドが失敗する等で履歴検査が実行できない環境では、採番を確定せずに停止し、履歴検査不能の理由（実行した手段と失敗内容）を報告する。履歴検査不能を「検査済み（衝突なし）」として扱わない
4. **depends_on 検証**:
  - depends_on 値は RU-ID に限定（採用済み成果物のパス不可）
  - 依存先 RU が存在することを確認
  - 循環依存がないことを確認
  - 依存順に並べ替え可能であることを確認
  - 検証失敗時は当該 RU を生成せず理由を提示

## adversarial-review 候補判断と内部挿入（backlog-review）

backlog-review における adversarial-review の候補判断基準と内部手続きの実行時参照。
共通 caller integration 契約は共通配布 Skill `agentdev-adversarial-review` が正規所有者であり、本節は再定義しない。

### 候補判断基準

review 対象は backlog-review command Step 4（統合・分割判定 + depends_on 依存解決）完了時点の RU 構成案である。
adversarial-review 候補は次のいずれかを満たす RU 構成案を対象とする。

- 複数採用済み成果物を統合する RU（N:1 統合）で、統合理由の妥当性が self-evident でないもの
- 1成果物を複数 RU へ分割する（1:N 分割）で、分割境界の妥当性が self-evident でないもの
- depends_on 依存を含み、依存順序、循環性、並べ替え可能性に判断余地があるもの
- 暫定分類（tentative_classification）が複数候補から迷い得るもの

候補判断基準は review 対象の意味的型を整理する補助情報であり、自動発動の根拠ではない。
発動は default-on であり、skip 条件は backlog-review 経路の正規所有者が明示的かつ判定可能に定める。候補該当の有無は従来フロー維持に影響しない。

### 内部手続き

#### 候補確定位置

RU 構成案は backlog-review command Step 4（統合・分割判定 + depends_on 依存解決）完了時点で確定する。
候補確定前の暫定分類、未解決依存、未確定統合判定は review 対象としない。

#### 呼出タイミング

adversarial-review の呼出は、Step 4 完了後、Step 5（矛盾検出）開始前に挿入する（RU構成→review→承認の順）。
ユーザー承認（STEP-5 承認 / STEP-6 矛盾検出時追加判断）の前に review を実行し、review 結果を踏まえて承認段階へ進む。

#### 矛盾検出への引き渡し

adversarial-review 審議で採用済み成果物間の矛盾が指摘された場合、当該矛盾は前節「矛盾検出 + ユーザー承認」（既存矛盾検出ロジック）へ引き渡す。
adversarial-review 自身は矛盾を自動解決せず、矛盾の判定、partial success 扱い、ユーザー追加判断への委ねは既存矛盾検出ロジックが正である。

### 副作用境界と委譲契約

adversarial-review は共通配布 Skill `agentdev-adversarial-review` の委譲契約における `semantic_review`（書き込み禁止型）として適用する。
許可操作は `read_files`、`inspect_content`、`return_summary`、`return_evidence`、`return_artifact_body_when_requested` に限定し、`file_write`、`issue_pr_update`、`commit`、`push`、`user_confirmation` を forbidden とする。
審議結果は中間成果として呼出元へ返却し、新規正規 artifact を生成しない。

呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し、利用不能を報告した上で従来フローと既存 QG/HITL を維持する。

### accepted finding 反映と再 review

accepted finding の RU 構成案（統合・分割判定、depends_on、暫定分類）への反映は backlog-review command（呼出元）の責務である。
反映後に必要な既存検証（depends_on 再解決、矛盾検出再実行）を行う。
意味内容変更から新たな本質的争点が生じ得る場合のみ再 review を発動でき、新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票を禁止する。

## session由来RU の生成形式

session由来RU（`source_type: chat`、`generated_by: session`）の生成、承認、保存、永続化の契約を本節に自足的に定める。
backlog-review 工程の STEP-7（references/backlog-review-persistence.md）は本節の契約へ委譲して session由来RU を扱う。

### 生成主体と生成時点

- 生成主体: `req-define` 親エージェント（`generation_actor: req-define-parent` または supervisor）
- 生成時点: チャット内合意成立後、req-define 開始前（`generation_stage: pre-req-define`）
- `agreement_confirmed_at` と `generated_at` は ISO 8601 形式とし、`generated_at >= agreement_confirmed_at` を満たすこと
- 保存完了前に req-define を開始しないこと

### 二段階承認

- 第1承認: 論理キー（`logical_key`）で特定したRU案の内容のみを対象とする。採番、保存、commit、push を行わない
- 第2承認: 採番、保存、commit、push を許可する。第1承認のみではファイル作成、commit、push を行わない
- 第1承認記録は対象RUの `logical_key` を列挙する

### 保存先と永続ID

- 保存先: `.agentdev/backlog/req-units/`
- 永続ID: 保存時に既存最大番号+1で割り当て（RU-NNNN 形式）
- 保存後の `depends_on` は RU-ID で記録する

### session 論理URI

- `sources[].type: chat` の場合だけ、`sources[].path` へ `session:...` を解決しない論理URIとして許可する
- `type: chat` 以外の source で `session:...` を使用しない
- `session:...` をファイル取得、URL取得、外部セッション取得の解決処理へ渡さない

### frontmatter 必須フィールド

session由来RU の frontmatter は次を必須とする。

| field | 値 |
|---|---|
| `source_type` | `chat` |
| `generated_by` | `session` |
| `generation_actor` | `req-define-parent` / `supervisor` |
| `agreement_confirmed_at` | ISO 8601 形式の合意成立時刻 |
| `generation_stage` | `pre-req-define` |
| `generated_at` | ISO 8601 形式の生成時刻（`>= agreement_confirmed_at`） |
| `logical_key` | RU を一意に特定する論理キー |
| `tentative_classification` | 既存7値のいずれか（欠落時は生成停止） |
| `agentdev_handoff` | 配布物改善の場合 `true` |
| `depends_on` | 依存先 RU-ID のリスト（保存後） |
| `sources` | `type: chat`、`path: session:...` 形式 |
| `status` | `draft` |

### RU 本文必須8セクション

各RU本文は次の8セクションを必須とする。
session 論理URI の解決なしに後工程が RU 内容を判断できる自足性を保つこと。

1. 目的
2. 対象
3. 対象外
4. 正規所有者とアンカー
5. 依存関係
6. 要件化の方向
7. 決定的受け入れ条件
8. Source Summary

`tentative_classification` は暫定値であり、req-define による最終分類を先取りしない。

## プロジェクト知識の保存と backlog 自体の処置（backlog-review）

backlog-review が promoted artifact を source type に依存しない共通モデルで分析し、プロジェクト知識領域への知識文書保存、重複・陳腐化した知識の削除、現時点で反映不能なものの保留等の backlog 自体の処置を確定する契約である。
本 reference は公開知識節「バックログレビュー統合知識（公開知識節）」の当該契約の詳細であり、プロジェクト知識への直接保存の判定基準と実行境界を提供する。

### 適用対象

- プロジェクト知識領域への知識文書保存へ処置すると判定した採用済み成果物（learning-promote が知識としての保存適否ありと判定して受け渡したものを含む。source type は問わない）を対象とする
- 処置判定の条件に source type を使用しない。intake / learning / inspect 由来を区別せず同一の判定基準を適用する

### backlog 自体の処置と境界

backlog-review が確定するのは、RU 化、プロジェクト知識領域への知識文書保存、重複・陳腐化した知識の削除、現時点で反映不能なものの保留等の backlog 自体の処置である。

| 処置 | 内容 |
|---|---|
| プロジェクト知識の保存 | 利用者承認を経てプロジェクト知識領域へ直接書き込む正規昇華経路。RU 化を経ない |
| 重複・陳腐化した知識の削除 | プロジェクト知識領域の既存知識の操作種別「削除」、および昇華せず廃棄する知識候補の処置 |
| 保留 | 現時点で反映不能なものを昇華・削除せず保留し、次回実行の再評価対象とする |

REQ・Decision・Design 反映、ガードレール移管、Project Extension 接続、通常の Issue による修正等の具体的実現先へのルーティングは learning 由来を含めて行わない。システム変更を必要とするものは RU として req-define へ渡す。source type をルーティング条件にしない。

### プロジェクト知識への直接保存の手順

プロジェクト知識領域への知識文書保存は、利用者承認後に backlog-review が直接実行する正規昇華経路である。指示出力型の処置ではなく、保存までを本工程内で完結させる。
手順は次のとおりである:

1. 知識候補の内容を知識文書契約（1知識1ファイル、kebab-case slug、必須内容5項目）へ整形する
2. 既存のプロジェクト知識領域配下ファイルとの重複・陳腐化を確認し、新規、更新、置換、削除の操作種別を判定する
3. 操作種別ごとの変更内容を利用者へ提示し、承認を得る。承認なしの書き込みは行わない
4. 承認後、プロジェクト知識領域へファイルを書き込み、保存に成功した採用済み成果物を promoted から削除する

プロジェクト知識領域は ADF リポジトリ内の git 管理対象（ドメイン状態の永続化対象）であり、当該書き込みは git 永続化対象の副作用である。保存の実行詳細は `agentdev-workflow-backlog-auto` の backlog-review 工程が所有する。
構造整合性（正規配置、命名、必須内容）は docs-check 系の機械検査が担保し、意味的妥当性は機械で確定しない。
既存 REQ・Decision・Design への反映を含むシステム変更を必要とするものは、要件化の方向に実現の方向を明記した RU 生成により、承認を経た要件化経路（req-define）へ渡す。

### ADF リポジトリ外の project-local 資産

- ADF リポジトリ外の project-local 資産（Project Extension の接続定義等）への昇華は、backlog-review が当該資産を直接書き換えない。処置内容と書き込み先の実行前提を明示した指示を完了報告の出力へ含める
- Project Extension の接続定義は導入プロジェクト側資産である。指示には、書き込み先が導入プロジェクトの git 管理対象パスであること、導入先リポジトリの git 管理（commit / push）を経て変更を永続化するという実行前提を明示する
- project-local 側の資産と workflow の接続は、プロジェクト知識の所有と workflow 利用を正規所有する要件群（`agentdev-req-file-manager` が公開契約で宣言する要件領域に保存）、および extension の発見と読込を提供するスキルが所有する契約に従う。本契約は機構を再定義せず名レベルで参照する

### ユーザー承認境界

- プロジェクト知識の保存を含む RU 以外の処置は RU 生成承認と同じ承認工程で提示し、ユーザーの明示的な承認を経る
- 知識文書の新規、更新、置換、削除はいずれも利用者承認を経る。承認なしのプロジェクト知識領域への書き込みは行わない
- プロジェクト知識の保存を含む RU 以外への昇華も、バックログ統合の要件が正規所有する承認原則に準拠してユーザー承認を経る
- 未承認の処置は実行せず、当該成果物は promoted に残置する

### 成果物ライフサイクル

- プロジェクト知識領域への知識文書保存に成功した採用済み成果物は、RU 生成成功時と同様に promoted から削除する
- RU 化に至らなかった成果物、承認を得られなかった処置の成果物は promoted に残置する
- プロジェクト知識の削除処置は、明示承認を経て実行し、該当採用済み成果物を promoted から削除する（破壊的変更の明示承認に従う）
- 保留の成果物と project-local 資産への昇華指示（指示出力型）の成果物は promoted に残置し、次回 backlog-review 実行の再評価対象とする。learning 側の deferred 管理ファイルは更新しない既存制約を維持する
- 指示出力の実行確認は本契約の対象外である

### プロジェクト知識保存外の知識

- プロジェクト知識領域への知識文書保存にも該当せず、システム変更を必要としない知識は保留として扱い、本契約の判断で新規の文書種別や保管先を導入しない

### 提供側との相互参照

- プロジェクト知識領域の知識文書は直接保存の正規昇華経路を経由して流入し、判断の材料として使われる成長する資産として扱う（プロジェクト知識の所有と workflow 利用を正規所有する要件群の所有面契約）

## RU フォーマットと生成の共通制約

- **RU フォーマット**: RU-*.md の構造（frontmatter: `source_type`, `generated_by`, `generated_at`, `status`, `depends_on`, `tentative_classification`, `sources` / 本文: Sources, Source Summary, 統合理由, 要件化の方向）は公開知識節「バックログレビュー統合知識（公開知識節）」を正とする。`tentative_classification` は extension 経由の document model の文書7分類モデル（REQ、挙動Design、カタログDesign、guide、learning維持、作業記録、対象外）のいずれかを記録する。暫定分類は後続 `/agentdev/req-define` で最終確定される候補であり、本 workflow は確定しない
- **単純コピー禁止**: 採用済み成果物のパススルー（単純コピー）を生成しない。`depends_on` に採用済み成果物パスを指定しない（RU-ID のみ許容）
- **session由来RU**: `source_type: chat` かつ `generated_by: session` の RU は、本ファイル「session由来RU の生成形式」節を正とする（frontmatter 必須フィールド、二段階承認、`agreement_confirmed_at`、session 論理URI、RU 本文必須8セクション、永続ID 採番）。本 workflow は再定義しない
