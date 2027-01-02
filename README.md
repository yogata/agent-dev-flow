<!-- ADF-COVERS(implementation): REQ-050-014, REQ-005-010, REQ-111-013 -->
# agent-dev-flow

AgentDevFlow は AI エージェントによる開発ワークフローを支えるプラグインである。
コマンドのプレフィックスは `/agentdev/*`、スキルのプレフィックスは `agentdev-*`、ドメイン状態ディレクトリは `.agentdev/` である。
要求の形成から Issue 実行、完了までの工程と成果物を一元管理する。

## プロダクトビジョンと設計原則

- **対象開発スタイル**: ウォーターフォール開発（要件定義 → 課題管理 → 方式検討 → 設計書作成 → 実装）とアジャイル開発（大小の機能追加）の両方に対応するワークフローエンジンである。
- **人間×AI 協業の基本姿勢**: ドキュメントを根拠として明確にしながら段階的に詳細化・具体化し、人間が意思決定し AI が分析・起案・実装を担う協業スタイルを中核とする。
- **CLI（決定論）と LLM（推論）の棲み分け**: ワークフローの状態遷移・文書構造と根拠リンクの管理・外部 I/O・機械ゲート・コンテキスト供給と出力スキーマ検証はホスト非依存の決定論的コード（CLI）が担い、要件の掘り下げ・方式検討・設計起案・実装・壁打ち・意味的レビューを LLM が担う。
- **Local-first と V字トレーサビリティ**: リポジトリ内の永続状態を標準の正とする Local-first 設計（GitHub 参照のみ環境でも動作）を基本とし、ドキュメント間のトレーサビリティをまずは構築・製造フェーズまで担保し、単体・結合・システムテストを含む V字モデル対応へ発展させる。

## 最小クイックスタート

```
/agentdev/case-define   # 要件・設計・意思決定の実ファイルを直接更新し、設計 PR と Issue を 1 工程で確定させる（通常変更・設計変更）
/agentdev/case-fast     # 設計判断を伴わない小規模変更・バグ修正を 1 Issue / 1 PR で完結させる（軽量実行）
```

要求の継続的な蓄積・整理は `/agentdev/backlog-auto`（要求蓄積入口）から始める。生成された RU 一式は backlog-auto の一気通貫実行で要件定義接続（`/agentdev/case-define`）→ 実行接続へ自動接続され、一式全体の完了判定とパッチリリース作成まで進む（利用者判断境界は維持）。RU は `/agentdev/case-define` または `/agentdev/case-fast` へ直接渡すこともできる。

工程駆動実行は、テーマ初回形成（`/agentdev/phase-tasks-create`）、テーマ更新（`/agentdev/phase-tasks-update`）、正規成果物への反映（`/agentdev/phase-artifacts-update`）、独立レビュー（`/agentdev/phase-review`）の4操作と利用者判断による工程遷移（`/agentdev/phase-transition`）からなる経路であり、上記の変更駆動経路と別経路として併存する。後継経路の実現・採用まで現行の変更駆動経路が正であり、変更駆動の実行に工程駆動の操作や遷移を前置しない。

## 主要導線

| 対象 | リンク |
|------|--------|
| コマンドの選び方（入口表） | [コマンド選択](docs/guides/command-selection.md) |
| コマンド一覧、入出力リファレンス | [コマンドリファレンス](src/common/commands/agentdev/README.md) |
| ガイド入口 | [ガイド](docs/guides/INDEX.md) |
| 成果物、状態モデル | [成果物、状態モデル](docs/guides/artifacts-and-state.md) |
| 用語集 | [用語集](docs/guides/glossary.md) |
| システム仕様 | [system.md](docs/designs/foundations/system.md) |
| 適用プロジェクトへの導入 | [Consumer Project 導入](docs/guides/consumer-project-setup.md) |

配布コマンドの索引（要求入口の case-define / case-fast / backlog-auto、工程駆動実行の phase 系 5 操作、構成移行の migrate の公開 9 コマンド）。
コマンドの一覧、入出力、内部 workflow（intake・learning・inspect 系、backlog-review、case 系内部 lifecycle 段階）の対応は、正規参照表である[コマンドリファレンス](src/common/commands/agentdev/README.md)を参照する。詳細な選び方は上表の[コマンド選択](docs/guides/command-selection.md)を参照する。
