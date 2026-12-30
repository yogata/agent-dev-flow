# `agentdev-workflow-case-open` scripts（横断依存検査エンジン・定義PR準備機械工程・定型状態確認集約）

本ディレクトリは case-open の機械工程 script 群（`scripts/src/prepare_definition_pr.ts`〔定義PR準備〕と `scripts/src/inspect_cross_dependencies.ts`〔横断依存検査エンジン〕と `scripts/src/collect_status_summary.ts`〔定型状態確認集約〕）の script 契約を定める。横断依存検査エンジンは case-open（STEP-5 冪等確認）と case-ready（トレーサビリティ完全性ゲート）の両 workflow skill が共有する単一実装である。定型状態確認集約は case-open・case-run・case-close・backlog-review・req-define の各 workflow skill から共有される単一実装である。

## 構成

```
scripts/
├── package.json
├── tsconfig.json
├── lib/
│   ├── cross_dependency_types.ts   # 入力・報告の型とパス正規化
│   ├── cross_dependency_engine.ts  # 検出条件 (a)(b) の比較ロジック（純粋関数）
│   ├── shared_area_registration.ts # 共有領域実ファイルの登録状態の機械的読取
│   ├── definition-traceability-gate.ts # 定義トレーサビリティゲートの判定
│   ├── gate-execution.ts           # 正規所有共有 lib への shim（再エクスポートのみ）
│   ├── status_summary_types.ts     # 定型状態確認集約の入力・報告の型
│   └── status_summary.ts           # 定型状態確認集約のコア（純粋関数）
├── src/
│   ├── prepare_definition_pr.ts      # 定義PR準備
│   ├── inspect_cross_dependencies.ts # 横断依存検査 CLI 入口
│   └── collect_status_summary.ts     # 定型状態確認集約 CLI 入口
└── tests/                            # producer 側リポジトリのテストスイート
```

## I/O 契約

- 入力: `--input`（検査入力 JSON ファイル）、`--root`（共有領域ファイル相対パスの解決基準ディレクトリ。省略時 cwd）
- 出力: stdout に報告 JSON
- 終了コード: 検査成立時 0（警告の有無にかかわらず。警告はエラーではなくゲート遷移判定に影響しない）、引数・入力の形式エラー時 1。形式エラーには、shared_areas の要素の kind が定義済みの 3 種の読取方式のいずれにも該当しない場合、file_paths の欠落・空配列、展開後に正規ファイルが 0 件となるディレクトリ要素を含む（検査を開始せず stderr に形式エラーを報告して終了コード 1）
- shared_areas 自体の欠落は case-open モードでは正当な省略であり、現行どおり受理する（case-ready モードでの共有領域の定義の解決は case-ready 側の実行手順が所有する）
- 決定性: 同一入力から同一の JSON を返す（冪等再実行時の警告再提示の一貫性）

## 定型状態確認集約（collect_status_summary.ts）

git 作業状態・対象ファイル群の整合・滞留キュー・GitHub 状態の確認を 1 回の実行で構造化 JSON サマリへ集約する。読取専用であり、gh は読取サブコマンド（issue/pr × list/view）の許可リストに限定する（許可外サブコマンドは実行前に拒否する）。

### 入出力

- 入力:
  - `--sections`（集約対象セクションの comma 区切り: `git,files,staleness,issues`。既定 `git`）
  - `--files`（files セクションの対象相対パス comma 区切り）
  - `--staleness`（staleness セクションのキューディレクトリ相対パス comma 区切り）
  - `--issues-args`（issues セクションの gh 引数文字列。例: `issue list --state open --json number,title,updatedAt --limit 50`）
  - `--root`（基準ディレクトリ。省略時 cwd）、`--limit`（既定 10）、`--offset`（既定 0）、`--max-bytes`（既定 15360）、`--jq`（出力の dot path 限定）
- 出力: stdout へ報告 JSON（`--jq` 指定時は `{ path: 値 }` の抽出 JSON）
- 終了コード: 集約成立時 0（セクション単位の empty / partial を含む）、集約不成立（出力上限超過・全セクション取得不能）または引数形式エラー時 1

### セクション状態の区別

| 状態 | 意味 |
|---|---|
| `ok` | 取得成立。滞留ゼロなど対象 0 件が正常なセクションは ok |
| `empty` | 検索系の結果 0 件。空を対象なし・成功の証拠に使わない（読取補完規律の機械的保持） |
| `partial` | 一部読取失敗を含む。`error` に内訳 |
| `unavailable` | セクション全体の取得不能。他セクションの集約を妨げない |
| `skipped` | 要求されていないセクション |

`total` と `returned` を別々に報告し、`offset`/`limit` で部分集合を取得できる。出力バイト数が `--max-bytes` を超えた場合は集約自体を不成立（ok: false、終了コード 1）とし、切り詰め後の再読込経路を提供しない（呼出側は `--limit`/`--files`/`--jq` で対象を絞り直す）。

### 検証専用経路

本 CLI は読取と純粋集計のみで副作用を持たない（gate_effect: none）。単体テスト（`tests/collect-status-summary.test.ts`）が偽 collectors 注入により、全セクション成立・大量結果の件数上限・空検索と滞留ゼロの区別・部分取得不能の区別・出力上限超過の fail-closed・範囲指定・gh 許可リスト拒否を検証する。

## 検出条件

- (a) 2 以上の未クローズ Case の変更対象成果物の同一パス重複
- (b) 2 以上の Case の対象要件行が同一共有領域への未登録行を含む重複需要（共有領域実ファイルの現行登録状態の機械的読取を含む）

## 検査入力 JSON

検出源の収集（未クローズ Case 群の宣言、共有領域定義）は呼出側の workflow skill 手順が行う。本エンジンは合意済み宣言の機械的比較に限定し、入力された宣言以外の読み取りや一般的な変更影響探索を行わない。検出源の取得失敗は `source_failures` として入力に渡し、報告の `detection_unavailable` に出力する（比較の黙示省略をしない）。

共有領域の定義（`shared_areas`）はプロジェクト側で解決した値を渡す。本エンジンは特定プロジェクトの具体パスを参照しない。共有領域の読取方式（`kind`）は次の 3 種:

| kind | 登録状態の読取 |
|---|---|
| `req-row-list` | 箇条書きエントリ行（`- REQ-NNN-MMM..REQ-NNN-MMM: 説明` 形式。範囲は同一 REQ 内で展開） |
| `adf-covers-declarations` | 対応宣言行（対応宣言マーカー＋(role): ID リスト、role は decision / design / implementation / verification の4役割）の ID。sidecar 対応関係ファイル（role キー配下の要件行 ID 列挙）も同一の論理対応関係として受理する。箇条書き行（`- REQ-NNN-MMM` 形式の 1 行 1 ID）は役割キーの文脈によらず受理する |
| `req-row-mentions` | ファイル本文に現れる要件行IDすべて |

### shared_areas の要素の形式検証とディレクトリ展開

CLI は engine へ渡す前に次の機械処理を行う。

- 形式検証: shared_areas が存在する場合、各要素の kind（3 種のいずれか）と file_paths（欠落不可・空配列不可・文字列要素）を検証し、不正な定義は検査を開始せず形式エラー（終了コード 1）として拒否する
- ディレクトリ展開: file_paths に含まれるディレクトリ要素を、配下の正規ファイル（再帰、symlink を除く、`--root` 基準の相対 posix 形式、昇順）へ展開してから engine へ渡す。ディレクトリ要素は末尾のスラッシュを除き、バックスラッシュをスラッシュへ置換したうえで子パスを組む（末尾スラッシュ付き・バックスラッシュ区切りの要素から同じ posix 形式の子パスが生成される）。ファイル要素はそのまま保持される。展開後に正規ファイルが 0 件となるディレクトリ要素がある場合は形式エラー（終了コード 1）として拒否する（要素ごとの 0 件判定）
- 展開の入出力契約: 拡張の paths や利用者の回答で指定されたパスをそのまま file_paths へ渡し、ディレクトリ要素の展開のみを CLI が担う（LLM はファイル一覧を探索・構成しない）。一覧の取得と純粋なパス変換は分離され、パス変換は一覧を注入した単体テストで検証できる

### 報告の共有領域ごとの需要報告

報告の condition_b[] は各領域の読取方式（kind）を含む（入力の shared_areas の kind と等しい。読取成功の領域と読取失敗〔detection_unavailable〕の領域の両方に出力する）。`file_results[].registered_rows` は当該ファイルから読み取った登録行 ID のみを格納する（領域全体の和集合を複写しない）。`demand_cases[].unregistered_rows` の判定は領域全体の和集合に基づく（現行挙動）。

### 検査入力 JSON の置き場所指針

検査入力 JSON は検査実行のための一時ファイルとして扱い、次の方針で置き場所を定める。

| 方針 | 内容 |
|---|---|
| workspace 外 temp 禁止 | OS の一時ディレクトリ等、workspace の外へ置かない |
| project root 内限定 | project root 内（リポジトリ配下）の実行時作業領域へ置く |
| commit 対象外 | 検査入力は commit に含めない。git 管理対象の追跡ファイルとして置かない |
| 検査後削除 | 検査完了後に入力ファイルを削除する（一時ファイルの残留を残さない） |

置き場所の具体候補は `.agentdev/tmp/` 配下（worktree root 相対）とする。実行をまたぐ場合は、メイン repo root の `.agentdev/tmp/` 配下の当該 Case の Issue 番号に基づく名前〔`N`、`N-` で始まる名前、`case-N`、`case-N-` で始まる名前のいずれか〕のディレクトリとする。いずれも project root 内の実行時作業領域（git 管理対象外・.gitignore 除外領域）であり、上記4方針（workspace 外 temp 禁止、project root 内限定、commit 対象外、検査後削除）を満たす。検査入力 JSON は commit に含まれず、検査完了後に入力ファイルを削除する（削除の実施を検証記録へ残す）。

## 定義PR準備機械工程（prepare_definition_pr.ts）の通常実行

### 通常実行の step 順序と実行前提

機械工程は 1 script 呼び出しで次の順序の step を実行する。

1. gate availability 検査（ゲート実行体の存在確認。worktree 操作より先行する）
2. worktree 作成・再利用（既存 worktree が期待 branch 上にある場合は再利用する）
3. Definition 編集の適用
4. 明示パス指定 stage・commit
5. check_integrity（検証エンジン cli.ts の全量実行。`--root` 指定。`--changed` は指定しない）
6. traceability check

worktree の前置作成は前提としない（script が作成または再利用する）。gate availability 検査が worktree 作成より先行するため、gate 実行体のパス（`command` と script 引数のパス）は worktree に依存しない絶対パスで指定する。実行体の解決は gate spec の `cwd` 基準で行われるため、`cwd` には実在するディレクトリの絶対パスを指定する（通常実行では worktree root の絶対パス）。

check_integrity の全量実行はディスク状態を読むため、実行前に commit 後の worktree の追跡ファイルが clean であることを確認する。clean でない場合は残存変更を明示パス指定 stage の対象に含めるか取り除いてから script を再実行する（この確認は呼出側の手順が担い、script は clean 検査を持たない）。

### gate spec 組立例（通常実行）

実行体はメインリポジトリの main root の実体の絶対パス、`--root` には worktree root の絶対パスを指定する（worktree の junction 非伝播・依存パッケージ非伝播の制約に合わせる）。check_integrity は `--root` 指定の全量実行とし、`--changed` を含めない。traceability-check の `--req` は判定対象 REQ 行 ID のカンマ連結で指定し、入力 JSON の `traceabilityReqIds` と同一集合とする（対象 REQ 行 0 件の案件では `--req` を含めない全体を対象とする実行を指定する）。

```json
{
  "checkIntegrityGate": {
    "name": "check_integrity",
    "command": "bun",
    "args": [
      "<メインリポジトリの main root の実体の絶対パス>/src/common/skills/repo-agentdev-integrity/scripts/cli.ts",
      "--root",
      "<worktree root の絶対パス>"
    ],
    "cwd": "<worktree root の絶対パス>",
    "timeoutMs": 600000
  },
  "traceabilityGate": {
    "name": "traceability-check",
    "command": "bun",
    "args": [
      "<メインリポジトリの main root の実体の絶対パス>/src/common/skills/agentdev-traceability/scripts/src/check.ts",
      "--root",
      "<worktree root の絶対パス>",
      "--req",
      "<要件行IDのカンマ連結>"
    ],
    "cwd": "<worktree root の絶対パス>",
    "timeoutMs": 600000
  }
}
```

`--req` の値は個別カンマ列挙のみを受理し、範囲構文は対応しない（既知 gate 引数契約の事前検査で拒否される）。

### 報告 JSON の退避規律

報告 JSON（実行結果・差分・警告・提案本文の4要素）は stdout へ出力する。呼出側は報告 JSON を実行時作業領域へリダイレクトして退避する。退避先の置き場所指針は検査入力 JSON と同じであり（前節「検査入力 JSON の置き場所指針」）、実行をまたぐ場合はメイン repo root の `.agentdev/tmp/` 配下の当該 Case のディレクトリである。退避先のパスは検証証跡に含めない。検証記録には、steps と warnings の要点を Root Case 本文明細または PR 本文へ記載する。

## 検証専用経路（導入時整合検査の機械工程前提検証）

機械工程 script の実行時前提を副作用なしで検証する入口を次のとおり定める。

### prepare_definition_pr.ts（--validate-input フラグ）

- 呼出し: `bun scripts/src/prepare_definition_pr.ts --input <input.json> --validate-input`
- 実行内容: 入力 JSON の契約検証（validateInput）、既知 gate 引数契約の事前検査（preValidateGateSpec 相当）、ゲート実行体の存在確認（exists 確認）のみ
- 副作用: なし。worktree 作成・ゲート実行・git/gh 操作・管理対象ファイルの変更を行わない（check モードの非破壊契約）
- 出力: 合格時は stdout へ報告 JSON（ok: true、gateAvailability を含む）を出力して終了コード 0。不合格（入力検証失敗・引数契約違反・ゲート実行体不在）は stderr へ error: 行を出力して終了コード 1（fail-closed）
- 検査入力は配布先の実際の consumer 条件（実在する repoRoot と branch、実在するゲート実行体を指す品質ゲート実行仕様、有効な REQ 行 ID）を表現する fixture で構成する。空 JSON の受理拒否や bun の起動だけを前提成立の証拠としない

### inspect_cross_dependencies.ts（通常実行が検証専用経路）

本 CLI は読取と純粋比較のみで副作用を持たない（gate_effect: none）。検証専用経路は当該 CLI の通常実行そのものであり、別入口を設けない。検証専用の実行前提確認は、実 consumer 条件を表現した検査入力 JSON（非空の unclosed_cases〔population_count 1〕と解決可能な shared_areas を含む構成）で実行し、報告 JSON の応答解析（ok、scan.population_count、condition_a.count、condition_b[].file_results[].read_ok、detection_unavailable）で行う。対象集合が空の入力や shared_areas が空の入力の受理だけを前提成立の証拠としない。

## 実行方法

```bash
# 型チェック（skill の scripts ディレクトリを cwd として起動）
cd .agents/skills/agentdev-workflow-case-open/scripts && bun run typecheck

# 検査実行（repo root を cwd として起動）
bun .agents/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts --input <input.json> --root <repo-root>
```

worktree で投影が利用できない場合は worktree 構造的制約の fallback 手順に従い、ソース側の同等パスから実行する。

## 共有 lib の利用（supported lib interface）

機械工程は、ゲート実行体の解決と可用性検査、引数検査、--validate-input 相当の入力検査実行などの反復可能な機械処理を、正規所有の共有 lib へ集約して利用します。正規所有者は `agentdev-artifact-validation` です。原本は同 skill の `scripts/lib/gate-execution.ts` です。本 skill の機械工程入口は、本 skill 配下の `scripts/lib/gate-execution.ts` 経由でのみ共有 lib を利用する。同 shim は再エクスポートのみを行い、supported lib interface の正の参照経路です。共有 lib の内部パスを入口が直接参照することはありません。工程固有のゲート選択・順序・実行条件・結果解釈は、本 skill の入口 script が所有し続けます。

ユニットテスト（実 REQ 行ID を含む fixture を必要とするため producer 側の非配布領域へ配置）は producer 側リポジトリの検証スイートが担う。
