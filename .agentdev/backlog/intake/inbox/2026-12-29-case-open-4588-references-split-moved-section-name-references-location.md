---
id: 2026-12-29-case-open-4588-references-split-moved-section-name-references-location
created_at: 2026-12-29T14:10:00+09:00
source: case-open capture (Root Case #4588〔RU-0363〕の case-open の references/ 分離 4 件で観測した、移動節を節名で言及する参照元の一覧。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# references/ 分離で移動した節を節名で言及する参照（docs/designs 配下 6 箇所と配布物 .ts コメント）の現行の所在への言及替え候補

- **課題**: ACT-DESIGN-015〜018 の references/ 分離で移動した節を節名で言及する参照が残る。docs/designs 配下は `docs/designs/skills/agentdev-issue-management.md:47`（「本文のファイル入出力と sha256 照合」節 → responsibilities/references/body-file-io-and-sha256.md）、`docs/designs/workflows/issue-lifecycle-records.md:25`（「Comment 操作の本文ファイル入出力」節 → 同ファイル）、`docs/designs/local/local-case-file.md:175`（同）、`docs/designs/local/runtime-package-boundary.md:104・:119・:123`（「誤実行防止（リポジトリ種別判定）の案内メッセージ」「チェックアウト未検出時のエラーメッセージ」「ジャンクション状態の判定と自己修復」→ local/references/cwd-safety.md と wizard-and-mode-behavior.md）。配布物 .ts コメントは `src/common/tools/agentdev-gh/contracts.ts:3-4`（「操作契約の構成要素」）、`operation-catalog.ts:44`、`contracts.ts:151・282`、`body-file.ts:3`、`engine.ts:309`（「本文のファイル入出力と sha256 照合」）等。親 Design のパスは不変で相対リンクは解決し、4 親へのアンカー付きリンク（`<親>.md#…`）はリポジトリ全体で 0 件のため REQ-128-005 の機械基準（解決しない相対リンク 0 件）は満たす。ただし節名の現行の所在（references/ ファイル）への言及替えは行っていない。.ts は IR-078 の検査対象外。
- **実証根拠**: 設計PR #4589 の差分（29 ファイル）にこれらの参照元は含まれない。case-open の適用前調査（4 分離案の staging 報告）による grep 羅列。親 Design は「詳細仕様の所在（references/）」節の案内リンクで移動節へ到達できる。
- **期待する処置**: backlog-review で、節名参照の現行の所在への言及替え（docs/ は Design 編集、src/ はコメント編集で配布物変更を伴う）を RU として切り出すか、親 Design の案内節で到達できるため放置するかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4588 本文「後続への引継ぎ事項」、設計PR #4589 本文「後続への引継ぎ」。既存 intake `2026-12-05-case-close-nonexistent-section-reference-cross-check-enable.md`（節名参照の横断チェックの有効化）は機械側の提案であり、本項は具体的な参照元の一覧である。
