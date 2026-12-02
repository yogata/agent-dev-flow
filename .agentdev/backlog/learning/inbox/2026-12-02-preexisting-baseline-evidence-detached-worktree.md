---
id: 2026-12-02-preexisting-baseline-evidence-detached-worktree
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0334 / Issue #4298。root 24 最終報告 2026-12-02)
status: unreviewed
---

# 既知違反 (pre-existing) の証拠取得には baseline commit の detached worktree での再現が必要

- **問題事象**: 「この違反は変更前からある」ことの証拠を、作業 worktree 内の cwd での型検査だけでは取れない。作業 worktree の HEAD には変更が乗っているため、比較対象が混ざる。
- **発生局面**: 検証 / 既知違反の切り分け (AG の合格基準の定立)
- **検知方法**: baseline commit を checkout した detached worktree で同じ検査を実行し、同一違反が再現するかを見る
- **根本原因**: 証拠取得の手段が「作業環境での再実行」になっており、baseline そのものの再現になっていない
- **自律対応内容**: base commit の detached worktree で型検査を再現し、同一違反 2 件が既知であることを確定した (base-typecheck から base-detached-typecheck へ手段を置換)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 既知違反の切り分けは「baseline での再現」を証拠の型にする
- **再発条件**: 変更で増えた違反 0 件を合格基準にする検証
- **予防策候補**: 検証雛形に「既知違反は baseline detached worktree で再現」を手順として明記する
- **想定反映先**: case-run の検証手順、検証雛形
- **関連**: 2026-12-02-bun-test-pass-count-worktree-vs-clean-clone.md。baseline: Issue #4298 の型検査切り分け 2026-12-02
- **タグ**: `#既知違反` `#detached` `#baseline` `#証拠`
