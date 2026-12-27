---
draft_type: req_draft
topic_slug: case-workflow-contract-and-mechanical-fixes
status: saved
created_at: 2026-12-27T19:48:49+09:00
source_rus: [RU-0359]
agentdev_handoff: true
---

# draft-data

```yaml
work_type: bugfix
scale: large

summary: >
  case-open / case-ready / case-run / case-close の機械工程 script と手順文書・Design の契約不整合を、現行 main（491d9d00d）の実装・既存 REQ・Decision に照らして解消する。
  既存 REQ の規定だけで成立する項目は REQ 操作を行わず、Design と実現面（script・SKILL.md・references・README）の反映として定義する。
  確定済み項目は、close_mechanical_steps.ts の gate 結果への stderr 保持、squash merge 後確認 6 項目の体系化、branchGone 前提の明記、QG-4 手順への bun +1 計上・typecheck 正規形・語形クラスの接続、
  廃止済み IR-072 を trigger とする measurement-convergence step の削除、check_integrity gate の全量実行（--root 指定）への統一と gate spec 組立例・clean 確認の追加、gate availability 検査と worktree の順序・絶対パス前提の明記、
  報告 JSON の退避規律の明記、case-ready STEP-4 の Design への文言整合、case-run の契約試験列挙への fixture 参照の追加と traceability check 結果の PR 本文記録、受入検査の意味レビュー観点の明記である。
  監督判断により、行構造事前確認は連結検出に限定し適用後の verbatim 突合を行全体一致で補強すること（REQ-030-030 の補足）、再試行の子 Issue の実行構成表 reset の実行主体（case-auto）と順序（repairReady 確認後・再 dispatch 前）を RU-0359 で確定し再試行の条件は RU-0360 で確定すること、
  構成案が case_open_hints と乖離する場合に乖離と理由を Epic 構成推論の根拠へ記録すること（REQ-061-012 の補足）を確定した。重要変更はドラフト保存前に利用者へ通知した。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      close_mechanical_steps.ts は integrityGates の各 gate の実行結果に終了コード、stdout、stderr を保持する。現行は exitCode と stdout のみを integrityResults へ保存し stderr を破棄するため、bun test の件数サマリや失敗明細が stderr 側に由来する場合に報告 JSON から再構築できない。検証証跡は stdout と stderr を分離して保持する既存規定（REQ-007-011、REQ-007-015）と機械受理基準の記録完備（REQ-032-039）に整合させる。QG-4 の受理条件は変えない。
  - id: AG-002
    content: |
      case-close の手順は squash merge 後の確認を単一の確認手順として持つ。確認項目は (1) 親 Epic の実行構成表の状態、(2) マージ後の main HEAD の tree、(3) 差分集合（マージ対象 PR の差分と main の差分の一致）、(4) auto-close の非発動、(5) 作業ブランチの削除状態、(6) host 作業ツリーの同期の 6 項目とする。SKILL.md と close-procedures.md に分散している既存の確認記載はこの手順へ集約し、Epic Wave クローズと単一 Issue クローズの両経路から到達できるようにする。確認項目の追加により完了条件を増やさず、既存の終了判定項目を一括確認できるようにする。
  - id: AG-003
    content: |
      case-close の手順文書は、機械工程の終了判定における branchGone の前提を明記する。main worktree close の場合は branchGone を前提とせず（null）、それ以外の場合は作業ブランチの残存を要判断の警告として報告する。実装は close_mechanical_steps.ts に既存し試験も固定済みであるため、手順文書（Design reference と SKILL.md）への記載を追加する。
  - id: AG-004
    content: |
      QG-4 の実施手順に次を明記する。(a) bun 1.3.6 で afterAll hook のタイムアウトがテスト件数へ +1 計上される事象の判別。件数突合で +1 の差が出た場合は hook タイムアウト由来か判別し、+1 を合格根拠にしない。(b) typecheck の正規形（対象 package 配下を cwd とする実行形態の明示）と対象 package の機械導出（変更ファイルから package.json を持つ最寄りディレクトリを導出）。(c) ID 除去残存の確認では、番号の残骸と述語の語形のクラスも検索対象に含める。QG-4 の受理条件（fail 0 件、fail 全件の由来分類の完備）は変えない。手順の正規所有は agentdev-quality-gates（REQ-032-048）であり、追記は正規所有先の reference と case-close の reference に行う。
  - id: AG-005
    content: |
      prepare_definition_pr.ts から、廃止済みの req-updated-freshness を trigger とする measurement-convergence step（runMeasurementDateConvergence、extractFreshnessTargets、check_integrity step 内の呼出し、step 名 measurement-convergence）と対応する試験を削除する。trigger である req-updated-freshness は DEC-065 決定 2 で廃止され、検証エンジンは当該 NG を報告しないため当該 step は発火しない。あわせて case-open の手順文書の「計測日収束」の記載を、script 内 step への依存を除き手動の補正経路として再記述する。merge 直前の frontmatter updated の再実測（case-ready の品質検査）と再実測対象範囲の特定手順は維持し、ずれが判明した場合の明示パス指定の補正 commit を救済経路として残す。Design reference の「既存の計測日二段収束・派生物処理と…維持する」は自動 step の除去を反映して再記述する。派生物処理と commit 境界・版変更後の必要検査は維持する。
  - id: AG-006
    content: |
      case-open の手順文書と Design は、commit 済み HEAD に対して実行する check_integrity gate の指定を全量実行（--root 指定）とし、staging と未 commit 変更を対象とする --changed を指定しない。検証エンジン cli.ts の --changed は変更ファイル集合に照合する規則だけを選ぶ。commit 後の worktree が clean であれば変更 0 件から全規則が実行されるが、これは「変更 0 件なら全規則」という偶発的な既定値への依存であり、git commit --only の対象外の編集が残ると commit 済みファイルを照合する規則が落ちた差分実行へ変わる。手順文書自身が定める「commit 済み HEAD に対して実行する」を明示するため全量実行へ統一する。あわせて、全量実行はディスク状態を読むため、check_integrity の実行前に commit 後の worktree の追跡ファイルが clean であることを確認し、clean でなければ残存変更を stagePaths に含めるか取り除いてから再実行することを手順と Design に明記する（script には検査を追加しない）。--changed は他の用途（REQ-010-087 の差分実行）が所有するため cli.ts からは削除しない。scripts README に通常実行の gate spec 組立例（checkIntegrityGate と traceabilityGate の command・args・cwd、絶対パス、--req の要件行 ID カンマ指定、--changed を含まないこと）を記載する。組立例は既存のパス引数の絶対パス標準（REQ-117-012）と worktree の junction 非伝播の制約に合わせ、実行体は main root 実体の絶対パス、--root には worktree root の絶対パスを指定する形で示す。検査は全量実行へ強化され、緩和しない。
  - id: AG-007
    content: |
      case-open の scripts README は、通常実行の step 順序（gate availability 検査 → worktree 作成・再利用 → 編集適用 → 明示パス指定 stage・commit → check_integrity → traceability check）と、gate availability 検査が worktree 作成より先行するため gate 実行体のパスは worktree に依存しない絶対パスで指定することを明記する。worktree の前置作成は前提としない。根拠は gate 実行体の解決が gate spec の cwd 基準で行われる実装、副作用の前に入力検証を行する既存規定（REQ-117-010）、パス引数の絶対パス標準（REQ-117-012）である。
  - id: AG-008
    content: |
      case-open の scripts README は、報告 JSON を stdout へ出力する旨に加え、呼出側が報告 JSON を実行時作業領域（検査入力 JSON 置き場所指針と同じ .agentdev/tmp/ 配下の当該 Case のディレクトリ）へリダイレクトして退避すること、退避先のパスは検証証跡に含めないこと（REQ-007-015）、steps と warnings の要点は Root Case 本文明細または PR 本文へ記録することを明記する。
  - id: AG-009
    content: |
      case-ready SKILL.md STEP-4 の「Root Case 本文へ確定する要素」から work_type / scale / Issue structure を除外する。実行構造（Standard / Epic、Issue 構成）の確定は STEP-5 が担い、Design（docs/designs/commands/case-ready.md の「実行契約の確定」）の「work_type、scale、ユーザー明示 review 発動契約、Issue 構成の分類を Issue 本文の正規契約として確定しない」に整合させる。同一 STEP-4 の「受け入れ義務の対応付け」に #4538 で追加された文（後払いされる対応作成を伴う行の受け入れ義務入力集合への追加）は変更しない。
  - id: AG-010
    content: |
      case-run の試験影響範囲判定（test-scope-selection.md 手順 2）は、当該実装を import または値として固定している契約試験に加え、当該実装が参照する fixture を参照している試験も検索対象とし、同一の変更単位で更新する。既存規定（REQ-017-022 の変更対象を参照・消費する試験）の具体化であり、新しい品質ゲートは追加しない。
  - id: AG-011
    content: |
      case-run の実行担当は PR 作成前の traceability check の結果（9 検出項目別の件数と不合格時の対応）を PR 本文の検証差分へ記録する。PR 作成前の check 自体は既存規定（REQ-021-016）と SKILL.md の実行担当の責務として既に必須であり、記録先の明記を追加する。恒久証跡を PR 本文へ記録する既存規律（REQ-007-015）に従う。
  - id: AG-012
    content: |
      case-ready の受入検査の意味レビュー（definition-acceptance.md の欠落・縮小・反転の照合）は、(a) 投影が元の義務の原文語彙（識別子、対象、禁止事項の語）を保持していること、(b) 完了条件が draft や RU を参照しなくても子 Issue 単独で検証義務を確定できること（件数内訳を含む）を確認観点として明記する。忠実性は意味評価として扱い、機械検査の検出条件は追加しない。根拠は既存規定（REQ-017-025 の検証義務の保持投影）と definition-acceptance.md の忠実性規定である。
  - id: AG-013
    content: |
      prepare_definition_pr.ts の行構造事前確認（validateEditLineStructure）は連結検出のみを担い、行数下限規則（newText の行数が oldText を下回る編集の無条件拒否）を削除する。
      行数下限は oldText を接頭辞として保持しない置換形状の編集でだけ発火し、正規の置換編集（行数が減る書き換え）と連結欠陥を区別できない。事前確認の適用範囲は newText が oldText を接頭辞として保持する行追加系の編集に限定し、REQ-030-030 に補足する。
      削除で失われる置換形状の連結欠陥（複数行が 1 行に連結される置換）の検出は、適用後の verbatim 包含突合（REQ-030-027）で補う。受入検査は複数行の content は各行を行全体一致で照合し、単一行の content は逐語的包含で照合する。照合方法は case-open の手順文書と Design に明記し、REQ-030-027 と script の受入検査は変更しない。
      試験は、連結検出と受領挙動に依存する既存試験を維持し、行数下限にのみ依存する試験を行数が減る置換編集を受領する試験へ置き換える。
  - id: AG-014
    content: |
      再試行する子 Issue の実行構成表の行を failed または blocked から pending へ戻す処理（resetChildToPending、CLI は reflect.ts reset）の実行主体は case-auto とし、実行時点は再投入判断（repairReady の確認）の後、再 dispatch の前とする。
      書き込みは取りまとめ反映と同じ per-Epic の排他制御と局所直列化の下で、最新取得から reset、更新、読み戻し VERIFY の順で行う。継続条件の成立と旧実行の終了確認の判断基準（再試行の条件）は RU-0359 の対象外であり、RU-0360 で確定する。
      根拠は、closing 書込みと取りまとめ反映は終端子状態の行を上書きしないため再試行する子の行は closing 書込みの前に pending でなければならないこと（REQ-035-004、REQ-035-001）、行が failed のまま残ると現在 Wave の導出がその Wave を完遂扱いにすること、再投入判断を case-auto が既に担っていることである。
      agentdev-epic-tracker の SKILL.md と references（epic-reflect-coordination.md）、case-auto の SKILL.md と Design、agentdev-epic-tracker の Design の「case-auto は書き込まない」「読み取りのみ」の文言には、再試行の pending 戻しを例外として明記する。script と REQ-035 は変更しない。
  - id: AG-015
    content: |
      case-ready は、依存グラフから自律生成した最終 Issue 構成が draft の case_open_hints（epic_needed・wave_hints）と乖離する場合、乖離の内容と理由を Epic 構成推論の根拠へ記録する（REQ-061-012 の補足）。
      case_open_hints は Epic 構成推論の参考情報（REQ-008-044）であり、最終 Issue 構成を拘束せず、機械検査の対象としない。case-ready の SKILL.md STEP-5 と Design に記載する。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: REQ-030
    target_area: "REQ-030-030"
    source_items: ["AG-013"]
    content: |
      | REQ-030-030 | case-open は DefinitionEdit の入力 JSON の組立後機械事前確認で、newText が oldText を接頭辞として保持する行追加系の編集については、追加内容が oldText の末尾行に連結されず行頭から始まることを、oldText 末尾の行末改行の有無に依存しない方法で機械検証する事前確認を経て投入すること。事前確認に不合格の編集を含む入力は適用せず fail-closed で報告すること。oldText を接頭辞として保持しない置換形状の編集は行数の増減を不合格とせず、適用後の受入検査（REQ-030-027 の verbatim 包含突合）で検証すること。当該確認は適用後の受入検査を代替しないこと |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: REQ-061
    target_area: "REQ-061-012"
    source_items: ["AG-015"]
    content: |
      | REQ-061-012 | case-ready は Epic 構成推論の根拠を Epic の実行構成へ記録すること。最終 Issue 構成が要件ドラフトの case_open_hints（epic_needed・wave_hints）と乖離する場合は、乖離の内容と理由を根拠に含めること。case_open_hints は参考情報であり、最終 Issue 構成を拘束しないこと |
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-open/references/script-invocation
    target: docs/designs/commands/case-open/references/script-invocation.md
    target_area: "### 機械工程の script 呼び出し契約（RU-0162）"
    source_items: ["AG-006"]
    content: |
      節内の「検証エンジン cli.ts（--changed）」3 箇所を「検証エンジン cli.ts（全量実行。--root 指定）」へ置換する。commit 済み HEAD に対して実行する check_integrity は全量実行とし、staging と未 commit 変更を対象とする --changed を指定しない。
      「は script 内で実行し、省略しない」を「は script 内で実行して省略せず、check_integrity の全量実行はディスク状態を読むため、実行前に commit 後の worktree の追跡ファイルが clean であることを確認し、clean でなければ残存変更を stagePaths に含めるか取り除いてから再実行する」へ置換する。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-open/references/script-invocation
    target: docs/designs/commands/case-open/references/script-invocation.md
    target_area: "### 検査入力と実行証拠の接続"
    source_items: ["AG-005"]
    content: |
      「既存の計測日二段収束・派生物処理とcommit境界・版変更後の必要検査はそのまま維持する。」を「既存の計測日収束（merge 直前の再実測による手動の補正 commit）・派生物処理とcommit境界・版変更後の必要検査はそのまま維持する。」へ置換する。自動 step は trigger の req-updated-freshness が DEC-065 で廃止されたため削除し、手動の補正経路は維持する。
  - id: ACT-DESIGN-003
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/close-procedures
    target: docs/designs/commands/case-close/references/close-procedures.md
    target_area: "### Epic Wave クローズ（REQ-032-015〜022）"
    placement: tail
    source_items: ["AG-002"]
    content: |
      #### squash merge 後確認（6 項目）

      squash merge の後に次の 6 項目を単一の確認手順として確認し、結果を検証記録へ残す。確認項目は既存の終了判定項目を一括確認するためのものであり、完了条件を追加しない。

      1. 親 Epic の実行構成表の状態が対象子 Issue の確定結果と一致すること
      2. マージ後の main HEAD の tree が対象 PR の squash 結果と一致すること（merge commit hash の記録と突合）
      3. 差分集合がマージ対象 PR の差分と main の差分で一致すること（対象外ファイルの混入がないこと）
      4. auto-close が発動していないこと（PR タイトルと commit message の auto-close キーワードと Issue 番号の非近接）
      5. 作業ブランチが削除されていること（削除状態の判定の前提は機械工程の script 呼び出し契約に従う）
      6. host 作業ツリーが main の最新へ同期していること（pull --ff-only 後の重複チェックを含む）

      単一 Issue クローズ（従来フロー）でも squash merge を実行した場合は同じ手順を適用する。
  - id: ACT-DESIGN-004
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/close-procedures
    target: docs/designs/commands/case-close/references/close-procedures.md
    target_area: "### 単一 Issue クローズ（従来フロー、後方互換）"
    placement: tail
    source_items: ["AG-002"]
    content: |
      squash merge を実行した場合は「Epic Wave クローズ」節の squash merge 後確認（6 項目）を同じ手順で適用する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/script-invocation
    target: docs/designs/commands/case-close/references/script-invocation.md
    target_area: "## 機械工程の script 呼び出し契約（RU-0162）"
    source_items: ["AG-001"]
    content: |
      「報告 JSON の保持構造への依存（stdout のみ保持等）を証跡の成立根拠にしない」を「報告 JSON は各 gate の終了コード・stdout・stderr を保持し、script 内で実行した gate の証跡の再構築源となる。stdout だけを証跡の成立根拠にし、stderr 側の件数サマリーや失敗明細を欠いた状態で受理しない」へ置換する（REQ-007-011、REQ-007-015）。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/script-invocation
    target: docs/designs/commands/case-close/references/script-invocation.md
    target_area: "## 機械工程の script 呼び出し契約（RU-0162）"
    source_items: ["AG-003"]
    content: |
      「残存時の要判断警告を維持する。明示指定された removeBranch の削除失敗はいずれの構成でも回収失敗として扱う」を「残存時の要判断警告を維持する。終了判定が参照する branchGone は main working tree 構成では null（前提としない）とし、通常 worktree 構成ではブランチ残存検知の結果を保持する。呼出側は残存時の要判断警告を確認し、ブランチ削除が意図した状態かを判断してから終了操作へ進む。明示指定された removeBranch の削除失敗はいずれの構成でも回収失敗として扱う」へ置換する。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-open/references/script-invocation
    target: docs/designs/commands/case-open/references/script-invocation.md
    target_area: "### 機械工程の script 呼び出し契約（RU-0162）"
    source_items: ["AG-013"]
    content: |
      「- DefinitionEdit の入力 JSON 組立後、各編集の newText の行構造」で始まる事前確認の bullet を、次の bullet へ置換する。
      - DefinitionEdit の入力 JSON 組立後、newText が oldText を接頭辞として保持する行追加系の編集については、追加内容が oldText の末尾行に連結されず行頭から始まることを、oldText 末尾の行末改行の有無に依存しない方法で機械検証する事前確認を script 入力検証として経る。事前確認に不合格の編集を含む入力は fail-closed で拒否する。oldText を接頭辞として保持しない置換形状の編集は行数の増減によって不合格とせず、適用後の verbatim 包含突合（REQ-030-027）で検証する。当該確認は適用後の受入検査を代替しない（REQ-030-030）
      あわせて「各行が逐語的に存在することを機械的検索で確認する」を「各行が逐語的に存在することを、複数行の content は行全体一致、単一行の content は逐語的包含で機械的検索して確認する」へ置換する。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target: docs/designs/commands/case-ready.md
    target_area: "## 内部構成"
    source_items: ["AG-015"]
    content: |
      「実行構造確定」の bullet の「確定する。Wave は意味的依存 DAG のみから構成され」を「確定する。最終 Issue 構成が draft の case_open_hints（epic_needed・wave_hints）と乖離する場合は、乖離の内容と理由を Epic の構成推論の根拠へ記録する（REQ-061-012）。case_open_hints は参考情報（REQ-008-044）であり、最終 Issue 構成を拘束しない。Wave は意味的依存 DAG のみから構成され」へ置換する。
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## 現在の動作"
    source_items: ["AG-014"]
    content: |
      「Wave 反復制御（Epic Issue 指定時）」の「（読み取りのみ。Epic Issue 本文の書き込みは case-close 相当の統合処理の責務）」を「（読み取りのみ。Epic Issue 本文の書き込みは case-close 相当の統合処理の責務。再試行の pending 戻しは例外とし、repairReady 確認後・再 dispatch 前に agentdev-epic-tracker の取りまとめ反映として書き込む）」へ置換する。
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-epic-tracker
    target: docs/designs/skills/agentdev-epic-tracker.md
    target_area: "## 適用対象"
    source_items: ["AG-014"]
    content: |
      「- case-auto（取りまとめ反映の書き込み、Wave 反復制御時の実行構成表読取）」を「- case-auto（取りまとめ反映の書き込み、再試行の pending 戻し（repairReady 確認後・再 dispatch 前）、Wave 反復制御時の実行構成表読取）」へ置換する。

conflict_resolutions:
  - id: CR-001
    conflict: "case-open の Design reference（3 箇所）と skill reference（2 箇所）が commit 済み HEAD に対する check_integrity gate を「検証エンジン cli.ts（--changed）」と指定する一方、cli.ts の --changed は変更ファイル集合に照合する規則だけを選び、commit 後の全量実行は「変更 0 件なら全規則」という偶発的な既定値に依存し、worktree に残存変更があると commit 済みファイルを照合する規則が落ちる。"
    resolution: "手順文書自身が定める「commit 済み HEAD に対して実行する」を正とし、全量実行（--root 指定）へ統一する。cli.ts の --changed 契約（差分実行）と script の step 順序（commit → gate）は変えない。全量実行の前に commit 後の worktree の追跡ファイルが clean であることを確認する条件を手順と Design に加える（監督判断。script には検査を追加しない）。検査は強化方向であり緩和しない。本変更はドラフト保存前に利用者へ重要変更として通知した。"
  - id: CR-002
    conflict: "case-open の Design reference が「既存の計測日二段収束・派生物処理とcommit境界・版変更後の必要検査はそのまま維持する」と定める一方、DEC-065 決定 2 が IR-072（req-updated-freshness）を廃止し、measurement-convergence step の trigger は発火しない。"
    resolution: "accepted Decision である DEC-065 を正とし、発火しない自動 step を削除する（AGENTS.md 最上位制約 1）。merge 直前の frontmatter updated の再実測（case-ready の品質検査）は存続するため、手順の計測日収束の記載は手動の補正経路として再記述し、派生物処理と commit 境界・版変更後の必要検査は維持する。"
  - id: CR-003
    conflict: "case-ready Design が「work_type、scale、ユーザー明示 review 発動契約、Issue 構成の分類を Issue 本文の正規契約として確定しない」と定める一方、case-ready SKILL.md STEP-4 が「Root Case 本文へ確定する要素」へ work_type / scale / Issue structure を列挙する。"
    resolution: "RU-0359 の要件化の方向（Design が正）に従い、SKILL.md STEP-4 を Design に整合させる。実行構造の確定は STEP-5 の規定どおりとする。"
  - id: CR-004
    conflict: "QG-4 の検査規則の正規所有は agentdev-quality-gates（REQ-032-048）である一方、RU-0359 の反映先候補は case-close の SKILL.md と close_mechanical_steps.ts とされている。"
    resolution: "QG-4 の受理条件は変えず、手順の実施注意・正規形の追記は正規所有先の reference（qg-4-final-acceptance.md）と case-close の reference へ行う。受理条件の変更を伴う項目は対象外とする。"
  - id: CR-005
    conflict: "REQ-030-030 が全編集の行構造の機械事前確認を求め、validateEditLineStructure が行数下限を実装する一方、行数下限は oldText を接頭辞として保持しない置換形状の編集でだけ発火し、正規の置換編集（行数が減る書き換え）を適用経路なく拒否して 3 件の Case で再現した。適用後の verbatim 包含突合（REQ-030-027）は逐語的包含であるため、置換形状の連結欠陥（複数行が 1 行に連結される置換）を検出しない。"
    resolution: "監督判断（案 A）により行数下限規則を削除し、連結検出のみを残す。REQ-030-030 は適用範囲を行追加系の編集に限定する補足を加える。削除で失われる検出は、受入検査で複数行の content を行全体一致で照合することで補う（REQ-030-027 と script の受入検査は変更しない）。本変更はドラフト保存前に利用者へ重要変更として通知した。"
  - id: CR-006
    conflict: "intake の指摘は case_open_hints と構成案の整合検査の不在を問題視する一方、REQ-008-044 は case_open_hints を参考情報と定め、最終 Issue 構成は REQ-061-008 の 3 軸で自律生成される。"
    resolution: "監督判断（案 A）により機械検査は設けず、乖離の内容と理由を Epic 構成推論の根拠へ記録する（REQ-061-012 の補足）。case_open_hints は参考情報のままとする。本変更はドラフト保存前に利用者へ重要変更として通知した。"
  - id: CR-007
    conflict: "REQ-035-004 は failed を pending へ戻して再試行できると定める一方、reset の実行主体は「実行側 workflow」と特定されず、再開は取りまとめ反映の契機ではなく、closing 書込みと取りまとめ反映は終端子状態の行を上書きしないため、再試行で完了した子の行が failed のまま残り、現在 Wave の導出がその Wave を完遂扱いとする。"
    resolution: "監督判断（案 2-lite）により、実行主体を case-auto、時点を repairReady 確認後・再 dispatch 前として RU-0359 で確定する。再試行の条件（継続条件の成立と旧実行の終了確認の判断基準）は RU-0360 で確定する。script と REQ-035 は変更しない。本変更はドラフト保存前に利用者へ重要変更として通知した。"
  - id: CR-008
    conflict: "学習（LRN-11）が機械的投影の忠実性照合（原文語彙保持）を求める一方、受入検査 script の検出条件の追加は新規の機械検査となる。"
    resolution: "機械検査は追加せず、意味レビューの確認観点として AG-012 (a) に明記する（REQ-017-025 の検証義務の保持投影）。"

operation_units:
  - ou_id: OU-001
    source_ru: RU-0359
    target_req: REQ-030
    target_design: docs/designs/commands/case-open/references/script-invocation.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0359
    target_design: docs/designs/commands/case-close/references/close-procedures.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0359
    target_design: docs/designs/commands/case-close/references/script-invocation.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0359
    target_req: REQ-061
    target_design: docs/designs/commands/case-ready.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
  - ou_id: OU-005
    source_ru: RU-0359
    target_design: docs/designs/skills/agentdev-epic-tracker.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 5
    issue_policy: single
  - ou_id: OU-006
    source_ru: RU-0359
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 6
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      close_mechanical_steps.ts の単体試験を、stderr に失敗明細を出力する gate を含む入力で実行し、報告 JSON を確認する。agentdev-workflow-case-close の scripts package で bun run typecheck と bun test を実行する。
    pass_criteria: |
      報告 JSON の full-integrity-suite step に各 gate の終了コード・stdout・stderr が含まれること。stderr に失敗明細を含む gate で stderr が欠落していないこと。typecheck と bun test が fail 0 件であること。
      反例条件: stdout のみが保存され stderr が報告 JSON から再構築できない。
  - id: TS-002
    target_item: AG-002
    verification: |
      case-close の SKILL.md と references、close-procedures.md を読み、squash merge 後確認の 6 項目が単一の手順として存在することを確認する。
    pass_criteria: |
      6 項目が一覧で存在すること。Epic Wave クローズと単一 Issue クローズの両経路から同じ手順へ到達できること。
      反例条件: 項目が分散し一括確認の手順がない。
  - id: TS-003
    target_item: AG-003
    verification: |
      case-close の Design reference と SKILL.md を読み、branchGone の前提の記載を確認する。
    pass_criteria: |
      main worktree close の場合は branchGone を前提としないこと、それ以外の場合は branch 残存時に要判断の警告として報告される旨が記載されていること。
      反例条件: 手順文書に branchGone の前提の記載がない。
  - id: TS-004
    target_item: AG-004
    verification: |
      agentdev-quality-gates の qg-4-final-acceptance.md と case-close の references を読み、(a) bun の +1 計上の判別、(b) typecheck 正規形と対象 package 導出、(c) 語形クラスの 3 記載を確認する。
    pass_criteria: |
      3 記載が存在すること。QG-4 の受理条件（fail 0 件、fail 全件の由来分類の完備）を緩和する記述がないこと。
      反例条件: いずれかの記載がない。+1 を合格根拠にできる読みが残る。
  - id: TS-005
    target_item: AG-005
    verification: |
      src/common/skills 配下を measurement-convergence、runMeasurementDateConvergence、extractFreshnessTargets、計測日二段収束で検索する（履歴記録領域は対象外）。手順文書の計測日収束の記載が script 内 step を参照していないことを読取で確認する。docs/designs/commands/case-open 配下を同様に検索する。agentdev-workflow-case-open の scripts package で bun run typecheck と bun test を実行する。
    pass_criteria: |
      それぞれ 0 件であること。手順文書の計測日収束の記載が手動の補正経路のみを述べ、merge 直前の再実測と再実測対象範囲の特定手順が維持されていること。typecheck と bun test が fail 0 件であること。
      反例条件: step・関数の残存。手順が削除済みの script step を参照する。再実測の手順が除去されている。削除に伴う試験の失敗。
  - id: TS-006
    target_item: AG-006
    verification: |
      case-open の Design reference、skill reference、scripts README を読み、--changed 指定の除去と gate spec 組立例を確認する。README の組立例どおりの入力で prepare_definition_pr.ts の --validate-input を実行する。
    pass_criteria: |
      commit 済み HEAD の gate 指定に「cli.ts（--changed）」が 0 件であること。組立例に checkIntegrityGate（--root 指定の全量実行）と traceabilityGate（--req のカンマ指定）があること。--validate-input が終了コード 0 であること。
      反例条件: 組立例が --changed を含む。組立例が存在しない。
  - id: TS-007
    target_item: AG-007
    verification: |
      case-open の scripts README を読み、step 順序と絶対パス前提の記載を確認する。
    pass_criteria: |
      gate availability 検査が worktree 作成より先行すること、gate 実行体のパスは worktree に依存しない絶対パスで指定すること、worktree の前置作成を前提としない旨が記載されていること。
      反例条件: worktree の前置作成を求める記述が残る。順序の記載がない。
  - id: TS-008
    target_item: AG-008
    verification: |
      case-open の scripts README を読み、報告 JSON の退避先と証跡記載規律の記載を確認する。
    pass_criteria: |
      報告 JSON を呼出側が実行時作業領域へ退避すること、退避先のパスを検証証跡に含めないこと、steps と warnings の要点を Root Case 本文明細または PR 本文へ記録することが記載されていること。
      反例条件: 退避先の記載がない。
  - id: TS-009
    target_item: AG-009
    verification: |
      case-ready SKILL.md STEP-4 を読み、Design（docs/designs/commands/case-ready.md の実行契約の確定）と突合する。
    pass_criteria: |
      「Root Case 本文へ確定する要素」に work_type / scale / Issue structure が含まれないこと。STEP-5 が実行構造を確定する記載が維持されていること。#4538 で追加された後払い対応の受け入れ義務入力に関する文が変更されていないこと。
      反例条件: STEP-4 に work_type / scale / Issue structure が残る。
  - id: TS-010
    target_item: AG-010
    verification: |
      case-run の test-scope-selection.md を読み、契約試験の検索対象を確認する。
    pass_criteria: |
      import と値に加え、fixture 参照が検索対象として記載されていること。
      反例条件: fixture 参照の記載がない。
  - id: TS-011
    target_item: AG-011
    verification: |
      case-run SKILL.md の実行担当サブエージェントの責務（PR 作成前の traceability check）を読み、結果の記録先を確認する。
    pass_criteria: |
      check の結果を PR 本文の検証差分へ記録する旨が記載されていること。
      反例条件: 記録先の記載がない。
  - id: TS-012
    target_item: AG-012
    verification: |
      case-ready の definition-acceptance.md を読み、意味レビューの確認観点を確認する。
    pass_criteria: |
      (a) 原文語彙の保持と (b) 子 Issue 単独での検証義務の確定（件数内訳を含む）が確認観点として記載されていること。機械検査の検出条件が追加されていないこと。
      反例条件: 観点の記載がない。
  - id: TS-013
    target_item: AG-013
    verification: |
      prepare_definition_pr.test.ts の「入力検証（newText の行構造の事前確認）」を、行数が減る置換形状の編集を受領し、追加内容が oldText の末尾行に連結される行追加系の編集を拒否する構成へ更新して実行する。agentdev-workflow-case-open の scripts package で bun run typecheck と bun test を実行する。
      case-open の Design reference と definition-pr-and-idempotency.md を読み、事前確認の適用範囲と受入検査の照合方法（複数行の content は行全体一致、単一行の content は逐語的包含）の記載を確認する。REQ-030.md の REQ-030-030 行が ACT-REQ-001 の content と一致することを確認する。
    pass_criteria: |
      行数が減る置換形状の編集が受領されること。追加内容が oldText の末尾行に連結される行追加系の編集が拒否されること。同数行の置換と行の追加が引き続き受領されること。typecheck と bun test が fail 0 件であること。Design と手順に適用範囲と照合方法の記載があること。REQ-030-030 行が ACT-REQ-001 の content と一致すること。
      反例条件: 行数下限の拒否が残る。連結検出の試験が除去されている。照合方法の記載がない。
  - id: TS-014
    target_item: AG-014
    verification: |
      agentdev-epic-tracker の SKILL.md と references/epic-reflect-coordination.md、case-auto の SKILL.md、docs/designs/commands/case-auto.md、docs/designs/skills/agentdev-epic-tracker.md を読み、実行主体（case-auto）、時点（repairReady 確認後・再 dispatch 前）、排他制御と読み戻し VERIFY の順、例外の明記を確認する。
      agentdev-epic-tracker の scripts package と case-auto の scripts package で bun test を実行し、resetChildToPending と投入制御の再投入判断の既存試験が fail 0 件であることを確認する（script の変更はない）。
    pass_criteria: |
      5 ファイルに実行主体と時点の記載があること。「case-auto は書き込まない」「読み取りのみ」の文言に再試行の pending 戻しの例外が明記されていること。再開を反映契機としない規定から再試行の pending 戻しが区別されていること。bun test が fail 0 件であること。
      反例条件: 例外のない禁止文言が残る。実行主体が「実行側 workflow」のまま特定されていない。時点の記載がない。
  - id: TS-015
    target_item: AG-015
    verification: |
      case-ready の SKILL.md STEP-5、docs/designs/commands/case-ready.md の内部構成、REQ-061.md の REQ-061-012 行を読み、乖離の内容と理由を記録する旨の記載を確認する。REQ-061-012 行が ACT-REQ-002 の content と一致することを確認する。
    pass_criteria: |
      3 箇所に記載があること。case_open_hints を機械検査の対象とする記述や、hints に最終 Issue 構成を拘束する記述がないこと。REQ-061-012 行が ACT-REQ-002 の content と一致すること。
      反例条件: 記載がない。hints を必須入力として構成を拘束する記述が増える。

realization_actions:
  - id: RA-001
    concern: "close_mechanical_steps.ts の integrityGates 結果への stderr 保持"
    responsibility: "case-close 機械工程 script の契約（full-integrity-suite step の integrityResults に終了コード・stdout・stderr を保持）。対応する試験の追加。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts（integrityResults への保存箇所）"
      - "src/common/skills/agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts"
    intent: "検証証跡から stderr 側の失敗明細・件数が欠落しないようにする（REQ-007-011、REQ-007-015）。"
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-002
    concern: "case-close 手順への branchGone 前提の明記"
    responsibility: "case-close の SKILL.md と references への記載追加。Design は ACT-DESIGN-006。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-close/SKILL.md"
      - "src/common/skills/agentdev-workflow-case-close/references/"
    intent: "branchGone の前提（main worktree close 時は null、それ以外は branch 残存時に要判断警告）を実装から手順文書へ表面化する。"
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]
  - id: RA-003
    concern: "squash merge 後確認 6 項目の体系化"
    responsibility: "case-close の SKILL.md と references の整理（分散記載の集約）。Design は ACT-DESIGN-003・ACT-DESIGN-004。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-close/SKILL.md"
      - "src/common/skills/agentdev-workflow-case-close/references/close-acceptance-evidence.md"
      - "src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md"
    intent: "merge 後の確認を単一の手順で一括確認できるようにする。"
    verification_refs: ["TS-002"]
    source_items: ["AG-002"]
  - id: RA-004
    concern: "QG-4 手順への bun +1 計上・typecheck 正規形・語形クラスの接続"
    responsibility: "agentdev-quality-gates の qg-4-final-acceptance.md と case-close の references への記載。QG-4 の受理条件は変えない。"
    ownership_hints:
      - "src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md"
      - "src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md（E6-2 の廃止キーワード検索）"
      - "docs/knowledge/bun-test-output-accounting-pitfalls.md（+1 計上の知識）"
      - "src/common/skills/agentdev-workflow-case-run/references/self-healing-and-errors.md（語形クラスの既存規定）"
    intent: "QG-4 実施時の判別漏れと実行形態の不統一を防ぐ。"
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-005
    concern: "measurement-convergence step の削除"
    responsibility: "prepare_definition_pr.ts と試験からの削除。case-open の skill reference（definition-pr-and-idempotency.md）の計測日収束の記載を手動の補正経路として再記述（再実測対象範囲の特定手順は維持）。Design は ACT-DESIGN-002。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts"
      - "src/common/skills/agentdev-workflow-case-open/scripts/tests/prepare_definition_pr.test.ts"
      - "src/common/skills/agentdev-workflow-case-open/scripts/tests/prepare_definition_pr_git.test.ts"
      - "src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md"
    intent: "発火しない step と手順を削除し、廃止済み規則への依存を残さない（DEC-065）。"
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-006
    concern: "check_integrity gate の --changed 指定の解消と gate spec 組立例の追加"
    responsibility: "case-open の skill reference（definition-pr-and-idempotency.md）と scripts README の記載。Design は ACT-DESIGN-001。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md"
      - "src/common/skills/agentdev-workflow-case-open/scripts/README.md"
    intent: "commit 済み HEAD に対する gate が 0 件一致で成功扱いとなる事態を防ぎ、正しい gate spec を例示する。"
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-007
    concern: "gate availability 検査と worktree の順序・絶対パス前提の明記"
    responsibility: "case-open の scripts README の記載。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/scripts/README.md"
    intent: "worktree の前置作成を暗黙前提にせず、絶対パスにより availability 検査が成立する手順を明示する（REQ-117-012）。"
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-008
    concern: "報告 JSON の退避先と証跡記載規律の明記"
    responsibility: "case-open の scripts README の記載。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/scripts/README.md"
    intent: "stdout の報告 JSON の退避先を明示し、退避先パスを検証証跡に含めない規律（REQ-007-015）に接続する。"
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]
  - id: RA-009
    concern: "case-ready SKILL.md STEP-4 の Design への文言整合"
    responsibility: "case-ready SKILL.md STEP-4 の「Root Case 本文へ確定する要素」から work_type / scale / Issue structure を除外。Design は変更しない（Design が正）。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-ready/SKILL.md"
    intent: "STEP-4 の列挙を Design の「実行契約の確定」に整合させる。#4538 の追加文は触れない。"
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]
  - id: RA-010
    concern: "契約試験列挙への fixture 参照の追加"
    responsibility: "case-run の test-scope-selection.md 手順 2 への記載。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-run/references/test-scope-selection.md"
    intent: "fixture 参照の試験の漏れを防ぐ（REQ-017-022 の具体化）。"
    verification_refs: ["TS-010"]
    source_items: ["AG-010"]
  - id: RA-011
    concern: "traceability check 結果の PR 本文検証差分への記録"
    responsibility: "case-run SKILL.md の実行担当の責務（PR 作成前の check）への記載追加。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-run/SKILL.md"
      - "src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md"
    intent: "PR 作成前の check の結果を恒久証跡へ残す（REQ-007-015）。"
    verification_refs: ["TS-011"]
    source_items: ["AG-011"]
  - id: RA-012
    concern: "受入検査の意味レビュー観点の明記"
    responsibility: "case-ready の definition-acceptance.md の意味レビュー項目への記載。機械検査は追加しない。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-ready/references/definition-acceptance.md"
    intent: "投影の忠実性（原文語彙保持）と完了条件の自己完結性を確認観点として明示する（REQ-017-025）。"
    verification_refs: ["TS-012"]
    source_items: ["AG-012"]
  - id: RA-013
    concern: "validateEditLineStructure の行数下限規則の削除と受入検査の行全体一致"
    responsibility: "prepare_definition_pr.ts の validateEditLineStructure から行数下限規則を削除し、docstring を連結検出のみへ更新。行数下限にのみ依存する試験を行数が減る置換編集の受領へ置き換え、連結検出の試験は維持。definition-pr-and-idempotency.md の受入検査に複数行の content は行全体一致で照合する旨を記載。REQ は ACT-REQ-001、Design は ACT-DESIGN-007。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts（validateEditLineStructure）"
      - "src/common/skills/agentdev-workflow-case-open/scripts/tests/prepare_definition_pr.test.ts（入力検証（newText の行構造の事前確認））"
      - "src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md（artifact_actions 適用後の verbatim 包含突合）"
    intent: "正規の置換編集を拒否しない適用経路を 1 本に保ち、連結検出（事前）と行全体一致の受入検査（事後）で行区切りを検証する（REQ-030-027、REQ-030-030）。"
    verification_refs: ["TS-013"]
    source_items: ["AG-013"]
  - id: RA-014
    concern: "case_open_hints と構成案の乖離理由の記録"
    responsibility: "case-ready SKILL.md STEP-5 の「Epic 確定時」の記載へ、最終 Issue 構成が case_open_hints と乖離する場合に乖離の内容と理由を構成推論の根拠へ記録する旨を追加。Design は ACT-DESIGN-008、REQ は ACT-REQ-002。"
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-ready/SKILL.md（STEP-5: 実行構造確定）"
      - "docs/designs/commands/case-ready.md（内部構成）"
    intent: "構成決定の意図を Epic の実行構成へ残し、hints を検査対象にせず参考情報として扱う（REQ-008-044、REQ-061-012）。"
    verification_refs: ["TS-015"]
    source_items: ["AG-015"]
  - id: RA-015
    concern: "再試行の pending 戻しの実行主体と時点の明記"
    responsibility: "agentdev-epic-tracker の SKILL.md（per-Epic 単一書き手の例外、再試行の pending 戻しの実行主体）と references/epic-reflect-coordination.md（書き込み経路の全体像、反映契機、再試行の pending 戻しの順序）の記載。case-auto の SKILL.md（Wave 反復制御の例外と再 dispatch 前の reset 手順）の記載。Design は ACT-DESIGN-009・ACT-DESIGN-010。script は変更しない。"
    ownership_hints:
      - "src/common/skills/agentdev-epic-tracker/SKILL.md（常に守る不変条件、再試行の pending 戻し）"
      - "src/common/skills/agentdev-epic-tracker/references/epic-reflect-coordination.md（書き込み経路の全体像、直列化手順、再試行の pending 戻し）"
      - "src/common/skills/agentdev-workflow-case-auto/SKILL.md（Wave 反復制御）"
      - "src/common/skills/agentdev-epic-tracker/scripts/src/reflect.ts（reset）"
    intent: "再試行する子の行が closing 書込みの前に pending へ戻り、現在 Wave の導出と E3 の対象特定が正しく機能するようにする（REQ-035-004、REQ-035-001）。"
    verification_refs: ["TS-014"]
    source_items: ["AG-014"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0359
    source_item: "INT-04 item 1（close_mechanical_steps.ts が integrity gate の stdout のみ保存し bun test の失敗明細・件数が証跡から欠落）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-001 で script の integrityResults へ stderr を保持する。既存 REQ（REQ-007-011、REQ-007-015）の規定だけで成立するため REQ 操作は行わない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts
      section: "integrityResults[gate.name] = { exitCode: result.exitCode, stdout: result.stdout }"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0359
    source_item: "INT-04 item 2（validateEditLineStructure の行数減少編集の拒否と gate availability 検査の worktree 先行）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      gate availability 検査の worktree 先行は AG-007 で手順を明記する（実装は REQ-117-010・REQ-117-012 に整合）。validateEditLineStructure の行数下限規則は監督判断（案 A）により削除して連結検出のみを残し、適用後の verbatim 突合を行全体一致で補強する（AG-013、CR-005）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts
      section: "validateEditLineStructure（行数下限・連結検出）と runPrepareDefinitionPr の gate-availability step"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0359
    source_item: "INT-04 item 3（case-ready Design と SKILL.md STEP-4 の列挙の文言不整合、case_open_hints の依存宣言と構成案の整合検査不在）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      STEP-4 の文言不整合は AG-009 で解消する。case_open_hints との乖離は監督判断（案 A）により乖離と理由を Epic 構成推論の根拠へ記録する（AG-015、CR-006）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-ready/SKILL.md
      section: "STEP-4: execution contract 確定"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0359
    source_item: "INT-04 item 4（case-run の契約試験列挙が import 参照・値 pin・fixture 参照を捕捉せず 4 file が漏れ）"
    disposition: covered
    reason_code: partially_already_satisfied
    reason: |
      import 参照と値 pin は 253407c95 で test-scope-selection.md 手順 2 に既存。fixture 参照を AG-010 で追加する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/test-scope-selection.md
      section: "Procedure 手順 2"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0359
    source_item: "INT-04 item 5（最終段が --req 指定トレーサビリティ check を確認せず QG-4 で missing-implementation 3 件停止）"
    disposition: covered
    reason_code: partially_already_satisfied
    reason: |
      PR 作成前の check は SKILL.md の実行担当の責務と delegation-and-result.md の --req 実行前提として既存（REQ-021-016）。結果の PR 本文検証差分への記録を AG-011 で追加する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/SKILL.md
      section: "実行担当サブエージェントの責務 2（PR 作成前の traceability check）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0359
    source_item: "LRN-10: 機械工程の gate stderr・件数保持"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-001 で解消する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts
      section: "integrityResults"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0359
    source_item: "LRN-10: GitHub 書込み順序"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      case-close SKILL.md の STEP-4/5 に書込み順序（issue_update タイトル → pr_merge → 本文反映 → コメント → isCloseOperationPermitted → 冪等再実行 → issue_close）が規定済み。変更しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/SKILL.md
      section: "STEP-4 / STEP-5"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0359
    source_item: "LRN-10: branchGone 前提"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-003 で手順文書へ明記する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts
      section: "branchGone"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0359
    source_item: "LRN-10: host root 未追跡混入回避"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      case-close SKILL.md の remove 前退避ファイル掃除と agentdev-git-worktree の worktree-operations.md に手順が既存。変更しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/SKILL.md
      section: "remove 前退避ファイル掃除"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0359
    source_item: "LRN-10: 退避ラッパー引数順"
    disposition: not_applicable
    reason_code: target_not_found
    reason: |
      配布物（src/common/skills 配下の SKILL.md・references）に退避 wrapper とその引数を定める手順は存在しない（wrapper、ラッパー、退避スクリプト、evacuat の検索 0 件）。学習時の一時資材と推定し、規定対象なし。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0359
    source_item: "LRN-10: .agentdev/tmp/ パスの Capture 記載禁止"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      case-close SKILL.md に回収一覧のパスを Issue/PR の本文とコメントへ転記しない規律が既存（close-acceptance-evidence.md、epic-wave-close.md にも同一）。変更しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/SKILL.md
      section: "回収一覧の転記禁止"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0359
    source_item: "LRN-10: squash merge 後確認 6 項目の未体系化"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-002 で単一の手順へ体系化する。
    evidence:
      path: docs/designs/commands/case-close/references/close-procedures.md
      section: "Epic Wave クローズ / 単一 Issue クローズ"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0359
    source_item: "LRN-10: bun 1.3.6 の timeout hook +1 計上"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-004 (a) で QG-4 手順へ接続する。知識は docs/knowledge/bun-test-output-accounting-pitfalls.md に既存。
    evidence:
      path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
      section: "件数突合"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0359
    source_item: "LRN-10: typecheck 正規形明示と対象 package 機械導出"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-004 (b) で QG-4 手順へ明記する。
    evidence:
      path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
      section: "tsc（typecheck）の cwd 規律"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0359
    source_item: "LRN-10: ID 除去残存の語形クラス"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-004 (c) で case-close の ID 除去残存確認へ接続する。語形クラスの規定は case-run の self-healing-and-errors.md に既存。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md
      section: "E6-2 廃止キーワード全文検索"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0359
    source_item: "LRN-10: 契約試験列挙の import・値 pin 追加"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      253407c95 で test-scope-selection.md 手順 2 に「import または値として固定している契約試験を検索し、同一の変更単位で更新する」が既存。fixture 参照は AG-010 で追加。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/test-scope-selection.md
      section: "Procedure 手順 2"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0359
    source_item: "LRN-11: 報告 JSON の stdout 出力のまま退避先の明記なし"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-008 で README に退避先と証跡記載規律を明記する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/README.md
      section: "I/O 契約"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0359
    source_item: "LRN-11: measurement-convergence step が廃止済み IR-072 を trigger として残存"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-005 で step・試験・手順記載を削除する（DEC-065 決定 2）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts
      section: "runMeasurementDateConvergence / measurement-convergence step"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0359
    source_item: "LRN-11: commit 済み HEAD への --changed 指定という矛盾契約"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-006 で全量実行へ統一する（CR-001）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md
      section: "機械工程の script 呼び出し（prepare_definition_pr）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0359
    source_item: "LRN-11: gate spec 組立例（--changed 単独使用等）不在"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-006 で README に組立例を追加する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/README.md
      section: "検証専用経路（prepare_definition_pr.ts）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0359
    source_item: "LRN-11: case-ready の acceptance-checks 入力組立時の gate 導出手順"
    disposition: covered
    reason_code: already_satisfied
    reason: |
      case-ready Design の受入検査入力と実行証拠の接続、definition-acceptance.md、REQ-061-049〜051 に規定が既存。変更しない。
    evidence:
      path: docs/designs/commands/case-ready.md
      section: "受入検査入力と実行証拠の接続"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0359
    source_item: "LRN-11: 完了条件の自己完結性（件数内訳を draft/RU に残すと子 Issue 単独で検証義務が確定不能）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-012 (b) で意味レビューの確認観点に明記する。機械検査は追加しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-ready/references/definition-acceptance.md
      section: "忠実性"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0359
    source_item: "LRN-11: 機械的投影の忠実性照合（原文語彙保持）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-012 (a) で意味レビューの確認観点として明記する。機械検査（受入検査 script の検出条件追加）は新規規則となるため採用しない（CR-008）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-ready/references/definition-acceptance.md
      section: "忠実性"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-024
    source_ru: RU-0359
    source_item: "INT-04 item 8（やり直しで完了した子 Issue の実行構成表 failed → completed の reflect.ts reset 実行主体・時点が case-auto と case-close のどちらの手順にも未明示）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      監督判断（案 2-lite）により、実行主体を case-auto、時点を repairReady 確認後・再 dispatch 前として AG-014 で確定する（CR-007）。再試行の条件は RU-0360 で確定する。
    evidence:
      path: src/common/skills/agentdev-epic-tracker/SKILL.md
      section: "再試行の pending 戻し"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-025
    source_ru: RU-0359
    source_item: "LRN-09: validateEditLineStructure が行数減少・行末連結形を無条件で拒否する構造的不整合（3 件の Case で再現）"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      監督判断（案 A）により行数下限規則を削除して連結検出のみを残し、適用後の verbatim 突合を行全体一致で補強する（AG-013、CR-005）。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts
      section: "validateEditLineStructure"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-026
    source_ru: RU-0359
    source_item: "LRN-11: case_open_hints 依存整合"
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      監督判断（案 A）により、最終 Issue 構成が case_open_hints と乖離する場合に乖離と理由を Epic 構成推論の根拠へ記録する（AG-015、CR-006）。機械検査は設けない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-ready/SKILL.md
      section: "STEP-5: 実行構造確定"
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action: "ACT-REQ-001"
    target_file: "docs/requirements/REQ-030.md"
    target_content_sha256: "fd84097bba31f8cd022d47441d0b03df2643e1f4abe4382e359a6e980c160e30"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 52
    execution_conditions:
      operation: "replace"
      old_text_sha256: "fff3200da6cc10754d9d4fc15078360ec574679fd02715966ab3191087725301"
      new_text_sha256: "27bb4d3d9e60662d2bef387e215352131256d8d03b1969d24067342d1bbf17ca"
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
    executed_at: "2026-12-27T11:40:59.300Z"
  - action: "ACT-REQ-002"
    target_file: "docs/requirements/REQ-061.md"
    target_content_sha256: "382097f86d9ec87d92002ea98f409cd2fca0d46f6b54e0e15794da4675bde71a"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4180c85f9824a7107da450567024ed93942be152d5ba1bd2d6788083e180813c"
      new_text_sha256: "6d63732880c710388688186616414b0455fbb33dc167a906c0f586b87edf9dea"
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
    executed_at: "2026-12-27T11:40:59.303Z"
  - action: "ACT-DESIGN-001"
    target_file: "docs/designs/commands/case-open/references/script-invocation.md"
    target_content_sha256: "07517970492819bbfb3c2e9a51d97ad8e6c2ffe2a2b2ea4b8a64bcb3c7aac0c1"
    check_scope:
      heading: "### 機械工程の script 呼び出し契約（RU-0162）"
      start_line: 12
      end_line: 52
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9903e6322a2d08c51b25731aefa668147da4176b96989259d8c6946cb5c348c0"
      new_text_sha256: "b04296a8e8eef62107e94884266573f26982610922deb66f1ae62039b68c09fa"
      expected_old_count: 3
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
      changed_lines_count: 29
      added: 29
      removed: 29
    executed_at: "2026-12-27T11:40:59.304Z"
  - action: "ACT-DESIGN-001"
    target_file: "docs/designs/commands/case-open/references/script-invocation.md"
    target_content_sha256: "07517970492819bbfb3c2e9a51d97ad8e6c2ffe2a2b2ea4b8a64bcb3c7aac0c1"
    check_scope:
      heading: "### 機械工程の script 呼び出し契約（RU-0162）"
      start_line: 12
      end_line: 52
    execution_conditions:
      operation: "replace"
      old_text_sha256: "2d3a357c801a0d8ce1adbc1ff0f4cf35056b0971dd1076eac20ad141e0bece22"
      new_text_sha256: "a421bbbe4b8b1210e98dbb1cc15753458a8b0892f42c02bacc6e33a8bdfcad68"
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
    executed_at: "2026-12-27T11:40:59.305Z"
  - action: "ACT-DESIGN-002"
    target_file: "docs/designs/commands/case-open/references/script-invocation.md"
    target_content_sha256: "07517970492819bbfb3c2e9a51d97ad8e6c2ffe2a2b2ea4b8a64bcb3c7aac0c1"
    check_scope:
      heading: "### 検査入力と実行証拠の接続"
      start_line: 53
      end_line: 58
    execution_conditions:
      operation: "replace"
      old_text_sha256: "8d54bb15c385dc7071a34fe40cde2ddd3ffde58a1989fb28cbf435b6c00bfab9"
      new_text_sha256: "3e2dbdaf514c62b08f5af679973b5d4f890466bfdd4b9f507b44abc32ae679ee"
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
    executed_at: "2026-12-27T11:40:59.306Z"
  - action: "ACT-DESIGN-003"
    target_file: "docs/designs/commands/case-close/references/close-procedures.md"
    target_content_sha256: "9c829f983d3008367f3c930d7168a7a16751815e12ff2a1a8e5cbe959c3c89df"
    check_scope:
      heading: "### Epic Wave クローズ（REQ-032-015〜022）"
      start_line: 12
      end_line: 22
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "63d809ef3a88c9a9c43d2ccb9fafa0ced4798e87bfd1b270f565e10a18b81aa7"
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
    executed_at: "2026-12-27T11:40:59.306Z"
  - action: "ACT-DESIGN-004"
    target_file: "docs/designs/commands/case-close/references/close-procedures.md"
    target_content_sha256: "9c829f983d3008367f3c930d7168a7a16751815e12ff2a1a8e5cbe959c3c89df"
    check_scope:
      heading: "### 単一 Issue クローズ（従来フロー、後方互換）"
      start_line: 53
      end_line: 73
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "c6576b7cda899f4bc0fe2ddf37f4aa9cfaf8e14bfac47046bfbf06f2590391aa"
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
      changed_lines_count: 2
      added: 2
      removed: 0
    executed_at: "2026-12-27T11:40:59.307Z"
  - action: "ACT-DESIGN-005"
    target_file: "docs/designs/commands/case-close/references/script-invocation.md"
    target_content_sha256: "91aa9ea6e31720b71f2befd0f6e1dc8a16ceedaa06c1d724e9181d3b5625e5cc"
    check_scope:
      heading: "## 機械工程の script 呼び出し契約（RU-0162）"
      start_line: 12
      end_line: 33
    execution_conditions:
      operation: "replace"
      old_text_sha256: "59fa4321a7763d05aa242362144945ff7961cdca09bb7398db11ea58ef48e462"
      new_text_sha256: "5e74fbcf669299e44a7bd7536aff9d250bda7f8cd9616561d7d5a48d08375c50"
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
    executed_at: "2026-12-27T11:40:59.307Z"
  - action: "ACT-DESIGN-006"
    target_file: "docs/designs/commands/case-close/references/script-invocation.md"
    target_content_sha256: "91aa9ea6e31720b71f2befd0f6e1dc8a16ceedaa06c1d724e9181d3b5625e5cc"
    check_scope:
      heading: "## 機械工程の script 呼び出し契約（RU-0162）"
      start_line: 12
      end_line: 33
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c29b2f864eb47567129caa958c85d4f1cbf851746b8af5bc94b04a260ce79a71"
      new_text_sha256: "355ae192ea7c59603c90914d9e30109c565ca0a3accbf15647455dc0cf286629"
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
    executed_at: "2026-12-27T11:40:59.308Z"
  - action: "ACT-DESIGN-007"
    target_file: "docs/designs/commands/case-open/references/script-invocation.md"
    target_content_sha256: "07517970492819bbfb3c2e9a51d97ad8e6c2ffe2a2b2ea4b8a64bcb3c7aac0c1"
    check_scope:
      heading: "### 機械工程の script 呼び出し契約（RU-0162）"
      start_line: 12
      end_line: 52
    execution_conditions:
      operation: "replace"
      old_text_sha256: "9a6cfa783d572abfc203b94e12bf0d47788f8df24f39327d290ab1195f1e3b18"
      new_text_sha256: "c32ad657d592ed060e40172b6e2d4a18d52e027f858efdbced0429da77035624"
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
    executed_at: "2026-12-27T11:40:59.309Z"
  - action: "ACT-DESIGN-007"
    target_file: "docs/designs/commands/case-open/references/script-invocation.md"
    target_content_sha256: "07517970492819bbfb3c2e9a51d97ad8e6c2ffe2a2b2ea4b8a64bcb3c7aac0c1"
    check_scope:
      heading: "### 機械工程の script 呼び出し契約（RU-0162）"
      start_line: 12
      end_line: 52
    execution_conditions:
      operation: "replace"
      old_text_sha256: "34e0c85661a8e978d5994a3d6604bbcac1eab02f7817cd54bc198983595ed4b7"
      new_text_sha256: "fc88e33375c37237ea77c2305c487d62ed36668f16da2d6cf1e4cae43534e3c6"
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
    executed_at: "2026-12-27T11:40:59.309Z"
  - action: "ACT-DESIGN-008"
    target_file: "docs/designs/commands/case-ready.md"
    target_content_sha256: "40f0ebce45a4739a761927f843bdb8ddf1f9c0d65fe764d05e86a214cad19ed0"
    check_scope:
      heading: "## 内部構成"
      start_line: 35
      end_line: 47
    execution_conditions:
      operation: "replace"
      old_text_sha256: "43a09a8141e3d5a62bfdc090a46ca7f3da54c9372d6ea82e68a20129620bbe43"
      new_text_sha256: "913edc7a2f41ee5287ef8358ecf3b88a2d7451872d2cb678692f4195f92474e3"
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
    executed_at: "2026-12-27T11:40:59.310Z"
  - action: "ACT-DESIGN-009"
    target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "c176426a000e1d723e87b9b14f0a2c6668e7a4a45c96d59341d24bd59c9b7df6"
    check_scope:
      heading: "## 現在の動作"
      start_line: 61
      end_line: 99
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a0784437beab27e146c29615676f42f7ab8c9b062ca5fad7cdf9b91cdb175a34"
      new_text_sha256: "58dafb4bd1cb51e8c104921b3cf4f5b130914eab754a37c228ac9772fb6e3fee"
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
    executed_at: "2026-12-27T11:40:59.310Z"
  - action: "ACT-DESIGN-010"
    target_file: "docs/designs/skills/agentdev-epic-tracker.md"
    target_content_sha256: "167c59d1d69d7369501c23621c333093dd29326724f5f13591e23df1f788486b"
    check_scope:
      heading: "## 適用対象"
      start_line: 16
      end_line: 21
    execution_conditions:
      operation: "replace"
      old_text_sha256: "e83e79c67ad0ed7c670c3232613101c4bfd958a79d7769b3d5ced17902c2762a"
      new_text_sha256: "92d3623278865d7f0e29307c6d77070da25233f4236678d756f161291b17785d"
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
    executed_at: "2026-12-27T11:40:59.312Z"

case_open_hints:
  epic_needed: true
  decomposition:
    - "case-open 機械工程: prepare_definition_pr.ts と試験、scripts README、definition-pr-and-idempotency.md、REQ-030-030、Design reference script-invocation.md（ACT-REQ-001、ACT-DESIGN-001・002・007、RA-005〜RA-008、RA-013）"
    - "case-close 機械工程と手順: close_mechanical_steps.ts と試験、SKILL.md と references、qg-4-final-acceptance.md、Design reference close-procedures.md と script-invocation.md（ACT-DESIGN-003〜006、RA-001〜RA-004）"
    - "case-ready: SKILL.md STEP-4・STEP-5 と definition-acceptance.md、REQ-061-012、case-ready Design（ACT-REQ-002、ACT-DESIGN-008、RA-009、RA-012、RA-014）"
    - "case-run: test-scope-selection.md と SKILL.md（RA-010、RA-011）"
    - "再試行の pending 戻し: agentdev-epic-tracker の SKILL.md と references/epic-reflect-coordination.md、case-auto の SKILL.md、case-auto Design と agentdev-epic-tracker Design（ACT-DESIGN-009・010、RA-015）"
  wave_hints:
    - "上記 5 群は変更対象ファイルが重ならないため同一 Wave で実行できる。Design 変更（OU-001〜006）は Definition PR として先行する。"
```

# summary

RU-0359（case 系 workflow 契約・機械工程の整合）の要件定義ドラフト。現行 main 491d9d00d の実装と既存 REQ・Decision に照らして、既存規定だけで成立する項目を Design と実現面の反映としてまとめ、監督判断を要する 3 件（行構造事前確認の適用範囲、再試行の pending 戻しの実行主体と順序、case_open_hints と構成案の整合）は監督判断により確定した。再試行の条件は RU-0360 で確定する。agent-dev-flow 本体の self-hosting なため `agentdev_handoff: true` は通常の req/case workflow 入力として扱う。
