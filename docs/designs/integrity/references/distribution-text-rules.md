---
title: "配布物本文の記述規則と residual 参照の処遇"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/integrity/distribution-boundary.md から参照される詳細仕様（遅延読み込み）。 -->

# 配布物本文の記述規則と residual 参照の処遇

## 配布物本文の記述規則

配布物（配布 command / skill / template / script）の本文・コメント・reference における
記述規則を以下のとおり明文化する。
- 配布対象成果物の本文・コメントへ、producer 側トレーサビリティ metadata（inline ADF-COVERS 宣言、要件行 ID、Decision ID 等の concrete ID を含む）を記載しない。consumer distribution closure 内の producer 側トレーサビリティ metadata は0件とする
- 配布対象成果物の対応関係（REQ / Decision ID との対応）は、producer / project 側の `traceability/` 配下 sidecar のみへ保持する。対応関係を配布物へ投影せず、配布時 strip 処理を前提としない
- 配布物本文は設計契約名、Design 節名、内容説明などの一般化表現で記述する
- docs/ 内部パス参照（docs/designs/、docs/requirements/ 等のパス表記）を配布物へ残さない。
  導入先で解決できない参照は「Design一覧」等の一般名詞表現へ置換する
- 本規則は REQ-029（配布依存境界）および IR-055 の enforcement に接続し、
  違反は配布依存境界検査・IR-055 検査で検出する

distribution purity check は、distribution-bound artifact 内の producer 側トレーサビリティ metadata を例外許容せず検出する。
検出シグナルは distribution-bound テキスト成果物全文に対する ADF-COVERS 宣言マーカー一致とし、役割フィルタやパスフィルタによる例外許容を持たない。
対象は配布テキスト成果物の全種別（command、skill、reference、tool、plugin / hook、template、runtime script、package 付随ファイル、その他 consumer distribution closure に含まれるテキスト成果物）とする。
配布入力となる製品ソース自体を clean な状態で保持し、変換工程を通さない配布形態（link projection を含む）でも同一の clean 状態が維持される。

原本参照の backtick パス運用: 配布 skill 間の原本参照は backtick パスで記述する運用を正とし、Markdown リンクも解決先の実在を検査して扱う。配布境界 checker の concrete path 検証（hits 0 確認）を併記し、backtick パス記述の運用が concrete path 検出の誤検出源にならないことを確認する。

相互参照パス解決可能性検査: 配布物本文内の相互参照パスについて配布レイアウトでの実在解決を検証エンジンの IR ルールとして検査する。検出対象は配布テキスト成果物本文中の backtick 内パス参照（`/` を含み、`{}`、`<…>`、`*` を含まないもの）と Markdown リンク（skill・command・reference 間の原本参照）とする。解決は参照元ファイルの配置位置からの相対解決を第一の解決順、参照元が属する配布単位のルートからの解決を第二の解決順（skill は skill のルート、command 領域とホスト接続領域はそれぞれの領域のルート）、配布先の投影ルートからの解決を第三の解決順（共有スキル入口投影 `.agents/skills/`、接続投影 `.agents/agentdev/`、`.opencode/commands/agentdev/`、`.opencode/tools/agentdev-*/`、`.opencode/plugins/` を配布先の対応する原本の位置へ写像する。自己ホスト copy 投影 `.opencode/skills/repo-*` は `src/common/skills/repo-*` へ写像する（repo-local skill の copy 投影は現行の配置であり、DEC-065 決定3 の copy 投影契約に従う。旧配置の `.opencode/skills/agentdev-*` と `.senpi/skills/agentdev-*` は配置対象外のため写像しない）とし、解決先が 1 つなら合格、0 なら未解決、2 つ以上なら曖昧として違反とする。文脈による緩和は新規の解決規則では用いない。先頭要素が `.agentdev/`、`traceability/` であるパスは利用プロジェクト側の実行時パスとして候補外とする。Markdown リンクは backtick 運用の違反信号とはせず、backtick パスと同じ解決規則で解決先の実在を検査する。原本領域の案内（先頭要素が src/、docs/ であるパス記述）は原本位置の案内記述として解決対象外とし、配布レイアウト内に解決される参照のみを検査する。既存ルールが `.opencode/` 先頭のパスを共通原本の位置へ写像する扱いは、原本位置の案内として残し、新規の解決順には含めない。Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による参照は、所有者表現（Design 名、Skill 名、文書名）で絞った候補集合の中で、実在する文書・ATX 見出し（「第N節」の表現を含む）・Skill ディレクトリ・ファイルの 1 つに解決することを検査し、太字のラベルとリスト項目を節としない。節名は見出しから分類用の装飾（先頭の「公開知識節：」等のラベル、末尾の括弧書き）を除いた名前とし、節名または見出し全体との完全一致を認める。Script の公開操作の実在は検査対象外とする。所有者表現の文法と索引に載せる表記はルール文書が定める。採用根拠は、backtick パス運用の正規化により参照形式が確定し機械検出の入力が安定したこと、配布先での参照破損は consumer 側でしか顕在化しないため公開前の機械検査が唯一の検出経路となることである。checker 実装単位は本節の解決規則に従う。

規則の適用例 (導入時整合検査の機械工程 script 前提検査): installer の導入時整合検査 (check) が機械工程 script へ与える検査入力の REQ 行 ID は、機械工程 script の入力書式契約 (REQ 行 ID の書式) を満たす値の例であり、producer の要件を参照しない。検証専用経路はこの値を引数の書式の照合にのみ用い (定義PR準備の検証専用経路は、入力内の REQ 行 ID の指定同士の一致確認にも用いる)。横断依存検査は宣言された対象要件行を共有領域ファイルの本文に現れる要件行 ID と比較して警告として報告する。いずれも値を要件の実在や配布先の採番へ解決しないため、producer 内部成果物への具体参照への依存 (REQ-029-003) にも、producer 側の採番・構成の前提の埋め込み (REQ-029-014) にも当たらない。本節の規則をこの例へ適用すると次になる。(1) 値は対応関係でも参照でもないため sidecar へ移す対象ではなく、本節の本文・コメントへの concrete ID 非記載の規則 (REQ-029-010。例外なし) に従い、実行時に組み立てる。(2) 組み立てにはサンプル値の書式を書いた template 式を用いる。式が producer 内部へ解決しないことは、利用先が値を要件へ解決しないことによる。検査の例外と個別承認例外は設けない。(3) 具体的な参照を隠す式には当たらない。隠す対象となる具体参照が存在しないためである。

## baseline 運用の撤廃と residual 参照の処遇区分（REQ-010-074/079、Epic #4126 Phase 4）

baseline（IR-059 baseline、NG baseline）による既知違反の免除管理・delta 運用、および個別承認例外（exemptions.json）は撤廃済みである（IR-055・IR-059 の検出器自体は存続。IR-073 のルール登録は DEC-065 により終了済み）。
検出された concrete-id 等の違反は免除せず、検出エントリごとに次の処遇区分で直接修正する。

- **表現是正区分**: 文面が自己完結しており、出典参照の除去または一般化表現への置換で consumer 解決不能性が解消できる参照。配布物本文の記述規則に従い是正する
- **出典移管区分**: 出典明示の情報価値が是正で代替できず、producer 側開発者向けの正規出典として保持する価値がある参照。出典情報の正規保持先は producer 側 traceability/ 配下 sidecar への登録であり、配布物本文へ出典番号を投影しない

配布物本文の記述規則（一般化表現、concrete ID 非記載）が原則である。ルールレベルの許容（generic と template）と誤検出抑制（false-positive suppression、検出器の挙動調整）は baseline 機構と別物として現行どおり維持する。

ID プレースホルダー（IR-{NNNN} 等）の裸出力は、表の根拠列・パターン定義内など正規様式として許容する領域を除外規則で定義する。許容領域の裸出力は unclassified-entry 検出の対象外とする（IR-064 文脈許容様式との連動: ru-batch-20260903）。

配布物本文の記述規則に従わない producer 内部参照の排除（REQ-029-001）と baseline 変更禁止の制約（撤廃済み）に依存する表現は、上記の処遇区分へ読み替える。
