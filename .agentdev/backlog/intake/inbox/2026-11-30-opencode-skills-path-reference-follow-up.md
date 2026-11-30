---
id: 2026-11-30-opencode-skills-path-reference-follow-up
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4283 本文 out-of-scope・stale-reference、Issue #4251 検証証拠コメント 7263632965 所見 (3))
status: unreviewed
---

# .opencode/skills/agentdev-* パス参照の追随は後続 Issue #4253・#4254 の対象

- **課題**: `.opencode/skills/agentdev-*` のパスを参照する追跡ファイルの全面置換は、後続 Issue #4253・#4254 (いずれも #4251 を前提) の対象であり、PR #4283 では実施していない。パス参照の追随漏れは既に PR #4284 で場外修正が必要になった実績がある領域 (Distribution 系側car の参照) とは別に、追跡ファイル側の残置がある。
- **期待する処分**: 後続 Issue #4253・#4254 での追随作業の追跡継続 (本 capture では新規 Issue を起票しない)
- **出典**: PR #4283 本文 out-of-scope・stale-reference、Issue #4251 検証証拠コメント 7263632965 所見 (3)
- **実証根拠**: 本 PR の変更で壊れる試験は修正済み (split1 fallback・split3 再実行・DEL-4251-5 の PowerShell 試験 3 本で 0 fail)。機械横断是正の記載義務は発生していない (横断 grep・一括置換を含まないため)
- **関連**: 既存の追跡 Issue #4253・#4254
