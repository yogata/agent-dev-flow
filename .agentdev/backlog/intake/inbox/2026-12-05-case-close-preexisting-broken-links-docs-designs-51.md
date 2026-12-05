---
id: 2026-12-05-case-close-preexisting-broken-links-docs-designs-51
created_at: 2026-12-05T21:02:37+09:00
source: case-close capture (Root Case #4377、PR #4379 本文「Findings/ Capture候補 / intake」case-run 親の記録「変更前から壊れている相対リンク」)
status: unreviewed
---

# docs/designs 配下の変更前から壊れている相対リンク 51 件

- **課題**: docs/designs 配下に変更前から壊れている相対リンク 51 件がある (うち移設ファイル内 19 件)。PR 本来の変更範囲外として修正対象外・報告のみとされた
- **期待する処分**: 51 件の壊れた相対リンクの点検と修正の follow-up
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」case-run 親の記録。Root Case #4377
- **実証根拠**: DEL-4377-7 が HEAD 時点で壊れているものとして検出。一覧は case-run のローカル証跡 (.agentdev/tmp/4377/work/verify-result.md) にあったが、case-close の tmp 掃除 (2026-12-06) で削除された。後続では一覧を再抽出する。DEL-4377-14 の再抽出でも同一 52 件 (51 + 誤分類 1) を確認 (verify/c1b-preexisting。PR 本文記載)
