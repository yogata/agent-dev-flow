---
id: 2026-12-21-case-close-4480-reach-state-req-self-implementation-declaration-no-precedent
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 6〔要件ドラフトの AG-006 が明示〕)
status: unreviewed
---

# 到達状態の REQ の要件行を要件文書自身で実装宣言する運用に前例がない

- **課題**: リポジトリのファイル変更を伴わない到達状態を表す要件行（この Case では REQ-133 の 8 行）について、要件文書自身に ADF-COVERS(implementation) の宣言行を置いて implementation 軸の対応を満たす運用には前例がない。宣言の対象・形式・配置位置（frontmatter 終了行の直後）と、Design の ADF-COVERS(design) との関係を定めた規定がない
- **期待する処分**: 到達状態 REQ の実装宣言の運用（要件文書自身で宣言することの可否、宣言行の様式と配置、design 軸の宣言との重複の扱い）を正規文書に明記するか、別の対応方法を定めるかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 6〔要件ドラフトの AG-006 が明示〕）
- **実証根拠**: コメント 7904601246 の 42 行目。この Case では REQ-133.md の frontmatter 終了行の次へ宣言行 1 行（REQ-133-003、REQ-133-007、REQ-133-008）を置き（設計修正PR #4489、取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）、agentdev-traceability の check は 3 行で基準の pass 10 / fail 2（missing-implementation 3 件、missing-verification 3 件）から pass 12 / fail 0 へ変わった（同 PR 本文の検証結果）
