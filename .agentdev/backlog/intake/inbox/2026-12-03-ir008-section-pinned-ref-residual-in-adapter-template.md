---
id: 2026-12-03-ir008-section-pinned-ref-residual-in-adapter-template
created_at: 2026-12-03T03:55:00+09:00
source: case-close capture (CC-4273-A: Issue #4273 / Epic #4271 Wave-1 の case-close、PR #4342 本文「Findings/ Capture候補」B-1 残留部)
status: unreviewed
---

# agentdev-case-run-execution-adapter の雛形 references に IR-008 衝突表記（裸 references/ 参照）が 1 箇所残留している

- **課題**: `src/common/skills/agentdev-case-run-execution-adapter/references/delegation-prompt-construction.md:101` に IR-008 解決規則と衝突し得る section-pinned 参照表記（裸 `references/<name>.md`）がコードブロック内に残留している。IR-008 検査対象外だが、雛形の実体化先で表面化し得る将来対策候補。修正対象は当該 1 箇所の表記正規化
- **期待する処分**: 雛形内表記の正規化（Design 名・節名のみの参照への置換）の評価。雛形実体化時に IR-008 違反へ発展しないようにする予防
- **出典**: PR #4342 本文「Findings/ Capture候補」B-1、検証差分 修正記録 1（in-scope 分は修正済み・残留 1 箇所）
- **実証根拠**: PR HEAD 90f204b0 での IR-008 修正記録 1 の対処範囲外として報告（2026-12-03）。コードブロック内のため現行 IR-008 は違反検出なし
- **関連**: learning: 2026-12-03-section-pinned-reference-notation-conflicts-ir008.md（.agentdev/backlog/learning/inbox/、同表記の落とし穴の知見）
