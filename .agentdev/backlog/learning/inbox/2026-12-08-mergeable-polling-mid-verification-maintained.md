---
id: 2026-12-08-mergeable-polling-mid-verification-maintained
created_at: 2026-12-08T18:40:20+09:00
source: case-close capture (PR #4404 の Findings/learning。Epic #4389 Wave 2 #4394)
status: unreviewed
---

# mergeable ポーリングの中断検証は現行 Script 実装と Design 所有値で維持する

- **確認記録**: mergeable ポーリングの現行 Script 実装 (間隔・上限は Script 入力 JSON が所有) と Design 所有値は変更なし。参照先の空参照除去で実装・Design・本文の所有関係は維持 (PR #4404 #4394 対象外維持確認)
