---
id: 2026-11-26-draft-artifact-action-same-target-overwrite
created_at: 2026-11-26T22:50:00+09:00
source: case-open (Root Case #4227 の自工程 deviation capture)
status: unreviewed
---

# draft の ACT-DESIGN-004 と ACT-DESIGN-005 が同一 H3 節を書き換え対象として重複している

- **課題**: Root Case #4227 の draft で ACT-DESIGN-004（target_area「対話ウィザード」、H2 全体を content として持つ）と ACT-DESIGN-005（target_area「導入先での Codex・Antigravity の選択」、同一 H3 節のみを content として持つ）が docs/designs/local/install-script-usability.md の同一 H3 節（「導入先での Codex・Antigravity の選択」）を書き換え対象として重複している。適用順の結果 005 の文言が最終状態となり、004 の H3 記述は置換される。draft 生成段階で同一対象の重複・衝突を検出する仕組みがない
- **期待する処分**: 上流（req-define の draft 生成）へ同一対象 action の重複検出・警告を加えるかを判断する。本 Case の適用結果（005 優先で確定）は case-open の実行記録として扱う
- **出典**: Root Case #4227 の case-open 実行（2026-11-26、draft の artifact_actions 構造確認と機械工程適用）
- **実証根拠**: draft 489〜559 行の ACT-DESIGN-004/005 宣言（同一 target、target_area の包含関係）と、004 の content が H3「導入先での Codex・Antigravity の選択」を含み 005 の content が同一 H3 を別文言で持つことの確認
- **追記 (2026-12-26、Root Case #4528〔RU-0357〕の case-open)**: 同一の構造 (親の節全体を content とする action と、その配下の節だけを content とする action の並存) が `docs/designs/integrity/rules/IR-068-skill-projection-manifest.md` で再発した。ACT-DESIGN-003 は H1 全体を content とし旧「IR-016（source-projection-integrity）との関係」節の本文 1 行を含み、ACT-DESIGN-004 がその 1 行を新しい本文へ置き換える。宣言順に逐次適用した最終状態は正しいが、case-open の受入検査「artifact_actions 適用後の verbatim 包含突合」を最終状態で評価すると、親 action の content に含まれる旧本文 1 行が欠落として検出され、受入検査の規定 (「不成立時は PR を作成せず停止する（fail-closed）」) の字義では不成立となる。このときは各 edit の適用直後の状態で包含を確認し (7 action とも成立)、最終状態の欠落行が後続 action の oldText と一致する (置き換え済みである) ことで説明できることを確認して成立とした。
- **追記の期待する処分**: 上記の上流への反映に加えて、case-open の受入検査の手順 (`agentdev-workflow-case-open` の `references/definition-pr-and-idempotency.md`「artifact_actions 適用後の verbatim 包含突合（受入検査）」節) に、入れ子の対象節を持つ action 並存時の評価単位 (各 edit の適用直後の状態で評価し、最終状態の欠落は後続 action による置き換えと説明できること) を明記するかを判断する。case-open の手順と機械工程の契約を横断する要望は RU-0359 が保持しているため、処分時に RU-0359 との重複を確認する。
