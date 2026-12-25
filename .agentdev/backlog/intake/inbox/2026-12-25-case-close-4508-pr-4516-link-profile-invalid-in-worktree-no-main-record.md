---
id: 2026-12-25-case-close-4508-pr-4516-link-profile-invalid-in-worktree-no-main-record
created_at: 2026-12-25T23:07:00+09:00
source: case-close capture (Issue #4508〔Root Case、Epic〕の case-close。子 Issue #4513 の PR #4516 本文の checker 実行記録の読取から回収)
status: unreviewed
---

# PR #4516 は配布依存境界 gate の link profile を worktree での無効実行（走査対象 0 件）として記録し、PR には main root での採取記録がない

- **課題**: 子 #4513 の PR #4516 本文の checker 実行記録は、link profile を「worktree の junction 未伝播により走査対象 0 件の pre-warning（無効実行として記録し合格の根拠としない）」とし、実質的な担保を source profile（走査 496 件・違反 0）と全量整合性チェックの IR-016 に置いた。子 Issue 単位の case-close は worktree で実行するため link profile を有効に実行できず、PR と子 Issue の完了記録には main root（junction 実在）での link profile の採取がない。有効な実行の記録は、親による統合後の検証（case-run の工程記録コメント 8066289355、走査 965 件・違反 0）と Epic の case-close の最終検証（同 965 件・違反 0）にのみある。
- **期待する処分**: worktree で link profile が無効実行になる構成で、merge 後の main root での採取を子の case-close または Epic の最終検証の完了条件として位置づける規定を、QG-4 または case-run / case-close の workflow に設けるかの要否判断。判断は backlog-review に委ねる。
- **出典**: PR #4516 本文の checker 実行記録（配布依存境界）。Issue #4508 の工程記録コメント 8067840911（観測 7）と 8066289355。
- **実証根拠**: PR #4516 本文（2026-12-25 の読取）。Issue #4508 の工程記録コメント 8066289355 の「統合後の main での検証」の表の link profile の行と、8067840911 の「検証結果」の表の link profile の行（いずれも ok true、走査 965 件、違反 0 件）。
