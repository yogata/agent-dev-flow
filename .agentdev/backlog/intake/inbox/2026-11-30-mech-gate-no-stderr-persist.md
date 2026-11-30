---
id: 2026-11-30-mech-gate-no-stderr-persist
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。launch-log.txt 13:40:59、Issue #4254 検証証拠コメント 7269532468、mech-premerge-run1/mech-premerge-summary.json)
status: unreviewed
---

# close_mechanical_steps.ts の integrity gate が stderr を保存しない (bun test の失敗明細と件数が失われる)

- **課題**: case-close の機械工程 (close_mechanical_steps) の integrity gate は stdout しか保存せず、bun test の失敗明細と件数 (stderr 側) が報告に残らない。機械工程の gate が fail したとき、失敗明細・件数・失敗由来の分類 (環境依存 vs 恒常) に別途 bun test の単独再実行が必要になる。Wave-3 の機械工程初回 fail で機械工程の証跡から明細が得られず、独立再実行で補完した
- **期待する処分**: 機械工程の gate 実行の証跡契約に stderr 保持・件数記録を追加する改善の判断 (IntegrityGateResult への stderr 保持)
- **出典**: launch-log.txt 13:40:59 (mech step は stderr を保存しない)、Issue #4254 検証証拠コメント 7269532468 (機械工程初回失敗の記録)、case-close-4254/mech-premerge-run1/mech-premerge-summary.json
- **実証根拠**: 機械工程初回 (HEAD 9ceca29ca、2026-11-30 13:25:25〜13:33:31 JST) の summary JSON に full-integrity-suite / verification-scope-selection の fail があり、bun test の明細 (stderr) は不在。bun test ./src/ 単独実行 4077 pass / 0 fail / 2 skip で環境依存と分類して機械工程を再実行 (run2: 13/13 pass、accepted true)
- **関連**: learning: 2026-11-30-mech-gate-stderr-loss-manual-bun-test.md (失敗時の運用、.agentdev/backlog/learning/inbox/)、2026-11-30-mechanical-gate-keeps-no-test-counts.md (Wave-2 由来の同趣旨 learning)、2026-11-29-bun-test-counts-on-stderr.md
