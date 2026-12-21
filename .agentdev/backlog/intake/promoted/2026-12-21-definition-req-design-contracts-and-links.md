# Definition・req-define・req-file-manager・Design 確定候補・リンク検査の契約整合

## 統合概要

- **統合件数**: 14件（HITL 対話確定による採用・統合）
- **要約**: REQ-010/030/091/124/DEC-009/REQ-004/REQ-117 の旧参照是正、artifact_actions target_area 契約・TS ID 名前空間衝突・INDEX 検査契約・REQ UPDATE 宣言領域の整合、公開知識節命名規則、docs/designs 相対リンク機械検査実装、case-ready Design 不実在テスト参照、および PR #4279/#4292-4296 の Design 確定候補を扱う。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-12-03-old-readme-path-mentions-in-definition-docs.md` | medium | Definition文書の旧参照・旧パス残存 | `docs/requirements/REQ-010.md, REQ-030.md, REQ-091.md, REQ-124.md, docs/decisions/DEC-009.md` |
| `2026-12-12-req-004-065-stale-reference-draft-generation.md` | medium | Definition文書の旧参照・旧パス残存 | `docs/requirements/REQ-004.md:81` |
| `2026-12-12-req-117-009-stale-reference-integration-judgment.md` | medium | Definition文書の旧参照・旧パス残存 | `docs/requirements/REQ-117.md:26` |
| `2026-12-14-issue-4452-artifact-actions-target-area-vs-append-operation-mismatch.md` | medium | req-define・draft契約整合 | `docs/designs/commands/req-define/references/artifact-actions.md, docs/designs/responsibilities/references/req-draft-output.md` |
| `2026-12-21-case-close-4480-req-draft-test-strategy-id-namespace-collision.md` | medium | req-define・draft契約整合 | `Root Case #4480` |
| `2026-12-21-case-close-4480-check-entry-existence-index-pages-not-enumerating-req.md` | medium | req-file-manager・索引契約整合 | `PR #4489, docs/requirements/INDEX.md, docs/INDEX.md` |
| `2026-12-21-case-close-4480-req-update-declaration-area-undefined.md` | medium | req-file-manager・索引契約整合 | `PR #4489 (1bd31ada0), REQ-133` |
| `2026-12-06-case-close-design-public-knowledge-section-name-reference-rule.md` | medium | 公開知識節の命名と参照規則 | `docs/designs/workflows/workflow-skill-model.md` |
| `2026-12-13-epic-4440-docs-check-designs-relative-link-check-unimplemented.md` | medium | Design・Docsのリンクとパス整合 | `docs/requirements/REQ-010.md` |
| `2026-12-08-case-ready-design-cites-missing-wave-composition-purity-test.md` | medium | 単独: case-ready Designの不実在テスト参照 | `docs/designs/commands/case-ready.md:65` |
| `2026-12-01-design-finalize-candidates-pr-4279-unrecorded.md` | medium | Design と配布物の整合・確定候補 | - |
| `2026-12-01-design-finalize-candidates-pr-4292-4293.md` | medium | Design と配布物の整合・確定候補 | - |
| `2026-12-01-design-finalize-candidates-pr-4295-4294.md` | medium | Design と配布物の整合・確定候補 | - |
| `2026-12-01-design-finalize-candidates-pr-4296.md` | medium | Design と配布物の整合・確定候補 | - |

## 各 item の詳細（元ファイル原文）

### 2026-12-03-old-readme-path-mentions-in-definition-docs.md

- **判定理由**: REQ-010/030/091/124およびDEC-009に旧README.md索引パスへの言及が依然残存しており、Definition更新を要するため採用する。

# 旧 README 索引パスへの言及が Definition 文書 5 件に残っている（Definition 変更が必要なため本 PR では未編集）

- **課題**: `docs/requirements/REQ-010.md`、`docs/requirements/REQ-030.md`、`docs/requirements/REQ-091.md`、`docs/requirements/REQ-124.md`、`docs/decisions/DEC-009.md` に旧索引パス（`docs/README.md`・`docs/{designs,decisions,requirements,guides}/README.md`）への言及が残っている。INDEX.md 統一（PR #4342）後の現行パスへは未更新。Definition 文書の変更は要件変更経路（req-define / case-revise）を要するため実装 PR では編集しない方針を維持した結果の残存
- **期待する処分**: 当該 5 文書の旧パス言及の現行化（INDEX.md 参照へ更新）を REQ/DEC 変更として評価。REQ-010-078・REQ-030-029・REQ-091 列挙・REQ-124-007・DEC-009 の該当行の特定と反映経路の判断
- **出典**: PR #4342 本文「Findings/ Capture候補」A-4、adversarial-review 審議記録（REQ 行・DEC-009 の旧パス言及は Definition 変更として findings 報告する合意）
- **実証根拠**: PR HEAD 90f204b0 の `git grep` 実測: docs 配下 16 ファイル 61 行が旧パス言及に一致（うち reports 11 ファイルは歴史記録として現状維持、Definition 5 件が本 item の対象）。計測 baseline: 2026-12-03、merge 8f7ef6ec8
- **関連**: intake: 2026-12-03-design-docs-20kb-plus-out-of-split-scope-9.md（同 PR の対象外判定）、Issue #4273 完了記録コメント 7354599025

### 2026-12-12-req-004-065-stale-reference-draft-generation.md

- **判定理由**: REQ-004.md:81が廃止済みのdraft-generation.mdを参照したまま残存しており、要件文書の更新を要するため採用する。

# docs/requirements/REQ-004.md:81（REQ-004-065）が廃止済み draft-generation.md を参照している

- **課題**: `docs/requirements/REQ-004.md:81`（REQ-004-065）が、req-define の references 統合（PR #4438・merge commit 41a5fce74）で廃止された `references/draft-generation.md` を参照している。統合後の実在パスは `src/common/skills/agentdev-workflow-req-define/references/steps-draft.md`
- **期待する処分**: REQ-004.md の該当参照を実在する統合後の参照先へ修正する（要件ファイルの修正は本 Case 対象外のため intake 候補として記録。REQ-004 は正規要件文書であるため REQ 更新経路での処分が想定される）
- **出典**: PR #4438（case #4433・Epic #4430 Wave-1。PR 本文 Findings/intake の記録。代替識別子: REQ-004-065）
- **関連 knowledge**: なし（要件ファイル内の廃止済み参照。docs-check 系の診断対象としても検出可）

### 2026-12-12-req-117-009-stale-reference-integration-judgment.md

- **判定理由**: REQ-117.md:26が廃止済みのintegration-judgment.mdを参照したまま残存しており、要件文書の更新を要するため採用する。

# docs/requirements/REQ-117.md:26（REQ-117-009）が統合で廃止された integration-judgment.md を参照している

- **課題**: `docs/requirements/REQ-117.md:26`（REQ-117-009）の検証列が「手続正 integration-judgment.md」を参照している。backlog-auto の references 統合（PR #4437・merge commit 2d8e4e526）で `src/common/skills/agentdev-workflow-backlog-auto/references/integration-judgment.md` は削除され、統合後の実在パスは `references/integration-knowledge.md`（後継は同ファイル「矛盾検出 + ユーザー承認」節）
- **期待する処分**: REQ-117.md の該当参照を実在する統合後の参照先へ修正する（既確定文書のため本 PR では未修正。PR 本文が Epic #4430 最終受入での確認対象として明記。要件ファイルの修正は本 Case 対象外のため intake 候補として記録。REQ 更新経路での処分が想定される）
- **出典**: PR #4437（case #4434・Epic #4430 Wave-1。PR 本文 Findings/stale-reference の記録。代替識別子: REQ-117-009）
- **関連 knowledge**: なし（要件ファイル内の廃止済み参照。docs-check 系の診断対象としても検出可）

### 2026-12-14-issue-4452-artifact-actions-target-area-vs-append-operation-mismatch.md

- **判定理由**: artifact-actions.md と正規所有先 req-draft-output.md の間で target_area 契約が不一致かつ内部矛盾があるため、正とする仕様の合意が必要。

# artifact-actions.md「append の生成契約」の target_area 説明と正規所有先 req-draft-output.md「append operation（Design）」の不一致

`docs/designs/commands/req-define/references/artifact-actions.md` の「append の生成契約」における `target_area` の説明（追加する新規セクションの見出し）が、正規所有先 `docs/designs/responsibilities/references/req-draft-output.md` の「append operation（Design）」（追加対象の見出し行全体、placement tail = target_area セクション末尾）と揃っていない。さらに正規所有先内部でも「同名見出し時スキップ」の記述と矛盾している。

変更起因でない既存の不一致（REQ-047-008。重複対応表 C1、HG#18）。責務境界の付け替え（どちらを正とするかの合意）を要するため、Issue 4452 では両方の記述を保持して分離した。intake triage で target_area 契約の正と矛盾解消を検討する。

### 2026-12-21-case-close-4480-req-draft-test-strategy-id-namespace-collision.md

- **判定理由**: 要件ドラフト間で test_strategy ID（TS-001 等）の名前空間が衝突し、QG-2 独立検証が参照先を一意に判定できない事象が起きた。

# 要件ドラフト内で、他の draft の test_strategy の ID と自分の test_strategy の ID が同じ名前空間にある

- **課題**: 要件ドラフト（.agentdev/drafts/req-draft-*.md）ごとに test_strategy の ID（TS-001 など）を振るため、ある draft が他の draft の test_strategy を参照するとき（この Case では TS-003・008・010）、ID だけでは自分の TS-001〜006 と区別できない。参照先の一意性が ID で保証されず、独立検証が参照先を判定できない事象が起きた
- **期待する処分**: draft 間の参照に draft の識別子を含む修飾を必須とするか、test_strategy の ID を draft をまたいで一意にするかの方針判断（req-define または req-file-manager の記載様式）
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 7）
- **実証根拠**: コメント 7904601246 の 43 行目と 64 行目（QG-2 の独立検証でサブエージェントが判定できなかった 4 件のうち N1〔draft 内の TS-003・008・010 の参照先〕は、REQ-133.md の検証列の ID であることを親が main で確認した）

### 2026-12-21-case-close-4480-check-entry-existence-index-pages-not-enumerating-req.md

- **判定理由**: docs/requirements/INDEX.md が REQ を列挙しない実態と save-procedure.md・check-entry-existence の検査契約が矛盾している。

# 公開検証契約の索引エントリ存在（check-entry-existence）が REQ-133 で ok にならない（docs/requirements/INDEX.md と docs/INDEX.md は REQ を列挙しない案内ページ）

- **課題**: case-revise が変更範囲の検査に使う公開検証契約の索引エントリ存在（check-entry-existence）は、docs/requirements/INDEX.md と docs/INDEX.md が REQ を列挙しない案内ページであるため REQ-133 で ok にならない（found 0）。save-procedure.md のインデックス更新手順（CREATE 時は docs/requirements/INDEX.md に新規行を追加する）と現行の索引の実態が一致していない
- **期待する処分**: 索引の実態（REQ を列挙しない）に合わせて check-entry-existence と save-procedure.md のインデックス更新手順のどちらを修正するかの方針判断。あわせて、check-entry-existence が ok にならないことを case-revise の検証記録でどう扱うかの規定
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 5 と case-ready 再入の工程記録コメント 7904601246 の 12 行目。既存の状態で、この Case の変更に起因しない観測）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の検証結果（索引エントリ存在は REQ-133 について ok ではない〔found 0〕。REQ-132・REQ-133 の記載が基準の main からない）と、コメント 7904601246 の 12 行目（同じ観測）

### 2026-12-21-case-close-4480-req-update-declaration-area-undefined.md

- **判定理由**: agentdev-req-file-manager の REQ UPDATE 定義と save-procedure.md に frontmatter 直後の宣言領域が含まれていない。

# REQ の UPDATE の定義に frontmatter 直後の宣言領域が含まれていない

- **課題**: agentdev-req-file-manager の UPDATE 条件（既存要件行、frontmatter フィールド、目的・適用範囲）と save-procedure.md の UPDATE（目的、要件、適用範囲）は、frontmatter 終了行の直後に置く ADF-COVERS(implementation) 宣言の領域を挙げていない。宣言行の追加・修正を UPDATE として扱う根拠がなく、検査と手順の対象にもなりにくい
- **期待する処分**: 宣言領域を UPDATE の対象領域として req-file-manager の契約と save-procedure.md に明記するか、対象外として明示するかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 2〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 2。同 PR は target_area に対象領域を明示し、3 段階の機械置換をこの領域へ適用して、REQ-133.md の frontmatter 終了行の次へ REQ-116 型の ADF-COVERS(implementation) の宣言行 1 行（REQ-133-003、REQ-133-007、REQ-133-008）を置いた（8 行目）

### 2026-12-06-case-close-design-public-knowledge-section-name-reference-rule.md

- **判定理由**: workflow-skill-model Designで公開知識節名の名レベル参照の解釈が割れており、設計契約の明確化が必要なため採用する。

# 公開知識節の節名が名レベル参照の識別子に含まれるかの workflow-skill-model Design での明確化

- **課題**: Workflow Skill の公開知識節の節名 (公開知識節自体の見出し名) が「名レベル参照」の範囲に含まれるかが、workflow-skill-model Design で読みが分かれる。同 Design は、参照元が依存してはならない節の内部構造に「見出し」を列挙する一方で、節名を名レベル参照の識別子として使用する公開契約面と述べる。現行運用では節名参照が広く実施されており、Design の記述と実態の解釈を揃える必要がある
- **期待する処分**: 節名を名レベル参照の識別子として認めるかどうかを判断し、認める場合は workflow-skill-model Design の該当節へ、名レベル参照に含まれるのは公開知識節自体の節名で、references 配下の内部見出しと Step 名は含まない旨を追記する。節名照合の checker の新規導入は設計判断を伴う。新規 Decision は作成しない (DEC-081 の範囲で解決する)
- **出典**: PR #4379 本文「Design確定候補」の候補 1 (DEL-4377-2・12)。Root Case #4377 の case-close STEP-3-2 の Design 状態評価で Design 保存提案 (適用せず) としたもの
- **実証根拠**: workflow-skill-model Design の該当記述 (参照元は節の内部構造の「見出し」へ依存しないこと、節名は名レベル参照の識別子として使用する公開契約面であることの並存)。節名参照の実態 (「case-run オーケストレーション知識」への 7 箇所、Capability Skill agentdev-quality-gates から agentdev-workflow-req-define の公開知識節「要件分析の公開知識節」への 2 箇所)
- **関連**: intake `2026-12-06-case-close-design-req-define-public-knowledge-section-heading-normalization.md` (節名の二重表記の正規化。本件の方針確定後に一括で扱う)。intake `2026-12-03-ir008-section-pinned-ref-residual-in-adapter-template.md` (節名の参照表記の既存の指摘)

### 2026-12-13-epic-4440-docs-check-designs-relative-link-check-unimplemented.md

- **判定理由**: REQ-010-073が求めるdocs/designs配下の相対リンク機械検査が未実装であり、再発防止の機械強制を要するため採用する。

# docs-check による docs/designs 配下の相対リンク検査 (REQ-010-073) が未実装で、リンク切れの再発を恒久的な検査で検出できない

- **課題**: REQ-010-073 は docs-check に docs/designs 配下の Markdown 本文内の相対リンクの解決先の実在検査を求めるが、未実装である。Epic #4440 (REQ-127-001) は docs/designs 配下の相対リンク切れを 0 件にしたが、到達は実行単位の受入時と Epic の最終受入で行う一回限りの実在検査 (TS-001) で確認するに留まり、以後の変更でリンク切れが再発しても既存の検査では検出されない
- **期待する処分**: REQ-010-073 を実装する (docs-check の検査対象に docs/designs 配下の相対リンクの解決先の実在を含める) か、実装しないことを確定する。実装する場合は判定規則 (コードブロックとインラインコードの外、フラグメントとクエリの除去、絶対 URL の対象外、監査履歴 Report の対象外) を Epic #4440 の合意 (REQ-127-001、AG-002) と揃える
- **出典**: 要件ドラフト (commit c43eb70ee の `.agentdev/drafts/req-draft-docs-designs-structure-normalization.md`) AG-012、Epic #4440 本文「対象外」、Issue #4440 の case-close の Capture
- **実証根拠**: `docs/requirements/REQ-010.md` L42 に行として存在する。main HEAD `3b5aebd3e` (PR #4444 の squash merge 直後。Issue #4443 の完了記録コメント 7659767533 による base の未解決 52 件・27 ファイルが docs/designs 配下に残存した時点) で全量整合性検査は OK 23 / NG 0 だった (Issue #4442 の完了記録コメント 7658282667)。Epic #4440 の最終受入 (HEAD `83fbefd4b`) の一回限りの検査では 186 ファイル・相対リンク 469・未解決 0 件
- **関連**: REQ-127-001、REQ-010-073、Issue #4440、`docs/designs/integrity/references/docs-check-scope.md`

### 2026-12-08-case-ready-design-cites-missing-wave-composition-purity-test.md

- **判定理由**: docs/designs/commands/case-ready.md:65にmainへ存在しないwave-composition-purity.test.tsへの言及が残存しているため採用する。

# case-ready Design が最小性検査の回帰条件の所在として main にないテストファイルを挙げる

- **課題**: `docs/designs/commands/case-ready.md` 63 行は「最小性検査の回帰条件は scripts/self/release/wave-composition-purity.test.ts が機械検査として保持する」と記すが、main（6aa2f6270）の `scripts/self/release/` に当該ファイルは存在しない。ファイル名を挙げる箇所はこの 1 行だけである。`src/common/skills/agentdev-workflow-case-ready/references/execution-structure.md` 47 行も「検査の回帰条件を機械検査として保持するスクリプトの所在は case-ready Design「v3 epic-wave-model Design からの吸収」節が所有する」と Design へ参照を渡しており、実在する検査の所在が読み取れない。REQ-061-048 が検証に含めるよう求める回帰条件（依存エッジ 0 件の子 Issue 集合から複数 Wave が生成される構成が機械検査で fail となること）を保持するテストを、`src/common/skills` 配下の `*.test.ts` から「最小性」「トポロジカル」の語で探しても見つからなかった
- **期待する変更**: 実在する検査の所在へ修正する。実在しないなら、Design の記述を現状（機械検査なし）に合わせるか、REQ-061-048 の回帰条件を持つテストを新設する。いずれにするかは所有判断による
- **出典・実証根拠**: case-ready.md 63 行（原文）、`scripts/self/release/` の一覧（2026-12-08、main 6aa2f6270: case-auto-preparation-isolated.ts、distribution-exclusion-consistency.test.ts、epic-reflect-coordination.test.ts、mechanical-step-skills.ts、realization-actions-contract.test.ts、scripts-behavior.test.ts、scripts-layout.test.ts、trusted-distribution-gate.ps1、install-check-*.Tests.ps1、stale-cleanup-behavior.Tests.ps1）、リポジトリ全体の `wave-composition-purity` 検索（case-ready.md の 1 件のみ）、REQ-061-048（`docs/requirements/REQ-061.md` 67 行）
- **スコープ注記**: Epic #4389（Phase 3b-1）の対象外。本 Case では修正していない
- **関連**: 同じ抽出元でもう 1 件（execution-structure.md 12 行の上限数値の参照先）を別の intake item として保存。REQ-061-047・REQ-061-048

### 2026-12-01-design-finalize-candidates-pr-4279-unrecorded.md

- **判定理由**: PR #4279 で確定した見出し走査・追記・証拠照合規則の正規 Design への反映要否を判断する必要があるため。

# PR #4279 (Issue #4256) 本文の Design 確定候補が既存 intake に記録されていない (Epic 横断受入の E-1 調査で発見。Wave-2〜7 の他の PR は記録済み)

- **課題**: Epic 横断受入 (E-1) の Design 確定候補の一覧化調査で、PR #4279 (Issue #4256、Wave-2) 本文の Design 確定候補が既存 intake に記録されていないことが判明した (E-1 レポート §3「PR #4279 と #4296 の分は既存 intake なし」。PR #4296 分は別 intake 2026-12-01-design-finalize-candidates-pr-4296.md で記録)。PR #4279 の候補: (1) 共有 lib 配置構造 (agentdev-artifact-validation/scripts/lib/markdown-heading.ts を単一の原本とし、req-define / design-file-manager 側は再公開 shim)。(2) 見出し走査規則 (フェンス判定は字下げなしの行頭バッククォート 3 つのみ、HTML コメント中のフェンスは後続見出しを隠さない〔採用 A2〕、見出し検出と節終端は同一走査)。(3) 追記規則 (改行なし最終行への追記は改行を補って本文連結を回避〔採用 A4〕、対象外原文は行末を含む生文字列から結合し CRLF を byte 単位保全)。(4) 証拠照合規則 (SHA-256 は旧文/新文/原文、照合対象は対象・操作・位置・期待件数・検査結果〔採用 B1〕、checks_summary の欠落・改変・入れ子欠落・不正件数・all_ok: false は reusable: false、時刻は必須だが値は比較対象外)。なお Wave-1 の 7 Issue は PR 本文なしで Design 確定候補の記録なし (特定には commit 単位の差分調査が必要)
- **期待する処分**: PR #4279 の候補 4 件の採否判断は req-define / phase-artifacts-update の正規経路で行う。Wave-1 分の記録なしの扱い (commit 単位の差分調査を実施するか) は監督判断
- **出典**: epic-acceptance/e1-design-candidates-pr-sections.md (PR 4279 節・抽出全文)、epic-acceptance/e2-design-candidates-all.json、epic-acceptance/ac-01-06-report.md §3、Epic #4244 横断受入コメント 7300737601
- **実証根拠**: E-1 の 15 PR 本文の Design確定候補節の抽出全文と E-2 の 17 PR 分の抽出 JSON (計 52 items、4283・4286 は 0 件) と既存 intake の突合。計測 baseline: 2026-12-01、抽出時の main HEAD cbdb3da0a (マージ前)
- **関連**: intake: 2026-12-01-design-finalize-candidates-pr-4296.md・2026-12-01-design-finalize-candidates-pr-4295-4294.md 等 (.agentdev/backlog/intake/inbox/、Wave-4〜7 の同種 intake)

### 2026-12-01-design-finalize-candidates-pr-4292-4293.md

- **判定理由**: PR #4292・#4293 の Design 確定候補の正規 Design への採否と反映を判断する必要があるため。

# PR #4292・#4293 本文の Design 確定候補 2 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: (a) Issue #4259 (PR #4292): `draft-meta.split-forecast` の新構造 (signals を検出シグナルの意味的根拠、assessment を意味評価の要約、proposal をユーザー提示の要否と内容とする schema。閾値・点数・合計点・推奨アクションのフィールドは廃止) の req-define の詳細ゲート Design (docs/designs/commands/req-define.md) の該当節への反映候補。独立検証の帰属所見: 方針レベルは同 Design 71 行が既に規定済み、フィールドレベル schema は実装面の reference (req-define-detailed-gates.md) が保持中。(b) Issue #4264 (PR #4293): Design「ADF Traceability モデル」87 行 (4) の「import 解析で検証対象が解決できる場合を含む」の適用範囲の明確化候補: repository-local tests (derivations.yaml の tests-dirs) 配下の試験が import 関係で検証対象を解決できる行は、手動の verification 宣言が導出と重複して置けないため、検証対応必須行であっても policy.yaml の任意登録への明示登録 + 導出元試験の記録を許容する (REQ-012-061 の充足根拠除外と整合。本 PR の 36 行の処置の根拠)。後者は REQ-021-031 (現行規約下の新規行の欠落は optional 化しない) との緊張の解消でもあり、横断受入 (AC-10) の照合事項
- **期待する処分**: 2 件の採否判断は req-define と phase-artifacts-update の正規経路で行う
- **出典**: PR #4292/#4293 本文 Design確定候補節、Issue #4259/#4264 完了記録コメントの Design 棚卸し (対象行を covers する Design はすべて accepted、draft 0 件)
- **実証根拠**: 2 件とも実装と試験で立証済みの機構の持ち帰り (bun test 正規 3 分割 fail 0、対象 5 試験 233 pass)。計測 baseline: 2026-12-01、base main 6bbf9081c、最終 main 5b1f4cc77
- **関連**: intake: 2026-11-30-design-finalize-candidates-pr-4290.md・2026-11-30-design-finalize-candidates-pr-4291.md 等 (.agentdev/backlog/intake/inbox/、Wave-4 の同種 intake)、intake: 2026-12-01-ru-0317-0327-acceptance-uncovered-rows.md (AC-10)

### 2026-12-01-design-finalize-candidates-pr-4295-4294.md

- **判定理由**: PR #4295・#4294 の Design 確定候補（特に learning/intake の意味評価・単一観測扱い）を正規 Design へ反映するか判断する必要があるため。

# PR #4295・#4294 本文の Design 確定候補 4 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: (a) Issue #4266 (PR #4295) 候補 1: learning-pipeline Design「提供する判断、操作」節への単独エントリの問題クラス化 (観測数を評価の成立条件・優先度入力にしない) の追記候補。配布物 inbox-and-evaluation-schema.md 53 行に明文があり、Design 27 行「単一の重要観測も評価対象とする」と同一趣旨だが、Design 本文に明文はない。(b) 同候補 2: intake-pipeline Design への「Review 観点は点数化しない意味評価であり、単一の観測 item も評価対象とする」の規定行の追記候補。現状は Design 側に規定行がなく、配布物 intake-promotion.md 25 行にのみ明文がある。(c) 同候補 3: adversarial-review の caller 挿入境界の参照文言規約 (共通契約の参照は「共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節」形式に統一) の候補。帰属の選択肢: (ア) adversarial-review Design「caller 挿入境界の節見出し表記規約」節への追記 (表記のみを正規所有する前例と同型)、(イ) document-type-responsibilities Design への用語政策としての登録、(ウ) 規約化せず現状の統一文言のみで運用 (drift は docs-check・構造試験での検知に任せる)。(d) Issue #4262 (PR #4294): `unquoteGitPath` の復号仕様 (8 進エスケープはバイト列へ戻して UTF-8 で復号、引用判定は行頭が二重引用符で始まる場合のみ、引用なし行は透過、復号不能バイトは U+FFFD で fail-closed) の Design「relied-diff」節 (docs/designs/skills/agentdev-traceability.md 99-108 行。relied-diff 節の実在箇所はこちらで、phase-driven-collaboration-model.md には relied-diff 節は実在しない) への出力契約レベルの 1 行追加の候補 (「パスは git 出力の引用を解除した実パスで返す。符号化の詳細は実装に委ねる」)。現状は scripts README と relied_diff.ts JSDoc 136 行が「Design は符号化を規定しない」ことを保持
- **期待する処分**: 4 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (候補 3 の帰属と候補 (d) の追加粒度は利用者判断を要する)
- **出典**: PR #4295/#4294 本文 Design確定候補節、Issue #4266 完了記録コメント 7294979582・Issue #4262 完了記録コメント 7295539124 の Design 棚卸し (draft 0 件・昇格 0 件)、design-promotion/00-design-promotion-report.md 4 節 (候補ごとの帰属・適用範囲・矛盾・完了条件への不要の評価)・5 節 (要判断事項)
- **実証根拠**: D1 の評価: 4 件とも既存 Design・REQ 行との矛盾なし、いずれも Issue の完了条件の成立に不要。候補 1・2 は design scope 内の明確な節を持つ、候補 3・(d) は適用範囲の判断が要る。計測 baseline: 2026-12-01、base main c3dc8c8dd、最終 main 68fcbed11
- **関連**: intake: 2026-12-01-design-finalize-candidates-pr-4292-4293.md・2026-11-30-design-finalize-candidates-pr-4290.md・2026-11-30-design-finalize-candidates-pr-4291.md 等 (.agentdev/backlog/intake/inbox/、Wave-4〜5 の同種 intake)、intake: 2026-12-01-issue-4262-owner-design-ref-traceability.md (候補 (d) と関連する Design 参照先の整理)

### 2026-12-01-design-finalize-candidates-pr-4296.md

- **判定理由**: ローカル Issue スキーマの現行記述との整合や REQ-099-008 との文言矛盾など Design 更新判断を要する候補を含むため。

# PR #4296 本文の Design 確定候補 7 件 (採否は正規経路へ引き継ぎ。neededForCompletion すべて「いいえ」)

- **課題**: PR #4296 本文の Design確定候補節の 7 件。(1) Design「ローカルIssue共通スキーマ」L166・L169 (重要): 無区切り作業ログの c01 束ね・旧形式エントリの冪等移行は AGENTS.md 最上位制約に従う本実装では達成されず、通常処理での移行を migrate へ集約する旨への Design 更新候補 (L170「旧形式移行を含む原子的書込み」の部分矛盾、L173 と case-schema/rules/headings.yaml の現行記述との整合を含む)。(2) REQ-099-008 との文言上の矛盾 (重要) の読み替えまたは文言明確化の確認対象。(3) install-state.json 旧 agentHosts 記録の移行先形式 (version-deltas.md 追加済み。selectedAgents の OpenCode/Senpi 選択は移行時にユーザー確認を伴う)。(4) 過去有限作業 REQ の区分の実測一覧 (REQ-112/113/115「Design の宣言整理後に削除可能」、REQ-116/125「現行有効な要求を含む」、REQ-117/123/124「削除不可」、各参照元列挙つき)。(5) prh 辞書 (default-prh.yml) への「正本→原本」置換規則の登録可否と訳語表への登録 (現行リポジトリに「正本」を検出語とする機構は存在しない。prh 用語置換の適用境界に従う判断が必要)。(6) Decision Lifecycle Design の部分置換記録様式 (本文冒頭散文のみの DEC-006 型と frontmatter 型の DEC-021/022/049/069 型が併存。形式統一は Design 変更を伴うため別判断)。(7) install-sync-common.ps1 の選択記録読み取りの現行 selectedAgents のみ対象への単純化の確定 (legacy ステータスの廃止。旧記録環境の選択確定は「配置検出 + 案内」と「install.ps1 前置検知」の 2 経路に分離)。補足: Wave-1 の 7 Issue は PR 本文なしのため Design 確定候補の記録なし (E-1/E-2 の集計では Wave-2〜7 で 26 件)。M1-r2 昇格済みの migrate Design 2 本は候補対象外
- **期待する処分**: 採否判断は req-define / phase-artifacts-update / Decision の受理の正規経路で行う (case-close STEP-3 で neededForCompletion すべて「いいえ」を確認済み。完了条件の成立に Design の更新を要するものは 0 件)
- **出典**: PR #4296 本文 Design確定候補節 (恒久記録)、Issue #4269 完了記録コメント 7300679850 (Design の棚卸しと昇格評価の証跡)、Epic #4244 横断受入コメント 7300737601
- **実証根拠**: D1 の棚卸し評価: 7 件とも neededForCompletion = いいえ、昇格済み 2 本 (docs/designs/skills/agentdev-workflow-migrate.md・docs/designs/commands/migrate.md、commit b632a546c) との矛盾なし。計測 baseline: 2026-12-01、main HEAD 6fae6173c
- **関連**: intake: 2026-12-01-design-finalize-candidates-pr-4295-4294.md・2026-12-01-design-finalize-candidates-pr-4292-4293.md・2026-11-30-design-finalize-candidates-pr-4290.md 等 (.agentdev/backlog/intake/inbox/、Wave-4〜6 の同種 intake)、2026-11-30-draft-designs-await-promotion-eval.md (migrate 2 本は本 PR で昇格済みのため当該 intake の draft 一覧からは外れる)、intake: 2026-12-01-design-finalize-candidates-pr-4279-unrecorded.md (Wave-2 の記録漏れ分)
