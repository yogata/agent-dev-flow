---
id: 2026-11-30-req-099-042-content-mismatch-verification-granularity
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。Issue #4251 検証証拠コメント 7263632965 所見 (1)、.agentdev/tmp/case-close-4251/fix-verify/fix-verify-details.md 親の判断を要する点 1)
status: unreviewed
---

# REQ-099-042 の「内容不一致を個別に検出」を立証する stale-cleanup 試験の verification 宣言が REQ-099-038 のみ

- **課題**: REQ-099-042 の「内容不一致を個別に検出」の立証配置の宣言粒度の問題。15 選択試験への移管で「欠落・余分」は立証されるが、「内容不一致 (リンク先不一致)」の検出挙動を立証するのは stale-cleanup-behavior.Tests.ps1 の TS-006/TS-007 (wrong-target 修復・衝突保持) であり、その sidecar verification 宣言は REQ-099-038 のみで REQ-099-042 に紐付いていない。検証自体は repo 内に存在し実測 PASS している。
- **期待する処分**: REQ-099-042 の検証義務の宣言粒度の判断 (stale-cleanup 試験への REQ-099-042 宣言追加、または現状の追認)
- **出典**: Issue #4251 検証証拠コメント 7263632965 所見 (1「完了を阻害しない」)、V7 独立検証詳細 (.agentdev/tmp/case-close-4251/fix-verify/fix-verify-details.md) 親の判断を要する点 1
- **実証根拠**: 15 選択試験 (scripts-behavior.test.ts) のパス集合突合は欠落・余分のみ立証。内容不一致の検出実装は install.ps1 / self-sync.ps1 / install-sync-common.ps1 (Test-JunctionTargetMatchesSource) が担い、挙動試験は stale-cleanup TS-006/TS-007 (実測 PASS 139/139)。sidecar の stale-cleanup 宣言は REQ-099-038 のみ (V7 実測)
