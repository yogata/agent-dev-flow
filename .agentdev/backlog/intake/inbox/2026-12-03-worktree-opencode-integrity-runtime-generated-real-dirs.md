---
id: 2026-12-03-worktree-opencode-integrity-runtime-generated-real-dirs
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4343 本文「Findings/ Capture候補」の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# worktree の .opencode/skills/repo-agentdev-integrity/ 配下に実ディレクトリが実行時生成される現象が未調査

- **課題**: worktree で checker を実行した際、`.opencode/skills/repo-agentdev-integrity/` 配下に実ディレクトリ（data・engine）が実行時生成された。ジャンクション未伝播の worktree の `.opencode` 配下に実行時生成物が置かれる構造への観察であり、当該 Case の対応外のため未調査
- **期待する処分**: 実行時生成の発生経路（どの checker・どの構成で data・engine が生成されるか）を特定し、実行時生成物の配置先が tracked copy 投影と衝突しない構造かを正規経路で確認する
- **出典**: PR #4343 本文「Findings/ Capture候補」（case-run の checker 実行時の観察）。Epic #4333 対応記録コメント 7361697851 の intake 候補 2 件目
- **実証根拠**: worktree での checker 実行（2026-12-02・PR #4343 検証時）で `.opencode/skills/repo-agentdev-integrity/` 配下の data・engine 実ディレクトリ生成を確認
- **関連**: Issue #4333、PR #4343
