---
name: agentdev-issue-management
description: GitHub Issue の作成・更新・リンク・確認の安全手順と、追跡Issue の論理スキーマ・状態遷移・Comment 規律を扱う運用 skill。Issue 操作と VERIFY、追跡Issue の Comment 判断時に参照する。
---

# `agentdev-issue-management`

GitHub Issue の作成、更新、リンク、確認を安全に行うための操作手順を提供するスキルである。
Custom Tool `agentdev_gh`（書き込みは Tool 内部の読み戻し検証〔送信本文と読み戻し本文の正規化後 sha256 照合〕で完了）と連携し、Issue 操作特有の安全性要件を補完する。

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
| 追跡Issue 操作別の Tool 操作契約と状態遷移、`issue_list` の絞り込み挙動、Tool 呼出の 3 規則、verification-incomplete 復帰手順 | `references/tool-operations-and-recovery.md` |
| Comment 利用規律（検討経過の更新と削除） | `references/comment-discipline.md` |
| 追跡Issue の論理スキーマ（要約） | `references/logical-schema-summary.md` |
| 追跡Issue 本文の標準構造 | `references/issue-body-standard-structure.md` |
| Custom Tool 未登録ホスト（Codex / Antigravity）での GitHub 操作 | `references/host-adapter-guidance.md` |

## 動作指針

- 本スキルの各手順は Custom Tool `agentdev_gh` の操作と連携する。本文は本文ファイルのパス（body_file）で渡し、本文ファイルの読み取りとパス境界、正規化後の本文の sha256 照合は Tool が内部で担保する。
- Issue 操作特有の安全性要件（リンク確認、テーブル整合性、前後比較、プレースホルダー残存検証）を本スキルが補完する。
- issue_create、issue_update、comment_create の呼出は「`agentdev_gh` 標準呼出形式」（本文は body_file で渡す、labels 引数の明示）に従う。
- 各書き込み操作（作成、更新、コメント追加）ごとに個別に VERIFY（成功結果の sha256 と、本文ファイルに同一の正規化〔CRLF を LF へ置換し末尾の改行を除去〕を施して計算した値の機械比較）を実行すること（一括検証は不可）。
- 取りまとめ経路での複数対象の反映（本文・コメント・Epic テーブル等）では、部分成功（コメントのみ成功、本文のみ成功、Epic のみ未反映）を成功扱いにしない。操作単位の冪等キーを伴う反映計画を作成し、読み戻し突合で不足分を特定してから再試行し、反映済みの対象を再書込みしない（「取りまとめ反映の部分成功区別と読み戻し再試行」節。突合の決定的実装は `scripts/` 配下の reconcile CLI が所有する）。
- 更新回復用のローカル記録（未反映分の保持）は未反映内容と識別情報に限定し、第二の作業定義・恒久状態源として扱わない（原本要件は Case Issue 工程記録モデルの REQ 文書）。

## Issue 本文の記載粒度ガイドライン

Issue 本文では、変動しやすい実測値ではなく、作業対象を安定して再特定できる識別子を中心に記載する。対象 Issue 番号、REQ 行 ID、Design 節、ファイルパス、検証項目 ID などを明示し、行番号や件数は補助情報として扱う。

### 記載例

- 良い例: `REQ-{NNNN}-{NNN}` の契約値を `agentdev-artifact-validation` スキルの SKILL.md の公開検証契約へ反映する。
- 良い例: `TS-{NNN}` を実行し、`agentdev-issue-management` の参照導線が実在する本文へ到達することを確認する。
- 避ける例: 「42 行目を直す」「現在の 3 箇所を修正する」のように、編集で変動する位置や件数だけを完了条件にする。

対象範囲が一部である場合は Issue 番号、OU/REQ 識別子、対象パスを列挙し、全体評価が必要な場合は「全体」と明記する。最新状態の確認結果と evidence は識別子を添えて記録し、後続工程が同じ対象を再解決できるようにする。

## 追跡Issue操作（tracking 軸の論理スキーマと操作）

追跡Issue管理の共通知識と操作能力である（追跡Issue管理の知識を本スキルが併せて提供する）。
要件定義、方式設計、実装、レビュー、検証、外部確認等で生じた未解決事項を、発生から検討、保留、解決、正規成果物への反映確認まで継続して追跡する。

### 責務と境界

- 追跡Issueは GitHub Issue を Case Issue（req/case パイプラインの実行票）と共有する管理単位であり、論理 role（tracking / case）により区別される。role、kind、状態と状態遷移、物理マッピング、本文標準構造の正は追跡Issue論理スキーマ一元管理 Design が所有し、本スキルはその運用記述を提供する
- 追跡Issueへの I/O は Custom Tool `agentdev_gh` の操作契約（issue_create、issue_read、issue_update、comment_create、comment_list、issue_close、issue_list、issue_reopen）経由でのみ行う。Comment の更新（comment_update）、削除（comment_delete）は Comment 利用規律（後述）に従う場合に限り利用する。ラベル名等の物理値への写像は Tool 内実装が機械適用するため、本スキルおよび上位層は論理 role を Tool 操作契約で扱い、kind と追跡Issue状態は本文標準構造の項目として表現する
- GitHub 版ではリポジトリ内に課題ファイルを作成し、commit しない。ローカル版は同一の操作契約でローカルIssueが読み書きされる（Tool が差し替わるため、本スキルは環境差を意識しない）
- Issue の存在自体を Agent の実行許可としない。追跡Issueを実行票へ直接変質させない。実行が確定した場合は req-define 等の正規要件化・設計経路へ引き継ぎ、Case Issue の生成は case-open が行う
- 解決結果の正規成果物への反映は、当該成果物を所有する能力へ委譲する。本スキルは結論、反映先、反映状態の追跡に徹する
- Intake / Learning（AI 駆動開発の改善循環）、RU（変更要求）、Decision（判断理由を保持すべき解決結果）は別系統であり、本スキルはそれらの管理を行わない

### 論理スキーマ（要約）

| 検討経過 | Issue コメントを正規の時系列履歴とする。本文内へ独自の追記専用ログを二重保持しない |
詳細は [references/logical-schema-summary.md](references/logical-schema-summary.md) を参照。

### 本文標準構造

追跡Issue本文は次のセクションを標準構造として保持する。起票時に反映先・クローズ確認を含めない（反映先の決め打ち回避）。不要なセクションは省略できる。
詳細は [references/issue-body-standard-structure.md](references/issue-body-standard-structure.md) を参照。

### 状態遷移と Tool 操作の対応（要約）

追跡Issueの操作は Custom Tool `agentdev_gh` の操作契約経由で行う。起票、更新、検討経過の追加、検討中への遷移、保留、実行準備完了、解決、クローズ、再オープン、検索・参照（`issue_list` / `issue_read` / `comment_list`）の操作と状態遷移・Tool 操作契約の対応表、クローズ reason、再オープンの遷移規則、`issue_list` の絞り込みと完全取得の挙動の詳細は参照先を正とする。操作・role 別の受理フィールド対応表と gh 読取補完規律、verification-incomplete 復帰手順（fail-closed）も同参照へ集約する。

| 詳細手続き | 参照先 |
|---|---|
| 操作別の Tool 操作契約と状態遷移表、`issue_list` 挙動、受理フィールド対応表と gh 読取補完規律、verification-incomplete 復帰手順 | [references/tool-operations-and-recovery.md](references/tool-operations-and-recovery.md) |

### Tool 呼出の 3 規則（tracking 軸限定・要約）

本節の規則は追跡軸（role: tracking）の操作に限定する（Case Issue の操作手続きは case-open / case-run / case-close 側の参照先に従う）。

1. **labels 省略の取扱い**: `issue_create` の labels 引数は必須のため空配列を明示する。`issue_update` で labels を省略した場合、Tool は追跡軸のラベルを維持する
2. **read-back 確認**: 書き込み系操作の成功応答は Tool 内部の読み戻し検証済みである。呼出側は成功結果の sha256 を、送信した本文ファイルに同一の正規化（CRLF を LF へ置換し末尾の改行を除去）を施して計算した値と機械的に比較して反映を確認し、同一内容の再読込を重複実行しない
3. **論理値指定**: role は論理値で指定し、kind と追跡Issue状態は本文標準構造の項目として本文へ表現し、物理ラベル名を呼出側から指定しない

規則の詳細と前提は [references/tool-operations-and-recovery.md](references/tool-operations-and-recovery.md) を正とする。

### Comment 利用規律（検討経過の更新と削除）

Comment 更新・削除の適用可否判断規律の正は本節の操作知識であり、単一参照点として本スキルが所有する。Comment 系操作を利用する workflow、skill は独自の判断基準を追加定義せず、本節へ従う。
詳細は [references/comment-discipline.md](references/comment-discipline.md) を参照。

### 保留・再評価・反映の意味論（要約）

保留状態は保留理由と再評価条件を本文で保持する。再評価後は解決、理由と不足情報を更新した保留継続、対応不要の解決、のいずれかとして処理し、反映が必要な場合は反映先と反映状態を本文へ記録して成果物更新を当該成果物を所有する能力へ委譲する。クローズは必要な反映の完了または反映不要の確認を条件とする。意味論の詳細は [references/tool-operations-and-recovery.md](references/tool-operations-and-recovery.md) を正とする。

### 他 workflow からの利用

本スキルは共有能力であり、会話経由の自然言語指示から利用できる（追跡Issue操作の公開コマンド入口は持たない）。各 workflow、各 skill は未解決事項を認識した場合に本スキルの知識を直接利用し、Tool 操作契約経由で追跡Issueの操作を行える。保留中の追跡Issueは `issue_list` や `issue_read` で到達でき、関連する作業、設計、レビュー、分析を行う際に再評価条件の成立を確認する。本スキルの利用にあたり新規の承認点を追加せず、既存の承認、判断境界（ユーザー合意が必要な設計判断を本スキルが勝手に確定しない等）を維持する。

### 起票時の判定（重複回避と事前解決・要約）

新規起票系の操作では、起票の前に候補判定、事前解決の試行、既存追跡Issue検索、件名の生成を順に実行する。既存追跡Issue検索は `issue_list` で重複起票を避け、同一論点の既存追跡Issueへの統合・参照を提案する。正規成果物または現在の会話で結論が確定している事項は、その結果を追跡Issueへ反映でき、ユーザー合意が必要な設計判断を課題管理側だけで確定しない。判定手順の詳細と件名書式の参照先は [references/tool-operations-and-recovery.md](references/tool-operations-and-recovery.md) を正とする。

### ホスト別 GitHub 操作（Custom Tool 未登録ホスト）

Codex と Antigravity は ADF の Custom Tool `agentdev_gh` の登録対象外であり、GitHub 操作は各ホスト接続領域の adapter が共通の `agentdev_gh` 操作契約（engine・操作スペック・読戻し照合〔VERIFY〕・失敗の意味）を提供する。上位の command と skill は `agentdev_gh` の操作契約のみを参照し、本スキルを両ホストの動作保証から除外しない。adapter の起動方法、操作前の事前確認と停止、結果が不明な操作をまたぐ再開、対象と対象外の詳細は [references/host-adapter-guidance.md](references/host-adapter-guidance.md) を参照する。

## See Also

- `agentdev-decision-file-manager`（解決結果を Decision へ反映する際の委譲先）
- `agentdev-req-file-manager`（解決結果を REQ へ反映する際の委譲先）
- `agentdev-design-file-manager`（解決結果を Design へ反映する際の委譲先）
- Custom Tool `agentdev_gh`（GitHub I/O 操作。エンコーディング、一時ファイル運用、読み戻し検証は Tool 内部。検証失敗時のリトライ判断は呼び出し側。）
- `agentdev-workflow-templates`（Issue 本文の構造、テンプレート（`issue_desc_feature.md`, `issue_desc_bug.md`, `issue_desc_epic.md`, `issue_desc_child.md`）、コメントテンプレート、完了報告テンプレート、リポジトリ参照リンク規約。）
- `scripts/`（取りまとめ反映の読み戻し突合・重複防止・回復記録生成の決定的実装。reflect-reconcile CLI。純関数 + argv 入力 + stdout JSON 出力）

## 禁止事項

- 本スキルで Issue 本文の構造、テンプレートを定義しないこと（`agentdev-workflow-templates` の責務）
- 本スキルで Epic/child Issue の作成順序、Wave スケジューリングを定義しないこと（`case-open` command の責務）
- 本スキルで RU 削除、完了報告を扱わないこと（`agentdev-req-file-manager`/ テンプレートの責務）
- 本スキルで work_type 判定、ラベル体系を扱わないこと（`agentdev-workflow-lifecycle` の責務）
- 追跡Issueの操作に、サブコマンド、ラベル名、Issue Type、Field 名等の GitHub 実装詳細の把握をユーザーに要求しないこと
- 物理ラベルへの写像（role とラベルの対応）を本スキルや上位層で再実装しないこと（Tool 操作契約の論理値を使うこと）
- GitHub 版でリポジトリ内に課題ファイルを作成し、commit しないこと
- ローカル版のローカルIssueの保存先を直接読み書きしないこと（Tool 操作契約経由のみ）
- 追跡Issueを Case Issue（実行票）へ直接変質させないこと。実行は req-define 等の正規経路へ引き継ぐこと
- Decision、REQ、Design 等の正規成果物を直接更新しないこと（当該成果物を所有する能力への委譲が前提）
- 追跡Issue起票時に反映先を決め打ちしないこと
- 解決済みの追跡Issueを反映完了または反映不要の確認なしにクローズしないこと
- Issue 本文内へ検討経過の追記専用ログを二重保持しないこと（コメントを正規の時系列履歴とすること）
- 検討経過の Comment について、時系列履歴の整合を損なう更新・削除を行わないこと（Comment 利用規律に従うこと）
