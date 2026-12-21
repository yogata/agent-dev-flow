# OpenCode CLI・server 再起動・gh-write-guard 実行ハーネス知見

## 背景

OpenCode CLI 実行、server 再起動を伴う長時間委譲、および `agentdev-gh-write-guard` の挙動に関して実機固有の制約が多数観測された。

## 問題

`opencode run` の `--dir` 必須性・CLI 制約、server 再起動による background task 404 と検証連続性喪失、`gh api` 読み取り呼び出しの write-guard ブロック、`issue_read` 長文折り返し回避が体系化されていない。

## 望ましい変更

実行ハーネスとガード機構の仕様・回避手順を知識文書として明文化する。

## 対象範囲

### 対象

- `opencode` CLI、長時間委譲の再開、GitHub 読み取り代替経路

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| project knowledge | `docs/knowledge/`（OpenCode ハーネス運用知見） | `--dir` 必須・再起動時の同期継続・`opencode.log` 診断を整理 |
| 既存知識更新 | `src/common/guards/gh-write/` 利用知見 | `gh api` ブロック条件と `gh issue view --json` 代替を整理 |

## 既存対策確認

- **確認結果**: 一部既存知識あり（不足領域の補完）
- **該当ファイル**: `opencode` CLI、長時間委譲の再開、GitHub 読み取り代替経路
- **ギャップ分類**: なし
- **ギャップ詳細**: `opencode run` の `--dir` 必須性・CLI 制約、server 再起動による background task 404 と検証連続性喪失、`gh api` 読み取り呼び出しの write-guard ブロック、`issue_read` 長文折り返し回避が体系化されていない。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 5件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: OpenCode CLI・server 再起動・gh-write-guard 実行ハーネス知見（統合件数: 5件）
- **根拠**:
- `2026-11-30-opencode-run-cwd-project-resolution.md`: opencode runがプロセスcwdではなく--dir明示指定でprojectを解決するという外部ツール固有の環境知見であり、知識文書として保存すべきである。
- `2026-12-01-opencode-launch-diagnostics-user-config-log-err-id.md`: ユーザー全体設定の影響確認とopencode.logのerr ID参照により導入構成起因か提供元障害かを切り分ける知見は、環境知識として保存すべきである。
- `2026-12-02-opencode-run-cli-observations.md`: opencode runの--command不具合、skill自動ロード失敗、早期停止等のCLI実機所見とmessage形式・-c継続による回避運用は再利用可能な環境知識である。
- `2026-12-20-case-close-4477-host-memory-harness-exit-invalidates-verification.md`: ホストのメモリ不足等でハーネスが終了し server 稼働区間が断絶した場合、終了前後の検証結果を証拠として連結せず再検証するという環境依存原則であるため。
- `2026-12-21-case-close-4483-gh-api-blocked-by-write-guard.md`: 読み取り用途でも method 未指定の gh api が agentdev-gh-write-guard にブロックされる実行環境の仕様と代替手段（gh issue view --json / Custom Tool）の知見であるため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: chore
- **推奨ラベル**: documentation
- **関連Issue**: なし
