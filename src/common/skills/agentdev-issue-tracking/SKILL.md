---
name: agentdev-issue-tracking
description: 追跡Issue（課題、ToDo、アイデア、リスク等の未解決事項の育成管理単位）の論理スキーマと操作能力を提供する課題管理 Capability Skill。起票からクローズ・再オープンまでの操作知識を所有し、GitHub I/O は Custom Tool（agentdev_gh）経由で行う。USE FOR: 追跡Issueの起票と状態遷移、Comment 更新・削除の適用可否判断、重複回避のための既存追跡Issue検索、保留理由と再評価条件の整理、解決結論と反映状態の追跡、クローズ前提の反映確認、複数 workflow からの利用。DO NOT USE FOR: GitHub I/O の実行手続き（agentdev_gh の責務）、物理ラベル写像の再実装（Tool 内実装の責務）、Case Issue の管理（case-open/case-run/case-close の責務）、Decision/REQ/Design 等の正規成果物の更新実行（各所有能力の責務）、Intake/Learning の検出事項・学びの管理、RU の生成と統合。
---

# `agentdev-issue-tracking`

追跡Issue管理 Capability Skill。
要件定義、方式設計、実装、レビュー、検証、外部確認等で生じた未解決事項を、発生から検討、保留、解決、正規成果物への反映確認まで継続して追跡するための共通知識と操作能力を提供する。

## 責務と境界

- 追跡Issueは GitHub Issue を Case Issue（req/case パイプラインの実行票）と共有する管理単位であり、論理 role（tracking / case）により区別される。role、kind、状態と状態遷移、物理マッピング、本文標準構造の正は追跡Issue論理スキーマ一元管理 Design が所有し、本スキルはその運用記述を提供する
- 追跡Issueへの I/O は Custom Tool `agentdev_gh` の操作契約（issue_create、issue_read、issue_update、comment_create、comment_list、issue_close、issue_list、issue_reopen）経由でのみ行う。Comment の更新（comment_update）、削除（comment_delete）は Comment 利用規律（後述）に従う場合に限り利用する。ラベル名等の物理値への写像は Tool 内実装が機械適用するため、本スキルおよび上位層は論理 role を Tool 操作契約で扱い、kind と追跡Issue状態は本文標準構造の項目として表現する
- GitHub 版ではリポジトリ内に課題ファイルを作成し、commit しない。ローカル版は同一の操作契約でローカルIssueが読み書きされる（Tool が差し替わるため、本スキルは環境差を意識しない）
- Issue の存在自体を Agent の実行許可としない。追跡Issueを実行票へ直接変質させない。実行が確定した場合は req-define 等の正規要件化・設計経路へ引き継ぎ、Case Issue の生成は case-open が行う
- 解決結果の正規成果物への反映は、当該成果物を所有する能力へ委譲する。本スキルは結論、反映先、反映状態の追跡に徹する
- Intake / Learning（AI 駆動開発の改善循環）、RU（変更要求）、Decision（判断理由を保持すべき解決結果）は別系統であり、本スキルはそれらの管理を行わない

## 論理スキーマ（要約）

| 項目 | 値域、規約 |
|---|---|
| role | `tracking`（追跡Issue）/ `case`（Case Issue）。機械判定可能 |
| kind | `problem`（問題）、`idea`（アイデア）、`task`（作業）、`risk`（リスク） |
| 状態 | 起票、検討中、保留、実行準備完了、解決済み、クローズ済みの 6 状態 |
| 解決済み | 結論の確定を意味する。クローズ済みは必要な反映の完了または反映不要の確認完了を意味する |
| 検討経過 | Issue コメントを正規の時系列履歴とする。本文内へ独自の追記専用ログを二重保持しない |
| 本文 | 現在状態の理解のための要約・構造化情報を中心とする（標準構造は後述） |

## 本文標準構造

追跡Issue本文は次のセクションを標準構造として保持する。起票時に反映先・クローズ確認を含めない（反映先の決め打ち回避）。不要なセクションは省略できる。

- 件名（title）
- kind（problem、idea、task、risk のいずれかを示す項目）
- 状態保持節（非終端追跡Issue状態の現在値を保持する。起票時の初期値は 起票）
- 背景
- 影響
- 関連成果物
- 選択肢
- 判断材料
- 不足情報
- 保留理由と再評価条件（保留状態のみ必須）
- 解決結論（解決済みのみ必須）
- 反映先と反映状態（解決後に記録）
- 関連 Case Issue への参照（実行確定時に記録）

kind と非終端状態は GitHub ラベルへ写像せず、本文標準構造の項目（kind、状態保持節）として表現する。Tool 操作契約は kind と trackingState を受理・導出しない（契約外フィールドは副作用発生前に invalid-input で拒否される）。起票時には本文標準構造の kind 項目と状態保持節の初期値（起票）を本文へ生成すること。

## 状態遷移と Tool 操作の対応（要約）

追跡Issueの操作は Custom Tool `agentdev_gh` の操作契約経由で行う。起票、更新、検討経過の追加、検討中への遷移、保留、実行準備完了、解決、クローズ、再オープン、検索・参照（`issue_list` / `issue_read` / `comment_list`）の操作と状態遷移・Tool 操作契約の対応表、クローズ reason、再オープンの遷移規則、`issue_list` の絞り込みと完全取得の挙動の詳細は参照先を正とする。操作・role 別の受理フィールド対応表と gh 読取補完規律、verification-incomplete 復帰手順（fail-closed）も同参照へ集約する。

| 詳細手続き | 参照先 |
|---|---|
| 操作別の Tool 操作契約と状態遷移表、`issue_list` 挙動、受理フィールド対応表と gh 読取補完規律、verification-incomplete 復帰手順 | [references/tool-operations-and-recovery.md](references/tool-operations-and-recovery.md) |

## Tool 呼出の 3 規則（tracking 軸限定・要約）

本節の規則は追跡軸（role: tracking）の操作に限定する（Case Issue の操作手続きは case-open / case-run / case-close 側の参照先に従う）。

1. **labels 省略の取扱い**: `issue_create` の labels 引数は必須のため空配列を明示する。`issue_update` で labels を省略した場合、Tool は追跡軸のラベルを維持する
2. **read-back 確認**: 書き込み系操作の成功応答は Tool 内部の読み戻し検証済みであり、呼出側は成功応答をもって反映確認として扱い、同一内容の再読込を重複実行しない
3. **論理値指定**: role は論理値で指定し、kind と追跡Issue状態は本文標準構造の項目として本文へ表現し、物理ラベル名を呼出側から指定しない

規則の詳細と前提は [references/tool-operations-and-recovery.md](references/tool-operations-and-recovery.md) を正とする。

## Comment 利用規律（検討経過の更新と削除）

検討経過は Issue コメントを正規の時系列履歴とする。Comment 系操作のうち、検討経過の追加は `comment_create`、Comment の時系列読取は `comment_list` を使う。

Comment の更新（`comment_update`）と削除（`comment_delete`）は、時系列履歴の整合を損なわない範囲の訂正に限って適用する。適用できる訂正は、誤記修正、機密情報の除去、重複コメントの統合、直前誤投稿の訂正等である。過去の検討内容の抹消、時系列順の見かけ変更等、履歴の意味を書き換える更新・削除は行わない。

Comment 更新・削除の適用可否判断規律の正は本節の操作知識であり、単一参照点として本スキルが所有する。Comment 系操作を利用する workflow、skill は独自の判断基準を追加定義せず、本節へ従う。

この規律は Comment の可変性を禁止せず、検討経過の本文内二重保持のみを禁止する（論理スキーマの検討経過行）。ローカル版では git 管理により、削除済みコメントも履歴から復旧可能である。

## 保留・再評価・反映の意味論

- 保留状態は「なぜ現在判断できないか」（保留理由）と「何が成立すれば再評価するか」（再評価条件）を本文で識別して保持する
- 再評価後は、結論の確定（解決）、理由と不足情報を更新した保留継続、対応不要という結論での解決、のいずれかとして処理する
- 解決結果を正規成果物へ反映する必要がある場合は、反映先と反映状態を本文へ記録し、反映先の成果物更新を当該成果物を所有する能力へ委譲する
- クローズは必要な反映の完了または反映不要の確認を条件とする。反映未完了のままクローズしない

## 起票時の判定（重複回避と事前解決）

新規起票系の操作では、起票の前に次を順に実行する。

1. **候補判定**: 現在の作業で解決できず、かつ将来の設計、実装、検証、合意等に影響する未解決事項かを判定する。すべての疑問、一時的な覚え書き、一時エラーを課題化しない
2. **事前解決の試行**: 正規成果物の確認等によってその場で解決可能な疑問は、課題化前に解決を試みる
3. **既存追跡Issue検索**: `issue_list`（role、search 等の絞り込み軸を Tool へ指定）で既存追跡Issueを検索し、重複起票を避ける。同一論点の既存追跡Issueがある場合は重複起票せず、既存追跡Issueへの統合・参照を提案する
4. **件名の生成**: 確認された主題に基づき Tracking 接頭辞書式の件名を生成する。書式の具体と主題原則は `<workflows/issue-title-policy>` Design（Issue タイトル記述規則）を参照し、本スキルでは書式を複製しない

正規成果物または現在の会話で結論が確定している事項は、その結果を追跡Issueへ反映できる。ユーザー合意が必要な設計判断を課題管理側だけで確定しない。

## 他 workflow からの利用

本スキルは共有能力であり、会話経由の自然言語指示から利用できる（追跡Issue操作の公開コマンド入口は持たない）。

- 要件定義、設計、レビュー、実装、検証等の各 workflow、各 skill は、未解決事項を認識した場合に本スキルの知識を直接利用し、Tool 操作契約経由で追跡Issueの操作を行える
- 保留中の追跡Issueは `issue_list`（search による絞り込み）や `issue_read`（本文の状態保持節の確認）で到達できる。関連する作業、設計、レビュー、分析を行う際に再評価条件の成立を確認する
- 本スキルの利用にあたり新規の承認点を追加しない。既存の承認、判断境界（ユーザー合意が必要な設計判断を本スキルが勝手に確定しない等）は維持する

## 禁止事項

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

## See Also

- **agentdev-issue-management**: GitHub Issue 操作の安全性手続き（VERIFY、リンク確認）
- **agentdev-decision-file-manager**: 解決結果を Decision へ反映する際の委譲先
- **agentdev-req-file-manager**: 解決結果を REQ へ反映する際の委譲先
- **agentdev-design-file-manager**: 解決結果を Design へ反映する際の委譲先
