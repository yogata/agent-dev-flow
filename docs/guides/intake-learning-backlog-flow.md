<!-- ADF-COVERS(implementation): REQ-008-010, REQ-008-011 -->
# Intake / Learning / Backlog フロー

作業候補、学びの収集から RU（Requirement Unit）生成までの流れを説明する。

## 概要

AgentDevFlow には、課題を収集して要件化につなげる3段階のパイプラインがある。

```
Intake パイプライン → Backlog パイプライン → req/case パイプライン
Learning パイプライン ↗
```

- **Intake**: 具体的な修正対象が特定できる作業候補を収集する
- **Learning**: 再発防止の知見、判断ミス、手順漏れを蓄積する
- **Backlog**: 両パイプラインの採用済み成果物を RU に統合する

## Intake と Learning の境界

両パイプラインは以下の基準で振り分ける。

- 具体的な修正対象が特定できる → Intake
- 再発防止の知見、判断ミス、手順漏れ → Learning
- 両方の性質を持つ → Intake 項目と Learning 項目に分割

## Intake パイプライン

具体的な作業候補、不整合、未回収課題の収集、レビュー、採用判断を行う。

### 状態遷移

```
inbox/ → promoted/（採用 item の inbox 元ファイルは削除）
       ↘ 即時削除（reject、commit message に却下理由を記録）
```

### コマンド

| 前工程の生成物 | 実行主体 | 出力 |
|----------|------|------|
| ユーザー手動入力・クローズ済み Issue/PR の残課題抽出 | 会話経由の intake capture（`agentdev-workflow-intake-promote` スキル「公開知識節（intake pipeline）」節） | `inbox/` |
| `inbox/` | intake-promote workflow（backlog-auto stage 2 が駆動） | `promoted/`（inbox 元ファイルは削除） |

### 各ディレクトリの役割

| ディレクトリ | 役割 |
|-------------|------|
| `inbox/` | 収集された気づき、課題の一次受け |
| `promoted/` | backlog-review 入力用の採用済み成果物 |

採用、却下いずれの判断も inbox 元ファイルは即時削除とする。
監査証跡は commit message（reject の場合は却下理由を含める）で確保する。

`promoted/` はフラット構成で、ディレクトリ配置で route / status を表現する。

## Learning パイプライン

再発防止に使う知見の蓄積、分類、昇華を行う。

### 状態遷移

```
inbox/ + deferred/ → promoted/
```

### コマンド/スキル

| 前工程の生成物 | 実行主体 | 出力 |
|----------|------|------|
| 観測（case-run 中等） | 会話経由の learning capture（`agentdev-workflow-learning-promote` スキル「公開知識節（learning capture 入口と learning pipeline 共通知識）」節） | `inbox/` |
| `inbox/` + `deferred/` | learning-promote workflow（backlog-auto stage 2 が駆動） | `promoted/` |

### 各成果物の役割

| 成果物 | 役割 |
|--------|------|
| `inbox/` | 未整理の Learning エントリを受け溜めるキュー（1トピック1ファイル）。会話経由の learning capture で蓄積し、採用判断完了後に処理済みファイルが削除される |
| `deferred/` | 分類済みエントリの蓄積（継続的に再評価される living pool）。未処分、保留中、再評価対象を保持する |
| `evaluation-report.md` | 採用判断の内部フェーズで生成される一時成果物（非公開） |
| `promoted/` | 昇華判定済み成果物の配置先。フラット構造 |

### エントリ形式

13項目形式で記録する。
問題事象、発生局面、検知方法、根本原因、自律対応内容、ユーザー確認有無、REQ/Decision/Design 影響、横展開観点、再発条件、予防策候補、想定反映先、関連、タグ。

## Backlog パイプライン

Intake/Learning 両方の採用済み成果物を RU に統合する。

### コマンド

| 前工程の生成物 | 実行主体 | 出力 |
|----------|------|------|
| `promoted/`（intake/learning） | backlog-review workflow（backlog-auto stage 3 が駆動） | `RU-*.md` |

backlog-review workflow は分析と統合結果をユーザーに確認する（HITL）。
承認後に直接 RU を生成する。

生成された RU 一式は `/agentdev/backlog-auto` の一気通貫実行で req-define → case-auto へ自動接続され、一式全体の完了判定とパッチリリース作成まで進む（利用者判断境界は維持）。
手動の `/agentdev/req-define` 起動も従来どおり利用可能である。

### RU の粒度

- N:1（複数の採用済み成果物を 1 RU に統合）可能
- 1:N（1 つの採用済み成果物を複数 RU に分割）可能
- 採用済み成果物の単純コピー（パススルー）は不可

### セッション由来 RU

チャット内でユーザーと合意形成済みの内容は、セッション由来 RU として直接 `.agentdev/backlog/req-units/` に保存できる。
RU 本文は後続工程（req-define）で必要な情報を自足し、整理済みの合意形成内容のみを保存対象とする。

## RU の削除ルール

| トリガー | 実行主体 | 対象 |
|----------|-------------|------|
| Definition 確定 + VERIFY 成功 | case-ready（case-auto 駆動） | 該当 RU ファイル |
| 採用済み成果物の RU 化成功 | backlog-review workflow（backlog-auto 駆動） | 該当する採用済み成果物 |

case-ready（内部 lifecycle 段階）は Definition 確定後に RU を削除し、RU パスを docs 永続文書の根拠参照から除外する。
RU は一時成果物であり、永続化未完了の場合は残置する。

## 矛盾検出

採用済み成果物間に矛盾が検出された場合、矛盾する成果物を RU 化せずユーザーに確認する。
矛盾しない成果物は通常通り RU 化を継続する（一部成功）。

## 追跡Issue（別系統）

追跡Issue（会話経由の `agentdev-issue-management` スキル利用）は、開発中の未解決事項を管理する Intake / Learning とは別系統の課題管理である。

- **管理単位**: GitHub Issue（role: tracking）。docs/ 配下に課題ファイルの文書種別は設けない（REQ-049）
- **操作**: 起票、検索・参照、更新、コメント追加、保留、再評価、実行準備完了、解決、反映確認、クローズ、再オープン。読み書きは Custom Tool `agentdev_gh` の操作契約経由で行う
- **要件化への接続**: 実行が確定した未解決事項は req-define 経由で要件化し、case-open（case-auto 駆動）が別の Case Issue を作成する
- **指示方法**: サブコマンドや引数を覚える必要はなく、自然言語で指示する

## 状態モデルと `.agentdev/` の位置づけ

状態と配置の基準は [DEC-038](../decisions/DEC-038.md)、一時成果物の扱いは [REQ-008](../requirements/REQ-008.md) を参照する。概要は [成果物、状態モデル](artifacts-and-state.md) を参照する。
