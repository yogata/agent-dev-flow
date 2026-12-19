# check 結果の解釈と coverage / impact / links / inventory / reuse の利用方法

本 reference は、check の12検出項目の finding の読み方と解消手順、および coverage / impact / links / inventory / reuse の利用方法と結果の読み方を提供する。
検査契約の原本は producer 側リポジトリの `agentdev-traceability` Design と traceability-model Design が所有する。本 reference は原本を参照して使うための解釈手順を記述し、規範の独立定義を行わない。

## check の実行と出力の読み方

check は `src/check.ts` を `--root <repo-root>` 付きで実行する。出力は次の構造を持つ JSON である。

- `checks`: 検査項目（`kind`）ごとに `status`（`pass` / `fail`）と `findings` を返す
- `summary`: pass / fail の件数
- `structuralOnly`: 常に `true`。check は構造検査（対応関係の存在と参照整合）のみを担い、check の pass は要求内容の充足（意味的品質）の証明ではない。check 合格を完了判定へ直結させない
- 終了コード: 検査 fail ありは 2、実行エラーは 1

読み方の原則:

- findings は項目ごとに欠落種別、対象要件行 ID、対象成果物パス、理由を伴う。対象が特定できない汎用エラーとしては報告しない
- `--req` で完全性検査（missing 系）の対象を限定できる。対象行は1つずつ列挙する（`..` 範囲構文は展開されない）
- 実行不能・読取不能・判定不能の状態を合格として扱わない（fail-closed）。対応完全性を完了条件とする工程では、check が「完全性を検査できなかった」状態と「対応関係が完全である」状態を区別して扱う

## 12検出項目の finding 解釈

| kind | 意味 | 主な原因と解消手順 |
|---|---|---|
| `malformed-declarations` | sidecar または inline declaration の形式・構文違反 | 宣言行・YAML を正規形式へ修正する。形式の原本は traceability-model Design と `agentdev-traceability` Design |
| `unknown-roles` | decision / design / implementation / verification 以外の role | role キーを4種のいずれかへ修正する |
| `unknown-req-refs` | 存在しない要件行 ID への参照（sidecar、inline declaration、policy.yaml の optional 列挙を含む） | 要件行 ID の誤記を修正する。参照先が廃止済み要件行の場合は後継要件行へ対応付け替える、または対応関係を削除する |
| `invalid-artifact-paths` | 存在しない、または取得不能な artifact path（sidecar 参照先のファイル不在・読取不能を含む） | sidecar のパスを成果物の現行リポジトリ相対パスへ更新する。成果物を削除した場合は対応関係ごと整理する |
| `missing-design` | Design 対応の欠落（policy が design 軸で任意と明示登録した現行要件行を除き計上） | 該当要件行を実現する現在の設計へ Design 対応を追加する。Design 確定工程（Definition 保存）で成立させる（Design 対応0件のまま実装着手しない）。旧要件行で恒続的に対応可能な対象を持たない行のみ、検証スコープポリシー（`traceability/policy.yaml`）の design 軸 `optional` へ明示登録する |
| `missing-implementation` | 実装対応の欠落（policy が implementation 軸で任意と明示登録した現行要件行を除き計上） | 該当要件行を実際に実現する永続成果物へ実装対応を sidecar（または producer-only artifact の inline declaration）へ追加する。旧要件行で恒続的に対応可能な対象を持たない行のみ、policy の implementation 軸 `optional` へ明示登録する |
| `missing-verification` | 検証対応の欠落（policy が verification 軸で任意と明示登録した現行要件行を除き計上。policy が required と判定する行のみ計上する現行性格と同一） | 恒続的な検証手段を用意し検証対応を追加する。恒続的に検証可能な対象を持たない行のみ、検証スコープポリシー（`traceability/policy.yaml`）の verification 軸 `optional` へ明示登録する |
| `policy-invalid` | 検証スコープポリシーの不正（未知のトップレベルキー、軸配下の未知のキー、default 値不正、optional 列挙の要件行 ID 形式違反、存在しない要件行の列挙、policy 読取不能を含む） | `traceability/policy.yaml` を正規 schema へ修正する。policy の不正は各軸の要否判定全体を不能にするため、他の missing 系判定の前に解消する |
| `duplicate-inconsistencies` | 同一 artifact パス × role × 要件行 ID の組み合わせが sidecar と inline declaration の間、または同一情報源内で矛盾する状態 | 保持したい保存方式へ統一する（sidecar と inline の重複の整理、または同一情報源内の矛盾の解消）。移行中の矛盾は移行完了時に解消する |
| `malformed-links` | 隣接工程間対応の宣言形式・構文違反（inline 宣言の形式不備・不明方向、sidecar links セクションの schema 不正） | 宣言行・sidecar links セクションを正規形式へ修正する。書式は本スキル SKILL.md「links 宣言」節と references/sidecar-and-policy.md。方向は upstream（下流→上流）のみ許容する |
| `dangling-links` | links の source / target 参照先の不存在 | 参照先パスを成果物の現行リポジトリ相対パスへ更新する。成果物を削除した場合は links 対応ごと整理する。参照先が採用されていない参照例の成果物である場合は links 対応を削除してよい |
| `derived-declaration-conflicts` | 導出対応宣言と手動宣言の重複・矛盾。導出された論理関係と同一の手動宣言の共存〔重複〕、導出対象範囲の論理関係で手動宣言と導出結果が部分重複しつつ要件行 ID 集合が一致しない状態〔矛盾〕、導出規約 `traceability/derivations.yaml` の解析不能・schema 不備を含む | 重複・矛盾は手動宣言と導出結果の要件行 ID 集合を突合して重複を解消し、単一情報源へ整理する。導出規約の解析不能・schema 不備は `traceability/derivations.yaml` を正規 schema へ修正する。交差なしの共存〔導出に含まれない要件行 ID のみの手動宣言〕は手動付与対象の正当な残存として検出しない |

補足:

- Decision 対応の欠落はどの検出項目にも計上されない（対応完全性規則の任意役割）。Decision の有無を理由に対応関係を追加・修正する必要はない
- missing 系3項目（`missing-design` / `missing-implementation` / `missing-verification`）は、検証スコープポリシーの3軸（design・implementation・verification）のうち当該軸で任意と明示登録された現行要件行の欠落を計上しない。各軸とも required が既定であり、policy への明示登録のみが任意区分の手段である（区分機構の用途、登録・解除の規律は references/policy-and-update-procedures.md「検証スコープポリシー（policy.yaml）の利用手順」節を参照）
- 検証スコープポリシーが存在しない場合、全現行要件行が3軸とも対応必須として計上対象になる（安全側既定）。これは検査の誤動作ではなく規定の挙動である。任意行として扱いたい要件行は policy へ明示登録する
- findings の解消は対応関係データの修正のみで行い、要件そのものや検査基準を改変しない


--req 限定実行時の 3段判定、completeness の 2 層解釈、inline 宣言の役割タグの解釈は references/check-finding-layers.md、coverage / impact / links / inventory / reuse の利用方法は references/capability-usage.md を参照する。
