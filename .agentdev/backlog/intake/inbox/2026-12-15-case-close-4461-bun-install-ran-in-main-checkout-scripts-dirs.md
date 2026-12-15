---
id: 2026-12-15-case-close-4461-bun-install-ran-in-main-checkout-scripts-dirs
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文「Findings/ Capture候補 / intake」。発見元: stage 4 の委譲中の自己申告)
status: unreviewed
---

# stage 4 の委譲中に bun install を worktree ではなく main リポジトリ側の 4 scripts ディレクトリで実行した

- **課題**: stage 4 の委譲中に、依存整備（`bun install --frozen-lockfile`）を worktree ではなく main リポジトリ側の 4 scripts ディレクトリ（case-open / case-ready / case-close / artifact-validation）で実行した。影響は gitignore 対象の node_modules のみで、追跡ファイルへの影響はない（main の `git status` は clean）。main の作業ディレクトリへの副作用として記録する
- **期待する処分**: 委譲プロンプトに作業ディレクトリ（worktree の絶対パス）と「main リポジトリ側で依存整備を実行しない」旨を明記する運用の徹底。main 側 4 ディレクトリの node_modules は gitignore 対象のためそのまま（merge 後の main root で型検査 gate を実行する場合は必要）
- **出典**: PR #4463 本文「Findings/ Capture候補 / intake」。Root Case #4461
- **実証根拠**: 2026-12-15 の main root 確認で、4 scripts ディレクトリに `node_modules/typescript/bin/tsc` が存在。`git status --porcelain` は空、`git ls-files --others --exclude-standard` は 0 件。case-close の再発行実行（main root）の型検査 gate 4 件はこの node_modules を利用して終了コード 0
