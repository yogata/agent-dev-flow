# 設計PR作成の随伴手順（definition-pr-adjacent-procedures）

> 本 reference は `agentdev-workflow-case-open` references `definition-pr-and-idempotency.md` の worktree junction 伝播状態確認、frontmatter updated 再実測対象範囲の特定、PR 作成（実変更がある場合）、投影不備判明時の正規訂正経路差し戻しの各節である。

#### worktree 実行時の junction 伝播状態確認（機械工程の前置）

機械工程の script 呼び出しと品質ゲート実行の前に、worktree 内 `.opencode/` の実在構成を実測し、junction 伝播状態を確認する。

1. worktree 内 `.opencode/skills/` の実在構成を実測する。git 管理対象の repo 検査基盤実体のみが存在し、`agentdev-*` junction は伝播しない（`.opencode/plugins/` の junction も未伝播）。確認結果は実行記録の環境ラベル（実行環境、junction 伝播状態、依存パッケージ状態）へ記録する
2. junction 系 skill scripts および plugins 系 gate を用いる検査は、`agentdev-git-worktree` references（worktree 構造的制約）「main root 実体 + --root 指定による読取系 checker 実行手順」節の汎用手順に従い、main root 実体から `--root <worktree root>` 指定（必要に応じ `--files` 併用）で実行する
3. 検査対象が 0 件に解決された実行を clean 扱いや検査省略として採用しない。checker 側の zero-targets 事前警告を含む出力を確認してから結果を採用する

#### frontmatter updated 再実測の対象範囲の特定

設計PRの merge 直前に実施する frontmatter `updated` 再実測（case-ready 側の品質検査手順）に先立ち、再実測対象範囲（変更を伴う docs ファイル群）を次の手順で特定する。

1. 設計PRの変更ファイル一覧から docs 配下の変更対象ファイル群を抽出する（merge-base 起点 `git diff --name-only <baseRef>...HEAD -- docs/` による抽出。実変更のない Case では適用なし）
2. PR 作成時点の対象範囲を盲信せず、merge 直前の branch HEAD（origin/main 取り込み済み）で対象範囲を再特定する。PR 作成後に追加・修正された docs 変更を対象範囲から漏らさない
3. 特定した対象範囲と merge 直前 HEAD での再実測結果（frontmatter `updated` と設計PR 差分の一致）を受入側の品質検査へ引き継ぐ。再実測は commit 済み HEAD に対して実施し、未 commit 変更が残る working tree での代替実測を行わない

#### PR 作成（実変更がある場合）

1. head branch push（前段）: `git push -u origin definition/issue-{N}` を実行し、push 出力で remote branch 名と upstream 設定が意図した先であることを確認する。pr_create は remote に存在する branch を head とするため、push を pr_create より手前に位置させる
2. 並行 case-open 実行時は、PR 作成前に正規所有である case-open Design「並行 case-open の作業隔離規律」節の隔離検査（merge-base 起点 `git diff --stat "$MB" HEAD` による自 Case 差分検査、`git log --oneline "$MB"..HEAD` によるスタック構造判定、明示パス指定ステージ、1-writer 侵害検知時の早期断念）を実行する。origin/main 直指定の diff は merge-base 起点検査の代替にしない
3. PR 作成は `agentdev_gh` の pr_create で行い、GitHub Draft PR ではない通常 Pull Request として作成する（draft 指定は公開契約に存在しない）。要求には対象識別（対象 Root Case Issue の番号を number で指定）を含める。対象識別を欠く要求は Tool が受理しない（GitHub 実装は対象を head branch で特定するため number は作成対象解決には使用しないが、要求への含めは公開契約の同一性のために必須）。PR 本文は script の提案本文を意味レビューした上で verbatim で記録する。実変更判定: Definition Package と canonical Definition の比較で差分が空の場合は実変更なし → PR を作成せず STEP-5 へ進む。実変更のない Case（bugfix / maintenance / docs_chore 等）では作成しない
4. REQ 行変更（新規行の追加・移管・廃止等）を伴う設計PRでは、PR 作成前に Design の ADF-COVERS 宣言の追随反映を確認し、トレーサビリティ check で当該 REQ 行の missing-design が 0 件であることを確認する（missing-design 0 件ゲート。coverage `--req` による実測帰着確認を併用する。coverage は advisory・fail-open であり、check の判定を代替しない）。**宣言形式は design 役割タグ付きの ADF-COVERS 宣言を標準とする**。missing-design が残る場合は既存 sidecar の `design` セクションへの追加を標準の宣言先とする。宣言追随が Definition に含まれておらず missing-design が 0 件でない場合は PR を作成せず、Definition Package の構成へ戻して宣言追随を確定する。coverage `--req` のカンマ連結指定は複数 REQ 行の union の関係一覧を返し、行単位の design 対応帰着証明には使えない。行単位の確認は coverage 単行実行または check --req の missing-design findings による

### 投影不備判明時の正規訂正経路差し戻し（Definition 確定後）

正規所有は case-open Design「受け入れ義務保存の投影」節であり、本節は STEP-4 / STEP-5 の実行手順を提供する。Definition 確定後に投影不備（合意済み入力の必須受け入れ義務の欠落・縮小・反転、対応先のない義務の残存）が判明した場合に適用する。STEP-3 の受け入れ義務の忠実性照合（root-case-and-definition-package.md）を通過した Definition が対象になる。

1. **非公式補完の禁止**: 判明した投影不備を消費済み入力で実行契約へ非公式に補完しない。実行手順・PR 本文・コメント等での義務の再定義、暗黙の補完、補いの記載を行わない
2. **不備内容の記録**: 投影不備の内容（対象の義務、差異種別〔欠落・縮小・反転・対応先なし〕、判明した箇所と影響範囲）を検証記録（実行記録）と設計PRに記録する
3. **正規の訂正経路への差し戻し**: 修復を正規の訂正経路（req-define 再合意を経る case-revise 等）へ差し戻す。case-open 側では Definition の確定済み内容を変更せず、差し戻し先と理由を検証記録へ残す

