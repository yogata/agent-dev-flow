---
name: agentdev-workflow-backlog-auto
description: backlog-auto command の workflow 実装本体。工程間順序制御、昇格 3 系統の並行実行と直列化、fan-in 判定、停止伝播、再開の制御に加え、backlog-review 工程とバックログレビュー統合知識（公開知識節）を併せ持ち、backlog-auto 実行時に使用する。
---
# backlog-auto workflow スキル

backlog-auto command の workflow 実装本体である。backlog 整理サイクルの工程間制御と、承認確定 RU 一式の一気通貫実行の接続制御を所有し、子の内部ロジックは各子の所有として複製しない。

## 入力

- 引数なし。対象状態は各子の永続状態と set-state から解決する

## 出力

- 各子の既存出力
- 全体の実行結果報告
- 一気通貫の実行結果報告

## 副作用

- 子ワークフローの既存副作用を公開契約どおりに発生させる
- set-state の作成・更新
- git タグ作成・push、Release 草稿作成・読み戻し、明示承認時の公開（承認根拠必須）
- worktree root 配下以外を編集しない

## 制御平面（STEP 一覧）

backlog-auto workflow は次の11 STEP で構成する。
詳細: STEP-1〜3 [stage-execution.md](references/stage-execution.md)、STEP-4〜6 [fan-in-and-reporting.md](references/fan-in-and-reporting.md)、STEP-7〜11 [end-to-end-execution.md](references/end-to-end-execution.md)。
STEP-5 で実行する backlog-review 工程は本スキルの内部工程であり、orchestration stage は工程を名レベルで委譲して、工程の内部ロジック（分類、評価、昇格、RU 生成）を本 STEP に取り込まない。詳細は「backlog-review 工程」節を参照する。

| STEP | 名称 | 結果 |
|---|---|---|
| STEP-1 | 開始時刻記録・進行状態初期化 | 初期化 |
| STEP-2 | stage 1: inspect-docs 診断工程実行（処分工程は stage 2 で再開委譲） | 検出事項またはなし |
| STEP-3 | stage 2: 昇格3系統（learning-promote、intake-promote、inspect-docs 処分工程の再開委譲） | 系統別結果 |
| STEP-4 | 合流判定（fan-in） | 可否判定 |
| STEP-5 | stage 3: backlog-review 工程（本スキルの内部工程を名レベルで委譲） | RU 生成、成功成果物削除 |
| STEP-6 | 完了報告 | 実行結果報告 |
| STEP-7 | set-state 初期化・基準点確定 | 作成、基準点記録 |
| STEP-8 | stage 4: 要件定義接続 | 要件doc 確定 |
| STEP-9 | stage 5: 実行接続 | 完了または停止 |
| STEP-10 | stage 6: 全体完了判定 | 完遂・未完遂判定 |
| STEP-11 | stage 7: リリース | リリース対象コミットでのリポジトリ全体の試験の実行・受理証拠確認（正式版タグ作成前。fail-closed）、タグ作成、Release 草稿作成・読み戻し確認、承認時の Release 公開（release_publish）、リリース状態記録（公開実行形態を含む）/ 完遂済み・リリース保留 |

### STEP 間の依存と分岐

詳細は [branches-resume-and-handoff.md](references/branches-resume-and-handoff.md) を参照。

### 終了条件

- 正常終了: 一式 RU 不存在時または stage 6〜7 完了後の完了報告
- 停止終了: 上記分岐の停止条件到達時
- 完遂済み・リリース保留: 一式完遂後にリリース条件・権限が不成立の場合、完遂は完了扱いとし、リリース保留（理由記録）として報告する。backlog-auto 再実行はリリース段階から再開する
詳細は [termination-detail.md](references/termination-detail.md) を参照。

## backlog-review 工程（内部工程）

本節は内部工程（workflow STEP を持つ）であり、担当する workflow は backlog-review（backlog-auto stage 3 が Workflow Skill 連携で駆動する内部 workflow）である。
`.agentdev/backlog/intake/promoted/*.md`、`.agentdev/backlog/learning/promoted/*.md`、`.agentdev/backlog/inspect/promoted/*.md` の採用済み成果物を読み込み、分析、統合してユーザーに判定を提示し、承認後に直接 RU（Requirement Unit）を生成する制御構造を所有する。
backlog-review が docs/knowledge/ への知識文書保存へ処置すると判定した採用済み成果物（source type は問わない）は、利用者承認後に docs/knowledge/ へ直接保存され、RU 化を経ない。docs/knowledge/ への書き込みは git 永続化対象の副作用である。REQ / Decision / Design 反映、ガードレール移管、Project Extension 接続、通常の Issue による修正等の具体的実現先へのルーティングは learning 由来を含めて行わず、システム変更を必要とするものは RU として req-define へ渡す（バックログ統合要件の正規昇華経路規定）。
ユーザー承認は RU 作成承認を兼ねる。
backlog-review 工程の入出力契約・ガードレール・RU フォーマット委譲契約の正規情報源は backlog-review command Design（`docs/designs/commands/backlog-review.md`）であり、orchestration stage（STEP-5）は本工程を名レベルで委譲して、工程の内部ロジック（分類、評価、昇格、RU 生成）を STEP に取り込まない。

### 開始条件・入出力・停止条件

- 開始条件: orchestration stage STEP-5（stage 3）の開始可判定後（fan-in 判定で 3系統すべてが正常完了または対象なし終了）
- 入力: backlog-auto stage 3（workflow 連携）から渡される採用済み成果物（`.agentdev/backlog/intake/promoted/*.md`、`.agentdev/backlog/learning/promoted/*.md`、`.agentdev/backlog/inspect/promoted/*.md`）。引数指定時は指定されたファイルパスのみを対象とする。引数なしの場合は全ディレクトリの採用済み成果物を対象とする
- 出力: `.agentdev/backlog/req-units/RU-*.md`（Requirement Unit）、`docs/knowledge/` 配下の知識文書（利用者承認後に直接保存。書き込みは git 永続化対象の副作用）、成功した採用済み成果物の削除、RU 生成結果・知識文書保存結果・backlog 自体の処置結果（知識の削除、保留）・git 永続化結果を含む完了報告（全成功 / partial success / 対象なしのテンプレート別）
- 副作用: `.agentdev/backlog/req-units/` 配下への RU ファイル作成、承認済みの docs/knowledge/ 知識文書の新規・更新・置換・削除（利用者承認後のみ。承認なしの書き込みは行わない）、RU 生成または知識文書保存に成功した採用済み成果物の削除（`.agentdev/{intake,learning,inspect}/promoted/` 配下）、`.agentdev/` 配下の変更と `docs/knowledge/` 配下の知識文書の commit / push。worktree root 配下以外を編集しない
- 停止条件: review unresolved 残存時は RU 生成（STEP-7）、採用済み成果物削除、Git 永続化（STEP-8）等の後続不可逆処理へ進まない。矛盾検出時はユーザー追加判断待ちで停止し、partial success 扱いで矛盾しない成果物のみ RU 化する。promoted 0件時は「対象なし」報告の正常終了

### 制御平面（STEP 一覧）

backlog-review 工程は次の8 STEP で構成する。
各 STEP は再開ポイント（resume point）を持ち（STEP resume point と会話記憶非依存の Decision、`<foundations/durable-state-and-recovery>` Design）、会話コンテキストに依存せず、永続状態（promoted/ 残存成果物、RU-*.md 実ファイルと frontmatter、req-units/ 配下状態）から再開点を再構成する。

| STEP | 名称 | 開始条件 | 結果 | 詳細 reference |
|---|---|---|---|---|
| STEP-1 | 実行前同期・成果物検出 | backlog-review 起動 | 対象成果物一覧（0件時は正常終了） | [references/analysis-composition-and-review.md](references/analysis-composition-and-review.md) |
| STEP-2 | 分析・暫定分類付与 | 対象成果物 1件以上 | 分析結果、RU frontmatter の `tentative_classification` 付与、docs/knowledge/ 知識文書保存・知識の削除・保留の処置候補 | [references/analysis-composition-and-review.md](references/analysis-composition-and-review.md) |
| STEP-3 | 統合・分割判定・depends_on 依存解決 | 分析完了 | RU 構成案（統合・分割判定、depends_on 解決結果）、RU 以外の処置案（docs/knowledge/ 知識文書保存、知識の削除、保留） | [references/analysis-composition-and-review.md](references/analysis-composition-and-review.md) |
| STEP-4 | review（adversarial-review） | RU 構成案確定 | review 結果反映（矛盾は STEP-6 へ引継ぎ。skip 時は従来フロー継承） | [references/review-and-hitl.md](references/review-and-hitl.md) |
| STEP-5 | HITL（ユーザー承認、RU 生成承認を兼ねる） | RU 構成案確定、review skip または完了 | 承認確定（矛盾なし時は単一承認で RU 生成承認と同時に扱う） | [references/review-and-hitl.md](references/review-and-hitl.md) |
| STEP-6 | 矛盾検出・追加判断 | 承認確定 | 矛盾検出結果（なし / あり+追加判断、partial success 扱い） | [references/contradiction-ru-and-persistence.md](references/contradiction-ru-and-persistence.md) |
| STEP-7 | RU 生成・知識文書保存・成功成果物削除 | 承認確定、矛盾処理完了 | `.agentdev/backlog/req-units/RU-*.md`、承認済み docs/knowledge/ 知識文書の保存、RU 化・保存成功成果物の削除 | [references/contradiction-ru-and-persistence.md](references/contradiction-ru-and-persistence.md) |
| STEP-8 | Git 永続化・完了報告 | RU 生成・削除完了 | commit/push、完了報告（テンプレート別） | [references/git-persistence-and-report.md](references/git-persistence-and-report.md) |

### STEP 間の依存と分岐

**review unresolved 残存時**: RU 生成（STEP-7）、採用済み成果物削除、Git 永続化（STEP-8）等の後続不可逆処理へ進まない
詳細は [references/step-details.md](references/step-details.md) を参照。

### 再開プロトコル（永続状態による再開）

会話コンテキストを権威情報源とせず、永続状態から current STEP を再構成する（STEP resume point と会話記憶非依存の Decision）。
優先順位は `<foundations/durable-state-and-recovery>` Design に従う。
SSoT 再構成、identifier 保持、最小 scalar、runtime artifact の 4 層優先順位と current STEP 再構成規則（再開 STEP と承認状態の解釈）の詳細は [references/resume-protocol.md](references/resume-protocol.md) を参照（遅延読み込み）。
HITL（STEP-5）の承認状態は単独では永続状態に記録されない。RU 実ファイルと docs/knowledge/ の知識文書実ファイル（STEP-7 の成果物）を承認証跡として扱い、証跡がない場合は未承認と解釈して STEP-5 をやり直す。不可逆処理（RU 生成、docs/knowledge/ 知識文書保存、採用済み成果物削除）は承認確定後にのみ実行する。

### 主要 Capability Skill 連携

本工程は次の Capability Skill を名レベルで参照する（配布成果物の skill 名レベル参照契約）。
詳細は [references/capability-connections.md](references/capability-connections.md) を参照。

### 共通制約

RU フォーマットと `tentative_classification`、session由来RU、単純コピー禁止、docs/knowledge/ 知識文書保存と backlog 自体の処置（直接保存の手順と操作種別判定）、削除条件、非更新対象、矛盾検出時の扱い、破壊的変更の明示承認、git 永続化（並列実行安全ステージング）、完了報告テンプレートの各制約の詳細は [references/common-constraints.md](references/common-constraints.md) を参照（遅延読み込み）。

## 候補探索（独立探索手段）

backlog-review 工程の既存正規成果物との関係候補の探索は、採用済み成果物に含まれる REQ、Decision、Design、canonical owner 等の明示情報を起点に、README 索引、正規成果物の直接読取、`rg` 等の独立探索手段で行う。
agentdev-traceability の coverage、impact、check を一般文書探索、構造診断、依存関係探索の用途に利用しない。
統合、分割、depends_on 依存解決（backlog-review 工程 STEP-3）の補助 evidence 探索に利用する。

- 探索結果は候補提供であり、統合、分割、depends_on、意味的重複の判断は正規成果物本文と `rg` 等の独立探索での確認後に下す
- promoted artifact 自体を特定の探索機構の正規 node とすることは必須でない

## バックログレビュー統合知識（公開知識節）

本節は公開知識節（workflow STEP を持たず、宣言的定義と判断基準のみを持つ。制御構造を持たない）であり、担当する workflow は backlog-review（backlog-auto stage 3 が駆動する内部 workflow）の統合判断である。
採用済み成果物（promoted artifact）の読み込み、分析、RU への統合、分割判定、矛盾検出、RU 生成、depends_on 依存解決、docs/knowledge/ 知識文書保存を含む backlog 自体の処置（重複・陳腐化した知識の削除、保留）の判定基準と詳細構造を提供する。
工程としての制御構造（STEP 順序、開始条件、停止条件、resume point）は「backlog-review 工程」節が所有し、本節は複製しない。

### 対応する reference

| ファイル | 内容 |
|----------|------|
| [integration-judgment.md](references/integration-judgment.md) | 成果物の読み込み、分析、統合分割判定、depends_on 依存解決、矛盾検出、RU 生成の判定ロジック。adversarial-review 候補判断と内部挿入（backlog-review）の実行時参照 |
| [learning-outcome-routing.md](references/learning-outcome-routing.md) | docs/knowledge/ 知識文書保存と backlog 自体の処置の契約（source type 非依存）。docs/knowledge/ 直接保存の手順、操作種別判定、ユーザー承認境界、git 永続化対象の副作用、成果物ライフサイクルの実行時参照 |

### adversarial-review 候補判断と内部挿入（backlog-review）

本節は backlog-review（adversarial-review caller integration 対象コマンド）における adversarial-review の候補判断基準と内部手続き（候補確定位置、呼出タイミング、矛盾検出への引き渡し）の実行時参照を提供する。
正規原本は `agentdev-backlog-integration` Design「adversarial-review 候補判断と内部挿入」節である（adversarial-review caller integration 共通契約の正規所有指定に従う）。
本節は重複定義せず、詳細は `references/integration-judgment.md`「adversarial-review 候補判断と内部挿入（backlog-review）」節を参照。

呼出元（backlog-review 工程 STEP-4）と本節の主な契約（詳細は Design と reference を正とする）:

| 契約 | 要件 | 概要 |
|---|---|---|
| 候補判断基準 | caller 統合運用要件（backlog-review の review 挿入境界） | review 対象は構成完了時点の RU 構成案。候補判断は補助情報であり自動発動根拠ではない |
| 候補確定位置 | caller 統合運用要件（backlog-review の review 挿入境界） | Step 4（統合・分割判定 + depends_on 解決）完了時点で RU 構成案を確定する |
| 呼出タイミング | caller 統合運用要件（backlog-review の review 挿入境界） | 構成（STEP-3）完了後、承認（STEP-5）前に挿入（順序の正は backlog-review command Design） |
| 矛盾検出への引き渡し | caller 統合運用要件（backlog-review の review 挿入境界） | review で指摘された矛盾は既存矛盾検出ロジックへ渡し、review 内で自動解決しない |
| 発動条件 | 共通の発動契約と呼出元固有のスキップ条件 | 原則実行（初期値オン）。ユーザー明示指定を必須とせず、スキップは backlog-review command Design に定める条件に従う |
| 従来フロー維持 | caller 統合運用要件（backlog-review の review 挿入境界） | 条件非該当時、呼出失敗時は従来フローを維持（順序の正は backlog-review command Design） |
| 副作用境界 | caller integration 共通契約 | `semantic_review`（書き込み禁止型）、新規 artifact 非生成（正は共通配布 Skill `agentdev-adversarial-review`、delegation-contracts Design） |
| accepted finding 反映 | caller integration 共通契約 | accepted finding の RU 構成案への反映は呼出元責務（正は共通配布 Skill `agentdev-adversarial-review`） |
| 再 review 条件 | caller integration 共通契約 | 意味内容変更時のみ再発動可能、同一 finding 再起票禁止（正は共通配布 Skill `agentdev-adversarial-review`） |
| unresolved 時の扱い | caller integration 共通契約 | unresolved 残時は不可逆処理へ進まない（正は共通配布 Skill `agentdev-adversarial-review`） |
| 呼出失敗時の扱い | caller integration 共通契約 | silent skip 禁止、従来フロー維持（正は共通配布 Skill `agentdev-adversarial-review`） |

### docs/knowledge/ 知識文書保存と backlog 自体の処置（backlog-review）

本節は backlog-review における docs/knowledge/ 知識文書保存と backlog 自体の処置（docs/knowledge/ 知識文書保存、重複・陳腐化した知識の削除、保留）の実行時参照を提供する。
backlog-review は promoted artifact を source type に依存しない共通モデルで分析し、docs/knowledge/ への知識文書保存へ処置すると判定した採用済み成果物（learning-promote が知識としての保存適否ありと判定して受け渡したものを含む。source type は問わない）を、利用者承認を経て docs/knowledge/ へ直接保存する正規昇華経路で処理する。当該書き込みは git 永続化対象の副作用である。
REQ / Decision / Design 反映、ガードレール移管、Project Extension 接続、通常の Issue による修正等の具体的実現先へのルーティングは learning 由来を含めて行わず、システム変更を必要とするものは RU として req-define へ渡す。source type をルーティング条件にしない。
正規原本はバックログ統合の要件が正規所有する backlog 自体の処置と docs/knowledge/ 直接保存の要件行であり、本節は配布物側の実行時参照である。詳細は [learning-outcome-routing.md](references/learning-outcome-routing.md) を参照。

### 継続コラボレーションループにおける位置づけ

backlog-review は継続コラボレーションループ（`<workflows/collaboration-loop>` Design）の Backlog 段の実現手段である。
Intake / Learning / inspect の各昇格系統由来の採用済み成果物は本段で統合・分析され、RU 化によって req-define へ合流する。docs/knowledge/ へ直接保存される知識文書は RU 化を経ない。

## 下位 Workflow Skill 連携

名レベルで参照し、契約詳細を複製しない。

- `agentdev-workflow-inspect-docs`: stage 1 工程（診断工程の実行）と stage 2 の inspect 系統（処分工程の再開委譲。診断工程は読み取りと診断結果の出力に限定する工程、処分工程は STEP model の resume point を持つ）
- `agentdev-workflow-req-define`: stage 4 工程（要件定義接続。req-define 自体の壁打ち・承認境界を保存する接続であり、壁打ちを自動化しない）
- `agentdev-workflow-case-auto`: stage 5 工程（実行接続。要件doc 明示指定の単一実行。並列実行制御、依存判断、再開入口は case-auto 側の既存契約の所有であり、本スキルは再定義しない）

## 主要 Capability Skill 連携

- `agentdev-project-extensions`: project extension 読込。子が依存する Capability Skill は子経由で継承され、直接参照しない（backlog-review 工程の Capability 連携は「backlog-review 工程」節を参照する）

## set-state 永続化契約（一気通貫実行）

詳細は [set-state-initiation.md](references/set-state-initiation.md) を参照。

## 重要変更の通知と結果説明

一気通貫実行で子ワークフローの重要変更の通知が親側の実行・結果報告によって失われず、利用者に提示されることを維持する。子の通知は利用者が理解する変更単位に集約し、重複通知を繰り返さない。完了報告（STEP-6）には実際に変更した重要事項、事前の見込みと実績の違い、残る影響、未完了事項を含める。一部成功・一部失敗・未確認・中断を実際の成立状況に応じて区別して報告する。中断・失敗・再開時には通知契約に従い、利用者判断を通知で代替しない。通知のみを理由とする新たな一律停止を設けない。

## 共通制約

- **順序ゲート**: inspect-docs 正常終了前に昇格3系統、3系統完了前に backlog-review を開始しない。stage 3 が正常完了し承認確定 RU 一式が存在する場合を除き、stage 4〜7 を開始しない。基準点が確定できない場合、stage 4〜7 を開始しない
- **直列化契約**: 競合する Git 操作、共有成果物への書込み、ユーザー対話は直列化する。ユーザー対話は対象子ワークフローを識別可能に表示する
- **HITL 境界の維持**: 子の HITL 境界・安全境界・停止条件は子側の所有。壁打ち・承認、RU 承認、リリース条件・公開権限の確認を自動化しない。既存境界の自動化は行わない
- **一気通貫実行の利用者判断境界**: 開始時基準点確認（初期状態・到達不能正式タグの場合の停止）、リリース条件確認、公開権限確認。複数系統が判断待ちの場合はユーザー対話を直列化し、対象子ワークフローを識別可能に表示する
- **手動入力の要求抑制**: 既存の利用者判断境界は維持しつつ、次工程開始のためだけの手動コマンド入力を要求しない。通常の一回起動に手動コマンド入力を追加しない
- **一式対象の限定**: 当該実行で承認確定した RU 一式に限定し、無関係な既存 RU・ドラフト・Issue を取り込まない
- **版基準点の突合**: 完遂後はタグ付与前に差分と一式分の実変更の突合を行い、無関係コミットの混入を検出した場合は報告して利用者判断を求める
- **初期バージョンの停止境界**: 正式なバージョン基準がなく採用済み初期バージョン規則も確認できない場合は、初期バージョン番号を決定せず停止して利用者判断を求める。公開方式・権限・環境が不足する場合も対象と理由を報告し、リリース完了としない
- **公開途中失敗の再開**: 公開途中の失敗・中断時は既存結果を読み戻し、タグの移動・再作成、第二のパッチ番号の消費なしに未完了部分から再開する
- **接続工程の起動境界**: req-define と case-auto は一気通貫実行の接続工程（要件定義接続、実行接続）として workflow 委譲経由でのみ起動する。接続工程を外れた自発的な起動を行わず、GitHub Issue / PR 作成を直接実行しない（Issue / PR 作成は case-auto 実行の内部責務）
- **capture 起動の限定**: capture 系（learning-capture、intake capture）と inspect-skills 相当の診断を自動起動しない
- **単一実行への写像**: 一式は単一の req-define 実行で単一の要件doc に確定し、明示指定で case-auto へ接続する。case-auto は工程境界ごとに新しいセッションで再起動する（初回は確定した要件doc、2回目以降は同一の Root Case を再開入口。再起動は複数起動に計上しない）。引数なし全件処理と一式単位の並ぶ複数起動を用いない
- **並列実行の維持**: 一式を複数グループへ分断して先行グループの全完了を待つ逐次化を行わない
- **完遂判定の厳格化**: set-state のスナップショットと対応表を正とする突合と検証結果の成立でのみ判定し、個別の Issue 終了・PR merge のみで完遂としない
- **版管理の境界**: 実行開始時に基準点を確定し、完遂前にタグ・リリースを作成しない。タグの移動・再作成、同一実行での二つの版番号の消費、major/minor 自動判定を行わない
- **単一書き手**: 上記 set-state 契約どおり
- **部分停止の非連鎖**: 1系統の blocked / failed で独立系統を停止しない
- **対象なしの正常扱い**: promoted 0件でも backlog-review を実行する。一式 RU が 0 件の場合は一気通貫実行（stage 4〜7）を開始せず、リリースを作成せずその旨を報告する
- **親コンテキスト非累積**: 系統別の完了結果のみ保持。子ワークフロー・委譲実行の結果の返却本文は、ステータス（報告用 `completed` / `blocked` / `failed`）、副作用有無を含む判定要約、変更ファイルパス一覧、コミット SHA、Issue/PR 番号、テスト結果の pass/fail 件数、未達事項/ブロッカー、詳細成果物パスの八項目からなる構造化サマリ（本文の上限目安 1,500 文字以内、上限超過時も八項目と詳細参照先を欠落させず超過を明示）を受領し、長大な詳細は詳細参照先のパス/URL 参照で到達する。完遂判定は既存の突合手続（義務スナップショット・対応表）で行う
- **実装分類**: manager-orchestrator

## See Also

- **`<workflows/workflow-skill-model>` Design**: Workflow Skill 契約の正
- **`<foundations/durable-state-and-recovery>` Design**: resume point
- **`<workflows/collaboration-loop>` Design**: 要求入口ループ駆動点
- **一気通貫実行の実行契約 REQ とパッチリリース規則の Decision（accepted）**: 版番号規則・リリース条件・公開操作の正
- **backlog-auto command**: 本スキルの呼出元
- **backlog-review command Design**: backlog-review 工程の入出力契約・ガードレール・委譲契約の正規情報源
- **`agentdev-backlog-integration` Design**: バックログレビュー統合知識（公開知識節）の判断基準の正規原本
- **`agentdev-workflow-lifecycle`**: work_type 判定基準、フェーズ定義、前工程からの引き継ぎ（upstream handoff）判定
- **`agentdev-workflow-intake-promote`**: intake 抽出、promote 判定（公開知識節）
- **`agentdev-workflow-inspect-docs`**: REQ 構造診断（公開知識節）
