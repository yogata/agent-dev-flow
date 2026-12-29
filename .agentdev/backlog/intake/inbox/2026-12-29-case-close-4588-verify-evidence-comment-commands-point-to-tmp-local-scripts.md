---
id: 2026-12-29-case-close-4588-verify-evidence-comment-commands-point-to-tmp-local-scripts
created_at: 2026-12-29T21:20:00+09:00
source: case-close capture (Epic #4588〔RU-0363〕の最終 case-close。case-run の統括が記録した観察のうち、子 #4596 の検証証拠コメントが機械判定の命令を .agentdev/tmp/ 配下のローカルファイルへのパスで書いていることを監督指示により登録。処理は backlog-auto に委ねる)
status: unreviewed
---

# 実行担当の検証証拠コメント（#4596 の 8182836387）が、機械判定の命令を `.agentdev/tmp/` 配下のローカルのスクリプトファイルへのパスで書いている。結果は全文あるが命令は再実行できない

- **課題**: 子 #4596 の case-run 検証証拠コメント 8182836387 は、CC-1〜CC-4 の機械判定の命令を `node C:/Users/ogatay/work/agent-dev-flow/.agentdev/tmp/case-4596/scripts/verify-cc1.js`（cc2・cc3・cc4 も同様）、`node .../.agentdev/tmp/case-4596/scripts/run-in-worktree.js bun test ...`、run-gate の `--scratch .../.agentdev/tmp/case-4596/run-gate` など、マシン固有の絶対パスと `.agentdev/tmp/` 配下のスクリプトファイルへのパスで記している。判定に使った数値と結果は全文が書かれているが、スクリプト本体は一時領域にあり、case-run の終了時に削除されるため、コメントだけから命令を再実行することはできない。再実行できる自己完結の命令は、case-close の評価記録コメント 8183301371 の付録 [V1]〜[V3]（script 全文）にある。既存 intake `2026-12-26-case-close-4518-github-records-contain-machine-specific-and-temp-paths.md` は PR 本文と完了記録コメントを対象としており、case-run の実行担当が書く検証証拠コメント（SSoT コメント）で機械判定の本体を一時領域のファイル参照にする書き方を明示していない。
- **実証根拠**: #4596 の検証証拠コメント 8182836387 の 18 行（run-gate 形式の `--scratch` に `.agentdev/tmp/case-4596/run-gate`）、29・48・60 行（`verify-cc1.js`・`verify-cc2.js`・`verify-cc3.js`）、72・73 行（`verify-cc4.js group` / `designs`）、108 行（`run-in-worktree.js`）。case-close 評価記録コメント 8183301371 の付録 [V1]〜[V3]。case-run の終了時に `.agentdev/tmp/case-4596/` は削除済み。
- **期待する処分**: backlog-review で、(1) case-run の検証証拠コメントの記述基準へ「機械判定の本体となる script はコメント内に自己完結の形で掲載し、一時領域のファイルパスの参照だけにしない」ことを加える、(2) GitHub 記録にマシン固有の絶対パスと一時領域のパスを書かない規定（既存 intake 4518 の処分）の対象に case-run の検証証拠コメントを含める、のいずれかを判断する。個別の修正は行っていない。
- **出典**: #4596 の検証証拠コメント 8182836387 と case-close 評価記録コメント 8183301371、Epic #4588、intake `2026-12-26-case-close-4518-github-records-contain-machine-specific-and-temp-paths.md`、`agentdev-workflow-case-run` の record-comments（検証証拠コメントの様式）。
