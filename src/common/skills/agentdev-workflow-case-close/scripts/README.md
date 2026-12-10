# `agentdev-workflow-case-close` scripts（クローズ機械工程）

case-close の機械工程 script（`scripts/src/close_mechanical_steps.ts`）の script 契約。

## I/O 契約

- 入力: `--input`（機械工程入力 JSON ファイル。phase〔pre-merge / post-merge〕、worktreeRoot、repoRoot、branch、prNumber（PR を伴わない完了構成〔verify-only closure・docs_chore 特例等〕では PR 不在を 0 で表現する。0 の場合は mergeable-polling を N/A pass〔prNotApplicable〕とし `gh pr view` を発行しない。負値・非整数は入力検証で拒否する）、pre-mergeで必須のissueNumber（終了判定記録の対象 Issue 番号）とissueUpdatedAt（GitHub Issue `updated_at` / Local Issue frontmatter `updated_at` を対象Issueから独立取得した値）、品質ゲート実行仕様、契約状態記録検査入力、受入評価入力（acceptanceSubjectKind・acceptanceVerdicts・acceptanceCrossObligations・acceptanceEmptyBasis）、post-mergeでの終了判定記録回収指定〔reclamation.closeAcceptanceRecord〕等）、`--validate-input`（検証専用経路。後述）
- 出力: stdout に報告 JSON
- 終了コード: 通常実行は成功 0、要判断 2、失敗 1。`--validate-input` は合格 0 / 不合格 1

### autogen-regeneration-diff step（AUTOGEN 再生成差分検出）

- `autogenDerivedPaths` は、AUTOGEN 索引再生成が書き換える想定対象（宣言パス）の宣言である。差分の判定と復元の対象はこの宣言に限定されず、再生成 gate 実行直前直後で新たに変わった追跡ファイル（未追跡ファイルを除く）全体である。宣言パスは、変更ファイルが想定対象内かどうかの記録（`changedDeclaredPaths` / `changedUndeclaredPaths`）に使う。
- 再生成の実行条件: gate 実行直前の追跡ファイル状態取得が非 0 終了の場合、または追跡ファイルに未コミット変更がある場合は、再生成 gate を実行せず当該 step を fail とする（理由は `reason` に機械可読トークンで記録する）。
- 計測日行だけの反転の取扱い: 再生成 gate が書き換えた差分が、再生成処理が計測日を書き込む単一の追跡ファイルの計測日行（`generated_at` キー）1 行の同一キー置換だけと完全特定でき、対象 PR がマージ済みまたは PR を伴わない完了構成（prNumber 0）で、後段の整合性検査の機械受理が成立している場合は、当該ファイルだけを明示パス指定で復元したうえで当該 step を pass とし、次回再生成への引継ぎ警告を出す。分類・対象ファイル・キー・反転前後の計測日・復元確認結果は、当該 step の詳細と `diff.autogenRegeneration` へ機械可読で記録する（`measurementDateFlip` / `continuation`）。それ以外の差分は復元と警告のうえ要判断（warn）で停止する。差分取得の失敗・解析不能・復元の不成立・再生成 gate の失敗は fail とし、後段の品質ゲートを短路しない。対象ファイルの具体パスは報告にのみ現れ、本契約には記載しない。

## reclamation（終了判定記録回収）の標準手順

post-merge の `reclamation.closeAcceptanceRecord` 指定時は、CLI runner が deleteFile を提供しないため fail-closed 報告（`mechanical runner does not provide deleteFile; reclamation cannot execute (fail-closed)`）が正である。現行正常系は次の手動回収経路で実施する（Case #4084）:

1. **実在確認**: `ls .agentdev/close-acceptance/` で回収対象の終了判定記録（issue-{N}.json）の実在を確認する
2. **証拠退避**: 回収対象の内容（accepted・targetRevision 等）を検証記録（完了記録コメント等）へ転記する
3. **明示パス削除**: 転記後、node fs.unlinkSync で回収対象ファイルを明示パス指定で削除する（wildcard 不使用）
4. **不存在確認**: 削除後に同パスの不存在を確認する

機構整理候補: main() runner への deleteFile 注入（removeFile と同一の fs 実装）を保持する。removeFile と deleteFile の責務分界と runner 契約への影響範囲を確認したうえで、別作業単位で検討する（本記録は候補の保持まで。Case #4084）。

## 検証専用経路（--validate-input）

副作用なしで機械工程 script の実行時前提を検証する入口（導入時整合検査〔check モード〕の機械工程前提検証）。

- 呼出し: `bun scripts/src/close_mechanical_steps.ts --input <input.json> --validate-input`
- 実行内容: 入力 JSON の契約検証（validateInput）、既知 gate 引数契約の事前検査（preValidateGateSpec 相当）、ゲート実行体の存在確認（exists 確認）のみ
- 副作用: なし。worktree 作成・ゲート実行・git/gh 操作・管理対象ファイルの変更を行わない（check モードの非破壊契約）
- 出力: 合格時は stdout へ報告 JSON（ok: true、gateAvailability を含む）を出力して終了コード 0。不合格（入力検証失敗・引数契約違反・ゲート実行体不在）は stderr へ error: 行を出力して終了コード 1（fail-closed）
- 検査入力は配布先の実際の consumer 条件（実在する phase と worktreeRoot/repoRoot、実在するゲート実行体を指す gate 仕様、契約状態記録検査入力）を表現する fixture で構成する。空 JSON の受理拒否や bun の起動だけを前提成立の証拠としない

## 検査入力 JSON の置き場所指針

検査入力 JSON は検査実行のための一時ファイルとして扱う。

| 方針 | 内容 |
|---|---|
| workspace 外 temp 禁止 | OS の一時ディレクトリ等、workspace の外へ置かない |
| project root 内限定 | project root 内（リポジトリ配下）の実行時作業領域へ置く |
| commit 対象外 | 検査入力は commit に含めない。git 管理対象の追跡ファイルとして置かない |
| 検査後削除 | 検査完了後に入力ファイルを削除する |

置き場所の具体候補は `.agentdev/integrity/reports/` である（project root 内の git 管理対象外領域）。

## 実行方法

```bash
# 型チェック（skill の scripts ディレクトリを cwd として起動）
cd .agents/skills/agentdev-workflow-case-close/scripts && bun run typecheck

# 通常実行（repo root を cwd として起動）
bun .agents/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts --input <input.json>

# 検証専用経路
bun .agents/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts --input <input.json> --validate-input
```

worktree で投影が利用できない場合は worktree 構造的制約の fallback 手順に従い、ソース側の同等パスから実行する。

## 共有 lib の利用（supported lib interface）

機械工程は、ゲート実行体の解決と可用性検査、引数検査、--validate-input 相当の入力検査実行などの反復可能な機械処理を、正規所有の共有 lib へ集約して利用します。正規所有者は `agentdev-artifact-validation` です。原本は同 skill の `scripts/lib/gate-execution.ts` です。本 skill の機械工程入口は、本 skill 配下の `scripts/lib/gate-execution.ts` 経由でのみ共有 lib を利用する。同 shim は再エクスポートのみを行い、supported lib interface の正の参照経路です。共有 lib の内部パスを入口が直接参照することはありません。工程固有のゲート選択・順序・実行条件・結果解釈は、本 skill の入口 script が所有し続けます。

ユニットテストは producer 側リポジトリの検証スイートが担う。
