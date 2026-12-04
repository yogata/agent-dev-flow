---
name: agentdev-learning-pipeline
description: Learning pipeline（capture → promote）の共通知識。inbox entry schema、問題クラス分類基準、意味評価の方針、evaluation-report schema、処分区分、採用済み成果物スキーマ、prune 方針、各層の責任分界を定義する。USE FOR: learning-promote の実行時参照、learning pipeline の拡張・変更時の基準確認。DO NOT USE FOR: 学びの検知・抽出・inbox.md 蓄積（capture 専用スキルの責務）、一般的なコマンド作成。
---

# `agentdev-learning-pipeline`

learning pipeline（capture → promote）の共通知識ベースである。
schema、分類基準、意味評価の方針、prune 方針、責任分界を定義し、learning-promote が参照する。

## パイプライン概要

```
capture → inbox.md → promote（内部分析フェーズ + 昇華判定フェーズ） → promoted/
```

- **capture**（`agentdev-learning-capture` skill）: エージェント主体で学びを検知、抽出、inbox.md に自律蓄積
- **promote**（learning-promote command）: 問題クラス分類、多軸評価（評価根拠の意味記述）、evaluation-report 生成、inbox→deferred 移動、昇華判定、採用済み成果物の生成、prune を一括実行

## 継続コラボレーションループにおける位置づけ

本 pipeline は継続コラボレーションループ（`<workflows/collaboration-loop>` Design）の Learning 段の知識ベースである。
Learning 評価結果は 7 系統へ振り分けられる。7 系統はループ全体の集計ビュー（最終振り分け先）であり、本 skill が定義する処分区分（learning-promote の局所判定）とは別の軸である。
7 系統・処分区分・8 寿命の三方対応表は本 skill の処分区分スキーマ参照ファイルが所有する（正）。
昇華経路（`promoted/` → backlog-review workflow（backlog-auto stage 3 駆動） → `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle）。docs/knowledge/ 直接保存分は RU を経ない）はループの Backlog → req-define 段に接続する。

## 成果物ライフサイクル

**制約**: raw learning item を実行時コマンド/ skill の直接参照対象にしない。
詳細は [artifact-lifecycle.md](references/artifact-lifecycle.md) を参照。

## 責任分界

| 層 | command | 責務 |
|---|---|---|
| capture | `agentdev-learning-capture`（skill） | 検知、抽出、自律蓄積。昇格判断、品質評価は行わない |
| promote | learning-promote（command） | 正規化、問題クラス分類、多軸評価、evaluation-report 生成、inbox のエントリを deferred.md に移動、inbox クリア、廃棄判定、採用済み成果物の生成。deferred.md から staged/ rejected/ duplicate を prune し、deferred/ 未処理/ 再評価対象を保持 |

- learning-promote は本 skill を参照して schema、基準を取得する
- `agentdev-learning-capture` は独立 skill であり本 skill を参照しない
- raw learning item を実行時コマンドで直接読ませない。学びは昇華後に command/ skill/ template/ AGENTS.md/ docs へ組み込んで利用する

## 入力

- `inbox.md`（capture が蓄積した未整理エントリ）、`deferred.md`（保留プールの既存エントリ）

## 出力

- `evaluation-report.md`（毎回上書き）、`promoted/` 配下の採用済み成果物、prune 済みの `deferred.md`、クリア済みの `inbox.md`

## 副作用

- `.agentdev/backlog/learning/` 配下の inbox.md、deferred.md、evaluation-report.md、promoted/ を更新する
- git 永続化（commit/push）は呼出元 command の責務

## 常に守る不変条件

- **無条件の自動REQ化は禁止する**（REQ）。学びは `promoted/` → backlog-review → req-define → case-open → case-ready の昇華経路を経て初めて REQ 化される
- **保留プール維持**: 昇華不能な知見（deferred 判定、情報断片、出現回数少）は `deferred.md` で維持し REQ 化しない（REQ）
- raw learning item を実行時コマンド/ skill の直接参照対象にしない
- Decision 候補分類の前に `agentdev-decision-file-manager` の除外基準（禁止条件フィルタリングゲート）を必須適用する
- `case-run` への直接受け渡しは禁止（`backlog-review` → `req-define` を経由すること）
- **learning-promote は反映先を直接変更しない**: learning 固有の評価責務（学習価値、問題クラス、多軸評価、change_nature、再発条件、docs/knowledge/ 候補判定、重複・陳腐化、保留要否）を維持し、Skill、Command、script 等の具体的な実現先を選ぶ分類・マッピングは行わない。採用済み成果物は、問題、根拠、望ましい状態、制約、既存事実を req-define が変更方針を確定できる自足的な情報として保持する（REQ）
- **Anti-Bloat Gate（昇格の入口フィルタ）**: LLM の確率的な見落とし・手順抜け・単発の環境揺らぎを、プロンプトを変更する昇格の根拠から棄却する。プロンプトを変更する昇格には、構造的欠陥または複数回の再現の証拠を必須とする。世の中の標準仕様・公式ガイド・モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案も同じ入口フィルタで棄却し、ADF 固有の契約と境界の差分のみを採用対象とする。該当するクラスタは処分区分の rejected として処理する（REQ）
- プロンプトへ統制を追加する採用済み成果物は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順で対策を比較し、プロンプトへの注意書きの追加だけを対策とする提案は昇格させない（REQ）
- プロンプトへ制約を追加する採用済み成果物には、既存記述の簡素化・置換によってコンテキストの増大を抑える検討を必須とする（REQ）
- **adversarial-review は原則発動の助言手段（learning-promote、REQ）**: default-on で Step 8-R1（発動条件判定）→ Step 8-R2（review 呼出）を経て発動する。skip 条件該当時は Phase 5 へ従来フローを維持する（skip 条件の品質要件条項と skip 時の従来フロー継続条項）。ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行し、専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない。共通 caller integration 契約（任意性、副作用禁止、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review` が正規所有する（caller 統合共通契約の正規所有条項）。本 skill は learning-promote 固有の候補判断、呼出タイミング、evaluation-report 反映、Step 6 戻しループの実装詳細のみを提供する

## 主要な判断順序

1. schema 正規化（13フィールドへの整列入確認。解析時のみ、元ファイル不変。推測補完はしない）
2. 問題クラス分類（根本原因 + 再発条件 + 予防策が同じ単位）
3. 多軸評価（固定軸・点数採点を設けず、評価根拠を意味記述する）と evaluation-report 生成
4. 禁止条件フィルタリングゲート適用（Decision 候補除外）
5. 処分区分判定（7カテゴリ + duplicate）と既存対策照合（既存事実の整備状況の把握。実現先の選択は行わない）
6. inbox → deferred 原子的移動、prune（staged/rejected/duplicate のみ）、採用済み成果物生成

## reference選択表

通常経路で全 reference を無条件読込しない。
必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| inbox entry の13フィールド schema、正規化ルール、問題クラス分類基準、意味評価の方針、禁止条件フィルタリングゲート、evaluation-report schema が必要な場合 | [references/inbox-and-evaluation-schema.md](references/inbox-and-evaluation-schema.md) |
| 処分区分（7カテゴリ + duplicate）、既存対策照合、採用済み成果物スキーマ、req-define 変更影響分析への情報候補、プロジェクト固有知識の振り分け、prune 方針詳細が必要な場合 | [references/disposition-and-artifact-schema.md](references/disposition-and-artifact-schema.md) |
| learning-promote の Phase ごとの判定ロジック（正規化、分類、多軸評価、廃棄判定、HITL承認）、learning-promote の review 候補判断と内部挿入（Step 8-R1/8-R2、Step 6 戻しループ）を実行する場合 | [references/promote-judgment-logic.md](references/promote-judgment-logic.md) |
| inbox → deferred の原子的移動プロシージャ（追記、検証、クリア）を実行する場合 | [references/deferred-atomic-move-procedure.md](references/deferred-atomic-move-procedure.md) |
| 成果物ライフサイクルの4成果物（inbox.md/ deferred.md/ evaluation-report.md/ promoted/）の役割・性格・Command 間の振る舞いが必要な場合 | [references/artifact-lifecycle.md](references/artifact-lifecycle.md) |
| 採用済み成果物の反映ルート（RU 経由と docs/knowledge/ 直接保存の分岐）が必要な場合 | [references/reflection-routes.md](references/reflection-routes.md) |

## 反映ルート

- `case-run` への直接受け渡しは禁止（`backlog-review` → `req-define` を経由すること）
詳細は [reflection-routes.md](references/reflection-routes.md) を参照。
