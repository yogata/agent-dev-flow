# `agentdev-phase-theme-collaboration` scripts

工程駆動コラボレーション（テーマ原本管理・外部検討の持出しと戻り受理）の決定的処理: 戻り入力の受理、持出し文書の検証、テーマ一覧の導出、受領記録の照会、完了済み過去工程の改訂実行記録の生成。

## 構成

```
scripts/
├── package.json
├── tsconfig.json
├── lib/
│   ├── cli.ts       # argv 解析（--flag 値）、JSON 出力、エラー終了
│   ├── schema.ts    # 採否記録・受領記録 frontmatter の型と検証（fail-closed）
│   ├── sections.ts  # themes.md / issue-log.md セクション解析、一覧導出、旧新解決、carried 未決抽出、採用状態照合
│   ├── handoff.ts   # 持出し文書の構成検証（必須4要素）と既知機密パターンの混入検出
│   ├── receive.ts   # 戻り入力の受理・採否分類（O(n) 線形走査、fail-closed、証跡量比例）
│   ├── reflection.ts # 受領・採用・反映の状態導出、受領記録からの判定表再構築、採用項目と正規成果物の機械照合
│   ├── revision-record.ts # 改訂実行記録の生成と変更反映完了判定（完了側除外・再開対象の決定的導出、fail-closed）
│   └── received-record.ts # 受領記録の生成と区別保存（1受領1ファイル、受領日時の信頼性、由来と採用根拠の区別）
├── src/
│   ├── handoff-check.ts  # CLI: 持出し文書の検証
│   ├── receive.ts        # CLI: 戻り入力の受理・採否記録生成
│   ├── themes.ts         # CLI: テーマ一覧の導出、旧新対応の解決、未決の連携参照、採用主張の照合
│   ├── received.ts       # CLI: 受領済み知見の照会
│   ├── reflection.ts     # CLI: 採用項目と正規成果物の機械照合（反映済み・未反映の列挙）
│   └── revision-record.ts # CLI: 完了済み過去工程の改訂実行記録の生成
└── tests/
    ├── handoff.test.ts
    ├── receive.test.ts
    ├── reflection.test.ts
    ├── revision-record.test.ts
    ├── sections.test.ts
    └── received.test.ts
```

## I/O 契約（共通）

- 入力: argv。テキスト入力は `--input`（ファイルパス、または `-` で stdin）
- 出力: stdout に JSON
- 実行エラー（入力不正、破損状態、明示採用指示の不整合）は非ゼロ終了コード + stderr。技術的失敗を成功として出力しない
- 検証結果の報告（持出し検証の findings、採否記録の rejected-invalid を含む）は終了コード 0 で JSON を返す
- 決定性: 同一入力から同一の JSON を返す

## 操作契約

### `src/handoff-check.ts` — 持出し文書の検証（持出し確認契約の機械的部分）

```
bun src/handoff-check.ts --input <handoff.md | ->
```

- 必須4要素（`## 目的`、`## 問い`、`## 前提`、`## 参照元`）の存在と、既知の機密指定情報・認証値パターンの混入を線形走査で検出する
- 出力: `complete`（4要素の有無）、`missing`、`findings`（検出位置と内容）、`result`（`ok` / `findings`）、`sections`
- 本 CLI は送信機能を持たない。出力に送出先・送信操作のフィールドは存在しない（外部AIへの自動送信を行わない契約の構造的保証）
- 機密検出時も終了コードは 0（送出判断は利用者が担う）

### `src/receive.ts` — 戻り入力の受理（戻り受理・部分反映・非機能受け入れ条件の機械的部分）

```
bun src/receive.ts --input <return.md | -> [--adopt <id|title>]... [--prior <prior.json> | --prior-received <受領記録.md>...] [--prior-label <label>] [--provenance <kind | <id|title>=<kind>>]...
```

- `--input -` で stdin（貼付経路）、パスでファイル経路。両経路は同一の正規化（改行統一）で受理し、同一 JSON を返す（両経路の意味上の等価性）
- エントリ様式: `## <E-{NNN}|任意の見出し>: タイトル` で始まるセクション。見出しが1つもない入力は単一の `rejected-invalid` として記録する（fail-closed、確定しない）
- 採用根拠は `--adopt`（利用者の明示採用指示）のみ。外部AIの自己申告（本文中の「承認済み」「approved」等）は採用証拠にならず、観測情報（`selfReportDetected`）としてのみ記録する
- `--adopt` の各指示は1エントリに一意に解決する。1つの指示が複数のエントリ（同 id・同表題、または id と表題の交差一致）に対応するときは一括採用となるため判断不能として非ゼロ終了する（fail-closed）
- 採否区分: `accepted`（明示採用）/ `not-adopted`（明示指示なし）/ `rejected-invalid`（様式不備・空本文。不採用として残し確定しない）/ `detected-duplicate`（`--prior`・`--prior-received` との重複検出。再投入時の処理対象外）
- 再投入の重複判定は識別子・表題の一致に加えて正規化本文の内容同一性（`bodyDigest`）で判定する。同識別子・同表題でも本文が相違する入力は同一と断定せず、`updatedFromPrior: true` として新たな受理・採否の対象にする。実質同一（行末空白・空行のみの差）は重複として扱う。行頭のインデント差（ネスト構造・コードの変更）は意味のある差として同一断定の対象にしない。不採用（`not-adopted`）として記録した本文の再投入も重複検出の対象とし、黙って新規受理しない。前回不採用の同一本文への新たな採用指示は採否の変化として新たに受理・採否の対象とする。本文ダイジェストを持たない prior エントリは同一断定で除外しない
- `--prior` は既存の採否記録 JSON。`--prior-received` は受領記録ファイル（repeatable）であり、受領本文からエントリごとの digest を再算出して判定表を構築する（複数指定時は受領日時の昇順で後勝ちマージ）。採否記録 JSON の恒久保存に依存せず、received/ の恒久実ファイルから実際に確定した受領状態を読み直す。両者は併用できない
- `--provenance` は受領内容の由来（`user-provided` / `delegated-derivation` / `evaluator-finding`）。`<kind>` で全体既定、`<id|title>=<kind>` で個別指定。採用根拠とは別フィールド（`provenance`）で記録し、由来だけで採用済みと扱わない
- `--adopt` に該当する受理済みエントリが存在しない場合は非ゼロ終了（fail-closed）
- 本 CLI は採否記録の保存を行わない（stdout への JSON 出力のみ。様式と機械生成の正規所有者）。採否記録の保存先は `.agentdev/project/decision-log/`（1採用1ファイル）であり、保存先への書込みは保存する操作（成果物反映）の責務である。保存先と様式は領域契約文書（`.agentdev/project/README.md`）の「decision-log/ の様式」を正とする
- 証跡量: 出力はエントリ本文を複写しない。採用分は根拠付きレコード、不採用分は id と分類の要約のみ。記録量は明示採用件数に比例する
- 受理・解釈は入力サイズ n に対する単一の線形走査（O(n)）である

### `src/themes.ts` — テーマ一覧の導出（未決引継ぎ・旧新解決・一覧導出・採用状態照合の機械的部分）

```
bun src/themes.ts --themes-file <themes.md> [--pending-file <issue-log.md>] [--resolve-old <THEME-NNN>] [--assess-adoption true]
```

- テーマ一覧はテーマ原本（themes.md）のセクションから導出する。恒久一覧を作らない
- `--pending-file` で未決の連携参照（関連テーマ、carried 状態の未決）を併せて出力する
- `--resolve-old` で旧テーマ識別の後継を解決する（分割は複数の後継を含む）。`resolved`（全ての後継枝が現行 active に到達）/ `partial`（到達した現行と到達不能な枝が混在。`resolvedIds` と `unresolvable` を区別して報告）/ `terminal`（後継なし）/ `unknown`（未知識別）/ `cycle`（循環。解決せず報告）を区別する。解決不能な部分は呼出側が保留する
- `--assess-adoption true` でテーマ内の採用主張（`- 採用根拠:` フィールド）の分類を出力する。利用者の明示判断・正規決定参照は照合前の採用主張（`adopted-claim-unverified`）、根拠不足は確認不足または候補（`candidate`）、採用主張なしは通常の参考テーマ（`reference-only`）として区別する。機械解析は採用の意味的な認定を行わない。不整合検出・反映状態の導出は `lib/sections.ts` の `assessAdoptionInconsistency` / `assessAdoptionReflection` が担う（正規成果物側の状態は呼出側が判定して渡す）
- テーマ識別・未決識別の重複は非ゼロ終了で拒否する（silent skip しない）

### `src/received.ts` — 受領済み知見の照会（別セッション再取得の機械的部分）

```
bun src/received.ts --dir <received-dir> [--theme <THEME-NNN>]
```

- 受領記録の様式: `received/YYYY-MM-DD-{テーマ識別}.md`。冒頭に YAML frontmatter を持つ。同日・同一テーマの複数受領は `YYYY-MM-DD-{テーマ識別}-{連番}.md` で区別して保存する（1受領1ファイル契約。生成は lib/received-record.ts の `buildReceivedRecord`）

```yaml
---
receivedAt: 2026-10-13T09:00:00Z
theme: THEME-NNN
purpose: "持出し時の目的"
question: "持出し時の問い"
references: ["docs/designs/..."]
provenance: user-provided
adoptionBasis: null
bodyDigest: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
---
```

- `provenance`（由来）と `adoptionBasis`（正式な採用根拠。`user-explicit` または `decision`）は区別して記録し、由来だけで採用済みと扱わない。3フィールドは読み出し時に必須で、キーの欠落は例外で拒否する（未採用は `adoptionBasis: null` を明示記録する）
- 受領本文は受領した戻り入力の正規化済み全文を保持する。`bodyDigest` は受領本文を正規化した固定長ダイジェストであり、受領記録・採否記録・戻り入力の同一性識別に使う
- 受領日時（`receivedAt`）は受領操作時点の時計からのみ取得し、入力ファイルの更新日時・本文中の日付を代用しない。取得できない場合は日時を捏造せず失敗を明示する
- 出力: 受領情報の一覧（`records`、`count`）。各レコードに採用済み判定（`adopted`。`adoptionBasis` のみから導出）を含める。`--theme` でテーマ識別の限定照会
- received/ に記録が存在しない内容は返らない（未受領の外部検討内容を復元したと扱わない契約の機械的基盤）
- frontmatter 不備の受領記録は非ゼロ終了で報告する（破損した記録を受領済み知見として扱わない）

### `src/reflection.ts` — 採用項目と正規成果物の機械照合（反映レベルの冪等の機械的部分）

```
bun src/reflection.ts (--items <items.json | -> | --received <受領記録.md>) --artifact <path>...
```

- 採用項目（受領記録から採用根拠付きで構築、または直接採用の内容から組み立て）と正規成果物を照合し、項目ごとの反映済み・未反映を列挙する。未反映の項目だけを適用対象にする再実行（反映レベルの冪等）の決定的処理である
- `--items` は採用項目の JSON 配列（`{ id, title, bodyDigest, body }`）。`body` から digest を再算出して `bodyDigest` と突合し、不整合は非ゼロ終了する（fail-closed）。`--received` は受領記録ファイルであり、採用根拠（`adoptionBasis`）のある受領のエントリを照合対象にする（採用根拠のない受領は照合対象 0 件。受領単位の採用根拠ではエントリ単位の絞り込みはできないため、採用根拠のある受領の全エントリを照合対象とする過剰包含の設計である。過剰包含は確認対象の増加のみであり重複適用を生まない）。両者はどちらか1つだけ指定する
- 照合は行集合包含の決定的判定である: 項目本文の実質行（行末空白の除去・空行の除去・行頭インデントの保持。戻り入力の重複判定と同一の正規化規則）が成果物の実質行集合にすべて含まれるとき `reflected` とする。合格は反映の必要条件であり十分条件ではない。意味のある増分（言い換え・再構成）として反映された内容は未反映に計上され得るため、未反映の列挙は反映確認対象の限定であり、適用前の実ファイル照合と採用判断を代替しない
- 1項目に複数の成果物が一致する場合は入力順の先頭を報告する。同一入力から同一 JSON を返す（決定的）
- 出力は項目ごとの照合結果（`items`。`reflected`、`reflectedPath`）と件数（`counts`）と照合対象の成果物（`artifacts`）。項目本文は複写しない（証跡量契約）
- 受領・採用判断・反映の3状態の導出（`lib/reflection.ts` の `deriveReceivedPhaseState`。未受領 / 受領のみ / 採用判断あり未反映 / 反映済みの区別）と受領記録からの重複判定表の再構築（`priorDigestsFromReceivedRecord`。`--prior-received` の機械様式）も本 lib が所有する

### `src/revision-record.ts` — 完了済み過去工程の改訂実行記録の生成（変更反映完了判定の機械的部分）

```
bun src/revision-record.ts [--impact <relied-diff-report.json | ->] --items <items.json | ->
                           --approval <承認の対象・内容・範囲の記録>
                           [--notice <pre|in-progress|post>=<記録参照>]...
```

- `--impact` は依拠版基準の影響評価の入力（`agentdev-traceability` の relied-diff 公開 CLI の stdout JSON）。依拠版の解決不能・比較基準の未確定（`comparisonRange: "unresolved"`、`fullyPropagated: "undetermined"`）は取得できていない状態として扱い、全下流対象を完了側に含めない。省略時も同様。破損入力（様式不備・mode 不一致）は非ゼロ終了で隠蔽しない
- `--items` は下流対象ごとの処置結果（JSON 配列。要素: `{ path, outcome, reason, verification, evidenceReuse }`）。`outcome` は `updated` / `created` / `no-update` / `unconfirmed` / `failed` / `pending`。`updated` / `created` は実施した検証の結果（`verification`）が必須で、なければ非ゼロ終了（検証なし更新の記録確定を禁止）。`no-update` を含む全項目で根拠（`reason`）が必須。`evidenceReuse` は `applicable` / `stale` / `unconfirmed` または null。path 重複は非ゼロ終了
- `--approval` は適用した承認の対象・内容・範囲の記録（必須。空は非ゼロ終了）。承認範囲の記録なしでは改訂実行記録を確定しない
- `--notice` は通知の時点区分（repeatable。stage は `pre`（正規反映前の事前通知）/ `in-progress`（実行中の追加通知）/ `post`（反映後の結果説明）。同一区分の複数回指定可〔実行中の追加通知は新たな影響の判明ごとに複数回あり得る〕。語彙外・空参照は非ゼロ終了）
- 出力は改訂実行記録（JSON）。`completion`（`completed` / `incomplete`）、`excludedFromCompletion`（完了側に含めない対象と理由）、`resumeTargets`（未成立の更新・再検証と再開に必要な情報）を含む。取得失敗・未確認・処理失敗・旧証拠の適用不能を完了側に含めない
- 本 CLI は改訂実行記録の保存を行わない（stdout への JSON 出力のみ）。保存先は `.agentdev/project/change-log/`（1改訂1ファイル）であり、保存先への書込みは保存する操作（成果物反映 Workflow Skill）の責務である
- 記録量は下流対象の列挙数に比例し、正規成果物や差分の本文を複写しない

## テストと型検査

```bash
# repo root 起 cwd で実行
bun test ./src/common/skills/agentdev-phase-theme-collaboration/scripts/tests/

# 型検査（本ディレクトリを cwd として実行）
bun run typecheck
```
