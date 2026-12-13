---
id: 2026-12-14-issue-4452-req-draft-output-l69-stale-self-reference
created_at: 2026-12-14T08:40:00+09:00
source: case-close capture (PR #4456 本文 Findings/Capture候補/intake。Issue 4452、Epic #4447 Wave 1)
status: unreviewed
---

# req-draft-output.md L69 の分離後の陳腐な自己参照

`docs/designs/responsibilities/references/req-draft-output.md` L69 の「本節（`artifact-contracts.md`「req_draft 出力構造」節）」は、当該節の分離後には自己参照として陳腐な表現になっている。

変更起因でない既存の問題。当該ファイルは保護指定領域（document-model.md と req-draft-output.md）のため、Issue 4452（Epic #4447・Phase 5b）では編集せず保持した。intake triage で表現の現行化を検討する。
