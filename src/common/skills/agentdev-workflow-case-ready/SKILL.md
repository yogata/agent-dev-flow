---
name: agentdev-workflow-case-ready
description: "case-ready workflow 本体。Definition 受理と execution contract 確定を制御する。DO NOT USE FOR: 単独起動（対応する /agentdev/* コマンド経由で利用すること）。"
---

# case-ready workflow スキル

case-ready workflow の実装本体である。Definition 確定境界として、REQ / Decision / Design の保存実体は Capability Skill へ委譲する（保存手続きを実装しない）。通常経路（STEP-1〜7）は本ファイルで完結し、references は例外手順・チェック観点・スキーマのみを扱う（該当時のみ読む）。

## 入力

- Root Case（Issue 番号または URL、状態 open）、関連する req_draft（存在する場合）、設計PR / 設計修正PR（存在する場合）

## 出力

- ready 状態の Root Case、確定済み実行契約（Root Case 本文へ確定。独立章は生成しない）、実行構造（Standard: Root Case 自身。Epic: Child Issue と Wave / 依存構造）、完了報告

## 副作用

- 設計PR merge、Epic / 子 Issue 作成、Root Case 本文更新、コメント追加（`agentdev_gh` 経由。VERIFY は Tool 内部）
- Decision の proposed → accepted 遷移（委譲）、draft / RU の削除
- deviation capture 保存: 実観測した deviation を委譲スキル経由で Split Rule に従い `.agentdev/backlog/intake/` または `.agentdev/backlog/learning/` へ保存（git 永続化は明示パス指定）
- 行わない副作用: Epic 実行構成表更新（単一書き手は case-close）、実装実行、完了条件チェックボックス評価

## 安全境界と HITL 承認境界

- **人間に留保された判断での停止**: 人間に留保された判断を新規に確定する場合、または既存の安全境界が要求する操作承認を要する場合は停止し、既存の状態を保持してユーザー判断を求める（STEP-1 設計PR受入・STEP-3 Decision 受理に接続）。引き上げ条件は、未解決の規範矛盾（既存の正規契約だけでは解決不能な規範間の優先関係の確定）、新しい目的、価値、優先順位、対象範囲、外部契約、受け入れ条件、恒久規範の確定である。引き上げの判定は語の使用（新しい Decision の作成、合意済み意味内容の変更、対象範囲の拡大、意味的な不整合の解消）だけで行わず、留保事項への該当性で行う。一意の解でないこと、判断の難易度、確信度の低さ、評価器間の不一致、結果状態だけを理由に人間判断へ引き上げない
- **GitHub 書込み境界**: GitHub への書込みは Custom Tool `agentdev_gh` に限定し、gh CLI による書込み代替を行わない（読取系 contingency の限定は references/readiness-and-cleanup.md 参照）
- **本文 verbatim とファイル経由**: Root Case 本文・Issue 本文は `agentdev_gh` の操作引数としてそのまま渡し、長文は一時ファイル経由で Markdown 行構造を保持する
- **fail-closed**: 合否を判定できない状態で合格扱いや次工程への進行を行わない。検証義務と検証手段を区別して読み取り、義務なし手段のみ、または手段不明の義務のみの完了条件を確定しない

## 制御平面（STEP 一覧）

7 STEP 構成。STEP-1 は Root Case 受領を開始条件とし、以降は前 STEP 完了を開始条件とする。各 STEP は再開ポイントを持ち、会話コンテキストに依存せず永続状態から再開点を再構成する。

| STEP | 名称 | 合否契約 |
|---|---|---|
| STEP-1 | 設計PR受入 | 3 検査（忠実性・整合性・品質）の pass と必須受け入れ義務の欠落・縮小・反転非検出、acceptance_gates 前置確認と merge 前 isDraft 確認、設計PRの CI 検査結果の確認（`agentdev_gh` の pr_read。失敗がある場合は統合せず、検査なしは失敗として扱わない）を merge 条件とし、人間に留保された判断の新規確定が不要な場合に設計PRを自動 merge する。HITL・CI 失敗・Draft 状態・義務逸脱検出は停止 |
| STEP-2 | canonical 再取得 | merge 後に canonical Definition を再取得し、traceability check を機械実行する。missing-design または policy 不正時は case-open へ差し戻し、ready へ遷移させない |
| STEP-3 | Decision 受理評価 | frontmatter の関連REQ宣言（related_reqs）に含まれ status が proposed の Decision を評価対象とする（特定は正規情報源のみを用い、本文の意味推測で補完しない）。正規契約からの導出で accepted 遷移する（`agentdev-decision-file-manager` へ委譲。重複する状態遷移・承認記録を生成しない）。受理評価の判定結果は Root Case 本文の execution contract（関連 Decision の受理状態）に反映し、再開点の永続状態とする。受理不能または判断情報が不足する場合は proposed 維持で ready 不遷移、0 件は継続 |
| STEP-4 | execution contract 確定 | Root Case 本文へ確定済み（本節の要点に従う） |
| STEP-5 | 実行構造確定 | Standard / Epic 確定。Epic 時は Child Issue / Wave 作成・構成検証合格（本節の要点に従う） |
| STEP-6 | 検証ゲートと ready 遷移 | 完全性ゲート・QG-2。横断依存検査は ready 遷移判定を変更しない |
| STEP-7 | draft / RU 削除と同期確認 | 削除済み、main 同期確認済み |

### STEP 間の依存と分岐

- **実変更なし分岐（STEP-1）**: 設計PR不在時は現行 main を canonical Definition とし、空の設計PRを作成しない
- **CI 失敗分岐（STEP-1）**: 設計PRの CI 検査結果は `agentdev_gh` の pr_read で確認し、失敗がある場合は ready へ遷移せず、既存 PR を保持して停止する（修復後に再実行）。検査なしは失敗として扱わない
- **Draft 状態分岐（STEP-1）**: merge 前に pr_read の isDraft を確認し、true は pr_merge を実行せず blocked 停止する。GitHub Draft PR の merge は正規 lifecycle 外であり、draft 解除（ready 化）の自動実行と raw gh WRITE による復旧は存在しない。操作カタログへ draft 解除操作を追加しない
- **Epic 分岐（STEP-5）**: Standard 確定時は Child Issue を作成しない
- **冪等分岐（全体）**: 再実行時、merge 済み Definition、既存 Child Issue、既存 Wave / 依存構造、Decision 受理記録を再利用し、不足分だけを処理する

### 再開プロトコル（resume protocol）

- merge 済み設計PR検出後は merge を巻き戻さず、canonical Definition（merge 済み main の docs 永続文書）を基準として再開する
- 後続工程への状態引渡し: case-ready 完了時点で、case-run と新規セッションからの再開に必要な正規状態（Root Case 本文の execution contract、Epic Issue 本文の実行構成、Child Issue、Wave / 依存構造）は Issue と canonical 成果物上で成立する。STEP-7 の draft / RU 削除後に後続の実行または再開が削除された draft/RU に依存せず成立することを担保する

### 終了条件（termination）

- 正常終了: STEP-7 の完了報告出力まで
- 停止終了: 各分岐の停止条件（HITL・CI 失敗・Draft・差し戻し・受理不能 Decision・構成検証不合格・完全性ゲート不正残存・main 同期不一致）への到達（8原因区別へ対応させる）

## STEP-4: execution contract 確定

Root Case 本文へ確定する要素: 対象範囲、変更対象成果物、関連 REQ / Decision / Design、完了条件（成果状態。実行手段と検証手段は test strategy に分離）、test strategy（条件（成果状態）・検証方法・合格条件（反例条件を含む）の 3 要素。on_failure は既定の処置と異なる特別な処置が必要な場合のみ記載する任意要素）、必須 artifact-specific quality control、scope-affecting impact candidate。機能要件、非機能要件、制約、対象外、受け入れ条件は新規作成せず合意済み Definition を各要素へ投影する（work_type 判定基準は `agentdev-workflow-lifecycle` を参照）。work_type、scale、ユーザー明示 review 発動契約、Issue 構成の分類を Issue 本文の正規契約として確定しない。実行構造（Standard / Epic、Issue 構成）の確定は STEP-5 が担う。完了条件は成果状態を記録し Skill 呼出を完了状態にしない。変更影響候補を確定前に探索して反映し、対象範囲の拡大を要求する場合は HITL 停止条件に従う。

- **受け入れ義務の対応付け**: 対象要件行と受け入れ義務を実行単位（Standard では対象 Case、Epic では各 Child または Epic 横断最終検証義務）へ対応付け、どの実行単位でも検証されない義務を残さない。投影は元の義務の意味、評価範囲、禁止事項を保持し、狭め込み・緩和・要求方向の逆転を含めない。未投影の親義務を非該当扱いにせず Epic 横断最終検証義務として保持するか投影不完全として処置し、対応先のない義務の解消を本 STEP の完了前に完了させる。対象要件行のうち case-run と case-close へ後払いされる対応作成（missing-implementation・missing-verification）を伴う行は、後払いされた対応を行う義務として受け入れ義務の入力集合へ追加し、この対応付けから漏れた義務は STEP-5 の抑止（対応先のない義務）の対象とする
- **test strategy への反映**: 成果物種別から必須品質統制を導出できる場合は適用要否を case-run に委ねず反映する。document・Skill・Command の各変更に相当する必須検証を事前確定し、複数能力が必要なら全て展開する。関連 Decision の拘束条件を確定前に反映する。事前判定可能な追加検証条件（関数削除時の全利用箇所検査等）を test strategy へ展開する。配布物の .ts・型定義を含む変更では bun test と typecheck の併用を検証項目へ展開する前置観点として反映し、編集対象を参照・消費する試験の有無を確認して該当試験を検証手段へ列挙してから編集に進む
- **検証義務と検証手段の区別記録**: 完了条件ごとに、何を証明し、どの範囲で成立し、いかなる反例で不合格か（検証義務）と、証明に用いる具体的なテスト・検索・実行（検証手段）を区別して Issue 本文へ記録する。手段のみ・義務のみの項目を test strategy に作成しない。記録は対応付けた実行単位の Issue 本文へ投影する
- **Root Case 本文の更新**: 反映は、issue_read の本文ファイル出力（body_out_file）で得た本文ファイルの機械的な置換で行い、編集後の本文ファイルを issue_update の body_file として渡す（`agentdev-issue-management` の Issue 更新手順に従う）。Markdown 行構造を保持する。書込み前に project extension（`.agentdev/extensions/skills/agentdev-workflow-case-ready.yaml`）の rules を前置読込し、rules が要求する前処理を適用する（不在・破損時は `agentdev-project-extensions` の契約に従い標準動作を継続。投稿後の検査を前置規律の代替にしない）。execution contract 確定済みの Root Case 本文は現行値を検証し、差分がある場合のみ更新する。更新前後の内容を比較し、意図しないセクション欠落を検出した場合は更新を取りやめて停止する
- **適用範囲と引き渡し**: 新規 Issue および新契約へ更新済み Issue から適用し、未更新の既存 Issue へ遡及適用しない（識別は新契約必須セクションの存在有無による）。新契約項目欠落のみを理由に既存 Issue を一律 blocked に扱わない。case-revise 反映後は新 execution contract を適用する。生成元の合意の変更が影響する場合は、反映と読み戻し確認（反映後の Issue 本文内容が最新合意内容と一致することの確認。一致しない部分が残る場合は反映を完了させる）が成立するまで旧契約に基づく新規確定と case-run 引き渡しを行わない（未成立の場合は停止理由と未反映の変更内容を報告する）。case-ready 成功後、case-run は不足契約を補完せず Issue / Epic を SSoT として処理できる状態へ引き渡す（解消できない場合は停止理由を報告する）

## STEP-5: 実行構造確定

- operation_units 群の依存グラフから必須依存のみをエッジとする連結成分を計算し、依存強度、Epic サイズ、機能的一貫性の3軸で最終 Issue 構成を自律生成する（複数 Standard・複数 Epic・混在を作成できる）。単独根は Epic 化せず Standard flow とし、無関係な operation_unit 群を単一 Epic へ機械的に集約しない
- **Epic サイズ上限（実行安全境界）**: 1 Epic あたりの子 Issue 数は推奨 3〜10、上限 10 がハード制約である。実行時の並列数・同時実行上限を Wave サイズや Wave 構成判断に適用しない
- **Wave 割当の決定的導出と最小性検査**: Wave 割当は子 Issue 間の意味的依存 DAG からトポロジカルレベル割当として決定的に導出する。各子 Issue の Wave 番号は前提列 DAG の最長経路深さと一致し、必須依存エッジが存在しない集合はすべて同一 Wave へ割り当てる。主題的近さ、ファイル重複、マージ順序の望ましさを Wave 分割理由に含めない。構成確定後かつ GitHub Issue 作成前に、Epic サイズ上限、必須依存（DAG 整合）の維持、全 operation_unit の Wave 割当完了を検査し、最小性（依存エッジ 0 件の集合から複数 Wave を生成する構成、同一最長経路深さの子 Issue を別 Wave へ割り当てる構成を不一致として検出）は script `scripts/src/wave-minimality.ts`（script 契約は scripts/README.md）で検査し、上限超過・構成不備・最小性違反検出時は fail-closed で停止して Child Issue を作成しない
- Epic 確定時: Child Issue を作成し、Epic Issue 本文に構成推論の根拠と実行構成表（`| Wave | Issue | 前提 | 状態 |` の一表。分解表と実行順序表の二重保持を行わない）を記録する。依存グラフから生成した最終 Issue 構成が draft の case_open_hints（epic_needed・wave_hints）と乖離する場合は、乖離の内容と理由を構成推論の根拠へ含めて記録する。case_open_hints は構成推論の参考情報であり、最終 Issue 構成を拘束せず、機械検査の対象としない。前提列は意味的依存のみを記載し、競合調整事項は競合リスク情報として Wave 記録へ記録する。Root Case と Issue のタイトル書式は `agentdev-workflow-case-open` スキルの同名節に従い、本文を複製しない。Epic 本文の実行構成表と子 Issue タイトルの一致を維持し、構成変更時は同期後に issue_update の成功結果の sha256 と本文ファイルから計算した値の機械比較と読み戻しで一致を確認し、不一致・更新失敗を同期完了としない。既存オープン Issue とのスコープ重複を検知し、重複する子 Issue 生成をスキップまたはユーザー確認する。初期 status は原則 pending とする
- **同一 Wave の変更対象重複前置検出**: 同一 Wave 候補の子 Issue 間で主な変更対象の重複を前置検出し、競合リスク情報として Epic Issue 本文・Wave 記録へ記録・引き渡す。処置は変更対象分割と重複許容（衝突解消の担当とマージ順序の事前記録を含む）とし、ファイル重複のみを理由とした Wave 分離を行わず、依存ヒントを Wave 分離の判断材料にしない。成果の成立順序への依存が確認された場合は意味的依存として Wave 構成に反映する。取得不能な子 Issue は比較を省略せず検出不能として報告し、無重複扱いしない
- **受け入れ義務の到達確認と投影不完全時の抑止**: 対応付けた各義務が対応先の実行単位へ記録されていることを確認する。子実行単位へ未投影の義務は Epic 横断最終検証義務として Epic Issue 本文へ保持する。対応先のない義務が存在する場合は実行構造確定を成立させず ready 遷移へ進まない（解消前に Child Issue を作成しない）
- Child Issue 本文は単独自足の execution contract 要件を満たす（その Issue 単独で対象範囲、関連 REQ / Decision / Design、変更対象成果物、実現方針、完了条件、test strategy を取得できる。完了条件と事前状態は識別子中心とし、展開前に最新状態を再確認して差異があれば最新状態を優先する）。テンプレート選定は `agentdev-workflow-templates` に従い、実行識別情報セクションを本文へ含めない。Issue 作成は `agentdev_gh` の issue_create 経由で Parent 行付きで行う。review_dispositions は Epic Issue / 子 Issue 本文へ転記せず、採用内容は子 Issue 本文の該当章へ反映し、必要な採否理由だけをコメントへ残す（転記対象がない場合は「該当なし」。Root Case への転記は case-open が完了しており重複転記しない）

## 検証ゲートと ready 遷移（STEP-6・STEP-7）

- **トレーサビリティ完全性ゲート（STEP-6）**: 対象要件行の Design 対応 1 件以上の存在とトレーサビリティポリシーの有効性を、ready 遷移の必要条件として check で確認する。missing-design 残存行または verification policy 不正時は ready へ遷移させない。required 行の verification 対応欠落（missing-verification）は本ゲートの ready 拒否条件に含めない（対応の作成・更新は case-run、最終検査は case-close の QG-4）
- **QG-2 判定の実行と記録（STEP-6）**: QG-2（Acceptance Criteria Coverage）の判定を実行する。判定基準と検査観点は `agentdev-quality-gates` が所有する。観点6（数値閾値到達可能性検証）には、その案件が作る・変更する成果物との整合性の確認（完了条件の検証手順に書かれた grep 系のコマンドを、確定済みの成果物に対して事前に実行する検査を含む）を含める。判定の結果は工程の記録コメント（または報告 JSON）へ残し、判定が実行されなかった場合は case-ready を完了として扱わない
- **draft 内部 ID 残存の報告専用呼び出し（STEP-6・QG-2 判定に先立ち実行）**: 機械工程の script 呼び出し（phase `draft-id-residue-report`）を QG-2 の判定に先立って実行する。入力は Issue 本文ファイルのパス（agentdev_gh の issue_read による読み戻し結果〔body_out_file で出力した本文ファイル〕を渡す）に限定し、GitHub I/O・merge・削除・commit 等の副作用を持たない。検出時は warn（要判断）とし、合否の確定は親エージェントが QG-2 判定で行う。偽陽性に対する許可リストや免除台帳を設けず、親エージェントが QG-2 の記録に取扱いを残す。固有手順は references/readiness-and-cleanup.md の STEP-6 節を参照
- **Epic の子 Issue 分割時のみの QG-2 独立検証委譲（STEP-6・QG-2 判定に先立ち実行）**: Epic（子 Issue を 1 件以上持つ構成）に限り、QG-2 の判定に先立ち、その検証を Issue 本文の作成者とは別の読取専用サブエージェントへ委譲する。委譲の入力は最新の合意済み draft（削除前）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点に限定し（合意内容の原本は削除前の draft に限定）、委譲先の検証の観点は必須受け入れ義務の欠落・縮小・反転、対象範囲の勝手な狭め込み、完了条件の到達可能性・前提矛盾の 3 点に限定する。サブエージェントは候補と根拠のみを返し、QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが行う（QG-2 自体を委譲・縮小しない）。子 Issue を持たない Standard Case では委譲を行わず親エージェントによる直接判定を維持する。合意済み draft を取得できない場合、委譲を起動できない場合、返却 status が partial の場合は、独立検証が実行されないか完結していないものとして QG-2 の判定を実施せず、判定が実行されなかった場合の既存契約（case-ready を完了として扱わない）に従う。委譲時最小契約（inputs、side_effect_boundary、output_contract、capture_handoff）の固有手順は references/readiness-and-cleanup.md の STEP-6 節を参照
- **横断依存検査（STEP-6）**: 比較手続きの共通部分は case-open スキル配下の共有エンジンを利用し、比較手続きの本文は case-open スキルへ委譲する
- **ready 遷移（STEP-6）**: 実行準備条件（canonical Definition 確定、Decision 受理評価完了、execution contract 確定、実行構造確定、検証ゲート合格）を満たした場合のみ ready に遷移させ、反映は Root Case 本文の「Case 状態と次工程」セクション更新で行い、次工程は case-run とする（この規定は case-open からの初回入口の ready 遷移であり、初回入口の規定は維持する）。case-revise からの case-ready 再入では ready 遷移を行わず、Root Case の正規状態を維持する（running を維持する。blocked から再入した場合は running へ遷移する。ready へは戻さない）。再入口の判別は Root 状態ではなく canonical Definition の差分で行う（対応する状態遷移の定義は lifecycle-state-machine Design の『公開 command と内部状態遷移の対応』）
- **draft / RU 削除と同期確認（STEP-7）**: 削除は機械工程の script 呼び出し（共通制約節）で実行し、成功後に draft と RU を削除する。blocked・failed・中断時は draft / RU を保持する。削除後、main 同期を確認し、同期不一致を検出した場合は停止する。STEP-1〜2 の例外手順と機械工程の詳細は references/definition-acceptance.md、STEP-6〜7 の例外手順・固有手順は references/readiness-and-cleanup.md を参照する

## 重要変更の通知と結果説明

Decision 受理（STEP-3）と execution contract 確定（STEP-4）に正規成果物への重要変更が含まれる場合を識別する（変更の意味と影響に基づく判断であり、変更ファイル数や行数のみから決定しない）。識別した場合は、保存の実行より前に変更する理由と想定される影響を実行出力へ通知し、通知の事実を Root Case Issue のコメント（タイムスタンプ付き）へ記録する（キュー登録だけの状態や、変更確定後のまとめ提示を事前通知として扱わない）。通知と承認を区別し、合意と委任された裁量の範囲内の反映は通知後に追加承認なしで継続する。人間に留保された判断が必要な場合は通知しただけで承認済みと扱わず、既存の HITL 分岐に従う。未反映の重要変更は正規反映の前に、反映済みの内容は反映済みである事実を区別して通知する。完了報告には、確定した重要事項、事前の見込みと実績の違い、未完了事項を含める。

## 共通制約

- **内蔵ツール使用規律**: ファイル検索・内容検索・列挙は内蔵ツールを使用し、bash 内蔵コマンドを標準手順としない（script・git 等本来 bash が必要な処理は対象外）
- **機械工程の script 呼び出し**: 受入検査・overlap 突合・traceability check・canonical 再取得 / draft-RU 削除は、script `scripts/src/accept_definition_checks.ts` で実行し、報告 JSON の意味レビューと I/O はモデルが担う。検査証拠（標準出力・標準エラーの全文、終了コード、対象版、実行条件）を同じ検査実行から保存し、同一条件の再実行を行わない。非ゼロ終了の integrity gate は証拠を保存した上で後続ゲートを実行しない。overlap の警告確認は要約の件数文字列だけで判断せず、保存された engine 報告 JSON の原証跡を読む。検査実行体不在時は省略せず停止し、正規の代替経路の履行なしに成功扱いにしない
- **realization_actions と runtime-only 判断**: realization_actions は実現方針・完了条件へ投影し、内部属性は転記しない。runtime-only 判断（worktree 状態、staleness、実 diff、実装結果、test 実行結果）は事前確定せず case-run が担う

## 局所読取と checkpoint 引き継ぎ

大型の設計・決定文書と一時証跡は見出し・行番号で検索し、範囲指定で必要な箇所だけを参照する（参照した節と根拠行を結果記録に残す）。長大な工程の境界では `.agentdev/tmp/<case>/checkpoint.md` に引き継ぎ情報（現在工程と完了済みステップ、次に実行するステップ、証跡パス、中断理由と再開条件）を 2〜3 KB 以内で保存する（`<case>` は当該 Case の Issue 番号に基づく名前〔`N`、`N-` で始まる名前、`case-N`、`case-N-` で始まる名前のいずれか〕のディレクトリ）。再開時は正規状態（Issue・PR・Git 状態・成果物ファイル）と突合し、完了済み作業を重複させず未完了部分から再開する。正規状態を権威とし、checkpoint を第二の原本にしない。正規状態と矛盾する記載は正規状態を優先し、checkpoint を廃棄または書き直す。

## 主要 Capability Skill 連携

- 保存実体委譲先: `agentdev-req-file-manager` / `agentdev-decision-file-manager` / `agentdev-design-file-manager`。公開検証契約: `agentdev-artifact-validation`
- 工程支援: `agentdev-issue-management`（Issue 操作）、`agentdev-workflow-templates`（テンプレート選定）、`agentdev-workflow-lifecycle`（work_type・ラベル判定）、`agentdev-workflow-case-run`（capture Split Rule）、`agentdev-traceability`（ゲート判定）、`agentdev-quality-gates`（QG-2 基準）、`agentdev-git-worktree`（並列安全ステージング、設計側 worktree 削除）、`agentdev-project-extensions`（extension rules 前置読込・共有領域解決、fail-open）、`agentdev-workflow-learning-promote` / `agentdev-workflow-intake-promote`（capture 委譲）
- `agentdev_gh`: GitHub I/O 境界（issue_read / issue_update / issue_create / pr_read / pr_merge / comment_create）。横断依存検査エンジン（case-open スキル配下）は STEP-5 と単一実装を共有

## See Also

- **agentdev-workflow-case-open**: 前工程（Root Case 確立、Definition Package 生成、設計PR作成）
- **agentdev-workflow-case-run**: 後続工程（実装・検証・PR 作成）
- **agentdev-quality-gates**（QG-2 判定基準）/ **agentdev-traceability**（coverage・check 判定能力）
