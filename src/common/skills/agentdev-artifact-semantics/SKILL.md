---
name: agentdev-artifact-semantics
description: "Deterministic assessment of artifact semantics and phase formalization. USE FOR: classifying artifact roles, assessing design basis against the single adopted-conventions resolution, providing structural establishment and evidence lists for phase formalization. DO NOT USE FOR: covers-relation analysis (agentdev-traceability), adopted-convention resolution (agentdev-adopted-conventions), design validity judgment, finalization decision values, editing REQ/Decision/Design files, workflow orchestration."
---

# agentdev-artifact-semantics

本スキルは、成果物の意味境界（要求・Decision・設計・実装・検証の区別）と工程別正式確定を
決定的に判定する Capability Skill である。
判断方法の分類上、本スキルは「機械的に決定可能な導出・判定をコードで行う」分担を所有し、
設計内容の妥当性そのもの（閉じた意味判断）は所有しない。

## モデルの基本（成果物の意味区別）

各工程の成果物は自らの意味を所有する。本判定器は5つの意味役割を区別する。

| 役割 | 意味 |
|---|---|
| requirement | 要求（満たすべき条件） |
| decision | Decision（重要判断と理由） |
| design | 設計（実現方式） |
| implementation | 実装（実体） |
| verification | 検証（方法と証拠） |

意味役割の解決は2段の決定的経路で行う。

1. **自らの宣言（第一経路）**: 成果物の frontmatter `artifact_roles` に役割を列挙する。
   宣言は配置規約より優先する。1つの成果物が複数の役割を宣言できる。
   これは、同じ設定・構成ファイルが設計と実装の双方の役割を担う場合に、役割ごとの
   別ファイルを必須としないための機構である。役割ごとの検証は、宣言された役割を
   キーに行う（ファイル分割を要求しない）
2. **配置規約（第二経路）**: 宣言が無い場合、正解が決定的に導ける配置のみから既定役割を
   導出する（要求文書配置 → requirement、Decision 文書配置 → decision、
   Design 文書配置 → design、テストファイル → verification。各配置の判定は
   producer 側リポジトリの文書種別配置規約に従う）。導出できない成果物は
   unclassified として報告する（誤った役割を推定しない、fail-closed）

## 採用規約の解決と移行期デフォルト

設計根拠の判定基準は、採用規約機構の解決器（resolve の公開操作契約）が返す単一の有効規約解決から
消費する。本判定器は独自の規約解決経路を所有せず、解決結果の語彙（adopted / transition-default /
unresolvable）を出力へそのまま投影する。判定器ごとの別解決・別フォールバックを作らない。

1. **採用宣言の確認**: 対象 root の正規配置先（`.agentdev/adopted-conventions.yaml`）の採用宣言を
   解決器が解決する。宣言がある場合はそれを正規の採用規約として解決し、必須成果物の宣言が
   判定基準の投影になる（独立設計書型の必須成果物があれば独立設計書必須、それ以外の型の
   必須成果物があれば代替成果物型の根拠を認める）
2. **移行期デフォルト**: 採用宣言が存在しない場合、同一の解決手順の不在時分支が移行期デフォルトへ
   接続する。プロジェクトが規約の採用宣言を行うまでの間、現に実効している運用を採用済み規約として
   扱う。本判定器の移行期デフォルトの解釈は、現行要件行への design 対応を原則必須とする運用と、
   独立 Design 文書の存在を一律の必須条件としない運用の双方が実効している状態であり、
   `independentDesignRequired: true` かつ `alternativeDesignBasisAllowed: true` として反映する
3. **判断留保**: 解決が実行不能な場合（読取不能、schema 不適合、循環・不正日付・パス脱出の拒否）は
   判断留保（unresolvable）を返し、解決を実行せず、移行期デフォルトへ自動降格しない。
   構造的な判定も下さない（判定の入力が揃っていないため）
4. **接続の終了**: 採用宣言が行われた後は採用宣言を正規基準として解決し、移行期デフォルトを
   判定に使用しない

## 設計責務の判定

設計責務の成立は、独立 Design 文書の存在に一律依存しない。

- **独立設計書型**: Design 文書配置規約に従う成果物に対する design
  役割の対応宣言（本判定器は producer 側リポジトリの Design 文書配置を独立設計書型として分類する）
- **代替成果物型**: 採用規約が認めるその他の適切な成果物に対する design 役割の
  対応宣言。代替成果物型は、採用規約（または移行期デフォルト）が認める場合に限り
  有効である

判定の出力は構造的事実と証拠一覧であり、確定を表す判定値を含まない。

| 出力 | 条件 |
|---|---|
| 独立設計書型の宣言一覧 | 実在する独立 Design 文書型の design 役割対応宣言 |
| 代替成果物型の宣言一覧 | 実在する独立設計書型以外の design 役割対応宣言 |
| 未解決の宣言一覧 | 宣言はあるが参照先成果物が実在しない（根拠に数えない） |
| missingReason（no-design-basis-declaration） | 宣言が無い（独立設計書を必須成果物として採用した場合、この欠落を見逃さない） |
| missingReason（declared-artifact-not-found） | 宣言はあるが参照先成果物が実在しない（宣言の存在だけを根拠に合格にしない） |
| missingReason（alternative-basis-not-allowed-by-conventions） | 実在する宣言が代替成果物型のみで、解決結果が代替型の必須成果物を含まない（認めない） |
| basis（unresolvable）＋ reason ＋ issues | 解決が判断留保のとき。構造的な判定は下さない |

根拠が存在する場合（宣言一覧に実在する宣言があり missingReason が出力されない）は、
構造的な根拠の在処の機械事実である。根拠の確定と設計の妥当性の判断は Workflow 側が
行う（本判定器は確定値を出力しない）。

**設計妥当性の非合格構造保証**: 本判定器は designValidity として常に
`not-evaluated-by-this-tool` を返す。対応宣言の存在や参照先成果物の存在・コードの存在は、
設計の妥当性の合格根拠にならない。妥当性は、設計内容と根拠を確認する別手続き
（閉じた意味判断）で行う。

## 工程別正式確定の構造的成立と別判定

本判定器は、工程別の正式確定について構造的成立とその証拠一覧を提供する。確定を表す
判定値（finalized、confirmed）は返さず、正式確定可否の意味判断は Workflow 側が所有する
（機械事実の提供と意味判断の分離）。

提供する構造的成立の機械事実:

1. 成果物が実在する（artifactExists）
2. 成果物が当該工程の意味役割を所有する（宣言または配置規約で解決できる。roleOwned）
3. 上流整合: 指定した上流要求行が現行要件として存在し、かつ成果物への対応宣言が
   存在する（upstreamAlignment。対応宣言の解析は coverage 報告の消費）
4. 必要な検証の成立: 指定した検証根拠が実在し、検証の意味役割を持つ（verificationEvidence）

上流・検証の未指定は構造的成立の機械事実として空の整合・未解決として現れる
（確定可否の入力が揃っていないことを隠さない、fail-closed）。

**判定は確定操作を伴わない**: 本判定器は読み取り専用で副作用を持たず、判定の実行に
よって成果物の frontmatter、一覧、索引の状態は変化しない。構造的成立の機械事実は、
各成果物種別の既存状態規則が定める正規の確定経路での確定操作（変更駆動では
case-close の Design 確定フロー、工程駆動では工程駆動モデルが定める確定権限と経路）と、
確定可否の意味判断を経て初めて確定済みの状態へ反映される。機械事実だけを根拠に
確定済みと反映せず、権限外の状態変更を行わない。

**証拠評価の区分**: 提供する機械事実は、対応宣言・検証資料の実在と対応の成立という
構造的成立である。上流との内容整合および必要な検証が実際に成立していること
（検証実態）は判定対象に含まれない。確定可否の判断では、構造的成立と検証実態を
区別して評価し、構造的成立または資料の存在だけを根拠に正式確定可能と判断しない。
内容評価は閉じた意味判断であり判定器へ組込まない。

**別判定の構造保証**: 本判定器は requirementSatisfaction として常に
`not-assessed-by-this-tool` を返す。正式確定と最終的な要求充足は別判定であり、
設計成果物の正式確定をもって最終的な要求充足済みと判定しない。要求充足の最終判定は、
後続工程（実装・検証）の結果を入力に別手続きで行う。

**確定と工程遷移の区別**: 構造的成立の機械事実は工程遷移および工程全体の完了を
自動的に認定しない。成果物の確定と工程遷移は別々に判定でき、工程遷移は利用者判断による
遷移操作で行う。

## 責務境界

| 関心 | 正規所有 |
|---|---|
| 対応宣言（covers）の解析・coverage・check | agentdev-traceability（本判定器は coverage CLI 出力を消費する） |
| 採用規約の宣言・保存・解決の構造（規範と機械的解決器） | 採用規約機構の基盤 Design と agentdev-adopted-conventions（本判定器は単一の有効規約解決を消費する） |
| 本判定器が所有する | 意味役割の決定的分類、単一の有効規約解決の消費と構造事実への投影、設計根拠の欠落検出、工程別正式確定の構造的成立と証拠一覧の提供 |
| 設計内容の妥当性の判断 | 本判定器の対象外（閉じた意味判断。別手続き） |
| REQ/Decision/Design ファイルの作成・更新 | 各ファイル管理能力（本判定器は読み取り専用） |

## 公開操作契約（スクリプト一覧）

実行方法・入出力契約の詳細は [scripts/README.md](scripts/README.md) を参照する。

| 操作 | 入力 | 出力（主要フィールド） |
|---|---|---|
| classify | --root, --files | files[].roles（宣言優先・複数役割可・unclassified 報告） |
| design-basis | --root, --req, --coverage-report-file（採用規約の解決は対象 root の正規配置先から解決器が行う） | basis（解決結果の語彙 adopted / transition-default / unresolvable）、independentDesignRequired、alternativeDesignBasisAllowed、宣言一覧、missingReason、designValidity（常に not-evaluated-by-this-tool） |
| finalize | --root, --artifact, --phase, --upstream, --verification, --coverage-report-file | 構造的成立（artifactExists、roleOwned、upstreamAlignment、verificationEvidence）、requirementSatisfaction（常に not-assessed-by-this-tool） |

coverage 報告は事前に `agentdev-traceability` の coverage CLI（--req または --artifact）を
実行し、stdout JSON をファイルへ退避して渡す。

## 判定の入力限定

- 設計根拠判定・確定判定は、coverage 報告に現れた対応宣言だけを根拠にする。
  宣言されていない関係を推定して根拠としない（意味推定なし）
- 現行要件行の存在確認は、現行 REQ ファイルの走査（要件テーブル行の抽出）で行う。
  抽出規則の正は agentdev-traceability が所有し、本判定器はその実装を消費する

## See Also

- [scripts/README.md](scripts/README.md): 実行方法と判定規約の要点
- agentdev-traceability: 対応宣言の解析、coverage、check の正規所有スキル
- REQ（要件側の正）: 成果物の意味と工程別正式確定に関する要件行。本スキルの実装対応は
  リポジトリ top-level `traceability/` 配下 sidecar を正とする
