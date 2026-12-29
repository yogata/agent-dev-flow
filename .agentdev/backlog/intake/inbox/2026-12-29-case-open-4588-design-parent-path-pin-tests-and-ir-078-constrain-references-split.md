---
id: 2026-12-29-case-open-4588-design-parent-path-pin-tests-and-ir-078-constrain-references-split
created_at: 2026-12-29T14:10:00+09:00
source: case-open capture (Root Case #4588〔RU-0363〕の case-open で新たに観測した対象外の所見。adversarial-review F-01 が検出。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# Design の親パスを直接読む test 2 本と配布物からの節名参照（IR-078）が references/ 分離の制約になるが、分割基準と分離時の gate に明記されていない

- **課題**: Design 文書の references/ 分離（RU-0363 ACT-DESIGN-015〜018）において、(1) Design の親パスを直接 read して本文を文字列で固定する test 2 本（`src/common/skills/agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts:2631-2647` は custom-tool-contracts.md の「issue_close の終了前提（Case Issue）」等 5 文字列を toContain 固定、`scripts/self/release/distribution-area-consistency.test.ts:36-46` は distribution-boundary.md の「配布テキスト成果物の対象モデル」節の面積表を読む）、(2) src/ 配布 .md からの Design 名＋節名参照（IR-078 の検査対象。`src/common/tools/agentdev-gh/README.md:31`「対象操作の境界（初期セット）」、`src/opencode/plugins/agentdev-gh-write-guard/README.md:27` と `src/common/skills/agentdev-workflow-intake-promote/references/intake-extraction.md:12`「迂回防止」）が、分離できる節の境界を決める制約になる。これらは case-open の gate（docs-check は IR-078 を含むが pin test は含まない）と pre-push（repo-agentdev-integrity の test のみ）のいずれにも検査されず、Design の分割基準（document-model.md「大型設計文書の分割と INDEX.md 探索入口（REQ-125-011）」節）にも記述がない。本 Case では adversarial-review が検出し、該当節を親に残すことで回避したが、検出がなければ設計PR の merge 後に test が失敗する状態を生じていた。分割基準への制約の明記と pin test の分離検証への組込みは本 Case の対象外のため未達として記録する。
- **実証根拠**: main f7078bb39 の上記 test ファイル行と src/ 配布 .md 行。設計PR #4589（HEAD f84d31310）で該当節を親に残し、worktree 配下で test 2 本（distribution-area-consistency 10 pass / 0 fail、close_mechanical_steps の「終了判定記録の契約参照 pin」2 pass / 0 fail）を実行して fail 0 を確認。`.agentdev/tmp/ru-0363/adversarial-review.md` の F-01。
- **期待する処置**: backlog-review で、(1) 分割基準（document-model.md の当該節）へ「Design の親パスを読む test と配布物からの節名参照がある節は親本体に残す」制約を明記する、(2) references/ 分離を含む Case の検証義務へ Design を読む test の実行を組込む、(3) pre-push gate へ pin test を含める、のいずれとして扱うかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4588（RU-0363 の case-open）の完了報告コメント、設計PR #4589 本文「後続への引継ぎ」節。既存 intake `2026-12-03-design-docs-20kb-plus-out-of-split-scope-9.md`（分割対象外の 20 KB 超ファイル）は別主題。
