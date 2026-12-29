---
id: 2026-12-29-case-ready-4588-epic-body-child-label-precheck-and-readback-raw-byte-compare
created_at: 2026-12-29T15:20:00+09:00
source: case-ready capture (Epic #4588〔RU-0363〕の case-ready で、子 Issue 10 件を個別作成した後に Epic 本文を機械的に組み立てた際、子の節名の揺れを build script の前置確認が fail-closed で検出し、読み戻し sha256 の不一致を byte 比較で正規化規約の差と確定したこと)
status: inbox
---

## 2026-12-29: Epic 本文が子 Issue の節名を引用する場合は全子の節名を grep で揃ってから書き、読み戻し本文の検証は sha256 の正規化比較ではなく送信本文ファイルとの byte 比較で行う

- **問題事象**: 子 Issue 10 件の本文を個別に作成した結果、表行を扱う #4591 だけが「合意済みの編集後の行」、他の 5 件は「合意済みの編集後の文言」と、変更後の行を掲げる節の名前が分かれた。Epic 本文は子の節名を引用するため、引用が子の実態とずれる可能性があった。また、Epic 更新直後の issue_read の bodySha256 が書き込み時と一致せず、本文の破損を疑う誤検出が発生した。
- **発生局面**: case-ready STEP-5（子 Issue 作成）→ STEP-4/5（Epic 本文の機械的置換）→ STEP-6（Epic と子 11 本文の読み戻し）。
- **検知方法**: Epic 本文を組み立てる script の前置確認（行編集の子 6 件が「合意済みの編集後の文言」を含むこと）が #4591 で fail-closed し、grep で節名の違いを特定した。読み戻し sha256 は、読み戻しファイルと送信本文ファイルの byte 比較（Buffer.equals）と行 diff（0 件）で破損なしと確定し、sha の差が正規化規約の差（issue_read は raw、issue_create / issue_update は末尾改行除去）であることを突き止めた。
- **根本原因**: (1) 子本文を個別に作成したため節名が揺れ、Epic 本文は子の実態を確認する前に節名を決めていた。(2) agentdev-issue-management は書き込み系の sha256 の正規化のみを定義し、issue_read の sha256 の規約を定義していない。
- **自律対応内容**: (1) Epic 本文の引用を「合意済みの編集後の文言（表行を扱う #4591 は「合意済みの編集後の行」）」へ変更し、前置確認を両方の節名を受け付けるようにした。(2) 読み戻しの検証は sha の正規化比較ではなく byte 比較で行い、11 本文すべてが tool 報告の raw hash と一致し、送信本文ファイルと byte 一致することを確認した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし（Issue 本文の節名は正規契約ではない。issue_read の sha256 規約の明記は intake として登録）。
- **横展開観点**: 子 Issue を個別作成するすべての Epic case-ready。Epic 本文は子の作成後に組み立て、子の節名を引用する箇所は grep で全子の実態を揃えてから書く。Epic 本文を script で機械置換する場合は、置換前に引用先の節名が全子に存在することを fail-closed で確認する。読み戻し sha256 は body_out_file の raw hash として扱い、送信本文ファイルとの byte 比較で検証する。
- **再発条件**: 子本文を個別に作成し、Epic 本文が子の節名を引用する場合。読み戻し sha256 を書き込み時の sha256 と直接比較する場合。
- **予防策候補**: (1) 子本文の節名は template 由来の固定文言にする。(2) Epic 本文の組立 script に子節名の前置確認を持たせる。(3) agentdev-issue-management へ読み戻し sha256 の規約を明記する（intake 登録済み）。
- **想定反映先**: `agentdev-issue-management` references `verification-and-history.md`、`call-form-and-search-discipline.md`。`agentdev-workflow-case-ready` references `readiness-and-cleanup.md` の STEP-6 節。
- **関連**: Epic #4588、子 #4590〜#4599、intake `2026-12-29-case-ready-4588-gh-issue-read-sha-raw-file-vs-write-normalized.md`。
- **タグ**: `#case-ready` `#epic` `#issue-management` `#read-back`
