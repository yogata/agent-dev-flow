---
id: 2026-12-21-case-close-4480-req-draft-test-strategy-id-namespace-collision
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 7)
status: unreviewed
---

# 要件ドラフト内で、他の draft の test_strategy の ID と自分の test_strategy の ID が同じ名前空間にある

- **課題**: 要件ドラフト（.agentdev/drafts/req-draft-*.md）ごとに test_strategy の ID（TS-001 など）を振るため、ある draft が他の draft の test_strategy を参照するとき（この Case では TS-003・008・010）、ID だけでは自分の TS-001〜006 と区別できない。参照先の一意性が ID で保証されず、独立検証が参照先を判定できない事象が起きた
- **期待する処分**: draft 間の参照に draft の識別子を含む修飾を必須とするか、test_strategy の ID を draft をまたいで一意にするかの方針判断（req-define または req-file-manager の記載様式）
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 7）
- **実証根拠**: コメント 7904601246 の 43 行目と 64 行目（QG-2 の独立検証でサブエージェントが判定できなかった 4 件のうち N1〔draft 内の TS-003・008・010 の参照先〕は、REQ-133.md の検証列の ID であることを親が main で確認した）
