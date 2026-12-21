---
id: 2026-12-21-case-close-4480-case-ready-reentry-root-state-undefined
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 2)
status: unreviewed
---

# case-ready の再入（case-revise から）における Root Case の正規状態と次工程の記録先が定義されていない

- **課題**: case-revise による Definition 再合意のあとに case-ready を再入したとき、Root Case の正規状態をどう表現するか（実行中の running のままか、ready へ戻すか）と、再入した工程の記録をどこへ残すかが定義されていない。Epic 本文の進行状況には次工程の欄がなく、lifecycle に running から ready への遷移はない
- **期待する処分**: case-ready 再入時の Root Case の正規状態の扱い（running を維持するか、遷移を定義するか）と、再入の工程記録の記録先（新規コメントか、既存の記録コメントへの追記か）を workflow lifecycle と case-ready に明記する方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 2）
- **実証根拠**: コメント 7904601246 の 38 行目（Capture 候補 2）と 66 行目（推奨アクション: 次工程 case-close へ進行。Root Case の正規状態は running のまま）。この Case では case-revise と case-ready（再入）の工程記録を Root Case #4480 への新規コメント 7904601246 として投稿し、Root Case の正規状態は running のまま次工程へ進んだ
