---
id: 2026-12-26-case-close-4518-github-records-contain-machine-specific-and-temp-paths
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。GitHub 記録の照合 (検証担当の指摘) と、完了記録コメントの執筆に関する監督指示から)
status: unreviewed
---

# PR 本文と完了記録コメントにマシン固有の絶対パスと一時領域のパスが残る。GitHub へ書く記録の記述基準にこれらを書かない規定が見当たらない

- **課題**: PR 本文と完了記録コメントに、実行したマシンの絶対パス (`C:/Users/<ローカルのアカウント名>/work/...` 形式) と一時領域のパス (`.agentdev/tmp/<Issue 番号>/...` 形式) が残っている。他のマシンでは再現できない情報で、ローカルのアカウント名を含む。`src/common` の template と references を確認した限りでは、PR 本文と工程記録コメントにマシン固有の絶対パスと一時領域のパスを書かないという規定は見当たらない。Root Case #4518 の完了記録では、監督指示により root の絶対パスは 1 箇所 (`<root>` の定義) にとどめ、一時領域のパスは書いていない。
- **期待する処分**: PR 本文と工程記録コメントの記述基準 (`agentdev-workflow-templates` の template と案内文、各 workflow skill の記録手順) に、マシン固有の絶対パスと一時領域のパスを書かないこと (root は `<repo root>` 等で表し、証跡は GitHub 上の記録で完結させること) を加えるか否かの判断。
- **出典**: 子 #4520〜#4523 の case-close の PR 本文と完了記録コメント。Root Case #4518 の case-close での監督指示 (2026-12-26)。
- **実証根拠**: PR #4524 本文の 5 行 (worktree root の絶対パスと `.agentdev/tmp/4520/` 配下の参照)、PR #4525 本文の 1 行 (worktree root の絶対パス)、#4520 の完了記録コメント 8078738242 の 2 行 (検証差分の表で root を絶対パスで記載)。前の Epic (#4508) の完了記録コメント 8067840911 も root を絶対パスで記載している。#4521〜#4523 の完了記録コメントは root を「main branch の作業コピーの root」等の表現で書いている。GitHub 記録に書いた一時領域のパスは、掃除の後は参照先が存在しなくなる。
