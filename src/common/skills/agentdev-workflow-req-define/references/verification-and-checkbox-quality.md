# 検証手段の質基準・チェックボックス品質基準・Decision閾値判定ブリッジ

要件分析観点（analysis-viewpoints.md）から分割した検証手段の質基準（production-equivalent verification の定義、判定基準、証跡契約との時点分担、test strategy 定義への適用）、チェックボックス品質基準（測定可能、一意、実装可能）、Decision閾値判定ブリッジである。

## 検証手段の質基準

test strategy 設計時点（req-define）で選択する検証手段の質を判定する基準である。
production-equivalent verification の要件が正規所有する一般原則を、test strategy 定義工程へ適用する。

### production-equivalent verification の定義

production-equivalent verification とは「本番を完全複製することではなく、対象リスクに関係する実行・依存・環境境界を十分再現した検証である」。
検証手段の質は「常に特定環境でテストする」等のプロジェクト固有ルールで判定せず、境界の再現性で判定する。

### 判定基準

test strategy 設計時点で検証手段を選択する際、次の3観点で質を判定する。

| 観点 | 判定内容 |
|---|---|
| 対象リスクとの対応 | 検証手段が導出済み case-specific risk（対象リスク）に関係すること |
| 境界の再現性 | 検証手段が対象リスクに関係する実行・依存・環境境界を再現すること |
| 完全複製の不要性 | 対象リスクに関係しない境界まで本番と同一にすることを検証手段へ要求しないこと |

判定の適用例:

- 対象リスクに関係する境界を再現した検証は、特定環境を使用しなくても production-equivalent と判定する
- 特定環境でのテスト実施等のプロジェクト固有ルールは本基準の対象外である（本基準で要求しない）
- 変更誘発境界リスク分析で case-specific risk が導出されない場合、対象リスクが存在しないため本基準の判定対象も生じない

### 完了時点の証跡契約との時点分担

production-equivalent verification の完了時点（case-run/case-close）の証跡契約は、検証スイート合格判定、fail 由来分類、検証環境記録、baseline 再生成の4項目であり、完了時点の証跡契約を正規所有する要件群が正規所有する。
本セクションはこれらを複製せず参照に留める。設計時点（req-define）では検証手段の質を判定するのみであり、完了時点の証跡記録は扱わない。

### test strategy 定義への適用

test strategy 定義工程は、本基準による質判定の結果を test strategy 項目（verification / pass_criteria / on_failure の3要素）へ反映する。
適用点は `agentdev-workflow-req-define` STEP-4「test strategy 定義」であり、定義自体の原本は本セクションである。

## チェックボックス品質基準

Issue本文のチェックボックスが満たすべき品質条件。

### 測定可能

完了/未完了が客観的に判定できること。

- ❌ 「処理を最適化する」
- ✅ 「レスポンス時間を200ms以下にする」

### 一意

1つのチェックボックス = 1つの要件。
複合要件は分割する。

- ❌ 「認証機能の実装とテスト」
- ✅ 「認証APIの実装」「認証フローのテスト」

### 実装可能

1つのチェックボックス = 1つのPRで実装可能な粒度。

- ❌ 「システム全体のリファクタリング」
- ✅ 「ユーザーモジュールのリファクタリング」「決済モジュールのリファクタリング」

## Decision閾値判定ブリッジ

技術判断がDecision閾値に達するかの基準。

### Decisionが必要な判断

- アーキテクチャ変更: システム全体の構造、主要コンポーネント間の関係に影響
- 複数システム影響: 技術スタック選択、データモデル、認証スキームなど
- 長期間有効な決定: 将来の開発、運用に長期的影響を与える
- 取り返しがつかない変更: 後で変更するコストが高い、困難

### Decision閾値未満

- 単一モジュール内の実装選択
- ライブラリのマイナーバージョン選択
- コーディングスタイル、命名規約

### Decision参照

Decisionが必要と判定された場合 → `agentdev-decision-file-manager` スキルの判定基準を参照する。
Decision候補記録までを責務とし、Decisionファイル作成は Definition 保存内部責務（case-ready / case-revise）+ `agentdev-decision-file-manager` に委譲する。
