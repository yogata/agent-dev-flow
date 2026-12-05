---
name: agentdev-workflow-learning-promote
description: "learning-promote workflow 本体。learning capture 入口と learning pipeline 共通知識を併せ持ち、学びエントリの分類・評価と成果物生成・prune を制御する。USE FOR: 会話経由の learning capture 入口と公開知識節の参照。DO NOT USE FOR: learning-promote workflow 本体の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# learning-promote workflow スキル

learning-promote workflow の実装本体である（backlog-auto stage 2 が Workflow Skill 連携で駆動する内部 workflow）。
`.agentdev/backlog/learning/inbox/` の学びエントリを読み込み、正規化、問題クラス分類、多軸評価、廃棄判定、既存対策確認、自律確定判定（正規契約からの導出または委譲された裁量の範囲で確定できる項目の自律確定）とユーザー判断が必要な項目のみの HITL 承認を経て採用済み成果物を生成する制御構造を所有する。
`.opencode/` への直接配置、直接反映は行わない（反映ルート: promoted → backlog-review workflow（backlog-auto stage 3 駆動） → `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle））。
学びの検知・抽出を行う learning capture 入口と、learning pipeline（capture → promote）の共通知識を公開知識節として併せ持つ（「公開知識節（learning capture 入口と learning pipeline 共通知識）」節）。

learning-promote の呼出元は backlog-auto workflow（stage 2 learning 系統）であり、入出力契約・ガードレールは本スキルと learning-promote Design が所有する（責務3層分化と1:N分割原則、学習パイプライン要件〔知見蓄積・自律確定と HITL 限定・恒久契約候補のみ要件化経路〕）。

## 入力

- backlog-auto stage 2（workflow 連携）から渡される `.agentdev/backlog/learning/inbox/`（必須。未処理の学びエントリ）
- `.agentdev/backlog/learning/deferred/`（任意。過去エントリ参照用の保留プール）

## 出力

- `.agentdev/backlog/learning/evaluation-report.md`（評価レポート、評価根拠中間成果物）
- `.agentdev/backlog/learning/promoted/{category}-{name}.md`（採用済み成果物）
- `.agentdev/backlog/learning/deferred/`（inbox からの移動分を追記、prune 適用）
- `.agentdev/backlog/learning/inbox/`（処理済みエントリファイルの削除）
- 評価サマリ、判定結果、git 永続化結果を含む完了報告

## 副作用

- `.agentdev/backlog/learning/` 配下の inbox/、deferred/、evaluation-report.md、promoted/ の更新
- `.agentdev/backlog/learning/` 配下の変更の commit / push
- 当該 Workflow Skill は worktree root 配下以外を編集しない（learning-promote command の worktree 隔離に従う）


## 公開知識節（learning capture 入口と learning pipeline 共通知識）

本節は公開知識節である（workflow STEP を持たず、宣言的定義と判断基準のみを持つ）。担当する workflow は learning-promote である。他の Workflow Skill と Capability Skill は本節を learning-promote スキルの公開知識として名レベルで参照し、節の内部構造（references/ 配下のファイル、見出し、Step 名）へ依存しない。

### learning capture（学びの入口）

会話中にエージェントが自律的に検知、回避、修正した問題のうち、構造的欠陥または再現性のある事象から学びを抽出し、ユーザー承認なしで `.agentdev/backlog/learning/inbox/` に蓄積する会話経由の入口である。STEP を持たず、宣言的定義と判断基準のみを持つ。

- 入力: エージェントが実際に検知、回避、修正した問題の観測事実（セッションコンテキスト）
- 出力: `.agentdev/backlog/learning/inbox/` への1トピック1ファイル形式エントリ保存、ユーザーへの保存通知
- 副作用: `.agentdev/backlog/learning/inbox/` 配下への1トピック1ファイル（`YYYY-MM-DD-<slug>.md`、frontmatter 4フィールド `id`/`created_at`/`source`/`status`、本文は13フィールド形式）の保存。git永続化（commit/push）は呼出元コマンドの責務であり、learning capture の実行内で `git add`/ `git commit`/ `git push` を実行しない。`deferred/` は参照・作成しない（learning-promote workflow（backlog-auto stage 2 駆動）のみが管理）

#### 常に守る不変条件

- **エージェント主体**: エージェントが学びを検知、抽出し、ユーザー承認なしで自律的に inbox/ に蓄積する。蓄積後に内容を通知するが、承認や却下は求めない
- **実観測ベース**: エージェントが実際に観測した事象に基づいて学び候補を抽出する。推測のみのエントリは保存しない。重複は気にしない（統合は promote が行う）
- **保存対象の絞り込み**: 保存対象は構造的欠陥または再現性のある事象に限定する。LLM の確率的な見落とし・手順抜け・単発の環境揺らぎ等の単発の確率的ミスは蓄積しない。一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は蓄積しない（Delta-Only の入口フィルタ）。ADF 固有の契約や境界に起因する構造的欠陥または再現性のある事象のみを蓄積対象とする。入口での絞り込みは capture 段の判断であり、絞り込み後の詳細評価は promote に委ねる
- **13フィールド完備**: 基準テンプレート（`references/capture-entry-template.md`）に従い全13フィールドを必ず含める。推論でフォーマットを組み立てず、テンプレートから取得する
- **Decision/REQ/spec反映判断を行わない**: 影響の記録まで。実際のDecision/REQ/spec更新、昇格判断は別スキルの責務
- **intake item を作成しない**: 学びの抽出過程で具体的な修正対象が残る場合は intake pipeline（`agentdev-workflow-intake-promote` 公開知識節）に委ねる

#### いつトリガーするか

以下のタイミングで learning capture を検討する:

- case-auto 内部 lifecycle 段階 case-close の実行中
- バグを修正したとき
- 調査が完了し、原因が判明したとき
- CI/CDパイプラインが失敗したとき
- テンプレートや仕様からの逸脱を修正したとき
- gh/git操作でワークアラウンドが必要だったとき
- 実装エラーによりIssue更新が必要になったとき
- エラーの解決策を見つけたとき

主な捕捉対象（CI失敗、テンプレート逸脱、gh/gitワークアラウンド、リオープン原因、実装エラー、自律回避/修正）の具体例は `references/example.md` 参照。

#### 禁止事項

- **ユーザーに学びの有無を問わない**（「学びはありましたか？」「何か学びはありますか？」等の問いかけは禁止。エージェントが自ら判断する）
- **ユーザーに学びの内容の入力を促さない**（「学びの内容を入力してください」「学びを教えてください」等の要求は禁止。エージェントが学びを生成して提示する）
- **Decision/REQ/spec反映判断を行わない**（影響の記録まで。実際のDecision/REQ/spec更新は別スキルの責務）
- **昇格判断を行わない**（学びをスキルやコマンドに昇格すべきかの判断は learning-promote workflow（backlog-auto stage 2 駆動）の責務）
- **複雑なロジックを使わない**（シンプルな1ファイル書き出しのみ）
- **intake item を作成しない**（学びの抽出過程で具体的な修正対象が残る場合は、intake pipeline（`agentdev-workflow-intake-promote` 公開知識節）に委ねる。learning capture は intake item を作成しない）

#### 観測の分割ルール（split rule）

単一の観測から learning 内容と intake 内容の両方が得られる場合、以下の split rule に従い別々の artifact に分離する:

| 内容の性質 | 向け先 | 理由 |
|---|---|---|
| 具体的な修正対象（積み残し作業候補、バグ、設定不備等） | intake item（`agentdev-workflow-intake-promote` 公開知識節） | 具体的作業は intake pipeline が管理 |
| 再発防止知見（予防策、判断基準、運用ルール等） | learning item（`inbox/` 1ファイル） | 知見の蓄積、昇華は learning pipeline が管理 |
| 両方含まれる | 両方に分割してそれぞれ出力 | 1観測 = 最大1 learning item + 1 intake item |

learning は「改善提案そのもの」ではなく「改善提案へ昇華されうる再発防止知見」である。
単一の観測が同時に learning item と intake item の両方を生み出す場合、learning capture は learning item のみを生成し、intake item の生成は intake pipeline（`agentdev-workflow-intake-promote` 公開知識節）に委ねる。
1つの観測から得られた知見を単一エントリに混在させてはならない（capture-boundaries.md の split rule に準拠）。

#### 計測前提を含む記録の baseline 明記（採番時点）

テスト結果・検査件数・fail 数・計測値等の計測前提を含む学びを記録する場合は、採番（記録作成）時点の baseline を問題事象または根本原因の記述に明記する。明記する要素は、計測対象の commit hash（またはタグ）、計測日時、計測範囲（実行コマンドと対象）である。契約の正は delegation-contracts Designdelegation-types-and-constraints.md「委譲制約」の着手時再計測前置条項であり、本明記は learning 記録から起票された子 Issue が着手時に起票前提の陳腐化を判定できる材料を確保する記録側の運用である。baseline 未明記の計測前提は、着手時再計測を前置しない限り陳腐化判定材料として成立しない。

#### 詳細 reference

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| 13フィールド形式の基準テンプレートの取得、各フィールドの記述レベルガイドラインが必要な場合 | [references/capture-entry-template.md](references/capture-entry-template.md) |
| 主な捕捉対象カテゴリの具体例、学び抽出から通知までの手順実例（シナリオ1/2）、ヒントが必要な場合 | [references/example.md](references/example.md) |
| pipeline 全体像（capture → promote）の3層フロー実例が必要な場合 | [references/pipeline-example.md](references/pipeline-example.md) |

### learning pipeline 共通知識（capture → promote）

learning pipeline（capture → promote）の共通知識ベースである。schema、分類基準、意味評価の方針、prune 方針、責任分界を宣言し、learning-promote が参照する。

#### パイプライン概要

```
capture → inbox.md → promote（内部分析フェーズ + 昇華判定フェーズ） → promoted/
```

- **capture**（learning capture 入口）: エージェント主体で学びを検知、抽出、inbox.md に自律蓄積
- **promote**（learning-promote command）: 問題クラス分類、多軸評価（評価根拠の意味記述）、evaluation-report 生成、inbox→deferred 移動、昇華判定、採用済み成果物の生成、prune を一括実行

#### 成果物ライフサイクル

**制約**: raw learning item を実行時コマンド/ skill の直接参照対象にしない。
詳細は [artifact-lifecycle.md](references/artifact-lifecycle.md) を参照。

#### 責任分界

| 層 | command | 責務 |
|---|---|---|
| capture | learning capture 入口 | 検知、抽出、自律蓄積。昇格判断、品質評価は行わない |
| promote | learning-promote（command） | 正規化、問題クラス分類、多軸評価、evaluation-report 生成、inbox のエントリを deferred.md に移動、inbox クリア、廃棄判定、採用済み成果物の生成。deferred.md から staged/ rejected/ duplicate を prune し、deferred/ 未処理/ 再評価対象を保持 |

- learning-promote は本節を参照して schema、基準を取得する
- learning capture 入口は昇格判断、品質評価を行わない
- raw learning item を実行時コマンドで直接読ませない。学びは昇華後に command/ skill/ template/ AGENTS.md/ docs へ組み込んで利用する

#### 常に守る不変条件

- raw learning item を実行時コマンド/ skill の直接参照対象にしない
- Decision 候補分類の前に `agentdev-decision-file-manager` の除外基準（禁止条件フィルタリングゲート）を必須適用する
- **learning-promote は反映先を直接変更しない**: learning 固有の評価責務（学習価値、問題クラス、多軸評価、change_nature、再発条件、docs/knowledge/ 候補判定、重複・陳腐化、保留要否）を維持し、Skill、Command、script 等の具体的な実現先を選ぶ分類・マッピングは行わない。採用済み成果物は、問題、根拠、望ましい状態、制約、既存事実を req-define が変更方針を確定できる自足的な情報として保持する（REQ）
- **Anti-Bloat Gate（昇格の入口フィルタ）**: LLM の確率的な見落とし・手順抜け・単発の環境揺らぎを、プロンプトを変更する昇格の根拠から棄却する。プロンプトを変更する昇格には、構造的欠陥または複数回の再現の証拠を必須とする。世の中の標準仕様・公式ガイド・モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案も同じ入口フィルタで棄却し、ADF 固有の契約と境界の差分のみを採用対象とする。該当するクラスタは処分区分の rejected として処理する（REQ）
- プロンプトへ統制を追加する採用済み成果物は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順で対策を比較し、プロンプトへの注意書きの追加だけを対策とする提案は昇格させない（REQ）
- プロンプトへ制約を追加する採用済み成果物には、既存記述の簡素化・置換によってコンテキストの増大を抑える検討を必須とする（REQ）
- **adversarial-review は原則発動の助言手段（learning-promote）**: default-on で発動し、skip 条件該当時は従来フローを維持する。ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行し、専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない。共通 caller integration 契約（任意性、副作用禁止、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review` が正規所有する。learning-promote 固有の候補判断、呼出タイミング、evaluation-report 反映、Step 6 戻しループの実装詳細は references/promote-judgment-logic.md が所有する

無条件の自動REQ化禁止、保留プール維持、prune 対象、直接反映禁止の各契約は本 SKILL.md の「共通制約」節が正とするため本節では繰り返さない。

#### 主要な判断順序

1. schema 正規化（13フィールドへの整列入確認。解析時のみ、元ファイル不変。推測補完はしない）
2. 問題クラス分類（根本原因 + 再発条件 + 予防策が同じ単位）
3. 多軸評価（固定軸・点数採点を設けず、評価根拠を意味記述する）と evaluation-report 生成
4. 禁止条件フィルタリングゲート適用（Decision 候補除外）
5. 処分区分判定（7カテゴリ + duplicate）と既存対策照合（既存事実の整備状況の把握。実現先の選択は行わない）
6. inbox → deferred 原子的移動、prune（staged/rejected/duplicate のみ）、採用済み成果物生成

#### 詳細 reference

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| inbox entry の13フィールド schema、正規化ルール、問題クラス分類基準、意味評価の方針、禁止条件フィルタリングゲート、evaluation-report schema が必要な場合 | [references/inbox-and-evaluation-schema.md](references/inbox-and-evaluation-schema.md) |
| 処分区分（7カテゴリ + duplicate）、既存対策照合、採用済み成果物スキーマ、req-define 変更影響分析への情報候補、プロジェクト固有知識の振り分け、prune 方針詳細が必要な場合 | [references/disposition-and-artifact-schema.md](references/disposition-and-artifact-schema.md) |
| learning-promote の Phase ごとの判定ロジック（正規化、分類、多軸評価、廃棄判定、HITL承認）、learning-promote の review 候補判断と内部挿入（Step 8-R1/8-R2、Step 6 戻しループ）を実行する場合 | [references/promote-judgment-logic.md](references/promote-judgment-logic.md) |
| inbox → deferred の原子的移動プロシージャ（追記、検証、クリア）を実行する場合 | [references/deferred-atomic-move-procedure.md](references/deferred-atomic-move-procedure.md) |
| 成果物ライフサイクルの4成果物（inbox.md/ deferred.md/ evaluation-report.md/ promoted/）の役割・性格・Command 間の振る舞いが必要な場合 | [references/artifact-lifecycle.md](references/artifact-lifecycle.md) |
| 採用済み成果物の反映ルート（RU 経由と docs/knowledge/ 直接保存の分岐）が必要な場合 | [references/reflection-routes.md](references/reflection-routes.md) |

## 制御平面（STEP 一覧）と再開プロトコルの分割先

制御平面（STEP 一覧）と再開プロトコル（永続状態による再開）、current STEP 再構成規則は references/control-plane-and-resume.md を参照する。

### STEP 間の依存と分岐

- **正常経路**: STEP-1 → STEP-2 → STEP-3 → STEP-4（skip 条件該当時は省略）→ STEP-5 → STEP-6 → STEP-7
- **inbox/ 空または不在**: STEP-1 で終了（不在時はエラー終了）。HITL を発生させない
- **unresolved 残存時**: STEP-5（判定確定）、STEP-6（deferred 移動、prune、commit/push）等の不可逆処理へ進まない
詳細は [step-dependencies.md](references/step-dependencies.md) を参照。

## 継続コラボレーションループにおける位置づけ

本 workflow は継続コラボレーションループ（`<workflows/collaboration-loop>` Design）の Learning 段の実現手段である。
STEP-3 の処分区分判定（7カテゴリ + duplicate）は learning-promote の局所判定であり、Learning 評価結果の 7 系統（ループ全体の集計ビュー・最終振り分け先）とは別の軸である。
7 系統・処分区分・8 寿命の三方対応表は本スキルの公開知識節（learning pipeline 共通知識）の処分区分スキーマ参照ファイルが所有する（正）。

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する（配布成果物の skill 名レベル参照契約）。

- learning capture 入口と learning pipeline 共通知識（inbox entry schema、正規化ルール、問題クラス分類基準、意味評価の方針（多軸評価の評価根拠の意味記述）、evaluation-report schema、処分区分（7カテゴリ + duplicate）、既存対策照合、採用済み成果物スキーマ、prune 方針、deferred 移動の原子的操作契約）は Capability Skill ではなく本スキルの公開知識節が所有する
- `agentdev-adversarial-review`: learning-promote の review 呼出（共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review`。caller 統合共通契約の正規所有条項）
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ（並列実行安全ステージング、構造化エラー形式）
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）

## 共通制約

- **無条件の自動REQ化禁止**: 学びを直接 REQ 化しない。恒久契約（REQ/Decision/Design）への昇華可能性を STEP-3 で評価し、昇華可能なもののみ `promoted/` へ出力する。学びは昇華（`promoted/` → backlog-review workflow（backlog-auto stage 3 駆動） → `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle））を経て初めて REQ 化される
- **保留プール維持**: 昇華不能な知見（deferred 判定、情報が断片的、出現回数が少ない等）は `deferred/` の保留プールで維持し、REQ 化しない。`deferred/` は deferred カテゴリのエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の保留プール（living pool）である（learning pipeline 要件の保留プール維持条項）。終端保管ではなく、次回実行時に再評価の対象となる
- **自律確定と HITL フォールバック**: 問題クラス分類、多軸評価、廃棄判定、昇華可能性、既存対策との関係の評価（STEP-2〜STEP-4）を経て、取得可能な根拠で処置を正規契約からの導出または委譲された裁量の範囲で確定できる項目はユーザー承認なしで確定し、人間判断への引き上げ条件（判断確定の境界を定める ADF 判断アーキテクチャ要件、`<foundations/responsibility-boundaries>` Design「人間判断への引き上げ条件」節）に該当する項目のみ HITL 対象とする（learning 分類確定契約の自律確定と HITL 限定条項）。自律確定はユーザー承認の擬制ではなく、モデルの自己申告による確信度や固定パーセンテージのみで可否を判定しない。自律確定可否の判定基準（人間判断への引き上げ条件、promote 系への適用）は横断契約Design `<foundations/responsibility-boundaries>`「HITL 判断確定原則」節が集約所有し、本スキルは判定表を複製しない（extension 経由で解決）。deferred・未処理項目を自動削除しない既存の安全境界は自律確定によって迂回しない。自律確定項目の証跡（判定結果、主要根拠、HITL 不要理由）は evaluation-report.md 等の既存成果物を優先利用し、新規永続成果物を必須としない
- **prune 対象**: staged（採用済み成果物生成済み）/ rejected / duplicate のエントリのみ。deferred / 未処理のエントリは残す。staged エントリ除去時に採用済み成果物の「元learning item/ 根拠」セクションに証拠を保存する。STEP-5 の判定確定（自律確定またはユーザー承認）と同時に prune も承認済みとみなし、追加確認なしで削除する
- **直接反映禁止**: 採用済み成果物は `.agentdev/backlog/learning/promoted/` のみに生成する。`.opencode/` 直接書込、`case-run` への直接受け渡しは禁止（backlog-review workflow（backlog-auto stage 3 駆動） 経由のみ）
- **evaluation-report.md**: 本 workflow が生成、管理する（外部コマンドの事前生成に依存しない）。毎回上書きされ長期履歴ではない
- **破壊的変更の明示承認**: inbox 配下ファイルの一括削除、大量エントリ一括削除等は STEP-5 の確定（自律確定を含む）とは別に明示承認を維持する
- **git 永続化**: `git add` は `.agentdev/backlog/learning/` 配下のみを対象とする（明示パス、`git commit -- <paths>` の --only pathspec 形式）。`.agentdev/` 全体の一括スコープ、スイープ操作は禁止。commit message は `chore(agentdev): promote learning findings`。変更なし時は commit/push せず「変更なし」と報告。push 失敗時は構造化エラー形式で停止（完了扱いにしない）
- **実行前同期**: `git pull --ff-only` 失敗時は共通 template（`.opencode/commands/agentdev/templates/common/git-error-messages.md`）の該当形式で表示して停止する（自動解消しない）
- **完了報告**: template は `.opencode/commands/agentdev/templates/learning-promote/standard.md` に従う。評価サマリ、判定結果（promote/defer/reject/duplicate 件数）、後続ルート（backlog-review workflow（backlog-auto stage 3 駆動））、git 永続化結果を含める

## See Also

- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 固有契約の正規所有者
- **`<foundations/durable-state-and-recovery>` Design**: STEP reference 構造、resume point
- **`<foundations/durable-state-and-recovery>` Design**: 永続状態の優先順位、current STEP 再構成
- **Command / Workflow Skill / Capability Skill 責務3層分化と1:N分割原則の Decision**: 責務3層分化の採用記録（docs/decisions/ 配下）
- **STEP resume point と会話記憶非依存の Decision**: STEP resume point 採用の記録（docs/decisions/ 配下）
- **learning-promote command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
