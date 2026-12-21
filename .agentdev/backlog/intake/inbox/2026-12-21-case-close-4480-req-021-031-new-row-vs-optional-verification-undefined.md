---
id: 2026-12-21-case-close-4480-req-021-031-new-row-vs-optional-verification-undefined
created_at: 2026-12-21T20:27:00+09:00
source: case-close capture (Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 5〔要件ドラフトの CR-002 が明示〕)
status: unreviewed
---

# REQ-021-031 の新規行句（現行規約下の新規行の欠落は解消義務とし optional 化しない）と、verification 軸の任意登録（verification.optional）の関係を正規文書が定めていない

- **課題**: REQ-021-031 は、corpus completeness の欠落行の処置方針として、旧要件行は policy の optional 側へ区分明示し、現行規約下の新規行の欠落は解消義務として区別して optional 化しないことを求める。一方、traceability/policy.yaml の verification 軸には任意登録（verification.optional）があり、新規行を任意登録するときの根拠（implementation 宣言によって対応が作成済みであることの確認など）と手順を正規文書は定めていない。新規行を verification.optional へ登録することが REQ-021-031 の新規行句に反するのか、implementation 宣言で対応を作成済みの行の verification 軸だけを任意にする別の扱いなのかが定まらない
- **期待する処分**: verification 軸の任意登録が REQ-021-031 の新規行句とどう関係するか（任意登録を認める条件、必要な根拠の記載、猶予の解除時期と手順）を正規文書（REQ-021、REQ-133、traceability の Design）に明記する方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 5〔要件ドラフトの CR-002 が明示〕）
- **実証根拠**: コメント 7904601246 の 41 行目。`docs/requirements/REQ-021.md` の REQ-021-031（40 行目）の「現行規約下の新規行の欠落は解消義務として区別して optional 化しないこと」。この Case では、定義PR #4481 で新設した到達状態の行 REQ-133-003・007・008 を、設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）で policy.yaml の verification.optional へ登録し（処置は任意維持、根拠をブロックコメントに記載）、要件文書には REQ-116 型の ADF-COVERS(implementation) の宣言行を置いた。再合意の由来は、利用者が判断を委ねた 2 点（要件ドラフトの AG-006）を Design と前例に照らして req-define の実行側が判断したものである（同 PR 本文）
