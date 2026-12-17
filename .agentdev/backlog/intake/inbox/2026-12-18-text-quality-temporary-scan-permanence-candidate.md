---
id: 2026-12-18-text-quality-temporary-scan-permanence-candidate
created_at: 2026-12-18T07:36:00+09:00
source: case-close (Root Case #4464 の case-close。PR #4466 本文の Findings 節から分離)
status: unreviewed
---

# REQ-130 検証で用いた一時スキャン（文章品質機械検査）の恒久化要否の判断候補

- **課題**: REQ-130（Root Case #4464）の検証で用いた一時スキャン（母集団の括弧累積検査、docs/ の行単位判定、節参照の実在検査、SKILL.md frontmatter の YAML 解析等）は、恒久検査コードとしない前提の Case 一時資材である。同種の文章品質機械検査を恒久化する要否は未判断である
- **期待する処分**: 恒久化の要否判断。恒久化する場合は REQ-130 の検証方法が「恒久の検査コードを新設しない」ことを規定しているため、別要件として整理する（既存の検証エンジンへ統合する形か、独立の検査として新設する形かも含む）
- **出典**: Root Case #4464 の case-close（PR #4466 本文の Findings 節。case-run の V-2 確認から引き継ぎ、2026-12-18）
- **実証根拠**: REQ-130 の検証方法は一時的な検索を規定。case-close で実施した検査資材は `.agentdev/tmp/case-close-4464/` 配下と worktree から引き継いだ `carried-from-worktree/case-4464/verify-v-a` `verify-v-b` 配下に保存済み
