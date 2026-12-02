---
name: agentdev-issue-management
description: GitHub Issue の作成・更新・リンク・確認の安全手順を提供する運用 skill（手続きのみを提供し判断基準は持たない）。USE FOR: Issue 操作の安全手順、操作後の VERIFY 手順、親Epic/子 Issue 間リンク確認（親Epic: #N パターン検証）、Epic 実行構成表の子状態更新の安全手順、Issue 更新時の前後内容比較、取りまとめ反映の部分成功区別・読み戻し再試行・重複防止（更新失敗回復の実行経路組み込み）。DO NOT USE FOR: Epic/child Issue の作成順序判断、Issue 本文テンプレート選定、gh CLI のエンコーディング対策。
---

# `agentdev-issue-management`

GitHub Issue の作成、更新、リンク、確認を安全に行うための操作手順を提供するスキルである。
Custom Tool `agentdev_gh`（書き込みは Tool 内部の読み戻し検証で完了）と連携し、Issue 操作特有の安全性要件を補完する。

## 対象コマンド

| コマンド | 本スキルの利用目的 |
|----------|-------------------|
| `case-open` | Issue 作成後の VERIFY、親Epic/子 Issue リンク確認、Epic 実行構成表の生成・子状態更新の安全手順 |
| `case-close` | Issue 本文更新時の前後内容比較、コメント追記後の VERIFY、Parent Issue 本文更新の安全手順、取りまとめ反映の部分成功区別・読み戻し再試行 |
| `case-revise` | 再合意済み Definition 変更の Issue 関連付け、コメント追加後の通常検証、前後内容比較 |

## 参考文献

| トピック | 参照先 |
|----------|--------|
| Issue 操作の安全性手順（操作別手順、リンク確認、Epic 更新、前後比較、部分成功回復） | `references/issue-operation-safety.md` |
| 委譲接続点・呼出形式・検索規律の適用形（tracking 3 規則、search 選択性、再試行判断） | `references/call-form-and-search-discipline.md` |
| 検索 0 件の二重確認・偽陰性規律・population 実測・issue_update の引数制約 | `references/search-zero-and-population.md` |
| Epic 表更新・前後比較・全文置換モデル・取りまとめ反映の手順 | `references/update-and-reconcile.md` |
| 作成後確認・リンク確認・内容検証・履歴保持の手順 | `references/verification-and-history.md` |
| 起動環境障害の診断・回復、障害中断からの再開 | `references/issue-operation-recovery.md` |

## 動作指針

- 本スキルの各手順は Custom Tool `agentdev_gh` の操作と連携する。読み取り、書き込みの基本安全性（文字コード、一時ファイル、読み戻し検証）は Tool が内部で担保する。
- Issue 操作特有の安全性要件（リンク確認、テーブル整合性、前後比較、プレースホルダー残存検証）を本スキルが補完する。
- issue_create、issue_update、comment_create の呼出は「`agentdev_gh` 標準呼出形式」（本文・タイトルの二重引用符回避、labels 引数の明示）に従う。
- 各書き込み操作（作成、更新、コメント追加）ごとに個別に VERIFY を実行すること（一括検証は不可）。
- 取りまとめ経路での複数対象の反映（本文・コメント・Epic テーブル等）では、部分成功（コメントのみ成功、本文のみ成功、Epic のみ未反映）を成功扱いにしない。操作単位の冪等キーを伴う反映計画を作成し、読み戻し突合で不足分を特定してから再試行し、反映済みの対象を再書込みしない（「取りまとめ反映の部分成功区別と読み戻し再試行」節。突合の決定的実装は `scripts/` 配下の reconcile CLI が所有する）。
- 更新回復用のローカル記録（未反映分の保持）は未反映内容と識別情報に限定し、第二の作業定義・恒久状態源として扱わない（原本要件は Case Issue 工程記録モデルの REQ 文書。要件行レベルの対応は repository top-level の traceability/ sidecar が正）。

## Issue 本文の記載粒度ガイドライン

Issue 本文では、変動しやすい実測値ではなく、作業対象を安定して再特定できる識別子を中心に記載する。対象 Issue 番号、REQ 行 ID、Design 節、ファイルパス、検証項目 ID などを明示し、行番号や件数は補助情報として扱う。

### 記載例

- 良い例: `REQ-{NNNN}-{NNN}` の契約値を `agentdev-artifact-validation` スキルの SKILL.md の公開検証契約へ反映する。
- 良い例: `TS-{NNN}` を実行し、`agentdev-issue-management` の参照導線が実在する本文へ到達することを確認する。
- 避ける例: 「42 行目を直す」「現在の 3 箇所を修正する」のように、編集で変動する位置や件数だけを完了条件にする。

対象範囲が一部である場合は Issue 番号、OU/REQ 識別子、対象パスを列挙し、全体評価が必要な場合は「全体」と明記する。最新状態の確認結果と evidence は識別子を添えて記録し、後続工程が同じ対象を再解決できるようにする。

## See Also

- Custom Tool `agentdev_gh`（GitHub I/O 操作。エンコーディング、一時ファイル運用、読み戻し検証は Tool 内部。検証失敗時のリトライ判断は呼び出し側。）
- `agentdev-workflow-templates`（Issue 本文の構造、テンプレート（`issue_desc_feature.md`, `issue_desc_bug.md`, `issue_desc_epic.md`, `issue_desc_child.md`）、コメントテンプレート、完了報告テンプレート、リポジトリ参照リンク規約。）
- `scripts/`（取りまとめ反映の読み戻し突合・重複防止・回復記録生成の決定的実装。reflect-reconcile CLI。純関数 + argv 入力 + stdout JSON 出力）

## 禁止事項

- 本スキルで Issue 本文の構造、テンプレートを定義しないこと（`agentdev-workflow-templates` の責務）
- 本スキルで Epic/child Issue の作成順序、Wave スケジューリングを定義しないこと（`case-open` command の責務）
- 本スキルで RU 削除、完了報告を扱わないこと（`agentdev-req-file-manager`/ テンプレートの責務）
- 本スキルで work_type 判定、ラベル体系を扱わないこと（`agentdev-workflow-lifecycle` の責務）
