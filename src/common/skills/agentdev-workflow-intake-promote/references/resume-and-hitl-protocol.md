# intake-promote の自律確定とHITL境界・再開プロトコル

intake-promote workflow スキルの自律確定とHITL境界、再開プロトコル（永続状態による再開）、current STEP 再構成規則である。親文書は SKILL.md である。

## 自律確定とHITL境界

各 item の分類確定は、横断契約Design（extension 経由で解決）「HITL 判断確定原則」節（人間判断への引き上げ条件の完全な一覧と promote 系への適用）に基づいて行う。自律確定可否は一意性ではなく、正規契約からの導出または委譲された裁量の範囲かで判定する（intake 分類確定契約の自律確定と HITL 限定条項）。本スキルは判定表を重複保持しない（判断方法・確定権限・人間判断境界の統一モデル）。

- **判定位置**（intake-promote command Design「自律確定の判定位置とHITLフォールバック」節）:
  - classification（STEP-1）: 取得可能な根拠から採用・保留・却下を正規契約からの導出または委譲された裁量の範囲で確定できる item は自律確定候補とする
  - review（STEP-2）: 自律確定候補のうち対論型レビューが必要な item は review を経た後に確定する
  - HITL（STEP-3）: ユーザー判断が必要な item のみを HITL 対象とする（intake 分類確定契約の HITL 限定条項）
  - persistence（STEP-4、STEP-5）: 確定済み分類に従い自動実行する
- **部分自律確定**: 同一実行内に自律確定可能 item とユーザー判断必要 item が混在する場合、未決項目に依存しない item を先行確定し、ユーザー判断必要 item のみ HITL 対象とする
- **HITL 提示形式**: STEP-3 ではユーザー判断が必要な item のみを提示し、自律確定済み item は確定内容の報告にとどめる
- **証跡**: 自律確定 item の判定結果、主要根拠、HITL不要理由は既存の分類結果、完了報告を優先利用して記録し、新規永続成果物を必須としない
- **空入力**: 処理対象が空の場合は HITL を発生させず正常な「対象なし」として完了する（STEP-1 の inbox 空分岐）
- **安全境界**: 破壊的変更の明示承認（`POL-destructive-change-explicit-approval`）等、明示承認そのものを安全境界と要求する契約は自律確定によって迂回しない

## 再開プロトコル（永続状態による再開）

会話コンテキストを権威情報源とせず、永続状態から current STEP を再構成する（STEP resume point と会話記憶非依存）。
優先順位は `<foundations/durable-state-and-recovery>` Design に従う。

1. SSoT 再構成: `.agentdev/backlog/intake/inbox/` と `.agentdev/backlog/intake/promoted/` の実ファイル状態
2. identifier 保持: item ファイルパス、採用済み成果物パス
3. 最小 scalar: 採用・保留・却下の件数
4. runtime artifact: 暫定分類表、adversarial-review findings（caller 統合共通契約の finding lifecycle）

### current STEP 再構成規則

| 永続状態の観察結果 | 再開 STEP | 承認状態の解釈 |
|---|---|---|
| inbox に item 残存、promoted に対応成果物なし | STEP-1 | 未確定（暫定分類と自律確定候補判定をやり直し、ユーザー判断必要 item があれば HITL をやり直す） |
| promoted に採用済み成果物保存済み、inbox 元ファイル残存 | STEP-5 | 承認済み（persistence 完了の実ファイルが承認証跡。再承認を求めない） |
| inbox が空、promoted に成果物存在、commit 未実行 | STEP-5（git 永続化から） | 承認済み |
| reject 相当の削除完了、commit に却下理由未記録 | STEP-5（commit message 確定から） | 承認済み |
| 保留 item のみ残存、他の振り分け完了 | STEP-5 の残処理または STEP-6 | 承認済み |
| 全 item の振り分けと commit/push 完了 | STEP-6（完了報告のみ） | 承認済み |

HITL（STEP-3）の承認状態は単独では永続状態に記録されない。
そのため、persistence の成果物（promoted 実ファイル）を承認証跡として扱い、証跡がない場合は未確定と解釈して STEP-1（自律確定候補判定を含む）からやり直す。自律確定済み item も同様に persistence の実ファイルをもって確定証跡とする。
不可逆処理（inbox 削除、reject 即時削除）は確定後にのみ実行する。
