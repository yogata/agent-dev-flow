---
id: 2026-12-02-issue-close-requires-acceptance-record-foreign-repo
created_at: 2026-12-02T19:05:00+09:00
source: case-close capture (Issue #4302 / PR #4332 Findings の intake 候補。root 25 最終報告)
status: unreviewed
---

# agentdev_gh の issue_close が close acceptance record を要求するため外部リポジトリの Issue を close できない

- **課題**: 隔離リポジトリ yogata/adf-gh-isolated-verify の Issue #18 (旧実装 PR #4319 の TS-003 検証で作成) は、agentdev_gh の issue_close が close acceptance record を要求するため close できなかった。検証用の隔離リポジトリには ADF の正規記録が存在しないため、機械工程の前提が成立しない
- **期待する処分**: 検証用リポジトリなど ADF 正規記録を持たない対象への issue close の扱い (監督側の操作を許容する、または close 操作に文書上の例外を設ける) を仕様として明確化する
- **出典**: Issue #4302 / PR #4332 Findings
- **実証根拠**: Issue #18 の close を agentdev_gh から試みて拒否された観測 (2026-12-02、root 25 の case-close)。監督が gh で close した際は agentdev_gh 経由ではないため工程記録は残らない
- **関連**: Issue #4302、PR #4332、yogata/adf-gh-isolated-verify Issue #18
