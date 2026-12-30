---
id: 2026-12-30-case-run-4617-ir055-repo-prefix-words-in-distribution-docs
created_at: 2026-12-30T19:25:00+09:00
source: case-run capture (Root Case #4615〔RU-0365〕の子 #4617 実装 PR #4625 の Findings / Capture候補から)
status: inbox
---

## 2026-12-30: src/ 配下の配布文書に「repo-root」等の repo-* プレフィックス語を書くと IR-055 で push が拒否される

- **問題事象**: src/ 配下の配布文書（design-principles.md の追記行 RA-010-3）に参照起点を示す語として「repo-root」を書き、pre-push の全量整合性チェック IR-055（配布物への repo-* 参照禁止・consumer 環境で未解決）で違反検出され push が物理ブロックされた。
- **発生局面**: 実装（子 #4617 の case-run、pre-push ゲート）
- **検知方法**: pre-push フックが呼ぶ全量整合性チェックの IR-055 違反報告。
- **根本原因**: repo-* プレフィックスは agent-dev-flow リポジトリ固有の参照を表す語彙で、配布物では consumer 環境で未解決になるため禁止されている。参照起点を示す自然な語として「repo-root」を選んでしまった。
- **自律対応内容**: 実行担当が「リポジトリのルートを起点とする相対パス」等の repo-* を含まない表現へ語彙修正を新規 commit（92446c7c）で追加し、再 push で全量整合 OK 24 / NG 0 を確認した。amend なし。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: src/ 配下へ文書を追記する際は「repo-root」「repo-relative」等の repo-* 語を参照起点として使わない。authoring 基準・Design 原則の文例でも repo-* を含まない表現を使う。
- **再発条件**: src/ 配下の文書に repo-* プレフィックス語を含む行を追加して push するとき。
- **予防策候補**: agentdev-authoring の配布物への語彙制約ガイドに repo-* プレフィックス（IR-055）を明記。または実行担当の委譲プロンプト標準文に「参照起点に repo-* を使わない」を含める。
- **想定反映先**: `agentdev-authoring` references（配布物の語彙制約）、`agentdev-workflow-case-run` の実行担当委譲プロンプト
- **関連**: Root Case #4615、Issue #4617、PR #4625、commit 92446c7c
- **タグ**: `#case-run` `#IR-055` `#distribution-boundary` `#authoring`
