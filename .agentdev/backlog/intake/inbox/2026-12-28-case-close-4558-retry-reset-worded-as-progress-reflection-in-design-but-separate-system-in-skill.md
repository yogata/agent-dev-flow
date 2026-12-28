---
id: 2026-12-28-case-close-4558-retry-reset-worded-as-progress-reflection-in-design-but-separate-system-in-skill
created_at: 2026-12-28T16:10:00+09:00
source: case-close capture (Root Case #4558〔RU-0360〕の Epic 最終 case-close。QG-4 の Design と Skill 側実装の意味突合（読取専用サブエージェント）の残所見。不整合 0 件のため完了は阻害せず、文言整合の検討対象として登録のみ)
status: unreviewed
---

# case-auto Design は再試行の pending 戻しを「agentdev-epic-tracker の取りまとめ反映として」行うと記し、Skill 側 epic-reflect-coordination.md は「反映契機ではない」第 3 の書き込み系統として記すため、Design の「として」を同一の排他制御の下での書き込み経路と読む解釈を要する

- **課題**: `docs/designs/commands/case-auto.md` は「現在の動作」の Wave 反復制御（L83）と「再試行（pending 戻し）の条件（REQ-035-004）」（L103）で、pending 戻しを「repairReady 確認後・再 dispatch 前に agentdev-epic-tracker の取りまとめ反映として」行うと記す。一方 `src/common/skills/agentdev-epic-tracker/references/epic-reflect-coordination.md`「書き込み経路の全体像」は書き込みを 3 系統（closing 書き込み・取りまとめ反映・再試行の pending 戻し）に分け、L30 で「再試行の pending 戻しは反映契機ではなく、再投入判断に続く case-auto の操作である」「書込みは取りまとめ反映と同じ per-Epic の排他制御・局所直列化の下で行う」と記す。Design の「取りまとめ反映として」が、記録契機ごとの取りまとめ反映（第 2 系統）を指すのか、同じ排他制御の下での書き込み経路を指すのかが Design だけからは確定せず、Skill 側の説明で確定する。実行主体（case-auto）・時点（repairReady 確認後・再 dispatch 前）・条件・completed を戻さない規律は両者で一致し、動作上の矛盾はない。
- **期待する処置**: 次のいずれかに決める。(a) case-auto Design の 2 箇所を「取りまとめ反映と同じ per-Epic の排他制御の下で case-auto が書き込む（反映契機ではない）」へ文言を合わせる。(b) Design の文言を維持し、Skill 側に Design の「取りまとめ反映として」が同一の排他制御・書き込み経路を指す旨を明記する。Design 変更を伴う場合は Definition 変更として扱う。
- **出典**: `docs/designs/commands/case-auto.md`（L83、L101–107。RU-0360 の ACT-DESIGN-001・002）、`src/common/skills/agentdev-epic-tracker/references/epic-reflect-coordination.md`（L19–30。RU-0360 の RA-001）、Root Case #4558 の子 Issue #4560（PR #4564）。
- **実証根拠**: Root Case #4558 の case-close（2026-12-28、main e166f9306）。Design 6 文書と Skill 側実装の意味突合（読取専用サブエージェント）の残所見 (a)。grep「取りまとめ反映として」は case-auto.md の L83・L103 の 2 箇所、「反映契機ではない」は coordination.md の L29・L30 の 2 箇所のみ。
