# STEP-3/4/5: 既存REQ照合・要件展開・Decision判断（requirement-development）

> 本 reference は `agentdev-workflow-req-define` SKILL.md の STEP-3、STEP-4、STEP-5 詳細である。
> 既存REQ照合、要件展開（分類ゲート群）、Decision判断を提供する。

## 目次

- STEP-3: 既存REQ照合
- STEP-4: 要件展開
- STEP-5: Decision判断

## STEP-3: 既存REQ照合

### Purpose

`agentdev-req-file-manager` の照合方法論に従い、CREATE 前に APPEND/UPDATE 候補を評価する。

### Input Resolution

1. SSoT 再構成: `docs/requirements/<REQ-*>.md` 実ファイル列挙（副次的に `docs/decisions/<DEC-*>.md`）、AGENTS.md 等の文書記載レンジ
2. identifier 保持: REQ-ID、DEC-ID
3. 最小 scalar: SPLIT 予兆の補助情報（要件行数、関心分類数、成果物種別数）
4. runtime artifact: STEP-2 の合意内容（draft-data 下書き）

### Preconditions

- STEP-2 で合意内容が確定している

### Procedure

- `agentdev-req-file-manager` の照合方法論に従って実行する。CREATE 前に APPEND/UPDATE 候補を必ず評価する。複数ファイルの横断読込・検索を伴う照合探索は読取専用の探索サブエージェントへ委譲して構造化サマリを受領し、判断主体は対象パスが確定している単一ファイルの限定的確認のみ直接実行して操作分類を確定する。操作分類は要求の持続的な目的・関心と既存REQの目的・所有範囲との対応を主軸とし、作業種別・実装部品の一致・入力体裁だけでの統合判断やREQ変更要否の決定をしない。既存の要件行の規定だけで要求が成立する場合は変更不要（REQ操作なし）とし、所有先を一意に決定できない場合は保留して候補と不足を報告する（判定基準と正規情報の取得・取り扱いの詳細は `agentdev-req-file-manager` の照合方法論参照）。要件の分割が必要な場合は保存操作ではなく requirements review 候補として扱う。操作分類結果とその根拠は `draft-data` の `artifact_actions` に記録する
定量的データ検証と SPLIT 予兆の意味評価の詳細は [requirement-expansion-gates.md](requirement-expansion-gates.md) を参照する。

### Result

- 操作分類結果（CREATE / APPEND / UPDATE 候補、SPLIT 候補）、SPLIT 予兆の意味評価結果と補助情報

### Evidence

- 実ファイル列挙結果、照合判定の根拠、メトリクス計測値

### Completion Verification

- CREATE 前に APPEND/UPDATE 評価が実施済みであること。乖離解消済みであること

### Resume-Idempotency

- docs/ は読取のみであり副作用を持たない。再実行時は同一の照合結果に到達する

## STEP-4: 要件展開

### Purpose

SKILL.md の要件分析の公開知識節の分析観点に従って網羅し、REQ/Decision/Design 境界を確定する。

### Input Resolution

1. SSoT 再構成: 関連 REQ/Decision/Design（読取専用の探索サブエージェントによる事前特定・構造化サマリ）
2. identifier 保持: REQ-ID、RU 暫定分類
3. 最小 scalar: なし
4. runtime artifact: draft-data 下書き

### Preconditions

- STEP-3 で操作分類が確定している

### Procedure

詳細ゲート、委譲接続点は [requirement-expansion-gates.md](requirement-expansion-gates.md) と SKILL.md の要件分析の公開知識節を参照。

- **変更影響候補抽出**: 変更影響候補を抽出しドラフトに保持する。キーワード抽出、ファイル列挙・検索の前処理、調査優先対象リスト（ヒント）構築、および複数の読込・検索を伴う実現面・変更影響候補の探索・既存テスト構造の調査は読取専用の探索サブエージェントへ委譲して実行する（詳細は [investigation-scope-refinement.md](investigation-scope-refinement.md)「調査スコープ洗練手順」参照）。実ファイル完全列挙と全件存在確認は機械処理として維持し、完全列挙をキーワード検索で代替せず、調査優先対象をヒントとして扱う規律を前処理委譲後も維持する。探索サブエージェントからの返却は委譲契約の上限目安に従う構造化サマリ（判定要約、関連ファイルパス〔行・節を含む〕、正規所有責務、制約と矛盾点、変更候補、未確認事項、副作用なしの旨）に限定し、生の本文全文や大量の検索結果を判断主体の会話コンテキストへ持ち込まず、取得不能や未確認を成功として扱わない。判断主体はサマリ記載の参照のうち対象パスが確定している単一ファイルの限定的確認だけを直接実行する
調査委譲の全文抽出、並列化、分類ゲート、design 対応事前確認、文書分類妥当性検証、Decision 要否確認ゲート、実行主体分類表、変更誘発境界リスク分析、test strategy 定義、検索系検証の網羅範囲・修正対象列挙一致確認、REQ 新設時の検証対応 3 段確認、REQ 行廃止・移管時の参照残存確認の詳細は [requirement-expansion-gates.md](requirement-expansion-gates.md) を参照する。
### Result

- 変更影響候補、最終分類、Design 分離結果、Decision要否確認結果、case-specific risk 導出結果（5観点境界の確認記録を含む）、test strategy 定義

### Evidence

- 影響候補リスト、分類判定根拠、助言の4ラベル構造結果、case-specific risk 記録（導出有無と5観点確認の記録）、test strategy 項目、検索系検証の一致確認結果（該当時）

### Completion Verification

- 全要件行候補の分類が確定し、Design 分離基準違反残留が0件であること。5観点境界の確認が実施済みであり、導出済み case-specific risk が test strategy へ投影済みであること（投影完全性は QG-1 が検査）。test strategy 項目が全て3要素を持つこと。検索系検証（rg 等）を含む test strategy 項目がある場合、網羅範囲と修正対象列挙の一致確認が実施済みであること。REQ 行の廃止・移管を伴う場合、旧行 ID を指す参照の残存確認（docs/・sidecar・extensions yaml 網羅。docs/reports/ は履歴記録領域として対象外）が実施済みであること。既存行の意味変更を含む場合、design 対応事前確認（coverage --req 実査・欠落時 artifact_actions 組込み）が実施済みであること。サブエージェント調査委譲を実施した場合、全文抽出が機械的手段によるものであり、取得物が委譲先へ引き継がれていること

### Resume-Idempotency

- 判定結果は draft-data 下書きへ反映する。再開時は下書きの確定済み分類を再評価しない

## STEP-5: Decision判断

### Purpose

`agentdev-decision-file-manager`（manual reference）に従ってDecision判断を記録する（Decisionファイル作成は Definition 保存内部責務、case-ready / case-revise の Capability Skill 委譲で実行）。

### Input Resolution

1. SSoT 再構成: 既存Decision（`docs/decisions/`）
2. identifier 保持: Decision番号指定形式 `new:{topic-slug}`
3. 最小 scalar: なし
4. runtime artifact: draft-data 下書き

### Preconditions

- STEP-4 の要件展開が完了している

### Procedure

`agentdev-decision-file-manager`（manual reference）に従ってDecision判断を記録する。
既存 Decision の横断検索・重複候補の探索は読取専用の探索サブエージェントへ委譲して構造化サマリを受領し、判断主体は対象パスが確定している単一 Decision ファイルの限定的確認だけを直接実行して Decision 受理判断・重複確認・禁止ゲート判定を確定する。
各副ステップ（既存Decision重複確認、Decision禁止ゲート、判断根拠記録、作業手段Decision拒否ゲート、Decision番号指定形式 `new:{topic-slug}`）の詳細、委譲接続点は [requirement-expansion-gates.md](requirement-expansion-gates.md) を参照。

### Result

- Decision判断記録（`new:{topic-slug}` 形式、判断根拠）

### Evidence

- 重複確認結果、禁止ゲート判定、判断根拠の記録

### Completion Verification

- Decision候補が全て重複確認・禁止ゲート判定を経ており、番号指定形式が正しいこと

### Resume-Idempotency

- 記録は draft-data 下書きへ反映する。ファイル作成は行わないため副作用を持たない

## 関連 STEP

- 前: STEP-2（input-and-dialogue.md）
- 次: STEP-6（draft-generation.md）

## 関連 Capability Skill

- `agentdev-req-file-manager`: 照合方法論
- SKILL.md の要件分析の公開知識節: 分析観点、detailed gates、Decision要否確認ゲートの助言委譲（アーキテクチャ助言サブエージェントへの委譲契約）
- `agentdev-decision-file-manager`: Decision判断基準

関連ガードレールの一覧は [requirement-expansion-gates.md](requirement-expansion-gates.md) を参照する。