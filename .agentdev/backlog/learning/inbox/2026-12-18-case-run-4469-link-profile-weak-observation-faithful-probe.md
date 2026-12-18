---
id: 2026-12-18-case-run-4469-link-profile-weak-observation-faithful-probe
created_at: 2026-12-18T19:52:53+09:00
source: case-run Wave 1（DEL-4469）の検証。独立検証 V1 で検出し PR #4471 本文を観測訂正
status: unreviewed
---

# 配布依存境界 link profile の部分的 junction 再現は弱い観測を生む（scanned 数の基線突合を省略しない）

- **問題事象**: worktree 環境の link profile は junction が未伝播のため観測能力が弱い。実装担当の probe は .agents/skills 35 junction のみ再現で scanned 439（基線 947）となり、基線 parity を示せなかった
- **発生局面**: case-run Wave 1（DEL-4469）の検証。V1 独立検証で「link scanned 439 は弱い観測」と検出、PR 本文を観測訂正
- **検知方法**: scanned 数と基線（main root 実行の 947）の不一致
- **根本原因**: probe の junction 再現が不完全。必要な実ジャンクションは commands 1 / plugins 2 / tools 2 / .agents/agentdev 3 / .agents/skills 35 の計 43 本（うち .opencode/tools/agentdev-third-party は HEAD 非追跡のため空 target・内容寄与 0 ファイル）
- **自律対応内容**: HEAD の git archive 展開木へ main root の実ジャンクション 43 本を同一相対レイアウトで再現した probe で再実行 → scanned 947 / rules 510 / failures 0 で基線 parity。439 の記述は PR 本文から全置換。post-merge に main root 実 profile で再実行（947/510/0 で一致を確認）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 既存学習（2026-12-08-worktree-link-profile-distribution-boundary-scan-zero-needs-junction-context.md）の「scan 0 は junction コンテキスト欠如」に加え、「部分的 junction 再現は 0 でなく低値の弱い観測を生む」点が新しい。低値のまま failures 0 を合格根拠に使わない
- **再発条件**: worktree または複製木で link profile を実行する場合
- **予防策候補**: link profile の観測は scanned 数の基線 parity を必須条件にする。probe を作る場合は main root の実ジャンクション配置を完全再現する
- **想定反映先**: 特になし
- **関連**: Issue #4469、PR #4471（検証差分・観測訂正）、2026-12-08 の既存学習
- **タグ**: `#配布依存境界` `#検証` `#junction`
