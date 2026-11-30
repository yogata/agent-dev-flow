---
id: 2026-12-01-buntest-split2-stderr-git-fatal-expected
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。post-merge-final/00-post-merge-report.md 所見 4。計測 baseline: 2026-12-01 02:03〜02:12 +0900、main 5b1f4cc77、bun test 分割 2 を host root で実行)
status: unreviewed
---

# bun test 分割 2 の stderr に現れる git サブプロセスの fatal 出力はテスト内部の期待されたサブプロセス出力であり失敗ではない (flaky 誤認防止)

- **問題事象**: bun test 分割 2 (./src/) の stderr に trusted-distribution-gate 関連テスト内部の git サブプロセスの fatal 出力 (fatal: not a git repository、-BaseOid 未指定、旧 OID 3356b86b5 のパス不在) が含まれる
- **発生局面**: case-close (マージ後検証の bun test 判定)
- **検知方法**: split2 の stderr 証跡の読み取り (post-merge-final/00-post-merge-report.md 所見 4)
- **根本原因**: テストが git サブプロセスのエラー応答を意図的に引き起こして出力を検証する設計であり、stderr の fatal は期待された出力である
- **自律対応内容**: テスト結果 4144 pass / 0 fail を確認し、stderr の fatal は失敗に影響していないと記録した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: bun test の stderr のエラー風出力は、fail 数と exit コードで判定する (stderr の内容だけで失敗や flaky と誤認しない)
- **再発条件**: サブプロセスのエラー応答を検証するテストを含む分割を実行し、stderr を読む場合
- **予防策候補**: stderr のエラー風出力がテスト由来かを確認してから判定する (fail 数 0 と exit 0 の確認を先に)
- **想定反映先**: case-run/case-close の bun test 判定手順、検証結果の読み取り手順
- **関連**: learning: 2026-11-30-bun-test-counts-on-stderr.md、2026-11-30-bun-test-fail-origin-classification.md (.agentdev/backlog/learning/inbox/)、post-merge-final/00-post-merge-report.md 所見 4
- **タグ**: `#buntest` `#stderr` `#flaky誤認防止`
