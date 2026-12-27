---
id: 2026-12-27-case-ready-4536-case-open-count-cross-check-lacks-corpus-identification
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-1 の acceptance_gates の充足確認で case-open の未達事項を再測定した対応)
status: unreviewed
---

# ドラフトの件数の主張（根拠の実測値）を case-open が照合する手順がなく、未達として後続工程へ引き継がれる。case-ready が集計対象を特定して解消した

- **課題**: case-open の完了報告の未達 3（AG-007 の「Design 文書 7」の集計の再確認）は、ドラフトが主張する件数と実測の対象を一致させられないまま未達として case-ready へ引き継がれた。case-ready は測定対象を `docs/designs/` 配下の ADF-COVERS 宣言の注記内に要件行 ID を持つ行へ特定して機械検索し、11 行・7 文書であることを確認して解消した。影響は、case-open で確定できたはずの根拠の確認が case-ready の判断作業へ持ち越され、未達の件数が実態より多く報告されたことである。
- **期待する処分**: case-open の手順（`agentdev-workflow-case-open` skill の `references/root-case-and-definition-package.md`）へ、ドラフトの件数の主張を照合する際に集計対象（ディレクトリ・宣言の種類・行の選択条件）をドラフトの文言から特定してから測定し、特定できない場合は未達として残すのではなく照合不能とその理由を記録する手順を明記する。現行の「照合」の規定は手順 1.6（対象セクションの適用直前照合）と「受け入れ義務の忠実性照合」であり、いずれもドラフトの件数の主張の照合を含まない。
- **出典**: Root Case #4536（RU-0358）の case-ready STEP-1（acceptance_gates 2 件の充足確認）。case-open の完了報告の未達 3。ドラフト `.agentdev/drafts/req-draft-traceability-declaration-policy.md`（commit 6d602d423。case-ready の STEP-7 で削除済み。Git 履歴から参照）の AG-007。
- **実証根拠**: baseline main 5dbbdfc89（2026-12-27）。(1) case-open の完了報告は AG-007 の Design 文書数の集計の再確認を未達として残した。(2) case-ready は `docs/designs/` 配下の ADF-COVERS 宣言注記内の要件行 ID を機械検索し、11 行・7 文書を得てドラフトの主張と一致した。(3) `root-case-and-definition-package.md` の「照合」の規定は手順 1.6 と「受け入れ義務の忠実性照合」で、件数の主張の照合を扱う手順は確認できない。
