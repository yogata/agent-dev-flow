---
id: 2026-12-19-case-close-4476-link-profile-junction-inventory-scope
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# 配布依存境界 link profile の件数突合における probe のジャンクション再現漏れとジャンクション一覧の生成源

- **課題**: 配布依存境界 link profile の件数突合では、probe のジャンクション再現漏れが件数差の主要因となり得る。メイン root の src/common/tools/agentdev-third-party は空ディレクトリ（エントリ 0・git 追跡 0 ファイル）で基準値への寄与がなく、43 投影を完全再現した probe で scanned 947 となりメイン root の基準値と一致した。ジャンクション一覧の生成源を .agents\skills\* に限定せず、.agents\agentdev\* と .opencode\tools\* の全投影を網羅する運用の明示化候補
- **期待する処分**: probe 実行時のジャンクション一覧の生成源（main root の reparse point 実測）と対象範囲の運用の明示化
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: 最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07（2026-12-19）の link profile は、HEAD の git archive にジャンクション 42 本を張り 43 投影を再現した probe で scanned 947 / rules scanned 510 / 違反 0（メイン root の基準値と一致。probe は検証後に回収・残存 0）。マージ後の main HEAD 59772814f6ea3ed23b3563d84674c022f8b1489e の link profile も scanned 947 / rules scanned 510 / 違反 0 で、ジャンクションは .opencode 5 本と .agents 38 本の計 43 本（うち .opencode\tools\agentdev-third-party は空ディレクトリへの投影）、参照先が存在しないもの 0 本。関連: 配布依存境界 Design・trusted-distribution-gate
