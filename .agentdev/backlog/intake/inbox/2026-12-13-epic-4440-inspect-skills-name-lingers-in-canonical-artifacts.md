---
id: 2026-12-13-epic-4440-inspect-skills-name-lingers-in-canonical-artifacts
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入。Issue #4443 の case-close からの申し送り。Issue #4440)
status: unreviewed
---

# 廃止した公開コマンド名 `inspect-skills` の呼称が正規成果物と配布物に残る (実体は inspect-docs の診断単位)

- **課題**: 廃止した公開コマンド名 `inspect-skills` が、現行の正規成果物 (Design 文書) と配布物 (skill 定義) に、診断単位の名前、検出事項ファイル名の規約、コマンド名として残る。対応する Design 文書 (`commands/inspect-skills.md`、`references/agentdev-inspect-skills.md`) は廃止・改名済みで、実体は inspect-docs の診断単位 (skill-structure-diagnostics Design) である。呼称と正規成果物の対応の整備は Issue #4443 と Epic #4440 の対象外だった (TS-005 の検索語は Design 文書への参照の形に限り、診断単位としての言及は含めない)
- **期待する処分**: 残存箇所を棚卸しし、診断単位としての言及と検出事項ファイル名の規約を現行の呼称 (skill 構造診断) へ揃えるか、現行の呼称として維持することを確定する。廃止コマンドとしての説明は現行の所有先 (inspect-docs workflow) へ揃える
- **出典**: PR #4446 本文「Findings/ Capture候補」(Issue #4443 の case-run)、Issue #4443 の完了記録コメント 7659767533 から Issue #4440 の最終受入への申し送り、Issue #4440 の case-close の Capture
- **実証根拠**: HEAD `83fbefd4b` で `inspect-skills` を全文検索し、docs/designs 配下で 23 行・12 ファイル (例: integrity/integrity-contracts.md L188・L192、integrity/docs-spec-rebuild-integrity.md L25・L31・L36・L53、responsibilities/references/draft-artifacts.md L58-L61、workflows/workflow-skill-model.md L58、commands/req-define.md L48)、src/common 配下で 13 行・10 ファイル (例: agentdev-workflow-inspect-docs/SKILL.md L173・L179・L217、agentdev-quality-gates/SKILL.md L33、agentdev-workflow-lifecycle/SKILL.md L71、agentdev-workflow-req-define/SKILL.md L23) を確認した
- **関連**: Issue #4443、Issue #4440、learning inbox の `2026-12-12-inspect-docs-caller-procedure-vocabulary-alignment-candidate.md` (呼び出し側の語彙整合の候補)
