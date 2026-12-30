---
title: agentdev-adversarial-review Design
status: accepted
created: 2026-08-09
updated: 2026-11-18
---

<!-- ADF-COVERS(implementation): REQ-021-021 -->
<!-- ADF-COVERS(implementation): REQ-082-001, REQ-082-002, REQ-082-003, REQ-082-004, REQ-082-005, REQ-082-006, REQ-082-007, REQ-082-008, REQ-082-009, REQ-082-010, REQ-082-011, REQ-082-012, REQ-082-013, REQ-082-014, REQ-082-015, REQ-082-016, REQ-082-017, REQ-082-018, REQ-082-019, REQ-082-020, REQ-082-021, REQ-082-022, REQ-082-023, REQ-082-024, REQ-082-025 -->
<!-- ADF-COVERS(implementation): REQ-014-001, REQ-014-002, REQ-014-003, REQ-014-004, REQ-014-005, REQ-014-006, REQ-014-007, REQ-014-008, REQ-014-009, REQ-014-010, REQ-014-011, REQ-014-012, REQ-014-013, REQ-014-014, REQ-014-015 -->
<!-- ADF-COVERS(design): REQ-014-001, REQ-014-002, REQ-014-003, REQ-014-004, REQ-014-005, REQ-014-006, REQ-014-007, REQ-014-008, REQ-014-009, REQ-014-010, REQ-014-011, REQ-014-012, REQ-014-013, REQ-014-014, REQ-014-015, REQ-014-016, REQ-015-002, REQ-015-003 -->
<!-- ADF-COVERS(implementation): REQ-015-001, REQ-015-002, REQ-015-003 -->
<!-- ADF-COVERS(implementation): REQ-082-001, REQ-082-002, REQ-082-003, REQ-082-004, REQ-082-005, REQ-082-006, REQ-082-007, REQ-082-008, REQ-082-009, REQ-082-010, REQ-082-011, REQ-082-012, REQ-082-013, REQ-082-014, REQ-082-015, REQ-082-016, REQ-082-017, REQ-082-018, REQ-082-019, REQ-082-020, REQ-082-021, REQ-082-022, REQ-082-023, REQ-082-024, REQ-082-025, REQ-014-001, REQ-014-002, REQ-014-003, REQ-014-004, REQ-014-005, REQ-014-006, REQ-014-007, REQ-014-008, REQ-014-009, REQ-014-010, REQ-014-013, REQ-014-014, REQ-014-015 -->

# agentdev-adversarial-review Design

本 Design は対論型レビュー（`agentdev-adversarial-review`）の位置づけを記述する。
対論型レビューの契約の正典は共通配布 Skill が正規所有し、本 Design は契約を再定義しない。

## 本 Design の役割

本 Design は対論型レビューの位置づけ（Skill の配置、契約の所有関係、7呼出元との関係）を記述する案内文書であり、契約本体、審議手続きの詳細、パラメータを所有しない。
対論型レビューの振る舞い契約、レビュー手続き、発動条件、独立初期判断、争点反証、停止伝播、caller integration 共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` である。

## Skill の配置

対論型レビューの実体は共通配布 Skill `agentdev-adversarial-review`（`src/common/skills/agentdev-adversarial-review/`）である。
審議手続きの詳細プロトコルは Skill の `references/adversarial-review-protocol.md` が所有する。

## 7呼出元の位置づけ

req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run の7呼出元 command は発動条件、挿入境界、戻り先を各自の command Design が所有し、契約本体は共通配布 Skill を参照する。
case-auto は adversarial-review 由来の停止伝播を受領する側であり、停止理由分類は lifecycle-state-machine Design と case-auto Design が所有する。
呼出元 command Design の挿入境界節の見出しは「caller 挿入境界の節見出し表記規約」節の表記規約に従う。

## caller 挿入境界の節見出し表記規約

各 command Design が所有する adversarial-review 挿入境界の節見出しは、本節の表記規約に従う。
個別呼出統合（発動条件、挿入境界、戻り先）の正規所有は各 command Design であり、本節は節見出しの表記と、各 command Design から共通契約への参照文言を正規所有する。共通契約への参照は「共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節」の形式とし、Design を所有者として記さない。

節見出しは次の形式を使い分ける。見出しレベルは command Design 内の第2レベル（`##`）とする。

| 形式 | 適用条件 | 現行適用 |
|---|---|---|
| `## adversarial-review 挿入境界（<呼出元コマンド名>）` | 挿入位置を command 単位で一意に定める caller の標準形式 | req-define、case-open、backlog-review、inspect-promote、intake-promote、learning-promote |
| `## adversarial-review 挿入境界（<呼出元コマンド名>: <位置修飾>）` | 同一 command 内で複数の実行形態があり、位置を実行形態で区別する場合 | case-run（`case-run: adapter 委譲内`） |
| `## adversarial-review 由来の停止伝播（<呼出元コマンド名> の停止伝播受領）` | 呼出側ではなく adversarial-review の停止伝播を受領する側 | case-auto（`case-auto の停止伝播受領`） |

形式の機械判定は、`docs/designs/commands/` 配下を `adversarial-review 挿入境界（` および `adversarial-review 由来の停止伝播（` で grep し、抽出された見出しが上表の形式のいずれかに一致することで行える。
形式に一致しない見出しは、本節に例外を追加するか、見出しを規約どおりへ修正する。


## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: なし（契約は共通配布 Skill `agentdev-adversarial-review` が所有）
- **決定的処理委譲先**: なし（審議は非決定的）
- **知識提供**: 対論型レビューの位置づけ（Skill の配置、契約所有関係、7呼出元との関係）
