# QG-4: Final Acceptance Gate

case-close で PR マージ前に、最終受け入れ状態を確認する Gate。
本ファイルは QG-4 の判定基準、検査観点を定義する。
共通契約は [common-gate-contract.md](common-gate-contract.md) を参照。


## 目次と分割先

- v4 Quality モデルへの接続、検査観点 1〜5、完了条件（識別子中心）: references/qg-4-viewpoints-1-5.md
- 検査観点 6〜9: references/qg-4-viewpoints-6-9.md
- 検査観点 10〜11: references/qg-4-viewpoints-10-11.md
- bun test フル suite 正規形の構成確認・分割実行の枠組み: references/qg-4-full-suite-normal-form.md
- 3 cwd 分割実行: references/qg-4-full-suite-cwd-split.md
- 証跡解析・環境ラベル・fail 由来分類・3点対照手順: references/qg-4-fail-analysis.md
- 配置・checker 実測手順・観点 12 検査手順・チェックボックス評価具体手順・traceability 前提手順・委譲接続点・責務境界: references/qg-4-procedures.md
- 本文書保持: 検査観点 12、bun test フル suite 正規形の機械受理基準と既知欠陥登録様式、pass/ fail 基準

## 検査観点
### 1. 完了条件チェックボックス全達成

判定基準本文（観点 1〜5）: references/qg-4-viewpoints-1-5.md

### 2. CI 通過確認
### 3. docs 整合性（機能追加固有）
### 4. 文書分類ポリシー適合
### 5. close 時 Design/ commands/ skills 更新漏れ（局所確認）
### 6. test strategy 処理完了

判定基準本文（観点 6〜9）: references/qg-4-viewpoints-6-9.md

### 7. 機械横断是正向け完了判定
### 8. PR 対象範囲 vs 全体 判定マトリクス
### 9. 識別子中心評価の運用実例集
### 10. フル suite 機械受理（bun test 正規形）と検証義務ベース試験範囲選択の照合

判定基準本文（観点 10〜11）: references/qg-4-viewpoints-10-11.md

### 11. 正規契約からの検証義務導出と完了判定の双方向忠実性
### 12. 完了条件単位の最終評価と非循環証拠

完了条件単位の評価区分（観点 11 で導出した検証義務に基づく pass / fail / blocked / not applicable）の適用、証拠の意味対応、全称・不存在条件の反例探索、非循環証拠、反例の対象外化禁止、検証方法弱化禁止、必須未達存在時の close 拒否、親横断義務の Epic/Root 最終終了時評価を検査する（quality-gate-model Design「QG-2 / QG-4 の受け入れ義務保存拡張」節の実行時詳細。完了条件単位の評価区分と Gate 判定値の写像境界は common-gate-contract「完了条件単位の評価区分と Gate 判定値の写像境界」節）。

検査手順: references/qg-4-procedures.md を参照する。

上記の構造的検査（証拠・根拠の性質検査、必須未達の集約、close 可否判定）は `agentdev-workflow-case-close` スキル配下の実行コード `scripts/src/final-acceptance.ts` の決定的関数 `evaluateFinalAcceptance` で行う（case-close STEP-2 の完了条件単位最終評価と同一の判定処理を消費する）。本関数は既存の QG-4 判定手順が消費する決定的検査であり、新しい品質ゲート、新しい結果状態、恒久的な受け入れ義務台帳を構成しない。

判定:

- **fail**: 形式的一致のみの達成証拠、評価範囲を被覆しない反例探索、工程状態の循環利用、反例の分類のみによる達成扱い、同等性未確認の検証方法変更による pass、根拠のない not applicable、必須未達の残存、必須未達の warn 通過、親横断義務未成立での Epic/Root close が存在する。
- **pass**: 完了条件単位の評価区分が正規契約から導出した検証義務に基づき適用され、証拠が意味命題を立証し、全称・不存在条件の反例探索が評価範囲を被覆し、非循環証拠で判定され、必須未達が存在せず、子完了と親横断義務が分離判定されている。
## bun test フル suite 正規形（実行形態契約）

構成確認と分割実行の枠組み: references/qg-4-full-suite-normal-form.md を参照する。3 cwd 分割実行: references/qg-4-full-suite-cwd-split.md を参照する。証跡解析〜3点対照手順: references/qg-4-fail-analysis.md を参照する。機械受理基準と既知欠陥登録様式は本文書に保持する。

### 機械受理基準

本基準は、検証義務がリポジトリ全体の試験を要求する対象（試験範囲を安全に限定できない案件、利用者または正規契約による明示要求、正式リリースのリリース対象コミット）におけるフル suite 実行の受理判断に適用する。
フル suite の受理判断は、次の受理由件の記録が PR 本文に機械的に検証可能な形で存在することを満たす場合のみ pass とする。
受理由件は記録の存在と形式で判定し、判定者による内容の裁量判断を含まない（観点 10 の判定基準）。

1. 正規ランナー構成確認の記録: 正規ランナー構成確認（package.json scripts 定義等の確認結果と判定した正規ランナー）の記録が存在すること
2. 正規形実行の記録: 3 cwd 分割それぞれの起動コマンド（`./` prefix 付き、cwd はリポジトリルート）の実行記録が存在すること
3. 環境ラベルの記録: 環境ラベルの3要素（実行環境、junction 伝播状態、依存パッケージ状態）が記録されていること。採取手順は「環境ラベル」節のとおり
4. 件数突合の記録: 各分割実行の「Ran N tests across M files」件数が記録されていること
5. fail 全件の由来分類: fail が 0 件、または全 fail に由来分類（変更由来 / pre-existing / 実行形態由来 / 不明）が付与され、由来不明が 0 件であり、実行形態由来と分類した fail については実行形態規律へ適合させて再実行した結果の採用が記録されていること
6. baseline 基準の明示: 由来判定が remediation 開始前の baseline commit 基準で行われたことが記録されていること
7. pre-existing fail の baseline 再現確認の記録: pre-existing と分類した fail がある場合、ワークツリー変更ゼロの baseline commit で同一テストを再実行した同一 fail 再現確認の記録が存在すること。baseline 再現確認は detached worktree による baseline 比較（`agentdev-git-worktree` worktree-operations「git stash 運用手順（一時退避）」の detached worktree 標準手順、stash を使わない）で実施したことが記録から確認できること。単独→フル再実行の証拠順序と同一環境件数比較の実施は「fail 由来分類」節の証跡手順に従う
8. 終了コードの記録: 各分割実行の終了コードが記録されていること。記録する終了コードは検証コマンド自体の終了コードであり、表示用のパイプや後続処理の終了コードへの変換を行わない。非ゼロ終了・timeout 打ち切り・切断した実行結果を pass 証拠として扱わない。この禁止は、由来分類記録を欠く生の実行結果単独を pass 証拠としない意味として適用する
9. 実行ランナー版の記録: 実行した正規ランナーの版（bun のバージョン等）が記録されていること。必要な版境界（ランナー版変更後に該当する再検証）を判別できる情報とする
10. 検査範囲の記録: 各分割実行の対象ディレクトリ（`./` prefix 付き指定）と実施範囲が記録されていること。worktree での分割③ 対象欠落（plugins 未伝播）等の環境差を含む実施範囲が記録から判別できること。検査範囲が欠落した実行結果を完全な合格証拠として扱わない

いずれかの記録が欠落する場合、由来不明の fail が残存する場合、未登録の既知欠陥を合格の根拠にする場合は fail とする。

#### bun test suite fail の既知欠陥登録様式（機械受理基準の記録一式）

bun test suite の fail に対する既知欠陥の登録様式は、本節の機械受理基準の受理由件の記録一式（受理条件5の fail 全件の由来分類記録・受理条件7の pre-existing fail の baseline 再現確認記録・provenance・件数記録）とする。恒久台帳は新設せず、既存の PR 本文検証差分セクションが当該記録一式の登録として機能する。checker NG の provenance 付き NG baseline 登録（「QG-4 checker 実測手順」節）と bun test suite fail の登録様式は並列な既知欠陥登録経路であり、未登録の既知欠陥を合格の根拠にする結果の拒否は文言変更後も維持する。

## QG-4 checker 実測手順（merge 直前 HEAD・evidence 化・baseline 登録漏れ検査）

詳細: references/qg-4-procedures.md

## pass/ fail 基準

- **pass**: 上記 1, 2, 6, 7, 8, 11, 12 を満たし（3, 4, 5, 9 は warn 以下、10 は検証義務がリポジトリ全体の試験を要求する対象ではフル suite 機械受理を必須とし、試験範囲を選択した case では選択範囲の実行・除外記録を必須とする）、マージ可能。
- **fail**: 観点 1（未達チェックボックス）、観点 2（CI 失敗）、観点 6（test strategy 未処理項目）、観点 7（機械横断是正の再 grep 証拠未記載）、観点 8（PR 範囲 vs 全体の評価スコープ決定不能、または決定スコープで未達）、観点 10（検証義務がリポジトリ全体の試験を要求する対象でのフル suite 機械受理基準の記録欠落・由来不明 fail の残存、試験範囲選択 case での実行・除外記録の欠落・根拠のない除外・省略された実行義務、明示要求がある case での範囲縮小による全試験未確認）、観点 11（正規契約に根拠のない非該当化、独自必須化、合格申告依存の判定、単一手段の全義務代替、根拠のない not applicable）、観点 12（形式的一致のみの達成証拠、評価範囲を被覆しない反例探索、工程状態の循環利用、反例の分類のみによる達成扱い、同等性未確認の検証方法変更、必須未達の残存または warn 通過、親横断義務未成立での Epic/Root close）。構造化エラーで停止。
- **partial**: CI pending 等、判定に必要な証拠が未取得。証拠取得後に再判定。

QG-4 は最終受け入れの二値性が強く、`pass`/ `fail` を基本とする。
`partial` は CI 保留等の例外的状況のみ。

## 完了条件チェックボックス評価の具体手順

詳細（責務帰属を含む）: references/qg-4-procedures.md

## traceability check の横断 durable state 前提手順

詳細: references/qg-4-procedures.md

## See Also

- [common-gate-contract.md](common-gate-contract.md)
- [qg-3-implementation-deviation.md](qg-3-implementation-deviation.md)（前工程の実装乖離検出。QG-4 は QG-3 pass を前提とする）
- **agentdev-workflow-orchestration**: 達成判定プロトコル、証拠ソース
- **agentdev-issue-management**: Issue 本文更新、前後内容比較
