---
title: `learning-capture` Design
status: accepted
created: 2026-06-21
updated: 2026-12-03
---
<!-- ADF-COVERS(implementation): REQ-038-001 -->
<!-- ADF-COVERS(implementation): REQ-127-002 -->
<!-- ADF-COVERS(implementation): REQ-127-003 -->
<!-- ADF-COVERS(implementation): REQ-127-004 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(design): REQ-038-008 -->

# `learning-capture` Design

## 目的

エージェントが自律的に検知、回避、修正した問題のうち、構造的欠陥または再現性のある事象から学びを抽出し、ユーザー承認なしで `.agentdev/backlog/learning/inbox/` に蓄積する。

## 適用対象

- case-close 実行中、バグ修正、CI 失敗、テンプレート逸脱の修正時
- エージェントが学び有無を自律判断する場面

## 提供する判断、操作

- 自律的検知、抽出
- 1トピック1ファイル形式での learning item 生成: 保存先は .agentdev/backlog/learning/inbox/YYYY-MM-DD-<slug>.md
  （命名規則と YAML Frontmatter スキーマ〔id: learn-YYYYMMDD-<slug>、created_at: YYYY-MM-DD、source、
  status: inbox〕は .agentdev/backlog/intake/inbox/ と同一構造とする）。ファイル本文は13フィールド形式
  （問題事象、発生局面、検知方法、根本原因、自律対応内容、ユーザー確認有無、Decision/REQ/spec 影響、
  横展開観点、再発条件、予防策候補、想定反映先、関連、タグ）を保持する
- Split Rule（learning vs intake 分離）
- 保存対象の絞り込み（構造的欠陥または再現性のある事象のみ。単発の確率的ミスは蓄積しない）
- Delta-Only の入口フィルタ（一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は蓄積しない。ADF 固有の契約や境界に起因する構造的欠陥または再現性のある事象のみを蓄積する）
- 閾値チェック（inbox ディレクトリ内の item 15件以上で promote 提案）


## 参照する references

- `references/capture-guide.md`（「13フィールド schema の基準テンプレート」節）
- `references/capture-guide.md`（「主な捕捉対象」「シナリオ実例」「学び抽出から通知までの手順」「ヒント」節）

## 現在の動作

- ユーザー承認なしで `inbox/` に追記
- git 永続化は呼出元 command（case-ready / case-revise / case-open / case-close）の責務（後述「呼出元 command 契約」参照）
- 実観測ベース（実際に検知、回避、修正した問題のみ）

- 保存対象は構造的欠陥または再現性のある事象に限定する。LLM の確率的な見落とし・手順抜け・単発の環境揺らぎは保存しない（REQ-038-001）
- 一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は保存しない（Delta-Only の入口フィルタ）

## 呼出元 command 契約

本スキルは、主ワークフロー構成工程 command（case-ready / case-revise / case-open / case-close）から委譲を受ける。
各 command は自工程で実観測した deviation のうち learning 該当分を本スキルへ委譲する。
command は他 command を直接呼び出さず、Skill へ一方向に委譲する（Command→Skill 依存方向、[artifact-contracts.md](../../../responsibilities/artifact-contracts.md)「依存方向」、[capture-boundaries.md](../../../workflows/capture-boundaries.md)「委譲契約（Command→Skill 依存方向）」参照）。

### 呼出元 command と委譲契約の根拠

| 呼出元 command | REQ 根拠 | 委譲対象 |
|---|---|---|
| case-ready / case-revise | REQ-006-106 / REQ-006-107 | Definition 保存 / Design 保存の内部責務実行中に実観測した deviation のうち learning 該当分 |
| case-open | REQ-030-011 | case-open 実行中に実観測した deviation のうち learning 該当分 |
| case-close | REQ-006-105 | case-close 実行中に実観測した deviation のうち learning 該当分（PR 本文から回収した learning 候補を含む） |

`case-run` は `.agentdev/` 直接変更を禁止し PR 本文記録のみを行うため、本スキルへの委譲を行わない（[capture-boundaries.md](../../../workflows/capture-boundaries.md)「各コマンドの capture 責務」参照）。

### 本スキルの責務（呼出元に対する提供）

- 実観測ベースで learning 該当分を判定する（[capture-boundaries.md](../../../workflows/capture-boundaries.md) Split Rule 準拠）
- 13フィールド形式で `inbox/` エントリを生成、追記する
- extraction（知見の分類、抽出）を担う

### 呼出元 command の責務（本スキルが委譲しないもの）

- git 永続化（commit、push）の担当は [capture-boundaries.md](../../../workflows/capture-boundaries.md)「委譲契約（Command→Skill 依存方向）」節に従う。本スキルは候補生成と file 書き込みまでを担い、commit 実行を委譲しない
- 完了報告の `Capture結果` 小節に保存先パス、分類（learning）、保存結果（成功/失敗、件数、コミットハッシュ等）を含める

## 対象外

- 一般的なノートテイク
- 文書生成
- 昇格判断（learning-promote 責務）
- Decision/REQ/spec 作成
- 一般知識の不足を補う説明や一般的な解説の追記（ADF 固有の契約や境界に起因しない学習項目。Delta-Only の入口フィルタ）

## 検証観点

- 実観測ベースか（実際に検知、回避、修正した問題のみ）
- 13フィールドの完備性
- learning と intake の分離遵守（Split Rule）

- 保存対象が構造的欠陥または再現性のある事象に限定されているか（単発の確率的ミスを蓄積していないか）
- 一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目を蓄積していないか（Delta-Only の入口フィルタ）

## See Also

- [learning-pipeline.md](./learning-pipeline.md)
- [workflow-orchestration.md](../../case-run/references/workflow-orchestration.md)
- [../workflows/capture-boundaries.md](../../../workflows/capture-boundaries.md)
- [commands/case-close.md](../../case-close.md)

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: learning evaluation（学び抽出判断）
- **決定的処理委譲先**: なし
- **知識提供**: inbox entry スキーマ・Split Rule
