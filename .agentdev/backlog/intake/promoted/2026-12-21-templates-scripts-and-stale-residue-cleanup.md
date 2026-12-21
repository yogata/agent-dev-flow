# テンプレート見出し綴り・スクリプトコメント・未使用定数・README 試験一覧・.gitignore 残渣の整理

## 統合概要

- **統合件数**: 5件（自律確定による採用・統合）
- **要約**: pr_desc.md の見出し綴り不一致、CANON_REL 未使用定数、install.ps1 陳腐化コメント、.gitignore の廃止済み github-route.json 規則、case-run/scripts/README.md の試験一覧欠落を整理する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-28-pr-template-findings-heading-spelling-mismatch.md` | medium | PRテンプレートCapture節整備 | `src/common/skills/agentdev-workflow-templates/templates/pr_desc.md:96, src/common/skills/agentdev-workflow-case-run/SKILL.md:164` |
| `2026-11-30-canon-rel-unused-constant.md` | low | 単独: 未使用定数CANON_REL除去 | `scripts/self/release/distribution-exclusion-consistency.test.ts:34` |
| `2026-11-30-install-ps1-stale-package-release-archive-comment.md` | low | 単独: install.ps1陳腐化コメント | `scripts/install.ps1:235` |
| `2026-12-02-gitignore-github-route-residue.md` | low | 旧配置参照・残渣整理 | `.gitignore` |
| `2026-12-05-case-close-case-run-scripts-readme-test-map-completeness.md` | low | 単独: case-run scripts/README.mdの試験一覧欠落 | `src/common/skills/agentdev-workflow-case-run/scripts/README.md` |

## 各 item の詳細（元ファイル原文抜粋）

### 2026-11-28-pr-template-findings-heading-spelling-mismatch.md

- **判定理由**: pr_desc.md の「## Findings/ Capture候補」と case-run/SKILL.md の「## Findings / Capture候補」の綴り不一致が依然残存しているため。

# PR テンプレートの `Findings/ Capture候補` の見出しの綴りが、読む側の規約と揃っていない

- **課題**: 配布物の PR テンプレート (`templates/pr_desc.md`) の見出しは `## Findings/ Capture候補` で、スラッシュの前に空白が無い。capture-boundaries や case-close など、読む側の規約と Design は `## Findings / Capture候補` と書く。`harness-delegation.md` は両方の綴りを含む。見出しを文字列で探す処理があるため、書き手はどちらに合わせればよいか分からない。
- **期待する処分**: 綴りを 1 つに揃える。ローカルの runner (`src/common/tools/agentdev-gh/local/runner-local.ts`、`case-schema/rules/headings.yaml`) が使う綴りに合わせることを候補とする。
- **出典**: yogata/reENC の実装PR #95 の本文 (Issue #93) の 155 行目と 162 行目。reENC の受付の箱にある同じ内容の項目 `2026-11-28-pr-template-findings-heading-spelling-mismatch`。
- **実証根拠**: (1) 本リポジトリ (a55ce8fa0) で `git grep -F "Findings/ Capture候補"` を実行した。`.agentdev/backlog/` を除くと 7 ファイル 10 行ある (`templates/pr_desc.md` 3 行、`harness-delegation.md` 1 行、`agentdev-workflow-templates/SKILL.md` 1 行、`verification-diff-section.md` 1 行、`docs/guides/troubleshooting.md` 1 行、試験 2 行)。(2) `git grep -F "Findings / Capture候補"` は 43 ファイル 80 行ある (`harness-delegation.md` 7 行、`capture-boundaries.md` 2 行、`runner-local.ts` 2 行、`headings.yaml` 3 行を含む)。(3) reENC の実行する側は、読む側の綴りに合わせて PR 本文を書いた (PR #95 本文 155 行目)。

### 2026-11-30-canon-rel-unused-constant.md

- **判定理由**: distribution-exclusion-consistency.test.ts 34 行目に未使用定数 CANON_REL が依然残存しているため。

# race-worker 除去後の distribution-exclusion-consistency.test.ts の CANON_REL 未使用定数 (DEL-4252-6 の品質レビュー所見)

- **課題**: `distribution-exclusion-consistency.test.ts` の CANON_REL 定数が base から未使用のまま残存している (DEL-4252-6 の品質レビュー所見)。base・main・branch・HEAD のすべてで宣言 1 回のみで、本 PR の変更起因ではない軽微な既存所見。
- **期待する処分**: 未使用定数の除去の判断 (軽微な既存所見の掃除)
- **出典**: PR #4282 本文 Findings/learning (品質レビュー所見として記録。split rule により具体的修正対象のため intake へ分離)
- **実証根拠**: V4・V8 の観測 (base 7e8d6a394・main・branch bcbc718bb・HEAD 8f2824b0e のすべてで CANON_REL は宣言 1 回のみ、使用なし)。race-worker 自体は DEL-4252-5 で除去済み

### 2026-11-30-install-ps1-stale-package-release-archive-comment.md

- **判定理由**: scripts/install.ps1 235 行目のコメントに廃止済み package-release-archive.ps1 への言及が依然残存しているため。

# scripts/install.ps1 の 234〜235 行のコメントが廃止済み package-release-archive.ps1 を現行経路として言及している

- **課題**: `scripts/install.ps1` の 234〜235 行のコメントが、#4252 の統合後に廃止済みとなった `scripts/self/release/package-release-archive.ps1` を現行経路として言及している。#4251 所有の文言で、実体依存なし (実装の canon 参照リストは既に scripts/install.ps1 のみで動作に影響なし、試験は pass)。文言修正には install.ps1 (#4251 所有) の変更を要する。
- **期待する処分**: 文言修正 (#4251 所有領域の陳腐化コメントの掃除) を別途判断
- **出典**: PR #4282 本文 (検証差分 DEL-4252-6 の専用 ZIP 依存語 grep 8 語・残存 14 件のうち「陳腐化コメント 1」)、V8 (.agentdev/tmp/case-close-4252/rebase-verify/REBASE-VERIFY-REPORT.md B 節)、Issue #4252 検証証拠コメント所見 (1)
- **実証根拠**: worktree HEAD 8f2824b0e / main 878b3453e で install.ps1:234-235 の文言「配布除外の原本は1箇所に定義され、consumer 配布経路（本入口、package-release-archive.ps1）が…」と現行状態の不整合を確認。package-release-archive.ps1 本体は #4252 の統合で main から廃止済み

### 2026-12-02-gitignore-github-route-residue.md

- **判定理由**: 経路選択機構の廃止後も .gitignore:16 に不活性な .agentdev/config/github-route.json 規則が残存しているため。

# 経路選択機構の廃止後に .gitignore の github-route.json 規則と host root の旧設定ファイルが残存している

- **課題**: `.gitignore:16` に `.agentdev/config/github-route.json` の ignore 規則が残存している (実行経路ではないため不活性)。host root の `.agentdev/config/github-route.json` (gh 経路の検証で作成) も残存しており、main 上にこのファイルを読むコードはもうない。導入先に旧設定ファイルが残る場合の案内・削除を migrate が担うかも未検討
- **期待する処分**: 不活性になった ignore 規則の削除と、導入先の旧設定ファイルの扱い (migrate での案内・削除) の検討を正規経路で行う
- **出典**: Issue #4302 / PR #4332 (経路選択機構の廃止)
- **実証根拠**: PR #4332 の merge 後 HEAD で `.gitignore:16` に規則が残ることの観測、host root にファイルが残ることの観測 (main 上に読取りコードなしの確認済み) (2026-12-02)
- **関連**: Issue #4302、PR #4332、DEC-079

### 2026-12-05-case-close-case-run-scripts-readme-test-map-completeness.md

- **判定理由**: case-run/scripts/README.mdの構成図に実在するprocess-conformance.test.tsやsplit-routing-pins.test.tsの記載が欠落したままのため採用する。

# case-run scripts/README.md の構成図が tests/ 配下の試験を 3 本欠落している完全性確認

- **課題**: case-run scripts/README.md の構成図は tests/ 配下のうち 2 試験のみ記載し、process-conformance.test.ts、split-routing-pins.test.ts (既存)、移設した startup-cadence-pins.test.ts を欠落している。廃止スキル言及がないため張替え対象外だったが、構成図の完全性の観点で確認が必要
- **期待する処分**: 構成図と tests/ 実配置の突合と構成図の補完判断
- **出典**: PR #4379 本文「Findings/ Capture候補 / intake」(DEL-4377-2)。Root Case #4377
- **実証根拠**: 構成図記載 2 試験と欠落 3 試験 (process-conformance.test.ts、split-routing-pins.test.ts、startup-cadence-pins.test.ts) の差分 (PR 本文記載)
