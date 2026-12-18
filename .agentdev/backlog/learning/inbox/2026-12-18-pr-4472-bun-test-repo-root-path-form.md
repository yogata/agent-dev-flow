---
id: 2026-12-18-pr-4472-bun-test-repo-root-path-form
created_at: 2026-12-18T22:53:00+09:00
source: case-run/case-close (Root Case #4467 Wave 2。PR #4472 本文 Findings / Capture候補 learning から capture)
status: unreviewed
---

## 2026-12-18: bun test は repo root 起点の path 形が正規形で scripts dir 起点は process.cwd() 依存テストを壊す

- **問題事象**: bun test を scripts dir 起点で実行すると、process.cwd() を REPO_ROOT と解決するテストが ENOENT で失敗する
- **発生局面**: 検証（Epic #4467 Wave 2 Issue #4470 の機械検査一式）
- **検知方法**: integrity suite の scripts dir 起点実行での ENOENT 再現と、repo root 起点実行での解消確認
- **根本原因**: 一部テストが process.cwd() から REPO_ROOT を導出する実装であり、cwd がリポジトリルートでない実行形態と非互換
- **自律対応内容**: bun test は repo root（worktree 実行時は worktree root）を cwd として path 形（`bun test ./src/common/skills/X/scripts/`）で実行する正規形へ統一し、全 suite を 0 fail で確認
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（QG-4 の bun test 正規形（実行形態契約）と同じ規律）
- **横展開観点**: bun test の単独実行・フル suite を問わず、cwd はリポジトリルートへ統一し対象を `./` prefix 付きパスで指定する。scripts dir への cd はしない
- **再発条件**: 検証コマンドを scripts dir を cwd として起動する場合
- **予防策候補**: run-gate / 検証手順の呼出し形式を repo root 起点の path 形に統一する。`bun --cwd` を使う typecheck 系と区別して記録する
- **想定反映先**: `agentdev-quality-gates` の bun test 実行形態契約、case-run の検証手順
- **関連**: PR #4472、Issue #4470、qg-4-final-acceptance.md「bun test フル suite 正規形（実行形態契約）」
- **タグ**: `#bun` `#テスト実行形態` `#cwd依存`
