# 検証スコープポリシーと対応関係更新手順

検証スコープポリシー（policy.yaml）の利用手順、要件・Design・実装・検証変更時の対応関係更新手順、inline declaration 優先規則（重複解消の整備方向）を所有する。sidecar の作成・更新手順は sidecar-and-policy.md が所有する。

## 検証スコープポリシー（policy.yaml）の利用手順

`traceability/policy.yaml` は project-level の正規情報源であり、design・implementation・verification の各軸（artifact role）の対応の要否区分のみを宣言する。対応関係を保持しない。sidecar ではないため、component との関連も持たない。

```yaml
verification:
  default: required
  optional:
    - REQ-{NNNN}-{MMM}
design:
  default: required
  optional:
    - REQ-{NNNN}-{MMM}
implementation:
  default: required
  optional:
    - REQ-{NNNN}-{MMM}
```

利用規約:

- トップレベルキーは verification・design・implementation の3軸のみとする。各軸は default と optional を持ち、軸配下の未知のキーは schema 違反（`policy-invalid`）とする。design・implementation 軸は省略可能であり、省略時は区分登録なし（対応必須）の現行動作として扱う
- 各軸とも required が既定であり、optional へ明示登録された現行要件行のみ対応欠落の missing 計上から除外される。未登録の要件行は全軸で対応必須として扱う（未指定 = required）
- 対応を任意とするには、policy への明示登録のみが手段である。区分機構の用途は design 軸と implementation 軸の旧要件行（区分の根拠となる棚卸し時点で既に存在した行）の区分明示であり、この 2 軸では新規行を本機構へ登録しない。verification 軸の新規行の任意登録（要件追加時の判断）は区分機構の用途ではなく、この説明が禁止する対象でもない
- 旧行の区分登録は policy.yaml への明示登録で行う。区分登録・解除は当該要件行の変更と同一の Definition 変更として扱い、単独の無関連変更として適用しない。区分登録は根拠記録（区分の棚卸し根拠）とともに policy.yaml のコメント等へ保持する
- 区分機構は lifecycle gate completeness の判定対象 scope を除外しない（scope の限定方法は既存の `--req` による）
- policy.yaml が存在しない場合、全現行要件行を全軸とも対応必須として扱う（安全側既定。実行時エラーで停止しない）
- policy.yaml が読取不能または schema 不適合の場合、check は各軸の要否判定が不能となり当該検査を不合格にする（完全性判定不能を合格として扱わない、fail-closed）
- optional 登録の目安は、当該要件行が恒続的に対応可能な対象を持つか（対応手段との対応付けが意味を持つか）とする。性質に応じて project が policy で宣言するものであり、判定状態を導出する分類モデルは存在しない
- policy の optional 列挙に存在しない要件行 ID を含めない（`unknown-req-refs` の検出対象。検出された ID は任意集合から除外され対応必須のまま扱う）

## 要件・Design・実装・検証変更時の対応関係更新手順

### 要件行の追加（新 REQ、既存 REQ への行追加）

1. Design 確定工程で Design 対応を成立させる（Design 対応0件のまま実装着手しない）。対応は Design 文書の sidecar（または producer-only artifact の inline declaration）へ要件行を追加する
2. 実装着手後、実際に要件を実現する永続成果物へ実装対応を、永続的な検証手段へ検証対応を sidecar へ作成・更新する
3. 検証対応を持たない要件行は、policy が required と判定する限り `missing-verification` に計上される。恒続的な検証対象を持たない行のみ policy の `optional` へ明示登録する

### Design 文書の変更（rename、移動、役割の変更）

1. sidecar 内の該当 artifact パスを新しいリポジトリ相対パスへ更新する（旧パスの残置は `invalid-artifact-paths` または対応の欠落を誘発する）
2. 1つの Design 文書が複数の要件行を担当してよい。他要件行への対応関係は維持する

### 実装・検証成果物の追加・移動・削除

1. 追加時: 該当 component の sidecar へ artifact パスと要件行 ID を追加する。役割は実際の性質（implementation / verification）で判断し、1つの成果物が複数役割を持てる
2. 移動時（rename）: sidecar の該当パスを更新する
3. 削除時: 該当 artifact の対応関係を sidecar から削除する。要件行自体が残る場合、実装対応・検証対応の欠落が `missing-implementation` / `missing-verification` に計上されるため、後継の成果物へ対応付け替える

### 要件行の廃止・要件の退避

REQ 行の廃止・移管時の参照確認の網羅範囲の正は、req-define workflow の「REQ 行廃止・移管時の参照残存確認」gate である。網羅範囲の要約: 文書ルート配下、repository top-level `traceability/` 配下の sidecar、extensions yaml の ADF-COVERS 宣言を含む網羅範囲とする。履歴記録領域は参照残存の検出対象から除外する（歴史記録は是正対象外）。

### sidecar と inline declaration の関係の管理

- 同一の論理関係（同一 artifact パス × role × 要件行 ID）を sidecar と inline declaration の双方へ記述してよい。整合しない重複は `duplicate-inconsistencies` として検出される
- inline declaration から sidecar へ移行する場合、旧側の宣言を撤去してから新側を確定するなど、移行途中で論理関係が矛盾しないよう整理する
- consumer distribution closure（配布対象の製品ソース）では inline declaration を使用しない。配布対象成果物の対応関係は sidecar で保持する

### inline 宣言と sidecar の集合一致の適用前確認

対応関係を更新する適用（artifact_actions の update 系操作を含む）の前に、inline ADF-COVERS 宣言と sidecar のロール付き関係宣言（artifact パス × role × 要件行 ID）の集合一致を、等集合要求の下で両方向の差分で確認する。

1. **集合の列挙**: 対象 component の inline ADF-COVERS 宣言から抽出した論理関係の集合と、sidecar の該当 role 配下の論理関係の集合を列挙する
2. **両方向の差分取得**: inline のみに存在する関係と sidecar のみに存在する関係を、両方向の差分として列挙する。一方向の比較だけを集合一致の根拠にしない
3. **差分 0 件の確認後に適用する**: いずれかの方向で差分（片側逸脱）を検出した場合は適用を中断して報告し、inline または sidecar のいずれか一方への追加・撤去で集合を一致させてから適用する（双方への重複記述で解消する方向は取らない。優先方向は本スキル SKILL.md の inline declaration 優先規則に従う）

本手順は適用前の予防的手順である。同一論理関係の不整合な重複を事後検知する check（`duplicate-inconsistencies`）の既存検出は維持され、本手順と両面運用で両立する（検出は既存機構、本手順は適用前の予防追加）。片側逸脱（一方の宣言のみに存在する論理関係）は重複（双方に存在する整合しない関係）とは区別され、`duplicate-inconsistencies` の検出対象外であるため、本手順がその適用前検出を担う。


## inline declaration 優先規則（重複解消の整備方向）

同一論理関係（同一 artifact パス × role × 要件行 ID）が inline declaration と sidecar の両方から生じた場合の整備方向の優先。

- **適用範囲は producer 側限定**: 優先規則は producer 側文書（docs 配下の正規成果物、producer 側スクリプト等、inline declaration の正規配置対象）にのみ適用する。consumer distribution closure では inline declaration を使用しないため、sidecar が唯一の情報源であり本規則は適用されない
- **優先保持**: producer 側成果物に対応する同一論理関係の二重宣言を解消する場合、inline declaration を優先保持し、sidecar 側の重複行を解消する。inline declaration は成果物本体と同一ファイルに共存するため、成果物の rename・移動・削除時に対応関係が追随し、sidecar の更新漏れを構造的に起こしにくいことが優先の根拠である
- **検出と整備の分離**: 検出自体は check の `duplicate-inconsistencies` が行う（sidecar と inline declaration の間、または同一情報源内で矛盾する状態を fail として検出）。本優先規則は検出結果の解消方向のみを定め、check の検出条件、判定、検出計上を変更しない。二重宣言が内容矛盾していなくても、`duplicate-inconsistencies` が検出する重複状態にある場合、本優先規則に従い単一情報源へ解消する
