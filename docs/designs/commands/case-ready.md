---
title: case-ready Design
status: accepted
created: 2026-09-14
updated: "2026-12-31"
---

<!-- ADF-COVERS(design): REQ-021-024, REQ-021-033 -->
<!-- ADF-COVERS(design): REQ-108-016, REQ-108-017 -->
<!-- ADF-COVERS(design): REQ-012-031（保存実体節が Definition 保存時点での設計根拠対応の未成立は保存を阻害しないことの design 対応） -->
<!-- ADF-COVERS(design): REQ-004-061 -->
<!-- ADF-COVERS(design): REQ-061-003 -->
<!-- ADF-COVERS(design): REQ-061-010, REQ-061-012, REQ-061-019, REQ-061-021, REQ-061-038, REQ-061-023, REQ-061-029, REQ-061-030, REQ-061-033, REQ-061-034, REQ-061-035, REQ-061-039, REQ-061-040, REQ-061-047, REQ-061-048, REQ-061-049, REQ-061-050, REQ-061-051, REQ-061-052, REQ-035-012, REQ-035-018 -->
<!-- ADF-COVERS(design): REQ-061-053（cleanup skippedPaths 報告の永続化漏れ明示設計） -->
<!-- ADF-COVERS(design): REQ-061-054（QG-2 判定の実行と記録の case-ready 接続設計） -->
<!-- ADF-COVERS(design): REQ-061-055（QG-2 判定に先立つ未展開 draft 内部 ID 残存の報告専用呼び出し設計） -->
<!-- ADF-COVERS(design): REQ-061-056（Epic 限定の QG-2 独立検証委譲設計） -->
<!-- ADF-COVERS(design): REQ-061-057, REQ-061-058, REQ-061-059（横断依存検査の報告 kind と共有領域定義の extension context 解決の設計対応） -->
<!-- ADF-COVERS(design): REQ-061-041, REQ-061-042, REQ-017-021, REQ-017-022, REQ-017-023, REQ-017-024, REQ-017-025, REQ-061-043, REQ-061-044, REQ-061-045, REQ-061-046, REQ-030-023 -->
<!-- ADF-COVERS(design): REQ-011-038 -->
<!-- ADF-COVERS(implementation): REQ-103-014 -->

# case-ready Design

本 Design が定義する case-ready は公開 command ではなく内部 lifecycle 段階である。公開 UX は要求入口（req-define、backlog-auto）と標準実行コマンド case-auto へ収斂しており、本段階は case-auto の orchestration から駆動される。本 Design は内部 lifecycle 段階の契約を定める正規文書である。
## 目的

case-ready の公開契約（入出力、副作用、安全性、承認境界、停止条件、順序契約）を定義する。case-ready は Definition の受入と実行準備完了への状態遷移を所有する内部 lifecycle 段階（主フロー）である（REQ-061）。

## 公開 interface

- 入力: Root Case（Issue 番号または URL）、関連する req_draft（存在する場合）、設計PR（存在する場合）
- 出力: ready 状態の Root Case、確定済み execution contract、実行構造（Standard は Root Case 単一 execution unit、Epic は Child Issue と Wave / 依存構造）
- 副作用: 設計PRの merge、REQ / Decision / Design の保存（Capability Skill 委譲）、Decision の accepted 遷移、Child Issue / Wave の作成、draft / RU の削除、Root Case の ready 遷移

## 内部構成

- Definition 受入: 設計PRの忠実性確認（req-define 合意内容との投影検査）、整合性検査、品質検査、merge 前の Draft 状態確認（pr_read の isDraft、REQ-061-032）と CI 検査結果の確認（pr_read の CI 検査結果。失敗がある場合は統合しない。Local 環境の検査なしは失敗として扱わない。REQ-011-038）。人間に留保された判断（REQ-096-005）の新規確定が不要で、既存の正規契約から導出できる解消と委譲された裁量の範囲内の判断（作業仮定の明示を含む）である場合は追加承認なしで自動確定・merge。人間に留保された判断（REQ-096-005）を新規に確定する必要がある場合、または既存の安全境界が要求する操作承認を要する場合は停止し HITL とする（REQ-061-003）。人間判断への移送の判定は語の使用（新しい Decision、意味変更、対象範囲の確定、意味的な不整合の解消）だけで行わず、当該判断が REQ-096-005 の留保事項に該当するか否かで行う。判断の難易度、確信度、評価器間の不一致、結果状態、唯一解でないことだけを理由として人間判断へ移送しない（REQ-096-003、REQ-096-004、REQ-096-006）。停止理由は REQ-096-012 の原因分類へ対応させる。proposed Decision の受理評価は REQ-061-021 の導出ベース判定を維持する
- overlap 突合（REQ-061-039）: 設計PR受入は、draft の宣言変更ファイル集合（artifact_actions の target 集合）と pr_changed_files 実報告の差分検査（overlap 突合）を含む。スタック構造（PR が兄弟 Case の commit を含む）や宣言・実報告の乖離を検出した場合は警告し、隔離 worktree での差分再構成手順に従って救済する。実効 squash diff が自 Case 分に収まった場合もスタック検出の警告は省略しない（スタック底が最後 merge の場合に空 diff / 同一領域競合となるリスクのため）
- 保存実体: REQ / Decision / Design の保存は req-file-manager、decision-file-manager、design-file-manager、artifact-validation へ委譲する。case-ready 自身は保存手続きを実装しない。REQ の保存では設計根拠対応が未成立の要件行が残っても保存を失敗させない（REQ-012-031。設計根拠対応の成立判定は ready 遷移ゲートの責務）
- canonical 再取得: merge 後に canonical Definition を再取得し、traceability check を機械実行する（REQ-061-023）。check は inline declaration と top-level `traceability/` 配下の sidecar を同じ論理的な対応関係へ正規化した対応関係全体を検査対象とする。プロジェクトの採用した工程・成果物規約が要求する設計根拠対応の欠落（missing-design）を検出した場合は case-open への差し戻し経路を扱う
- Design 対応ゲート: 対象 Definition の要件行ごとに、プロジェクトの採用した工程・成果物規約が要求する設計根拠対応（独立 Design 文書を必須とする採用の場合は Design 対応 1 件以上）が存在することを ready 遷移の必要条件とする（REQ-021-024、REQ-061-023。欠落残存時は ready へ遷移させない）。判定条件の前提となる工程・成果物規約は、採用済み規約から解決する（`../foundations/adopted-conventions.md`）。採用宣言が存在しない間は移行期デフォルト（REQ-105-008）として当該プロジェクトの現に実効している運用を用い、採用機構の実装前でも判定経路は一意に解決する。verification policy（`traceability/policy.yaml`）との整合も同一の check で検証し、verification policy の不正を検出した場合は ready へ遷移させない
- 検証対応の作成責務: required 行の verification 対応の作成・更新は case-run が担い、missing-verification を含む対応完全性の最終検査は case-close の QG-4 が担う（REQ-021-015、REQ-021-018）。case-ready の ready 遷移条件に verification 対応の完全性を含めない。policy の既定値は required であり、optional は policy の明示指定のみで成立する。新規要件行を含む Definition は、その行の verification 対応が case-run で作成される前の状態で ready を通過できる
- 実行契約の確定: canonical Definition の確定後に、対象範囲（対象要件、主な変更対象、対象外）、関連 REQ/Decision/Design への必要な参照、実現方針（再判断してはならない合意がある場合のみ）、完了条件（条件、検証方法、合格条件、達成状態のチェックボックス形式と必要な品質検証の統合）を Issue 本文の対応する章へ確定する（REQ-017-001〜005）。work_type、scale、ユーザー明示 review 発動契約、Issue 構成の分類を Issue 本文の正規契約として確定しない
- 実行構造確定: 連結成分、3軸判断、単独根の Standard 化、構成検証（Epic サイズ上限、意味的依存の維持〔DAG 整合〕、全 operation_unit の Wave 割当）、子 Issue 確定後の変更対象重複検出（詳細は本 Design「構成判断基準・Wave 構成ルール・重複前置検出契約」節）。Epic の実行構成（子 Issue、Wave、意味的依存、子状態）は一つの表（`| Wave | Issue | 前提 | 状態 |`）として確定する。最終 Issue 構成が draft の case_open_hints（epic_needed・wave_hints）と乖離する場合は、乖離の内容と理由を Epic の構成推論の根拠へ記録する（REQ-061-012）。case_open_hints は参考情報（REQ-008-044）であり、最終 Issue 構成を拘束しない。Wave は意味的依存 DAG のみから構成され、Wave サイズに実行時並列数・同時実行上限を適用しない（DEC-075、REQ-061-010、REQ-061-038）
- 横断依存検査: canonical Definition と未クローズ Case 群の同一パス重複・共有領域への登録重複需要の検出（警告+HITL 3選択肢、警告は ready 遷移判定を変更しない。REQ-061-029〜031）。共有領域の定義は case-ready の Workflow Extension の context が保持し、kind を持つ context エントリ（id を領域 ID、paths を対象ファイル、purpose を表示名、kind を読取方式へ対応付ける）から解決する。定義がない場合は検査の実行前に利用者へ確認し、共有領域への登録重複需要の比較を省略しない。確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込まない。継続して使う場合は Workflow Extension の context へ定義を追記するよう利用者へ伝える。報告の需要報告は領域ごとに読取方式（kind）を含み、読取方式が定義済みのいずれにも該当しない入力と対象ファイルが空の入力は形式エラーとして拒否する（REQ-061-057〜059）。対象パスの展開と検査入力の構成規則は case-open Design references script-invocation.md「機械工程 script の実行前提の解決」節が所有する
- クリーンアップ: 成功後に draft / RU を削除する（blocked / failed / 中断時は保持）。設計PR を merge した Case では、merge 完結後に agentdev-git-worktree の手順に従い設計側 worktree（`.worktrees/{N}-definition`）を削除し、ローカル設計系ブランチ（`definition/issue-{N}`）を squash merge 後の条件付き -D 判定を経て削除する。実変更なし（設計PR 不在）の Case ではこの削除をスキップする。削除失敗時は警告表示して停止する

## 停止条件

- 対象設計PRが GitHub Draft PR（isDraft: true）の場合（pr_merge を実行せず blocked で停止。draft 解除の自動実行や正規 Tool 外の操作による復旧は行わない。REQ-061-032）
- 設計PRの CI / 品質検査失敗（ready 不遷移、既存 PR 保持で再実行可能）
- 人間に留保された判断（REQ-096-005）の新規確定が必要、または既存の安全境界が要求する操作承認を要する場合（HITL。REQ-061-003）
- canonical Definition の要件行に、プロジェクトの採用した工程・成果物規約が要求する設計根拠対応が欠落する行が残る場合（missing-design 検出、ready 不遷移、case-open への差し戻し。REQ-021-024）
- `traceability/policy.yaml` の不正を check が検出した場合（ready 不遷移。required 行の verification 対応欠落（missing-verification）は case-close の QG-4 最終完全性検査の対象であり、ready 不遷移条件に含めない）
- 構成検証の上限超過または構成不備
- proposed Decision の受理が正規契約から導出できず受理評価を確定できない（proposed のまま ready 不遷移。REQ-061-021 の導出ベース判定を維持）

## 冪等性

再実行時は merge 済み Definition、既存 Child Issue、既存 Wave / 依存構造、Decision 受理記録を再利用し、不足分のみ処理する。merge は巻き戻さない。

## 構成判断基準・Wave 構成ルール・重複前置検出契約

本 Design は case-ready 構成判断基準、Wave 構成ルール、execution_unit 構成の依存ヒントと子 Issue 確定後の変更対象重複検出契約（REQ-061-019、REQ-031-027、REQ-035-012）を所有する。

- Wave 構成ルール: 必須依存（意味的依存）で結合した連結成分を Epic 候補とし、技術的依存（L0-L3）は Wave 構成のための情報として連結成分計算から外す。Wave は Epic 内の子 Issue 間の意味的依存 DAG からのみ構成される Epic Issue の実行構成から読み取る内部構造であり、Epic サイズ上限のみを上限とし子 Issue 数の Wave 上限を持たない（REQ-035-006、REQ-061-010、REQ-061-038、REQ-061-047）。Wave 構成は同一の意味的依存関係入力から決定的に導出され、実行上限の数値に依存しない（DEC-075）。Wave 割当は子 Issue 間意味的依存 DAG のトポロジカルレベル割当（各子 Issue の Wave 番号 = 前提列 DAG における最長経路深さ）と一致することを前提とし、依存エッジが存在しない子 Issue 集合はすべて同一 Wave に割り当てる（単一 Wave 前提。依存 0 件なら Wave 数 1 が機械的に導出される）。主題的近さ、ファイル重複、マージ順序の望ましさを Wave 分割の理由として採用せず、これらを理由とする構成は構成検証の最小性検査（REQ-061-048）で拒否する。最小性検査の決定的スクリプトは agentdev-workflow-case-ready の scripts/src/wave-minimality.ts が担い、その回帰条件は同 skill の scripts/tests/wave-minimality.test.ts が機械検査として保持する。機械的判定手順は workflows/references/execution-unit-construction.md
- 子 Issue 確定後の変更対象重複検出契約: 同一 Wave 内の子 Issue 間の主な変更対象（子 Issue が実行単位として所有する宣言）の重複検出を子 Issue 確定時に実施し、検出結果を実行・統合時の競合リスク情報として Epic の実行構成・Wave 記録へ記録・引き渡す（REQ-061-019、REQ-035-012）。処置は変更対象分割・重複許容（衝突解消の担当とマージ順序の事前記録を含む）とし、Wave 分離を処置に含めない。ファイル重複のみを理由とした Wave 分離を行わず、検出不能の報告義務は維持する（取得不能を無変更・無重複と扱わない）。依存ヒント（同一ファイル衝突の抑制ヒント）は競合リスク信号であり Wave 分離の判断材料としない。実行側の正規所有者表明は case-run Design「単一 Issue 実行と Wave orchestration の境界」節（REQ-031-027）

## Decision受理評価時の承認記録整合

Decision受理評価でstatusをacceptedへ遷移させる際は、承認記録節がacceptedの現状と整合するかを確認する。proposed前提の記述が残る場合は、同じ保存工程で現状整合化する。

## 受け入れ義務の実行構成への投影完全性（REQ-061-041/042、REQ-017-021〜023、RU-20261004-08）

Definition 受入と実行構成確定における受け入れ義務保存の実行時投影。

- 設計PR受入の忠実性確認は、req-define での最新合意内容との照合を含む。必須受け入れ義務の欠落・縮小・反転を検出した場合は merge しない。
- 実行契約・実行構成の確定時、対象要件行と受け入れ義務が各実行単位（Standard Case では対象 Case、Epic では各 Child 実行単位または Epic 横断最終検証義務）のいずれかに対応付けられていることを確認する。対応先のない義務が存在する場合は投影不完全として実行準備完了（ready 遷移）としない。
- 完了条件は各条件について検証義務（何を証明するか、どの範囲で成立するか、いかなる反例で不合格か）と検証手段（具体的なテスト・コマンド等）を区別して Issue 本文へ確定する。
- 実行契約を生成した合意の変更が発生し影響する場合は、当該実行契約への反映と読み戻し確認が成立するまで、旧実行契約に基づく新規 dispatch または最終受け入れを行わない。
- Case / Issue / PR 本文の書込み前に、適用対象の workflow extension rules を解決・適用する必須前置工程を持つ（REQ-017-024）。投稿後の検査を前置規律の代替にしない。
- 完了条件・実現方針への投影は、合意された検証義務、必要な証明水準、権限、および利用者等が必須と指定した検証手段を保持する。必須指定のない内部手順や検証環境の具体化は、許可範囲内で実行担当が選択できる裁量として扱い、実行契約で固定しない（REQ-017 の新要件行、RU-0270）
- 予見された検証環境の必要条件（環境の種別、検証範囲、利用上の制約、後片付け責任）は、通常と異なる環境を必要とする Case で完了条件・実現方針へ反映する。通常の小規模変更に特殊な検証環境の計画や管理記録を一律に要求しない（RU-0270）
- 検証義務の範囲を確定する際、変更対象を参照・消費する試験（変更ファイルに直接対応しない試験を含む）までを評価対象に含める。配布物の skill・command・script や references を変更する Case では、当該配布物のパス・構造・期待値を参照する契約試験（./scripts 配下の試験を含む。期待値は構造不変条件で表す。agentdev-authoring Design「テスト対象」）を完了条件の検証手段へ反映する。既存の検証範囲選択手順への具体例の補足であり、新しい一律検査・検査機構・品質ゲートは追加しない（REQ-017-022）。

## Definition 適用直前の対象セクション照合

Definition 保存内部責務（case-ready / case-revise）は、draft の artifact_actions（append / update）を適用する直前に、組立時に使用した対象セクション・anchor・旧文と適用先の現状を照合する。

- 一致する場合のみ適用する。不一致の場合は古い全文で新しい編集を上書きせず、差異を示して影響する変更・判断を再確認させる
- 対象外のリポジトリ全体の版変更だけで全件を無効化しない。判断根拠となった契約（REQ・Design・Decision）の変更は本文一致とは別に再評価する
- 見出しの一致判定は完全一致のみとし、前方一致で類似する別見出しを選ばない（target-area-matching の規律と一致）

## 機械工程の script 呼び出し契約（RU-0162）

case-ready の機械工程（設計PRの忠実性・整合性・品質検査の実行、overlap 突合、traceability check、merge 後の canonical 再取得、draft/RU 削除の git rm と明示パス指定 commit）は、工程別 script 1 回の呼び出しに束ねる。GitHub I/O（pr_read、pr_merge、Issue 本文更新）は Custom Tool agentdev_gh の境界を維持する。工程別 script 呼び出しの共通契約（入出力 JSON・終了コード・品質ゲートの script 内実行）は [case-open の script 呼び出し契約](case-open/references/script-invocation.md)に従う。REQ/Decision/Design の保存実体（Capability Skill 委譲による保存手続き）は本 script の対象外とし、保存責務の委譲構造を変更しない。

- 入力 JSON / 報告 JSON / 終了コードの契約、品質ゲートの script 内実行（省略禁止）、inspect_cross_dependencies.ts と同じ作り（反復可能な機械処理に限り agentdev-artifact-validation 所有の共有 lib を supported lib interface 経由で利用できる。工程固有のゲート選択・順序・実行条件・結果解釈は各工程の Design が所有し続け、横断的な共通基盤を新設しない）、意味判断のモデル担当は、case-open Design「機械工程の script 呼び出し契約（RU-0162）」節と同一の規律に従う
- canonical 再取得の fetch・ff-only merge が失敗した場合は、ローカル main と origin/main の分岐の有無（ahead/behind の件数とコミット一覧）を検出し、報告 JSON の該当 step detail へ反映する。script は分岐を自動解消せず、解消は agentdev-git-worktree の「Squash merge 後分岐ハンドリング手順」（git-common-procedures.md）に従う（REQ-061-052）。同手順の処理分岐（完全重複・部分重複・独立変更）と case-close STEP-4-3 からの既存参照を変更しない
- 報告 JSON には検査結果、再生成差分、警告、提案する Issue/PR 本文を含め、モデルは報告 JSON の意味レビューと agentdev_gh による I/O 実行のみを担う
- workflow skill 参照文面は script 呼び出しと報告 JSON 解釈へ置き換えて短縮する
- QG-2 の判定に先立つ報告専用の呼び出しを設ける。呼び出し単位は phase 値で表現し、受入検査 script（accept_definition_checks）の phase の値域に報告専用の呼び出しを識別する 1 値（draft-id-residue-report）を追加する（終了コード、報告 JSON の上位キー、step の status 値域は変えない）。この呼び出しの必須入力は Issue 本文ファイルのパス（issueBodyPaths。Root Case〔Epic〕本文と子 Issue 本文。Standard Case では Root Case 本文のみ。agentdev_gh による読み戻し結果をファイル経由で渡す）に限定し、既存の受入検査と削除の各呼び出しの入力検証と入出力契約は変えない。Issue 本文ファイルの指定がない呼び出しと、読取不能・不在のパスを含む呼び出しは入力検証で拒否する（検出 0 件の成功扱いにしない）。検出は未展開の draft 内部 ID（TS-、AG-、RA-、CR- を接頭辞とする連番 ID。数字の桁数は限定しない）のトークン一致（前後が英数字・アンダースコア・ハイフンでない境界を持つ一致）とし、改行コード（CRLF）の違いによる検出漏れを出さない。検出した ID と所在（ファイル・行）を報告 JSON の当該 step の detail へ反映する。GitHub I/O、merge、削除、commit などの副作用を持たない。当該 step の status は検出件数 0 なら pass、1 件以上なら warn（終了コード 2・要判断）とし、合否の確定は親エージェントが QG-2 判定で行う。検出を未展開と判別した場合は Issue 本文を修正した上でこの呼び出しを再度実行して解消を確認し、正規成果物（REQ 行本文・Design 見出し）の引用と判別した場合はその出典と根拠を QG-2 の記録へ残す（許可リストや免除台帳は設けない）。新規の品質ゲート、終了コード、報告 JSON の上位キー、step の status 値域、結果状態は追加しない

## QG-2 判定の実行と記録（REQ-061-054）

case-ready は受入検査において QG-2（Acceptance Criteria Coverage）の判定を実行する。判定基準の正は agentdev-quality-gates が所有する Gate レベルの合否基準（SKILL.md）と QG-2 の観点別の判定基準（QG-2 reference）であり、本 Design は配置・実行・記録の接続を所有する（観点1〜5・7〜9 の機械化は対象外）。

- 配置: QG-2 の配置は case-ready に確定する（quality-gate-model Design の対象遷移「ready 遷移時の execution structure 確定」と一致する。case-open Design の配置の記述も同一の確定に従う）
- 実行: 検証ゲート（STEP-6）で QG-2 の判定を実行する。観点6（数値閾値到達可能性検証）には、その案件が作る・変更する成果物との整合性の確認（完了条件の検証手順に書かれた grep 系のコマンドを、確定済みの成果物に対して事前に実行する検査を含める）を含める
- 記録: 判定の結果（pass / warn / fail と検出理由）を工程の記録コメント（または報告 JSON）へ残す。判定が実行されなかった場合は case-ready を完了として扱わない（ready へ遷移させない）
- 判定の区別（観点6）: 追跡対象全体で語が0件であることを要求しながら必須の成果物が要求する語を含む構成は不合格とする。対象の範囲（.github 配下など）が明示された0件という要求で、成果物に経緯として語を記載する構成は合格とする
- **実行主体（Epic の場合）**: Epic が子 Issue を 1 件以上持つ構成では、検証ゲート（STEP-6）の QG-2 判定に先立ち、Issue 本文の作成者とは別の読取専用サブエージェントへ独立検証を委譲する。委譲の入力は最新の合意済み draft（削除前）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点に限定し、合意内容の原本は削除前の draft に限定する。委譲先の検証の観点は必須受け入れ義務の欠落・縮小・反転、対象範囲の勝手な狭め込み、完了条件の到達可能性・前提矛盾の 3 点に限定する。サブエージェントは候補と根拠のみを返し、QG-2 全観点の判定と最終の pass / fail の確定（QG-2 の結果状態 pass / warn / fail の確定を含む）は親エージェントが行う（agentdev-quality-gates の「委譲接続点の尊重」に同じ）。合意済み draft を取得できない場合、委譲を起動できない場合、または返却 status が partial の場合は、独立検証が実行されないか完結していないものとして QG-2 の判定を実施せず、判定が実行されなかった場合の既存契約（case-ready を完了として扱わない）に従い停止理由を報告する。子 Issue を持たない Standard Case では委譲せず親エージェントが判定する
- **委譲契約（Epic の場合）**: 実行主体分類は subagent（読取専用。委譲契約と観点は case-ready が組み立て、判定基準は agentdev-quality-gates が所有する）とし、委譲時最小契約は次のとおり。inputs: scope は合意内容の原本（最新の合意済み draft〔削除前〕）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点、constraints は agentdev-quality-gates の QG-2 判定基準と上記 3 観点。side_effect_boundary: allowed は read_files、inspect_content、return_summary、return_evidence、forbidden は file_write、issue_pr_update、commit、push、user_confirmation。output_contract: status（pass / warn / fail / partial）、summary、evidence（根拠となる Issue 本文の箇所）、parent_decision_required、side_effects: none。capture_handoff: intake_candidates、learning_candidates（保存は親エージェントが判断する）。親エージェントは返却された status と候補・根拠を QG-2 判定の入力として取込み、返却 status を含めて判定結果を記録する

## 受入検査入力と実行証拠の接続

REQ-061-049/050の受入検査は、case-open Design「検査入力と実行証拠の接続」と同じ保存・生成・事前検証の規律に従う。既存の報告が終了コードだけ、または要約だけとなる箇所でも、stdout/stderr全文・終了コード・対象版・実行条件を一回の検査から保持し結果消費へ渡す。既存受入判断と必須ゲートを置換しない。epic_ref設定とsidecar/inline和集合の既存入力構成規律は維持し重複追加しない。索引生成や版変更後の必要再検証は省かない。要約生成（REQ-061-051）は engine 報告 JSON の構造化警告結果（condition_a.warnings、detection_unavailable）を実件数どおり反映し、報告に存在しないフィールドの参照と unavailable の 0 件誤表示を行わない。

## 重要変更の通知と結果説明

Definition 保存（REQ・Decision・Design の正規反映）に重要変更が含まれる場合、当該変更の理由・内容・想定影響を、保存の実行より前に利用者への実行出力へ通知する。実行時の記録から、通知の提示が正規反映より先に成立したことを確認できる形で出力する。

Decision 受理、execution contract と実行構造の確定、lifecycle gate の各判断は維持し、通知によって代替しない。通知と承認は区別し、既存の合意と委任された裁量の範囲内の反映は通知後に追加承認なしで継続する。
