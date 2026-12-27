---
id: 2026-12-28-case-close-4546-case-auto-design-126-read-only-note-omits-retry-exception
created_at: 2026-12-28T02:00:00+09:00
source: case-close capture (Root Case #4546〔RU-0359〕の case-close。子 Issue #4552 の独立検証が指摘した Design 側の項目を Design 修正対象外のため登録のみ)
status: unreviewed
---

# case-auto Design の 126 行目「case-auto は読み取るのみ」注記に再試行の pending 戻しの例外が明記されず 83 行目と不整合

- **課題**: `docs/designs/commands/case-auto.md` 126 行目は Epic Issue 本文の書き込みを「case-close の単一書き手責務、v2:ADR-0125、case-auto は読み取るのみ、`POL-epic-tracking-single-writer`」と記す。一方、同一文書 83 行目は「再試行の pending 戻しは例外とし、repairReady 確認後・再 dispatch 前に agentdev-epic-tracker の取りまとめ反映として書き込む」と case-auto による書き込みの例外を記す。126 行目の包括的な「読み取りのみ」の表明は 83 行目の例外と不整合であり、126 行目のみを読んだ実行者は例外経路を認識できない。
- **期待する処分**: 126 行目の注記へ 83 行目の例外（再試行の pending 戻し）への参照を明記する、または例外の列挙を単一箇所へ集約する。RU-0360（再試行の条件の要件化）と同じ変更単位で整理するかは backlog-review で判断する。
- **出典**: Root Case #4546（RU-0359）の case-close。子 Issue #4552 の独立検証が指摘した Design 側の不整合（当該 Case では src 配下のみを修正し Design 修正は対象外のため登録のみ）。
- **実証根拠**: baseline main 6a2da2486（2026-12-27）。(1) `docs/designs/commands/case-auto.md` 83 行目・126 行目。(2) PR #4557（Refs #4552）本文の Design 側の指摘 2 件の未達記録。
