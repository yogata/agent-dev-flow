id: 2026-11-29-integrity-wrapper-skip-path-resolution
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4278 本文 Findings/learning・case-run DEL-4263-3 記録の回収。委譲 DEL-4244-W2-CLOSE-2）
status: unreviewed
---
integrity suite の wrapper 試験 2 件は相対パス解決が実因の恒常 skip（正規整備手段メッセージは依存未解決を案内するが不一致）
**問題事象**: integrity suite の wrapper 試験 2 件（REQ-117-007 case_run_scripts_typecheck / REQ-113-002 local_package_typecheck）は `path.resolve(import.meta.dir, "../../../src/common/...")` の相対パスが不存在パスに解決されるため、依存をインストール済みでも恒常 skip になる。正規整備手段のメッセージは依存未解決を案内するが実因はパス解決で、案内に従っても解消しない。bun install 後の再実行でも skip 不変を確認。
- **発生局面**: QG-4 checker 実測（full integrity suite・worktree / host root 双方・2026-11-28〜29）
**検知方法**: suite 結果の skip 2 件と wrapper 試験の skip 理由
**根本原因**: wrapper 試験内の相対パス解決基準（import.meta.dir からの階層数）が配置変更に追随していない。
- **自律対応内容**: 下位 typecheck を直接実行（case-run scripts `bun run typecheck`・exit 0）して skip 分の意図を補完し、skip を環境依存・既知として記録（fail 由来ではなく skip 由来分類）。
- **ユーザー確認有無**: なし
**Decision/REQ/spec影響**: なし（観測と記録のみ）
- **横展開観点**: import.meta.dir 基準の相対パスを持つ wrapper・検証スクリプトは配置変更で同一毛病を持ち得る。
- **再発条件**: wrapper 試験のパス解決階層が実配置と一致しない環境での suite 実行。
- **予防策候補**: wrapper 試験のパス解決を repo root 検出（cli_utils findRepoRoot 相当）へ寄せる改善候補。skip 時の案内メッセージと実因の一致確認。
- **想定反映先**: integrity suite wrapper 試験の整備、skip 案内メッセージの修正
**関連**: `.agentdev/backlog/intake/inbox/2026-11-25-typecheck-embedded-tests-always-skip.md`（隣接課題）
**タグ**: `#integrity` `#skip` `#path-resolution` `#wrapper`
