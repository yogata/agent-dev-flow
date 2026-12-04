# Capability Skill 連携とトレーサビリティ利用（capability-links）

req-define が利用する Capability Skill 連携とトレーサビリティ能力の利用規約である。

## 主要 Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する。他 Skill の内部構造（protocol 名、Step 名、Section 名、見出し名、references 内部パス）へ直接依存しない。

- `agentdev-req-analysis`: セッションコンテキスト検知、壁打ちメソドロジー、分析観点、detailed gates、チェックボックス品質基準
- `agentdev-req-file-manager`: 既存REQ照合方法論
- `agentdev-decision-file-manager`: Decision判断基準（manual reference）
- `agentdev-architecture-advisory`: Decision要否確認ゲートの助言委譲
- `agentdev-workflow-lifecycle`: work_type・Scale 判定、前工程引き継ぎ判定
- `agentdev-adversarial-review`: req-define の review 呼出
- `agentdev-project-extensions`: project extension 読込（5セクション、fail-open）
- `agentdev-traceability`: トレーサビリティ能力（coverage、impact。既存の明示的な対応関係と変更影響候補の確認。fail-open）
- 定型状態確認集約（case-open スキル配下の読取専用の単一実装。実行時パス `.agents/skills/agentdev-workflow-case-open/scripts/src/collect_status_summary.ts`）: git 作業状態・対象ファイル整合・滞留キュー・GitHub 状態の定型確認の機械的集約。本スキルは複製実装を持たない（重複実装禁止）

## トレーサビリティ能力の利用

本スキルは `agentdev-traceability` の coverage と impact を、既存の明示的な対応関係と変更影響候補の確認（STEP-3 既存REQ照合、STEP-4 要件展開）に利用できる。
問い合わせ結果は候補提供であり、変更対象、正規所有者、対象範囲の確定に用いない。

- トレーサビリティ情報だけで変更対象、正規所有者、対象範囲を確定しない
- impact の空結果を「影響なし」の根拠としない
- 将来作成される実装成果物または検証手段との対応関係を推測して正規情報として保存しない
- REQ の保存内部責務（`agentdev-req-file-manager` 委譲）は Design 対応、実装対応、検証対応のいずれかを作成する責務を持たない。新規要件の保存時点でこれらの対応が存在しないことを理由に保存を失敗させない
- 保存対象の要件行のうち検証対応を任意とする行がトレーサビリティポリシーへ明示登録されているかを保存結果に記録できる。未登録（検証対応必須扱い）であることを理由として保存を失敗させない
- agentdev-traceability の不在、実行失敗、空結果、候補過多だけを理由として workflow を停止しない（fail-open）。README 索引の参照や探索サブエージェントによる独立探索（判断主体は対象パスが確定している単一ファイルの限定的確認のみ直接実行）で継続し、正規成果物そのものの異常とトレーサビリティ機能側の異常を区別する


## トレーサビリティ能力の利用


- REQ の保存内部責務（`agentdev-req-file-manager` 委譲）は Design 対応、実装対応、検証対応のいずれかを作成する責務を持たない。新規要件の保存時点でこれらの対応が存在しないことを理由に保存を失敗させない
- 保存対象の要件行のうち検証対応を任意とする行がトレーサビリティポリシーへ明示登録されているかを保存結果に記録できる。未登録（検証対応必須扱い）であることを理由として保存を失敗させない
