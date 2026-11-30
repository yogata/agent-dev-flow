---
id: 2026-11-30-mech-gate-stderr-loss-manual-bun-test
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。launch-log.txt 13:40:59 (mech step は stderr を保存しない)、Issue #4254 検証証拠コメント 7269532468、mech-premerge-run1/mech-premerge-summary.json)
status: unreviewed
---

# 機械工程の integrity gate は stdout しか保存せず bun test の失敗明細 (stderr) が失われるため、失敗時は bun test を別途単独実行して明細を特定する

- **問題事象**: close_mechanical_steps.ts の integrity gate は stdout しか保存せず、bun test の失敗明細と件数 (stderr 側) が機械工程の報告から失われる。#4254 の機械工程初回 fail (tests-src exit 1、full-integrity-suite と verification-scope-selection の 2 step) で失敗明細と件数が機械工程の記録から得られず、失敗由来の分類 (環境依存 vs 恒常) を機械工程の証跡だけでは行えなかった。計測 baseline: HEAD 9ceca29ca、2026-11-30 13:25:25〜13:33:31 JST、mech-premerge-run1/mech-premerge-summary.json
- **発生局面**: case-close (STEP-3 機械工程)
- **検知方法**: 機械工程の失敗時の summary JSON に bun test の明細が不在であることの確認
- **根本原因**: 機械工程の gate 実行が stdout のみを保持する設計 (bun test の件数サマリーと失敗明細は stderr 側)
- **自律対応内容**: 別途 bun test ./src/ を単独実行して 4077 pass / 0 fail / 2 skip を確認し、失敗明細と件数を独立に取得して失敗由来を環境依存と分類した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 機械工程の gate 失敗時は stderr の明細が機械工程の記録から得られない前提で、bun test を単独再実行して明細を取得する
- **再発条件**: 機械工程の gate (bun test を含む) が fail した場合
- **予防策候補**: 機械工程の IntegrityGateResult に stderr 保持・件数記録を追加する改善候補 (intake に記録。対応要否は別途判断)
- **想定反映先**: 機械工程の gate 実行契約 (証跡契約)
- **関連**: 2026-11-30-mechanical-gate-keeps-no-test-counts.md (Wave-2 由来の同趣旨の学び)、2026-11-29-bun-test-counts-on-stderr.md、2026-11-30-mech-gate-no-stderr-persist.md (stderr 保持の intake、.agentdev/backlog/intake/inbox/)
- **タグ**: `#機械工程` `#証跡` `#stderr`
