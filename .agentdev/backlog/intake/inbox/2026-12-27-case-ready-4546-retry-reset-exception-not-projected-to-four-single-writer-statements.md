---
id: 2026-12-27-case-ready-4546-retry-reset-exception-not-projected-to-four-single-writer-statements
created_at: 2026-12-27T22:20:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-4/5 の変更影響候補の事前探索)
status: unreviewed
---

# 再試行の pending 戻しの単一書き手の例外が、AG-014 の列挙外の 4 箇所の「case-auto は書き込まない」の表明へ投影されないまま残る

- **課題**: RU-0359 の AG-014 は再試行の pending 戻し（case-auto が reflect.ts reset で実行構成表の行を pending へ戻す）を「case-auto は書き込まない」「読み取りのみ」の文言の例外として明記する対象を、agentdev-epic-tracker の SKILL.md と references、case-auto の SKILL.md と Design、agentdev-epic-tracker の Design に限って列挙している。同一の単一書き手の表明は列挙外の 4 ファイルにも存在し、Case 完了後は例外を述べないまま残る: (1) `src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md`（E6 の「実行構成表の更新は case-close 単一書き手（case-run は読み取りのみ、case-auto は直接書込まない）」）、(2) `src/common/skills/agentdev-workflow-case-auto/references/completion-report.md`（「case-auto は書き込まない」）、(3) `src/common/skills/agentdev-issue-management/references/update-and-reconcile.md`（単一書き手制約の「case-auto は Wave 反復制御としては書き込まない」）、(4) `src/common/skills/agentdev-authoring/references/common-policy-identifiers.md`（POL-epic-tracking-single-writer の「case-auto は Wave 反復制御のみを行い、直接書き込まない」）。req-define は列挙対象を合意したが、同一規則の表明の全体を探索して列挙に含める手順を持たない。
- **期待する処分**: (a) 子 Issue #4552 の実装時に 4 箇所へも例外を明記する（監督判断。Epic #4546 の「後続で確認する箇所」に記録済み）、または (b) 後続の別要求として 4 箇所へ例外を追記する。再発防止として、横断規則の文言変更を伴う合意事項では req-define が同一規則の表明箇所を全文検索で列挙して AG の対象に含める。
- **出典**: Epic #4546（RU-0359）の AG-014 と Epic 本文「後続で確認する箇所」。
- **実証根拠**: 2026-12-27 の case-ready で `書き込まない|POL-epic-tracking-single-writer` を src/common/skills 配下の .md へ検索し、case-close 配下は `case-auto` で検索した。列挙内は agentdev-epic-tracker SKILL.md（2 箇所）、epic-reflect-coordination.md、regex-and-merge-conflict.md の 4 箇所、列挙外は上記 4 箇所。regex-and-merge-conflict.md は case-ready の投影判断で #4552 の対象に追加した（Epic 本文に記録）。
