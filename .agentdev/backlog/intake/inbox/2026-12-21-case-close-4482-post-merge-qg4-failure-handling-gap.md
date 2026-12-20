---
id: 2026-12-21-case-close-4482-post-merge-qg4-failure-handling-gap
created_at: 2026-12-21T04:07:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、Issue #4482 の停止記録コメント 7892588639)
status: unreviewed
---

# case-close の契約に、マージ後に QG-4 不合格が判明した場合の扱いがない

- **課題**: case-close の工程契約は「QG-4 不合格・検査不能時はマージせず停止し、ユーザー判断を求める」ことを前提とする。squash merge の後に STEP-5 以降で不合格が判明した場合の扱い（取り込み commit の revert の要否、修正 PR で進めるか、実行構成表の子状態、記録様式、停止理由分類）を定めていない。Root Case #4480 Wave-1 #4482 では、マージと完了条件 6 件の確定の後に新規ルールの識別子の採番規則違反が判明した。case-close は完了条件 1 を未達へ戻して停止記録を残し、実行結果状態 failed で監督の判断を待つ形で対応した
- **期待する処分**: マージ後不合格の扱いを case-close の契約へ明記するか、明記不要と判断するか。新規の状態や工程を増やさず、既存の停止記録・差し戻し・実行構成表の仕組みで表現できるかを含めて判断する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、Issue #4482 の停止記録コメント 7892588639）
- **実証根拠**: PR #4487 は 2026-12-21 03:23:23 JST に squash merge 済み（取り込み commit `9063de55a0cafdd37a27cfc611e51e839f0bb7bc`）。`.agents/skills/agentdev-workflow-case-close/SKILL.md`「不可逆な安全境界」は「QG-4 不合格・検査不能時はマージせず停止し、ユーザー判断を求める」とのみ定める。case-close の SKILL.md と references/、`.agents/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md` を `revert`、`マージ後`、`merge 後`、`取り込み後`、`マージ済み` で検索すると、マージ後の環境での検証実施（targeted docs guard の `--files`、merge 後の main HEAD 上での重複行実検査、マージ後のみ確認可能な項目の本文反映、マージ済み PR の再マージ禁止）の記載のみで、マージ後の不合格の扱いの記載はない
- **経過（2026-12-21 の case-close 再開時に追記）**: 是正の方法は利用者から委任を受けた監督が代理で回答し、取り込み commit を revert せず main への修正 PR で改番する方法で確定した。以降の case-close は修正 PR を QG-4 で再判定して進めている。マージ後に QG-4 不合格が判明した場合の扱いは、契約上まだ定められていない
