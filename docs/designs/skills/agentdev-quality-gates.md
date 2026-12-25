---
title: `agentdev-quality-gates` Design
status: accepted
created: 2026-06-21
updated: 2026-12-25
---
<!-- ADF-COVERS(implementation): REQ-007-001, REQ-007-003, REQ-007-004, REQ-007-005, REQ-060-005 -->
<!-- ADF-COVERS(design): REQ-007-014, REQ-007-015, REQ-060-005 -->

# `agentdev-quality-gates` Design

## 目的

AgentDevFlow 主ワークフローの品質ゲート QG-1〜QG-4 の判定基準、検査観点を提供する参照専用スキル。

## 適用対象

- QG-1（Definition Integrity Gate）: req-define / Definition 保存（case-ready / case-revise）での要件定義の構造的完全性検証
- QG-2（Acceptance Criteria Coverage Gate）: case-ready での完了条件の必達要件網羅性検証
- QG-3（Implementation Deviation Gate）: case-run での実装乖離検出、分類
- QG-4（Final Acceptance Gate）: case-close での最終受け入れ確認

主ワークフロー（req-define / case-open / case-ready / case-revise / case-run / case-close）のみ適用。
Design 保存は独自 QG を持たず QG-1、QG-4 で担保される。

## 提供する判断、操作

- 各 Gate の pass / warn / fail / partial 判定基準
- 乖離分類（QG-3）: no-deviation / impl-bug / spec-bug / scope-creep
- evidence-first 原則
- Gate 結果フォーマット
- 各 Gate の検査観点
- QG-4 の合否判断（完了条件単位の評価区分、評価スコープの判定、verify-only closure の達成判定の基準）。本スキルが所有し、case-close は評価の実行、チェックボックスの更新、結果の記録を担う（REQ-032-048、REQ-096-013）

## 参照する references

SKILL.md が全 Gate 共通契約と各 Gate の Gate レベルの合否基準（pass / warn / fail / partial の判定基準）を持ち、通常経路の Gate 判定は SKILL.md 単体で完結する。`references/` は特定条件でのみ読む観点別の判定基準、検査手順、正規形、機械受理基準に限定し、Gate 別の reference を SKILL.md の Gate 一覧表から参照する。ファイルの一覧は SKILL.md の同表が正とし、本 Design は重複して列挙しない。Gate レベルの合否基準を `references/` に複製しない。

bun test 単独実行・ファイル単体指定の実行形態規約は配布 `references/` が本文として持ち、`references/` に Design への参照文言は置かない（REQ-060-005）。

## 現在の動作

- 参照専用（read-only）knowledge base
- ファイル編集、Issue 作成、PR 作成、マージ、テスト実行は行わない
- 自動ループバック禁止（QG-3 / QG-4 fail 時は推奨アクション提示、ユーザー決定）

## QG-2 拡張: artifact-specific quality control 投影検証

QG-2 は REQ-017 execution contract 確定を支援するため、次の検証を追加する。

### 検証項目

(a) 変更予定成果物から導出される全ての必須品質能力が test strategy へ反映されていること。
    対応表は artifact-quality-control-routing Design を正とする。
(b) 各 test strategy 項目（Issue 本文では完了条件の検証項目）が、条件（成果状態）、検証方法、合格条件（反例条件を含む）の3要素を持つこと。不合格時の処置（on_failure）は、既定の処置（修正して再検証）と異なる特別な処置が必要な場合に限った任意記載とし、その欠落を不合格としないこと
    （REQ-008-048、REQ-008-049 に準拠）。
(c) 完了条件が成果状態であり、必須能力の呼出自体が完了状態とされていないこと
    （AG-002、REQ-017-003）。

### 適用範囲

- case-ready による初回の受入検査時（検証ゲートで実行。REQ-061-054）
- case-revise → case-ready による新契約更新時
- legacy Issue（必須セクション不存在）には適用しない

### 既存 QG-2 との関係

既存の QG-2 完了条件網羅性検証（REQ 必達要件 → 完了条件 mapping）に加え、
artifact-specific quality control の投影検証を追加する。
既存の7観点は維持する。

## full integrity suite 合格基準（QG-4）における bun test 実行形態契約

検証義務がリポジトリ全体の試験を要求する対象（試験範囲を安全に限定できない案件、利用者または正規契約による明示要求、正式リリースのリリース対象コミット）における QG-4 の full integrity suite 実行における bun test の実行形態は、3 cwd 分割正規形とする。
正規形の詳細定義は `agentdev-quality-gates` スキルの references/qg-4-final-acceptance.md「bun test フル suite 正規形（実行形態契約）」が所有し、本 Design は品質統制側の契約を所有する:

- ① integrity suite、② src 側 skill script テスト、③ repo ルート系 guard テスト（plugins・発行系等）の3分割実行とし、各実行の cwd はリポジトリルート（worktree root または main root）に統一する
- 実行手順には `./` prefix 付きの対象ディレクトリ明示指定を必須ステップとする
- 分割② の実行前に、`bun install --cwd src/opencode/skills/agentdev-project-extensions/scripts` による依存パッケージ前置を行う（node_modules は gitignore 対象のため worktree へ未伝播）
- 実行結果の「Ran N tests across M files」の N/M 件数突合を必須ステップとする。直前実績と比較して件数が急減していないかの妥当性を検証する（固定値の期待値化は行わない）
- cwd 依存テストが混在するスイートは、カレントディレクトリトリビアな実行（`bun test` 単体等）で代替しない運用注記を付す
- QG-4 の適用正規形は tools/plugins テストを含む完全形である（B拡張）。plugins・発行系等の repo ルート直下テスト（分割③）を full suite の受理対象から除外しない

QG-4 機械受理基準: フル suite の受理判断は、次の受理由件の記録が PR 本文に機械的に検証可能な形で存在することを満たす場合のみ pass とする。受理由件は記録の存在と形式で判定し、判定者による内容の裁量判断を含まない:

1. 正規形実行の記録: 3 cwd 分割それぞれの起動コマンド（`./` prefix 付き、cwd はリポジトリルート）の実行記録
2. 環境ラベルの記録: 実行環境、junction 伝播状態、依存パッケージ状態の3要素
3. 件数突合の記録: 各分割実行の「Ran N tests across M files」件数
4. fail 全件の由来分類: fail が 0 件、または全 fail に由来分類（既知欠陥、環境依存、当該変更起因）が付与され、由来不明が 0 件
5. baseline 基準の明示: 由来判定が remediation 開始前の baseline commit 基準で行われたこと

integrity suite のコマンド数期待値は、公開コマンド列挙からの導出（動的化）により実コマンド数と整合させ、固定期待値による恒常 fail を発生させない。期待値の導出には最小件数下限の検証を併設し、漏れ検出の意味を損なわない。期待値の導出手段の実装は integrity suite 側の責務である。

QG-4 の識別子中心評価の構造は維持する（固定値期待値化による脆化を行わない）。
case-close / docs-check の full suite 実行手順と PR 本文テンプレート（Test Strategy 結果欄）への記録欄追加は case 実施側の適用とする。

QG-4 final acceptance の変更ファイル突合検証における I/O 操作の表記契約は、Custom Tool `agentdev_gh` 操作契約（pr_changed_files 経由の取得）に準拠する。生 gh CLI コマンド表記は配布 reference（references/qg-4-final-acceptance.md）にのみ現存し得るため、当該表記の置換は配布側 realization で実施し、本 Design は表記契約の確認として対応する。検証内容（PR 変更ファイルの取得と files_checked / Issue 本文との突合）は現行どおり維持する。

QG-4 の full suite 実行における追加の実行形態契約は次のとおりとする。

- 重い検証の並行抑制: QG-4 の full suite 実行では、同一の実行内で bun test の実行、全量整合性チェック、型検査など多数のプロセスを起動する重い検証を並行して起動しない。同一の実行とは、1 回の合格判定のために同じワークツリーで実行する検証の全体を指し、実行者や起動タイミングが異なることで別の実行として扱わない。QG-4 の手順が定める必須の独立検証は省略せず、重い検証に該当しない独立した軽い検証（単一の checker の実行など）は並列のまま実施する。並行して起動した重い検証の有無は既存の実行記録へ残す。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行した結果で判定し、同時に動いた事実だけでは原因とみなさず、原因を確認できない fail は後の合格で取り消さない（bun test 実行形態契約のタイムアウト値の節による）。再実行でも fail が解消しない場合は、変更由来、pre-existing、実行形態由来、不明のいずれかへ改めて由来分類する。3 cwd 分割正規形（分割単位・cwd 規律）と独立検証の実施は変更しない
- 分割① の起動対象は tests を保持する原本のパスとする。tests を配布対象から除外した配布投影のパスは対象 0 件・終了コード 1 となるため、起動対象にしない。修正後の分割① は分割② に含まれるため、分割① は integrity suite の独立 gate として重複して実行し、和集合の件数突合では分割① を加算しない。起動コマンドの本文は `agentdev-quality-gates` スキルの references/qg-4-final-acceptance.md が所有する
- 検証の合否は終了コードと結果の内訳（bun test の fail 件数、checker の ok と failures 等）で判定し、走査件数の一致だけを合格の根拠にしない。対象 0 件の実行は検査を実施していない無効実行として、合格とも違反検出とも区別して記録する

## QG-4 検証証拠の再利用と再実行条件

検証・検査の実行と、その結果の表示・解析を分離する。実行手順の正規形は `agentdev-quality-gates` スキルの references/qg-4-final-acceptance.md が所有し、本 Design は品質統制側の契約を所有する（REQ-007-014/015）。

- 検証証跡は標準出力、標準エラー、終了コード、版、検査範囲、実行環境を保持する。保持先は既存の証跡チャネル（PR 本文検証差分セクション、SSoT コメント）とし、新しい証跡基盤を追加しない。退避ファイルは記録が作成されるまでの一時資材（工程間引継ぎ資材）であり、恒久証跡の保存先に含めない。恒久証跡には退避先・保存先のパスを含めない（REQ-007-015）
- 件数、失敗明細、サマリーの表示変更は保存済み証跡から行い、同一情報の取得だけを目的としたテスト・検査の再実行をしない
- 再実行は正当理由に該当する場合のみ実行する。正当理由は変更後検証、環境変更、失敗由来分類、非決定的失敗の再現確認、必須独立検査、証跡欠落とする
- 保存出力の欠落、切断、タイムアウト、検査範囲欠落は完全な合格証拠として扱わない。既存の timeout 打ち切り扱い（fail 証跡としない）、件数突合、PowerShell コンソール表示を証跡扱いしない規律を維持する
- QG-4 機械受理基準の記録対象に終了コード、版、検査範囲を追加する
- 必須の版境界における再検証、close の最終検証（origin/main 取り込み済み・マージ直前の branch HEAD での実行）、QG-4 独立再検査、選択された検証範囲の実行義務の省略禁止、および検証義務がリポジトリ全体の試験を要求する対象における full suite 実行の省略禁止は維持する。同一版でも必要な再現確認・独立検査を拒否しない。裸の bun test 一発（対象ディレクトリを明示指定しない単体実行）で正規の全体網羅検証を代替しない
- QG-4 の必須独立再検査・close の最終検査の実行義務を緩和せず、工程証跡としての再実行条件は本節が所有する
- 検証に失敗が含まれる場合、検証証跡に失敗全件のテスト名と失敗メッセージを読み取り可能な形で含める。失敗明細を省略する出力設定で得た出力を失敗の由来分類の根拠に使わない。保存済みの証跡が失敗明細を欠く場合は完全な合格証拠として扱わず、失敗明細を含む出力が得られる実行形態で再実行してから由来分類を行う。失敗明細が保存済みの証跡に存在する場合、明細の表示だけを目的に再実行しない

## 対象外

- テストの実行、型チェック、Lint、ビルド（各コマンドのローカル検証ステップ責務）
- ファイル編集、REQ 更新、Issue チェックボックス更新（各コマンド責務）
- Issue / PR / コメントの作成（各コマンド責務）
- コマンド固有の手順（Steps / Guardrails）の置き換え
- docs 全体の意味レビュー（inspect-docs 責務）
- 適用範囲外ワークフロー（inspect-* / intake-* / learning-* / backlog-*）

## 検証観点

- 各 Gate 固有の判定基準への適合
- evidence-first 原則の遵守
- 乖離分類（QG-3）の正確性
- Design status 昇格（draft → accepted）と QG-4 の連携

## See Also

- [quality-gate-model.md](../quality/quality-gate-model.md)（Design 定義）
- [commands/req-define.md](../commands/req-define.md), [commands/case-ready.md](../commands/case-ready.md), [commands/case-revise.md](../commands/case-revise.md), [commands/case-open.md](../commands/case-open.md), [commands/case-run.md](../commands/case-run.md), [commands/case-close.md](../commands/case-close.md)（適用先）
- REQ-001（REQ/Design 責務分離の徹底）

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: 0 件
- **決定的処理委譲先**: なし（判定実行は各工程の検証資産）
- **知識提供**: QG 定義・受入基準
