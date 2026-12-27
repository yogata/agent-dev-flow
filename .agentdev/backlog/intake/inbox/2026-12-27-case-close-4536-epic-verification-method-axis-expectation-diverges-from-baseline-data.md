---
id: 2026-12-27-case-close-4536-epic-verification-method-axis-expectation-diverges-from-baseline-data
created_at: 2026-12-27T18:55:00+09:00
source: case-close capture (Epic #4536〔RU-0358〕の最終 case-close。完了条件 4 の QG-4 独立評価での記述と実測のずれの記録から)
status: unreviewed
---

# Epic 完了条件の検証方法が棚卸しで決まる属性 (policy optional の軸) を実測前に固定し、同一 Issue の基線内訳と正規契約から外れた

- **課題**: Epic #4536 の完了条件 4 の検証方法は「main の policy.yaml の design 軸・implementation 軸の optional へ旧要件行が区分明示されていることを読む」と軸を特定して記述されていた。一方で、同一 Issue 本文の目的節の基線内訳は optional 未登録候補 45 行をすべて missing-verification 側に数え、AG-004 と REQ-021-031 の正規契約は軸を特定しない「policy 側の optional 区分」としていた。棚卸し (Issue #4541 / PR #4545) の実測では、旧要件行 41 行が verification.optional のみに登録され、design・implementation 軸の追加は 0 行だった (missing-implementation 43 行はすべて達成義務行、missing-design は 0)。QG-4 最終評価では、合格条件 2 件 (policy.yaml の変更が #4541 の作業 PR に含まれること、達成義務行と現行規約下の新規行が optional 化されていないこと) と反例条件 2 件 (Definition への policy 登録の混入、達成義務行の optional 化) がいずれも軸に依存せず、3 軸すべてを読むことで観測範囲は検証方法の文言を上回るため、緩和に当たらないと判定した。検証方法の文言は AG-003 (区分機構の用途は design・implementation 軸) の枠組みから軸を輸入し、実測で決まる属性を先に固定していた。
- **期待する処分**: case-ready の検証方法の記述規律に「棚卸し・実測の結果で決まる属性 (軸・件数・配置など) は検証方法で固定せず、合格条件は正規契約から導出した命題で書く」旨を検討する。または QG-2 の観点に「目的節の基線内訳と完了条件の検証方法の前提の突合」を加える。選択は intake pipeline の判断に委ねる。
- **出典**: Epic #4536 の完了条件 4、PR #4545 本文の棚卸し表、traceability/policy.yaml の差分 (squash commit 83e579fe4)、docs/requirements/REQ-021.md の REQ-021-031、Epic #4536 の合意項目 AG-003。
- **実証根拠**: 最終 main (1abe45a13) で 2026-12-27 18:40 JST に実行。`git show 83e579fe4 -- traceability/policy.yaml` は verification セクション内の単一 hunk (`@@ -1486,6 +1486,64 @@ verification:`)、追加エントリ 41 (一意 41)、削除 0。policy.yaml の軸開始行は verification 14 行目 / design 1547 行目 / implementation 2809 行目、optional 登録数は 1008 / 629 / 83。機械突合 (`.agentdev/tmp/4536/close-parent-policy-check.mjs`、出力 `close-parent-policy-check.json`): 追加 41 行はすべて verification.optional に存在し RU-0371〜0376 の達成義務行 62 行 (implementation 43 + verification 27 - 重複 8) との重複 0。達成義務行は欠落軸の optional に不在 (implementation 欠落 43 行は implementation.optional に 0 行、verification 欠落 27 行は verification.optional に 0 行、現行規約下の 6 行も verification.optional に 0 行)。REQ-021-033・REQ-021-034・REQ-012-058 の policy.yaml 内出現 0。設計PR #4537 (5dbbdfc89) の変更ファイル 6 件はすべて docs/ 配下で policy.yaml を含まない。
