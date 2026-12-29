---
id: 2026-12-30-case-ready-4600-draft-id-residue-report-detects-expanded-identifiers
created_at: 2026-12-30T02:35:00+09:00
source: case-ready capture (Root Case #4600〔RU-0364〕の case-ready STEP-6 で、draft-id-residue-report が展開済みの識別子と未展開の参照を区別せずに 285 件を検出したことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# draft-id-residue-report は「その場で展開済みの識別子」と「未展開の参照」を区別しないため、Epic 化した Case では TS / AG / RA / CR の全出現が warn として検出される

- **課題**: `accept_definition_checks.ts`（phase `draft-id-residue-report`）は Issue 本文に残る `TS-`、`AG-`、`RA-`、`CR-` 接頭辞の ID をトークン一致で検出し、1 件以上なら warn（終了コード 2）を返す。Epic #4600 では、監督指示「どの子がどの TS を検証し、どの OU と RA を実行するかを明記」に従い、子 Issue 10 件の完了条件へ TS-001〜TS-015 の検証方法・合格条件・反例条件を全文で展開し、RA-001〜RA-004 の oldText / newText を全文で展開した。それでも ID はラベルとして本文に残るため、Epic 本文 1 件と子 Issue 10 件で計 285 件（Epic 本文だけで 150 件超）が検出された。検出件数は「未展開の残存」と「展開済みの識別子」の合計であり、報告だけからは未展開の有無を判定できない。
- **実証根拠**: `.agentdev/tmp/4600/residue-report.json`（detectionCount 285、status warn、exitCategory needs-judgment）。内訳は Epic 本文が最多（AG-005 17 件、RA-004 14 件、RA-001 13 件など）。子 Issue は各 9〜15 件。親エージェントは QG-2 判定で「TS と RA は子 Issue 本文に全文展開済み、AG と CR は Epic #4600 の対象要件・対象外に要点を記載済み、ACT は設計 PR #4601 の差分と本文が正」として全検出を未展開ではないと判別し、QG-2 の記録に取扱いを残した（skill の規定どおり許可リストは設けない）。
- **影響**: 合否は親エージェントの判別に委ねられており、検出件数は当事務の判断材料として機能しない。Epic 化する Case と TS / RA の ID を実行契約の識別子として使う運用（監督指示で明示的に要求）では、検出 0 件は構造的に到達不能であり、毎回 warn と手動判別のコストが発生する。一方で、未展開の参照を検出するという本来の目的は果たせている（展開済みかどうかの判別は報告の範囲外）。
- **期待する処置**: backlog-review で、(1) 報告に「同一本文内に当該 ID の展開節（検証方法・合格条件・反例条件、oldText / newText など）が存在するか」のヒューリスティクスを加え、展開済みを別集計に分離する、(2) 検出対象を Epic 本文から外し子 Issue 本文のみに限定する（Epic は合意項目の索引として AG / CR を載せるため）、(3) 何もしない（親の判別を正とする。現行の skill 規定どおり許可リストを設けない）、のいずれかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4600 の case-ready STEP-6（draft-id-residue-report の実行と QG-2 判定）。`agentdev-workflow-case-ready` references `readiness-and-cleanup.md`「draft 内部 ID 残存の報告専用呼び出し」節。

