---
title: "配布依存境界"
status: accepted
created: "2026-08-11"
updated: "2026-12-26"
---
<!-- ADF-COVERS(implementation): REQ-002-027 -->
<!-- ADF-COVERS(implementation): REQ-009-045 -->
<!-- ADF-COVERS(implementation): REQ-029-001, REQ-029-002, REQ-029-003, REQ-029-004, REQ-029-005, REQ-029-006, REQ-029-007, REQ-029-008 -->
<!-- ADF-COVERS(design): REQ-029-010, REQ-029-011 -->
<!-- ADF-COVERS(design): REQ-029-001, REQ-029-002, REQ-029-003, REQ-029-004, REQ-029-005, REQ-029-006, REQ-029-007, REQ-029-008 -->
<!-- ADF-COVERS(design): REQ-031-032 -->
<!-- ADF-COVERS(design): REQ-009-009, REQ-009-045, REQ-050-010 -->

<!-- ADF-COVERS(implementation): REQ-123-003（REQ-123-003 のスリム化編集の実装実体。ハブ化と重複排除・移管済み必須仕様の削除。REQ-123.md 冒頭 inline ADF-COVERS(design) 宣言と REQ-116 型 covers 宣言構成） -->
# 配布依存境界 Design

> **正規所有宣言**: 本 Design は REQ-029 が宣言する意味境界を検証するための意味モデル、分類、検出パイプライン、projection 契約、gate 契約に加え、ユーザーが確定した安定実装契約を一括して正規所有する。
> 関数署名と実装コードは実装詳細として本 Design に含めない。

## 目的

配布依存境界の検証モデルを確立する。正規所有する内容は、producer 内部依存と consumer 解決可能依存の区別、配布テキスト成果物の対象定義、決定的判定と未分類扱い、generic と template の許容、ベースラインと個別承認例外の区別、誤検出の抑制、検査エラーの意味、各 projection の検査契約、最終 gate の契約、公開前検査、安定実装契約である（REQ-029、REQ-010-060、DEC-014）。

## producer と distribution の意味モデル

producer は配布成果物を生成・管理する AgentDevFlow 本体を指す。
distribution は consumer 環境へ配布されるテキスト成果物の集合を指す。
配布成果物は consumer 環境で自己完結して実行されるため、producer 内部の構成体、内部文書、harness 実行制御の詳細に依存して成立してはならない（REQ-029-001）。

依存分類値は次の通り。

- consumer-resolvable（許容）: consumer 環境で runtime 解決可能な参照。
- generic-or-template（許容）: producer 内部へ解決しない汎用参照または template 参照（REQ-029-004）。
- producer-internal（不許容）: consumer 環境に不在の producer 内部成果物への具体参照。
- unclassified（gate-not-passed）: 検査時点で分類不能。検査エラーと同等に gate-not-passed 扱いとする。

## 配布テキスト成果物の対象モデル

境界は Markdown 本文に限定しない（REQ-029-002）。
配布対象のテキスト成果物（command 定義、skill 定義、template、script ソース、附属するテキスト形式の設定や README）すべてへ適用する。
テキストと判定可能な成果物とバイナリと判定される成果物を決定的に区別し、判定不能なエントリは unclassified として gate-not-passed 扱いとする。

配布物の判定基準: 配布物は、導入の公開入口 (installer の公開入口と、その実行時の依存として到達できるテキスト) と、いずれかの導入形態とエージェントの選択で入口として配置される配布単位と、入口から実行時の依存として到達できるテキストである。配布単位と公開入口の内部は tests/ 配下を除き、すべて検査対象に含める。tests/ 配下は、刺激文字列や fixture として配布依存の記述を意図的に持つため、全ての原本領域で同じ規則により検査対象外とする。領域表に現れない領域（`docs/` 配下など）のファイルは、いずれの導入形態でも配置されず、公開入口も配布単位も読まないため、配布物でない。

領域表: 原本の領域、導入形態別の配置先、検査対象の別は次のとおりとする。

| 原本の領域 | 導入形態別の配置先 | 検査対象 |
|---|---|---|
| 公開入口（`scripts/install.ps1` と、その実行依存 `scripts/consumer/common.ps1`、`install-sync-common.ps1`、`distribution-exclusion.ps1`、`src/common/VERSION`） | 配置されない（チェックアウト済みのプラグインリポジトリから導入先で実行される。`src/common/VERSION` は公開入口が実行時に読む配布版マーカーである） | 対象 |
| 共通 command（`src/common/commands/agentdev/`） | OpenCode を選択したとき `.opencode/commands/agentdev/`。Senpi、Codex、Antigravity を選択したとき `.agents/agentdev/common/commands/agentdev/` | 対象 |
| 共通 skill（`src/common/skills/agentdev-*/`） | 選択集合が空でないときは常に `.agents/skills/agentdev-*/` | 対象 |
| 共通 tool（`src/common/tools/agentdev-*/`。Local 実装 `tools/<name>/local/` を含む） | OpenCode を選択したとき `.opencode/tools/agentdev-*/`。Senpi、Codex、Antigravity を選択したとき `.agents/agentdev/common/tools/agentdev-*/`。Local 実装はローカル版の接続先（REQ-009-016） | 対象 |
| guard（`src/common/guards/`） | OpenCode と Senpi の書き込みガードの plugin が import して到達する。Senpi、Codex、Antigravity を選択したときは全体接続により `.agents/agentdev/common/guards/` にも存在する | 対象 |
| OpenCode 接続の plugin 原本（`src/opencode/plugins/agentdev-*/`） | OpenCode を選択したとき `.opencode/plugins/agentdev-*/` | 対象（repo-local plugin は consumer 配布投影の走査対象と監査期待対象から除外） |
| Senpi 接続、Codex 接続、Antigravity 接続（`src/senpi/`、`src/codex/`、`src/antigravity/`） | 各ホストを選択したときに `.agents/agentdev/<ホスト>/` | 対象 |
| 上記に列挙しない `src/common/` 配下の領域（repo-local skill、`src/common/README.md` など） | 入口として配置されず、公開入口も入口も import も読み取りもしない（`src/common/VERSION` は公開入口が実行時に読むため、公開入口の実行依存である）。Senpi、Codex、Antigravity を選択したときは全体接続（`.agents/agentdev/common/`）により導入先に物理的に存在する | 対象外 |

repo-local plugin 原本（除外基準カノンにより consumer 配布全経路から除外される plugin）は、source projection の原本検査対象には含めたまま、consumer 配布投影（link）の走査対象と監査期待対象から除外する。この除外リストは監査期待の独立性予約（I-004）どおり検査側が独立に保持し、除外基準カノンから導出しない。

`.opencode/plugins/` 直下の depth-1 の plugin loader shim は installer が生成する実ファイルであり、原本に対応するファイルを持たないため、領域表の「`.opencode/plugins/agentdev-*/`」には含めない。link profile はこれを走査しない。shim の本文は生成元である公開入口（`scripts/consumer/install-sync-common.ps1`）の検査で被覆する。

検査対象の除外（全ての原本領域の tests/ 配下、repo-local plugin の consumer 配布投影）は配布依存境界検査の走査対象からの除外（3 projection 共通）であり、manifest の監査期待対象（tests を含み、manifest 側は除外しない）には影響しない。除外判定は候補ツリーの原本パス（領域表の原本の領域基準の path segment 一致）で行い、link 投影では配置写像の前の段階で適用する。

3 つの実装の規則: installer の配置列挙、checker の走査列挙、公開前検査の監査期待値（manifest）は、それぞれが領域表の検査対象の領域をすべて含む。公開入口の行は、checker の走査列挙と manifest が含む（installer は配置しない）。3 つは互いを import せず、領域表との一致は領域単位の突合試験（`scripts/self/release/` 配下）で確かめる。試験は領域表の行を本節の表から読み、転記はしない。表が読めない場合は試験を不合格とする。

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

## 候補抽出から決定までのパイプライン

走査契約: checker の走査判定は isDirectory() に加えて isSymbolicLink() を併用し、link profile (`.opencode/**`、`.agents/**` 配下) の junction (directory symlink) をディレクトリとして走査対象に含める。走査の意味論は次のとおりである。(1) junction 経由の走査は link projection の検査であり、参照先 source projection (src 側原本) との重複検出は link profile / source profile の区別表示により回避する。(2) junction 参照先の配布対象外ファイル (テスト・開発用 scripts 等) は link projection の検査対象外とする。(3) 循環参照防止のため走査済み実パスの追跡を行う。(4) source profile の列挙範囲は「配布テキスト成果物の対象モデル」節の領域表の原本の領域 (src/common/commands/agentdev/、src/common/skills/ の agentdev-*、src/common/tools/ の agentdev-*、src/common/guards/、src/opencode/plugins/ の agentdev-*、src/senpi/、src/codex/、src/antigravity/、公開入口の scripts/install.ps1 と scripts/consumer/ 配下の実行依存 3 ファイルと src/common/VERSION) とする。(5) link profile の列挙範囲は同節の領域表の配置先のうち本体リポジトリに存在するもの (.opencode/commands/agentdev/、.agents/skills/ の agentdev-*、.opencode/tools/ の agentdev-*、.opencode/plugins/ の agentdev-*、.agents/agentdev/common/ 配下の commands/agentdev、skills の agentdev-*、tools の agentdev-*、guards、.agents/agentdev/senpi/、.agents/agentdev/codex/、.agents/agentdev/antigravity/) とする。link profile は本体リポジトリの root を指定する場合に限る。導入先では junction の参照先は導入先の root の内側に解決されるが、その root 基準の相対パスが原本の領域に一致しないため checker の除外の判定が働かない。選択ごとの配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う。link profile で配置先の junction がない配置は走査しない。checker は選択を知らず、link profile の合格は配置の完全性を主張しない。(6) `--root` の指定と走査で得た実パスは、同じ規則で正規化してから比較する。両辺を実絶対パスへ解決し (junction を解決する)、区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。root の表記 (絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字) によって検査対象と結果が変わらない。junction の参照先が原本の領域に含まれるかの判定にも同じ比較を使う。(7) junction の参照先の実パスが root 直下の原本の領域に含まれない配置 (判定単位は link profile が列挙する配置先である領域表の配置先ごとの実パスとする。全体接続 (`.agents/agentdev/common/` の `src/common/` への junction) は、その配下の列挙対象の実パスで判定し、接続単位そのものは out-of-area-junction としない)、参照先が存在しないか読めない junction、走査中に読めないディレクトリ、source profile で領域表の検査対象の行の原本の領域にファイルがない場合は、検査を正当に実行できない条件として adapter-failure として報告する (「最終 gate の契約」節)。

検出パイプラインは次の 4 段階で構成する。
各段階で副作用を発生させない。

1. 候補抽出: 配布テキスト成果物から依存候補を抽出する。
2. 解決: 候補を consumer 環境の仮定で解決試行する。
3. 分類: 解決結果に基づき consumer-resolvable、generic-or-template、producer-internal、unclassified のいずれかへ分類する。
4. 決定: 分類結果に基づき gate 合格または gate-not-passed を決定する。


## generic と template 許容

REQ-029-004 が許容する generic および template 参照は、producer 内部へ解決しないことを条件に許容する。
ルールレベルで許容集合を定義し、個別承認例外（individual accepted exception）とは区別する。

## baseline 運用の撤廃と residual 参照の処遇区分（REQ-010-074/079、Epic #4126 Phase 4）

baseline（IR-059 baseline、NG baseline）による既知違反の免除管理・delta 運用、および個別承認例外（exemptions.json）は撤廃済みである（IR-055・IR-059 の検出器自体は存続。IR-073 のルール登録は DEC-065 により終了済み）。
検出された concrete-id 等の違反は免除せず、検出エントリごとに次の処遇区分で直接修正する。

- **表現是正区分**: 文面が自己完結しており、出典参照の除去または一般化表現への置換で consumer 解決不能性が解消できる参照。配布物本文の記述規則に従い是正する
- **出典移管区分**: 出典明示の情報価値が是正で代替できず、producer 側開発者向けの正規出典として保持する価値がある参照。出典情報の正規保持先は producer 側 traceability/ 配下 sidecar への登録であり、配布物本文へ出典番号を投影しない

配布物本文の記述規則（一般化表現、concrete ID 非記載）が原則である。ルールレベルの許容（generic と template）と誤検出抑制（false-positive suppression、検出器の挙動調整）は baseline 機構と別物として現行どおり維持する。

ID プレースホルダー（IR-{NNNN} 等）の裸出力は、表の根拠列・パターン定義内など正規様式として許容する領域を除外規則で定義する。許容領域の裸出力は unclassified-entry 検出の対象外とする（IR-064 文脈許容様式との連動: ru-batch-20260903）。

配布物本文の記述規則に従わない producer 内部参照の排除（REQ-029-001）と baseline 変更禁止の制約（撤廃済み）に依存する表現は、上記の処遇区分へ読み替える。

## 共有 detector の契約

共有 detector は副作用なし（side-effect-free）とし、複数経路から同一入力に対し同一判定を返す（DEC-014）。
detector の判定は保存・完了・release 経路の最終 gate が消費し、書込み前に検出結果を反映する adapter 経路は持たない。
本契約は本 Design が正規所有し、実装詳細は Epic が所有する。

## 検査エラーの意味

検査対象欠落、読込不能、未分類エントリ、adapter 起動失敗などの検査エラーはすべて gate-not-passed として扱う。
clean として通過させない（DEC-014 決定5）。

## projection の分離

次の 3 projection を分離して検査する。

- source projection: 共通原本 src/common/（commands/skills/tools/guards）とホスト接続領域の原本 src/opencode/plugins/、src/senpi/、src/codex/、src/antigravity/、および公開入口（scripts/install.ps1 とその実行依存）。列挙範囲は「配布テキスト成果物の対象モデル」節の領域表に従う。
- link projection: 本体リポジトリのジャンクション配置先（.opencode/** 配下と .agents/** 配下の入口投影・接続投影）。列挙範囲は「配布テキスト成果物の対象モデル」節の領域表に従う。導入先の配置は checker の link profile の対象外とする。導入先の配置は原本と同じ内容を参照するため内容は source projection で被覆され、配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う（DEC-014 決定6）。
- release projection: 公開対象版（公開する tag/commit）の Git tree を一時領域へ具体化した投影。内容は `git archive` と等価であり、producer は ZIP 等の配布アーカイブを生成・管理しない。

いずれかの projection で違反が残存する場合、全体を通過扱いにしない。

trust root / manifest の検証は projection スコープで実施し、projection を区別して扱う（REQ-050-012）。

### 自己ホスト投影対称性検査の機械検査契約（runtime-package-boundary.md から移管〔REQ-123-003〕）

repo-local Plugin の自己ホスト投影対称性検査を機械検査契約として所有する。
- 検査対象: 原本（src/opencode/plugins/ 配下の repo-local Plugin 投影対象構造）と自己ホスト投影（.opencode/plugins/ 配下）の対称性（投影欠落・余剰・shim 内容不一致）
- 検出扱い: 対称性破れは [DIVERGENCE] 相当の検出として docs-check 系検査結果に報告する
- 対称性の契約参照: runtime-package-boundary.md の投影契約、plugin README の配布宣言、self-sync.ps1 の動的列挙の 3 点
- 投影の再同期（self-sync.ps1 再実行）は環境操作であり、検出時の対応は環境操作として完了報告等に実行指示を含める運用とする（検査自体は repo 内で完結する）

## 最終 gate の契約

最終 gate は REQ-010-060 が宣言する ADF 所有の保存・完了・release 経路での最終保証であり、配布依存境界の機械強制の物理ブロックは pre-push の決定論的検証ゲート（repo-agentdev-integrity の 3 検査）が担う。
執筆・編集経路で動作する事前書き込み gate（fail-fast adapter）は持たない。
最終 gate を省略しない。release 経路の最終保証は、公開前の release projection 検査（「公開前検査」節）で実現する。

作成時予防と事後検知の両面運用: 配布物の新規作成を委譲する実行系（case-run の委譲 context）は、
配布物本文の記述規則（concrete-id・ADF-COVERS 宣言の本文直書き禁止、traceability sidecar への対応宣言
登録）を作成時の予防観点として実行担当サブエージェントへ引き渡す。最終 gate
（check_distribution_boundary --profile source 等）は事後検知として両立し、予防観点の引き渡しは
検知機構の代替にも検知機構の変更にもしない（REQ-031-032）。

最終 gate の checker（check_distribution_boundary）の CLI は、検査対象 root を `--root <パス>` で明示指定することを必須とする。`--root` の指定がない場合、`--root` の値が空文字列の場合、定義していないフラグを含む場合、位置引数を含む場合は検査を実行せず終了コード 2 で停止する。位置引数による root 指定と、カレントディレクトリへの黙示的な解決を持たない。公開仕様は `--root <パス>`、`--profile <値>`、`--json` とし、標準 API が受理する `--root=<パス>` 等の形式は公開仕様として保証しない。検査対象が 0 件に解決された場合（zero-targets）は検査を実施していない無効実行であり、合格とも違反検出とも扱わない。検査対象の projection が 0 件の場合は adapter-failure として終了コード 1 で報告し、failures の matched に `zero-targets:<projection>` を示す。除外規則で全件が除かれた場合は unclassified の検出（category は unclassified-entry）として報告し、matched に `[zero-targets:<projection>]` を示す。呼出し側は matched の `zero-targets:` の部分一致で両形式を無効実行として判別し、root と対象を確認して再実行する。引数の形式は checker CLI 冒頭の契約コメントと trusted-distribution-gate の README が出典である。

adapter-failure の対象は、検査対象の projection が 0 件の場合 (`zero-targets:<projection>`) に加え、junction の参照先の実パスが root 直下の原本の領域に含まれない配置 (`out-of-area-junction:<配置パス>`。判定単位は link profile が列挙する配置先である領域表の配置先ごとの実パスとする。全体接続 (`.agents/agentdev/common/` の `src/common/` への junction) は、その配下の列挙対象の実パスで判定し、接続単位そのものは out-of-area-junction としない)、参照先が存在しないか読めない junction (`broken-junction:<配置パス>`)、走査中に読めないディレクトリ (`unreadable-directory:<パス>`)、source profile で領域表の検査対象の行の原本の領域にファイルがない場合 (`missing-original-area:<領域>`) とする。いずれも検査を正当に実行できていない無効実行であり、終了コード 1 で報告し、違反 (concrete-id 等) と区別する。呼出し側は matched のこれらの接頭辞で無効実行を判別し、root と配置を確認して再実行する。link profile で配置先の junction がない配置は走査しない。checker は選択を知らないため、junction の不在を欠落とは扱わず、adapter-failure とはしない。link profile の合格は配置の完全性を主張しない。完全性は installer の check、dry-run、apply と検証エンジンの installed profile が担う。junction の参照先の実パスを解決できないが読める配置は、配置先のパスをそのまま走査し、除外を適用しない。`--root` の指定と走査で得た実パスは同じ規則で正規化して比較する。両辺を実絶対パスへ解決し (junction を解決する)、区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。root の表記 (絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字) によって検査対象と結果が変わらない。subst ドライブやネットワークドライブでは参照先の実パスの表記が root と食い違う場合がある。その場合は検査対象から黙って外れるのではなく out-of-area-junction として拒否され、誤合格とはならない。この性質は比較関数の単体試験で固定し、subst ドライブとネットワークドライブでの実行は測定対象外とする。

## 公開前検査

公開対象版は公開前に検査する。
検査対象は release projection とする（「projection の分離」節）。producer は ZIP 等の配布アーカイブを生成・管理しない。GitHub が自動生成する source archive は producer が生成・管理しない成果物であり、検査対象外とする。
違反が残存する場合は公開に進まず、公開を伴う成功経路を残さない（DEC-014 決定7、REQ-009-045）。

検査は Release 草稿（release_create）の作成後、公開（release_publish）の前に実行し、検査の不合格と検査エラーのいずれも公開を妨げる（fail-closed）。検査の判定条件は信頼済み候補側（trusted-distribution-gate）と統一し、長行、ADF-COVERS 宣言、blob URL、除外後 0 件の通過拒否を共通の判定条件とする。母集団からの除外は、全ての原本領域の tests/ 配下と、「配布テキスト成果物の対象モデル」節が定める repo-local plugin の consumer 配布投影（link）である。除外後の残りの検査対象には、Local 名などを理由とする免除を設けない。検査対象集合を実配布集合と照合し、欠落、余分な配置、内容不一致を個別に検出する。監査期待値（manifest）の対象は、領域表の検査対象の領域と公開入口（bootstrap）である。候補 tree のスクリプトを実行せずに検証する既存の境界を維持する（REQ-099-042）。

## 安定実装契約

ユーザーが本 Design 候補へ配置を確定した安定実装契約。
Epic 実装はこれに従う。
関数署名、実装コード、内部データ表現は実装詳細として本節に含めない。

- 共有 module: 副作用なし（side-effect-free）の canonical detector module は repo-agentdev-integrity 配下が所有する。モジュールパスは `trusted-distribution-gate/distribution-boundary.ts`（src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary.ts）。既存の checker はこの共有 module への adapter となる。
- 配布 manifest の対象: 公開前検査の監査期待値（manifest）の対象は「配布テキスト成果物の対象モデル」節の領域表の検査対象の領域をすべて含み、公開入口（bootstrap）と、公開入口が実行時に読む配布版マーカー（`src/common/VERSION`）を含む（REQ-050-011）。source の対象の prefix と source から link への配置写像は同じ変更単位で更新する。写像のない runtime path は manifest の構築が失敗する。installer の配置列挙、checker の走査列挙、manifest は互いを import せず、領域表との一致は領域単位の突合試験（`scripts/self/release/` 配下）で確かめる。
- 旧名称・旧パス（distribution-boundary-guard、`.opencode/plugins/distribution-boundary-guard.ts`）の残存は IR-055（runtime-unresolved-reference）の検出対象であり、 旧パス対照表（obsolete-vocabulary-map.yaml、削除済み）への登録運用は撤廃済みである。並存禁止は IR-055 の検出と case-close の最終検証で担保する。
- 公開前検査の呼び出し点: release 経路が Release 草稿（release_create）作成後、公開操作（release_publish）の前に、公開対象版の Git OID 指定で `scripts/self/release/trusted-distribution-gate.ps1` を実行し、release projection を検証する。検査が失敗した場合は公開に進まない。
- trust root / protected path と配布 manifest の対象パス: スクリプトパスを契約として保持する検証処理・テストは新構造（scripts/install.ps1、scripts/self-sync.ps1、scripts/consumer/ 配下、scripts/self/ 配下）へ追従させる。trust root / protected path は新しい信頼対象パスを保護し、移動後の旧パスのみを保護する状態にしない。公開入口の実行依存集合（scripts/consumer/common.ps1 等）が配布 manifest 対象に完全に含まれることを検証対象とする。
- trusted-distribution-gate CLI（`trusted-distribution-gate/cli.ts`）の引数構文解析は `node:util.parseArgs` へ移行する。オプション間依存（`--profile release` 時の検査対象指定必須等）の意味検証は ADF 側に残留し、CLI の終了コード・stdout・stderr 契約は変更しない。移行契約の詳細は checker 共通実行契約 Design「再帰ファイル探索と CLI 引数解析の標準API移行」が定める。

## 配布物依存スキルの src 昇格（REQ-002-001/002、v2:ADR-0134）

本節は runtime-package-boundary.md から移管した（REQ-123-003）。
`.opencode/skills/` 配下は既定で git 管理対象外である。配布物が依存するスキルは `src/common/skills/` へ昇格し、配布物の自己完結性（self-contained）を維持する（v2:ADR-0134）。

### 昇格基準

| 区分 | 配置 | git 管理 | 配布 | 根拠 |
|------|------|----------|------|------|
| 配布物依存スキル | `src/common/skills/<name>/` | `src/` 配下で通常トラック | `agentdev-*` グロブ対象外の場合は install script で個別 junction 対象に追加 | v2:ADR-0134 / REQ-002-001 |
| repo-local 専用スキル | `.opencode/skills/repo-*/` | `.gitignore` `repo-*` ホワイトリストでトラック | 配布対象外（REQ-001） | REQ-001 / REQ-002-002 |

昇格判定は「配布物が当該スキルを参照するか否か」で機械的に行い、IR-058 が `git ls-files` 突合とテキスト参照走査で検出する。昇格手順: (1) 配布物から参照を確認、(2) `git mv` で `src/common/skills/<name>/` へ移動、(3) 個別 `.gitignore` トラック行を削除、(4) グロブ対象外の場合は両入口の junction 対象関数に個別追加、(5) consumer 向け推奨 `.gitignore` へ追加、(6) docs-check で IR-016 と IR-058 の NG 0 件を確認。

### 現行の境界

| スキル | 区分 | 備考 |
|--------|------|------|
| `agentdev-*` 配下全件 | 配布物依存 | `src/common/skills/` 配下、`agentdev-*` グロブで自動 junction |
| `repo-agentdev-integrity` | repo-local 専用 | `/repo/docs-check` 実行スキル。REQ-001 の `repo-*` carve-out 対象。cli.ts の原本は `src/common/skills/repo-agentdev-integrity/` 配下、`.opencode/skills/` 側は copy 投影として git 管理（DEC-065 決定3、REQ-002-020 の限定例外。IR-016 copy 投影整合、IR-068 copy_projections 登録突合で検査）。checker を呼び出す command は DEC-006 により repo-local command（`docs-check` 等）へ正規化済み |

## repo-local Plugin の配布除外と自己ホスト投影（runtime-package-boundary.md から移管〔REQ-123-003〕）

本節は runtime-package-boundary.md「Tools / Plugins の配布・投影」の repo-local Plugin 契約（REQ-002-045）を引き継ぐ。runtime-package-boundary.md は Custom Tool・Plugin / Hook を正規配布種別として扱う種別宣言（REQ-052）と公開入口を REQ-050-001 の定める4本に限定する規則（REQ-050-001、REQ-052-008）を維持する。

- 原本配置原則は `src/opencode/plugins/<agentdev-name>/` 配下。consumer 配布系全経路（install）は repo-local 配布除外を実装し、列挙条件を同期する義務を持つ。除外機構は明示的除外リスト等とし、REQ-002-011 の repo-* prefix 方式は plugin に採用しない
- `scripts/self-sync.ps1` は repo-local Plugin を除外しない（自己ホスト投影を維持）。自己ホスト投影は canonical チェックアウト内部の source → projection 構成であり配布ではないため、配布除外機構の適用対象外である。
- 配布除外規則の原本を1箇所に定め、各入口は原本の参照・導出で除外集合を決定し同一の除外集合に単一導出で一致することを検証する。検査側の監査期待値の独立性と検出パイプラインは本 Design「配布テキスト成果物の対象モデル」（監査期待の独立性予約 I-004）正規所有（REQ-029、DEC-014）

## 関連 Design と実装詳細の帰属

- 検出シグナル、正規表現、exemption 条件、severity、gate 実行経路の詳細: IR-059 と integrity-rule-catalog.md、rule-ownership.md、req-impact-map.md の同期更新で整理する。
- 各 projection の技術詳細（link 構成、install 手順）: runtime-package-boundary.md、integrity-contracts.md の各 UPDATE で反映する。
- 関数署名、実装コード、内部データ表現: Epic 実装詳細。本 Design は安定実装契約（モジュールパス、plugin パス、フック種別、公開前検査呼び出し点）のみを正規所有する。
