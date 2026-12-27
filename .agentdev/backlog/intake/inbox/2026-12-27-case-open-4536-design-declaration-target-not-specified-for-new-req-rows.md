---
id: 2026-12-27-case-open-4536-design-declaration-target-not-specified-for-new-req-rows
created_at: 2026-12-27T14:45:00+09:00
source: case-open capture (Root Case #4536〔RU-0358〕の case-open。STEP-3 手順 3「Design の ADF-COVERS 宣言追随」の実施と、Root Case 起票前の adversarial review の所見)
status: unreviewed
---

# 新規 REQ 行の design 宣言の追加先 Design が draft に指定されておらず、case-open が追加先を選定する。追加先が一意でない行では実行者の判断に残る

- **課題**: req-define の draft-data は新規 REQ 行（今回: REQ-021-033・REQ-021-034）に対応する Design を artifact_actions として確定しなかった。case-open の手順 3（`references/definition-pr-and-idempotency.md`）は REQ 行変更を伴う場合に Design の ADF-COVERS 宣言の追随を Definition Package の構成要素とし、STEP-4 の missing-design 0 件ゲートが design 対応を必須とする。このため追加先の Design は case-open が行の本文から選定することになる。REQ-021-033（case-ready の受け入れ義務）は case-ready Design に一意だったが、REQ-021-034（宣言行の追加・修正は意味変更に該当しない）は case-run Design（AG-002 が REQ-021-015 の対応関係更新と位置づける）と case-open Design（TS-006 が case-open の design 対応事前確認手順を検証対象とする）の 2 候補があり、一意ではなかった。影響は、設計根拠対応の所属が実行者の判断に委ねられ、後続工程（case-ready の Design 対応判断、case-close の Design 確定）で再評価が必要になることである。
- **期待する処分**: 次のいずれかを検討する。(a) req-define の要件展開で新規 REQ 行ごとに design 宣言の追加先（Design のパスと役割）を artifact_actions または case_open_hints へ明示させる（REQ-021-013 の「Design action と対象要件の対応が明示的に確定している場合」を新規行の既定にする）。(b) case-open の手順 3 に追加先 Design の選定基準（行の主語となる工程の Design を優先等）と、候補が複数ある場合の記録方法を明記する。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: Root Case #4536（RU-0358）の case-open。ドラフト `.agentdev/drafts/req-draft-traceability-declaration-policy.md`（commit 6d602d423）の AG-001・AG-002・TS-006。設計PR（branch `definition/issue-4536`、commit 561eb57a03ba6b388dd172f89fe2efbf79da4ab0）。Issue #4536 の case-open 記録コメント。
- **実証根拠**: baseline main 6d602d423243632b4a086a2d0ac481b18345546f0（2026-12-27）。(1) ドラフトの artifact_actions は REQ 2 件・Design 2 件（agentdev-traceability・numbering-policy）で、case-ready Design・case-run Design を対象とする action はない。(2) 適用前の coverage --req REQ-021-033 / REQ-021-034 は relations 空（design 0 件）。(3) 今回は case-ready Design の `<!-- ADF-COVERS(design): REQ-021-024 -->` 行へ REQ-021-033、case-run Design の design 宣言行へ REQ-021-034 を追加し（inline 2 編集、関係 2 件）、traceability check（`check.ts --root <worktree> --req REQ-012-058,REQ-021-033,REQ-021-034`）の missing-design は 0 件だった。(4) adversarial review は E6（REQ-021-034 の追加先）について「case-open Design が第 2 候補、PR 本文へ明示」との所見を出し、利用者判断には該当しない（仕様変更・範囲変更・受け入れ緩和・Decision 採否のいずれでもない）と判定した。
