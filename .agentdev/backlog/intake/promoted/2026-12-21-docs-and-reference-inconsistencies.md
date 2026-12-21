# Design・REQ・スキル・ガイド間の文言・参照・リンク・目次不整合の是正

## 統合概要

- **統合件数**: 12件（自律確定による採用・統合）
- **要約**: learning-promote.md の 11カテゴリ表記、不在 ID（REQ-036-012-151）、delegation-contracts.md フラグメント不一致7箇所、req-draft-output.md L69 陳腐化自己参照、REQ-003-010 不整合、reference-resolution.md 未特定 Decision、learning-capture 旧表記、INDEX 漏れ・桁数誤記等を一括是正する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-12-01-learning-pipeline-design-disposition-count-mismatch.md` | medium | Design と配布物の整合・確定候補 | `docs/designs/commands/learning-promote.md, docs/designs/commands/learning-promote/references/learning-pipeline.md` |
| `2026-12-05-case-close-agentdev-readme-producer-wording-learning-capture.md` | low | learning-capture表記の整理 | `.agentdev/README.md:13` |
| `2026-12-05-case-close-guides-learning-capture-wording.md` | low | learning-capture表記の整理 | `docs/guides/command-selection.md:18, docs/guides/glossary.md:17` |
| `2026-12-06-case-close-designs-index-omission-context-budget-execution.md` | low | Design文書の肥大化とインデックス整備 | `docs/designs/INDEX.md, docs/designs/workflows/context-budget-execution.md` |
| `2026-12-13-epic-4440-intake-pipeline-see-also-stale-command-entry.md` | low | Definition文書の旧参照・旧パス残存 | `docs/designs/commands/intake-promote/references/intake-pipeline.md:111` |
| `2026-12-14-issue-4450-req-036-012-151-not-in-corpus.md` | medium | 文言・参照不整合是正 | `docs/designs/commands/inspect-docs/references/doc-diagnostics.md:77, docs/designs/responsibilities/references/draft-artifacts.md:61` |
| `2026-12-14-issue-4452-delegation-contracts-fragment-mismatch-7-links.md` | low | 文言・参照不整合是正 | `docs/designs/commands/backlog-auto.md:29, case-auto.md:181, case-close.md:61,65, case-run.md:59, req-define.md:141` |
| `2026-12-14-issue-4452-req-draft-output-l69-stale-self-reference.md` | low | 文言・参照不整合是正 | `docs/designs/responsibilities/references/req-draft-output.md:69` |
| `2026-12-18-pr-4472-req-003-010-stale-reference-outside-family.md` | low | 文言・参照不整合是正 | `docs/designs/commands/case-auto/references/observability-and-commit-scope.md:20, docs/requirements/REQ-003.md:29` |
| `2026-12-18-reference-resolution-j12-unidentified-decision-mention.md` | low | 文言・参照不整合是正 | `src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md:4` |
| `2026-12-20-case-close-4477-project-extensions-pattern-reference-duplicate.md` | low | 文言・参照不整合是正 | `src/common/skills/agentdev-project-extensions/SKILL.md:145-146` |
| `2026-12-20-case-close-4477-req-index-id-pattern-digit-mismatch.md` | low | 文言・参照不整合是正 | `docs/requirements/INDEX.md:5` |

## 各 item の詳細（元ファイル原文抜粋）

### 2026-12-01-learning-pipeline-design-disposition-count-mismatch.md

- **判定理由**: docs/designs/commands/learning-promote.md に「11カテゴリ + duplicate」が残存し配布物および references の「7カテゴリ + duplicate」と不一致であるため。

# learning-pipeline Design の処分区分表記 (「11処分区分 + duplicate」「11カテゴリ」) と配布物 (「7カテゴリ + duplicate」) の件数不一致

- **課題**: learning-pipeline Design (docs/designs/skills/agentdev-learning-pipeline.md、accepted) の 30 行「処分区分 (11処分区分 + duplicate)」、31 行「11廃棄判定カテゴリ」、120 行 (Step 7)「廃棄判定、11カテゴリ + duplicate」の表記に対し、配布物側 (learning-pipeline SKILL.md 81・92 行、disposition-and-artifact-schema.md 3 行、promote-judgment-logic.md 38 行、workflow-learning-promote SKILL.md 92 行) は「7カテゴリ + duplicate」で統一されている。Design と配布物の区分件数表記が不一致。PR #4295 の対象 (採点廃止・契約集約) とは別問題のため本 PR では変更せず、現行の 7 カテゴリ表記を維持した
- **期待する処分**: 別 Case での Design と配布物の件数整合 (どちらの区分件数が正かの判断と、正でない側の現行化)
- **出典**: PR #4295 本文 Findings/intake、Issue #4266 完了記録コメント 7294979582 所見 (3)、design-promotion/00-design-promotion-report.md 3.2 節 (Design 3 箇所と配布物 5 箇所の実読記録)・5.3 節 (要判断事項)
- **実証根拠**: Design 3 箇所と配布物 5 箇所の実読 (D1 レポートの行番号つき記録)。計測 baseline: 2026-12-01、main f8f7104e4 (両 worktree HEAD でも同一)
- **関連**: intake: 2026-12-01-learning-capture-example-md-8axis-stale.md (.agentdev/backlog/intake/inbox/、同一 PR 由来の別の陳腐化)、learning-pipeline 関係の既知 intake finding

### 2026-12-05-case-close-agentdev-readme-producer-wording-learning-capture.md

- **判定理由**: .agentdev/README.md:13に吸収済みスキル単位と紛らわしい「learning-capture（skill）」表記が残存しているため整理対象として採用する。

# .agentdev/README.md 13 行目の Producer 記載「learning-capture（skill）」の表記明確化

- **課題**: .agentdev/README.md 13 行目の Producer 記載「learning-capture（skill）」は、内部 workflow 名に単位語が付いた表記で統合後の実行単位として読みにくい
- **期待する処分**: 表記の明確化
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-9)。case-run 親の記録にも同一項目の記載あり (「上記 intake 候補と同一。intake 候補として記載」と明記)。Root Case #4377
- **実証根拠**: .agentdev/README.md 13 行目の記載 (PR 本文による指摘)

### 2026-12-05-case-close-guides-learning-capture-wording.md

- **判定理由**: docs/guides/command-selection.mdとglossary.mdに吸収済みスキル単位をスキルとして案内する旧表記が残存しているため採用する。

# docs/guides の「learning-capture（スキル）」表記の整理 (吸収済みスキル単位と内部経路名の区別)

- **課題**: docs/guides/command-selection.md 18 行目・glossary.md 17 行目の「learning-capture（スキル）」表記は、スキル単位としては workflow-learning-promote へ吸収済みであり、内部経路名 learning capture との区別が曖昧
- **期待する処分**: guides 2 ファイルの表記整理
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-11)。Root Case #4377
- **実証根拠**: docs/guides/command-selection.md 18 行目・glossary.md 17 行目の記載 (PR 本文による指摘)

### 2026-12-06-case-close-designs-index-omission-context-budget-execution.md

- **判定理由**: context-budget-execution.mdがdocs/designs/INDEX.mdに掲載されていない状態が継続しているため採用する。

# docs/designs/INDEX.md の横断 Design 一覧に context-budget-execution.md が掲載されていない

- **課題**: `docs/designs/workflows/context-budget-execution.md` (status: accepted) が存在するが、`docs/designs/INDEX.md` の「横断 Design 一覧（`designs/workflows/`）」に掲載されていない。`workflows/` 配下の最上位の 12 ファイルのうち 11 ファイルは掲載されている。本 Case の変更範囲外として修正対象外・報告のみとされた
- **期待する処分**: 横断 Design 一覧への掲載の follow-up
- **出典**: Root Case #4377 の case-close での観測 (Issue #4377 の対応記録コメント 7439974436 の残課題)。PR #4379 本文の「Findings/ Capture候補」に含まれていないため Capture では回収されず、case-close の補正で追加した
- **実証根拠**: main `e6ae90969` で確認した。`docs/designs` 配下の `.md` に `context-budget-execution` を含む行はない。`docs/designs/INDEX.md` の横断 Design 一覧は最上位の 11 ファイルと `references/execution-unit-construction.md` の 12 行で、最上位のファイルでは `context-budget-execution.md` だけを掲載していない

### 2026-12-13-epic-4440-intake-pipeline-see-also-stale-command-entry.md

- **判定理由**: intake-pipeline.md:111のSee Alsoに廃止済みcommands/intake-from-github.mdの案内が残存しているため採用する。

# intake-pipeline Design の See Also に廃止した `commands/intake-from-github.md` の項目が残る

- **課題**: `docs/designs/commands/intake-promote/references/intake-pipeline.md` の See Also (L111) に、廃止した `commands/intake-from-github.md` を案内する項目が説明だけ残っている。Issue #4443 のリンク修復では、後継が自分自身だったため相対リンクを外して説明だけを残す修正の方針 (AG-002) を適用した。廃止した command を案内したままの説明は将来的な整理候補
- **期待する処分**: 当該項目を現行の所有先 (同ファイル内の抽出知識、または intake-promote の command 定義) を案内する説明へ整理するか、項目ごと削除する
- **出典**: PR #4446 本文「Findings/ Capture候補」(Issue #4443 の case-run)、Issue #4443 の完了記録コメント 7659767533 から Issue #4440 の最終受入への申し送り、Issue #4440 の case-close の Capture
- **実証根拠**: HEAD `83fbefd4b` で当該ファイル L111 の記述 `- commands/intake-from-github.md` を確認した。当該ファイルの相対リンクは解決済み (Epic #4440 の最終受入で docs/designs 配下は 469 リンク・未解決 0 件)
- **関連**: Issue #4443、Issue #4440、REQ-127-001

### 2026-12-14-issue-4450-req-036-012-151-not-in-corpus.md

- **判定理由**: 現行 corpus に不在の REQ-036-012-151 への参照が他の設計文書 2 箇所に残存しているため確認・是正が必要。

# REQ-036-012-151 が現行 corpus に不在（draft-artifacts.md は REQ-036-004 へ現行化済み）

- **課題**: REQ-036-012-151 は現行 corpus に不在であることが、responsibilities 領域の本文整理（Issue #4450・OU-004）の参照現行化作業で判明した。docs/designs/responsibilities/references/draft-artifacts.md の該当参照は REQ-036-004 へ現行化済み（PR #4453 で修正済み）
- **期待する処分**: REQ-036-012-151 の所在確認（削除済み行か、番号の誤記か、別の現行行か）と、他文書から同一参照が残っていないかの確認

### 2026-12-14-issue-4452-delegation-contracts-fragment-mismatch-7-links.md

- **判定理由**: delegation-contracts.md#親セッション向け委譲結果サマリ 等へのフラグメント不一致リンクが現行設計文書に残存している。

# delegation-contracts.md 等へのフラグメント不一致リンク 7 件

フラグメント不一致のリンクが 7 件残存している。

- `../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ` への 6 リンク: backlog-auto.md L29、case-auto.md L179、case-close.md L61・L65、case-run.md L59、req-define.md L141
- traceability-usage.md L53 の同一ファイル内リンク: 見出し実体は case-run.md L133 と qg3-and-docs-guard.md L36 にある

変更起因でない既存の不一致であり、完了条件 5 の (6)（変更で削除・改名した見出しの参照解決）の対象外のため、Issue 4452 では修正していない。intake triage でフラグメントの現行化を検討する。

### 2026-12-14-issue-4452-req-draft-output-l69-stale-self-reference.md

- **判定理由**: req-draft-output.md L69 に文書分離後の陳腐化した自己参照表現「本節（artifact-contracts.md ...）」が残存している。

# req-draft-output.md L69 の分離後の陳腐な自己参照

`docs/designs/responsibilities/references/req-draft-output.md` L69 の「本節（`artifact-contracts.md`「req_draft 出力構造」節）」は、当該節の分離後には自己参照として陳腐な表現になっている。

変更起因でない既存の問題。当該ファイルは保護指定領域（document-model.md と req-draft-output.md）のため、Issue 4452（Epic #4447・Phase 5b）では編集せず保持した。intake triage で表現の現行化を検討する。

### 2026-12-18-pr-4472-req-003-010-stale-reference-outside-family.md

- **判定理由**: observability-and-commit-scope.md:20 の REQ-003-010 参照が REQ-003.md の実内容（外部助言ブロッカー）と食い違ったまま残存している。

# observability-and-commit-scope.md:20 の REQ-003-010 が合意家族外に残存する stale-reference の処分候補

- **課題**: docs/designs/commands/case-auto/references/observability-and-commit-scope.md:20 の REQ-003-010 は合意家族（REQ-003-001〜009）外のため、全体最終走査の分類で stale-reference に分類された。Issue #4470 の指示どおり現状維持とされた
- **期待する処分**: 家族への追加（REQ-003-010 を合意対象へ加える）または参照の解消の要否判断。家族への追加は別途合意が必要
- **出典**: PR #4472 の `## Findings / Capture候補`（Epic #4467 Wave 2 Issue #4470 の case-close、2026-12-18）
- **実証根拠**: PR #4472 の全体最終走査分類表（条件 7）。誤参照ではなく家族外の残存であり、Epic #4467 の合意列挙に含まれないため本 Epic では修正対象外

### 2026-12-18-reference-resolution-j12-unidentified-decision-mention.md

- **判定理由**: agentdev-workflow-lifecycle/references/reference-resolution.md:4 に Decision 番号を特定しない曖昧な言及が残存している。

# reference-resolution.md の「source / projection 責務境界を定める Decision」は Decision を特定しない言及として残っている

- **課題**: `agentdev-workflow-lifecycle` references `reference-resolution.md` 4 行目の「source / projection 責務境界を定める Decision」は Decision を特定しない言及である。不存在参照・パス依存・分割パスのいずれにも該当しないため REQ-130（Root Case #4464）の修復対象外と判断した（親判断 J12。merge commit f9d9c59206af14852b36d6d1d3e242390ceccb73 時点で現文言を確認済み）
- **期待する処分**: 実在する DEC があれば番号特定の記述への改め、実在しなければ言及の削除、または新規 Decision として定義するかの判断
- **出典**: Root Case #4464 の case-close（PR #4466 本文の Findings 節。case-run の親判断 J12 から引き継ぎ、2026-12-18）
- **実証根拠**: `src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md` 4 行目に Decision を特定しない言及が残存。PR #4466 の 72 ファイル差分に同行の変更は含まれない

### 2026-12-20-case-close-4477-project-extensions-pattern-reference-duplicate.md

- **判定理由**: agentdev-project-extensions の SKILL.md と references に同一 Design pattern への引用が重複して残存している。

# agentdev-project-extensions の SKILL.md と references に同じ Design pattern への参照が連続して残る引用の重複

- **課題**: U12-V6-1 の適用後、`agentdev-project-extensions/SKILL.md:145-146` と `references/command-integration-contracts.md:8-10` に同じ Design pattern（artifact-responsibilities Design の適用パターン1）への参照が連続して残る。内容に矛盾はなく、引用の重複のみ。
- **期待する処分**: 同一 Design pattern への参照の重複の整理を検討する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。agentdev-project-extensions/SKILL.md:145-146 と references/command-integration-contracts.md:8-10 に同じ Design pattern（artifact-responsibilities Design の適用パターン1）への参照が連続して残存。内容に矛盾はなく引用の重複のみ

### 2026-12-20-case-close-4477-req-index-id-pattern-digit-mismatch.md

- **判定理由**: docs/requirements/INDEX.md で ID パターン（REQ-{NNN}）と例示（REQ-{NNNN}）の桁数表記が不一致のまま残存している。

# docs/requirements/INDEX.md の ID パターン（REQ-{NNN}・3 桁）と例示（REQ-{NNNN}・4 桁）の不一致

- **課題**: `docs/requirements/INDEX.md` の ID パターンは `REQ-{NNN}`（3 桁）で、同 file の例示 `REQ-{NNNN}`（4 桁）と一致しない。
- **期待する処分**: docs/requirements/INDEX.md の ID パターンと例示の不一致を整理する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。docs/requirements/INDEX.md の ID パターン `REQ-{NNN}`（3 桁）と同 file の例示 `REQ-{NNNN}`（4 桁）の不一致の観察
