# STEP-5: adversarial-review 由来の停止伝播（adversarial-stop-propagation）

> 本 reference は references/stop-and-decision-resolution.md「STEP-5」の詳細実装である。

## STEP-5: adversarial-review 由来の停止伝播

### Purpose

下位 command から受領した adversarial-review 由来の user-decision-required + decision_context をまず bounded parent decision resolution（STEP-6）へ入力し、上位合意矛盾・新規ユーザー判断事項の2分類に帰着した場合に限り、当該 execution_unit の自走を停止してユーザー判断を待機する。

### Input Resolution

1. SSoT 再構成: decision_context（下位 command が構造化したもの）
2. identifier 保持: Issue番号、execution_unit ID
3. 最小 scalar: なし
4. runtime artifact: なし（raw finding は解決対象としない）

### Preconditions

- STEP-3（各工程の実行）で下位 command から adversarial-review 由来の user-decision-required + decision_context を受領

### Procedure

case-auto は受領した decision_context をまず STEP-6（bounded parent decision resolution）へ入力し、STEP-6 で上位合意矛盾・新規ユーザー判断事項の2分類に帰着した場合に限り、当該 execution_unit の自走を停止してユーザー判断を待機する。
停止伝播契約の詳細は case-auto command Design（project extension 経由参照）「停止伝播契約」節を正とする。

- **受領**: case-run 起源は result `blocked` + user-decision-required 分類、工程委譲起源は既存 status + `parent_decision_required`（lifecycle-state-machine Design「adversarial-review 由来の停止信号」節、delegation-contracts Designadversarial-review-delegation.md「review 経路での parent_decision_required / decision_context 適用」節）。user-decision-required は case-run result enum の第5状態ではなく、既存結果に付随する報告分類であり、停止理由分類（10分類）一覧の値ではない
- **bounded parent decision resolution 先行**: 受領した decision_context を STEP-6 へ先に入力する。正規契約から導出可能なもの・委譲された裁量の範囲内のものは回答して当該下位の再開点（resume point）から再開し、自走停止に進まない
- **自走停止**: STEP-6 で上位合意矛盾・新規ユーザー判断事項に分類された場合のみ、当該 execution_unit のみ停止。他 ready 対象は継続（部分停止、STEP-3 Wave 反復制御）
- **ユーザー提示**: decision_context をユーザーへ提示し判断を待機
- **resume point**: case-run 起源は当該 Issue の case-run 再開ポイント（準備フェーズ、実装フェーズ、提出フェーズのいずれか）、工程委譲起源は当該工程の委譲起点
- **再開**: ユーザー判断解決後、resume point から再開。adversarial-review 再発動要否は共通配布 Skill `agentdev-adversarial-review` の再 review 条項・停止条件条項に従い case-auto は独自判断しない

case-auto は停止伝播受領において review 直接起動、finding 解釈、採否、再評価を行わない。
これらは下位 command の責務であり、case-auto は伝播と再開のみを担う。
user-decision-required は STEP-4 の HITL 境界停止条件の分類（10分類）とは独立する、下位 command の adversarial-review 由来停止信号の報告分類であり、分類一覧の値ではない（両者を混同しない。位置づけの正は case-auto command Design「user-decision-required の位置づけ」節）。
停止報告（STEP-8）には user-decision-required を停止伝播に付随する報告として含める。

### Result

- decision_context の STEP-6 入力と回答・resume（上位合意矛盾・新規ユーザー判断事項に帰着しない場合）
- 上位合意矛盾・新規ユーザー判断事項に帰着した場合の当該 execution_unit 自走停止
- decision_context のユーザー提示
- resume point 記録

### Evidence

- user-decision-required の受領形式（case-run 起源 / 工程委譲起源）、decision_context、resume point 記録

### Completion Verification

- 受領した decision_context を STEP-6 へ先に入力し、上位合意矛盾・新規ユーザー判断事項に帰着しない判断を自走停止せず回答・resume していること。帰着した場合のみ当該 execution_unit のみ停止し、他 ready 対象が継続（部分停止）していること。ユーザー提示と resume point が記録されていること

### Resume-Idempotency

- ユーザー判断解決後、resume point（durable state: Issue/PR 状態、委譲起点）から再開する。再 review 要否は case-auto が独自判断しない
