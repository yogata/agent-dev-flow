---
draft_type: req_draft
topic_slug: case-lifecycle-reentry-retry-and-resume
status: saved
created_at: 2026-12-28T11:17:28+09:00
source_rus: [RU-0360]
agentdev_handoff: true
---

# draft-data

```yaml
work_type: bugfix
scale: large

summary: >
  case lifecycle の再入・再開・再試行の規律を、現行 main（03b694f1a）の実装・既存 REQ・Decision に照らして Design と Skill reference へ定義する。REQ 行の変更は行わない。
  再試行（pending 戻し）の条件を REQ-035-004 の枠組み（継続条件の成立・旧実行の終了の確認）のもとで case-auto Design に整理し、対象を PR 未 merge の子 Issue に限る。PR を持たない失敗（verify-only closure の QG-4 不合格を含む）は同一の再試行経路とする。
  case-ready 再入時は Root Case の正規状態を ready に戻さず running を維持し（blocked 由来は running へ）、再入自体は記録契機としない。
  case-revise で policy.yaml への登録を伴う Definition 変更は設計修正PR に含める運用を Design に正規化し（artifact_actions の enum は拡張しない）、REQ 行変更を伴わない登録単体も Definition 変更として扱う。
  squash merge 後確認（6 項目）不合格は revert せず完了扱いせず failed で停止記録し、case-close の未完了 STEP から復元して項目別に処置する（再試行の pending 戻しの対象外）。
  Epic Issue 本文の書き手の Design 記述 2 箇所と現在 Wave の定義を AG-014（RU-0359）と実装に整合させる。
  既存 Design 6 ファイルへの 8 操作（ACT-DESIGN-001〜008）は重要変更としてドラフト保存前に利用者へ通知した。
  監督判断 4 件は利用者が案 A を承認した（LRN-12 の 5 項目と LRN-14 (v) は RU-0377・RU-0378 として切り出し、棚卸し由来の policy 登録は設計PR に統一、merge 後不合格は項目別に処置し項目 2・3 は利用者判断で停止、対象外処分は表どおり）。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      子 Issue の再試行（blocked / failed から pending への戻し）は、継続条件の成立と旧実行の終了の確認がともに成立した対象に限り、repairReady 確認後・再 dispatch 前に agentdev-epic-tracker の取りまとめ反映として行う。継続条件の成立とは、停止の記録コメントに記載された再開条件（依存先子 Issue の完了、合意変更の反映と読み戻し確認、修復 PR の merge、利用者判断の提供など）が正規情報源（Epic 実行構成表、子 Issue の記録コメント、PR、main HEAD）の照合で確認できることであり、blocked / failed の依存先は依存充足とみなさない（REQ-035-020）。人間に留保された判断の新規確定を要する場合は req-define での再合意を経由する（REQ-006-114）。旧実行の終了の確認とは、当該子 task が終了していることであり、実行生存中・観測不能の対象と未コミット変更の帰属不明が残る対象は戻さない。対象は PR 未 merge の子 Issue に限り、merge 済み PR を持つ子 Issue の merge 後確認不合格は再試行の対象外として case-close の再開経路で扱う。completed は pending へ戻さず、旧実行の記録コメントは削除・改変せず、試行履歴管理を追加しない。合意変更の下流成果物への反映と読み戻し確認は stage 3 全体の dispatch ゲートであり、再試行対象ごとの条件には含めない。条件の判断は意味判断であり、手順は Workflow Skill が所有する。既存 REQ（REQ-035-004）の規定だけで成立するため REQ 操作は行わない。
  - id: AG-002
    content: |
      verify-only closure で QG-4 不合格となり failed になった子 Issue は、PR を持たない失敗として再試行の条件（AG-001）を満たせば pending へ戻し、再 dispatch から case-close を再び経由させる。再開の入口は Root Case 指定に共通とし（REQ-006-114）、verify-only closure 固有の再開入口は設けない。再試行の pending 戻しの実行主体と時点は case-auto Design「現在の動作」の Wave 反復制御の既定（case-auto、repairReady 確認後・再 dispatch 前）に従う。
  - id: AG-003
    content: |
      case-revise からの case-ready 再入では Root Case の正規状態を ready へ戻さず、再入前の running を維持する。blocked から再入した場合は running へ遷移する（REQ-062-006: case-revise 専用の Case 状態を追加しない、REQ-006-112: 正規状態の値域は 7 値のまま）。再入口の判別は Root 状態ではなく canonical Definition の差分で行う（DEC-038 決定 3: cursor 的状態を保存しない）。再入自体は記録契機ではなく、合意変更は判断変更（decision_change）の記録単位として新規の記録コメントに保存し、既存の記録コメントへ累積追記しない（既存 Design `docs/designs/workflows/issue-lifecycle-records.md`〔Case Issue 工程記録モデル Design〕の記録単位の規定で既に成立し、Design 操作は行わない）。case-ready の Workflow Skill の ready 遷移の記述に再入時の例外を同期する。
  - id: AG-004
    content: |
      case-revise で Definition 変更にトレーサビリティポリシー（traceability/policy.yaml）への登録・更新が伴う場合、当該登録を Definition 変更の作業項目として設計修正PR に含める（REQ-021-028: 同一 Definition 変更として扱う）。ポリシー編集は設計修正PR 経由以外の適用経路を取らず、artifact_actions の保存対象（req / decision / design）として表現しない（REQ-008-060。artifact_actions operation の enum を拡張しない）。追随工程は case-open Design references definition-package.md「検証スコープポリシー追随工程」と同一とし、req-define は登録の引き継ぎ先として case-open（新規 Case）または case-revise（既存 Case の再合意済み Definition 変更）を指定する。REQ 行の変更を伴わない登録単体（既存要件行の検証対応を任意とする登録など）も Definition 変更として扱い、作業 PR に単独の変更として載せない。実行中に登録要否が判明した場合は req-define での再合意を経由する。既存 REQ（REQ-021-028、REQ-030-015）で成立するため REQ-062 への行追加は行わない。
  - id: AG-005
    content: |
      Epic Issue 本文の書き手に関する Design 記述を、再試行の pending 戻しの実行主体（case-auto）と時点（repairReady 確認後・再 dispatch 前）の既定、および agentdev-epic-tracker references epic-reflect-coordination.md の 3 系統（closing 書き込み・取りまとめ反映・再試行の pending 戻し）に整合させる。case-auto Design「対象外」の「case-auto は読み取るのみ」に再試行の pending 戻しの例外を明記する。capture-boundaries Design「Epic Issue 単一書き手制約」の書き手の列挙に再試行の pending 戻しを加え、再試行の pending 戻しが子状態列のみを変更し旧実行の記録コメントを削除・改変しないことを明記する。REQ-035-001・REQ-035-004 は変更しない。
  - id: AG-006
    content: |
      case-close Design の現在 Wave の定義を、実装（close_mechanical_steps.ts の deriveCurrentWave: 非終端（pending）行を含む最小 Wave 番号）と Skill reference（epic-wave-close.md の E2）に整合させる。現在 Wave は実行構成の非終端行（pending）の子 Issue が属する Wave のうち Wave 番号昇順で最も若い Wave とし、blocked / failed は結果確定の終端行として扱い、再試行の pending 戻しの後に再び非終端となる。非終端行がいない場合は次 Wave とする。全行が終端で failed が残存する場合は deriveCurrentWave が null を返し、最終 Wave 判定と未達項目残存時の停止で扱う。REQ-035-016（blocked / failed は実行結果が確定していれば収束に該当し得る）と整合し、REQ の変更は行わない。
  - id: AG-007
    content: |
      squash merge 後確認（6 項目）に不合格を検出した場合、case-close は merge を巻き戻さず（revert しない）、Issue をクローズせず、完了扱いとしない（REQ-032-014）。不合格項目・merge 済みの事実・再開条件を停止の記録コメントに記録して停止し、子状態は親 Case の取りまとめ反映により failed とする。再開は Root Case 指定の入口から case-close の未完了 STEP の復元により行う。merge 済み PR と失敗の確定記録を併せ持つ子 Issue は再開点決定により観測不能（result-unknown）に分類され、再試行の pending 戻しの対象外とする（AG-001）。親は PR の merge 状態・main HEAD・確定記録を照合してから項目別の処置へ進む。項目別の処置は、項目 1（実行構成表の状態不一致）は case-close 内で Epic 実行構成の状態更新を再実行する、項目 2・3（main HEAD の tree・差分集合の不一致）は main と照合した内容の違いを記録して利用者の判断で止める（merge 済み PR と失敗の確定記録を併せ持つ子 Issue への実行の再委譲は再開点決定により禁止されるため、修正は利用者の指示を待つ）、項目 4（auto-close の誤発動）は issue_reopen で Issue を開き直して以降の処理を続行する、項目 5・6（作業ブランチ残存・作業ツリーの同期）は case-close 内で回復操作を行い再確認する、とする。処置の内容と再開条件は停止の記録コメントが正であり Epic Issue 本文へ複製しない。既存 REQ（REQ-032-014、REQ-062-008、REQ-035-011、REQ-035-004）の規定だけで成立するため REQ 操作は行わない。

artifact_actions:
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## 対象外"
    source_items: ["AG-005"]
    content: |
      ## 対象外

      - DB migration実行、deploy/apply、クラウドリソース操作、外部SaaS設定変更、課金、権限、認証情報変更、repo 外実データ操作、通知送信
      - migrationファイル、IaCファイルの作成、修正以外の migration実行、IaC apply
      - remote branch 削除で当該 case-auto / case-run が作成した branch 以外の対象
      - 各工程のインライン実行は通常時対象外（委譲起動必須、v2:ADR-0127, REQ-030-006/073/084）。委譲起動不能時の `delegation-unavailable` 報告は例外として許可（REQ-034-028）
      - 既存 case-open / case-ready / case-revise / case-run / case-close の責務変更（case-auto は起動方式と工程間制御のみを所有）
      - source path の実行時パス読み替え
      - Issue 階層決定ロジックの独自保持（case-open に委譲）
      - case-open / case-ready から後工程への状態引き継ぎ時のフィルタリング、再評価（保存結果をそのまま渡す）
      - 子Issue 選択ロジック、子Issue 単位の並列起動の外部委譲（Wave 実行制御は case-auto stage 3 の orchestration が単一所有し、case-run は単一 Issue 実行に専念する。case-close(#epic) 相当の統合処理は Wave 反復を進行させる stage 3 内部処理として case-auto が扱う）
      - Epic Issue 本文の書き込み（case-close の単一書き手責務、v2:ADR-0125、case-auto は読み取るのみ、`POL-epic-tracking-single-writer`。再試行の pending 戻し〔repairReady 確認後・再 dispatch 前〕を除く）
      - 操作単位本文の抽出、変換、REQ 操作解釈（REQ-034-010）
      - case-ready 完了後の draft SSoT 扱い（case-ready 完了後は Issue と Epic が SSoT）
      - OU 間依存のみでの Epic Issue 化（REQ-034-011）
      - Epic Issue 化判定への関与（REQ-034-011）
      - case-auto 固有の capture 振る舞い（構成コマンドの capture 責務境界に従う）
  - id: ACT-DESIGN-002
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "### 環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）"
    placement: tail
    source_items: ["AG-001", "AG-002"]
    content: |
      ### 再試行（pending 戻し）の条件（REQ-035-004）

      子 Issue の再試行（`blocked` / `failed` から `pending` への戻し）は、次の条件がすべて成立した対象に限り、repairReady 確認後・再 dispatch 前に agentdev-epic-tracker の取りまとめ反映として行う。戻し後の再実行は新規の実行として扱う。

      - 継続条件の成立: 停止の記録コメントに記載された再開条件（依存先子 Issue の完了、合意変更の反映と読み戻し確認、修復 PR の merge、利用者判断の提供など）が、正規情報源（Epic 実行構成表、子 Issue の記録コメント、PR、main HEAD）の照合で確認できること。blocked / failed の依存先は依存充足とみなさない（REQ-035-020）。人間に留保された判断の新規確定を要する場合は req-define での再合意を経由する（REQ-006-114）
      - 旧実行の終了の確認: 当該子 task が終了していること。実行生存中・観測不能の対象は戻さない（再開点決定 `classifyResumePoint` の分類に従う）。未コミット変更の帰属不明が残る対象は戻さない
      - 対象は PR 未 merge の子 Issue に限る。merge 済み PR を持つ子 Issue の merge 後確認不合格は再試行の対象外とし、case-close の再開経路で扱う（`docs/designs/commands/case-close/references/close-procedures.md`「squash merge 後確認不合格時の扱い」）。PR を持たない失敗（verify-only closure の QG-4 不合格を含む）は同一の条件で扱い、戻し後は再 dispatch から case-close を再び経由させる
      - `completed` は `pending` へ戻さない（completed 戻し禁止）。旧実行の記録コメントは削除・改変せず、試行履歴管理を追加しない
      - 上記は子単位の条件である。合意変更の下流成果物への反映と読み戻し確認（`contractReflectionConfirmed`）は stage 3 全体の dispatch ゲートであり、再試行対象ごとの条件には含めない

      条件の判断は意味判断であり、手順は Workflow Skill（`agentdev-workflow-case-auto`）が所有する。本 Design は条件を定め、手順は複製しない。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: workflows
      slug: capture-boundaries
    target: docs/designs/workflows/capture-boundaries.md
    target_area: "### Epic Issue 単一書き手制約"
    source_items: ["AG-005"]
    content: |
      ### Epic Issue 単一書き手制約

      Epic Issue 本文（実行構成表）の書き込みは per-Epic の単一書き手として排他制御される（REQ-035-001、`docs/designs/foundations/runtime-execution-model.md`「直列化単位表」参照）。書き込みを実施するのは case-close(#epic) の closing 書き込み、case-auto stage 3 の統合処理（case-close 相当）、取りまとめ反映（子状態列の状態反映）、および再試行の pending 戻し（case-auto。repairReady 確認後・再 dispatch 前。REQ-035-004）であり、同一の排他制御の下で実行する。再試行の pending 戻しは子状態列（`failed` / `blocked` → `pending`）のみを変更し、旧実行の記録コメントは削除・改変しない。書き込み経路の全体像は `agentdev-epic-tracker` references `epic-reflect-coordination.md` を参照する。

      - `case-run` は Epic Issue 本文を読み取るのみで書き込まない
      - 複数 execution_unit 並列実行時も per-Epic-Issue-body の単一書き手が維持される
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: workflows
      slug: lifecycle-state-machine
    target: docs/designs/workflows/lifecycle-state-machine.md
    target_area: "## 公開 command と内部状態遷移の対応"
    source_items: ["AG-003"]
    content: |
      ## 公開 command と内部状態遷移の対応

      | command | 内部状態遷移 |
      |---|---|
      | case-open | Case established/defining（Root Case 確立、Definition Package 生成、設計PR作成） |
      | case-ready | defining -> ready（初回入口。Definition 受入・merge、execution contract 確定、ready 遷移、draft 削除）。case-revise からの再入では ready 遷移を行わず、Root Case の正規状態を維持する |
      | case-run | ready -> running（実行委譲、result 受領） |
      | case-close | running -> closing -> closed（QG-4、PR マージ、チェックボックス確定、クローズ） |
      | case-revise | 定義変更ループの再入口（設計修正PR -> case-ready 相当への復帰）。再入時に Root Case の正規状態を ready へ戻さない（running を維持する。blocked から再入した場合は running へ遷移する）。再入口の判別は Root 状態ではなく canonical Definition の差分で行う |

      公開 UX の中心経路は `req-define → case-auto` と `backlog-auto → req-define → case-auto` である（DEC-055）。
  - id: ACT-DESIGN-005
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: commands
      slug: case-revise
    target: docs/designs/commands/case-revise.md
    target_area: "## 内部構成"
    placement: tail
    source_items: ["AG-004"]
    content: |
      ### 検証スコープポリシー追随工程（REQ-021-028）

      Definition 変更にトレーサビリティポリシー（`traceability/policy.yaml`）への登録・更新が伴う場合、当該登録を Definition 変更の作業項目として設計修正PR に含める（REQ-021-028: 同一 Definition 変更として扱う）。ポリシー編集は設計修正PR 経由以外の適用経路を取らず、artifact_actions の保存対象として表現しない。追随工程は case-open Design references `definition-package.md`「検証スコープポリシー追随工程」と同一とする。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: req-define/references/artifact-actions
    target: docs/designs/commands/req-define/references/artifact-actions.md
    target_area: "## artifact_actions 生成"
    source_items: ["AG-004"]
    content: |
      ## artifact_actions 生成

      req-define は新規 REQ CREATE の要件doc生成において、当該要件行の検証対応を任意とする場合に traceability/policy.yaml への登録判断を要件展開に含める。登録が必要な場合は当該登録を Definition 保存の作業項目として case-open（新規 Case）または case-revise（既存 Case の再合意済み Definition 変更）へ引き継ぎ (REQ-021-028: 同一 Definition 変更として扱う。REQ 行の変更を伴わない登録単体〔既存要件行の検証対応を任意とする登録など〕も Definition 変更として扱い、作業 PR に単独の変更として載せない。実行中に登録要否が判明した場合は req-define での再合意を経由する)、不要な場合はその根拠を draft に記録する。

      req-define は `artifact_actions` の producer である。
      要件doc生成の artifact_actions 生成で要件展開の結果を `draft-data` の `artifact_actions` へ出力する。
      本節は req-define 側の生成契約（operation の選択基準、`append` の生成、誤記との機械的区別）を規定する。
      各 operation の `target_area` と `content` の出力形式は後段「[draft-data artifact_actions フィールド形式](#draft-data-artifact_actions-フィールド形式)」を参照。

      ### operation の選択基準

      req-define は変更の性質に応じて Design operation を選択する。
      Design operation の公式 enum（`create` / `append` / `update` の3値）は [req-draft-output.md](../../../responsibilities/references/req-draft-output.md)「artifact_actions operation」が正規所有する。

      | 変更の性質 | operation | 意図 |
      |---|---|---|
      | 新規 Design ファイル作成 | `create` | Design ファイルを新規作成する |
      | 既存 Design ファイルへの新規セクション追加 | `append` | 既存 Design ファイルへ新規セクションを追加する |
      | 既存 Design ファイルの既存セクション置換 | `update` | 既存セクション全体を新しい内容で置換する |

      ### append の生成契約

      req-define は既存 Design ファイルへ新規セクションを追加する場合、`operation: append` として action を出力する。
      入力フィールドは以下の通り。

      | field | 必須性 | 形式 |
      |---|---|---|
      | `target` | 必須 | 既存 Design ファイルパス |
      | `target_area` | 必須 | 追加する新規セクションの見出し（Markdown 見出し行形式。例: `### IR-044`） |
      | `content` | 必須 | 追加する新規セクション全文（見出し行から始まる） |
      | `placement` | 任意（省略時 `tail`） | `tail` / `after_anchor` / `before_anchor` のいずれか |
      | `anchor` | `placement` が `tail` 以外は必須 | 挿入位置の基準となる見出し行（`target_area` と同一形式） |

      `placement` 別の追加位置、`anchor` マッチング規則、anchor 未検出時の挙動、同名見出し時の挙動、合格基準は [req-draft-output.md](../../../responsibilities/references/req-draft-output.md)「append operation（Design）」節が正規所有し、配置実行は [agentdev-design-file-manager.md](../../../skills/agentdev-design-file-manager.md)「APPEND 操作」節が担う。
      req-define 側は入力フィールドの選択と値の生成のみを規定し、配置実行の詳細は規定しない。

      ### 新規セクション追加と target_area 誤記の機械的区別

      `append` を用いることで、意図的な新規セクション追加と `target_area` の誤字・古い見出し名・参照先間違いを機械的に区別できる。

      - `update`: 既存セクションを置換する意図。`target_area` に一致する見出しが存在しない場合、consumer（Design 保存内部責務）は未検出として follow-up 報告を行う。`target_area` の誤字、古い見出し名、参照先間違いはこの経路で検出される
      - `append`: 新規セクションを追加する意図。`target_area` は追加する新規セクションの見出しを示し、既存見出しとの一致を前提としない。配置位置は `placement` と `anchor` で指示する

      両者を operation で明示することで、consumer 側は `target_area` が既存見出しと一致しない事象を「置換対象の誤記」と「新規セクション追加の意図」で区別して処理できる。

      ### 旧別名の不受理

      Design operation の旧別名（`spec-create` / `spec-update` / `spec-append`）は出力も受理もしない（REQ-008-058）。
      `target_area`、`placement`、`anchor` 等のフィールドを持たない旧形式 draft は consumer は入力として拒否しない。
      操作契約の正規定義は [req-draft-output.md](../../../responsibilities/references/req-draft-output.md)「Design operation enum」を参照。

      ### finding 由来 draft の target_design 実パス実在確認

      finding 由来の draft で design 操作を artifact_actions へ転記する前に、target_design.domain / slug の
      宣言と実配置（docs/designs/{domain}/ 配下の実ファイル）の一致を実パス実在確認（grep による本文一意性
      確認を含む）で検証する。宣言と実配置が不一致の場合は、slug・該当行番号・文言の3点一致による機械的照合で
      実配置を正と判定し、不在パスを正として採用しない（配置移動済み文書を旧配置の domain で参照する finding の
      機械的転記による誤パス更新の防止）。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/close-procedures
    target: docs/designs/commands/case-close/references/close-procedures.md
    target_area: "### Epic Wave クローズ（REQ-032-015〜022）"
    source_items: ["AG-006"]
    content: |
      ### Epic Wave クローズ（REQ-032-015〜022）

      - Epic Issue 本文読込（実行構成表（`| Wave | Issue | 前提 | 状態 |`）を解析）
      - 現在 Wave 特定（実行構成の非終端行（pending）の子 Issue が属する Wave のうち Wave 番号昇順で最も若い Wave。blocked / failed は結果確定の終端行として扱い、再試行の pending 戻しの後に再び非終端となる。非終端行がいない場合は次 Wave）
      - PR作成済み子Issue 特定（現在 Wave 内の PR 作成済み子 Issue）
      - 各子Issue のクローズ処理を準並列化する（REQ-032-015）
        - 並列実行: PR情報取得、PR変更ファイル取得、Issue本文読取、PR本文読取、完了条件チェック事前評価、capture候補抽出、Design確定候補確認、worktree/branch削除前チェック
        - 直列集約: squash merge、main pull&hash確認、Epic 実行構成の状態更新、.agentdev永続化commit&push、ローカル branch/worktree 最終削除
        - rebase による機械的コンフリクト解消は停止条件外（REQ-032-010）。解消不能時は case-auto へエスカレーション（REQ-032-011）
      - Epic 実行構成の状態更新（per-Epic の単一書き手による排他制御（DEC-039、REQ-035-001））。状態列は4値のみ（`pending` → `completed` 等）。PR 番号・URL は状態列に付記せず、子 Issue の結果と PR 自体から取得する

      #### squash merge 後確認（6 項目）

      squash merge の後に次の 6 項目を単一の確認手順として確認し、結果を検証記録へ残す。確認項目は既存の終了判定項目を一括確認するためのものであり、完了条件を追加しない。

      1. 親 Epic の実行構成表の状態が対象子 Issue の確定結果と一致すること
      2. マージ後の main HEAD の tree が対象 PR の squash 結果と一致すること（merge commit hash の記録と突合）
      3. 差分集合がマージ対象 PR の差分と main の差分で一致すること（対象外ファイルの混入がないこと）
      4. auto-close が発動していないこと（PR タイトルと commit message の auto-close キーワードと Issue 番号の非近接）
      5. 作業ブランチが削除されていること（削除状態の判定の前提は機械工程の script 呼び出し契約に従う）
      6. host 作業ツリーが main の最新へ同期していること（pull --ff-only 後の重複チェックを含む）

      単一 Issue クローズ（従来フロー）でも squash merge を実行した場合は同じ手順を適用する。
  - id: ACT-DESIGN-008
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/close-procedures
    target: docs/designs/commands/case-close/references/close-procedures.md
    target_area: "#### squash merge 後確認（6 項目）"
    placement: tail
    source_items: ["AG-007"]
    content: |
      #### squash merge 後確認不合格時の扱い

      6 項目のいずれかに不合格を検出した場合、case-close は merge を巻き戻さず（revert しない）、Issue をクローズせず、完了扱いとしない（REQ-032-014）。不合格項目・merge 済みの事実・再開条件を停止の記録コメントに記録して停止する。子状態は親 Case の取りまとめ反映により `failed` とする（`agentdev-epic-tracker` references `epic-reflect-coordination.md`）。

      再開は Root Case 指定の入口から case-close の未完了 STEP の復元により行う。merge 済み PR と失敗の確定記録を併せ持つ子 Issue は、再開点決定により観測不能（result-unknown）に分類され、再試行の pending 戻しの対象外である（`docs/designs/commands/case-auto.md`「再試行（pending 戻し）の条件（REQ-035-004）」）。親は PR の merge 状態・main HEAD・確定記録を照合し、merge 済みであることと不合格の内容を確認してから項目別の処置へ進む。

      - 項目 1（実行構成表の状態不一致）: case-close 内で Epic 実行構成の状態更新を再実行する
      - 項目 2・3（main HEAD の tree・差分集合の不一致）: main と照合した内容の違いを記録して利用者の判断で止める。merge 済み PR と失敗の確定記録を併せ持つ子 Issue への実行の再委譲は再開点決定により禁止されるため、修正は利用者の指示を待つ
      - 項目 4（auto-close の誤発動）: `issue_reopen` で Issue を開き直して以降の処理を続行する
      - 項目 5・6（作業ブランチ残存・作業ツリーの同期）: case-close 内で回復操作を行い、再確認する

      処置の内容と再開条件は停止の記録コメントが正であり、Epic Issue 本文へ複製しない。

conflict_resolutions:
  - id: CR-001
    conflict: |
      RU-0360 の「要件化の方向」は、再試行で完了した子の reset の実施主体と時点を case-auto の再委譲時か case-close の QG-4 合格後 closing 書込み時のいずれかに定め、agentdev-epic-tracker の case-close 判断順序へ reset の先行を加える方向を掲げる。一方、RU-0359 の監督判断（AG-014）により実行主体は case-auto、時点は repairReady 確認後・再 dispatch 前として main に反映済み（case-auto.md「現在の動作」の Wave 反復制御、agentdev-epic-tracker の SKILL.md「再試行の pending 戻し」）であり、case-close 判断順序という手順は存在しない。
    resolution: |
      AG-014 を既決前提とし、RU 記述の either/or の主体選択と case-close 判断順序への追加は採用しない。本 Definition は再試行の条件（AG-001）と Design 記述の整合（AG-005）のみを定める。本変更はドラフト保存前に利用者へ重要変更として通知した。
  - id: CR-002
    conflict: |
      lifecycle-state-machine.md「公開 command と内部状態遷移の対応」は case-ready を defining -> ready と記述する一方、case-revise からの再入（同表の case-revise 行: case-ready 相当への復帰）で Root Case を ready へ戻すと、完了済み子 Issue を持つ Case の正規状態が実行可能状態へ後退し、DEC-038 決定 3（cursor 的状態を保存しない）と REQ-062-006（case-revise 専用の Case 状態を追加しない）に反する。
    resolution: |
      case-ready の行を初回入口と明記し、再入では ready に戻さず running を維持する（blocked 由来は running へ）。Case #4480 の実績（running のまま次工程へ進み新規コメントで記録）と一致する。本変更はドラフト保存前に利用者へ重要変更として通知した。
  - id: CR-003
    conflict: |
      close-procedures.md「Epic Wave クローズ」は現在 Wave を未完了状態（pending / blocked / failed）の子 Issue が属する最若の Wave と定義する一方、実装 close_mechanical_steps.ts の deriveCurrentWave は非終端（pending）行のみを現在 Wave の判定に使い、Skill reference epic-wave-close.md の E2 も「非終端行を含む最小 Wave」と記述する。Design の記述を採ると未修復の failed 行を含む Wave が恒久的に現在 Wave となり、REQ-035-017（Wave 収束を子 Issue 開始の前提としない）と衝突する。
    resolution: |
      実装と Skill reference を正とし、Design を整合させる（AG-006）。AG-014 により failed 行は再 dispatch 前に pending へ戻るため、非終端＝pending が唯一整合する読みである。全行終端で failed が残存する場合は最終 Wave 判定と未達項目残存時の停止で扱う。本変更はドラフト保存前に利用者へ重要変更として通知した。
  - id: CR-004
    conflict: |
      case-auto.md「対象外」は「case-auto は読み取るのみ」と記述し、capture-boundaries.md「Epic Issue 単一書き手制約」は書き手を case-close(#epic) と case-auto stage 3 の統合処理の 2 つに限定する一方、case-auto.md「現在の動作」の Wave 反復制御と agentdev-epic-tracker references epic-reflect-coordination.md「書き込み経路の全体像」は再試行の pending 戻しを第 3 の書き込み系統として定める。
    resolution: |
      AG-014 の投影として両 Design 記述を更新する（AG-005）。Skill 側の単一書き手の表明 4 箇所（agentdev-epic-tracker の SKILL.md、references/regex-and-merge-conflict.md、agentdev-workflow-case-close の references/epic-wave-close.md、agentdev-workflow-case-auto の references/completion-report.md）は main で既に例外を含み、変更しない。本変更はドラフト保存前に利用者へ重要変更として通知した。
  - id: CR-005
    conflict: |
      merge 後の 6 項目確認不合格について、再試行の pending 戻し→再 dispatch で再試行する暫定案は、実装 real-state.ts の再開点決定が merge 済み PR と失敗の確定記録を併せ持つ対象を観測不能（result-unknown）・再委譲禁止に分類すること、および agentdev-epic-tracker references epic-reflect-coordination.md が戻し後も旧実行の記録コメントを消さないことと両立しない（reset で Epic 行を pending へ戻しても確定記録が残り同一の分類になる）。agentdev-workflow-case-run references delegation-and-result.md も確定記録のある対象の再委譲を禁じる。
    resolution: |
      再試行の pending 戻しの対象を PR 未 merge の子 Issue に限定し、merge 後不合格は revert せず完了扱いせず failed で停止記録し、case-close の未完了 STEP から復元して項目別に処置する（AG-001、AG-007）。revert しないことは REQ-062-008・REQ-035-011 の巻き戻し禁止、完了扱いにしないことは REQ-032-014 から導出する。項目別の処置は、項目 1・4・5・6 を case-close 内の再実行・回復と issue_reopen で扱い、項目 2・3 は main と照合した内容の違いを記録して利用者の判断で止める（監督判断: 案 A。merge 済み PR と失敗の確定記録を併せ持つ子 Issue への実行の再委譲は real-state.ts の再開点決定により禁止されるため）。本変更はドラフト保存前に利用者へ重要変更として通知した。
  - id: CR-006
    conflict: |
      RU-0360 は LRN-12（委譲制御 16 件の統合 learning）を本 RU の同一 Definition 内で扱う方向を掲げる一方、LRN-12 の項目には harness 固有の値と手段（per-session tool-call 上限 150、session_read による実完了確認、GLM quota 30 分無活動停止）を含み、src/common の拘束条件（共通原本は host 非依存としホスト名・起動 API・実行制御パラメータを本文に固定しない）により配布共通本文へ記載できないものがある。関心も stage 3 の委譲実行メカニズムであり、durable な状態遷移・再開規則という本 RU の主題と異なる。
    resolution: |
      LRN-12 を分離し、本 Definition には含めない（監督判断: 案 A）。5 項目（委譲前のテストパス実在・非 0 件確認、per-session tool-call 上限の予算明示、verdicts.json 書き出しと親側直接読取、利用上限・GLM quota 停止時の状態確認と退避証跡再利用、並行委譲の HEAD 失効 re-check）は RU-0377 として切り出した。汎用原則として既存契約で成立する項目（timed-out 後の実完了確認、検索範囲限定）は covered として記録する。
  - id: CR-007
    conflict: |
      REQ-030-015 はポリシー編集を設計PR経由以外の適用経路で行わないこと、REQ-021-028 は policy.yaml への検証対応任意行の追加を当該要件行の変更と同一の Definition 変更として扱うことを定める一方、RU-0358 の実行（PR #4545）は corpus 棚卸しに由来する登録を作業 PR に含めて適用した。case-revise の経路（PR #4489 は設計修正PR に作業項目として含めた）は Design に正規化されていない。
    resolution: |
      REQ 行の変更に紐づく登録は Definition PR に統一し、RU-0358 / PR #4545 の作業 PR 経路は正規化しない。case-revise では登録を設計修正PR に含める運用を Design に正規化し、artifact_actions の enum は拡張しない（AG-004）。REQ 行の変更を伴わない棚卸し由来の登録単体も Definition 変更として扱い、作業 PR 単独では載せない（監督判断: 案 A。RU-0358 / PR #4545 の作業 PR 経路は正規の運用としない）。本変更はドラフト保存前に利用者へ重要変更として通知した。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0360
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0360
    target_design: docs/designs/workflows/lifecycle-state-machine.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0360
    target_design: docs/designs/commands/case-revise.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0360
    target_design: docs/designs/commands/case-close/references/close-procedures.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      case-auto.md の「再試行（pending 戻し）の条件（REQ-035-004）」節と「現在の動作」の Wave 反復制御、agentdev-epic-tracker の SKILL.md と references/epic-reflect-coordination.md、agentdev-workflow-case-auto の SKILL.md を読み、再試行の条件と Skill 側からの参照を確認する。
    pass_criteria: |
      継続条件の成立（blocked / failed の依存先は依存充足とみなさない）、旧実行の終了の確認、対象が PR 未 merge の子 Issue に限ること、completed 戻し禁止、旧実行の記録コメントを削除・改変しないこと、子単位の条件と orchestration レベルの前提の区別、が Design に記載されていること。Skill 側に判断基準を別途確定する旨の記述が残っておらず、case-auto Design を参照していること。REQ-035-004 が変更されていないこと（`git diff --quiet main...HEAD -- docs/requirements/REQ-035.md` の終了コード 0。当該ブランチが merge-base から加えた変更のみを対象とし、commit 済みの変更を検出し、main 側の他 PR による同ファイル変更では偽陽性とならない）。
      反例条件: 再試行の条件が Design に存在しない。Skill 側が判断基準の所在を Design に参照していない。REQ-035-004 が変更されている。
  - id: TS-002
    target_item: AG-002
    verification: |
      case-auto.md の再試行条件節と lifecycle-state-machine.md の「異常・例外状態と回復経路」の blocked の resume の記述を読み、PR を持たない失敗（verify-only closure の QG-4 不合格を含む）の扱いを確認する。
    pass_criteria: |
      verify-only closure の QG-4 不合格が再試行条件の対象として明記され、戻し後に case-close を再び経由することが記載されていること。再開の入口が Root Case 指定に共通であり、verify-only closure 固有の再開入口や reset の実行主体の追加がないこと。
      反例条件: verify-only closure の失敗が再試行の対象外として扱われている。専用の再開入口が新設されている。
  - id: TS-003
    target_item: AG-003
    verification: |
      lifecycle-state-machine.md の「公開 command と内部状態遷移の対応」と agentdev-workflow-case-ready の SKILL.md の ready 遷移（STEP-6）の記述を読み、再入時の Root Case 正規状態の扱いを確認する。
    pass_criteria: |
      case-ready の行が初回入口であること、case-revise からの再入で ready に戻さず running を維持すること（blocked 由来は running へ）、再入口の判別が canonical Definition の差分で行われることが Design に記載されていること。case-ready の SKILL.md に再入時は ready 遷移を行わない旨が記載されていること。REQ-006-112 が変更されていないこと（`git diff --quiet main...HEAD -- docs/requirements/REQ-006.md` の終了コード 0。当該ブランチが merge-base から加えた変更のみを対象とし、commit 済みの変更を検出し、main 側の他 PR による同ファイル変更では偽陽性とならない）。
      反例条件: 再入時に ready へ戻す記述が Design または SKILL.md に残っている。Design と SKILL.md の記述が不一致である。
  - id: TS-004
    target_item: AG-004
    verification: |
      case-revise.md、req-define Design references の artifact-actions.md、case-open Design references の definition-package.md を読み、policy.yaml 登録の追随経路を確認する。
    pass_criteria: |
      case-revise.md に policy.yaml への登録・更新を設計修正PR に含める工程があること、artifact_actions の保存対象として表現しない旨があること、artifact-actions.md の引き継ぎ先が case-open または case-revise であること、REQ 行の変更を伴わない登録単体も Definition 変更として扱う旨があること。artifact_actions operation の enum（create / append / update）が拡張されていないこと。
      反例条件: policy.yaml が artifact_actions の保存対象に追加されている。作業 PR 単独での適用を許す記述がある。
  - id: TS-005
    target_item: AG-005
    verification: |
      case-auto.md の「対象外」と「現在の動作」、capture-boundaries.md の「Epic Issue 単一書き手制約」、agentdev-epic-tracker references の epic-reflect-coordination.md「書き込み経路の全体像」を読み、書き手の記述を突合する。
    pass_criteria: |
      case-auto.md の「対象外」に再試行の pending 戻しの例外が明記され、「現在の動作」と矛盾しないこと。capture-boundaries.md の書き手の列挙が 3 系統（closing 書き込み・取りまとめ反映・再試行の pending 戻し）と整合すること。再試行の pending 戻しが旧実行の記録コメントを削除・改変しない旨があること。
      反例条件: 「case-auto は読み取るのみ」が無条件で残っている。書き手の列挙が Skill 側と不一致である。
  - id: TS-006
    target_item: AG-006
    verification: |
      close-procedures.md の「Epic Wave クローズ」、close_mechanical_steps.ts の deriveCurrentWave、epic-wave-close.md の E2 を読み、現在 Wave の定義を突合する。
    pass_criteria: |
      Design の現在 Wave の定義が「非終端行（pending）を含む最小 Wave」であり、blocked / failed が結果確定の終端行として扱われること。実装と Skill reference の定義と矛盾しないこと。
      反例条件: Design が blocked / failed を未完了状態として現在 Wave の判定に含めている。
  - id: TS-007
    target_item: AG-007
    verification: |
      close-procedures.md の「squash merge 後確認不合格時の扱い」と agentdev-workflow-case-close references の close-acceptance-evidence.md を読み、merge 後不合格の扱いを確認する。
    pass_criteria: |
      revert しないこと、Issue をクローズしないこと、完了扱いにしないこと、停止の記録コメントに再開条件を記録すること、再開が case-close の未完了 STEP の復元によること、再試行の pending 戻しの対象外であることが Design と Skill reference の双方に記載されていること。項目別の処置が 6 項目のすべてに対応づけられていること。項目 2・3 の処置が main と照合した内容の違いの記録と利用者判断での停止であり、同一 Issue への case-run 再委譲でないこと。
      反例条件: merge 後不合格を pending 戻しで再試行する記述がある。revert する記述がある。項目別の処置が定められていない項目がある。項目 2・3 を同一 Issue への case-run 再委譲で処理する記述がある。

realization_actions:
  - id: RA-001
    concern: "agentdev-epic-tracker の再試行の pending 戻しの判断基準の参照先"
    responsibility: "agentdev-epic-tracker の SKILL.md と references/epic-reflect-coordination.md の「判断基準（再試行の条件）は別途確定する」を case-auto Design「再試行（pending 戻し）の条件（REQ-035-004）」への参照に置き換え、対象が PR 未 merge の子 Issue に限ることを明記する。Design は ACT-DESIGN-002。"
    ownership_hints:
      - "src/common/skills/agentdev-epic-tracker/SKILL.md"
      - "src/common/skills/agentdev-epic-tracker/references/epic-reflect-coordination.md"
    intent: "再試行の条件の正を Design の 1 箇所に置き、Skill 側は手順と決定的な状態書込みに専念する（REQ-035-004）。"
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-002
    concern: "case-auto の Workflow Skill の再試行の条件の参照先"
    responsibility: "agentdev-workflow-case-auto の SKILL.md の再投入（再 dispatch）前の再試行の pending 戻しの記述に、再試行の条件の正が case-auto Design「再試行（pending 戻し）の条件（REQ-035-004）」であることを参照として明記する。Design は ACT-DESIGN-002。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-auto/SKILL.md"
    intent: "Skill 本体に条件を複製せず Design への参照で一致を保つ。"
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-003
    concern: "case-close の merge 後確認不合格時の扱いの Skill reference への反映"
    responsibility: "agentdev-workflow-case-close の references/close-acceptance-evidence.md の「squash merge 後確認（6 項目）」に、不合格時の扱い（revert しない・クローズしない・完了扱いにしない・停止の記録コメントに再開条件を記録・case-close の未完了 STEP から復元・項目別の処置）を Design と同一内容で追記する。Design は ACT-DESIGN-008。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-close/references/close-acceptance-evidence.md"
      - "src/common/skills/agentdev-workflow-case-close/SKILL.md"
    intent: "merge 後のみ確認可能な完了条件の失敗を再試行の pending 戻しで再実行せず、merge 済みの事実を保持したまま case-close の再開で処置する（REQ-032-014、REQ-035-004）。"
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-004
    concern: "case-ready の Workflow Skill の再入時の ready 遷移の例外"
    responsibility: "agentdev-workflow-case-ready の SKILL.md の ready 遷移（STEP-6）の記述に、case-revise からの再入では ready 遷移を行わず Root Case の正規状態を維持することを追記する。Design は ACT-DESIGN-004。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-ready/SKILL.md"
    intent: "Design の状態遷移定義と Skill の手順を一致させ、再入時に Root Case が ready へ戻ることで完了済み子 Issue の実行状態と矛盾するのを防ぐ（REQ-006-112、REQ-062-006）。"
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0360
    source_item: "INT-03 item 1（case-revise からの case-ready 再入時の Root Case 正規状態と再入工程記録の記録先）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-003 で再入時は running を維持し（blocked 由来は running へ）することを ACT-DESIGN-004 が lifecycle-state-machine Design へ定める。合意変更は判断変更の記録単位として新規コメントに保存し既存コメントへ累積追記しないことは、既存 Design（`docs/designs/workflows/issue-lifecycle-records.md`）で既に成立するため Design 操作は行わない。既存 REQ（REQ-006-112、REQ-062-006）と DEC-038 決定 3 で成立するため REQ 操作は行わない。
    evidence:
      path: docs/designs/workflows/lifecycle-state-machine.md
      section: "## 公開 command と内部状態遷移の対応"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0360
    source_item: "INT-03 item 2（case-revise の保存実体委譲先と artifact_actions が policy.yaml 登録を表現できない。PR #4489 は作業項目として同一 PR に含めて回避）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-004 で登録を設計修正PR に含める運用を Design に正規化し、artifact_actions の enum 拡張は行わない。既存 REQ（REQ-021-028、REQ-030-015、REQ-008-060）で成立するため REQ 操作は行わない。
    evidence:
      path: docs/designs/commands/req-define/references/artifact-actions.md
      section: "## artifact_actions 生成"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0360
    source_item: "INT-03 item 3（verify-only closure で QG-4 不合格・failed になった子 Issue の case-close 再開入口と、実行構成表 failed → pending 戻しの所管）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      再開入口は Root Case 指定に共通（REQ-006-114）で、verify-only closure の失敗は PR を持たない失敗として再試行の条件（AG-001、AG-002）で扱う。reset の実行主体と時点は RU-0359 の AG-014 で main に反映済み（case-auto、repairReady 確認後・再 dispatch 前）。
    evidence:
      path: docs/designs/commands/case-auto.md
      section: "## 現在の動作"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0360
    source_item: "INT-03 item 3（issueNumber 入力と要件doc の対象要件照合契約不在）"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      具象故障の報告がなく、新規の安全契約を独断で設けない（監督判断: 案 A。rejected を確定）。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0360
    source_item: "INT-03 item 3（merge 後のみ検証可能な完了条件を持つ Case の close 手順の未明文化）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-007 で merge 後確認不合格時の扱い（停止記録・case-close の未完了 STEP から復元・項目別の処置）を Design と Skill reference に定める。マージ後のみ確認可能な項目の反映は case-close の STEP-5 に既存。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/SKILL.md
      section: "### STEP-5: Issue クローズ"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0360
    source_item: "INT-03 item 3（squash merge 後 QG-4 不合格時の扱いが契約外）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-007 で扱いを定める。revert しないこと（REQ-062-008、REQ-035-011）と完了扱いにしないこと（REQ-032-014）は既存 REQ から導出され、再開経路と項目別の処置は Design に記述する。
    evidence:
      path: docs/designs/commands/case-close/references/close-procedures.md
      section: "#### squash merge 後確認（6 項目）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0360
    source_item: "INT-04 item 8（再試行で完了した子 Issue の実行構成表 failed → pending 戻しの実行主体・時点）"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      実行主体（case-auto）と時点（repairReady 確認後・再 dispatch 前）は RU-0359 の AG-014 で main に反映済み。本 RU は再試行の条件（AG-001）と Design 記述の整合（AG-005）を確定する。
    evidence:
      path: docs/designs/commands/case-auto.md
      section: "## 現在の動作"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0360
    source_item: "LRN-12: 委譲前のテストパス実在・非 0 件確認"
    disposition: rejected
    reason_code: split_separate_ru
    reason: |
      LRN-12 は委譲実行メカニズムという別関心のため本 Definition には含めない（監督判断: 案 A）。RU-0377 へ切り出した。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      section: "## STEP-S4 委譲 prompt の必須指示一覧（テンプレート）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0360
    source_item: "LRN-12: per-session tool-call 上限（150）到達防止の予算明示と中間 commit 指示"
    disposition: rejected
    reason_code: split_separate_ru
    reason: |
      harness 固有の実行制御パラメータを含み、src/common の拘束条件により配布共通本文へ記載できない（監督判断: 案 A。RU-0377 へ切り出し）。
    evidence:
      path: src/common/README.md
      section: "## 拘束条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0360
    source_item: "LRN-12: 成果物ファイル（verdicts.json）書き出しと親側直接読取"
    disposition: rejected
    reason_code: split_separate_ru
    reason: |
      委譲成果物の受け渡し方式という別関心のため本 Definition には含めない（監督判断: 案 A。RU-0377 へ切り出し）。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0360
    source_item: "LRN-12: timed-out 報告後の session_read による実完了確認"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      汎用の原則（委譲応答が4状態のいずれでも確定しない場合は即 failed と確定せず再開点5区分で分類し、帰属確認は durable state で行い会話応答に依存しない）は delegation-and-result.md「回復系例外手順」に既存。session_read という harness 固有の手段は共通本文の対象外。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      section: "## 回復系例外手順"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0360
    source_item: "LRN-12: 利用上限・GLM quota 30 分無活動停止時の状態確認と退避証跡再利用"
    disposition: rejected
    reason_code: split_separate_ru
    reason: |
      infra-transitive な停止の区分（delegation-and-result.md の infra-transient 分類）と PR 実在時の成果物回収は既存。残る harness 固有の停止条件と退避証跡の再利用は別関心のため本 Definition には含めない（監督判断: 案 A。RU-0377 へ切り出し）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      section: "## 回復系例外手順"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0360
    source_item: "LRN-12: 並行委譲の HEAD 失効 re-check"
    disposition: rejected
    reason_code: split_separate_ru
    reason: |
      並列兄弟 branch の実差分交差確認（commit・push 前置）は delegation-and-result.md に既存。HEAD 失効の再確認の残部は委譲実行メカニズムという別関心のため本 Definition には含めない（監督判断: 案 A。RU-0377 へ切り出し）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      section: "### 並列兄弟 branch 実差分交差確認（commit・push 前置）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0360
    source_item: "LRN-12: QG-2 検索範囲限定が体系化されていない"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      検索型合格条件の解釈注記指針（test-strategy-guides.md）と検索系検証の網羅範囲・修正対象列挙一致確認（steps-requirement-development.md）が req-define 側に既存。
    evidence:
      path: src/common/skills/agentdev-workflow-req-define/references/test-strategy-guides.md
      section: "### 検索型合格条件の解釈注記指針"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0360
    source_item: "LRN-14: REQ-055 隔離観測経路"
    disposition: rejected
    reason_code: target_not_identifiable
    reason: |
      出所原文が消失しており、語・手順を特定できない（監督判断: 案 A。rejected を確定）。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0360
    source_item: "LRN-14: Definition PR の sidecar 追随ゲート強化"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      横断依存検査が共有領域（トレーサビリティポリシー、sidecar）の現行登録状態を機械的に読み取り check 検出結果とともに提示する（REQ-061-029〜031、main に既存）。design 宣言の追随は RU-0359 の Definition PR #4547 で適用済み。この対応づけは監督判断（案 A）で確定した。
    evidence:
      path: docs/requirements/REQ-061.md
      section: "REQ-061-030"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0360
    source_item: "LRN-14: merge 後条件のみ Case の close 手順"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-007 で merge 後確認不合格時の扱いを定める。
    evidence:
      path: docs/designs/commands/case-close/references/close-procedures.md
      section: "#### squash merge 後確認（6 項目）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0360
    source_item: "LRN-14: case-ready の file 単位 RA coverage 突合"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      対象要件行と受け入れ義務の実行単位への対応付けは REQ-061-042 が所有する。file 単位の新規検査の追加は本 RU の主題（再入・再開・HITL 判断境界）の外であり、新規機械検査を独断で設けない（監督判断: 案 A。rejected を確定）。
    evidence:
      path: docs/requirements/REQ-061.md
      section: "REQ-061-042"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0360
    source_item: "LRN-14: cli.ts --rule 未知 ID の rulesRun=0 サイレント成功"
    disposition: rejected
    reason_code: split_separate_ru
    reason: |
      未解消を確認した（engine/runner.ts の selectRules は一致しない rule ID を空選択として返し、cli.ts は rulesRun 0 で終了する）。integrity engine の入力検証であり lifecycle 主題の外のため、検査が何も実行されずに成功する状態を残さないよう RU-0378 として切り出す（監督判断: 案 A の変更点）。
    evidence:
      path: .opencode/skills/repo-agentdev-integrity/engine/runner.ts
      section: "selectRules"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0360
    source_item: "LRN-14: pre-existing 証明の 2 点基準（変更ハンク外確認とエラー行 byte 一致）"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      現行の baseline 再現確認（main との対照による悪化 0 件）で足りる。追加の証明基準は証明を弱めうるため採用しない（監督判断: 案 A。rejected を確定）。
    evidence:
      path: docs/designs/commands/case-close/references/close-procedures.md
      section: "#### traceability の門の対象 REQ 行 0 件案件の正規経路と前提の検証順序（REQ-030-032）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0360
    source_item: "LRN-14: adversarial-review の機械反映 skip 基準"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      caller integration 共通実行手続の発動条件判定に skip 条件の一般形と非発動時の記録義務が既存。
    evidence:
      path: src/common/skills/agentdev-adversarial-review/references/caller-integration-procedure.md
      section: "### 発動条件判定"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0360
    source_item: "LRN-14: テストパス原本統一（src/common 側パス）"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      RU-0355（PR #4514、merge commit c8cbeb7e）で main に適用済み（PR の MERGED 状態と merge commit を照合済み）。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0360
    source_item: "LRN-14: 一回限り到達目標 REQ と policy.yaml optional 登録の競合防止"
    disposition: not_applicable
    reason_code: not_one_shot_goal
    reason: |
      REQ-061-012 は Epic 構成推論の根拠の記録を求める恒続的な義務行であり一回限り到達目標ではない。Epic #4546 の完了条件は「維持し緩和も強化もしない」であり、変更の対象外。intake にも登録済み。
    evidence:
      path: docs/requirements/REQ-061.md
      section: "REQ-061-012"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-024
    source_ru: RU-0360
    source_item: "LRN-14: references 統合後の旧語彙棚卸し"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      一回限りの作業であり、恒常的な要件の対象外。旧語彙の残存検査は既存の機械検査が担う（監督判断: 案 A。rejected を確定）。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-025
    source_ru: RU-0360
    source_item: "LRN-14: case-open 機械工程 README 整合"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      PR #4555（main の commit 240efa3bb）で適用済み。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-026
    source_ru: RU-0360
    source_item: "LRN-14: missing-verification 事前確認"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      PR #4554（main の commit 2b629e40b）で適用済み。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-027
    source_ru: RU-0360
    source_item: "LRN-14: targeted docs guard 直後 5 秒 timeout"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      RU-0355（PR #4517、merge commit 0e92a994）で main に適用済み（PR の MERGED 状態と merge commit を照合済み）。RU-0360 は従側として参照のみ。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action: "ACT-DESIGN-001"
    target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "2014979fb7e88490d4baa1ccf67517479a69dc67f697cf0a6730920d610c7e1f"
    check_scope:
      heading: "## 対象外"
      start_line: 115
      end_line: 132
    execution_conditions:
      operation: "replace"
      old_text_sha256: "0be835b55348894b547ef41e3b9336a3846a26862f5f0e9adb5146c2b5af6ae8"
      new_text_sha256: "fb12595aedf704b4029e7364a6b72a31a75b1bd8ec261f069f21b4572526e92e"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-27T18:42:28Z"
  - action: "ACT-DESIGN-002"
    target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "2014979fb7e88490d4baa1ccf67517479a69dc67f697cf0a6730920d610c7e1f"
    check_scope:
      heading: "### 環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）"
      start_line: 97
      end_line: 99
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "5433d5f609d44bf17d4731025edef26f1faf93864b056e5fd71b9602fae809c9"
      expected_old_count: null
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 13
      added: 13
      removed: 0
    executed_at: "2026-12-27T18:47:15.031Z"
  - action: "ACT-DESIGN-003"
    target_file: "docs/designs/workflows/capture-boundaries.md"
    target_content_sha256: "8d0c3ced4de445d9a5ff0fee03e5429e848c4c5c41508413db56ba862c537741"
    check_scope:
      heading: "### Epic Issue 単一書き手制約"
      start_line: 116
      end_line: 122
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9cbb614c083a6f797620ffa92bcafcd0dd4d342736c7ee7cb845a31cf45f741c"
      new_text_sha256: "e811e67d7ff5361035449bf9199552d697d96416e51fffb16ea6d70bbd36d5b2"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-27T18:40:20Z"
  - action: "ACT-DESIGN-004"
    target_file: "docs/designs/workflows/lifecycle-state-machine.md"
    target_content_sha256: "2ac413e5f7e3941dfa2ac1dc910df833c912ed9be3d27c3a93a6643596120d50"
    check_scope:
      heading: "## 公開 command と内部状態遷移の対応"
      start_line: 53
      end_line: 64
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7124de02c174e3400b59aee26cf2b2c1b37e6af8e4ee34bb08027970518fd782"
      new_text_sha256: "71295b7f69fc78bbe895ad7804e36975da6ab07db8e2decc4fb9611c6bf38f86"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 4
      added: 4
      removed: 4
    executed_at: "2026-12-27T18:40:20Z"
  - action: "ACT-DESIGN-005"
    target_file: "docs/designs/commands/case-revise.md"
    target_content_sha256: "8fd50bce1087112f577e612dd1e7d09866b3f08a6f6cb5f6f57417c41800c500"
    check_scope:
      heading: "## 内部構成"
      start_line: 25
      end_line: 30
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "9dd408a2ef03d27a3e432e77162f336a6454c774093bed6fdfb5119f179d64be"
      expected_old_count: null
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 4
      added: 4
      removed: 0
    executed_at: "2026-12-27T18:40:20Z"
  - action: "ACT-DESIGN-006"
    target_file: "docs/designs/commands/req-define/references/artifact-actions.md"
    target_content_sha256: "a554bec66a11ec30df7dc05f1c5d724755978fe4d2c3257a139704cb14e975ac"
    check_scope:
      heading: "## artifact_actions 生成"
      start_line: 12
      end_line: 70
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d48cbba1a34bc21fd1a9da0b905c00ebaa9567f0135dabbd7c270d72686242b4"
      new_text_sha256: "731009a9f66e96a09aa739f61742994886121ead865936ede34c7807e602d7cc"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-27T18:47:15.135Z"
  - action: "ACT-DESIGN-007"
    target_file: "docs/designs/commands/case-close/references/close-procedures.md"
    target_content_sha256: "d9d8a7536eb7beeb9bf68ef1814c9810b7cd20dd94f6353e30c2474df970dba9"
    check_scope:
      heading: "### Epic Wave クローズ（REQ-032-015〜022）"
      start_line: 12
      end_line: 35
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6b2845275cc0a7a350d1eb30428f5986b7681a03486e8562c3898de5c25e7027"
      new_text_sha256: "2ff439c0ed1fe3a6bca8f2d3655475766eb1b0e7a86e061ecf0865c0a258a8a5"
      expected_old_count: 1
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 3
        all_ok: true
      post:
        count: 3
        all_ok: true
    diff_compact:
      changed_lines_count: 1
      added: 1
      removed: 1
    executed_at: "2026-12-27T18:39:09.729Z"
  - action: "ACT-DESIGN-008"
    target_file: "docs/designs/commands/case-close/references/close-procedures.md"
    target_content_sha256: "be7c506c1026f691030f5c9bf44c67518b72cbf96e882217fa85af410619ae2a"
    check_scope:
      heading: "#### squash merge 後確認（6 項目）"
      start_line: 23
      end_line: 35
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "0bbbc96acc26f05f6570b26e60948a22098e7e1dab22af0be355a76a0732b8cd"
      expected_old_count: null
    checker:
      name: "assemble-draft-section"
      version: "0.3.0"
      settings:
        heading_match: "exact-after-normalization"
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: "target section only"
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 13
      added: 13
      removed: 0
    executed_at: "2026-12-28T02:12:08.343Z"

case_open_hints:
  epic_needed: true
  decomposition:
    - "再試行の条件と Epic Issue 本文の書き手: case-auto Design の「対象外」と再試行条件節、capture-boundaries Design、agentdev-epic-tracker の SKILL.md と references/epic-reflect-coordination.md、agentdev-workflow-case-auto の SKILL.md（ACT-DESIGN-001〜003、RA-001・RA-002、OU-001）"
    - "case-ready 再入時の Root Case 正規状態: lifecycle-state-machine Design、agentdev-workflow-case-ready の SKILL.md（ACT-DESIGN-004、RA-004、OU-002）"
    - "case-revise の policy.yaml 追随: case-revise Design、req-define Design references の artifact-actions.md（ACT-DESIGN-005・006、OU-003）"
    - "case-close の現在 Wave と merge 後確認不合格: close-procedures.md、agentdev-workflow-case-close の references/close-acceptance-evidence.md と SKILL.md（ACT-DESIGN-007・008、RA-003、OU-004）"
  wave_hints:
    - "上記 4 群は変更対象ファイルが重ならないため同一 Wave で実行できる。Design 変更（OU-001〜004）は Definition PR として先行する。"
```

# summary

RU-0360（case lifecycle 再入・委譲制御・HITL 規律の確立）の要件定義ドラフト。現行 main 03b694f1a の実装と既存 REQ・Decision に照らして、再試行の条件、verify-only closure の失敗の再開、case-ready 再入時の Root Case 正規状態、case-revise の policy.yaml 追随、squash merge 後確認不合格時の扱いを Design と Skill reference の反映としてまとめる。REQ 行の変更と新規 Decision は行わない。LRN-12（委譲制御）は別関心として RU-0377 へ分離し、LRN-14 のうち本 RU の主題に合致する項目のみ引き受ける（(v) の cli.ts --rule 未知 ID 件は RU-0378 へ切り出し）。agent-dev-flow 本体の self-hosting なため `agentdev_handoff: true` は通常の req/case workflow 入力として扱う。
