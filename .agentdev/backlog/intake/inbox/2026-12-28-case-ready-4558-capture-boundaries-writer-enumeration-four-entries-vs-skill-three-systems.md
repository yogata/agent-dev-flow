---
id: 2026-12-28-case-ready-4558-capture-boundaries-writer-enumeration-four-entries-vs-skill-three-systems
created_at: 2026-12-28T12:56:00+09:00
source: case-ready capture (Root Case #4558〔RU-0360〕の case-ready。STEP-1 の受入 3 検査の独立レビュー（読取専用サブエージェント）の所見。Design は合意済み content と逐語一致のため忠実性の欠陥ではなく、対象外のため登録のみ)
status: unreviewed
---

# capture-boundaries Design の「Epic Issue 単一書き手制約」の書き手の列挙は 4 項目の併記となり、Skill 側 epic-reflect-coordination.md の 3 系統（closing 書き込み・取りまとめ反映・再試行の pending 戻し）との突合に読取側の解釈（stage 3 の統合処理は closing 書き込みの実行形態）を要する

- **課題**: 設計PR #4559（main a0b4613c3）で `docs/designs/workflows/capture-boundaries.md` の「Epic Issue 単一書き手制約」は「case-close(#epic) の closing 書き込み、case-auto stage 3 の統合処理（case-close 相当）、取りまとめ反映（子状態列の状態反映）、および再試行の pending 戻し」と 4 項目を併記する。一方、`src/common/skills/agentdev-epic-tracker/references/epic-reflect-coordination.md`「書き込み経路の全体像」は 3 系統（closing 書き込み・取りまとめ反映・再試行の pending 戻し）で構成し、RU-0360 の AG-005 と TS-005 の合格条件は「書き手の列挙が 3 系統と整合すること」を求める。Design の 4 項目のうち「case-auto stage 3 の統合処理（case-close 相当）」は旧文から残った実行者ベースの表記で、3 系統の区分では closing 書き込みに含まれると読めるが、Design はその対応を明記しない。
- **期待する処置**: 次のいずれかに決める。(a) Design の列挙を Skill 側の 3 系統の区分に合わせて再記述する（closing 書き込み〔case-close(#epic)。case-auto からは stage 3 の統合処理として実行〕・取りまとめ反映・再試行の pending 戻し）。(b) 現状の併記を維持し、TS-005 の検証時の読取側の解釈を Design か Skill reference のいずれかに明記する。RU-0360 の実行単位 #4560（Wave 1）の TS-005 の検証時には解釈を申し送り済み。
- **出典**: `docs/designs/workflows/capture-boundaries.md`（「Epic Issue 単一書き手制約」節。RU-0360 の ACT-DESIGN-003 による更新）、`src/common/skills/agentdev-epic-tracker/references/epic-reflect-coordination.md`（「書き込み経路の全体像」）、Root Case #4558 の子 Issue #4560 の実現方針。
- **実証根拠**: Root Case #4558 の case-ready（2026-12-28）。独立レビューの所見 2（非 blocking）。Design の 4 項目の併記は要件ドラフトの ACT-DESIGN-003 の content と行単位で逐語一致（忠実性の欠落・縮小・反転なし）。
