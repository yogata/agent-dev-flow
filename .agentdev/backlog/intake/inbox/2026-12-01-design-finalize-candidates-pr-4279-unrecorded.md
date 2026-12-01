---
id: 2026-12-01-design-finalize-candidates-pr-4279-unrecorded
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。Epic 横断受入の E-1 調査: epic-acceptance/e1-design-candidates-pr-sections.md (PR 4279 節)・e2-design-candidates-all.json・ac-01-06-report.md §3)
status: unreviewed
---

# PR #4279 (Issue #4256) 本文の Design 確定候補が既存 intake に記録されていない (Epic 横断受入の E-1 調査で発見。Wave-2〜7 の他の PR は記録済み)

- **課題**: Epic 横断受入 (E-1) の Design 確定候補の一覧化調査で、PR #4279 (Issue #4256、Wave-2) 本文の Design 確定候補が既存 intake に記録されていないことが判明した (E-1 レポート §3「PR #4279 と #4296 の分は既存 intake なし」。PR #4296 分は別 intake 2026-12-01-design-finalize-candidates-pr-4296.md で記録)。PR #4279 の候補: (1) 共有 lib 配置構造 (agentdev-artifact-validation/scripts/lib/markdown-heading.ts を単一の原本とし、req-define / design-file-manager 側は再公開 shim)。(2) 見出し走査規則 (フェンス判定は字下げなしの行頭バッククォート 3 つのみ、HTML コメント中のフェンスは後続見出しを隠さない〔採用 A2〕、見出し検出と節終端は同一走査)。(3) 追記規則 (改行なし最終行への追記は改行を補って本文連結を回避〔採用 A4〕、対象外原文は行末を含む生文字列から結合し CRLF を byte 単位保全)。(4) 証拠照合規則 (SHA-256 は旧文/新文/原文、照合対象は対象・操作・位置・期待件数・検査結果〔採用 B1〕、checks_summary の欠落・改変・入れ子欠落・不正件数・all_ok: false は reusable: false、時刻は必須だが値は比較対象外)。なお Wave-1 の 7 Issue は PR 本文なしで Design 確定候補の記録なし (特定には commit 単位の差分調査が必要)
- **期待する処分**: PR #4279 の候補 4 件の採否判断は req-define / phase-artifacts-update の正規経路で行う。Wave-1 分の記録なしの扱い (commit 単位の差分調査を実施するか) は監督判断
- **出典**: epic-acceptance/e1-design-candidates-pr-sections.md (PR 4279 節・抽出全文)、epic-acceptance/e2-design-candidates-all.json、epic-acceptance/ac-01-06-report.md §3、Epic #4244 横断受入コメント 7300737601
- **実証根拠**: E-1 の 15 PR 本文の Design確定候補節の抽出全文と E-2 の 17 PR 分の抽出 JSON (計 52 items、4283・4286 は 0 件) と既存 intake の突合。計測 baseline: 2026-12-01、抽出時の main HEAD cbdb3da0a (マージ前)
- **関連**: intake: 2026-12-01-design-finalize-candidates-pr-4296.md・2026-12-01-design-finalize-candidates-pr-4295-4294.md 等 (.agentdev/backlog/intake/inbox/、Wave-4〜7 の同種 intake)
