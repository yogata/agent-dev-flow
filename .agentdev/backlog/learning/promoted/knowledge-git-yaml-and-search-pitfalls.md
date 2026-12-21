# Git index・Bun.YAML・長文読み戻し・検索語彙に関する技術知見

## 背景

sidecar YAML 編集、Git 状態確認、長文本文の転記検証、および grep による 0 件証明において特有の技術的落とし穴が観測された。

## 問題

`Bun.YAML` 構造編集と日付スカラー自動変換、`git status` の stale stat、除外 glob 順序、長文同字数漢字置換の SHA-256/JSON リテラル検証、`.ps1` の `ADF-COVERS` 対象外、家族範囲検索の意味分類必須化が分散している。

## 望ましい変更

これらの再利用可能な技術知見を `docs/knowledge/` に統合し、実装・検証時の手戻りを防ぐ。

## 対象範囲

### 対象

- YAML 編集、Git 状態確認、長文本文検証、grep 0 件証明、トレーサビリティ走査範囲

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| project knowledge | `docs/knowledge/`（技術落とし穴・検証技法） | Bun.YAML・git status stale stat・SHA-256 読み戻し・検索技法を統合 |

## 既存対策確認

- **確認結果**: 一部既存知識あり（不足領域の補完）
- **該当ファイル**: YAML 編集、Git 状態確認、長文本文検証、grep 0 件証明、トレーサビリティ走査範囲
- **ギャップ分類**: guardrail insufficiency / fix gap
- **ギャップ詳細**: `Bun.YAML` 構造編集と日付スカラー自動変換、`git status` の stale stat、除外 glob 順序、長文同字数漢字置換の SHA-256/JSON リテラル検証、`.ps1` の `ADF-COVERS` 対象外、家族範囲検索の意味分類必須化が分散している。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 10件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: Git index・Bun.YAML・長文読み戻し・検索語彙に関する技術知見（統合件数: 10件）
- **根拠**:
- `2026-12-01-evidence-grep-wording-variants-prefix-context.md`: 数値を含む語句の証拠grepでより長い数値へ部分一致する誤マッチを防ぐ前置文脈パターン設計は、検証時の再利用可能な実務知見である。
- `2026-12-01-shell-inline-expansion-corrupts-values-validate-before-post.md`: bash経由のinline nodeコードで${...}がシェル展開されて投稿値が破壊される落とし穴とスクリプトファイル作成・validate回避は環境知識として有用である。
- `2026-12-03-git-status-stale-stat-hides-working-tree-changes.md`: index 書換えと外部書込みの混在時に git status が変更を空表示する環境固有の落とし穴と update-index --refresh 前置手順は再利用可能な技術知識として project knowledge が適切である。
- `2026-12-07-ps1-adf-covers-inline-scan-out-of-scope-sidecar-vs-inline-placement.md`: .ps1 の inline ADF-COVERS が走査対象外であることと .ts への inline/sidecar 併用 conflict 制約はトレーサビリティ作業のプロジェクト固有知識であるため。
- `2026-12-11-prepush-push-unit-full-validation-align-before-push-same-worktree.md`: pre-push hook がコミット単位でなく push 単位の全量検査であることから push 前に同一 worktree で整合させる運用知見であるため。
- `2026-12-15-failing-test-may-indicate-test-side-canonical-inconsistency.md`: テスト fail 時にテスト期待の出典が正典 Design ではなく言い換え由来でないかを 3 者突合で切り分ける検証知見であるため。
- `2026-12-18-case-run-4469-family-search-needs-meaning-classification.md`: 家族範囲の REQ ID 検索では正当な引用や宣言行もヒットするため、単純なヒット 0 件ではなく参照先本文との意味突合による分類で誤参照 0 件を証明する知見として有用なため。
- `2026-12-19-case-close-4476-search-exclude-glob-after-include-glob.md`: 検索ツールの glob 評価順序（後方優先）により除外 glob を肯定 glob の前に置くと除外が無効化されるという汎用的なツール利用知見であるため。
- `2026-12-21-case-close-4480-long-body-readback-verification-methods.md`: 2,000 字超の行がツールで切り詰められる環境下で、SHA-256 先頭 12 桁と JSON 文字列リテラル分割表示で読み戻し照合する再現性の高い技術知見であるため。
- `2026-12-21-case-close-4480-long-body-write-transcription-slips-redisplay-before-write.md`: 長文書き込み直前に期待本文を JSON 文字列リテラルで表示し直すことで LLM の 1 文字転記誤りを回避できた実測知見であり再利用価値が高いため。

### Intake 領域からの移管項目（learning-transfer）

- `2026-12-01-cli-scan-count-fluctuation-w7.md`: 具体的なバグ修正ではなく実行時点・環境差による走査数変動の観測知見たるため learning へ移管する。
- `2026-12-18-pr-4472-integrity-suite-count-varies-by-projection.md`: .agents/skills 投影の有無でテスト総件数が 1024/1031 に分かれる環境差の観察記録であり、修正対象はなく知見化が適切。
- `2026-12-18-pr-4472-integrity-suite-cwd-dependent-tests-enoent.md`: integrity suite が repo root 起点の実行を要する cwd 依存性の知見であり、正規形自体は QG-4 に存在するため学習領域へ移管する。
- `2026-12-19-case-close-4476-link-profile-junction-inventory-scope.md`: link profile probe 実行時のジャンクション再現範囲に関する観測知見であり、コード修正ではなく知識領域への移管が適切。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: chore
- **推奨ラベル**: documentation
- **関連Issue**: なし
