---
title: `issue-tracking` Design
status: accepted
created: 2026-08-23
updated: 2026-11-18
---
<!-- ADF-COVERS(implementation): REQ-049-001, REQ-049-002, REQ-049-003, REQ-049-005, REQ-049-006, REQ-049-007, REQ-049-008, REQ-049-012, REQ-049-013, REQ-049-014, REQ-049-017, REQ-049-018 -->
<!-- ADF-COVERS(implementation): REQ-127-002 -->
<!-- ADF-COVERS(implementation): REQ-127-003 -->
<!-- ADF-COVERS(implementation): REQ-127-004 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(design): REQ-095-001, REQ-095-002, REQ-095-003, REQ-095-004, REQ-049-002, REQ-049-003, REQ-049-020 -->

# `issue-tracking` Design

追跡Issue論理スキーマの Design（Capability Skill `agentdev-issue-management` 配下）。

本 Design は追跡Issueの論理スキーマの一元管理先であり、GitHub Issue を追跡Issue（tracking）と Case Issue（case）の共通管理単位として運用するための意味論を所有する（REQ-049）。物理的な GitHub / ローカル I/O 手続きは所有しない（Tool 操作契約、REQ-011）。

- 論理スキーマ: role、kind、状態と状態遷移、件名、内容、背景、影響、関連成果物、選択肢、判断材料、不足情報、owner・期限・優先度等の任意メタデータ、保留理由、再評価条件、解決結論、反映先と反映状態、追跡Issueと Case Issue の関連。
- 物理マッピング表: role、kind、状態とラベル、Issue Type、Issue Field 等の物理値の対応表。正は本 Design が所有し、機械適用は Tool 内実装が行う。
- 本文標準構造: 追跡Issue本文の標準セクション構成（現在状態の理解のための要約・構造化情報を中心とする）。
- 再評価・解決・反映追跡の意味論: 保留理由と再評価条件の識別、解決済み（結論確定）とクローズ済み（反映完了または反映不要確認完了）の区別、反映先と反映状態の追跡。
- GitHub メタデータへのマッピング: title、labels、state、本文、コメントが論理スキーマのどの要素を保持するか。

## 確定事項

1. **role 体系**: Issue の role は `tracking`（追跡Issue）と `case`（Case Issue）の2値。role は物理的にはラベル等へ写像され、Tool が機械判定可能な形で読取結果へ提供される
2. **kind 値域**: 追跡Issueの kind は `problem`、`idea`、`task`、`risk` の4値を基本値域とする
3. **状態の6値と意味**: 追跡Issueの状態は起票、検討中、保留、実行準備完了、解決済み、クローズ済みの6状態。解決済みは結論の確定を、クローズ済みは必要な反映の完了または反映不要の確認完了を意味する
4. **状態の三段写像**: 追跡Issue 6状態、GitHub open/closed、Tool close reason の対応表を本 Design が確定する:

   | 追跡Issue状態 | GitHub state | Tool issue_close reason |
   |---|---|---|
   | 起票、検討中、保留、実行準備完了、解決済み | open | クローズしない |
   | クローズ済み（反映完了） | closed | completed |
   | クローズ済み（反映不要の確認完了。対応不要の解決を経由したものを含む） | closed | not_planned |

   issue_close の reason は追跡Issueの解決済み（open のまま結論確定を保持する中間状態）、クローズ済み（completed）、対応不要（解決の一形態。not_planned でクローズ）のいずれかに対応する
5. **物理写像表の所有と機械適用の分担**: role とラベル等の対応表の正は本 Design が所有する。kind と非終端追跡Issue状態は GitHub ラベルへ写像せず、追跡Issue本文標準構造の項目（kind、状態保持節）として表現する。論理値と物理値の変換（写像表の機械適用）は Tool 内実装が行い、Tool は写像の意味判断を新規に所有しない。上位層は論理値のまま Tool 操作契約を利用し、写像を再実装しない
6. **本文標準構造**: 追跡Issue本文は、件名、背景、影響、関連成果物、選択肢、判断材料、不足情報、保留理由と再評価条件、解決結論、反映先と反映状態、関連 Case Issue への参照に加え、kind（problem、idea、task、risk）を示す項目と非終端追跡Issue状態の現在値を保持する状態保持節を標準セクションとして保持する。起票時に反映先・クローズ確認を含めない（反映先の決め打ち回避）。検討経過は Issue コメントを正規の時系列履歴とし、本文内へ独自の追記専用ログを二重保持しない
7. **再評価・解決・反映追跡の意味論**: 保留状態は「なぜ現在判断できないか」と「何が成立すれば再評価するか」を識別して保持する。再評価後は、結論の確定、理由と不足情報を更新した保留継続、対応不要という結論での解決、解決結果の正規成果物への反映のいずれかとして処理する。反映先の成果物更新はその成果物を所有する能力へ委譲し、追跡Issue側は反映先と反映状態で追跡する。クローズは必要な反映の完了または反映不要の確認を条件とする
8. **GitHub Organization 固有機能の位置づけ**: GitHub Issue Type / Issue Fields は利用可能な環境での物理写像として使用し、必須前提としない。論理スキーマは最低限、リポジトリ単位の Issue、ラベル、本文、状態で成立する
9. **コメント読み替えの role 分岐（ローカル版）**: ローカル版では Issue コメント相当の履歴をローカルIssue内のコメント相当セクションへ読み替える。読み替え先は role により分岐する（role: tracking は検討経過、role: case は Case 実行のコメント相当情報。物理表現の詳細はローカルIssue共通スキーマ Design が所有する）
10. **実行確定時の経路と参照方向**: 追跡Issueで実行が確定した場合、req-define 等の正規要件化・設計経路を経由し、case-open が別の Case Issue を作成する。追跡Issueと生成された Case Issue の関連は追跡Issue側の本文（関連 Case Issue への参照セクション）のみに保持し、Case Issue 本文へ元追跡Issueへの逆参照を記録しない（一方向参照。REQ-049-005）。追跡Issueを実行票へ直接変質させない。論理スキーマの正は本 Design が一元管理する
11. **状態トークンと GitHub ラベル語彙（物理写像表の具体値）**: 追跡Issue 6状態の論理トークンは `created`（起票）、`in-discussion`（検討中）、`on-hold`（保留）、`ready`（実行準備完了）、`resolved`（解決済み）、`closed`（クローズ済み）とする。GitHub 物理ラベルによる追跡軸の機械識別は role のみとし、role = `tracking`（追跡Issueのみ付与。ラベルなしは role: case と機械判定し、既存 Case Issue との互換を維持する。肯定識別〔Case Issue への role ラベル付与〕は導入しない）とする。旧追跡軸ラベル（`agentdev-tracking`、`agentdev-kind/*`、`agentdev-tracking-status/*`）は廃止し、正規起票経路から再作成・付与しない。kind は本文標準構造の kind 項目として、非終端追跡Issue状態は本文の状態保持節として保持する。終端（`closed`）は GitHub state と state_reason（completed / not_planned）から導出し、状態ラベルを付与しない。ローカルIssueの frontmatter `status` は論理トークンと同一の値を用いる
12. **再オープン遷移（拡張）**: 追跡Issueの再オープン時の状態遷移は closed → in-discussion（再検討）とする。再オープンによって role と通常ラベルを失わない。追跡状態の遷移は本文の状態保持節の更新として呼出側が行い、Tool は状態ラベルの再付与による遷移の機械適用を行わない。ローカル版の role: case は終端状態からの遷移を定義しないため、reopen を拒否する（ローカルIssue共通スキーマ Design の role: case 状態遷移と整合）
13. **ローカル版追跡Issueの物理表現**: ローカル版 role: tracking の frontmatter の status は追跡Issue状態の論理トークンを維持する。kind の Tool 操作契約上の受理・導出・絞り込みは GitHub 版と同一に削減し、labels の kind 値域検証（4値からちょうど1つ）も廃止する。詳細な物理表現はローカルIssue共通スキーマ Design が GitHub 版の本文集約と整合する範囲で定める
14. **Comment 更新・削除の利用規律（新規）**: comment_update と comment_delete は Comment を管理する汎用操作として Tool に提供される。追跡Issueの検討経過コメントへの適用は、時系列履歴の整合を損なわない範囲（誤記修正、機密情報の除去、重複の統合、直前誤投稿の訂正等）に限る。適用可否の判断規律の正は agentdev-issue-management Capability Skill の操作知識が単一参照点として所有し、操作能力を利用する workflow はこれに従う。本項は検討経過コメントが正規の時系列履歴である要件（REQ-049-012）との整合境界を定める
15. **issue_list の labels 引数の規律（物理写像の入力方向）**: issue_list 操作の labels 引数は、追跡Issue論理軸（role）の物理マッピング入力として使用する呼出側規律である。Tool の受理能力としては通常ラベル（enhancement、bug 等）による絞り込みも有効（クライアント再フィルタ）であり、Case Issue は role: case と機械判定されるため通常ラベルでは Case Issue を論理軸で絞り込めない。能力の存在は ADF 呼出側の使用規律の解禁を意味しない。Case Issue の絞り込みは labels 引数を使用せず、search 引数（冪等キー語、REQ 番号、topic_slug 等の絞り込みキー）と state の組み合わせで行う。closed 等の広範 filter を search なしで実行すると、累積 population により完全一覧契約の安全上の上限へ到達し operation-failed となる。操作手順面の適用形は agentdev-issue-management の issue-operation-safety.md が定める
16. **issue_create の labels 引数の必須契約（呼出側規律）**: labels は Tool 契約上の必須フィールドであり、起票時は空配列以上を渡す。付与するラベル値の選択は任意である（検索・整理用ラベルの任意付与契約は値の選択を指し、フィールド存在を免除しない）。起票時の既定付与は設けず、呼出側が都度判断する（REQ-095-004）。
17. **件名（title）の書式**: 件名の文字列書式（役割別接頭辞・主題原則）の正は workflows/issue-title-policy Design が単一参照点として所有する。本 Design は件名を論理スキーマ項目として保持し、書式を複製して定義しない

## v4 責務分類

ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

- **意味判断担当**: 0 件
- **決定的処理委譲先**: 状態遷移・物理ラベル写像 → Custom Tool agentdev_gh 内実装
- **知識提供**: 追跡Issue論理スキーマ・本文標準構造
