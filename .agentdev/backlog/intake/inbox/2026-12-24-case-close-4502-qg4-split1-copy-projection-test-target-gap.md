---
id: 2026-12-24-case-close-4502-qg4-split1-copy-projection-test-target-gap
created_at: 2026-12-24T23:32:00+09:00
source: case-close capture (Issue #4502〔Epic #4500 Wave 1〕の case-close。case-close 実行中の実観測)
status: unreviewed
---

# QG-4 の bun test フル suite 正規形の分割① は worktree でテスト対象欠落になる

- **課題**: qg-4-final-acceptance.md の「3 cwd 分割実行」は分割① を `bun test ./.opencode/skills/<integrity-detector-skill>/scripts/` と定めるが、worktree では copy 投影側にテストファイルが投影されない（bun test は「filters did not match any test files」で終了コード 1）。既存の環境差条項（分割③ の plugins 対象欠落）は分割① を対象にしていない。worktree での正規形実行は分割① を src 側実体（`./src/common/skills/repo-agentdev-integrity/scripts/`、1005 tests / 31 files）で代替するか、対象欠落を未実施として記録するかの判断を各実行が個別に行っている。
- **期待する処分**: qg-4-final-acceptance.md の環境差条項（「worktree での分割③ 対象欠落の環境差」）への分割① の対象欠落の追記候補（copy 投影がテストファイルを含まないことの明記と src 側実体での代替実行の明文化）。選択は intake pipeline の判断対象であり、本 item は現状と候補の列挙のみを行う。
- **出典**: Issue #4502 の case-close での bun test 実行実測（worktree 4502-feature、HEAD 76de2c0d8）。`bun test ./.opencode/skills/repo-agentdev-integrity/scripts/` の stderr「The following filters did not match any test files ... 7 files were searched」。
- **実証根拠**: 2026-12-24 の case-close 機械検査。copy 投影側 scripts 配下に *.test.ts が 0 件（bun test の file 検索 7 件すべて非テスト）。src 側実体の代替実行は Ran 1005 tests across 31 files、exit 0。
