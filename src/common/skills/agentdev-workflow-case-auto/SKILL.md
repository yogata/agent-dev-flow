---
name: agentdev-workflow-case-auto
description: "case-auto command の workflow 実装本体。case-open → case-ready → case-run → case-close（例外経路: case-revise → case-ready 経由）の自走 orchestration、orchestration stage モデル、クリーンアップ検証ゲート、stage 3 スロット型キュー制御、HITL question スキップ可能キュー、bounded parent decision resolution、コンフリクト解消、停止理由分類、adversarial-review 由来の停止伝播、Root Case 再開入口（req-define）停止、v5 有限実行モード契約、結果集約を所有する。USE FOR: case-auto 実行時の workflow 制御（入力解決・工程分岐・orchestration・停止検出・停止理由分類）。DO NOT USE FOR: 下位 workflow（case-open / case-ready / case-revise / case-run / case-close）の工程固有の詳細手順の所有（各 Workflow Skill が正規所有）、req-define の壁打ち対話の自動化。"
---

# case-auto workflow スキル

Issue 番号・URL、要件doc・明示パス、セッション指定を解決し、case-open → case-ready → case-run → case-close を駆動する。再合意済み Definition の反映では case-open の代わりに case-revise を起動する。Root Case・成果物・PR・統合結果を報告する。各工程の正規契約は下位スキルが所有する。

## 入力

詳細は [input-output-contract.md](references/input-output-contract.md) を参照（入力・出力）。

| STEP | 判定・実行 | 詳細 |
|---|---|---|
| STEP-1〜3 | 入力と `case_auto_started_at` を確定し、再開または継続工程を選択。auto_gate preflight 後に stage を順次実行 | [入力解決と orchestration](references/input-resolution-and-orchestration.md) |
| STEP-4〜6 | 停止理由を分類。adversarial-review の `user-decision-required` と `decision_context` は bounded parent decision resolution を先に適用 | [停止と判断解決](references/stop-and-decision-resolution.md) |
| STEP-7 | case-close の Level 1 失敗時はインライン case-run を最大2回試し、Level 3 失敗は停止 | [競合解消と報告](references/conflict-resolution-and-reporting.md) |
| STEP-8 | 停止または全 OU 完了時に結果4次元・L1 と case-run の L2 を集約。当該実行の `.agentdev/tmp/` 残存を確認 | [競合解消と報告](references/conflict-resolution-and-reporting.md) |

既存合意で解決できる判断は自律処理し、上位合意との矛盾や人間に留保された新規判断は `blocked` として Root Case 指定の req-define 再開入口を報告する。委譲起動不能は `delegation-unavailable` とし、委譲工程をインラインへ切り替えない。停止・再開は会話記憶に頼らず Issue・PR・Epic 実行構成・成果物・実行状態から未収束の最初の stage を復元する。独立した stage cursor は保存しない。起動時対象 ID は再開に必要な間だけ保持し、draft / RU の削除で対象を失わない。case-ready 成功後は Issue と Epic で再開する。

## 出力

詳細は [input-output-contract.md](references/input-output-contract.md) を参照（入力・出力）。

## orchestration stage モデル（case-auto 実行契約）

詳細は [orchestration-stage-model.md](references/orchestration-stage-model.md) を参照。

### 工程・投入境界のハンドオフ（正規原本は case-auto Design「工程・投入境界のハンドオフ」節）

詳細は [reporting-and-handoff.md](references/reporting-and-handoff.md) を参照。

### 1工程1セッション Handoff

case-auto は 1工程1セッション Handoff を標準の実行単位とする。case-open・case-ready・case-run・case-close（例外経路の case-revise を含む）の各工程では、工程の終了時に正規の永続状態（Issue・Epic・PR・`.agentdev/`）へ進行を確定して自走セッションを終了する。同一セッションで次工程へ連続して進行しない。

次工程は新しいセッションで起動する。起動手段は harness と呼出し元の責務であり、case-auto は起動手段を新設しない（stage cursor を新設しない）。新規セッションは再開入口として Root Case を受け取り、正規の永続状態から最早の未収束 stage を再構成する。完了済み対象を再実行せず、稼働中のタスクを二重起動しない。case-ready 後の再開は削除された draft / RU に依存しない。

停止（blocked・failed・delegation-unavailable・HITL 待ち）で自走実行が終了する場合は停止報告の契約に従う。工程境界の引き継ぎを停止として扱わず、停止を引き継ぎに置換せず、引き継ぎを完了報告に置換しない。

Epic execution_unit の Wave 間および最終 Wave の case-close(#epic) は stage 3 の内部処理でありセッション境界としない。stage 3 の完遂から case-close への進行が工程境界であり、その境界でセッションを終了する。

Subagent への委譲単位は 1 課題または 1 小モジュール（30〜50 ターン規模を目安）に分割し、1 委譲で複数課題・複数モジュールを扱わせない。委譲先が上限・停止で完了しなかった場合は残務を分割して回収側が再委譲する。返却は「親セッション向け委譲結果サマリ」に従い、子セッションの生ログを読み戻さない。

工程境界の引き継ぎ報告の要素と停止との区別は [reporting-and-handoff.md](references/reporting-and-handoff.md) を参照。

## v5 有限実行モード（開発中経路・移行期）

明示指定時のみ [有限実行の詳細](references/finite-execution.md) を適用する。実現確定までは Root Case 必須の v4 標準モードが既定の正規経路であり、開発中モードによって標準遷移や停止条件を置き換えない。

### モード契約

モード契約の詳細は [finite-execution.md](references/finite-execution.md)「モード契約」節を参照。

## 重要変更の通知と結果説明

詳細は [reporting-and-handoff.md](references/reporting-and-handoff.md) を参照。

## 共通制約

編集は対象 worktree に限る。repo 内の変更のみ自走し、migration 実行・deploy/apply・クラウドや外部SaaS の変更・課金・権限・認証情報・外部データ・通知送信は対象外。remote branch 削除は当該実行で作成したものに限る。Wave 反復で Epic 本文は直接変更しない。取りまとめ反映のみ case-close と同じ per-Epic 排他制御・局所直列化の下で `agentdev-epic-tracker` を使う。Issue 構造は case-ready の確定結果を使い、親は委譲結果のみを保持する。委譲工程の結果の返却本文は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目からなる構造化サマリを本文の上限目安 1,500 文字以内で受領し、上限超過時も八項目と詳細参照先を欠落させず超過を明示する。長大な詳細は詳細参照先（Case に紐づく一時ファイル、Case 外の既存作業専用一時領域、PR 本文・Issue コメント等）のパス/URL 参照で到達する。必要なゲート判定は詳細参照先の原文・証拠を参照して行う。

**case-open 前の req_draft 読込境界**: case-open 前だけ req_draft を orchestration pre-reader として読み込み、case-ready 成功後は invalid post-case reader として req_draft を読まない。case-ready 成功後の停止、再開、完了処理は Issue と Epic（実行構成表含む）だけで成立させる。

**既存成果物の前置ガード**: 各工程の起動時に前置ガードとして git log で当該工程成果物の既存 commit を確認する。成果物が既に commit 済みの場合は配置検証のみで pass 判定する配置検証モードへ切替え、同一成果物の二重 commit と内容衝突を予防する。未 commit の場合は通常経路で当該工程を実行する。

**未コミット変更の帰属確認**: 子 task bg task 破棄検知時の回復で、未コミット変更の帰属が確認できない場合に強制 commit は行わない。整合確認できない場合は当該子 task を `blocked` とし、「未コミット変更の帰属不明」（停止条件の1つ）として報告する。

**パス参照の解釈**: 既存コマンド定義内のパス参照は記述された通りに解釈し、source path を実行時パスに読み替えて使用しない。委譲先コマンドの実行時 Read/ Glob へ source path 固定参照を含めない。

**直接実行の基準**: 親オーケストレータ（case-auto と工程委譲された各工程セッション）が直接実行する調査・検査は、対象パスが確定している単一ファイルの限定的確認、または一〜二回の軽量な状態確認コマンドに限定する。複数ファイルの横断読込、広域検索、原因調査、複数ファイルの修正、マージ後検証一式はサブエージェントへ委譲して実行する。単一ファイルの小規模確認や一〜二回のコマンドで完結する調査・検査のために新規サブエージェントは起動しない。既存契約で必須の委譲・独立検証（工程委譲、実装実行委譲、品質ゲート等）にはこの基準を適用せず、必須委譲を省略しない（契約の正は委譲契約 Design「親セッション向け委譲結果サマリ」節）

**生ログ読戻し抑止**: 親オーケストレータは子セッションの生ログ（詳細な実行履歴）や、探索サブエージェントの調査対象となった生の本文・大量の検索結果を読み戻したり自ら収集したりしない。ゲートの進行判定は委譲結果サマリに記録された参照（退避先のパス、PR の URL、テスト結果の件数など）と正規証拠との突合によって行い、参照先の確認は当該参照に限る。子の返却なしに起動不能や破棄を確定する場合は既存契約に従う。検証・整合性検査の実行結果は、子から返される `[run-gate]` 一行サマリとその退避先参照（meta・stdout・stderr パス）を受領して成否と失敗箇所を判定し、生ログを読み戻さない。

**環境制約時の直接書込みフォールバック**: 実行担当が恒常的に書込み不能な場合、親オーケストレータ（本 workflow）が当該書込みを直接実行するフォールバックを標準動作として許容する。発動条件は環境制約に限定し、一時障害は既存の再試行・回復経路で扱う。発動時は委譲記録に発動理由（環境制約の内容）と親実施の事実を記録する。Custom Tool 境界と git 操作ガードレールを置き換えるものではなく、書込み経路の追加選択肢として機能する。詳細は case-auto Design「環境制約時の親オーケストレータ直接書込みフォールバック」節を参照する。
