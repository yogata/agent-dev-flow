# 文章品質・書込み規約（write-guard-norms）

> 本 reference は `agentdev-workflow-lifecycle` SKILL.md「文章品質・書込み規約（反復規則の単一原本）」節である。

## 文章品質・書込み規約（反復規則の単一原本）

本節は、case 系 workflow（agentdev-workflow-case-auto、case-open、case-ready、case-revise、case-run、case-close、workflow-issue）で適用する書込み guard の説明の本文の原本である。
各 workflow の project extension rules に反復していた規則エントリは Phase B（extensions 抜本縮減）で除去され、本節が規則の唯一の実装点である。工程側 references は対象範囲と呼出条件のみを保持し、本節への名レベル参照により規則本文を消費する。規則本文を各ファイルへ複製しない。本節の配置変更は公開契約の変更として扱う。

### 書込み guard の拒否対象・許可対象と拒否後の回復

書込み規律を強制する guard の検出対象（実効範囲）は次のとおりであり、文書が規定する拒否対象・許可対象はこの実効範囲と一致する。

| guard | 拒否対象 | 許可対象 |
|---|---|---|
| textlint 書込み前 guard（pre-write plugin） | docs/** を対象とする書込みのうち、拒否対象（hard）違反を含む内容のディスク反映。プロジェクトルート外パスへの書込み（いずれも fail-closed） | プロジェクトルート内の標準対象外ファイルへの書込み |
| 配布依存境界 guard | src/common/commands/agentdev/** と src/common/skills/agentdev-*/** への書込みのうち、producer 側 concrete ID（要件・Decision・ADR 系 ID と未分類の大文字-数字系 ID）、docs の要件・Decision・ADR 系パス、producer リポジトリの blob/raw URL、producer 側トレーサビリティ metadata の直書き（いずれも fail-closed。検査不能も拒否） | リポジトリ top-level の traceability/ 配下 sidecar への対応宣言登録。OS の一時ディレクトリ等の配布対象外パスへの書込み |
| GitHub 書込み guard | agentdev_gh Custom Tool を迂回する生 gh WRITE コマンド（issue・pr・label・release 等の WRITE 系サブコマンドと gh api の書込みメソッド）の bash 経由実行（fail-closed） | gh の読み取り系コマンドと、agentdev_gh Custom Tool 経由の書込み |

guard による書込みブロックは fail-closed として維持し、guard の解除・迂回を行わない。
拒否後の回復は、許可された配置先への変更による: プロジェクトルート外への書込みが拒否された場合は、作成先をプロジェクトルート内の実行時作業領域（worktree 実行時は worktree root 配下。退避ファイルの分類規律に従う）へ変更する。別の書込み手段で同じプロジェクトルート外の配置先へ書き込む選択肢（別 API 経路での迂回書込み）は案内しない。配布物本文への直書きが拒否された場合は、対応関係を traceability sidecar へ登録する（書込み手段の代替ではなく配置先の変更）。
worktree 操作文脈での標準手段への切替と退避配置の分類規律は、`agentdev-git-worktree` スキル「書込み guard 運用指針」節を参照する（必要なときだけ参照する条件付き参照）。

### 障害対応知識の条件付き参照

例外回復・検証の障害知識は本文へ複製せず、次の条件が発生したときだけ参照先を読む。通常工程の常時手順は縮小してよいが、次の参照経路を通じて障害時の回復手順へ到達できることを維持する:

- shell inline・heredoc に起因するコンテンツ伝達破損（3機構）の別個の検知方法と判別、切替手段: docs/knowledge/windows-git-bash-inline-content-corruption.md
- bun test の実行形態逸脱（3分割正規形からの逸脱）の検知条件と判別観点: docs/knowledge/bun-test-execution-form-drift-signals.md
- checker CLI の stdout 証跡が Windows + bun で失われる問題の安定実行経路: docs/knowledge/checker-cli-stdout-loss-on-windows-bun.md
- 長時間機械工程の timeout 切断耐性と証跡の stdout/stderr 分離退避: docs/knowledge/long-running-mechanical-step-background-execution.md
- worktree 環境差 fail の由来分離手順と依存前提の実行形態知見: docs/knowledge/worktree-environment-fail-classification.md
- PowerShell 経由の UTF-8 破壊（一括読み書き・パイプ・リダイレクト）の標準回避手段: docs/knowledge/windows-powershell-bulk-io-corruption.md

