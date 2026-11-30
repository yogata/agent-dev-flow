---
id: 2026-11-30-canon-rel-unused-constant
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文 Findings/learning の品質レビュー所見、.agentdev/tmp/case-close-4252/rebase-verify/REBASE-VERIFY-REPORT.md)
status: unreviewed
---

# race-worker 除去後の distribution-exclusion-consistency.test.ts の CANON_REL 未使用定数 (DEL-4252-6 の品質レビュー所見)

- **課題**: `distribution-exclusion-consistency.test.ts` の CANON_REL 定数が base から未使用のまま残存している (DEL-4252-6 の品質レビュー所見)。base・main・branch・HEAD のすべてで宣言 1 回のみで、本 PR の変更起因ではない軽微な既存所見。
- **期待する処分**: 未使用定数の除去の判断 (軽微な既存所見の掃除)
- **出典**: PR #4282 本文 Findings/learning (品質レビュー所見として記録。split rule により具体的修正対象のため intake へ分離)
- **実証根拠**: V4・V8 の観測 (base 7e8d6a394・main・branch bcbc718bb・HEAD 8f2824b0e のすべてで CANON_REL は宣言 1 回のみ、使用なし)。race-worker 自体は DEL-4252-5 で除去済み
