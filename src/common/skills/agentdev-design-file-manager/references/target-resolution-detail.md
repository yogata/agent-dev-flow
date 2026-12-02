# 配置先解決

## 配置先解決


各 Design action の `target`（または `target_design: {operation, domain, slug}` 構造化）から配置先 Design を解決する:

- 既存 Design パス（例: `docs/designs/{domain}/<existing-design>.md`）→ 当該 Design へ追記（`update` 操作）
- `target_design: {operation: create, domain, slug}` → 新規 Design 作成。ファイル名は `docs/designs/{domain}/{slug}.md`
- 重複候補の統合: 同一 `target` の action は1つの Design へ集約する

新規 Design 作成時の frontmatter は `title`, `status: draft`, `created`, `updated` の4フィールドを付与する。

移行・統合で Design の配置先体系（番号空間、slug 空間）を専有する場合、対応表確定の前置として衝突チェックを機械的に実行する。
移行先の実ファイル一覧（inventory）を `Get-ChildItem` 等のディレクトリ走査で取得し、採番ロジックの内部状態のみに依存しない。
衝突を検出した場合は対応表を確定せず、衝突一覧を報告する。

---
