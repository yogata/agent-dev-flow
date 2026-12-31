---
title: 採番管理 Design
status: accepted
created: 2026-07-19
updated: 2026-12-28
---
<!-- ADF-COVERS(implementation): REQ-001-008, REQ-001-009, REQ-001-013, REQ-001-042 -->
<!-- ADF-COVERS(implementation): REQ-004-003 -->
<!-- ADF-COVERS(implementation): REQ-001-070 -->
<!-- ADF-COVERS(implementation): REQ-129-005, REQ-131-002, REQ-131-004 -->
<!-- ADF-COVERS(design): REQ-001-070 -->
<!-- ADF-COVERS(design): REQ-001-013 -->

# 採番管理 Design

REQ、Decision、IR の識別子採番規則を統一する。
AgentDevFlow 配布物が前提する採番の不変条件を宣言し、各所に散在する採番規則を単一の参照先へ集約する。

## 適用範囲

- **対象**: `docs/requirements/REQ-*.md`、`docs/decisions/DEC-*.md`、`docs/designs/integrity/rules/IR-*.md` の識別子採番
- **対象外**: 各 REQ の要件行 ID（`REQ-{NNN}-{MMM}` 形式）の採番詳細（`agentdev-req-file-manager` SKILL 参照）、`agentdev-req-file-manager/scripts/` の実装詳細

## 識別子形式

| 種別 | 形式 | 表示 | 接頭辞 |
|------|------|------|--------|
| REQ | `REQ-{NNN}` | 3桁ゼロ埋め（最小幅。切詰めしない） | `REQ-` |
| Decision | `DEC-{NNN}` | 3桁ゼロ埋め（最小幅。切詰めしない） | `DEC-` |
| IR | `IR-{NNN}` | 3桁ゼロ埋め（最小幅。切詰めしない） | `IR-` |

表示のゼロ埋めは最小幅の表示規則であり、受理検査の桁数上限として機能させない。識別子の受理検査は、
接頭辞、区切り、数値セグメント、各セグメント最小1桁という形式妥当性のみを要求し、桁数上限を設けない
（Decision `DEC-062` 参照）。

要件行 ID（`REQ-{NNN}-{MMM}`）は REQ 識別子を前置し、REQ 内の要件行連番を付ける。
詳細は `agentdev-req-file-manager` SKILL が定める。

## 採番規則

識別子の新規採番、廃止、採番ミスの是正、改番に関する規則を定める。

### 新規採番

新規識別子は、採番対象集合の最大番号に 1 を加えた値とする。採番対象集合は、当該種別（REQ、Decision、IR。三種別に同一の規則を適用する）の現行実定義が持つ番号と、到達可能な Git 履歴（`git log --all` 相当）で使用されたことのある番号の和集合とする。reflog は採番対象集合の構築に用いない。採番対象集合の確定と最大番号の計算は決定的であり、同一のリポジトリ状態からは常に同一の採番結果を得る。到達可能な Git 履歴を取得できない環境（shallow clone 等）では、履歴上の使用済み番号が確定できないため、採番を確定せずに停止する。推測による番号の発行を行わない。

採番の判断は人間または LLM が行わず、`agentdev-req-file-manager/scripts/`（REQ、複合 ID）と `agentdev-decision-file-manager/scripts/`（Decision）と `repo-agentdev-integrity/scripts/`（IR）が提供する決定的スクリプト（`alloc-req-number.ts`、`alloc-decision-number.ts`、`alloc-composite-id.ts`、`alloc-ir-number.ts`）が機械的に確定する（design-principles.md 第5節）。
Definition 系保存工程（case-open の Definition Package 編成時における proposed Decision の採番・作成、case-ready / case-revise における Definition 保存・Design 保存）は当該スクリプトを bash 経由で呼び出す。case-ready の Decision 受理評価（accepted 遷移）は採番・作成と区別される。

IR の採番は、REQ と Decision の既存スクリプトと同一の「現行実体と到達可能 Git 履歴の和集合の最大値+1」規則で機械的に確定する。IR ファイルは frontmatter の id を持たないためファイル名ベースで採番対象集合を構築する（IR のファイル名形式 IR-{NNN}-{slug}.md の slug 部に対応した正規表現を用いる）。IR は Consumer 配布対象外のため、採番スクリプトは配布スキルには置かず `repo-agentdev-integrity/scripts/` に置く。IR ファイルの新規作成時（自己ホスト開発環境）に当該スクリプトを bash 経由で呼び出す。

分割・付け替えに伴う採番のみの付け替えでは、ユーザー裁定による番号指定を例外として許容する。例外採番は REQ 本文の該当行にユーザー裁定の記録を伴う。決定的採番スクリプトによる新規採番は既定経路であり続ける。

### 廃止時の扱い

REQ、Decision、IR を廃止した場合、当該識別子は再利用しない。
廃止済みファイルは物理削除する（履歴参照は Git ログが原本である）。

再利用しない不変条件は、「新規採番」の採番対象集合が到達可能な Git 履歴で使用されたことのある番号を含むことにより担保する。廃止識別子の再利用禁止の担保または履歴保存を目的とする tombstone ファイル等、現行実定義以外の保持体は設けない。要件行 ID の既知欠番の現状態の記録は「要件行の欠番の記録」節が担い、本項の保持体には該当しない。

### 要件行の欠番の記録

要件行の取り消し・移管で生じた行連番の欠番は埋めず、本節の表に記録する。本表は現行実定義が持つ既知欠番の現状態の記録であり、取り消しの理由、日付、一時的な判断や保留の記述を含まない（履歴は Git ログが唯一の原本である）。本表は網羅的な旧新対応表ではなく、行の対応の詳細は各 REQ の本文内メタデータと Git 履歴で確認する。REQ、Decision、IR のファイル単位の識別子は「廃止時の扱い」のとおり保持体を設けない。行 ID の採番方法と形式の詳細は `agentdev-req-file-manager` が所有する。要件行を取り消す Definition 変更は、同一変更内で本表へ欠番を追記する。

| 親REQ番号 | 欠番行番号 | 引き継ぎ先の行の所在 |
|---|---|---|
| 101 | 005 | 同一親の行 003 |
| 010 | 011 | 同一親の行 078 |
| 010 | 059 | なし |
| 059 | 002 | 同一親の行 001 |
| 059 | 003 | なし |
| 061 | 037 | なし |
| 051 | 001 | なし |
| 051 | 002 | なし |
| 051 | 005 | REQ-010 の行 064 |
| 051 | 006 | REQ-010 の行 064 |
| 051 | 007 | なし |
| 051 | 008 | なし |
| 051 | 009 | REQ-010 の行 069 |
| 099 | 025 | なし |
| 099 | 032 | 同一親の行 035 |
| 099 | 033 | なし |
| 099 | 041 | なし |
| 103 | 002 | なし |
| 103 | 003 | なし |
| 103 | 004 | なし |
| 103 | 005 | なし |
| 103 | 006 | なし |
| 103 | 007 | なし |
| 103 | 008 | なし |
| 103 | 009 | なし |
| 103 | 010 | なし |
| 103 | 011 | なし |
| 103 | 012 | なし |
| 111 | 027 | なし |
| 111 | 028 | なし |
| 001 | 027 | REQ-036 の行 025 |

### 採番ミスの是正

採番ミス（重複、飛び越し、誤桁数）を検出した場合、ファイル名と frontmatter `id` を一致させる方向で是正する。

`docs/requirements/INDEX.md`、`docs/decisions/INDEX.md`、`docs/designs/integrity/integrity-rule-catalog.md` の各索引は実体と一致するよう、新規採番、廃止、是正の都度更新する。

### 改番時の扱い

既存識別子を改番する場合は、`docs/` 内の要件行 ID と本文参照、README 索引、traceability sidecar、inline ADF-COVERS 宣言、`.agentdev/extensions/skills/*.yaml` の現行参照を新 ID に更新し、`docs/reports/` にある歴史的な旧 ID 参照は変更しない。

## 正規所有者と参照関係

| 主張 | 正規所有者 | 参照方向 |
|------|-----------|----------|
| REQ/Decision/IR の採番規則 | 本 Design | 各 SKILL（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`repo-agentdev-integrity`）は本 Design を参照 |
| 決定的採番スクリプトの I/O 契約 | `agentdev-req-file-manager` SKILL（Scripts セクション） | 本 Design は概要のみ言及、実装詳細は参照しない |
| 索引類の記載と実体の整合 | 本 Design（手動更新の宣言） | 各索引は新規採番、廃止、是正の都度実体と一致させる |

## 関連情報

- 関連 REQ: REQ-001（文書・REQ 管理基準）、REQ-004（要件定義・保存）
- 関連 Design: `docs/designs/foundations/patterns.md`（文書フォーマット規約）
- 関連 SKILL: `agentdev-req-file-manager`、`agentdev-decision-file-manager`
- 関連 SKILL（IR 採番）: `repo-agentdev-integrity`（`scripts/` の `alloc-ir-number.ts`。IR は Consumer 配布対象外のため配布スキルには置かない）

## 現行 Decision の識別子と配置

現行の Decision は `DEC-NNN` 識別子を使用し、`docs/decisions/` に配置する。旧 `ADR-NNN` から移行した Decision は、旧識別子と番号部が1対1で対応する（DEC-009）。
Decision の採番には `alloc-decision-number.ts` を使用する。スクリプト名が変わる場合は本 Design の参照も更新する。
過去の `v2:ADR-*` 番号帯は参照解決のため維持し、`v2:DEC-*` は生成しない。
