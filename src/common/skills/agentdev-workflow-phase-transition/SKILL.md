---
name: agentdev-workflow-phase-transition
description: "phase-transition command workflow。利用者判断による工程遷移の実装本体。採用済み工程関係から後続工程を解決し、遷移を .agentdev/ 配下の遷移記録へ一度だけ保存し、取消時は現在工程を維持する。中断後の同一要求再実行では確定した遷移だけを復元する。USE FOR: phase-transition 実行時の遷移判断受領、後続0/1/複数の解決、前置複数の既知義務収集、遷移記録の保存・復元・二重実行防止。DO NOT USE FOR: 遷移判断の代理確定、正規成果物の更新、テーマ形成（phase-review は独立レビュー）。"
---

# phase-transition workflow スキル

phase-transition command の workflow 実装本体である。
利用者の遷移判断を受け、採用済みの工程関係から後続工程を解決し、確定した遷移を正規状態へ一度だけ記録する制御構造を所有する。
本スキルは利用者の工程完了判断と技術的な状態切替を分離し、技術的失敗を成功として扱わない。

phase-transition command は公開 interface（入出力契約・ガードレール）と本スキルへの dispatch のみを持ち、本スキルが workflow 実装本体を提供する。

## 入力

- phase-transition command から渡される遷移の指示（自然言語。対象工程、遷移意図、取消の意図を含む）
- 現在の会話コンテキスト

## 出力

- 遷移の記録結果（記録先、後続工程の解決結果、前工程の過去工程化の伝達、前置工程の既知義務と未確認範囲、引き継ぐ区分〔採用済み事項・上流の制約・未決事項・参考候補〕の区分別報告）
- 解決不能・保存失敗・中断後再実行では、未成立部分と再開可能な情報を分離した報告

本操作は遷移記録の保存を行う操作であり、保存先の一覧には遷移記録の保存先を含める。取消時は記録しない旨を報告する。機械検証は実行した場合のみその結果を報告し、未実行の場合はその旨を報告する。返却時点で裏で継続している処理はない。

完了報告の必須要素の規律は、`agentdev-workflow-lifecycle` スキル「共通報告・Decision・自律確定規約」節「完了報告の必須要素」を一次情報源として参照する。採用・採用根拠の判断自体は既存の採用根拠の規律が担い、この報告は判断を代理確定しない。

## 副作用

- 遷移記録（`.agentdev/project/phase-gates/` 配下）の作成・読取。遷移記録の削除は行わない
- Decision、REQ、Design 等の正規成果物は更新しない

## workflow model（STEP model 対象外）

本スキルは対話操作完結型の workflow であり、STEP model の対象外である。
resume point / export / import を持たない。各遷移操作が1完結単位であり、遷移記録自体が durable state（永続状態）であるため、中断後の同一要求再実行では遷移記録から現在状態を再構成する（下記「中断後の再実行と復元」）。
工程一覧のラベルは順序ラベルであり resume point ではない。

工程は 1 対象工程と遷移意図の特定 → 2 遷移判断の受領 → 3 後続工程の解決 → 4 前置工程の情報収集 → 5 遷移の記録 → 6 報告と次工程への接続 の順で進む（各工程の定義は `references/transition-details.md`）。

ファイル検索・内容検索・ディレクトリ列挙は実行基盤の内蔵ツール（ファイル検索、内容検索、読み取り）を使用し、bash 内蔵コマンド（grep、ls 等）を標準手順としない。ただし遷移記録の保存・読取は下記の決定的処理 script の呼出しであり、この限りではない。

## 遷移判断の受領

遷移の完了判断はユーザーの単独操作による。ユーザーの遷移判断なしに遷移を記録せず、会話の流れからの推論で確定しない。参考の懸念は事実と推測を区別して提示し、必要な場合だけ再確認を求める（再確認は前置必須条件としない）。続行選択時は未解決の懸念を理由に遷移を止めない（確定違反の検出時は記録の前に提示して判断を求める）。（詳細は `references/transition-details.md`）

## 後続と前置の解決

採用済みの工程関係は正規情報から解決し、解決の根拠を遷移の報告に含める。優先順は、採用済み規約（解決の機械的部分は `agentdev-adopted-conventions` の決定的解決器を利用できる）→ 既存の有効な実効規約 → 会話で利用者が明示した工程関係の順である。採用済みの宣言が読み取れない場合は判断を留保し、解決不能として報告する（未採用参照の欠落を誤判定の根拠にしない）。

後続候補は 0件（終端として扱い、架空の工程を作らず、前工程を完了済みの過去工程として記録する遷移のみ実行）、1件（一意に解決し、ユーザーへ選択を求めない）、複数件（解決せず候補一覧を提示してユーザーの選択を求める）で扱い分ける。前置工程が複数ある場合は既知義務と未確認範囲を欠落なく収集して報告に含めるが、その欠落により遷移を中止しない（義務と未確認範囲は引き継ぎ情報であり、前置必須条件ではない）。判別の機械的部分は決定的処理 script が担う。（詳細は `references/transition-details.md`）

## 引渡しの区分維持

工程遷移の引渡しは、採用済み事項・上流の制約・未決事項・参考候補を区分して引き渡し、遷移先の次工程で各区分を区別して再取得できるようにする。区分を混同した一括記載にせず、前置工程が複数の場合は各前置工程の区分を欠落なく統合する。参考候補を正式な採用済み要求へ変換せず、未決事項を自動解消しない。別取組・別版の情報を区分外へ混入させない。引渡し先側の契約は、次工程の操作と `agentdev-phase-theme-collaboration` が所有し、本スキルは実行しない。（詳細は `references/transition-details.md`）

## 遷移の記録と一度実行の制御

遷移記録は `.agentdev/project/phase-gates/` 配下の domain state とし、物理形式・操作契約（schema・I/O 契約は `scripts/README.md` を正とする）は本スキル配下の決定的処理 script が所有する。終端の遷移は toPhase に後続不在を表す `null` を記録する形式で保存し、保存された記録から終端であることを再構成できる。

遷移記録は対象取組（scope）と対象版（targetVersion）を必須で識別する。同一キーで対象範囲・対象版・遷移元・遷移先が一致する要求のみを既存の成立済み遷移の復元（duplicate）として扱い、いずれかが異なる要求は復元・上書き・保存をせずに拒否する（fail-closed）。記録の手順の詳細は `references/record-and-restore.md` を参照する。

## 取消時の現在工程維持

ユーザーが取消を選んだ場合、遷移記録の保存を実行せず、現在工程を維持する。維持された現在工程と取消の根拠を伝え、取消によって既存の遷移記録・正規成果物を変更しない。（詳細は `references/record-and-restore.md`）

## 初回テーマ形成との独立性

遷移の記録の成立は次工程の初回テーマ形成から独立する。形成が未実施でも遷移記録と現在工程・既知義務の参照は維持され、形成が失敗しても記録を取り消さない（失敗は形成の再実行条件として報告）。本スキルは初回テーマ形成を実行しない。遷移後の特定・再開は遷移記録と識別状態（identity）の照合を経由し、矛盾時は依存操作を保留して報告する（自動解消せず利用者判断として保留。照合は `scripts/src/lookup.ts --identity-file`）。（詳細は `references/record-and-restore.md`）

## 中断後の再実行と復元

中断後に同一の遷移要求が再実行された場合、冪等キーで既存記録を検索し、存在すれば確定した遷移だけを記録から復元して報告する（再記録せず二重実行を防ぐ）。復元の前に identity 照合（`scripts/src/lookup.ts --identity-file`）を行い、矛盾・確認不能時は依存操作を保留して報告し、利用者判断として保留したまま次へ進まない。記録が存在しない場合は未成立として通常の手順で実行する。技術的失敗と利用者の工程完了判断を分離して報告し、技術的失敗を成功として報告しない。読取失敗は記録不在として扱わず確認不能として報告し、確認不能な状態の上へ保存しない（記録領域自体の不存在のみを記録不在として扱う）。（詳細は `references/record-and-restore.md`）

## GitHub 版と Local 版の両対応

本スキルは GitHub 版・Local 版のいずれの正規利用経路からも単独起動でき、遷移記録は両版共通の `.agentdev/project/phase-gates/` に保存し、backend の物理表現に依存しない。Local 版で遷移後の作業が実装作業を伴う場合の突合は、実装接続先の case 系実行経路（`/agentdev/case-auto`）が担う（`agentdev-workflow-case-auto` の「Local 版での実装作業突合」。成功報告だけでは取り込み完了としない）。後継経路への切替は切替時の情報保全の既存契約に従い、旧経路は後継経路の実現・採用まで失効しない。（詳細は `references/record-and-restore.md`）

## 決定的処理 script（公開操作契約）

遷移記録の保存・照会・後続候補の判別は、本スキル配下 `scripts/` の決定的処理 script が担う。

| script | 操作 |
|---|---|
| `scripts/src/lookup.ts` | 遷移記録の照会と identity 照合（mismatch・確認不能は非ゼロ終了で保留） |
| `scripts/src/apply.ts` | 遷移記録の保存（冪等。新規記録・既存検出を区別した JSON） |
| `scripts/src/resolve-successor.ts` | 後続候補の判別（終端・一意・複数の判別結果） |

実行は bun 起点で `bun ./.agents/skills/agentdev-workflow-phase-transition/scripts/src/apply.ts ...` 形式（配布投影側）または原本パス直指定。入出力引数と I/O 契約の詳細は `scripts/README.md` を参照する。

## 共通制約

- 遷移判断の代理確定をしない。ユーザー合意が必要な設計判断を本スキルで確定しない
- 正規成果物（Decision、REQ、Design 等）を直接更新しない
- decision 成果物の役割と原本の優先度（source-of-truth priority）への参照規律は、`agentdev-workflow-lifecycle` スキル「共通報告・Decision・自律確定規約」節「decision 成果物の役割と原本の優先度への参照」を一次情報源として参照する（定義本文は複製しない）
- 遷移記録は最小情報に限る。進行度・完了率・残作業を記録する恒久台帳を設けない
- project extension（`.agentdev/extensions/skills/agentdev-workflow-phase-transition.yaml`）が存在する場合は読み込み、破損していれば無視して標準動作で続行する（fail-open）

## See Also

- **phase-transition command**: 本スキルの呼出元
- **Workflow Skill Model Design**: Workflow Skill 固有契約の正規所有者
- **agentdev-workflow-phase-review**: 独立レビュー workflow
- **agentdev-adopted-conventions**: 採用済み規約の決定的解決
- **agentdev-project-extensions**: project extension 読込（fail-open）
