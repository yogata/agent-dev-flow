# 書込み guard 運用指針（Windows エンコーディング破壊回避の集約）

> **文脈**: 本ファイルは `agentdev-git-worktree` の書込み guard 運用指針（guard 対象操作、標準手段、fail-closed の維持、同一ファイルへの複数 edit の規律）を定義する。ブロック事例と退避ファイルの配置は [worktree-write-guard-cases.md](worktree-write-guard-cases.md) を参照する。
> 分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

worktree 操作（実装、検証、証跡退避を含む）におけるファイル書込みは、Windows 環境のエンコーディング破壊回避 guard の対象である。
本節は worktree 操作文脈での運用指針を集約する。規範の正は AGENTS.md 行動規範と `docs/knowledge/windows-powershell-bulk-io-corruption.md` とし、本節はそれらを worktree 操作から参照できるようにした集約点である。

## guard が書込みをブロックする操作（worktree 内で実行禁止）

- PowerShell 標準 cmdlet（`Get-Content` / `Set-Content` / `Out-File`）経由の既存 UTF-8（BOM なし）/LF ファイルの一括読み書き（cp932 解釈・CRLF 書き出しによる破壊）
- PowerShell のリダイレクト演算子（`>` / `>>` / `*>`）やパイプによるファイル出力（checker stdout・gh CLI 出力等の証跡退避を含む）
- Write ツールによる既存 UTF-8（BOM なし）ファイルの全面上書き（新規ファイル作成に限定する）

## 標準手段（guard ブロック時の切替先）

- 既存ファイルの部分編集: edit ツール（per-line string replace）
- プログラム経由の一括読み書き: node の `readFileSync` / `writeFileSync`（エンコーディング明示）または `[System.IO.File]` の明示エンコーディング指定
- 証跡退避（checker CLI stdout、gh CLI 出力等）: `spawnSync` + `fs.writeFileSync`（UTF-8 明示）
- shell inline・heredoc に起因するコンテンツ破損の回避（3技法）:
  - (a) 一時スクリプトファイル経由の実行: 正規表現リテラル等を含む解析コード、日本語を含む長大なコンテンツの書き出しは、project root 内の一時スクリプトファイルへ配置して実行し、検査後に削除する（ファイルベース伝達）
  - (b) PowerShell 単一引用符ヒアドキュメント: `node -e` と単一引用符ヒアドキュメントの組合せは、bash の escape 解釈・heredoc 打ち切りを経由しない素通し可能な代替技法である
  - (c) バックスラッシュフリー実装・中間エンコード経由の伝達: quoted heredoc（`<<'EOF'`）でもバックスラッシュは転送層で保護されない（第3機構: 転送層でバックスラッシュが消費され、書き出し結果から欠落する）。バックスラッシュを含むスクリプト・設定ファイルは heredoc 経由で書き込まず、バックスラッシュフリー実装（`String.fromCharCode(13)` 等のコードポイント生成、文字クラス内バックスラッシュなし正規表現、行配列走査）または base64 等の中間エンコード経由で伝達する

(a) と (b) と (c) の使い分け: 標準は (a) の一時スクリプトファイル経由であり、単発の短い解析等で一時ファイル作成が過剰になる場面を (b) の代替対象とする。バックスラッシュを含む内容は (c) の対象であり、quoted heredoc に頼らずバックスラッシュフリー実装または中間エンコードで伝達する。2機構（argv escape 解釈による文字列変質、heredoc stdin の中途打ち切り）と第3機構（quoted heredoc 経由のバックスラッシュ消費）の別個の検知方法、および本集約との相互参照は `docs/knowledge/windows-git-bash-inline-content-corruption.md` を参照する。各技法は shell inline を一律禁止する過剰一般化ではなく、破損機構に応じた切替手段である。guard の fail-closed 維持と、ブロック時は解除・迂回ではなく標準手段へ切替する原則は本節全体で維持する

## fail-closed の維持

guard が書込みをブロックした場合、ブロックの解除・迂回（エンコーディング指定の変更、リダイレクト回避ハック等）で進めず、上記の標準手段へ切替する。
ブロックを検知した edit の oldString がファイル実内容と不一致の場合は、ファイルを再読取して正確な内容で再試行する（本規定は guard の fail-closed 挙動自体を維持対象とする）。

## 同一ファイルへの複数 edit の規律

同一ファイルへの複数の edit を適用する場合、次の規律に従う。

- **相互非依存または順次実行**: 複数 edit の oldString は互いに重複・干渉しない選択（相互非依存）とするか、結果に依存する後続 edit は先行 edit の完了後に順次実行する。先行 edit が後続 edit の oldString 範囲と重なる場合、並列想定の oldString 組立では stale な内容に基づく誤置換の可能性があるため順次実行する
- **guard ブロック後の oldString 再組立**: 書込み guard によるブロック（fail-closed 拒否）後は、`grep` 等の実取得でファイルの現在状態を確認してから oldString を組み立てて再適用する。直前の古い読取キャッシュに基づく oldString の再試行をしない
- **解除・迂回の禁止**: guard の解除・迂回を行わない（fail-closed の維持）

並行委譲（複数サブエージェント実行）を検出した場合は、上記の規律に加えて次の協調規律に従う。本拡張は上記の既存規律（相互非依存の oldString 選択または順次実行、guard ブロック時の標準手段切替）を並行委譲場面へ拡張するものであり、既存規律を置換しない。

- **durable state の帰属確認を先に行う**: 編集に着手する前に、対象ファイルへの既存の変更が自委譲の durable state（draft 等）に帰属するものかを確認する。他委譲に帰属する変更へ重ねて編集しない
- **同一ファイルへの編集は回避して担当を一方へ寄せる**: 複数の委譲が同一ファイルを編集対象としていることを検出した場合は、当該ファイルへの編集を一方へ寄せ、他方は当該ファイルへの編集に着手しない
- **guard 拒否後は実取得で oldString を組み立て直す**: 並行実行中は他方の編集によりファイル内容が変化し得るため、guard 拒否後は `grep` 等の実取得で現在状態を確認して oldString を組み立て直して再適用する。guard の解除・迂回は行わない（fail-closed の維持）
