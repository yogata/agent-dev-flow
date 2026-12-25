---
id: 2026-12-25-case-run-4508-ir-016-counts-worktree-node-modules-as-missing-projection
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 4 件の実行と統合。子 Issue #4510、#4511、#4512、#4513 の PR 本文の Findings / Capture候補に共通して報告された観測を親が 1 件に整理)
status: unreviewed
---

# IR-016（source/projection 整合性）が worktree 内の依存整備物 node_modules を copy 投影の欠落として計上し、全量整合性チェックを不合格にする

- **課題**: worktree では copy 投影 `.opencode/skills/repo-agentdev-integrity` が junction ではなく追跡ファイルの実体コピーのため、gitignore 対象の `node_modules` は canonical 側（`src/common/skills/repo-agentdev-integrity/scripts`）で `bun install` を実行したときだけに存在する。IR-016 の `compareCopyProjection` は `ctx.listDir`（素のディレクトリ列挙）で再帰し、node_modules 等の除外を持たないため、これらを「exists in source (canonical) but missing from copy projection」として計上する。Wave 1 の子 4 件すべてがこの観測に当たり、子 Issue #4510 と #4512 の実行では NG 2413 件、子 Issue #4511 と #4513 の実行でも同種の検出が発生した。各子は検証後の node_modules 回収、または copy 投影側への同一の整備によって回避した。main root では copy 投影が junction のため顕在化しない。
- **期待する処分**: IR-016 の Design（`docs/designs/integrity/rules/IR-016-source-projection-integrity.md`）へ、依存整備物など git 管理外ディレクトリを copy 投影の内容突合から除外する規則を確定する（子 Issue #4510 と #4513 の PR 本文が Design確定候補として挙示）。判断は backlog-review に委ねる。反映先候補は `src/common/skills/repo-agentdev-integrity/rules/ir-016.ts` の `listFilesRecursive`（配布物のため agentdev-authoring Design の執筆基準に従う）。
- **出典**: PR #4517 本文「Findings/ Capture候補」の intake、PR #4515 本文「Findings / Capture候補」の learning、PR #4516 本文「Findings/ Capture候補」の learning と「Design確定候補」、PR #4514 本文「Findings/ Capture候補」の learning。実装は `src/common/skills/repo-agentdev-integrity/rules/ir-016.ts`。
- **実証根拠**: 同ファイル 13〜26 行（`listFilesRecursive` は `ctx.listDir` の結果を無条件に再帰しディレクトリ除外を持たない）、28〜30 行（除外は `scripts/tests/` と `*.test.ts` のみ）、51〜60 行（canonical にあって投影にないファイルを error として計上）。`src/common/skills/repo-agentdev-integrity/engine/context.ts` の 12 行（走査側の `SKIP_DIR_NAMES` は node_modules を含む）と 97 行。`src/common/skills/repo-agentdev-integrity/engine/types.ts` の 86〜90 行（`listDir` は投影領域の列挙にも使う素のエントリ一覧）。観測日は 2026-12-25、main は c3c72e945（PR #4517 の統合前）。
