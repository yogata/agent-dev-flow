---
name: agentdev-learning-capture
description: Agent-first extraction and capture of learnings from problems autonomously detected/avoided/corrected. Covers CI failures, template deviations, gh/git workarounds, reopen causes, and implementation errors. USE FOR: case-close post-processing, post-incident capture, workflow deviation detection. DO NOT USE FOR: general note-taking, documentation generation, Decision/REQ/spec creation.
---

# `agentdev-learning-capture`

会話中にエージェントが自律的に検知、回避、修正した問題のうち、構造的欠陥または再現性のある事象から学びを抽出し、ユーザー承認なしで `.agentdev/backlog/learning/inbox/` に蓄積するスキルである。

## 入力

- エージェントが実際に検知、回避、修正した問題の観測事実（セッションコンテキスト）

## 出力

- `.agentdev/backlog/learning/inbox/` への1トピック1ファイル形式エントリ保存、ユーザーへの保存通知

## 副作用

- `.agentdev/backlog/learning/inbox/` 配下への1トピック1ファイル（`YYYY-MM-DD-<slug>.md`）の保存を行う
- **git永続化（commit/push）は呼出元コマンドの責務**。本スキル内で `git add`/ `git commit`/ `git push` を実行してはならない
- `deferred/` は参照・作成しない（learning-promote workflow（backlog-auto stage 2 駆動）のみが管理）

## 常に守る不変条件

- **エージェント主体**: エージェントが学びを検知、抽出し、ユーザー承認なしで自律的に inbox/ に蓄積する。蓄積後に内容を通知するが、承認や却下は求めない
- **実観測ベース**: エージェントが実際に観測した事象に基づいて学び候補を抽出する。推測のみのエントリは保存しない。重複は気にしない（統合は promote が行う）
- **保存対象の絞り込み**: 保存対象は構造的欠陥または再現性のある事象に限定する。LLM の確率的な見落とし・手順抜け・単発の環境揺らぎ等の単発の確率的ミスは蓄積しない。一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は蓄積しない（Delta-Only の入口フィルタ）。ADF 固有の契約や境界に起因する構造的欠陥または再現性のある事象のみを蓄積対象とする。入口での絞り込みは capture 段の判断であり、絞り込み後の詳細評価は promote に委ねる
- **13フィールド完備**: 基準テンプレート（`references/capture-entry-template.md`）に従い全13フィールドを必ず含める。推論でフォーマットを組み立てず、テンプレートから取得する
- **Decision/REQ/spec反映判断を行わない**: 影響の記録まで。実際のDecision/REQ/spec更新、昇格判断は別スキルの責務
- **intake item を作成しない**: 学びの抽出過程で具体的な修正対象が残る場合は intake pipeline（`agentdev-intake-pipeline` スキル）に委ねる

## いつトリガーするか

以下のタイミングでこのスキルを検討する:

- case-auto 内部 lifecycle 段階 case-close の実行中
- バグを修正したとき
- 調査が完了し、原因が判明したとき
- CI/CDパイプラインが失敗したとき
- テンプレートや仕様からの逸脱を修正したとき
- gh/git操作でワークアラウンドが必要だったとき
- 実装エラーによりIssue更新が必要になったとき
- エラーの解決策を見つけたとき

主な捕捉対象（CI失敗、テンプレート逸脱、gh/gitワークアラウンド、リオープン原因、実装エラー、自律回避/修正）の具体例は `references/example.md` 参照。

## Prerequisites

学びの保存先: `.agentdev/backlog/learning/inbox/`（最新の学び。常にここに追加）。
学び1件ごとに `.agentdev/backlog/learning/inbox/` 配下へ1ファイル（`YYYY-MM-DD-<slug>.md`、frontmatter 4フィールド `id`/`created_at`/`source`/`status`、本文は13フィールド形式）として保存する。

## 禁止事項

- **ユーザーに学びの有無を問わない**（「学びはありましたか？」「何か学びはありますか？」等の問いかけは禁止。エージェントが自ら判断する）
- **ユーザーに学びの内容の入力を促さない**（「学びの内容を入力してください」「学びを教えてください」等の要求は禁止。エージェントが学びを生成して提示する）
- **Decision/REQ/spec反映判断を行わない**（影響の記録まで。実際のDecision/REQ/spec更新は別スキルの責務）
- **昇格判断を行わない**（学びをスキルやコマンドに昇格すべきかの判断は learning-promote workflow（backlog-auto stage 2 駆動）の責務）
- **複雑なロジックを使わない**（シンプルな1ファイル書き出しのみ）
- **intake item を作成しない**（学びの抽出過程で具体的な修正対象が残る場合は、intake pipeline（`agentdev-intake-pipeline` スキル）に委ねる。learning capture は intake item を作成しない）

## 観測の分割ルール（split rule）

単一の観測から learning 内容と intake 内容の両方が得られる場合、以下の split rule に従い別々の artifact に分離する:

| 内容の性質 | 向け先 | 理由 |
|---|---|---|
| 具体的な修正対象（積み残し作業候補、バグ、設定不備等） | intake item（`agentdev-intake-pipeline` スキル） | 具体的作業は intake pipeline が管理 |
| 再発防止知見（予防策、判断基準、運用ルール等） | learning item（`inbox/` 1ファイル） | 知見の蓄積、昇華は learning pipeline が管理 |
| 両方含まれる | 両方に分割してそれぞれ出力 | 1観測 = 最大1 learning item + 1 intake item |

learning は「改善提案そのもの」ではなく「改善提案へ昇華されうる再発防止知見」である。
単一の観測が同時に learning item と intake item の両方を生み出す場合、本スキルは learning item のみを生成し、intake item の生成は intake pipeline（`agentdev-intake-pipeline` スキル）に委ねる。
1つの観測から得られた知見を単一エントリに混在させてはならない（capture-boundaries.md の split rule に準拠）。

## 計測前提を含む記録の baseline 明記（採番時点）

テスト結果・検査件数・fail 数・計測値等の計測前提を含む学びを記録する場合は、採番（記録作成）時点の baseline を問題事象または根本原因の記述に明記する。明記する要素は、計測対象の commit hash（またはタグ）、計測日時、計測範囲（実行コマンドと対象）である。契約の正は delegation-contracts Designdelegation-types-and-constraints.md「委譲制約」の着手時再計測前置条項であり、本明記は learning 記録から起票された子 Issue が着手時に起票前提の陳腐化を判定できる材料を確保する記録側の運用である。baseline 未明記の計測前提は、着手時再計測を前置しない限り陳腐化判定材料として成立しない。

## reference選択表

通常経路で全 reference を無条件読込しない。
必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| 13フィールド形式の基準テンプレートの取得、各フィールドの記述レベルガイドラインが必要な場合 | [references/capture-entry-template.md](references/capture-entry-template.md) |
| 主な捕捉対象カテゴリの具体例、学び抽出から通知までの手順実例（シナリオ1/2）、ヒントが必要な場合 | [references/example.md](references/example.md) |
| pipeline 全体像（capture → promote）の3層フロー実例が必要な場合 | [references/pipeline-example.md](references/pipeline-example.md) |

## See Also

- **agentdev-learning-pipeline**: learning pipeline（capture → promote）の共通知識、schema、処分区分
