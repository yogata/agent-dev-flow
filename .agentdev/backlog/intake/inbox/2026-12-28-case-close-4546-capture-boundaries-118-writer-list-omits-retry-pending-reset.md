---
id: 2026-12-28-case-close-4546-capture-boundaries-118-writer-list-omits-retry-pending-reset
created_at: 2026-12-28T02:00:00+09:00
source: case-close capture (Root Case #4546〔RU-0359〕の case-close。子 Issue #4552 の独立検証が指摘した Design 側の項目を Design 修正対象外のため登録のみ)
status: unreviewed
---

# capture-boundaries Design の 118 行目の Epic 本文書き手列挙に再試行の pending 戻し（case-auto による agentdev-epic-tracker 取りまとめ反映）が含まれない

- **課題**: `docs/designs/workflows/capture-boundaries.md` 118 行目は Epic Issue 本文（実行構成表）の書き込み主体を「case-close(#epic) と case-auto stage 3 の統合処理（case-close 相当）」の 2 系統と列挙する。case-auto Design 83 行目（RU-0359 の CR-007 で確定した再試行の pending 戻しの実行主体と時点）が定める書き込み主体（case-auto が repairReady 確認後・再 dispatch 前に agentdev-epic-tracker の取りまとめ反映として書き込む）がこの列挙に含まれず、書き手一覧から当該経路を読み取れない。
- **期待する処分**: 118 行目の書き手列挙へ再試行の pending 戻し（agentdev-epic-tracker の取りまとめ反映）を追加する。RU-0360 の要件化と同じ変更単位で整理するかは backlog-review で判断する。
- **出典**: Root Case #4546（RU-0359）の case-close。子 Issue #4552 の独立検証が指摘した Design 側の不足（Design 修正は対象外のため登録のみ）。
- **実証根拠**: baseline main 6a2da2486（2026-12-27）。(1) `docs/designs/workflows/capture-boundaries.md` 118 行目。(2) `docs/designs/commands/case-auto.md` 83 行目。(3) PR #4557（Refs #4552）本文の Design 側の指摘 2 件の未達記録。
