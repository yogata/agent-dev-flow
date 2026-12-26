---
id: 2026-12-26-case-close-4518-write-guard-does-not-inspect-gh-api-calls-inside-scripts
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。GitHub の読取経路の見直しから)
status: unreviewed
---

# agentdev-gh-write-guard の検査はコマンド文字列に限られるため、script の内部で gh api を呼び出す経路は検査を受けない。knowledge が定める読取の代替経路にこの経路は含まれない

- **課題**: `agentdev-gh-write-guard` はコマンド実行系ツールへ渡されたコマンド文字列を検査する。script ファイルの内部で `gh api` (GET) を呼び出す経路は、コマンド文字列に gh の呼出が現れないため guard の検査を受けない。本 Case では、Custom Tool の comment_list からコメント本文を取得できなかった時点で、内部で `gh api` の GET のみを実行する読み取り専用の helper script によりコメント本文を取得した。この経路は block されずに実行された。`docs/knowledge/gh-write-guard-and-api-alternatives.md` が定める読取の代替経路は「読み取り専用サブコマンド」と「Custom Tool」の 2 つで、script による `gh api` は含まれない。learning `2026-12-25-case-close-4500-read-only-gh-api-body-files-when-running-server-rejects-comment-list-output-dir` の横展開の案内は「読み取り専用の gh による取得」であり、呼出形式を定めていない。
- **期待する処分**: GitHub の読取は agentdev_gh の読取操作を第一とし、契約にない情報は gh の読み取り専用サブコマンドで取得すること、script から `gh api` を呼び出す経路は guard の検査を受けないため使わないことを、knowledge と learning の案内に反映するか否かの判断。
- **出典**: Root Case #4518 の case-close (2026-12-26)。GitHub の読取経路の見直し。
- **実証根拠**: `src/opencode/plugins/agentdev-gh-write-guard/README.md` の 7 行 (コマンド実行系ツールの引数を検査する) と 25 行 (許容: `gh issue view/list/status`、`gh api`（GET）)。`docs/knowledge/gh-write-guard-and-api-alternatives.md` の 11〜14 行。本 Case の case-close で、helper script が block されずに完了し、コメント本文のファイルを作成していたこと。
