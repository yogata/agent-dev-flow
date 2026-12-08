---
id: 2026-12-08-case-ready-epic-size-limit-pointer-target-has-no-number
created_at: 2026-12-08T10:00:00+09:00
source: req-define 会話経由の intake capture (Epic #4389 再合意の req-define 2026-12-08 09:41 投入。利用者指示により保存した別件 intake。Root Case #4389 の対象外)
status: unreviewed
---

# case-ready の execution-structure.md が Epic サイズ上限の数値の場所として数値のない Design の節を指している

- **課題**: `src/common/skills/agentdev-workflow-case-ready/references/execution-structure.md` 12 行は「Epic サイズ上限を実行安全境界として遵守する（数値の詳細は runtime-execution-model Design「runtime 制御ループ」節）」と記す。`docs/designs/foundations/runtime-execution-model.md` の同節に Epic サイズ上限の数値はなく（「上限 10」の語の検索 0 件。同節にあるのは active Issue task 枠の上限）、上限の数値は `docs/designs/workflows/references/execution-unit-construction.md` 61 行にだけある。参照先の節から上限の値を読み取れない
- **期待する変更**: 参照先を数値の所在と一致させる（`execution-unit-construction.md` の「Epic 構成サイズ」）。配布物に docs/ パスを書かない既存の参照形式は守る。参照先の切り替えと、参照元の節に数値の所在を書くことのどちらを正とするかは Design の所有判断による
- **出典・実証根拠**: execution-structure.md 12 行（原文）、execution-unit-construction.md 61 行「| Epic 構成サイズ | 1 Epic あたりの子 Issue 数 | 推奨 3-10、上限 10 ハード制約。上限超過時は必須依存があっても分割を検討 |」、runtime-execution-model.md の「上限 10」検索 0 件（2026-12-08、main 6aa2f6270 で確認）
- **スコープ注記**: Epic #4389（Phase 3b-1）の対象外（agentdev-workflow-case-ready のスリム化は Phase 3b-2）。本 Case では修正していない
- **関連**: 同じ抽出元でもう 1 件（case-ready Design 63 行が main にないテストファイルを挙げる点）を別の intake item として保存。REQ-061-010（Epic サイズ上限の遵守）
