---
name: agentdev-phase-theme-collaboration
description: "工程駆動コラボレーションの Capability Skill。テーマ原本の管理操作知識と、外部検討の持出し・戻り受理の機械的処理を所有する。戻り入力の受理は fail-closed とし、採用根拠は利用者の明示判断に限定する。USE FOR: 対象の取組・対象版・現在工程の特定と再開、テーマ原本の読み書き規律と一覧導出、旧テーマ識別の後継解決、未決事項の引継ぎ参照、持出し文書の構成確認と機密混入検出、戻り入力の受理・採否記録生成、受領済み知見の再取得。DO NOT USE FOR: テーマ形成・更新の workflow 制御（agentdev-workflow-phase-tasks-create / phase-tasks-update）、正規成果物への反映判断（agentdev-workflow-phase-artifacts-update）、独立レビュー・工程遷移（phase-review / phase-transition）、採用規約の解決（agentdev-adopted-conventions）。"
---

# agentdev-phase-theme-collaboration


テーマ原本の管理と外部検討の持出し・戻り受理を所有する Capability Skill である。Workflow Skill 群から参照される操作知識と決定的処理を提供し、判断の代理確定は行わない。

保存領域の様式と領域契約は `.agentdev/project/README.md` が正である。本スキルはその領域契約に従う操作知識と機械的処理を所有し、領域契約自体を再定義しない。

## 領域契約文書の配布テンプレートと実体化

工程領域の領域契約文書（`.agentdev/project/README.md`）の原本は、本スキル配下の配布テンプレート（`templates/project-readme.md`）である。
初回保存経路（初回テーマ形成、テーマ更新の先行、直接採用による成果物作成）の Workflow Skill が、領域契約文書が存在しない場合にテンプレートから非破壊に実体化する。

- 実体化は既存の領域契約文書を上書きしない。既存の場合は現行内容を維持する
- 実体化の内容はテンプレートと一致させる。テンプレート更新を既存の実体へさかのぼって適用しない
- 領域契約文書の不在を、工程駆動を使用しないリポジトリの検査失敗として扱わない。実体化は保存を伴う操作に限定され、本スキルの機械的処理（決定的処理 script、照会）は領域契約文書の不在をエラーにしない


## 入力

- Workflow Skill からの操作指示（対象テーマ識別、持出し文書、戻り入力テキスト、照会条件）
- `.agentdev/project/` 配下の実ファイル（identity.yaml、themes.md、issue-log.md、received/）

## 出力

完了報告の必須要素の規律は、`agentdev-workflow-lifecycle` スキル「共通報告・Decision・自律確定規約」節「完了報告の必須要素」を一次情報源として参照する。
詳細は [output-and-reporting.md](references/output-and-reporting.md) を参照。

## 副作用

- received/ 配下への受領記録の作成（Workflow Skill の指示に従い、採用件数に比例する記録量で保存する）
- themes.md / issue-log.md / identity.yaml の更新は本スキルでは行わない。原本の書込みは Workflow Skill が編集操作で行い、本スキルは様式の解析・導出・検証を担う

## 対象の特定と再開（identity 解決）

同一取組の再開では確定済みの対象版・現在工程を復元し、別取組へ旧工程や未決テーマを無条件に引き継がない
- 対象を一意に解決できない場合は、対象への変更・書込みを実行せず、候補と不足を報告する（判断の代理確定をしない）
詳細は [identity-resolution.md](references/identity-resolution.md) を参照。

## テーマ原本の操作知識

- **一覧の導出**: テーマ一覧は themes.md のセクションから導出し、別の恒久一覧を作らない
- **採用状態の照合**: 採用を示す主張は、有効な利用者判断または正規決定によって裏付けられてから扱う。機械的部分は `src/themes.ts --assess-adoption true` が担い、機械解析は採用の意味的な認定を行わない
- **旧新対応**: 旧テーマ識別は後継を辿って解決する。機械的部分は `src/themes.ts --resolve-old` が担う
- **未決の引継ぎ**: 統合・廃止では継続対象の未決を後継テーマへ引き継ぎ、判断根拠を issue-log.md に残す
- **実質変更なしの再実行**: 同一入力の再実行でセクションを不当に再編せず、導出が決定的であることを機械的基盤とする
- **テーマ識別の再利用禁止**: 廃止・統合されたテーマ識別を再利用しない

照合の禁止事項、partial の扱い、carried 状態の更新など各規律の詳細は `references/theme-operations.md` を参照する。

## 外部検討の持出し

詳細は [handoff-check.md](references/handoff-check.md) を参照。

## 外部検討の戻り受理

戻り入力は貼付（stdin）と指定ファイルの両方を `src/receive.ts` で受理する。

- **両経路の等価性**: 同一の正規化を通し、同一 JSON を返す
- **採用根拠の限定**: 利用者の明示採用指示（`--adopt`）のみが採用根拠である。自己申告は観測情報（`selfReportDetected`）としてのみ記録する
- **fail-closed**: 様式不備・空本文は `rejected-invalid` として残し、確定しない。受理は単一の線形走査（O(n)）である
- **採否記録の保存**: 本 CLI は保存を行わない。保存先は `.agentdev/project/decision-log/`（1採用1ファイル。受領記録と同じ証跡規律）であり、書込みは成果物反映 Workflow Skill の責務である
- **採否不明と再投入**: 未指示部分は `not-adopted` として記録する。再投入は `--prior` または `--prior-received` で既存の確定状態を照合し、`detected-duplicate` を検出する

証跡量の規律、様式の正、再投入の細則は `references/receive-and-revision.md` を参照する。

## 受領済み知見の再取得

詳細は [received-query.md](references/received-query.md) を参照。

## 完了済み過去工程の改訂実行記録

完了済み過去工程の正規改訂における変更反映完了の判定の様式と機械生成を決定的処理として所有する。判定の実行判断は成果物反映 Workflow Skill の責務である。
詳細は [revision-record-rules.md](references/revision-record-rules.md) を参照。

## 決定的処理 script（公開操作契約）

公開操作は `scripts/src/` 配下の 6 script である。
詳細は [scripts-public-contract.md](references/scripts-public-contract.md) を参照。

## 責務境界

| 関心 | 正規所有 |
|---|---|
| テーマ形成・更新・成果物反映の workflow 制御 | 各 Workflow Skill（agentdev-workflow-phase-tasks-create / phase-tasks-update / phase-artifacts-update） |
| テーマ原本の管理・外部検討の持出しと戻り受理の操作知識と決定的処理 | 本スキル |
| project/ 保存領域の様式・領域契約 | `.agentdev/project/README.md`（領域契約） |
| 採用規約（採用済み工程・工程間関係）の解決 | `agentdev-adopted-conventions` |
| 正規成果物への反映判断と差分・品質確認 | 成果物反映 Workflow Skill。採用した内容の増分反映と依拠版比較による影響候補の特定を担い、候補ごとに更新必要・更新不要・作成・未確認と根拠を示す。構造上の対応関係確認と内容の意味的品質検証は別の責務とし、対応関係の存在だけで内容品質を合格としない |
| 独立レビュー・工程遷移 | `agentdev-workflow-phase-review` / `agentdev-workflow-phase-transition` |

## 共通制約

- 判断の代理確定をしない。採用・不採用・対象解決の最終判断は利用者または Workflow Skill の実行契約が担う
- 正規成果物（Decision、REQ、Design 等）を直接更新しない
- decision 成果物の役割と原本の優先度（source-of-truth priority）への参照規律は、`agentdev-workflow-lifecycle` スキル「共通報告・Decision・自律確定規約」節「decision 成果物の役割と原本の優先度への参照」を一次情報源として参照する（定義本文は複製しない）
- themes.md / issue-log.md / identity.yaml の書込みは本スキルの操作に含めない（様式の解析・導出・検証を担う）
- GitHub 版・Local 版のいずれの正規利用経路からも同一の JSON を返す

## See Also

- **agentdev-workflow-phase-tasks-create / phase-tasks-update / phase-artifacts-update**: 本スキルを利用する Workflow Skill 群
- **agentdev-adopted-conventions**: 採用済み規約の決定的解決（テーマ形成での採用規約の4状態解決に利用）
- **Workflow Skill Model Design**: Command / Workflow Skill / Capability Skill の責務3層の正規所有者
- **詳細契約**: `references/theme-operations.md`、`references/receive-and-revision.md`、`references/script-contract.md`
