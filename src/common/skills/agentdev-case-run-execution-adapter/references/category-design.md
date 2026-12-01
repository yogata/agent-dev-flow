# 委譲プロトコルと category 設計（category-design）

> 本 reference は references/harness-delegation.md「委譲プロトコルと category 設計」の詳細実装である。

## 委譲プロトコルと category 設計

adapter skill 経由の委譲は、case-run に限らず subagent 委譲する全場面（case-auto/ case-open/ case-run/ case-revise/ case-close）で共通する category 設計と MUST NOT DO 記載の要件に従う（Issue #1538 由来）。
本節は委譲プロトコルと category 設計の関係を整理し、事務的手続きで `unspecified-high` を推奨する根拠を明示する。

### `writing` category の発火スキルとの相互作用

`writing` category は執筆作業（docs 記述、記事・文章の作成、REQ/ Decision/ Design 本文執筆等）を想定した category であり、文章規範等の発火スキルと結合する設計である（文章表層品質の共通検査は textlint 基盤（`agentdev-textlint-guard`）が担う）。
事務的手続きの委譲に `writing` を使用すると、subagent が発火スキルの文書監査・校正的振る舞いに引きずられ、本来責務（Issue 作成、VERIFY、状態遷移等）から逸脱するリスクがある。

Issue #1538 では case-auto から case-open を `category=writing` で委譲した際、subagent が文書監査ファイル生成（`japanese-audit`、`replacement-dictionary` 等、case-open 責務外）と draft 作成（`.agentdev/drafts/` 配下）へ逸脱した。
`category=unspecified-high` と MUST NOT DO 強化プロンプトで解消したが、選定基準が未明文化だったため要件化した。

### 事務的手続きで `unspecified-high` を推奨する根拠

`unspecified-high` は特定の発火スキルと結合しない既定の category であり、事務的手続き（Issue 作成、VERIFY、ラベル設定、状態遷移、コメント追加等）の委譲に適する。理由は以下の通り:

- 発火スキルによる振る舞い誘導が発生しないため、subagent が委譲 prompt の指示通りに事務的手続きへ集中する
- `writing` 等の特定 category と異なり、command 名と category 名の意味的距離が大きくても subagent の振る舞いを誤誘導しない
- 事務的手続きは evidence-backed な成果物（Issue 番号、PR 番号、VERIFY 結果等）が明確であり、特定 category の文脈を必要としない

### category 選定ガイドラインと MUST NOT DO 必須化の適用

adapter skill 経由の委譲（case-run からの実行担当サブエージェント委譲を含む）は、以下を満たす:

- **category 選定**: 委譲先 command の責務と category 名の意味的距離を評価し、誤誘導しない category を選定する。事務的手続きには `unspecified-high` を推奨し、`writing` は執筆作業のみに限定する
- **MUST NOT DO 必須**: 委譲 prompt に MUST NOT DO セクションを必須で記載する。当該 command 責務外のファイル作成、REQ/ Design/ src の直接修正、文書監査の実施、capture 境界を超える `.agentdev/` 直接変更等を列挙する。新規配布物の作成を含む委譲では、配布物の本文・コメントへの producer 側トレーサビリティ metadata（inline ADF-COVERS 宣言、要件行 ID、Decision ID 等の concrete ID）の直書き禁止（対応関係は repository top-level の `traceability/` 配下 sidecar へ登録する作成先規約）を、作成時の予防観点の引き渡しとして MUST NOT DO セクションに含める。予防観点の引き渡しは配布依存境界 checker による事後検知と両立し、検知機構の代替にも検知機構の変更にもしない
- **プロンプトテンプレート**: category 選定基準と MUST NOT DO 記載要件を統合した形式とし、特定 command 名と category 名の意味的距離が大きい場合の注意事項を含む

adapter skill は本要件を宣言的に定義し、case-run からの委譲 prompt 構築時に参照される。
詳細な category 選定ガイドラインは `case-auto.md` の「Subagent 委譲プロトコル」節、MUST NOT DO 記載要件は `agentdev-workflow-orchestration/references/capture-boundaries.md` 参照。
