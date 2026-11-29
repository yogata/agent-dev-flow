id: 2026-11-29-case-auto-runtime-control-section-dangling-ref
created_at: 2026-11-29T17:05:00+09:00
source: case-close (Epic #4244 Wave-2 / Issue #4263 close 過程の新規観測。委譲 DEL-4244-W2-CLOSE-2)
status: unreviewed
---
case-auto.md の「runtime 制御契約」節への内部参照が dangling（対応節が本文に存在しない）
**課題**: `docs/designs/commands/case-auto.md` の L83 と L87 が「後述「runtime 制御契約」節」「stage 3（「runtime 制御契約」節・DEC-041）」を参照するが、現行本文（241 行・status: accepted・2026-11-29 更新）に「runtime 制御契約」という見出しの節は存在しない。実体は `docs/designs/foundations/runtime-execution-model.md`「runtime 制御ループ」節と `docs/designs/commands/case-auto/references/parallel-orchestration.md`（共有 active 枠・再開計上）に分散しているとみられる。DEC-072 由来の大型 Design 分割・スリム化の際に参照整理が漏えた陳腐参照の疑い。
- **期待する処置**: 参照先を実在節（runtime-execution-model「runtime 制御ループ」・parallel-orchestration）へ修正するか、節を復活させるかを要求側工程（inspect-docs / docs 保守）で判定。
- **出典**: Issue #4263 完了記録コメント（case-close DEL-4244-W2-CLOSE-2・2026-11-29）。独立検証サブエージェントの Design 照合で検出。
- **実証根拠**: main cf89eea6a の `docs/designs/commands/case-auto.md` L83/L87 の参照文言と、同ファイルに「runtime 制御契約」見出しが存在しないこと（grep 実測）。本変更（PR #4278）は docs/designs/** を変更しておらず本変更起因なし。
