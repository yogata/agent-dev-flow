---
id: 2026-12-08-case-ready-design-cites-missing-wave-composition-purity-test
created_at: 2026-12-08T10:00:00+09:00
source: req-define 会話経由の intake capture (Epic #4389 再合意の req-define 2026-12-08 09:41 投入。利用者指示により保存した別件 intake。Root Case #4389 の対象外)
status: unreviewed
---

# case-ready Design が最小性検査の回帰条件の所在として main にないテストファイルを挙げる

- **課題**: `docs/designs/commands/case-ready.md` 63 行は「最小性検査の回帰条件は scripts/self/release/wave-composition-purity.test.ts が機械検査として保持する」と記すが、main（6aa2f6270）の `scripts/self/release/` に当該ファイルは存在しない。ファイル名を挙げる箇所はこの 1 行だけである。`src/common/skills/agentdev-workflow-case-ready/references/execution-structure.md` 47 行も「検査の回帰条件を機械検査として保持するスクリプトの所在は case-ready Design「v3 epic-wave-model Design からの吸収」節が所有する」と Design へ参照を渡しており、実在する検査の所在が読み取れない。REQ-061-048 が検証に含めるよう求める回帰条件（依存エッジ 0 件の子 Issue 集合から複数 Wave が生成される構成が機械検査で fail となること）を保持するテストを、`src/common/skills` 配下の `*.test.ts` から「最小性」「トポロジカル」の語で探しても見つからなかった
- **期待する変更**: 実在する検査の所在へ修正する。実在しないなら、Design の記述を現状（機械検査なし）に合わせるか、REQ-061-048 の回帰条件を持つテストを新設する。いずれにするかは所有判断による
- **出典・実証根拠**: case-ready.md 63 行（原文）、`scripts/self/release/` の一覧（2026-12-08、main 6aa2f6270: case-auto-preparation-isolated.ts、distribution-exclusion-consistency.test.ts、epic-reflect-coordination.test.ts、mechanical-step-skills.ts、realization-actions-contract.test.ts、scripts-behavior.test.ts、scripts-layout.test.ts、trusted-distribution-gate.ps1、install-check-*.Tests.ps1、stale-cleanup-behavior.Tests.ps1）、リポジトリ全体の `wave-composition-purity` 検索（case-ready.md の 1 件のみ）、REQ-061-048（`docs/requirements/REQ-061.md` 67 行）
- **スコープ注記**: Epic #4389（Phase 3b-1）の対象外。本 Case では修正していない
- **関連**: 同じ抽出元でもう 1 件（execution-structure.md 12 行の上限数値の参照先）を別の intake item として保存。REQ-061-047・REQ-061-048
