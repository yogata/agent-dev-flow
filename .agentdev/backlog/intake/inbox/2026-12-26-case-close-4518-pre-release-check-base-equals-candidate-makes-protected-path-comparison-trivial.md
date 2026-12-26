---
id: 2026-12-26-case-close-4518-pre-release-check-base-equals-candidate-makes-protected-path-comparison-trivial
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。完了条件 3 の公開前検査の実行と、Issue 本文の対象外 (5) の記録から)
status: unreviewed
---

# 公開前検査の README の手順は BaseOid と CandidateOid に同一の commit を指定するため、trust root の保護パスの base と candidate の比較が自明になる

- **課題**: trusted-distribution-gate の README「pipeline 実行の前提」は、`-BaseOid` と `-CandidateOid` に検証対象の commit OID を指定する。launcher は `checkProtectedPaths(adapter, baseOid, candidateOid)` で、base と candidate について保護パス (checker 自身のコードである trusted-distribution-gate 配下の非試験ファイル) の digest を比較するため、両方に同一の commit を指定すると比較は常に一致する。trust root 自体の変更を含む commit の検証では、この比較は保護パスが改変・削除・追加されていないことの検証として実質を持たない。子 #4521 (PR #4525) も base を「変更を含む commit」に設定して通過している。launcher の文書で `BaseOid` は「Trusted baseline Git OID」であり、基準を candidate と同一にする意図は書かれていない。
- **期待する処分**: README の手順で `BaseOid` を何にするかを明記する (例: candidate のうち trust root を最後に変更した commit の親、または取り込み前の既知の基準)。同一 commit の指定は取得した digest の自己整合の確認にとどまることを明記し、trust root の変更を含む検証では取り込み前の commit を base とする比較を併記することを、README と完了条件の検証方法に明記するか否かの判断。Issue #4518 の対象外 (5) (公開前検査の手順の文書化) の課題への入力。
- **出典**: Root Case #4518 の case-close の完了条件 3 の検証 (2026-12-26 13:29 と 13:35 JST)。完了記録コメント 8084957047 の「公開前検査の base の設定 (対象外 (5) の記録)」。
- **実証根拠**: `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/README.md` の 33 行。`scripts/self/release/trusted-distribution-gate.ps1` の 19〜23 行 (`.PARAMETER BaseOid` は Trusted baseline Git OID、`.PARAMETER CandidateOid` は Candidate Git OID)。同 skill の `launcher.ts` の 92〜107 行、`protected-check.ts` の 62〜66 行 (base の保護パスの要求を `OID:パス` で組み立てる)。本 Case の実行: README の手順どおり base も candidate も `466ef987a7039ce765b92b93db3da2392333ac6c` にした seed と final は終了コード 0 (保護パス 38 件)。base を trust root の変更を取り込んだ merge commit `e50ceb42137d71ac2deda191b56fbe0ab812a8f7` にした final も終了コード 0 で、保護パス 38 件が一致した (13:35:25〜13:35:27 JST)。
