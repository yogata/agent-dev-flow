---
draft_type: req_draft
topic_slug: installer-release-test-baseline-and-prose-pin-scope
status: draft
created_at: 2026-12-30T13:30:00Z
source_rus: [RU-0367]
---


# draft-data

```yaml
work_type: maintenance

scale: standard

summary: |
  RU-0367 の入力（learning 統合 3 項目）を要件展開し、既存 REQ が定める状態への追随として合意した。item 1（インストーラー試験の既存失敗）は、基準 022ce20f7 の 19 件の不合格のうち 18 件が解消済みで、残る 1 件は基準後に新規に発生した scripts/self/release/stale-cleanup-behavior.Tests.ps1 の TS-005（REQ-050-001..017 の番号連続）であり、REQ-050-017 が 6a18aae29（#4332）で削除されたことに起因する。期待値を 17 から 16 へ最小修正する（RA-001）。item 2（checkout 版 15 通り選択試験の不在）は 529837016（#4283）で scripts/self/release/scripts-behavior.test.ts に 15 通りと空選択拒否の試験として実装済みのため対象外。item 3（配布対象外 Markdown への文言 pin テストの適用範囲）は REQ-125 の適用範囲の対象外へ明記し、新たな規則や検査は設けない（ACT-REQ-001）。Definition 編集は REQ 1 ファイル 1 行、実現面は 1 ファイル 3 行。監督の決定（R7-1・R7-2）を CR-001〜002 に記録する。新規 REQ 行・Decision・Design 編集はない。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      scripts/self/release/stale-cleanup-behavior.Tests.ps1 の TS-005（Invoke-Ts005）における REQ-050 の番号連続の期待値を REQ-050-001..017 から REQ-050-001..016 へ最小修正する。修正箇所はコメント行（L607）、期待値の生成（L609 の 1..17）、assertion のラベル（L611）の 3 行とする。根拠: REQ-050-017 は 6a18aae29（#4332）で削除され、現存する REQ-050 の行は REQ-050-001..016 の 16 行で欠番・重複がない。main 48938f7b0 での再現結果: `bun test ./scripts/` 225 pass / 0 fail（12 files）、installer-host-projection.Tests.ps1 45 pass / 0 fail、stale-cleanup-behavior.Tests.ps1 132 pass / 1 fail（失敗は TS-005 の L607-612 のみ）。実行形は `pwsh -NoProfile -NonInteractive -File <path>`（Pester 3.4.0、pwsh 7.6.11）。item が挙げる基準 022ce20f7 の 19 件（bun test ./scripts/ 3 件、stale-cleanup 10 件、installer-host-projection 6 件）は解消済みであり、残る 1 件は基準後の新規失敗である。
  - id: AG-002
    content: |
      checkout 版の 15 通りの選択と空選択拒否の試験は 529837016（#4283）で scripts/self/release/scripts-behavior.test.ts（L823-862）に実装済みである。item が挙げる archive-installer-selection.test.ts は同コミットで削除されている。対象外（解消済み）。
  - id: AG-003
    content: |
      REQ-125 の適用範囲の対象外へ、配布対象外 Markdown（docs/designs・docs/requirements・domain state 文書）を読み込むテストの文言 pin を明記する。REQ-125-015（文言固定の禁止）と REQ-125-031 の適用は配布対象 Markdown を読み込むテストに限定し、配布対象外の 7 site の文言 pin テストは現状維持とする。適用範囲を広げず、新たな規則や検査は設けない。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-125.md
    target_area: 適用範囲
    source_items: ["AG-003"]
    content: |
      oldText: 対象外: OpenCode の opencode.jsonc・dcp.jsonc・loop-guard.ts と Hermes の config.yaml・token-hygiene、OmO 本体のプロンプト・フックと todowrite 単体ターンの直接改修、frontmatter description 短縮の再実施、QG-1〜QG-4・check_integrity・bun test ./src/・HITL の緩和または省略。
      newText: 対象外: OpenCode の opencode.jsonc・dcp.jsonc・loop-guard.ts と Hermes の config.yaml・token-hygiene、OmO 本体のプロンプト・フックと todowrite 単体ターンの直接改修、frontmatter description 短縮の再実施、QG-1〜QG-4・check_integrity・bun test ./src/・HITL の緩和または省略、配布対象外 Markdown（docs/designs・docs/requirements・domain state 文書）を読み込むテストの文言 pin（REQ-125-015・REQ-125-031 の適用は配布対象 Markdown を読み込むテストに限定する）。

conflict_resolutions:
  - id: CR-001
    conflict: |
      item 3 の配布対象外 Markdown（docs/designs・docs/requirements・.agentdev/project/README.md）への文言 pin テストを、REQ-125-015 の適用範囲へ広げて棚卸しするか、対象外として明示するか。
    resolution: |
      案A（監督回答 R7-1）: REQ-125 の適用範囲の対象外へ明記する。新たな規則や検査は設けない。7 site の文言 pin テストは現状維持とする。
  - id: CR-002
    conflict: |
      item 1 のインストーラー試験の残存失敗（stale-cleanup-behavior.Tests.ps1 の TS-005、REQ-050-001..017）をどう是正するか。item 2 の 15 通り選択試験の不在は解消済みか。
    resolution: |
      案A（監督回答 R7-2）: TS-005 の期待値を 17 から 16 へ最小修正する。再現結果（bun test ./scripts/ 225 / 0、installer-host-projection 45 / 0、stale-cleanup 132 / 1）をドラフトに根拠として記録する。item 2 は解消済み（529837016、#4283）とする。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0367
    target_design: docs/requirements/REQ-125.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single

result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      `pwsh -NoProfile -NonInteractive -File scripts/self/release/stale-cleanup-behavior.Tests.ps1` を実行し、pass / fail 件数を記録する。あわせて `bun test ./scripts/` と `pwsh -NoProfile -NonInteractive -File scripts/self/release/installer-host-projection.Tests.ps1` を実行する。docs/requirements/REQ-050.md の REQ 行 ID を grep で列挙する。git diff で当該ファイルの変更が 3 行（コメント・期待値・ラベル）のみであることを確認する。
    pass_criteria: |
      stale-cleanup-behavior.Tests.ps1 が 133 pass / 0 fail であること。bun test ./scripts/ が 225 pass / 0 fail、installer-host-projection.Tests.ps1 が 45 pass / 0 fail で基準を下回らないこと。REQ-050 の行が REQ-050-001..016 の 16 行で欠番・重複がないこと。変更が 3 行であること。反例: TS-005 の残存失敗、他の試験の新規失敗、期待値以外の編集を検出した場合は不合格。
  - id: TS-002
    target_item: AG-002
    verification: |
      scripts/self/release/scripts-behavior.test.ts の L823-862 に 15 通りの選択と空選択拒否の試験が存在することを本文読取で確認する。scripts/self/release/archive-installer-selection.test.ts が存在しないことを確認する。TS-001 の bun test ./scripts/ の結果で当該試験が pass していることを確認する。
    pass_criteria: |
      15 通りと空選択拒否の試験が存在し pass すること。旧試験ファイルが存在しないこと。反例: 試験の不在、または当該試験の失敗を検出した場合は不合格。
  - id: TS-003
    target_item: AG-003
    verification: |
      docs/requirements/REQ-125.md の適用範囲の対象外に配布対象外 Markdown を読み込むテストの文言 pin の明記があることを本文読取で確認する。REQ-125-015 と REQ-125-031 の行が git diff で無変更であることを確認する。git diff --name-only で、scripts/ と src/ に新規の checker・試験ファイルの追加がないこと（RA-001 の 1 ファイルを除く）を確認する。
    pass_criteria: |
      対象外の明記があること。REQ-125-015・REQ-125-031 が無変更であること。新規の検査コード・試験がないこと。反例: 明記の不在、要件行の変更、新規検査の追加を検出した場合は不合格。

realization_actions:
  - id: RA-001
    concern: stale-cleanup-behavior.Tests.ps1 の TS-005 の期待値の最小修正
    responsibility: |
      scripts/self/release/stale-cleanup-behavior.Tests.ps1 の Invoke-Ts005 における REQ-050 の番号連続の期待値を REQ-050-001..016 へ修正する。
    ownership_hints:
      - "L607（コメント: REQ-050-001〜017 の番号連続）"
      - "L609（$expected050 = @(1..17 | ForEach-Object { 'REQ-050-{0:D3}' -f $_ })）"
      - "L611（Assert-True 'TS-005 REQ-050-001..017 are consecutive without gaps or duplicates'）"
    intent: |
      3 行の期待値修正のみで TS-005 が pass すること。他の TS や試験ファイルを変更しない。RU-0366 の変更対象（agentdev-workflow-case-ready の scripts/tests/wave-minimality.test.ts など）と重ならない。
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0367
    source_item: 2026-11-24-preexisting-installer-test-failures.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-001 が対応する。基準 022ce20f7 の 19 件の不合格は解消済みで、残る 1 件（TS-005 の REQ-050 番号連続）は REQ-050-017 の削除に起因する新規失敗であるため、期待値を 16 へ最小修正する。
    evidence:
      path: scripts/self/release/stale-cleanup-behavior.Tests.ps1
      section: Invoke-Ts005
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0367
    source_item: 2026-11-27-checkout-edition-15-selections-lack-committed-test.md
    disposition: covered
    reason_code: already_satisfied
    reason: |
      15 通りの選択と空選択拒否の試験は 529837016（#4283）で scripts-behavior.test.ts に実装済み。対象外。
    evidence:
      path: scripts/self/release/scripts-behavior.test.ts
      section: checkout 版の選択
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0367
    source_item: 2026-12-21-case-close-4483-prose-pin-tests-outside-extraction-scope.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-003 が対応する。REQ-125 の適用範囲の対象外へ配布対象外 Markdown を読み込むテストの文言 pin を明記する。新たな規則や検査は設けない。
    evidence:
      path: docs/requirements/REQ-125.md
      section: 適用範囲
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: false
  decomposition: |
    Definition は REQ-125 の適用範囲 1 行（ACT-REQ-001、OU-001）、実現面は stale-cleanup-behavior.Tests.ps1 の 3 行（RA-001）。単一 Case（Standard flow）で構成する。TS-001〜TS-003 は同じ Case が担当する。RU-0366 とは変更対象が重ならない。
  wave_hints:
    - "Wave 1: 単一 Case。定義 PR と実現面の編集を同一 Case で扱い、子 Issue 間に必須依存はない。"
```

# summary

RU-0367（インストーラー試験の基準と配布対象外文言 pin の適用範囲）の req-define 下書きである。入力は learning 統合 3 項目。item 1 は stale-cleanup-behavior.Tests.ps1 の TS-005 の期待値を 17 から 16 へ最小修正する実現面 3 行（RA-001）、item 2 は解消済み（529837016、#4283）で対象外、item 3 は REQ-125 の適用範囲の対象外への明記 1 行（ACT-REQ-001）として構成した。監督の決定（R7-1・R7-2）を CR-001〜002 に反映した。work_type は maintenance、scale は standard。新規 REQ 行・Decision・Design 編集はない。
