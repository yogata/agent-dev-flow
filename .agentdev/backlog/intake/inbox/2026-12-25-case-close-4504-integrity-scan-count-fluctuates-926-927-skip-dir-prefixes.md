---
id: 2026-12-25-case-close-4504-integrity-scan-count-fluctuates-926-927-skip-dir-prefixes
created_at: 2026-12-25T02:52:03+09:00
source: case-close capture (Issue #4504〔Epic #4500 Wave 2〕の case-close。PR #4507 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# 全量整合性検査の走査数が実行時点で 926 と 927 に揺れる

- **課題**: 全量整合性検査のエンジン（engine/context.ts）は SKIP_DIR_PREFIXES（.agentdev/integrity/）で自分のレポートを除外できず、走査数が実行時点で 926 と 927 になる。
- **期待する処分**: 検査エンジン自身のレポート出力の走査除外の要否判断。選択は intake pipeline の判断対象であり、本 item は現状の列挙のみを行う。
- **出典**: PR #4507 本文 `## Findings / Capture候補` の intake（取りまとめ（case-run）記載）。src/common/skills/repo-agentdev-integrity/scripts/engine/context.ts の SKIP_DIR_PREFIXES。
- **実証根拠**: 初回検証時の走査 926 件と最終 gate の走査 927 件の実測差（PR #4507 本文のテスト結果・品質メトリクスの記録。走査数は時点依存と明記済み）。
