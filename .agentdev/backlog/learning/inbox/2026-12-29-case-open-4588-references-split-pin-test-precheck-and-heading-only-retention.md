---
id: 2026-12-29-case-open-4588-references-split-pin-test-precheck-and-heading-only-retention
created_at: 2026-12-29T14:10:00+09:00
source: case-open capture (Root Case #4588〔RU-0363〕の case-open の references/ 分離 4 件の組立で、Design の親パスを読む test と配布物からの節名参照の制約を adversarial-review が検出し、見出しのみを親に残して直下本文を分離する方式で受理基準と参照保全を両立したこと)
status: inbox
---

## 2026-12-29: references/ 分離は Design の親パスを読む test と配布物からの節名参照を事前 grep で特定し、名前参照される見出しは親に残して直下本文だけを移動することで、20480 B 以下と参照保全を両立できる

- **問題事象**: Design 文書（custom-tool-contracts.md 41127 B、distribution-boundary.md 38979 B）の references/ 分離で、Design の親パスを直接 read する test（close_mechanical_steps.test.ts が本文 5 文字列を toContain 固定、distribution-area-consistency.test.ts が面積表を読む）と src/ 配布 .md からの節名参照（IR-078 が親文書の見出し一致を検証）が分離の制約になった。分割候補を「節（H2 または配下 H3 ひとまとまり）」単位で扱うと、名前参照される H2「対象操作の境界（初期セット）」の直下本文（約 14.8 KB）を残す必要があると解釈され、親本体が 24143 B で受理基準（20480 B 以下）を超過した。これらの制約は docs-check（IR-078 は検出するが pin test は検出しない）と pre-push（repo-agentdev-integrity の test のみ）のいずれの gate でも検出されない。
- **発生局面**: 設計PR の本文組立（case-open STEP-4 の references/ 分離 4 件の実施者判断）。
- **検知方法**: Root Case 本文候補と Definition Package 構成案への adversarial-review（Stream B が src/・scripts/ の test と配布 .md を実読）の F-01 が検出。分離案の staging 報告が 24143 B の超過を申告。
- **根本原因**: (1) Design の分割基準（document-model.md）が「単一トピック単位の references/ サブファイルへ分割」を定めるが、Design の親パスを読む test と配布物からの節名参照という分割境界の制約を記述していない。(2) 名前参照の検査 IR-078 は Design 名で解決した親文書の「見出し」の存在だけを検証するため、見出し文言を親に残せば直下本文は移動できるのに、節単位の移動という解釈が本文移動を過度に制限した。(3) pin test はどの gate にも組込まれていない。
- **自律対応内容**: (1) 移動候補を決める前に、Design の親パス（`docs/designs/<domain>/<slug>.md`）を文字列で読む test（`git grep -n -F "<slug>.md" -- "*.test.ts"`）と src/ 配布 .md からの節名参照を grep して一覧化した。(2) IR-078 の名前参照がある H2 は見出し行とポインタ行だけを親に残し、直下本文（22 操作カタログ等）は references/operation-catalog.md へ逐語移動した。test pin がある H3「issue_close の終了前提（Case Issue）」の本文と対応する ADF-COVERS 宣言（REQ-052-018）は親に残した。distribution-boundary.md は test が読む「配布テキスト成果物の対象モデル」節を親に残した。(3) ADF-COVERS 宣言は対応設計記述がすべて移動した行だけを移動先へ移し、親と references/ にまたがる行・判定不能な行は親に残して文書群の多重集合を保った（13 群すべて main と同一）。(4) worktree 配下で pin test 2 本（`bun test scripts/self/release/distribution-area-consistency.test.ts`、`bun test <close_mechanical_steps.test.ts> -t "終了判定記録の契約参照 pin"`）を実行し fail 0 を確認した（両 test は bun:test と fs/path のみで REPO_ROOT を test ファイル位置から解決するため、worktree 配下で起動すれば worktree の Design を読む）。(5) 機械工程 `prepare_definition_pr.ts` の traceabilityReqIds は省略すると validate-input が拒否するため `"traceabilityReqIds": []` を明示し、gate args から `--req` を除いた（zero-target-whole-scope）。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: Design への影響として、分割基準（docs/designs/foundations/document-model.md「大型設計文書の分割と INDEX.md 探索入口（REQ-125-011）」節）へ Design の親パスを読む test と配布物からの節名参照の制約を明記する候補がある。intake `2026-12-29-case-open-4588-design-parent-path-pin-tests-and-ir-078-constrain-references-split.md` に記録し、本 Case では修正していない。
- **横展開観点**: Design 文書を references/ へ分離するすべての Case（RU 指名外の 20 KB 超ファイル 11 件の分割、INDEX.md 軽量化）で同じ制約が成立する。分割候補の決定前に (a) 親パスを読む test の grep、(b) src/ 配布 .md からの節名参照の grep、(c) sidecar（traceability/*.yaml）が親パスを参照するかの確認を機械的に行い、名前参照される見出しは親に残して本文だけを移動する。pin test の実行は分離を含む Case の検証義務へ組込む候補。
- **再発条件**: Design 文書の references/ 分離で、Design の親パスを直接読む test や src/ 配布 .md からの節名参照が存在する節を移動した場合。移動単位を節ごとと解釈して親本体が受理基準を超過した場合。
- **予防策候補**: (1) 分割基準へ制約を明記する。(2) references/ 分離を含む Case の test_strategy が Design を読む test の実行を標準項目として組込む。(3) pre-push gate へ Design の親パスを読む test を含める。(4) `prepare_definition_pr.ts` の README へ zero-target 時の `traceabilityReqIds: []` 明示を追記する。
- **想定反映先**: `docs/designs/foundations/document-model.md`「大型設計文書の分割と INDEX.md 探索入口（REQ-125-011）」節、`agentdev-workflow-case-open` references `definition-pr-and-idempotency.md`（STEP-4 の references/ 分離を含む Definition 変更の手順）、`agentdev-workflow-case-open/scripts/README.md`（gate spec 組立例）、`agentdev-quality-gates` references（分離を含む Case の検証義務）。
- **関連**: Root Case #4588、設計PR #4589（HEAD f84d31310）、RU-0363 ACT-DESIGN-015〜018、intake `2026-12-29-case-open-4588-design-parent-path-pin-tests-and-ir-078-constrain-references-split.md`、`2026-12-29-case-open-4588-references-split-moved-section-name-references-location.md`、`src/common/skills/repo-agentdev-integrity/rules/ir-078.ts`、`src/common/skills/agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts:2631-2647`、`scripts/self/release/distribution-area-consistency.test.ts:36-46`。
- **タグ**: `#case-open` `#design` `#references-split` `#pin-test` `#ir-078` `#traceability`
