---
title: ドラフトアーティファクト契約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# ドラフトアーティファクト契約（REQ-008-001〜139）

> 本ファイルは ../artifact-contracts.md（アーティファクト契約）から分離したドラフトアーティファクト契約の詳細である。契約の位置づけと適用範囲は親 Design を正とする。


`.agentdev/drafts/` 配下の中間成果物（draft file）の契約を定義する。
draft file は原本アーティファクト（REQ/Decision/Design/RU）ではなく、コマンド間で受け渡す中間成果物である（REQ-008-001-128）。

### 作業用途ファイルの分離（組立・検査の一時領域）

req-define の組立・検査作業の中間生成物（抽出本文、組立部品、検査用データ、実行ごとの専用スクリプト）は正規ドラフトではない。`.agentdev/drafts/` にはドラフト種別レジストリに登録されたドラフトだけを配置し、作業用途のファイルを配置しない。一時領域の配置先・権限・寿命の規律は req-define command Design（「調査委譲の全文機械抽出・安全な書込み・独立作業の並列化」節）が所有し、正常終了時に削除し、中断時の扱いは同 Design に従う。組立入力を新しい正式ハンドオフ種別へ昇格させない（局所修正・追記の組立入力はドラフト種別の変更としない）。

### ドラフト種別レジストリ（Draft Type Registry）

各 draft type（ドラフト種別）はレジストリ側で生成元（producer）、許可消費元（allowed consumers）、ライフサイクルを定義する（REQ-008-003, REQ-008-005）。
個別 draft file の frontmatter にはこれらを記述せず、レジストリを唯一の定義源とする。

| draft_type | file pattern | producer | allowed consumers | 位置づけ | lifecycle |
|---|---|---|---|---|---|
| `req_draft` | `.agentdev/drafts/req-draft-{topic}.md` | `req-define` | `case-ready`, `case-revise`, `case-open` | 保存前の要件ドラフト | case-ready 成功後に削除（blocked / failed / 中断時は保持） |

標準 draft type は `req_draft` の 1 種のみとする（REQ-008-006）。
`requirements-review-finding` および旧 `skill_review_finding` は標準 draft type に含めない。
Skill/Command 参照妥当性の検出結果は inspect lifecycle（`.agentdev/backlog/inspect/inbox/`、REQ-036-012-151）へ出力する。

### ドラフトファイルフロントマター

`.agentdev/drafts/` 配下の draft file は、以下の frontmatter を基本とする（REQ-008-026）:

```yaml
---
draft_type: req_draft
topic: example-topic
status: draft  # draft_type=req_draft の初期状態（Design status とは無関係）
created_at: 2026-06-14T19:36:47+09:00
---
```

frontmatter の基本フィールドは `draft_type`、`topic`、`status`、`created_at` とし、producer、allowed consumers、lifecycle は registry 側で `draft_type` ごとに定義する（REQ-008-026, REQ-008-005）。

### Command 側 draft_type 検証

各コマンドは、入力 draft の `draft_type` とレジストリ上の許可消費元（allowed consumers）を照合して受理可否を判定する（REQ-008-007, REQ-008-005）。

| command | 受け付ける draft_type |
|---|---|
| `case-ready` | `req_draft` |
| `case-revise` | `req_draft` |
| `case-open` | `req_draft` |

### inspect-skills 副作用境界

`inspect-skills` は検査対象（Command/Skill 定義ファイル）を直接修正しない診断コマンドとする。
許可される副作用は `.agentdev/backlog/inspect/inbox/inspect-skills-finding-*.md` の生成、および `.agentdev/backlog/inspect/` 配下の git 永続化（commit / push）のみとし、それ以外の原本文書変更、REQ/Decision/Design 変更、Command/Skill/Template/Script 変更、RU 保存、Issue 作成、PR 作成、許可範囲外の commit/push を行わない（inspect lifecycle、REQ-036-012-151、REQ-010-007）。
最終判断（promote / defer / reject）は `inspect-promote` が行う。
検出事項（inspect finding）は `inspect-promote` による promote/defer/reject ライフサイクルの対象となる。

### req_draft consumer 4 集合

req_draft（`.agentdev/drafts/req-draft-{topic}.md`）の consumer 境界を次の 4 集合で確定する（REQ-008）。
draft type registry の allowed consumers 列、REQ-008、document-model の req_draft 説明、各 command 実体から抽出した 4 集合がすべて一致すること。

| 集合 | 要素 | 役割 |
|---|---|---|
| producer | `{req-define}` | req_draft を生成する唯一の command |
| direct consumer | `{case-open, case-ready, case-revise}` | req_draft を主入力として消費し、REQ/Decision/Design/Issue を生成・確定する command 群 |
| orchestration pre-reader | `{case-auto}` | case-open 前だけ req_draft を読み、後続工程の orchestration 入力とする command |
| invalid post-case reader | `{case-auto, case-run, case-close}` | case-ready 成功後に req_draft を参照してはならない command 群 |

#### case-ready 成功後の SSoT 遷移

- case-open 成功後も req_draft は保持され、case-ready が Definition 確定の入力として消費する
- case-ready 成功後は Root Case Issue と確定済み canonical Definition を SSoT とし、req_draft は削除される（blocked / failed / 中断時は保持。REQ-008-010, REQ-008-011）
- case-auto は case-open 以降の停止、再開、完了処理を Issue と実行構造（execution contract）だけで成立させる
- case-run、case-close は case-ready 成功後に req_draft を参照しない
- draft type registry の allowed consumers 列は `{case-open, case-ready, case-revise}` とする（REQ/Decision 保存と Design 保存を case-ready / case-revise の Definition 保存内部責務として統合した構成に対応）
