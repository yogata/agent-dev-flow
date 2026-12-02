# related_reqs フィールド管理

## related_reqs フィールド管理


- **CREATE 時**: Definition 保存内部責務が要件doc（draft-data）の該当 Decision 対象操作で確定した関連 REQ を
  frontmatter `related_reqs` へ決定的に保存する（初期保存手順は `agentdev-req-file-manager` の
  save-procedure reference、フィールド規約の原本は patterns.md Design）
- **UPDATE 時**: 関連 REQ の変更（要件再構成、Decision の置換・再確認）を `related_reqs` フィールド更新
  として扱う。status 遷移とは独立に更新できる
- **検証**: REQ 識別子形式（`REQ-{NNNN}`）、実在 REQ の指先確認（`docs/requirements/` または
  `docs/requirements/retired/` に実在すること）、空宣言（`related_reqs: []`、関連なしの正規状態）と
  未宣言（フィールド欠落、正規状態ではなく機械検出対象）の区別
- 本フィールドは Decision 成果物のローカルメタデータであり、トレーサビリティの ADF-COVERS 宣言・covers 対応関係とは
  独立に管理される。agentdev-traceability は本フィールドを消費しない
- `docs/decisions/INDEX.md` 関連REQ表は本フィールドから自動生成される（混合領域構成。
  「説明」列のみ人手管理）。整合検査は docs-check の索引整合 checker が担う
