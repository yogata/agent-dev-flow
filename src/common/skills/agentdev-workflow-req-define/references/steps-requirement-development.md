# STEP-3/4/5: 既存REQ照合・要件展開・Decision判断（steps-requirement-development）

> 本 reference は `agentdev-workflow-req-define` SKILL.md の STEP-3、STEP-4、STEP-5 詳細である。
> 既存REQ照合、要件展開（分類ゲート群）、Decision判断と詳細ゲートを提供する。
> SPLIT 予兆の意味評価は STEP-3 補助（既存REQ）と STEP-10（生成ドラフト）の双方から参照される。

## 目次

- [STEP-3: 既存REQ照合](#step-3-既存req照合)
- [STEP-3 補助手順](#step-3-補助手順)
- [STEP-4: 要件展開](#step-4-要件展開)
- [STEP-4 展開ゲート詳細](#step-4-展開ゲート詳細)
- [STEP-5: Decision判断](#step-5-decision判断)
- [変更影響候補抽出](#変更影響候補抽出)
- [分類ゲートと Design 候補抽出](#分類ゲートと-design-候補抽出)
- [文書分類妥当性検証と Design 残留検出](#文書分類妥当性検証と-design-残留検出)
- [SPLIT 予兆の意味評価](#split-予兆の意味評価)
- [Decision 禁止ゲート](#decision-禁止ゲート)
- [Decision 判断根拠の記録](#decision-判断根拠の記録)
- [関連 STEP / 関連 Capability Skill / 関連ガードレール](#関連-step)

## STEP-3: 既存REQ照合

### Purpose

`agentdev-req-file-manager` の照合方法論に従い、CREATE 前に APPEND/UPDATE 候補を評価する。

### Input Resolution

1. SSoT 再構成: 要件領域（`agentdev-req-file-manager` が宣言する REQ ファイルの保存先ディレクトリ）の REQ ファイル実ファイル列挙（副次的に Decision 領域〔`agentdev-decision-file-manager` が管理する Decision ファイルの保存先ディレクトリ〕の DEC ファイル）、AGENTS.md 等の文書記載レンジ
2. identifier 保持: REQ-ID、DEC-ID
3. 最小 scalar: SPLIT 予兆の補助情報（要件行数、関心分類数、成果物種別数）
4. runtime artifact: STEP-2 の合意内容（draft-data 下書き）

### Preconditions

- STEP-2 で合意内容が確定している

### Procedure

- `agentdev-req-file-manager` の照合方法論に従って実行する。CREATE 前に APPEND/UPDATE 候補を必ず評価する。複数ファイルの横断読込・検索を伴う照合探索は読取専用の探索サブエージェントへ委譲して構造化サマリを受領し、判断主体は対象パスが確定している単一ファイルの限定的確認のみ直接実行して操作分類を確定する。操作分類は要求の持続的な目的・関心と既存REQの目的・所有範囲との対応を主軸とし、作業種別・実装部品の一致・入力体裁だけでの統合判断やREQ変更要否の決定をしない。既存の要件行の規定だけで要求が成立する場合は変更不要（REQ操作なし）とし、所有先を一意に決定できない場合は保留して候補と不足を報告する（判定基準と正規情報の取得・取り扱いの詳細は `agentdev-req-file-manager` の照合方法論参照）。要件の分割が必要な場合は保存操作ではなく requirements review 候補として扱う。操作分類結果とその根拠は `draft-data` の `artifact_actions` に記録する
- 定量的データ検証と SPLIT 予兆の意味評価の詳細は本ファイルの「STEP-3 補助手順」節を参照する。

### Result

- 操作分類結果（CREATE / APPEND / UPDATE 候補、SPLIT 候補）、SPLIT 予兆の意味評価結果と補助情報

### Evidence

- 実ファイル列挙結果、照合判定の根拠、メトリクス計測値

### Completion Verification

- CREATE 前に APPEND/UPDATE 評価が実施済みであること。乖離解消済みであること

### Resume-Idempotency

- 文書領域は読取のみであり副作用を持たない。再実行時は同一の照合結果に到達する

## STEP-3 補助手順

- **定量的データ検証**: 要件領域（`agentdev-req-file-manager` が宣言する REQ ファイルの保存先ディレクトリ）配下の REQ ファイル全件存在確認・実ファイル列挙の機械処理（副次的に Decision 領域の DEC ファイルも同様）を維持した上で、複数読込や照合前処理を伴う探索は読取専用の探索サブエージェントが実行し、AGENTS.md 等の文書記載レンジとの乖離を確認する。実行側で解消できる乖離（列挙手段の過不足等）は解消する。正規情報の取得異常（インデックス掲載 REQ の実ファイル不在など、実行側で解消できない乖離）は解消対象とせず、`agentdev-req-file-manager` 照合方法論「正規情報の取得と取り扱い」の保留規律（取得失敗が照合・操作分類の判断に必要な場合の操作分類確定禁止・補完禁止）に従って候補と不足している判断材料を報告する（詳細は SKILL.md の要件分析の公開知識節を参照）
- **SPLIT 予兆の意味評価（既存REQ）**: APPEND/UPDATE 対象の既存 REQ の健全性メトリクス（要件行数、関心分類数、成果物種別数）を補助情報として計上し、`agentdev-workflow-inspect-docs` 公開知識節（REQ 構造診断）の SPLIT 観点のシグナル検出に基づいて SPLIT 要否を自律的意味評価で判断する。機械的な点数・閾値・合計点による判定を行わない。SPLIT 候補と評価した場合は検出シグナルの意味的根拠を添えて APPEND 実施前にユーザーへ SPLIT 要否を提案する。計測手順は本ファイルの「SPLIT 予兆の意味評価」節に従う

## STEP-4: 要件展開

### Purpose

SKILL.md の要件分析の公開知識節の分析観点に従って網羅し、REQ・Decision・Design 境界を確定する。

### Input Resolution

1. SSoT 再構成: 関連 REQ・Decision・Design（読取専用の探索サブエージェントによる事前特定・構造化サマリ）
2. identifier 保持: REQ-ID、RU 暫定分類
3. 最小 scalar: なし
4. runtime artifact: draft-data 下書き

### Preconditions

- STEP-3 で操作分類が確定している

### Procedure

詳細ゲート、委譲接続点は本ファイルの「STEP-4 展開ゲート詳細」節と SKILL.md の要件分析の公開知識節を参照。

- **変更影響候補抽出**: 変更影響候補を抽出しドラフトに保持する。キーワード抽出、ファイル列挙・検索の前処理、調査優先対象リスト（ヒント）構築、および複数の読込・検索を伴う実現面・変更影響候補の探索・既存テスト構造の調査は読取専用の探索サブエージェントへ委譲して実行する（手順は [steps-dialogue-and-investigation.md](steps-dialogue-and-investigation.md)「サブエージェント調査委譲スコープの絞り込み」参照）。実ファイル完全列挙と全件存在確認は機械処理として維持し、完全列挙をキーワード検索で代替せず、調査優先対象をヒントとして扱う規律を前処理委譲後も維持する。探索サブエージェントからの返却は委譲契約の上限目安に従う構造化サマリ（判定要約、関連ファイルパス〔行・節を含む〕、正規所有責務、制約と矛盾点、変更候補、未確認事項、副作用なしの旨）に限定し、生の本文全文や大量の検索結果を判断主体の会話コンテキストへ持ち込まず、取得不能や未確認を成功として扱わない。判断主体はサマリ記載の参照のうち対象パスが確定している単一ファイルの限定的確認だけを直接実行する
- 調査委譲の全文抽出、並列化、分類ゲート、design 対応事前確認、文書分類妥当性検証、Decision 要否確認ゲート、実行主体分類表、変更誘発境界リスク分析、test strategy 定義、検索系検証の網羅範囲・修正対象列挙一致確認、REQ 新設時の検証対応 3 段確認、REQ 行廃止・移管時の参照残存確認の詳細は本ファイルの「STEP-4 展開ゲート詳細」節を参照する。

### Result

- 変更影響候補、最終分類、Design 分離結果、Decision要否確認結果、case-specific risk 導出結果（5観点境界の確認記録を含む）、test strategy 定義

### Evidence

- 影響候補リスト、分類判定根拠、助言の4ラベル構造結果、case-specific risk 記録（導出有無と5観点確認の記録）、test strategy 項目、検索系検証の一致確認結果（該当時）

### Completion Verification

- 全要件行候補の分類が確定し、Design 分離基準違反残留が0件であること。5観点境界の確認が実施済みであり、導出済み case-specific risk が test strategy へ投影済みであること（投影完全性は QG-1 が検査）。test strategy 項目が全て3要素を持つこと。検索系検証（rg 等）を含む test strategy 項目がある場合、網羅範囲と修正対象列挙の一致確認が実施済みであること。REQ 行の廃止・移管を伴う場合、旧行 ID を指す参照の残存確認（文書ルート配下・sidecar・extensions yaml 網羅。履歴記録領域は対象外）が実施済みであること。既存行の意味変更を含む場合、design 対応事前確認（coverage --req 実査・欠落時 artifact_actions 組込み）が実施済みであること。サブエージェント調査委譲を実施した場合、全文抽出が機械的手段によるものであり、取得物が委譲先へ引き継がれていること

### Resume-Idempotency

- 判定結果は draft-data 下書きへ反映する。再開時は下書きの確定済み分類を再評価しない

## STEP-4 展開ゲート詳細

- **調査委譲の全文抽出・引き継ぎ規律**: 調査対象ファイルの全文は既存の機械的手段で取得し、モデルに逐語再生成させない。取得物への参照と、モデルによる判断・要約を分ける。取得物は後続担当が実際に読める形で委譲先へ引き継ぎ、取得不能、切断、文字化けを完全な抽出として扱わない。引き渡し形式の詳細は [steps-dialogue-and-investigation.md](steps-dialogue-and-investigation.md)「サブエージェント調査委譲スコープの絞り込み」節の「全文の機械抽出と取得物の引き継ぎ」参照
- **調査委譲の並列化と待機規律**: 独立した調査・評価だけ並列化する。調査結果を入力とする評価（分類ゲート群、Decision要否確認等）は、入力となる調査結果の確定を待って開始する。抽出・書込み等の前提が満たせない状態を、対象なし、成功、評価不要として扱わない
- **分類ゲート（REQ 最終分類確定）**: 各要件行候補を「変更後仕様」/「反映作業」に分類する。REQ・Design 境界判定を行い Design 保存対象を `artifact_actions`（`artifact: design`）に分離する。RU 暫定分類（`tentative_classification`）があれば文書7分類モデルへ照らして最終分類を確定し上書きする。分類判定の単位はファイル全体ではなく記述単位とし、判定単位が記述単位か（ファイル全体・文書種別単位の判定結果を記述単位判定に還元して説明できるか）、対象記述の寿命区分は何か（恒久契約・期間限定契約・一時監査・移行作業・履歴記録の別）の2項目を、分類・適用範囲・ID表記の横断適用（関連文書と req-define 判断入口の一致）の一部として判定し、判定結果を分類根拠の引き継ぎに含める。既存の文書種別責務（Knowledge の環境知識・作業記録、guide の手順、Report 等の非規範情報）に整合する記述は、分類不能を理由に REQ へ誘導しない
- **design 対応事前確認**: 変更対象のうち既存 REQ 行の意味変更を含む場合、`agentdev-traceability` の coverage --req により当該行の design 対応有無を事前確認する。design 対応が欠落する意味変更行を検出した場合は、当該行の design 対応を `artifact_actions`（`artifact: design`）へ組込む。本確認は STEP-6 の生成手順（[steps-draft.md](steps-draft.md) の design 対応事前確認）へ引き継がれる前段の確認であり、後段の case-ready lifecycle gate completeness（fail-closed）での停止を予防する位置づけである
- **文書分類妥当性検証**: REQ 要件行に Design 分離基準違反残留がないか検出する。検出時は Design 保存対象へ移送する（安定契約例外は対象外）。具体名・パス・値の存在だけでは内部詳細と判定せず、公開入口、対応対象、安全境界、安定外部契約に該当する記述は具体名を含めた要約として REQ に残す。成果を保証する記述と既定の手段を記す記述が同一行に混在する場合、成果・制約のみを REQ に残し、具体コマンド、検索引数の使用手順、実行方法を Design 等の配置先へ分離する。分離先として Knowledge 文書を選択しない（Knowledge は規範の所有先ではなく、非規範的な環境知識・作業知識・観測の記録の配置先である）
- **Decision要否確認ゲート**: Decision候補・既存REQ・Decision・Design との衝突候補・責務境界変更を含む場合、SKILL.md の要件分析の公開知識節の「アーキテクチャ助言サブエージェントの委譲契約」に従いアーキテクチャ助言サブエージェントへ委譲する。出力は4ラベル構造（確定事項/推定事項/ユーザー確認事項/ブロッカー）。soft-contract（Decision）。ブロッカーまたは未決事項残存時は壁打ち（STEP-2）へ差し戻す
- **実行主体分類表**: 委譲契約を定義する場合、各委譲について実行主体分類表（adapter skill / command / subagent / harness）を必須とする（委譲時最小契約の4必須欄〔inputs、side_effect_boundary、output_contract、capture_handoff〕の様式に従う。委譲を含まない要件では省略可）
- **変更誘発境界リスク分析**: SKILL.md の要件分析の公開知識節の「変更誘発境界リスク分析」観点に従い、変更差分から dependency boundary、client/server boundary、execution boundary、build/runtime boundary、environment propagation boundary の 5観点境界について case-specific risk を導出する。project 固有のリスク導出規則を参照する場合、プロジェクト知識領域（`agentdev-workflow-backlog-auto` の公開知識節「バックログレビュー統合知識（公開知識節）」が配置と保存の契約を定める領域）を正規知識領域とし、利用可能なハーネスの探索能力を通じて関連知識を検索する（Project Knowledge の利用契約に従う）。知識が不在の場合は ADF core の一般規則のみで 5観点境界分析を実行する（分析を省略しない）。導出した case-specific risk は検証契約へ投影する。変換経路は change → risk → verification obligation → test strategy とし、投影先は test strategy、投影完全性の検査は QG-1（リスク→test strategy 投影完全性検査）が担う。5観点境界の定義、導出手順、知識不在時の挙動、test strategy への投影の詳細は [analysis-viewpoints.md](analysis-viewpoints.md)「変更誘発境界リスク分析とタスク依存の相互作用確認」節を参照する
- **test strategy 定義**: 各合意項目の検証方法を test strategy として定義する。3要素構造（`verification` / `pass_criteria` / `on_failure`）を必須とし、`on_failure` を持たない検証項目は含めない。項目識別子は `TS-NNN`、`on_failure` アクション種別は `fix-and-reverify` / `record-in-findings` の2値。シリアライズ形式の詳細は [steps-draft.md](steps-draft.md)「req-draft テンプレート注記」節の test_strategy キーの注記に従う。導出済み case-specific risk から検証義務（verification obligation）を導き、test strategy 項目へ投影する（change → risk → verification obligation → test strategy）。選択した検証手段の質は SKILL.md の要件分析の公開知識節の「検証手段の質基準」観点（production-equivalent verification）に従い判定する（質基準の詳細は [analysis-viewpoints.md](analysis-viewpoints.md)「検証手段の質基準」節）。完了時点の証跡契約を正規所有する要件群が正規所有するため、本工程では複製せず参照に留める
- **検索系検証の網羅範囲・修正対象列挙一致確認**: test strategy 項目に検索系検証（rg 等）を定義する際、検証コマンドの網羅範囲（対象パス・パターン）と修正対象列挙（変更対象ファイル集合）の一致を確認する。See Also 等の参照行は修正対象ではないため、網羅範囲から除外するか、検索に含める場合は参照行を検出対象外とする扱いを明示する。本確認は既存の test strategy 定義義務（3要素構造、case-specific risk 投影、検証手段の質基準適用）への追加であり、既存手順を置換するものではない
- **REQ 新設時の検証対応 3 段確認**: REQ 新設（CREATE）を伴う要件展開では、新設する各要件行について 3 段で確認する。(1) 要件行の命題: 達成状態が判定可能な文として要件行が書けているか、(2) 実装実体の所在: 行の達成を担う実装・文書の実体が特定できるか、(3) 検証手段: 検証方法と合格条件を定義できるか。verification 対応を任意とする行の検証スコープ判断（トレーサビリティポリシーへの登録要否、恒常検証手段の割当）はこの 3 段確認の中で確定し、判断結果を draft へ反映する（REQ 新設時の検証スコープ登録判断を要件展開に含め判断結果を draft へ反映する既存契約の適用手順）。3 段の確認を後工程へ先送りせず、要件展開内で完了する
- **REQ 行廃止・移管時の参照残存確認**: REQ 行の廃止・他 REQ への移管・retired 化を伴う場合、廃止・移管対象の旧行 ID を指す参照の残存を機械的検索（rg 等）で確認し、結果と残存参照の処置を `artifact_actions` に記録する。検索範囲は文書ルート（`agentdev-req-file-manager` が宣言する要件領域の親ディレクトリ）配下、repository top-level `traceability/` 配下の sidecar、`.agentdev/extensions/skills/*.yaml` の ADF-COVERS 宣言を含む網羅範囲とする。履歴記録領域（Report 文書の配置領域。`agentdev-traceability` が走査対象から除外する領域）は参照残存の検出対象から除外する（歴史記録は是正対象外）

## STEP-5: Decision判断

### Purpose

`agentdev-decision-file-manager`（manual reference）に従ってDecision判断を記録する（Decisionファイル作成は Definition 保存内部責務、case-ready / case-revise の Capability Skill 委譲で実行）。

### Input Resolution

1. SSoT 再構成: 既存Decision（Decision 領域〔`agentdev-decision-file-manager` が管理する Decision ファイルの保存先ディレクトリ〕）
2. identifier 保持: Decision番号指定形式 `new:{topic-slug}`
3. 最小 scalar: なし
4. runtime artifact: draft-data 下書き

### Preconditions

- STEP-4 の要件展開が完了している

### Procedure

`agentdev-decision-file-manager`（manual reference）に従ってDecision判断を記録する。
既存 Decision の横断検索・重複候補の探索は読取専用の探索サブエージェントへ委譲して構造化サマリを受領し、判断主体は対象パスが確定している単一 Decision ファイルの限定的確認だけを直接実行して Decision 受理判断・重複確認・禁止ゲート判定を確定する。
各副ステップ（既存Decision重複確認、Decision禁止ゲート、判断根拠記録、作業手段Decision拒否ゲート、Decision番号指定形式 `new:{topic-slug}`）の詳細、委譲接続点は本ファイルの「Decision 禁止ゲート」「Decision 判断根拠の記録」節と SKILL.md の要件分析の公開知識節を参照。

### Result

- Decision判断記録（`new:{topic-slug}` 形式、判断根拠）

### Evidence

- 重複確認結果、禁止ゲート判定、判断根拠の記録

### Completion Verification

- Decision候補が全て重複確認・禁止ゲート判定を経ており、番号指定形式が正しいこと

### Resume-Idempotency

- 記録は draft-data 下書きへ反映する。ファイル作成は行わないため副作用を持たない

## 変更影響候補抽出

STEP-4 の変更影響候補抽出の詳細手順である。

1. 変更種別を判定する。
2. キーワード抽出およびファイル列挙・検索の前処理から限定探索（複数の読込や検索を伴う探索）までを読取専用の探索サブエージェントへ委譲する。全件の存在確認を機械処理として維持し、完全列挙をキーワード検索で代替せず、調査優先対象をヒントとして扱う規律を維持する。
   対象は既存の限定探索範囲（文書ルート（`agentdev-req-file-manager` が宣言する要件領域の親ディレクトリ）配下の Design・要件・Decision 領域の文書群〔各領域の保存先は `agentdev-design-file-manager`、`agentdev-req-file-manager`、`agentdev-decision-file-manager` が宣言する〕、文書ハブ INDEX〔`agentdev-req-file-manager` が更新対象として挙げる INDEX 文書〕、`.opencode/commands/**`、`.opencode/skills/**`）とし、探索範囲を広げない。
3. 探索サブエージェントは委譲契約の上限目安に従う構造化サマリ（判定要約、関連ファイルパス〔行・節を含む〕、正規所有責務、制約と矛盾点、変更候補、未確認事項、副作用なしの旨）を返却し、生の本文全文や大量の検索結果を含めず、取得不能や未確認を成功として扱わない。
4. 判断主体は受領した構造化サマリに基づき（必要に応じて対象パスが確定している単一ファイルの限定的確認のみ直接実行）、探索結果を直接矛盾/ 更新候補/ 影響なしに分類する。
5. REQ だけでなく Decision・Design/ guides/ commands/ skills への影響候補を明示する。
6. 結果をドラフトに保持する。

この step は要求定義時の局所的な影響候補抽出であり、inspect-docs workflow（backlog-auto stage 1 駆動）の全体意味レビューの代替ではない。

## 分類ゲートと Design 候補抽出

各要件行候補を「変更後仕様」または「反映作業」に分類する。
反映作業のみの候補は要件本文へ混入させず、移送候補としてマークする。

### Design 候補抽出（分類ゲート併用）

分類ゲートの実行と併せて、各要件行候補に REQ・Design 境界判定を適用し、Design 等に配置すべき候補を Design 候補として分離する。手順:

1. 各要件行候補の主たる文意が「外部契約、状態要件（REQ）」か「詳細、内部パラメータ（Design 等）」かを判定する（REQ・Design 境界判定基準に従う。基準の詳細は [analysis-viewpoints.md](analysis-viewpoints.md)「REQ・Design 境界判定基準」節）。
2. REQ 要件行に採用せず Design 等に配置すべきと判定された候補は、`draft-meta.spec-candidates` にエントリを追加する。各エントリは以下のフィールドを持つ:
 - `id`: `SC-{NNN}`（3桁ゼロ埋め連番）
 - `content`: Design 候補の内容
  - `intended_spec`: 想定配置先 Design（既存 Design の識別。該当する既存 Design がなければ `target_design: {operation: create, domain, slug}` 構造化（新規 Design は `agentdev-design-file-manager` が管理する Design 領域に `agentdev-design-file-manager` の配置契約に従って作成） とする
  - `classification` の Design 分離基準該当種別（schema field/ enum 値一覧/ route、category、status 詳細判定表/ file pattern/ テンプレート種別/ report format/ fixture detail/ regression test 条件/ checker 個別ルール/ false positive 抑制方式/ retry 回数/ token 目安/ 行数上限/ Step 番号/ Phase 番号/ 内部アルゴリズム/ 作業履歴）
  - `source`: 元候補の出處（壁打ち候補行番号 または 対象 REQ の要件行 ID `REQ-NNNN-MMM`）
3. 安定契約例外に該当する候補は Design 候補から除外し、REQ に要約として残す（詳細は Design 等に分割してもよい）。

サブエージェントへ委譲する場合は Design 候補と分離根拠のみを返し、親エージェントが `draft-meta.spec-candidates` への記録を確定する。

## 文書分類妥当性検証と Design 残留検出

各要件の対象ドキュメント種別が文書分類ポリシー（Document Classification Policy）に適合しているか検証する。
不適合な文書種別を持つ要件は flag としてマークする。
この検証は反映作業分類とは独立した文書種別の妥当性確認である。

### Design 残留検出（文書分類妥当性検証併用）

REQ 要件行として残った各行について、Design 分離基準違反の残留がないか検出する。
検出シグナルは Design 分離基準の9種別（schema field、enum 値一覧、fixture detail、checker 個別ルール、false positive 抑制、Step 番号、Phase 番号、内部アルゴリズム、作業履歴）を参照する。
手順:

1. REQ 要件行の主たる文意が上記9種別のいずれかに該当する場合、Design 残留候補とする。
否定文、境界条件、補足の文脈は検出対象外とする。
2. 安定契約例外に該当する要件行は検出対象外とする。
3. REQ 要件行から Design 残留候補を検出した場合、当該行を Design 候補へ移送し、`draft-meta.spec-candidates` に追加する（分類ゲートと同じフィールド構造）。
4. 検出結果は QG-1 観点 6（REQ・Design 配置判定）の入力となる。

サブエージェントへ委譲する場合は Design 残留候補と根拠のみを返し、親エージェントが移送判断を確定する。

## SPLIT 予兆の意味評価

STEP-3 補助（既存REQ）および STEP-10（生成ドラフト、[steps-draft.md](steps-draft.md)）で REQ 健全性メトリクスを計測し、`draft-meta.split-forecast` に SPLIT 予兆の意味評価を記録する。
SPLIT 要否の判断は担当エージェントの自律的意味評価で行い、機械的な点数・閾値・合計点による判定を行わない。

### 補助情報の計測手順

要件行数、関心分類数、成果物種別数の定量化は補助情報として計上する。それだけで SPLIT を判定しない。

1. **要件行数**: 対象 REQ（または生成ドラフトの要件テーブル）の `^| REQ-NNNN-\d{3} |` に一致する行数を計上する。
目的、適用範囲セクションの散文は除外する。
2. **関心分類**: 以下のシグナルを検出する（`agentdev-workflow-inspect-docs` 公開知識節（REQ 構造診断）の SPLIT 観点に準拠）:
  - 関心対象（要件の主題となる対象領域）の複数混在
  - 複数成果物種別の混在（command + skill + template 等）
  - 複数 command family の混在
  - 複数 lifecycle 段階の混在
3. **成果物種別数**: 影響マップ（リポジトリ developer 領域で維持される REQ と成果物の対応記録。配布物には含まれない。IR frontmatter の AUTOGEN 導出対応表）の対応記録、または要件本文の対象成果物記述から集計する。
新規 CREATE のドラフトで影響マップに未載の場合は要件本文から推定する。

### 意味評価と記録

検出したシグナルの累積、または深刻な単一シグナル（例: 明白に無関係な関心の混在、Design分離基準違反〔安定契約例外は対象外〕）を根拠に SPLIT 候補とみなすかを意味評価で判断する。
SPLIT 候補とみなした場合、req-define は検出シグナルの意味的根拠と併記してユーザーへ SPLIT 要否を提示する。
APPEND を継続する場合も、その判断根拠をドラフトに明記する。

### `draft-meta.split-forecast` 構造

```yaml
split-forecast:
  target: "REQ-{NNNN}"      # 既存REQ ID、または "draft" / "new"
  metrics:
    requirement_lines: 84      # 補助情報
    concern_classifications: 2
    artifact_types: 1
  signals:
    concern_mixing: "関心対象XとYの混在（根拠の要約）"   # 検出シグナルの意味的根拠
  assessment: "シグナルの累積と関心境界の不明瞭さから SPLIT 候補と評価"   # 意味評価の要約
  proposal: "SPLIT 要否をユーザーへ提示"               # ユーザー提示の要否と内容
```

## Decision 禁止ゲート

Decision 候補を提示する前に、REQ・Design 相当判定を行う。
以下に該当する場合、Decision 候補から除外し、REQ・Design 更新候補として整理する。

1. 仕様変更のみを含み、技術的決定がない。
2. command 動作仕様の定義である。
3. workflow 定義または状態遷移の記述である。
4. 命名規約またはディレクトリ規約の変更である。
5. 運用ルールの変更である。
6. template 形式または入出力形式の変更である。
7. 非技術的合意事項の記録である。

分類先は以下を基準にする。

- 振る舞い、制約、状態: REQ 更新候補
- schema、path、lifecycle: Design 更新候補
- 方針、ガイドライン: guide 更新候補

作業手段の確定を目的とする判断（どの実装手段で満たすかの選択）は Decision 候補とせず拒否する（作業手段Decision拒否ゲート）。

## Decision 判断根拠の記録

Decision 判断後、判断根拠をドラフトに保存する。
記録項目は判断結果、適用基準、根拠事実を含める。

## 関連 STEP

- 前: STEP-2（[steps-dialogue-and-investigation.md](steps-dialogue-and-investigation.md)）
- 次: STEP-6（[steps-draft.md](steps-draft.md)）

## 関連 Capability Skill

- `agentdev-req-file-manager`: 照合方法論
- SKILL.md の要件分析の公開知識節: 分析観点、detailed gates、Decision要否確認ゲートの助言委譲（アーキテクチャ助言サブエージェントへの委譲契約）
- `agentdev-decision-file-manager`: Decision判断基準

## 関連ガードレール（command 側で宣言、本 reference は詳細実装）

- 不変条件（文書領域の広範な探索禁止、限定探索は許可）
- 不変条件（Decision閾値以上の判断は `agentdev-decision-file-manager` の Decision 判定基準へ従う）
- 不変条件（Design 分離基準該当行の `artifact_actions` 分離）
- 不変条件（アーキテクチャ助言サブエージェントの参照と未確認事項非混入）
- 不変条件（test strategy 3要素完全、欠落時は QG-1 fail 扱い）
- 不変条件（変更誘発境界リスク分析の省略禁止。リスク導出規則不在時は ADF core の一般規則のみで 5観点境界分析を実行する）
- 不変条件（case-specific risk の test strategy 投影。投影完全性の検査は QG-1 が担い、本工程は投影の実施のみを行う）
- 不変条件（test strategy 定義時の検証手段の質基準適用。完了時点の証跡契約を正規所有する要件群が正規所有するため複製しない）
- 不変条件（調査対象全文の機械的抽出、モデル逐語再生成の禁止、取得物の引き継ぎ。手段の具体は実行基盤側に委譲）
- 不変条件（独立した調査・評価だけの並列化。調査結果を入力とする評価の依存待機）
