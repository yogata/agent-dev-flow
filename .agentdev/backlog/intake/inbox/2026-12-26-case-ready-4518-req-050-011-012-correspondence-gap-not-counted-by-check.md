---
id: 2026-12-26-case-ready-4518-req-050-011-012-correspondence-gap-not-counted-by-check
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-1 と STEP-2 のトレーサビリティ check と QG-2 判定で、対象要件行の既存の対応欠落を未達として記録した際の観測)
status: unreviewed
---

# 対象要件行 REQ-050-011 と REQ-050-012 の対応宣言が 0 件でもトレーサビリティ check が pass になる

- **課題**: Root Case #4518 の対象要件行 9 行のうち、REQ-050-011 は design 対応が 0 件、REQ-050-012 は design 対応と verification 対応がともに 0 件である。case-ready の受入検査で実行した agentdev-traceability の check は pass=12 / fail=0、missing-design 0 件を返し、この欠落は missing 系に計上されない。policy による optional 登録のためと考えられるが、check の結果だけからは「対応がある行」と「対応がなくても合格になる行」を区別できない。case-ready はこの欠落を解消した扱いにせず、合意した範囲を広げず、未達として後続へ引き継いだ (Epic 本文の「実行時の申し送り」と子 #4520 の完了条件 5 に記載)。
- **期待する処分**: (1) REQ-050-011 と REQ-050-012 に design 対応と verification 対応の宣言を追加するか、(2) optional 登録の行の対応 0 件を check の報告に提示するか、を backlog-review で決める。対応宣言を付け足して不足を隠すことはしない。
- **出典**: `src/common/skills/agentdev-traceability/scripts/src/check.ts`、`traceability/policy.yaml`、`docs/requirements/REQ-050.md` (REQ-050-011 は公開入口とその実行依存集合の manifest での完全な表現、REQ-050-012 は trust root / protected path の新パス保護)。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。check は `--req` に 9 行 (REQ-009-016、REQ-009-045、REQ-029-002、REQ-029-003、REQ-029-010、REQ-029-014、REQ-050-011、REQ-050-012、REQ-099-042) を指定して、定義枝 f00ac3eb8 と merge 後の main d1ca99b11 で実行し、いずれも pass=12 / fail=0 だった。横断依存検査 (case-ready mode) の対応関係領域の読取では、traceability sidecar 83 ファイルと Design の inline 対応宣言 94 ファイルを合わせた登録 1,563 行のなかに 9 行すべてが登録済み (役割を問わない) として現れ、役割別の欠落は同じ報告からは読み取れなかった。
