---
id: 2026-12-07-ps1-adf-covers-inline-scan-out-of-scope-sidecar-vs-inline-placement
created_at: 2026-12-07T21:50:00+09:00
source: case-close capture (PR #4386 の Findings/learning。Root Case #4383)
status: unreviewed
---

# .ps1 の inline ADF-COVERS 宣言は checker 走査対象外。inline 宣言を持つ .ts への追加は既存 inline 宣言行への ID 追加が conflict 回避の正解

- **問題事象**: `.ps1` ファイルの inline `ADF-COVERS` 宣言は checker の走査対象外 (拡張子 .md/.ts のみ) であるため、`.ps1` テストの対応宣言は sidecar が正の計上先になる。加えて、inline 宣言を既に持つ `.ts` テストへの sidecar 併用は ID 集合不一致の conflict となる (RA-013 の機械的制約 (1))
- **発生局面**: 実装（case-run の RA-013 対応宣言復旧）
- **検知方法**: PR 本文の記載範囲では未記録
- **根本原因**: checker の宣言走査対象が拡張子 .md/.ts に限られ `.ps1` の inline 宣言が計上されないこと、および inline 宣言を持つ付け先への sidecar 併用が ID 集合不一致の conflict になる機械的制約のため
- **自律対応内容**: RA-013 の付け先のうち REQ-099-001 → `src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts` (L1)、REQ-009-018 → `scripts/self/release/scripts-behavior.test.ts` (L37) の 2 件は既存 inline `ADF-COVERS(verification)` 宣言行へ ID を追加し、`.ps1` テスト (`scripts/self/release/installer-host-projection.Tests.ps1` へ REQ-009-019、`scripts/self/release/stale-cleanup-behavior.Tests.ps1` へ REQ-009-020) は sidecar `traceability/installer-host-projection.yaml` へ宣言した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 対応宣言の計上先はファイル拡張子と既存宣言の有無で決まる。inline `ADF-COVERS` 宣言を既に持つ `.ts` テストには sidecar でなく既存 inline 宣言行へ ID を追加する
- **再発条件**: inline 宣言を既に持つ `.ts` テストを付け先として sidecar に対応宣言を追加する場合 (ID 集合不一致の conflict)。`.ps1` テストの宣言を inline で書く場合 (走査対象外で計上されない)
- **予防策候補**: 対応宣言の追加前に付け先の拡張子と既存宣言 (inline か sidecar か) を確認して計上先を決める
- **想定反映先**: PR 本文の記載範囲では未記録
- **関連**: PR #4386、Issue #4383、RA-013、`traceability/installer-host-projection.yaml`、`src/common/skills/repo-agentdev-integrity/scripts/tests/skills_structure.test.ts`、`scripts/self/release/scripts-behavior.test.ts`
- **タグ**: `#traceability` `#adf-covers` `#sidecar` `#inline-declaration`
