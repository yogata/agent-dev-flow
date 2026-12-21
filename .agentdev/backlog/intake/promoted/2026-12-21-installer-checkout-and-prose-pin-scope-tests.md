# インストーラー既存 Pester 試験・checkout 版 15 通り選択試験・文言 pin テスト適用範囲の是正

## 統合概要

- **統合件数**: 3件（HITL 対話確定による採用・統合）
- **要約**: scripts/self/release/ 配下の既存 Pester 試験 3 種の失敗是正、checkout 版 install.ps1 の 4-agent 選択 15 通り・空選択拒否のコミット済み試験追加、および docs/designs・docs/requirements・.agentdev/project/README.md に対する文言 pin テストの REQ-125-015 適用範囲整理を行う。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-24-preexisting-installer-test-failures.md` | medium | 単独: インストーラー既存試験失敗 | `scripts/self/release/stale-cleanup-behavior.Tests.ps1, installer-host-projection.Tests.ps1` |
| `2026-11-27-checkout-edition-15-selections-lack-committed-test.md` | medium | 単独: checkout版15通り選択試験不在 | `scripts/install.ps1, scripts/self/release/` |
| `2026-12-21-case-close-4483-prose-pin-tests-outside-extraction-scope.md` | medium | テスト既存失敗・flaky対策 | `PR #4486 (da0645172), REQ-125-015` |

## 各 item の詳細（元ファイル原文）

### 2026-11-24-preexisting-installer-test-failures.md

- **判定理由**: scripts/self/release/ 配下の 3 種の既存 Pester 試験ファイルが依然存在し、base 由来の失敗原因調査と是正が未処理であるため。

# インストーラー試験の 19 件の不合格は基準から存在する (PR #4216 由来ではない)

- **課題**: pre-push と `repo-agentdev-integrity` の試験の対象外にあるインストーラー試験 4 種のうち、3 種で合計 19 件が基準 `022ce20f7` から不合格である。`bun test ./scripts/` が 3 件、`scripts/self/release/stale-cleanup-behavior.Tests.ps1` が 10 件、`scripts/self/release/installer-host-projection.Tests.ps1` が 6 件である。残る 1 種 `scripts/self/release/install-check-mechanical-prerequisites.Tests.ps1` の不合格は 0 件である。PR #4216 の最終コミット `2f8da21cd` でも失敗する試験の名前は基準と完全に同一で、PR #4216 由来の増分はない
- **期待する処分**: 原因の調査と是正を別案件として扱う判断
- **出典**: PR #4216 のコメント 7122262754 (J・K 是正の記録の K 検証) と Issue #4214 の最終処理 (2026-11-24)
- **実証根拠**: 基準 `022ce20f7` は `bun test ./scripts/` 376 pass / 3 fail、`stale-cleanup-behavior.Tests.ps1` 10 fail、`installer-host-projection.Tests.ps1` 6 fail (監督の実測)。`68e94e108` は `bun test ./scripts/` 379 pass / 3 fail (382 tests)、`stale-cleanup-behavior.Tests.ps1` 122 pass / 10 fail、`installer-host-projection.Tests.ps1` 39 pass / 6 fail。失敗する試験の名前の基準との突き合わせ (`2f8da21cd`) は監督が実施した。`bun test ./scripts/` の 3 件は document-model 関連であり、既存の intake 項目 `2026-11-23-realization-actions-contract-preexisting-fails` が挙げる 3 件と同じ対象かは未確認である

### 2026-11-27-checkout-edition-15-selections-lack-committed-test.md

- **判定理由**: checkout 版 install.ps1 の 4-agent 選択 15 通り・空選択拒否を網羅するコミット済み試験の追加判断が未処理であるため。

# checkout 版（install.ps1）に選択 15 通りと空選択拒否を網羅するコミット済み試験がなく、最終受入が評価者自身の probe に依存している

- **課題**: 4 エージェント選択の空でない全 15 通りと空選択の拒否を、checkout 版（scripts/install.ps1）で検証するコミット済み試験がリポジトリにない。リリース ZIP 版には archive-installer-selection.test.ts（43 試験）があるが、checkout 版は case-close の評価者がその都度 selection-probe を実行して判定しており、第 2 回最終受入では初回委譲の probe が未保存だったため条件 1 の証拠不足 (f)・(l) となった
- **期待する処分**: checkout 版の 15 通り選択と空選択拒否を網羅するコミット済み試験を scripts/self/release/ に追加するか、評価者 probe を規定の証跡ラベルで必ず保存する運用を case-close の手順に明記するかを判断する
- **出典**: Wave 1（Issue #4229）の case-run・case-close 実行（PR #4231 本文の Findings、第 3 回最終受入）
- **実証根拠**: (1) PR #4231 本文の完了条件 1 の記載と intake 項目 (f)。(2) 第 2 回最終受入の判定記録 findings-r3.md の (l)。(3) 第 3 回は case-close-4227-selection-probe-matrix-head-r5（31/31 合格）で判定し、コミット済み試験は ZIP 版のみであること

### 2026-12-21-case-close-4483-prose-pin-tests-outside-extraction-scope.md

- **判定理由**: docs/designs・docs/requirements・.agentdev/project/README.md に対する文言 pin テストの REQ-125-015 適用範囲判断が必要。

# 配布対象外 Markdown（docs/designs・docs/requirements・.agentdev/project/README.md）への文言 pin テストが同じ構造のまま適用範囲外に残る

- **課題**: Issue #4483 の是正は抽出条件「配布対象 Markdown を読み込むテストのうち、読み込んだ本文の見出し名・文・句への文字列一致による assertion」を対象とした。同じ構造（Design 本体と references/*.md を連結した本文へのフレーズ一致、見出しや契約文言の存在 pin）が docs/designs/ と docs/requirements/ を読むテスト群と、`.agentdev/project/README.md` の様式トークンを固定するテストに残る。これらは配布対象ではないため REQ-125-015・REQ-125-031 の適用外だが、Design 文書も継続して編集される管理対象であり、文言 pin は節の削除・統合・改名を妨げる同じ問題を持つ
- **期待する処分**: REQ-125-015（文言固定の禁止）の適用範囲を Design 文書と domain state 文書へ広げるか、対象外として明示するかの方針判断。広げる場合は Issue #4483 と同じ棚卸し（機械的に検証できる部分の振る舞いテストへの置換、意味の部分のシナリオレビューへの移行、処分の記録）を変更単位として起票する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4483 の case-close、PR #4486 本文の Findings / Capture候補）
- **実証根拠**: PR #4486 の merge 直前 HEAD `19d8f13f4` での独立走査（証跡 `.agentdev/tmp/0352-case-close/v3-4483/scan-prose-pin.md`。行番号は走査時点）。docs/designs 系: `repo-agentdev-integrity/scripts/tests/traceability_workflow.test.ts` L380-390 の readWithReferences（Design 本体と references/*.md の連結）と L374-437 のフレーズ一致、`stage_gate_verification_classification.test.ts` L340-346、`issue_title_policy_examples.test.ts` L67-121、`traceability_diff_and_policy.test.ts` L1171-1182、`agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts` L2606-2637、`scripts/self/release/realization-actions-contract.test.ts` L184-271。`.agentdev/project/README.md` 系: `repo-agentdev-integrity/scripts/tests/phase_domain_state.test.ts` L135-136（main `da0645172` で確認）。関連: REQ-125-015、REQ-125-031、REQ-133-004
