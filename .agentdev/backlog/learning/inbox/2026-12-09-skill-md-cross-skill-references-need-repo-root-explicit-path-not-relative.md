---
id: 2026-12-09-skill-md-cross-skill-references-need-repo-root-explicit-path-not-relative
created_at: 2026-12-09T00:52:00+09:00
source: case-close capture (PR #4409 の Findings/learning。Epic #4389 Wave 3 #4400)
status: unreviewed
---

# SKILL.md から他スキルの references へ参照を書く場合は相対パス形式ではなく repo-root 相対の明示パスを用いる（IR-008 の解決基準）

- **問題事象**: case-auto の 4 ファイル統合（PR #4409、#4400）で SKILL.md のハンドオフ節に case-run 配下 references への参照を相対パス形式（`references/xxx.md`）で書いたところ、IR-008 が自スキル配下のパスとして存在確認を行い違反検出になった
- **発生局面**: 実装（スキル本文統合に伴う参照移設・IR-008 修正 commit 8e2a71061）
- **検知方法**: run-gate の integrity checker（reference-path-core.ts の解決基準）が IR-008 違反として検出（実行担当 DEL-4400-3 が検知し commit 8e2a71061 で修正、case-close が diff +18 B の要因として確認）
- **根本原因**: 相対パス形式（`references/xxx.md`）は自スキル配下の参照と解釈されるため、他スキル配下への参照をその形式で書くと自スキル配下の存在確認に失敗する
- **自律対応内容**: 参照を repo-root 相対の明示パス（`src/common/skills/<skill>/references/xxx.md`）へ書き換えた（IR-008 エラーメッセージの remediation と整合）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: スキル本文から他スキル配下への参照（ハンドオフ節・公開知識節の参照先表等）を書くすべての局面に適用できる。統合 Wave（#4401・#4402・#4403）でも参照移設が発生し得る
- **再発条件**: SKILL.md 統合や参照移設で他スキル配下の references へ参照を書くとき、自スキル配下の相対パス形式を流用した場合
- **予防策候補**: 他スキル配下への参照は常に repo-root 相対の明示パスで書く規則を IR-008 の remediation・スキル執筆ガイド（agentdev-authoring）に明記する
- **想定反映先**: agentdev-workflow-case-run scripts（reference-path-core.ts）の remediation 文言、agentdev-authoring（スキル執筆基準）
- **関連**: PR #4409、Issue #4400、commit 8e2a71061、reference-path-core.ts
- **タグ**: `#IR-008` `#参照パス` `#統合`
