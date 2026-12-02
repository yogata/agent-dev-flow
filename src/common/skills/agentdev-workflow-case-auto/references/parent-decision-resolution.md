# STEP-6: bounded parent decision resolution（parent-decision-resolution）

> 本 reference は references/stop-and-decision-resolution.md「STEP-6」の詳細実装である。

## STEP-6: bounded parent decision resolution

### Purpose

下位 command から受領した decision_context を限定的に自律解決し、default-on + skip policy と自走性を両立する。

### Input Resolution

1. SSoT 再構成: 現行正規成果物（REQ、Decision、Design、Issue その他合意済み情報）
2. identifier 保持: Issue番号、execution_unit ID
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- 下位 command から decision_context を受領

### Procedure

case-auto は下位 command から受領した decision_context を限定的に自律解決する。
default-on + skip policy と case-auto の自走性を両立し、ユーザー停止を本質的な場面へ集約する。
解決範囲、作業仮定の明示要件、停止理由分類の詳細は case-auto command Design（project extension 経由参照）「bounded parent decision resolution」節、delegation-contracts Designadversarial-review-delegation.md「case-auto による decision_context の限定的親判断解決」節、lifecycle-state-machine Designが正である。

| 分類 | 条件 | アクション |
|---|---|---|
| 自律解決 | decision_context が現行正規成果物（REQ、Decision、Design、Issue その他合意済み情報）から導出できる（確定権限: 正規契約からの導出。ADF判断アーキテクチャの確定権限3分類） | ユーザー停止せず回答して下位 command を resume |
| 作業仮定で継続 | 外部仕様・互換性・データ保持・セキュリティ・対象範囲・受け入れ条件を変更しない可逆的内部詳細（確定権限: 委譲された裁量。ADF判断アーキテクチャの確定権限3分類と委譲された裁量の範囲規定） | 既存契約で許容された範囲に限り作業仮定と根拠を明示して自走継続 |
| 上位合意矛盾 | decision_context が現行正規成果物間の矛盾に起因し、既存正規契約から導出できない場合に限る。解決可能な不一致は権威優先で解消して自走停止にせず、未解決規範矛盾に該当する場合のみ本分類で報告する | 当該矛盾そのものが finding の対象であり一方を勝手に採用せず停止（STEP-4 停止理由分類「上位合意矛盾」） |
| 新規ユーザー判断事項 | decision_context が新しいユーザー価値判断、対象範囲変更、外部契約変更を必要とし、正規契約から導出できず委譲された裁量の範囲外である場合、すなわち人間に留保された判断の新規確定を要する場合 | 既存停止経路でユーザーへ返す（STEP-4 停止理由分類「新規ユーザー判断事項」） |

- **resume**: 回答、根拠、作業仮定を下位 command へ返し、既存 resume point から処理を継続する。新規永続結果型は導入しない。adversarial-review 再実行要否は adversarial-review 側の再 review 契約に従い case-auto は独自判断しない
- **中央集約 review engine とはならない**: case-auto は raw finding を解釈、採否、候補反映しない。下位 command が構造化した decision_context のみを解決対象とし、raw finding を case-auto へそのまま渡さない

#### 判断変更時の受領確認（記録・受領・適用の区別）

自律解決・作業仮定で継続の分類は、既存判断を解決結果で置き換える判断変更である。判断変更を次の3区別で扱い、混同しない。

| 区別 | 内容 |
|---|---|
| 記録 | 判断変更の記録契機として撤回対象（置き換え前の判断）を必須項目に含む記録コメントを当該 Case Issue へ残す（記録コメントの様式は `agentdev-workflow-templates` に従う） |
| 受領 | 変更が及ぶ影響対象を特定し、継続・停止・再実行の処置を対象ごとに判断し、最新条件（回答・根拠・作業仮定）を作業担当へ引き渡す |
| 適用 | 作業担当による当該作業への適用方針の報告を確認し、確認結果を進行記録へ反映する |

- 影響しない対象を一律停止せず、通常の進行状況更新で対応する。進行状況の更新によって目的・対象範囲・完了条件を変更しない
- Definition 変更（再合意済み）の受領確認経路の本体は case-revise workflow が所有する。case-auto は例外経路解決で case-revise の結果を受領し、判断変更に該当する解決結果のみ本節の経路を適用する

### Result

- 自律解決時: 回答・根拠・作業仮定を下位 command へ返し resume
- 上位合意矛盾/新規ユーザー判断時: STEP-4 停止経路へ

### Evidence

- decision_context の分類（自律解決/作業仮定/上位合意矛盾/新規ユーザー判断）、回答と根拠（自律解決時）、作業仮定の明示（作業仮定継続時）
- 判断変更時: 撤回対象を含む記録コメント、影響対象ごとの処置判断、最新条件の引き渡し、適用方針報告の確認結果

### Completion Verification

- 分類が4分類のいずれかであり、作業仮定で継続時に仮定と根拠が明示されていること。raw finding を解決対象にしていないこと。判断変更時は撤回対象を含む記録が残り、影響しない対象が停止されていないこと

### Resume-Idempotency

- 回答・根拠・作業仮定を下位 command へ返し既存 resume point（durable state）から継続する。新規永続結果型は導入しないため再実行は冪等。判断変更時は記録コメントと影響対象の処置判断を永続状態として再開時に再読み取りする
