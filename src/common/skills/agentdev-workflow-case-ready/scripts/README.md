# `agentdev-workflow-case-ready` scripts（定義PR受入機械工程）

case-ready の機械工程 script（`scripts/src/accept_definition_checks.ts`〔Definition 受入機械工程〕、`scripts/src/wave-minimality.ts`〔Wave 割当の決定的導出と最小性検査〕）の script 契約。

## I/O 契約

- 入力: `--input`（機械工程入力 JSON ファイル。phase〔acceptance-checks / canonical-and-cleanup / draft-id-residue-report〕、repoRoot、branch、prNumber、品質ゲート実行仕様、削除対象パス等）、`--validate-input`（検証専用経路。後述）
- 出力: stdout に報告 JSON
- 終了コード: 通常実行は成功 0、要判断 2、失敗 1。`--validate-input` は合格 0 / 不合格 1

## 報告専用呼び出し（phase 値 draft-id-residue-report）

QG-2 の判定に先立つ報告専用の呼び出し。検出の合否確定は親エージェントが行う。

- 必須入力: `issueBodyPaths`（Issue 本文ファイルのパス。Root Case〔Epic〕本文と子 Issue 本文。Standard Case では Root Case 本文のみ。agentdev_gh による読み戻し結果をファイル経由で渡す）。phase 以外の入力欄はこの呼び出しでは不要
- 検出: 入力で渡された Issue 本文ファイルに残存する未展開の draft 内部 ID（`TS-`、`AG-`、`RA-`、`CR-` を接頭辞とする連番 ID。数字の桁数は限定しない）をトークン一致（前後が英数字・アンダースコア・ハイフンでない境界）で検出する。改行コード（CRLF）の違いによる検出漏れを出さない。許可リスト・免除台帳は設けない
- 報告: 検出した ID と所在（ファイル・行）を当該 step（`draft-id-residue-report`）の detail へ反映する。検出 0 件なら pass（終了コード 0）、1 件以上なら warn（要判断、終了コード 2）
- 拒否: Issue 本文ファイルの指定がない呼び出しと、読取不能・不在のパスを含む呼び出しは入力検証で拒否する（検出 0 件の成功扱いにしない）
- 副作用: なし。GitHub I/O、merge、削除、commit を行わない

## 検証専用経路（--validate-input）

副作用なしで機械工程 script の実行時前提を検証する入口（導入時整合検査〔check モード〕の機械工程前提検証）。

- 呼出し: `bun scripts/src/accept_definition_checks.ts --input <input.json> --validate-input`
- 実行内容: 入力 JSON の契約検証（validateInput）、既知 gate 引数契約の事前検査（preValidateGateSpec 相当）、ゲート実行体の存在確認（exists 確認）のみ
- 副作用: なし。worktree 作成・ゲート実行・git/gh 操作・管理対象ファイルの変更を行わない（check モードの非破壊契約）
- 出力: 合格時は stdout へ報告 JSON（ok: true、gateAvailability を含む）を出力して終了コード 0。不合格（入力検証失敗・引数契約違反・ゲート実行体不在）は stderr へ error: 行を出力して終了コード 1（fail-closed）
- 検査入力は配布先の実際の consumer 条件（実在する phase と repoRoot、実在するゲート実行体を指す gate 仕様、有効な REQ 行 ID）を表現する fixture で構成する。空 JSON の受理拒否や bun の起動だけを前提成立の証拠としない

## 検査入力 JSON の置き場所指針

検査入力 JSON は検査実行のための一時ファイルとして扱う。

| 方針 | 内容 |
|---|---|
| workspace 外 temp 禁止 | OS の一時ディレクトリ等、workspace の外へ置かない |
| project root 内限定 | project root 内（リポジトリ配下）の実行時作業領域へ置く |
| commit 対象外 | 検査入力は commit に含めない。git 管理対象の追跡ファイルとして置かない |
| 検査後削除 | 検査完了後に入力ファイルを削除する |

置き場所の具体候補は `.agentdev/tmp/` 配下（worktree root 相対）とする。実行をまたぐ場合は、メイン repo root の `.agentdev/tmp/` 配下の当該 Case の Issue 番号に基づく名前〔`N`、`N-` で始まる名前、`case-N`、`case-N-` で始まる名前のいずれか〕のディレクトリとする。

## 実行方法

```bash
# 型チェック（skill の scripts ディレクトリを cwd として起動）
cd .agents/skills/agentdev-workflow-case-ready/scripts && bun run typecheck

# 通常実行（repo root を cwd として起動）
bun .agents/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts --input <input.json>

# 検証専用経路
bun .agents/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts --input <input.json> --validate-input
```

worktree で投影が利用できない場合は worktree 構造的制約の fallback 手順に従い、ソース側の同等パスから実行する。

## 共有 lib の利用（supported lib interface）

機械工程は、ゲート実行体の解決と可用性検査、引数検査、--validate-input 相当の入力検査実行などの反復可能な機械処理を、正規所有の共有 lib へ集約して利用します。正規所有者は `agentdev-artifact-validation` です。原本は同 skill の `scripts/lib/gate-execution.ts` です。本 skill の機械工程入口は、本 skill 配下の `scripts/lib/gate-execution.ts` 経由でのみ共有 lib を利用する。同 shim は再エクスポートのみを行い、supported lib interface の正の参照経路です。共有 lib の内部パスを入口が直接参照することはありません。工程固有のゲート選択・順序・実行条件・結果解釈は、本 skill の入口 script が所有し続けます。

ユニットテストは producer 側リポジトリの検証スイートが担う。

## Wave 割当の決定的導出と最小性検査（wave-minimality.ts）

Epic 内の Wave 割当を、子 Issue 間の必須依存のみを辺とする意味的依存 DAG から決定的に導出し、提案 Wave 割当の最小性を検査する script 契約。

- 呼出し: `bun scripts/src/wave-minimality.ts --input <input.json>`
- 入力: `--input`（JSON ファイル。children〔子 Issue の識別子と必須依存（前提）の列挙。必須〕、waves〔検査対象の提案 Wave 割当。省略時は導出のみ〕）
- 出力: stdout に報告 JSON（ok、derivedWaves〔wave 昇順・issues は入力順〕、検査時は violations）
- 導出: 各子 Issue の Wave 番号は前提列 DAG の最長経路深さ + 1 とする（必須依存エッジを持たない子 Issue は深さ 0 → Wave 1）。同一深さの子 Issue は同一 Wave に割り当て、依存エッジが存在しない子 Issue 集合はすべて Wave 1 に割り当てる
- 拒否（fail-closed）: 依存サイクル検出時は構成不備として停止する（Wave 割当を行わない）。識別子の重複・必須依存の相手が子 Issue 集合に存在しない（DAG 整合不成立）・子 Issue 0 件・提案 Wave 割当の子 Issue 集合との不整合も構成不備として停止する。同一最長経路深さの子 Issue を別 Wave へ割り当てる構成、依存エッジ 0 件の集合を複数 Wave に割り当てる構成は最小性違反（過剰な Wave 分割）として拒否する
- 終了コード: 成功 0、構成不備・最小性違反・入力不備 1
- 副作用: なし。GitHub I/O、merge、削除、commit を行わない

ユニットテストは producer 側リポジトリの検証スイートが担う（`tests/wave-minimality.test.ts`）。
