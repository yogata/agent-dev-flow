# 最終検証の実行と checker 実行経路（docs-and-design-promotion STEP-3-1）

> 本 reference は `agentdev-workflow-case-close` references `docs-and-design-promotion.md` STEP-3-1 の詳細資料である。
> 検証義務に基づく試験範囲選択、bun test 実行形態、checker コマンドの実行経路と stdout 退避形式、case-close が使用する検査ツールを扱う。

## 最終検証の実行（検証義務に基づく試験範囲選択）

STEP-3 の最終検証は、当該 Case の変更内容、依存関係、リスク、受け入れ条件および正規契約から導出される検証義務から、必要な試験・検査の範囲を決定して実行する（検証義務ベースの試験範囲選択）。変更ファイルに直接対応する試験に加え、影響を受ける関連機能および共通基盤の試験を評価対象に含める。試験範囲を安全に限定する根拠が不足する場合、および利用者または正規契約がリポジトリ全体の試験を明示要求する場合は、リポジトリ全体の試験を正規の方法で実行する。試験範囲の選択は、テスト影響範囲検出 gate と変更誘発境界リスク分析の既存機構の適用拡大として行い、新しい品質ゲート・恒久台帳を追加しない。execution contract または test strategy で確定・合意済みの検証方法を選択の判断だけでは縮小しない（検証方法弱化禁止の維持）。試験範囲の選択根拠および除外根拠の記録は完了条件照合の対象とし、判定結果の記録は QG-4 で照合する。
検証義務がリポジトリ全体の試験を要求する対象では、full integrity suite（bun test 全件）の実行と機械受理を現行どおり必須とする。検証義務がリポジトリ全体の試験を要求する場合、または試験範囲を安全に限定できない場合の bun test 実行形態は、bun test 実行形態契約（3 cwd 分割実行、依存パッケージ前置、環境ラベルを含む正規形）に従う。正規形契約の本体は `agentdev-quality-gates/references/qg-4-final-acceptance.md` を参照。

**選択された検証範囲の実行義務の省略禁止**: STEP-3 では、検証義務がリポジトリ全体の試験を要求する対象では full integrity suite（bun test 全件）実行を省略しない。対象 Case が宣言的データ・config（extension yaml、plugin 追加対象設定、判断境界文言、配布物文言）を期待値に持つテストへ影響する変更を含む場合を含め、検証スイート全体の実行を個別 checker の部分実行で代替しない。試験範囲を選択した case では、選択した検証範囲の実行義務を省略せず、実行対象・結果・除外根拠の記録（変更対象と関連試験の対応づけを含む）を揃え、関連試験の欠落または根拠のない除外を残さない。無条件除外や 0 件実行の成功扱いは発生させない。機械工程 script（close_mechanical_steps.ts）の verification-scope-selection step が full-repository 宣言と selected 宣言の検査を担う。評価の具体例として、配布物の文言・パス・期待値を参照する pin 試験や契約試験（scripts 配下の試験を含む）は、変更ファイルに直接対応しない試験であっても関連試験として評価対象に含まれているかを確認する。実行担当の記録に参照する試験の選択根拠・除外根拠がなく pin 試験を実行していない case は、関連試験の欠落として不合格とする。根拠のない除外、および 0 件実行を成功として扱った記録も不合格とする

**実行結果の解析と保存証跡の関係**: 実行済み full suite・checker の件数、失敗明細、サマリーの表示変更は、保存済み証跡（退避ファイル、PR 本文検証差分セクション、SSoT コメント）の読み戻しで行う。同一情報の取得だけを目的とした full suite や checker の再実行をしない。再実行の正当理由（変更後検証、環境変更、失敗由来分類、非決定的失敗の再現確認、必須独立検査、証跡欠落）と証跡の必須要素（標準出力、標準エラー、終了コード、版、検査範囲、実行環境）の正は `agentdev-quality-gates` スキル Design「QG-4 検証証拠の再利用と再実行条件」節が所有し、本 reference は再規定しない。close の最終検証（検証義務に基づき選択された必要な試験・検査、配布物変更を含む case の3検査結果確認、QG-4 checker 実測）を origin/main 取り込み済み・マージ直前の branch HEAD で実行する既存契約は維持し、case-run の保存結果だけによる省略を行わない。省略を行わない対象は選択された必要検証範囲の実行義務であり、検証義務がリポジトリ全体の試験を要求する case ではリポジトリ全体の試験の実行義務である。保存出力の欠落、切断、タイムアウト、検査範囲欠落を完全な合格証拠として扱わない。

- **実行コマンド**: `bun test ./src/`。`./` prefix 付きで対象ディレクトリを明示指定する（必須ステップ）
- **timeout 明示指定**: bun test フル suite 全体実行を含む検証の実行指示は、実行 timeout を明示指定する。全体実行の実測所要時間は既定 timeout を超え得るため、**300〜600 秒の指定を標準**とする。timeout 未指定（既定値での打ち切り）で全体実行を打ち切った結果を fail 証跡として扱わない
- **N/M 件数突合**: 実行結果の「Ran N tests across M files」の N/M 件数突合を実施する（必須ステップ）。直前実績と比較して件数が急減していないかの妥当性を検証する。固定値の期待値化は行わない
- **stdout・stderr 分離退避の常時付与**: stderr 出力ランナー（bun test 等の検証ランナー）を含む検証の実行には、stdout と stderr の分離退避（stdout.log / stderr.log の分離ファイル退避）を常時付与する。分離退避の接続点は stderr 出力ランナーの検証実行（script 外の直接実行）である。機械工程 script 呼び出し自体のリダイレクトラップは現行 runner（spawnSync 既定の stdio pipe）が bun test の stderr を内部捕捉するため証跡成立手段にならない
- **件数突合の根拠**: 「Ran N tests across M files」の N/M 件数突合の根拠は stderr 退避ファイル（件数サマリーの出力先）に置く。検証差分には既存の検証差分記録規約（agentdev-workflow-templates SKILL.md 検証差分セクション）に従い、保存先・終了コード・checker の版・検査範囲・実行環境を記録し、保存先と根拠ファイルを明記する。報告 JSON 単体を件数突合の受理根拠にしない
- **証拠記録**: 実行 cwd と起動コマンド形式（prefix・パス指定を含む）を PR 本文のテスト結果の証拠へ明記する
- **cwd 依存テスト混在スイートの運用注記**: 対象スイートには cwd 依存テストが混在するため、カレントディレクトトリビアな実行（`bun test` 単体等）で代替しない
- **QG-4 checker 実測の実施時点**: full integrity suite および個別 checker の実測は、merge 直前の origin/main 取り込み済み branch HEAD で実施する。検出した新規 NG の出所が自 Case 変更であることを evidence として記録し、provenance-tracked baseline への登録漏れを検査する（詳細3要素は `agentdev-quality-gates` references `qg-4-final-acceptance.md`「QG-4 checker 実測手順（merge 直前 HEAD・evidence 化・baseline 登録漏れ検査）」節を参照）

**baseline 更新手順の provenance 規約（撤廃済み）**

baseline（NG baseline・BaselineFile・恒久免除レジストリ）の更新と provenance 規約は baseline 機構の撤廃（docs-check 要件の baseline 撤廃行群、Epic #4126 Phase 4）に伴い廃止済みである。検出違反は免除せず対象側の直接修正で解消し、参照是正系 ACT（旧パス→新パスの参照解消等）は当該変更の Case 内で完結させる。

## case-close が使用する検査ツール

- `cli.ts --workflow case-close`（`--files <PR 変更ファイル一覧>`、targeted docs guard で実行）
- `check_knowledge_docs.ts`（`--root <検査対象 root>`、`docs/knowledge/**` 変更を含む場合に実行。知識文書の構造・README 列挙整合の正規担当）
- `extensions 整合性検査`（`cli.ts`、配布物パターンまたは `.agentdev/extensions/**` のいずれかを変更した場合に実行）
- `check_distribution_boundary.ts`（`--profile source`、PR 変更ファイルが配布 command/skill ソース面に含まれる場合に実行）
- `check_autogen_freshness.ts`（AUTOGEN 鮮度 gate。squash merge を伴う境界 close 時に実行）
- `bun test ./src/`（full integrity suite 実行、QG-4 合格基準による検証で実行）
- test_strategy（QG-4 完了条件確認）

**checker コマンドの実行経路（安定実行経路）**: stdout 証跡（機械可読レポート）を要する checker の実行は、モジュール import 経由（`node --experimental-strip-types`）を標準経路とする。bun run 等の CLI 経由で実行する場合は、Windows + bun 環境で process.exit の終了タイミングにより stdout レポートが失われることがあるため、process.exit 前に stdout の flush を保証する終了手順を例外経路として用いる。契約は checker 実行契約（checker 実行契約と検出基盤規則 Design）「安定実行経路」節を参照する。

**checker コマンドの stdout 退避形式**: 上記 checker コマンドは exit code が意味を持つコマンド（非ゼロ exit = 違反検出等の観測対象）であるため、実行と stdout 取得は 検証コマンドの stdout 証跡退避形式（`spawnSync` による status/ stdout 分離取得 + `fs.writeFileSync` の UTF‑8 明示書き出し）。
非ゼロ exit 時も JSON レポート（stdout）を Evidence として保持し、`>` リダイレクトや PowerShell 変数格納で退避しない。
