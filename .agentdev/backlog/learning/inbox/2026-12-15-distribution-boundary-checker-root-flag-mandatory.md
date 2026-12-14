---
id: 2026-12-15-distribution-boundary-checker-root-flag-mandatory
created_at: 2026-12-15T05:25:40+09:00
source: case-close capture (Root Case #4458、PR #4460 本文「Findings/ Capture候補」learning。DEL-4458-3 report「Findings / Capture候補」由来)
status: unreviewed
---

# check_distribution_boundary.ts は --root を省略すると cwd を repoRoot と解釈して zero-targets の invalid execution（exit 1）を返す（信頼できる実行は --root 明示が必須）

- **問題事象**: `check_distribution_boundary.ts` を --root 省略で実行すると cwd を repoRoot と解釈し、zero-targets の invalid execution（exit 1）が返った
- **発生局面**: case-run 検証（配布依存境界 checker の実行。PR #4460）
- **検知方法**: 実行結果が zero-targets かつ exit 1 であることの確認
- **根本原因**: --root 省略時の解釈が cwd を repoRoot とする仕様であり、実行場所によって列挙対象が消える
- **自律対応内容**: --root を明示した実行に統一した（--profile source: scanned_files=487 / hits 0、--profile link: scanned_files=473 / hits 0）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: checker 系 script は省略時解釈に依存せず引数を明示して実行する。zero-targets は pass ではなく無効実行として扱う（bun test の zero-targets と同一方向。learning: 2026-12-08-bun-test-filter-zero-targets-exit-1-is-not-pass.md）
- **再発条件**: --root を省略して配布依存境界 checker を実行した場合
- **予防策候補**: checker 実行手順に --root 明示を必須化する。zero-targets の結果は無効実行として記録し pass 扱いしない
- **想定反映先**: 配布依存境界 checker の実行契約、case-run / case-close の検証手順
- **関連**: PR #4460、Root Case #4458（DEL-4458-3 report）、learning: 2026-12-03-worktree-link-profile-zero-targets-host-root-valid-run.md（junction 起因の zero-targets・別原因）
- **タグ**: `#checker` `#zero-targets` `#配布境界`
