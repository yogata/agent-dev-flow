---
name: agentdev-workflow-learning-promote
description: "learning-promote workflow 本体。learning pipeline 共通知識を持ち、学びエントリの分類・評価と成果物生成・prune を制御する。USE FOR: 会話経由の learning capture 入口と公開知識節の参照。DO NOT USE FOR: learning-promote workflow 本体の単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# learning-promote workflow スキル

learning-promote workflow の実装本体である（backlog-auto stage 2 が Workflow Skill 連携で駆動する内部 workflow）。
`.agentdev/backlog/learning/inbox/` の学びエントリを読み込み、正規化、問題クラス分類、多軸評価、廃棄判定、既存対策確認、自律確定判定（正規契約からの導出または委譲された裁量の範囲で確定できる項目の自律確定）とユーザー判断が必要な項目のみの HITL 承認を経て採用済み成果物を生成する制御構造を所有する。
`.opencode/` への直接配置、直接反映は行わない（反映ルート: promoted → backlog-review workflow（backlog-auto stage 3 駆動） → `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle））。
学びの検知・抽出を行う learning capture 入口と、learning pipeline（capture → promote）の共通知識を公開知識節として併せ持つ（「公開知識節（learning capture 入口と learning pipeline 共通知識）」節）。

learning-promote の呼出元は backlog-auto workflow（stage 2 learning 系統）であり、入出力契約・ガードレールは本スキルが所有する。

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
- **13フィールド完備**: 基準テンプレート（`references/capture-guide.md` の 13フィールド schema）に従い全13フィールドを必ず含める。推論でフォーマットを組み立てず、テンプレートから取得する
- **Decision/REQ/spec反映判断を行わない**: 影響の記録まで。実際のDecision/REQ/spec更新は別スキルの責務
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

主な捕捉対象（CI失敗、テンプレート逸脱、gh/gitワークアラウンド、リオープン原因、実装エラー、自律回避/修正）の具体例は `references/capture-guide.md` 参照。

#### 禁止事項

- **ユーザーに学びの有無を問わない**（「学びはありましたか？」「何か学びはありますか？」等の問いかけは禁止。エージェントが自ら判断する）
- **ユーザーに学びの内容の入力を促さない**（「学びの内容を入力してください」「学びを教えてください」等の要求は禁止。エージェントが学びを生成して提示する）
- **Decision/REQ/spec反映判断を行わない**（影響の記録まで。実際のDecision/REQ/spec更新は別スキルの責務）
- **昇格判断を行わない**（学びをスキルやコマンドに昇格すべきかの判断は learning-promote workflow（backlog-auto stage 2 駆動）の責務）
- **複雑なロジックを使わない**（シンプルな1ファイル書き出しのみ）
- **intake item を作成しない**（学びの抽出過程で具体的な修正対象が残る場合は、intake pipeline（`agentdev-workflow-intake-promote` 公開知識節）に委ねる。learning capture は intake item を作成しない）
- **スキル Markdown への追記禁止**: 学びの反映先として、スキル定義や参照文書（`SKILL.md`・`references/*.md`）へ手順・注意書き・規制を追記しない。学びの反映先は決定論的チェッカー（コード・テスト・lint）または既存コードのバグ修正に限定する

#### 観測の分割ルール（split rule）

単一の観測から learning 内容と intake 内容の両方が得られる場合、以下の split rule に従い別々の artifact に分離する:

| 内容の性質 | 向け先 | 理由 |
|---|---|---|
| 具体的な修正対象（積み残し作業候補、バグ、設定不備等） | intake item（`agentdev-workflow-intake-promote` 公開知識節） | 具体的作業は intake pipeline が管理 |
| 再発防止知見（予防策、判断基準、運用ルール等） | learning item（`inbox/` 1ファイル） | 知見の蓄積、昇華は learning pipeline が管理 |
| 両方含まれる | 両方に分割してそれぞれ出力 | 1観測 = 最大1 learning item + 1 intake item |

learning は「改善提案そのもの」ではなく「改善提案へ昇華されうる再発防止知見」である。
単一の観測が同時に learning item と intake item の両方を生み出す場合、learning capture は learning item のみを生成し、intake item の生成は intake pipeline（`agentdev-workflow-intake-promote` 公開知識節）に委ねる。
1つの観測から得られた知見を単一エントリに混在させてはならない（capture 境界の split rule に準拠。正は `agentdev-workflow-case-run` の公開知識節）。

#### 計測前提を含む記録の baseline 明記（採番時点）

テスト結果・検査件数・fail 数・計測値等の計測前提を含む学びを記録する場合は、採番（記録作成）時点の baseline を問題事象または根本原因の記述に明記する。明記する要素は、計測対象の commit hash（またはタグ）、計測日時、計測範囲（実行コマンドと対象）である。baseline 未明記の計測前提は、着手時再計測を前置しない限り陳腐化判定材料として成立しない。

#### 詳細 reference

通常経路で全 reference を無条件読込しない。必要な条件に応じて読む reference を選択する。

| 条件 | 読む reference |
|---|---|
| 13フィールド形式の基準テンプレートの取得、フィールド記述ガイドライン、主な捕捉対象カテゴリの具体例、学び抽出から通知までの手順実例、pipeline 全体像の実例が必要な場合 | [references/capture-guide.md](references/capture-guide.md) |

### learning pipeline 共通知識（capture → promote）

learning pipeline（capture → promote）の共通知識ベースである。schema、分類基準、意味評価の方針、prune 方針、責任分界を宣言し、learning-promote が参照する。

#### パイプライン概要

```
capture → inbox/ → promote（内部分析フェーズ + 昇華判定フェーズ） → promoted/
```

- **capture**（learning capture 入口）: エージェント主体で学びを検知、抽出、inbox/ に自律蓄積
- **promote**（learning-promote command）: 問題クラス分類、多軸評価（評価根拠の意味記述）、evaluation-report 生成、inbox→deferred 移動、昇華判定、採用済み成果物の生成、prune を一括実行

#### 成果物ライフサイクル

**制約**: raw learning item を実行時コマンド/ skill の直接参照対象にしない。
詳細は [references/disposition-and-artifacts.md](references/disposition-and-artifacts.md) の「成果物ライフサイクル」節を参照。

#### 責任分界

| 層 | command | 責務 |
|---|---|---|
| capture | learning capture 入口 | 検知、抽出、自律蓄積。昇格判断、品質評価は行わない |
| promote | learning-promote（command） | 正規化、問題クラス分類、多軸評価、evaluation-report 生成、inbox のエントリを deferred/ に移動、処理済み inbox エントリファイルの削除、廃棄判定、採用済み成果物の生成。deferred/ から staged/ rejected/ duplicate を prune し、deferred/ 未処理/ 再評価対象を保持 |

- learning-promote は本節を参照して schema、基準を取得する
- learning capture 入口は昇格判断、品質評価を行わない
- raw learning item を実行時コマンドで直接読ませない。学びは昇華後に command/ skill/ template/ AGENTS.md へ組み込んで利用する

#### 常に守る不変条件

- raw learning item を実行時コマンド/ skill の直接参照対象にしない
- Decision 候補分類の前に `agentdev-decision-file-manager` の除外基準（禁止条件フィルタリングゲート）を必須適用する
- **learning-promote は反映先を直接変更しない**: learning 固有の評価責務（学習価値、問題クラス、多軸評価、change_nature、再発条件、プロジェクト知識領域の候補判定、重複・陳腐化、保留要否）を維持し、Skill、Command、script 等の具体的な実現先を選ぶ分類・マッピングは行わない。採用済み成果物は、問題、根拠、望ましい状態、制約、既存事実を req-define が変更方針を確定できる自足的な情報として保持する
- **Anti-Bloat Gate（昇格の入口フィルタ）**: LLM の確率的な見落とし・手順抜け・単発の環境揺らぎを、プロンプトを変更する昇格の根拠から棄却する。プロンプトを変更する昇格には、構造的欠陥または複数回の再現の証拠を必須とする。世の中の標準仕様・公式ガイド・モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案も同じ入口フィルタで棄却し、ADF 固有の契約と境界の差分のみを採用対象とする。該当するクラスタは処分区分の rejected として処理する
- プロンプトへ統制を追加する採用済み成果物は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順で対策を比較し、プロンプトへの注意書きの追加だけを対策とする提案は昇格させない
- プロンプトへ制約を追加する採用済み成果物には、既存記述の簡素化・置換によってコンテキストの増大を抑える検討を必須とする
- **adversarial-review は原則発動の助言手段（learning-promote）**: default-on で発動し、skip 条件該当時は従来フローを維持する。ユーザーが review の実施を明示的に指示した場合は通常のユーザー指示としてその場で実行し、専用の検出・フラグ・保存・伝播・skip 条件の専用上書き処理を持たない。共通 caller integration 契約（任意性、副作用禁止、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review` が正規所有する。learning-promote 固有の候補判断、呼出タイミング、evaluation-report 反映、evaluation-report 戻しループの実装詳細は references/promote-analysis.md が所有する

無条件の自動REQ化禁止、保留プール維持、prune 対象、直接反映禁止の各契約は本 SKILL.md の「共通制約」節が正とするため本節では繰り返さない。

#### 自律確定と HITL 境界（確定権限 3 分類と引き上げ条件）

promote の判断（問題クラス分類、多軸評価、廃棄判定、昇華可能性、既存対策との関係の評価）は、次の確定権限 3 分類で確定権限を判定する。判断方法（決定的処理・閉じた意味評価・開いた推論）の分類と確定権限の分類は独立である。

| 確定権限 | 判定条件 | learning-promote の典型例 |
|---|---|---|
| 正規契約からの導出 | 既存の REQ、Decision、Design、Issue、合意済み内容から結論を導出できる | 13フィールド schema への正規化、基準テンプレート準拠判定、処分区分判定基準の適用 |
| 委譲された裁量 | 複数の妥当な選択肢が存在しても、確定済みの目的、対象範囲、制約、受け入れ条件、外部契約を変更しない範囲で選択権限が委譲されている | 問題クラスのグループ化粒度、評価観点の選択、既存対策照合の候補選定 |
| 人間に留保された判断 | 新しい目的、価値、優先順位、対象範囲、外部契約、受け入れ条件、恒久規範、既存契約だけでは解決不能な規範間の優先関係を新たに確定する必要がある | 反映先の実現方針の新規確定、破壊的変更の承認、未解決規範矛盾の解消 |

人間判断への引き上げ条件（HITL 対象とする項目の完全な一覧）:

1. ユーザー固有の目的・価値観・優先順位の新規確定を要する事項
2. 正規情報源間の未解決規範矛盾（解決可能な不一致を含まない）
3. 対論型レビューで未解決が維持された本質的争点のうち規範間の優先関係の新規確定を要するもの
4. 要件・仕様の対象範囲、外部契約、受け入れ条件、恒久規範の新規決定
5. 既存の明示的な安全境界が要求する操作の承認

判断の難易度、確信度、評価器間の不一致、結果状態、一意解でないことは引き上げ条件ではない。外部依存の障害（未設定、利用不能、timeout、rate limit、network error、provider error、応答検証失敗等）も引き上げ条件ではなく、障害時は判定未確定として扱い、復旧後に正規再開経路で再実行する。

promote 系操作の共通規律（自律確定、部分自律確定、自律確定はユーザー承認の擬制ではない、保留・未処理の対象を自動削除しない安全境界の維持）の単一原本は `agentdev-workflow-lifecycle` の「共通報告・Decision・自律確定規約（反復規則の単一原本）」節「promote 系操作の自律確定と HITL 境界」小節であり、本節は promote 実行に必要な確定権限の判定表と引き上げ条件を保持する。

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
| STEP-1〜STEP-4（入力読込・正規化、分類、意味評価、廃棄判定、review）の実行手順、inbox entry の正規化ルール、問題クラス分類基準、意味評価の方針、禁止条件フィルタリングゲート、evaluation-report schema が必要な場合 | [references/promote-analysis.md](references/promote-analysis.md) |
| STEP-5〜STEP-7（判定確定、deferred 移動、永続化、完了報告）の実行手順、deferred 移動の原子的操作が必要な場合 | [references/promote-finalize.md](references/promote-finalize.md) |
| 処分区分（7カテゴリ + duplicate）、三方対応表、既存対策照合、採用済み成果物スキーマ、req-define 変更影響分析への情報候補、プロジェクト固有知識の振り分け、prune 方針詳細、成果物ライフサイクル、反映ルートが必要な場合 | [references/disposition-and-artifacts.md](references/disposition-and-artifacts.md) |

## 制御平面（STEP 一覧）と再開プロトコル

learning-promote workflow は次の 7 STEP で構成する。
各 STEP は再開ポイント（resume point）を持ち、会話コンテキストに依存せず、永続状態（inbox/、deferred/、evaluation-report.md、promoted/ の実ファイル状態、分類確定状態）から再開点を再構成する。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | 入力読込・正規化 | inbox/ にエントリ存在 | 正規化済みエントリ群（deferred/ 読込含む） | [references/promote-analysis.md](references/promote-analysis.md) |
| STEP-2 | 評価（分類・意味評価・evaluation-report） | 正規化済みエントリ確定 | 問題クラス分類、多軸評価の評価根拠、evaluation-report.md 生成・更新 | [references/promote-analysis.md](references/promote-analysis.md) |
| STEP-3 | 判定（廃棄判定・既存対策確認） | evaluation-report.md 反映済み | 処分区分判定（7カテゴリ + duplicate）、既存対策照合結果、昇華可能性評価 | [references/promote-analysis.md](references/promote-analysis.md) |
| STEP-4 | review（adversarial-review） | evaluation-report.md に STEP-2/STEP-3 結果反映済み | review 結果反映（evaluation-report 戻しループ含む。skip 時は従来フロー継承） | [references/promote-analysis.md](references/promote-analysis.md) |
| STEP-5 | 判定確定（自律確定・HITL） | STEP-3 完了、STEP-4 skip または反映済み | 判定確定（自律確定分はユーザー承認なし、ユーザー判断必要分はユーザー承認済み。promote/defer/reject/duplicate） | [references/promote-finalize.md](references/promote-finalize.md) |
| STEP-6 | 永続化（成果物生成・deferred 移動・prune・commit/push） | 判定確定（自律確定またはユーザー承認） | 採用済み成果物、deferred 移動済み、prune 済み、処理済み inbox ファイル削除済み、commit/push | [references/promote-finalize.md](references/promote-finalize.md) |
| STEP-7 | 完了報告 | 永続化完了 | 評価サマリ、判定結果、後続ルート、git 永続化結果を含む完了報告 | [references/promote-finalize.md](references/promote-finalize.md) |

## 再開プロトコル（永続状態による再開）

会話コンテキストを権威情報源とせず、永続状態から current STEP を再構成する。

1. SSoT 再構成: `.agentdev/backlog/learning/` 配下の inbox/、deferred/、evaluation-report.md、promoted/ の実ファイル状態
2. identifier 保持: エントリ区切り（`---`）、問題クラス、採用済み成果物パス
3. 最小 scalar: promote/defer/reject/duplicate の件数、評価結果サマリ
4. runtime artifact: 正規化結果、adversarial-review findings（caller 統合共通契約の finding 反映・再 review 条件）

### current STEP 再構成規則

| 永続状態の観察結果 | 再開 STEP | 承認状態の解釈 |
|---|---|---|
| inbox/ にエントリ残存、evaluation-report.md なしまたは未反映 | STEP-1 / STEP-2 | 未承認（分析を再構築し HITL をやり直す） |
| evaluation-report.md 生成済み、inbox/ エントリ残存（deferred 未移動）、promoted なし | STEP-3 / STEP-4 / STEP-5 | 未承認（evaluation-report は判定資料であり承認証跡ではない） |
| promoted に採用済み成果物生成済み、または inbox 処理済みファイル削除・deferred/ 移動済み | STEP-6（残処理から） | 承認済み（永続化成果物が承認証跡。再承認を求めない） |
| inbox 処理済みファイル削除済み、promoted なし（全 defer/reject/duplicate） | STEP-6（prune / commit から） | 承認済み |
| 全永続化と commit/push 完了 | STEP-7（完了報告のみ） | 承認済み |

HITL（STEP-5）の承認状態は単独では永続状態に記録されない。
採用済み成果物（promoted/）、inbox 処理済みファイルの削除、deferred/ への移動のいずれかを承認証跡として扱い、証跡がない場合は未承認と解釈して STEP-5 をやり直す。
ただし自律確定分の証跡はユーザー承認ではなく evaluation-report.md の自律確定記録（判定結果、主要根拠、HITL 不要理由）であり、当該記録と永続化成果物の双方から再構成できる。
不可逆処理（deferred 移動、prune、採用済み成果物生成）は判定確定（自律確定またはユーザー承認）後にのみ実行する。

### STEP 間の依存と分岐

- **正常経路**: STEP-1 → STEP-2 → STEP-3 → STEP-4（skip 条件該当時は省略）→ STEP-5 → STEP-6 → STEP-7
- **部分自律確定（STEP-5 内）**: 本スキルの公開知識節（learning pipeline 共通知識）の「自律確定と HITL 境界（確定権限 3 分類と引き上げ条件）」節と `agentdev-workflow-lifecycle` の「promote 系操作の自律確定と HITL 境界」節に従い STEP-5 内で適用する。自律確定可能項目を HITL 待ちにしない
- **全項目自律確定時（STEP-5 内）**: ユーザー判断必要項目が残らない場合、HITL を発生させず STEP-6 へ進む
- **evaluation-report 戻しループ（review 反映時）**: STEP-4 の accepted finding 反映で意味内容が変更された場合、STEP-2 → STEP-3 → STEP-4（発動条件判定）の順で再実行し、再 review 発動条件を満たす場合のみ再 review。停止条件（4点）を満たした時点でループを離脱し STEP-5 へ進む
- **inbox/ 空または不在**: STEP-1 で終了（不在時はエラー終了）。HITL を発生させない
- **unresolved 残存時**: STEP-5（判定確定）、STEP-6（deferred 移動、prune、commit/push）等の不可逆処理へ進まない

## 継続コラボレーションループにおける位置づけ

本 workflow は継続コラボレーションループの Learning 段の実現手段である。
STEP-3 の処分区分判定（7カテゴリ + duplicate）は learning-promote の局所判定であり、Learning 評価結果の 7 系統（ループ全体の集計ビュー・最終振り分け先）とは別の軸である。
7 系統・処分区分・8 寿命の三方対応表は本スキルの公開知識節（learning pipeline 共通知識）の処分区分スキーマ参照ファイル（`references/disposition-and-artifacts.md`）が所有する（正）。

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する（配布成果物の skill 名レベル参照契約）。

- learning capture 入口と learning pipeline 共通知識（inbox entry schema、正規化ルール、問題クラス分類基準、意味評価の方針（多軸評価の評価根拠の意味記述）、evaluation-report schema、処分区分（7カテゴリ + duplicate）、既存対策照合、採用済み成果物スキーマ、prune 方針、deferred 移動の原子的操作契約）は Capability Skill ではなく本スキルの公開知識節が所有する
- `agentdev-adversarial-review`: learning-promote の review 呼出（共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review`。caller 統合共通契約の正規所有条項）
- `agentdev-git-worktree`: ドメイン状態永続化プロシージャ（並列実行安全ステージング、構造化エラー形式）
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）

## 共通制約

- **無条件の自動REQ化禁止**: 学びを直接 REQ 化しない。恒久契約（REQ・Decision・Design）への昇華可能性を STEP-3 で評価し、昇華可能なもののみ `promoted/` へ出力する。学びは昇華（`promoted/` → backlog-review workflow（backlog-auto stage 3 駆動） → `/agentdev/req-define` → `/agentdev/case-auto`（内部 lifecycle））を経て初めて REQ 化される
- **保留プール維持**: 昇華不能な知見（deferred 判定、情報が断片的、出現回数が少ない等）は `deferred/` の保留プールで維持し、REQ 化しない。`deferred/` は deferred カテゴリのエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の保留プール（living pool）である。終端保管ではなく、次回実行時に再評価の対象となる
- **自律確定と HITL フォールバック**: 問題クラス分類、多軸評価、廃棄判定、昇華可能性、既存対策との関係の評価（STEP-2〜STEP-4）を経て、取得可能な根拠で処置を正規契約からの導出または委譲された裁量の範囲で確定できる項目はユーザー承認なしで確定し、人間判断への引き上げ条件（本スキルの公開知識節「自律確定と HITL 境界（確定権限 3 分類と引き上げ条件）」節）に該当する項目のみ HITL 対象とする。自律確定はユーザー承認の擬制ではなく、モデルの自己申告による確信度や固定パーセンテージのみで可否を判定しない。deferred・未処理項目を自動削除しない既存の安全境界は自律確定によって迂回しない。自律確定項目の証跡（判定結果、主要根拠、HITL 不要理由）は evaluation-report.md 等の既存成果物を優先利用し、新規永続成果物を必須としない
- **prune 対象**: staged（採用済み成果物生成済み）/ rejected / duplicate のエントリのみ。deferred / 未処理のエントリは残す。staged エントリ除去時に採用済み成果物の「元learning item/ 根拠」セクションに証拠を保存する。STEP-5 の判定確定（自律確定またはユーザー承認）と同時に prune も承認済みとみなし、追加確認なしで削除する
- **直接反映禁止**: 採用済み成果物は `.agentdev/backlog/learning/promoted/` のみに生成する。`.opencode/` 直接書込、`case-run` への直接受け渡しは禁止（backlog-review workflow（backlog-auto stage 3 駆動） 経由のみ）
- **evaluation-report.md**: 本 workflow が生成、管理する（外部コマンドの事前生成に依存しない）。毎回上書きされ長期履歴ではない
- **破壊的変更の明示承認**: inbox 配下ファイルの一括削除、大量エントリ一括削除等は STEP-5 の確定（自律確定を含む）とは別に明示承認を維持する
- **git 永続化**: `git add` は `.agentdev/backlog/learning/` 配下のみを対象とする（明示パス、`git commit -- <paths>` の --only pathspec 形式）。`.agentdev/` 全体の一括スコープ、スイープ操作は禁止。commit message は `chore(agentdev): promote learning findings`。変更なし時は commit/push せず「変更なし」と報告。push 失敗時は構造化エラー形式で停止（完了扱いにしない）
- **実行前同期**: `git pull --ff-only` 失敗時は共通 template（`.opencode/commands/agentdev/templates/common/git-error-messages.md`）の該当形式で表示して停止する（自動解消しない）
- **完了報告**: template は `.opencode/commands/agentdev/templates/learning-promote/standard.md` に従う。評価サマリ、判定結果（promote/defer/reject/duplicate 件数）、後続ルート（backlog-review workflow（backlog-auto stage 3 駆動））、git 永続化結果を含める

## See Also

- **learning-promote command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
- **`agentdev-workflow-lifecycle`**: promote 系操作の自律確定と HITL 境界の共通規律の単一原本（「共通報告・Decision・自律確定規約（反復規則の単一原本）」節）
