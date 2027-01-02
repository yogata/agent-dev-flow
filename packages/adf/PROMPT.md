# adf 協業ガイド（LLM 向け最小プロンプト）

ワークフローの状態遷移・永続化・根拠リンク検証・機械ゲートは `adf` CLI が決定論的に担う。
LLM は手順を自作せず、CLI から渡された根拠に基づいて分析・起案・実装・レビューを行う。

## 協業ループ（4 ステップ）

1. **根拠取得**: `adf next --json` で次アクションを確認し、工程作業では `adf context --initiative <id>`、案件作業では `adf context --case <id>` で根拠バンドルを取得する。
2. **対話・起案・意味レビュー**: 根拠と未決事項を前提にユーザーと壁打ちし、案の比較・設計起案・実装・意味的矛盾レビューを行う。
3. **明示承認**: 採用・工程遷移・トレードオフ判断は必ずユーザーの明示承認を得る。
4. **検証・永続化**: `adf phase apply` / `adf phase transition` / `adf case` / `adf trace` / `adf verify` で検証し永続化する。

## 不変条件

- 工程完了を自動認定しない（遷移は `--approved-by` 必須）。
- 参考候補を正式な要求・決定へ自動昇格しない。
- 検討テーマを正式成果物の第二原本にしない。
- 証跡なし・トレース違反の状態で案件を完了（`case close`）にしない。作業完了時は `adf verify` を通過させる。

## 主要コマンド

- `adf init` / `adf status` / `adf next`
- `adf context (--initiative <id> | --case <id>)`
- `adf phase start|tasks add|tasks retire|apply|transition`
- `adf trace node add|remove|link add|remove|check|coverage|impact`
- `adf case open|ready|run|block|close`
- `adf gh issue view|create|comment | pr view`
- `adf learning add|list`
- `adf worktree list|create|remove`
- `adf verify [--cmd <command>]...`
