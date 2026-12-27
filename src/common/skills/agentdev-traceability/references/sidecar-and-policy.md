# sidecar と検証スコープポリシーの作成・更新手順

本 reference は、対応関係 sidecar（`traceability/<component-slug>.yaml`）の作成・更新手順、component/sidecar の事前確認、同一 artifact × role を跨ぐ宣言の集約規則、links セクションの書式、inline 宣言行の記述形式を提供する。検証スコープポリシー（policy.yaml）の利用手順と変更時の対応関係更新手順は references/policy-and-update-procedures.md が提供する。
schema とモデルの原本は producer 側リポジトリの traceability-model Design が所有する。本 reference は原本への参照を前提とした利用手順を記述し、規範の独立定義を行わない。

## sidecar の作成手順

1. 対象 component / package の識別子を決め、kebab-case の component-slug とする（例: `traceability/<component-slug>.yaml`）
2. ファイルをリポジトリ top-level `traceability/` 配下へ作成する
3. トップレベルキー `component`（必須の文字列）と、role キー（decision / design / implementation / verification の4種のみ許容）を記述する
4. 各 role キー配下へ「artifact のリポジトリ相対パス → 要件行 ID（`REQ-{NNNN}-{MMM}` 形式）の列挙」を記述する

```yaml
component: <component-slug>
decision:
  docs/<path/to/decision>.md:
    - REQ-{NNNN}-{MMM}
design:
  docs/<domain>/<slug>.md:
    - REQ-{NNNN}-{MMM}
implementation:
  <repository-relative-path>:
    - REQ-{NNNN}-{MMM}
verification:
  <repository-relative-path>:
    - REQ-{NNNN}-{MMM}
```

記述上の規約（schema の詳細は traceability-model Design 原本を参照）:

- artifact パスは POSIX 区切り文字のリポジトリ相対パスで記述する
- 1つの artifact パスを複数の role キー配下へ重複させてよい。同一 role 内での同一パスの重複定義は check（`duplicate-inconsistencies`）の検出対象とする
- 1つの sidecar ファイルに複数 component を混在させず、同一 component を複数 sidecar へ分散させない。sidecar はその component の artifact への対応関係のみを保持する
- 全 component を単一ファイルへ集約する巨大な中央台帳を作らない。component / package 単位の分散保持が正規構造である
- 各対応は要件行へ直接対応付け、Design 対応を経由して実装・検証が成立したものと推定する記述をしない（推移阻止）
- 専用の artifact ID、graph node ID、edge ID、revision、digest は必須データとしない
- `traceability/` 配下の sidecar と policy.yaml は project 側の開発管理成果物であり、配布対象の製品ソースへ含めない

## 対応宣言追加前の component / sidecar 対応一覧の事前確認

sidecar へ対応宣言（artifact パス × role × 要件行 ID）を追加する前に、component / sidecar 対応一覧を事前確認する。対応宣言の所属は、変更対象ファイルの見た目（配置場所、ディレクトリ構造、隣接ファイル）ではなく、producer / component（配布物単位）の責務境界で決まる。

1. 変更対象 artifact の producer component を特定する。producer 本体と、隣接する plugin 登録層・tool 定義層等の間で責務境界を確認し、宣言を追加すべき sidecar を1つに決める
2. 既存 sidecar 一覧（`traceability/*.yaml` の `component` キー）を確認し、当該 component の sidecar の有無と、対象 artifact パスが既に他 component の sidecar へ宣言されていないかを確認する。確認時は component 単位だけでなく、既存登録との突合を artifact パス × role の組み合わせ単位で行う。同一論理関係（同一 artifact パス × role × 要件行 ID）が既に登録済みの場合は追加せず、登録済み側の整合を確認する
3. 同一論理関係が既存 sidecar と矛盾する配置になる場合は宣言を追加せず、所属を訂正してから追加する

所属訂正を伴う宣言の移管は、既存 sidecar との矛盾配置の解消を次の順序で実行する。

1. **矛盾配置の事前突合**: 移管対象の論理関係（artifact パス × role × 要件行 ID）を既存 sidecar 全体と突合し、誤配置側と移管先（正しい所属側）を特定する
2. **誤配置側からの除去**: 誤配置側の sidecar から該当宣言を除去する
3. **移管先への追加**: 正しい所属側へ宣言を追加する。移管先が producer 側成果物の場合は inline declaration 優先規則に従い、sidecar 側の重複を解消する。consumer 配布物の対応は所有 sidecar へ移管する
4. **check 再実行と解消確認**: `check` を再実行し、`duplicate-inconsistencies` の検出が解消されたことを確認する

事前確認を省略して producer 本体の実装を隣接層の sidecar へ宣言すると、check（`duplicate-inconsistencies`）の検出後に所属訂正と check 再実行の手戻りが発生する。検出機構（`duplicate-inconsistencies`）は事後検知として機能しており、本確認ステップは作成時の予防であり、検出機構の代替にも変更にもしない。

## 同一 artifact × role を跨ぐ宣言の集約規則

複数 Case が同一 artifact パス × role の対応宣言を必要とする場合、sidecar 宣言を複数情報源へ分散させず、既存 sidecar への追加統合を原則とする。本節は別 Case の別 REQ 行宣言の統合方向を規定するものであり、「対応宣言追加前の component / sidecar 対応一覧の事前確認」節の事前突合手順と、「inline 宣言と sidecar の集合一致の適用前確認」節（references/policy-and-update-procedures.md）の集合一致確認を置換しない。

- 既存 sidecar 追加原則: ある artifact パス × role の宣言が既存 sidecar に存在する場合、別 Case の新規要件行の宣言は新規 sidecar を作らず、既存 sidecar の該当 role 配下へ要件行を追加統合する。`duplicate-inconsistencies` の単一情報源集約制は、同一 artifact × role の宣言が複数情報源へ分散した場合に REQ 集合が完全一致する場合のみ pass とするため、分散は必ず検出され統合修正の往復を生む
- 新設許容条件: 追加対象の producer / component の責務境界上、既存 sidecar の component に所属しない artifact の場合は新設を許容する。既存 sidecar への統合が component の命名と内容の恒常的乖離を生む場合は、統合先を新設へ変更できる
- 統合時の component 名整合: 統合により component の命名と内容が乖離した場合、sidecar ファイル名と component キーを一貫して改名して解消する。sidecar は配布対象外（project 側の開発管理成果物）であるため配布互換性の拘束を受けず、恒常的な乖離は残さない
- checker との関係: 本規則は適用前の予防規則であり、事後検出は既存の `duplicate-inconsistencies` 検出器が維持する。検出器・検査契約は変更しない

### 重複キーの事前統合ルール

sidecar の YAML を更新する場合は、同一インデントレベルに同一キー（component、role キー、artifact キー）を重複して書かない。既存内容への追記は、該当 role 配下または該当 artifact 配下の既存箇所へ追加統合する方式で行い、同名キーの新規ブロックを末尾へ追記する方式を取らない。

- 予防の背景: YAML の last-wins 解釈では、同名キーの後方ブロックが前方ブロックを shadow し、前方ブロックに含まれる対応関係（shadow 義務）が黙って読み飛ばされる
- 機械検出: 重複キーを含む sidecar は `check`（sidecar 解析の issues・`malformed-declarations` 系報告）が `invalid-schema` として検出する（Bun.YAML の parse 前に行ベースの raw parse で検出する重複キー検出。`agentdev-traceability` scripts の sidecar lib 実装）
- 更新時の手順: 追記前に既存 sidecar 全文の同レベルキーを確認し、既存 role 配下へ統合する。統合の対象行が既存箇所と重複する場合は要件行 ID の重複も排除する

## sidecar の links セクション（隣接工程間対応）の書式

sidecar は covers 対応関係に加え、プロジェクトの採用した隣接工程間の対応関係（links）をトップレベルキー `links` で保持できる。

```yaml
component: <component-slug>
links:
  upstream:
    <source パス（下流側成果物）>:
      - <target パス（上流側成果物）>
```

- 方向キーは `upstream`（下流→上流）のみ許容する。上流→下流の追跡は links 能力の逆引きで行い、双方向の宣言を要求しない
- source / target は POSIX 区切りのリポジトリ相対パスで記述する
- links セクションの schema 不正・不明方向は check（`malformed-links`）の検出対象、参照先の不存在は `dangling-links` の検出対象とする
- links の完全性検査は存在しない。links セクションの不在は不合格に計上せず、採用されていない参照例の工程・成果物への対応を強制しない
- links 対応は covers の対応完全性（missing-*）の代替にならない

## inline 宣言行の記述形式（ID 列挙必須・注記容認）

producer 側成果物の inline 宣言行（ADF-COVERS 宣言）は、対応する要件行 ID の列挙を必須とする1行コメントとして記述し、ID 列挙の後ろに全角かっこで始まり対になるかっこで閉じる注記を置ける。

- 宣言行は対応役割タグと要件行 ID（`REQ-{NNNN}-{MMM}` 形式）の列挙を必須とする。ID 列挙の後ろに、全角かっこで始まり対になるかっこで閉じる注記を置ける。注記を新たに記述する際は、注記の中に要件行 ID とコメント終端子を書かない
- 既存の注記は取り除かず、注記内の要件行 ID の除去を義務付けない。検査は注記の中の要件行 ID を対応として数えず、ID 列挙のみを解析する。design 軸の自己宣言は本規定の対象外である
- 注記の様式の原本は agentdev-traceability Design「対応関係データの取得と正規化」節である。本節は運用記述を保持するものであり、様式を再定義しない
- 宣言行の存在位置・コメント記法等の表記仕様の原本は traceability-model Design と `agentdev-traceability` Design である。本節は運用上の記述形式を保持するものであり、表記仕様を再定義しない
- 対応関係の追加・更新は、同一論理関係について sidecar と inline 宣言のいずれか一方のみへ行う。双方へ重複記述すると check（`duplicate-inconsistencies`）の検出対象になる。producer 側成果物で二重宣言を解消する場合の優先方向は、inline declaration 優先規則（本スキル SKILL.md 参照）に従う


検証スコープポリシー（policy.yaml）の利用手順、変更時の対応関係更新手順、inline declaration 優先規則は references/policy-and-update-procedures.md を参照する。
