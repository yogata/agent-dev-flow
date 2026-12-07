# adversarial-review caller integration 共通実行手続（caller-integration-procedure）

本ファイルは、adversarial-review caller integration の共通実行手続の原本である。原本化対象の caller は case-run adapter 委譲内、case-open、req-define（STEP-8）であり、各 caller は本ファイルを参照する。
共通 caller integration 契約の意味所有は `agentdev-adversarial-review` SKILL.md「caller integration 共通契約」節が維持する。本ファイルは契約本文を再定義せず、共通契約に従う実行手続を保持する。
caller 固有の挿入境界、審議対象、戻り先、記録先等は各 caller Workflow Skill（case-open、req-define、case-run adapter 委譲内）の adversarial-review 統合設定に残す。

## 発動条件判定と review 呼出

本節は全 caller に適用する共通手続である。呼出元は審議対象の形成完了後、各 caller の挿入境界設定が定める正規操作の前に発動条件を判定する。
発動条件判定と review 呼出は分離する。

### 発動条件判定

caller は adversarial-review を原則実行する（default-on）。
発動条件判定は呼出元が行い、ユーザー明示指定は通常発動の必須条件ではない。審議対象の意味的決定が存在する場合に発動する。
skip 条件の一般形は、審議対象が自明（既確定 Design の機械的反映、合意済み入力の機械的投影等）で、意味的決定（構成、選択、対象範囲の決定）が存在しない場合であり、この場合 adversarial-review を省略して従来フローを継続できる。caller 固有の skip 条件は各 caller の参照ファイルを正とする。skip 判断のためだけの新規 HITL、承認点は追加しない。
ユーザーが review の実施を明示的に指示した場合は、通常のユーザー指示としてその場で実行する。専用の検出、専用フラグ、Issue 本文への専用保存、後工程への専用伝播、skip 条件の専用上書き処理を持たない。
skip する場合は節末「非発動時の判定理由記録と代替自己反証」の記録義務に従う。

### review 呼出（skip 条件非該当时）

skip 条件非該当时、呼出元は `agentdev-adversarial-review` を起動し、審議対象を渡す。
呼出契約、返却契約、副作用境界は `agentdev-adversarial-review` と delegation-contracts Design（`semantic_review`、書き込み禁止型）を正とする。
adversarial-review は対象ファイル、Issue、PR、git 操作を行わず、審議結果は中間成果として呼出元へ返却され、新規正規 artifact を生成しない。
審議対象へ渡す内容の構成は、各 caller の審議対象設定に従う。

## 結果反映

本節は全 caller に適用する共通手続である。
accepted finding の審議対象への反映は呼出元の責務である。
反映は各 caller の挿入境界設定が定める正規操作の前に行う。

反映後に審議対象の意味内容が変更された場合、呼出元は必要な既存検証（REQ/Decision/Design 整合性再確認、targeted docs guard、QG 等）を再実行する。
意味内容変更から新たな本質的争点が生じ得る場合のみ再 review を発動でき、新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票を禁止する。
再 review 停止条件4点は共通配布 Skill `agentdev-adversarial-review` を正とする。

## unresolved 争点の残存

adversarial-review 審議で unresolved な本質的争点またはユーザー判断事項が残る場合、呼出元は後続の不可逆処理へ進まない。各 caller の後続不可逆処理の定義は各 caller の挿入境界設定を正とする。
adversarial-review 自体を新しい恒久的な統制ゲートとしない。
unresolved は既存の HITL、blocker、case-auto 停止理由分類のいずれかへ振り向けられる。

## 従来フロー（review 非発動時）

詳細は [adversarial-review-conventional-flow.md](adversarial-review-conventional-flow.md) を参照。

## 副作用境界と委譲契約

adversarial-review は delegation-contracts Design の `semantic_review`（書き込み禁止型）として適用する。
許可操作は `read_files`、`inspect_content`、`return_summary`、`return_evidence`、`return_artifact_body_when_requested` に限定し、`file_write`、`issue_pr_update`、`commit`、`push`、`user_confirmation` を forbidden とする。
審議結果は中間成果として呼出元へ返却し、新規正規 artifact を生成しない。
呼出失敗時の取扱いは前節「従来フロー（review 非発動時）」を参照。

## 参照契約

共通契約（任意性、副作用禁止、accepted finding 反映責務、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節が正とする。
本ファイルはこれらを再定義しない。
case-open、req-define、case-run adapter 委譲内の各 caller は、共通実行手続を本ファイルへ参照し、caller 固有の挿入境界、審議対象、戻り先、記録先等は各 caller Workflow Skill の adversarial-review 統合設定を正とする。
