---
id: 2026-12-01-backlog-auto-end-to-end-legacy-empty-dirs
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。PR #4296 本文 Findings / Capture候補 intake 1 件目 (DEL-4269-2 が観測)、qg4-4269/00-verification-report.md 節 7 所見 5)
status: unreviewed
---

# host root の .agentdev/backlog-auto/end-to-end/ に旧構成痕跡の空ディレクトリがある (現行参照なし、migrate の案内対象としての処置判断待ち)

- **課題**: host root の `.agentdev/backlog-auto/end-to-end/` に旧構成痕跡の空ディレクトリを観測した (DEL-4269-2 が観測)。現行参照なし
- **期待する処分**: migrate の案内対象としての処置判断 (削除・移行)。本筋の変更対象外のため記録のみ
- **出典**: PR #4296 本文 Findings / Capture候補 intake 1 件目 (恒久記録)、qg4-4269/00-verification-report.md 節 7 所見 5
- **実証根拠**: DEL-4269-2 の観測 (識別子: backlog-auto 旧領域痕跡、関連 Case Epic #4244)。計測 baseline: 2026-12-01、host root (main HEAD 6fae6173c 前後の観測)
- **関連**: Issue #4269・Epic #4244、install.ps1 の旧配置検知 (Get-LegacyStructureRels) と migrate の案内機構
