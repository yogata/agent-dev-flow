---
id: 2026-12-03-req-define-missing-ir067-conflict-check
created_at: 2026-12-03T22:10:00+09:00
source: case-open STEP-4（Root Case Issue #4351・draft req-draft-prompt-and-context-optimization-phase1）
status: unreviewed
---

# REQ 行削除を含む合意済み draft が決定的検査 IR-067 と衝突し case-open で初観測された

- **問題事象**: case-open STEP-4 の機械工程で Definition 編集（REQ-125-019 行削除を含む 96 edits・commit cc5c7ffa481147e7d343df3198836a4ee2c34aef）適用後、check_integrity ゲートが IR-067 を fail（計測 baseline: worktree HEAD cc5c7ffa481147e7d343df3198836a4ee2c34aef、2026-12-03T12:51:21Z、`bun scripts/cli.ts --changed --root .worktrees/4351-definition`・NG 1 件）。docs/decisions/DEC-078.md:29 が REQ-125-019 を引用し、本変更で REQ-125-019 行が削除されたため phantom 引用。合意済み draft の「旧 Decision の本文は変更せず」「DEC-065 と DEC-078 の本文に差分がないこと」（AG-014 由来）と IR-067 strict fail が衝突し、conflict_resolutions（CR-001〜016）に記録のない新規衝突として case-open を blocked 停止した。
- **発生局面**: 実装（case-open STEP-4 の機械工程。req-define の壁打ち・adversarial-review では未観測）
- **検知方法**: prepare_definition_pr.ts 内の check_integrity ゲート（IR-067。globalScan: true で --changed モードでも全 corpus 突合が実行される）
- **根本原因**: req-define の要件展開で「REQ 行削除が既存 docs 本文（特に accepted Decision）の REQ 行引用に与える影響」が機械検索されていない。IR-067 は REQ 行集合が変わる変更時に初めて corpus 突合で該当ファイルを検出する条件で動くため、draft 作成時点では観測されない。IR-067 は status 非依存（accepted Decision は本文修正なしには免除されない）であり、baseline 免除は撤廃済みで本変更起因の新規違反は対照救済不能。
- **自律対応内容**: IR-067 Design と ir-067.ts 実装を読み解決経路を機械確認（status 遷移は解消にならない、docs/decisions/*.md は単一アスタリスクで retired/ 配下は glob 外、code span・AUTOGEN・IR ルール説明文は免除）。いずれの解決経路も draft 合意の緩和または手順外の運用を要するため STEP-4 を commit 済みのまま保持し、判断材料（本文最小修正 / retired 移動 / REQ-125-019 残置の3案）を親へ返して blocked 停止した。
- **ユーザー確認有無**: なし（blocked 停止により利用者判断を仰ぐ段階）
- **Decision/REQ/spec影響**: DEC-078.md:29 の REQ-125-019 引用処置が未決（Root Case #4351 の Definition 変更判断として親へ返却済み）。draft 受け入れ条件「DEC-065 と DEC-078 の本文に差分がないこと」の緩和、または retired 移動の運用判断が必要。REQ-125・DEC-080 自体の内容変更は不要。
- **横展開観点**: REQ 行削除を含む Definition 変更では、削除行 ID の全 corpus 引用検索（git grep または IR-067 相当の事前突合）を実施し、引用元の処置を Definition Package に含める。globalScan ルールは --changed モードでも全 corpus 走査するため、main HEAD との対照では見えない新規違反になり得る。
- **再発条件**: (1) REQ 行削除を含む Definition 変更で、(2) 削除行 ID が accepted Decision・docs 本文に引用され、(3) 引用元の処置が draft の artifact_actions に含まれない場合。
- **予防策候補**: req-define の壁打ち・要件展開確認手順に「削除対象 REQ 行 ID の全 corpus 引用検索」を追加し、引用元の処置を artifact_actions に組込む。case-open の composer 最終検証への REQ 行削除引用突合の追加も候補（昇格判断は learning-promote に委ねる）。
- **想定反映先**: agentdev-req-analysis（削除影響の確認観点）、agentdev-workflow-req-define（壁打ち確認手順）、agentdev-workflow-case-open（composer 最終検証）
- **関連**: .agentdev/tmp/case-4351/、Root Case Issue #4351、docs/decisions/DEC-078.md:29、src/common/skills/repo-agentdev-integrity/rules/ir-067.ts、docs/designs/integrity/rules/IR-067-referenced-req-row-existence.md
- **タグ**: `#workflow-deviation` `#case-open` `#IR-067` `#req-define` `#traceability`
