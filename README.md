# agent-dev-flow

AgentDevFlow は、ウォーターフォール開発とアジャイル開発の両方に対応するドキュメント駆動ワークフローエンジンである。
ホスト非依存の統一 CLI（`packages/adf/`）が状態遷移・文書根拠リンク・外部境界・機械ゲートを決定論的に担い、LLM が分析・起案・実装・壁打ち・意味的レビューを担う。

## プロダクトビジョンと設計原則

- **対象開発スタイル**: ウォーターフォール開発（要件定義 → 課題管理 → 方式検討 → 設計書作成 → 実装）とアジャイル開発（大小の機能追加）の両方に対応する。
- **人間×AI 協業の基本姿勢**: ドキュメントを根拠として明確にしながら段階的に詳細化・具体化し、人間が意思決定し AI が分析・起案・実装を担う協業スタイルを中核とする。
- **CLI（決定論）と LLM（推論）の棲み分け**: 状態遷移・文書構造と根拠リンクの管理・外部 I/O・機械ゲート・コンテキスト供給は `packages/adf/` の CLI が担い、意味創出・壁打ち・意味的レビューを LLM が担う。
- **Local-first と V字トレーサビリティ**: リポジトリ内の `.agentdev/adf.json` と `.agentdev/engine/` を標準の正とし（GitHub 参照のみ環境でも動作）、構築・製造フェーズから単体・結合・システムテストを含む V字モデルへ至るドキュメント間トレーサビリティを担保する。

## クイックスタート

```bash
cd packages/adf
bun test
bun run build
bun run src/cli/main.ts --help
```

主なサブコマンド:

- `adf init` / `adf status` / `adf next`
- `adf context (--initiative <id> | --case <id>)`
- `adf phase start|tasks add|tasks retire|apply|transition`
- `adf trace node add|remove|link add|remove|check|coverage|impact`
- `adf case open|ready|run|block|close`
- `adf gh issue view|create|comment | pr view`
- `adf learning add|list`
- `adf worktree list|create|remove`
- `adf verify [--cmd <command>]...`

LLM 向けの最小協業ガイドは [PROMPT.md](packages/adf/PROMPT.md) を参照する。ドキュメント全体は [docs/INDEX.md](docs/INDEX.md) を起点に、設計思想・憲章（[charter.md](docs/charter.md)）、アーキテクチャ設計（[unified-cli-architecture.md](docs/designs/foundations/unified-cli-architecture.md)）、導入・開発手順（[setup-and-contributing.md](docs/guides/setup-and-contributing.md)）を参照する。
