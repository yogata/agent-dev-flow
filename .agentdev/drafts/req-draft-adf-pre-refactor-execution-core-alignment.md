---
draft_type: req_draft
topic_slug: adf-pre-refactor-execution-core-alignment
status: draft
created_at: "2026-12-18T12:20:27+09:00"
source_rus: [RU-0350]
agentdev_handoff: true
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
# workflow_route の派生値は保存せず、Definition 構成（artifact_actions の有無等）から各コマンドが導出する
work_type: feature

# scale: standard / large（全 work_type で設定可。未設定の場合は standard 準拠）
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: |
  実行コア 7 スキルと関連 REQ・Decision・Design の間の仕様不整合（F-01〜F-06）と工程間接続を解消する。REQ-031-028〜030 を更新し、REQ-034 に子 task 中断回復の 3 行（REQ-034-051〜053）を追加し、REQ-034-031 に完了経路 `verify` の報告を 1 文で追記する。verify-only closure の必須3検査を配布依存境界・runtime-unresolved-reference・traceability に統一し、completed-pr の受理に PR の実在確認を必須とし、verify-only closure の完了を完了経路 `verify` を付した completed-pr とする。委譲の起動失敗・異常終了を、case-auto の Script の再開点決定と同じ 5 区分（実行未試行、実変更残存、成果物実在、観測不能・帰属不明、後続不能確定）による状態分類へ置き換え、委譲起動不能の確定条件を Design の委譲起動不能時の扱いに置く。未コミット変更残存の回復では書き込み禁止の検証委譲が検証し、成立した場合にだけ親ループが代行完了し、作業意図と整合しないか帰属を確認できない変更は blocked として確定させず観測不能・帰属不明として扱う。投影の編集境界をジャンクション投影と copy 投影で書き分け、case-run の通常経路を SKILL.md 単体へ完結させ、Level 2 再委譲の投入可否を Script の決定的関数へ移す。実装は OU-001（結果契約と case-run）の後に OU-002（親ループの回復と実行制御）を続ける直列構成とする。新規 Decision は不要（仕様整合の是正であり、既存の受領済み Decision の変更もない。作業手段の選択は Decision にしない）。設計判断は利用者から書面で委任を受けた監督が代理で回答したものである。正規成果物への重要変更の事前通知と、レビューで追加した変更の差分の通知は、ドラフト保存より先に実行出力へ提示した。

# auto_gate: case-auto 自走可否の判定材料
auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

# agreed_items: 合意された個別項目。artifact_actions.source_items から ID 参照される
agreed_items:
  - id: AG-001
    content: |
      verify-only closure（PR も carrier commit も存在しない Issue 完了）の必須3検査は、配布依存境界検査、runtime-unresolved-reference 検査、traceability 検査とする。REQ-031-028 が挙げていた docs-check は本体リポジトリ専用の検証（REQ-010-001）であり、必須3検査からは外す。正規契約から導出した必要な検証は従来どおり実行し、その結果を SSoT コメントへ記録する。このリポジトリでは verify-only closure の SSoT コメントへ全量整合性チェック（docs-check）の結果を記録する旨を、AGENTS.md の機械強制の節に 1 文追加する。AGENTS.md の最上位制約と既存のゲートは変えない。
  - id: AG-002
    content: |
      completed-pr の受理条件は、4状態 result の検査と状態別必須欄の検査に加えて、commit hash と PR URL が必須であること、そして PR が durable state に実在することを読み取り専用の確認で確かめることとする。PR の実在を確認できない場合は completed-pr として受理せず、durable state による状態分類へ渡す。実行・検証の要約はこの確認の代替にしない。委譲の再実行に先立って必ず durable state を確認し、PR が実在する場合は実行を再開しない。
  - id: AG-003
    content: |
      verify-only closure の完了は、完了経路 `verify` を付した completed-pr として扱う。完了経路は lifecycle-state-machine.md が定める完了経路属性（pr / verify）を使い、委譲契約必須要約、case-run の result 契約、最終返却本文の八項目（項目名と順序は変えず Issue/PR 番号の項に併記）のそれぞれに書く。経路 `verify` の completed-pr の必須項目は SSoT コメントであり、PR URL と commit hash は要求しない。完了経路も PR URL もない応答は不足として受理しない。5 番目の結果状態は追加しない（REQ-031-023）。
  - id: AG-004
    content: |
      委譲の起動消失、起動失敗、異常終了、応答途絶を、委譲結果を実装完了・検証未完了として一括に扱う規定は廃止する。即 failed と確定せず、durable state（worktree の git 状態、PR の存在、Issue コメント）から再開点を決める。再開点は、実行未試行（untried）、実変更残存（partial）、成果物実在（completed-saved）、観測不能・帰属不明（result-unknown）、後続不能確定（failed）の5区分とし、判定順序と各区分の次の処理は case-auto の Script（real-state.ts の再開点決定）を正とする。実行中または観測不能の対象は同じ対象を再起動せず、成果物が実在する対象は再実行せずに回収し、確定記録（blocked、failed、delegation-unavailable）のある対象は修復と再開条件の確認まで再委譲も回復代行もしない。即 failed としないことと状態分類を Design と Skill の両方に書く。委譲起動不能の確定条件は Design の委譲起動不能時の扱いが所有し、新しい結果状態と新しいゲートは追加しない。
  - id: AG-005
    content: |
      未コミット変更が残存すると判定した場合、親が行うのは git status による軽量な状態確認と、変更ファイルの集合と子 task の作業意図（Issue の受け入れ条件、実装計画）との整合の判断である。複数ファイルにわたる差分読取と Issue の完了条件の各検証項目の検証は、実行担当から独立した書き込み禁止の検証委譲（gate_check 型。case-close と同じ分離）が実行する。テスト実行に伴う一時資材の作成と利用は、委譲時最小契約の副作用境界に具体名で列挙して許可する。整合の判断と検証の両方が成立した場合に限って親が commit、push、PR 作成を代行する。検証が不成立の場合は当該子 task を blocked とし、停止理由と再開情報を SSoT コメントに記録する。再開時は修復の確認後に実行を再委譲する。作業意図と整合しない、または帰属を確認できない場合は、blocked として確定させず観測不能・帰属不明（result-unknown）として扱い、再委譲も強制 commit もせず終了確認まで実行枠を保持する。親ループが続行を断念する場合は、Issue に blocked の確定記録を残さず、停止理由「未コミット変更の帰属不明」（REQ-034-022）を停止報告に付ける。並列 orchestration の Design の停止理由分類にある当該分類の実行結果状態も、blocked の確定記録を残さない旨へ更新する。Script の文言「新規委譲を起こさない」は「実行（実装）の再委譲を起こさない」へ狭め、再開点の区分と再委譲の抑止は変えない。
  - id: AG-006
    content: |
      commit 済み PR 未作成と判定した場合（commit の帰属が確認できる場合に限る。確認できない対象は AG-005 の帰属を確認できない場合と同じ扱いとする）、親ループが最新 main への追従、push、PR 作成を代行し、PR 本文に回復代行の旨を記録して completed-pr として case-close へ合流させる。PR が実在すると確認した場合、委譲応答の欠落や異常の有無にかかわらず実行を再委譲せず、最終 HEAD と対応する検証証跡を照合して成果物を回収する。PR の存在が確認できない場合は不存在の証拠として扱わず、観測可能になるまで実行枠を保持する。
  - id: AG-007
    content: |
      投影の編集境界を次の4点で書き分ける。(1) 利用プロジェクトでは、すべての投影を直接編集しない。(2) ジャンクション投影は自己ホスト開発でも編集せず、原本（src/ 配下）のみを編集する。(3) copy 投影（.opencode/skills/repo-agentdev-integrity）は、原本を変更する自己ホストの Case だけが、原本と同一内容を同じ変更内で写し取る（投影を独自には編集しない。作業用 worktree でも同じ変更内で写し取る）。(4) merge 後の main での同期は逸脱の修復用とする。source と projection を手動で両辺編集するという指示と、repo-* は worktree でも直接編集してかまわないという指示は、この境界へ置き換える。
  - id: AG-008
    content: |
      case-run の通常経路（実行担当への委譲と結果の受理）を SKILL.md 単体で完結させる。references/ は特定条件でのみ読む例外手順、テンプレート、スキーマに限定する。SKILL.md に置くのは、委譲識別子の発行、構造化文脈の直列化指示、MUST NOT DO セクションの必須化、durable なチャネルでの結果受領、run-gate.ts run の呼出し形態、兄弟変更集合の交差検査の発火条件、4状態 result と状態別必須欄、3点ゲート、verify-only closure の受理（完了経路 `verify` の completed-pr を SSoT コメントを必須項目として受理すること）である。verify-only closure は例外経路であり、その実行手順（検証証跡の SSoT コメントへの記録）は references/delegation-and-result.md に残す。手順は STEP-S4 と STEP-S5 の節に置き、公開知識の節には手順を置かない（DEC-081 決定1）。他の skill や reference から名前で参照されている節名、テストが固定する語句、全 reference の到達性は維持する。harness 固有の語（task の category 名、エージェントの起動ツール名、起動 API、結果の受領に使う harness のツール名（background_output など））は SKILL.md へ移さない。AgentDevFlow の Custom Tool 名（agentdev_gh など）は harness 固有の語に含めない。4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree）の SKILL.md と references/ 配下の Markdown の合計は、REQ-125-024 の上限（25 ファイル・180,000 B）内に収め、上限条項は改定しない。
  - id: AG-009
    content: |
      Level 2 の case-run 再委譲の投入可否は、case-auto の Script の決定的関数が判定する。関数は wave-gate.ts の純関数として置き、SKILL.md からは preparation.ts の起動入口（`plan` と同じ形式の部分コマンド）で呼び出す。関数は再委譲の上限回数の定数を保持し、再委譲の実施回数を受け取り、可否と理由を返す。実施回数は当該実行内のローカルな再試行カウンタで数え、durable な状態には含めず、再開をまたいで引き継がない（DEC-042 決定 2 の反復再開と整合する）。上限に達した場合は Level 3 へ進む。上限の値の所有者は並列 orchestration の Design であり、Design には値を残す。case-auto の SKILL.md 本文から再試行回数の数値（最大2回）を除き、Level 3 で解消しなければ停止する旨は SKILL.md の短い安全箇条として残す。
  - id: AG-010
    content: |
      実行コアの Design に残る誤った要件参照を、意味を変えずに修正する。委譲起動不能時の delegation-unavailable 報告を REQ-002-003、REQ-002-004 で引用している箇所は REQ-034-028 へ、pending へ戻す処理を REQ-002-004 や REQ-031-029 で引用している箇所は REQ-035-004 へ、子 task 中断回復を REQ-002 で引用している箇所（case-auto.md と task-recovery.md の見出しを含む）は REQ-034-029、REQ-034-051〜053 へ、コンフリクト解消の Level 1 を REQ-003-001、REQ-003-006 で引用している箇所（case-close の Design）は REQ-032-010 へ、case-auto へのエスカレーション（Level 2 と Level 3）を REQ-003-002 で引用している箇所は REQ-032-011 へ、Level 2 の再委譲と再委譲上限による停止条件を REQ-003-003、REQ-003-004、REQ-003-006 で引用している箇所（並列 orchestration の Design）は REQ-034-030 へ修正する。並列 orchestration の Design のコンフリクト解消モデルの見出しに残る REQ-003 の引用は REQ-032-010、REQ-032-011、REQ-034-030 へ修正し、文脈の総動員につけた REQ-003-005 の引用は参照先の要件（intake 候補・learning 候選の capture 返却）と無関係なため除く。squash merge 後のローカル先行 commit 検出につけた REQ-003-005 の引用も同じ要件を参照しており、意味を変えずに除く。test-fix ループを REQ-031-008/030 や REQ-031-009 で引用している箇所（case-run.md、references/traceability-usage.md、references/parallel-and-observability.md）は REQ-031-008 へ修正する。起動手段、実行制御パラメータ、context 管理、runtime workspace を harness の責務とする記述に付した REQ-002-002 の引用は REQ-011-018 へ修正する。case-close の Design のコンフリクト解消の記述につけた REQ-031-004、REQ-031-003、REQ-031-025 の引用は、参照先の要件がコンフリクト解消と無関係であるため除く。case-auto と case-close の Design の See Also にある REQ-003（コンフリクト解消モデルと実行時間観測）の記述は、REQ-032（コンフリクト解消モデルのエスカレーション）と REQ-034（再委譲の回数上限、タイミング情報の報告）へ置き換える。並列 orchestration の Design の並列判定の記述につけた REQ-031-003 の引用は REQ-032-010 へ修正し、L2 タイムスタンプ計測の記述につけた REQ-003-009 の引用は除く。case-run の Design の See Also にある REQ-011（case-auto 最大自走モード）の記述（case-run.md、case-run-execution-adapter.md）は REQ-034（case-auto 実行契約（自走オーケストレーション））へ、case-close の Design の See Also にある REQ-011（完了条件チェックボックス case-close 専任）の記述は REQ-032-001 へ修正する。修正対象はこの項目に挙げた参照に限る。完了条件の受け取りに PR番号 を使っている箇所は、commit hash と PR URL（経路 `verify` の場合は SSoT コメント）へ統一する。
  - id: AG-011
    content: |
      case-run から case-close への検証義務の引き渡しは、completed-pr では PR 本文、verify-only closure では SSoT コメントを正とし、一時会話や中間ファイルを経由しない（REQ-031-014、REQ-031-028、REQ-032-027）。再開時の二重実行と成果物の上書きは、委譲結果の受理前の PR 実在確認（AG-002）、再委譲前の durable state 確認、Script による再委譲の抑止で防ぐ。ここに新たな契約は追加しない。
  - id: AG-012
    content: |
      完了経路 `verify` の OU の結果状態の4次元報告では、(4) OU ライフサイクルの完了状態について PR 作成と PR マージを非適用として報告し、非適用を未完了に数えない。この規定を REQ-034-031 に 1 文で追記し、case-auto の Design（結果状態の4次元集約の集約規則と (4) の値）と Skill（references/completion-report.md）に同じ文を置く。非適用は報告の区分としてのみ使い、品質ゲートや検証の必須項目を減らさない。records-report.ts には完了経路や PR 作成・PR マージの区分を組むコードがないため、変更しない。

# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-031.md
    target_area: "## 要件"
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004"]
    content: |
      | REQ-031-028 | case-run は verify-only closure（PR も carrier commit も存在しない Issue 完了）において、配布依存境界・runtime-unresolved-reference・traceability の3検査と、正規契約から導出した検証義務に基づく必要な検証（通常 case と同等の水準。base 既知違反と新規違反の分離突合、新規違反 0 件確認、件数突合を含む）を実行し、再実行可能な形式（実行 cwd と実行形態を含む実行コマンド列）と結果を SSoT コメント（Issue コメント）として記録すること。実行する検証と実行しない検証の範囲およびその根拠を SSoT コメントへ記録すること（REQ-032-027 の SSoT コメント参照判定と整合）。変更が存在しないことのみを理由に必要な検証を省略しないこと。検証完了のために carrier commit を作成しないこと |
      | REQ-031-029 | case-run は委譲結果の受領時に最終ゲートとして4状態 result（completed-pr / blocked / failed / delegation-unavailable）を必須検査し、状態別の必須欄を検査すること（completed-pr は commit hash・PR URL を必須とし、PR が durable state に実在することを読み取り専用の確認で確かめること。PR の実在を確認できない場合は completed-pr として受理しない。blocked・failed・delegation-unavailable は停止理由と再開情報〔SSoT 記録先を含む〕を必須とする。開始前・途中の停止結果に PR URL・commit hash を要求しない）。不足する委譲応答を completed-pr として扱わず、再委譲に先立って durable state を確認し、PR が実在する場合は再実行せずに成果物を回収し、それ以外は状態分類（REQ-031-030）に従って再開すること。verify-only closure の完了は完了経路 `verify` を付した completed-pr として扱い、PR URL・commit hash の代わりに SSoT コメントを必須項目とすること。completed-pr と申告された応答が完了経路も PR URL も持たない場合は不足として受理しないこと。実装・検証の要約は当該検査の通過を代替しないこと |
      | REQ-031-030 | case-run は background 委譲の起動消失・起動失敗・異常終了・応答途絶を検知した場合、即 `failed` と確定せず、durable state（worktree の git 状態、PR の存在、Issue コメント）から再開点を決め、次の処理を一意に判定すること。再開点は、実行未試行、実変更残存、成果物実在、観測不能・帰属不明、後続不能確定の5区分とし、判定順序と各区分の次の処理は case-auto の Script の再開点決定を正とする。実行未試行は同期実行によらず background での再委譲（親 orchestration が所有する起動間隔契約に従う）を行い、実変更残存は親 orchestration の状態別回復（REQ-034-029、REQ-034-051、REQ-034-052）へ渡し、成果物実在は実行を再委譲せずに成果物の照合と回収（REQ-034-053）を行い、後続不能確定は修復と再開条件の確認まで再委譲せず、観測不能・帰属不明は再委譲も強制 commit も行わず終了確認まで実行枠を保持すること。当該実行で background 再委譲の起動が成立しなかった対象は、Design の再試行計上契約（委譲起動不能時の扱い）に基づき delegation-unavailable として再開可能な停止報告へ確定し、再開時に再び対象とすること |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-031.md
    target_area: "## 適用範囲"
    source_items: ["AG-001"]
    content: |
      ## 適用範囲

      - 対象: case-run（準備・委託・クリーンアップの再開可能フェーズ、worktree 実装と PR 作成、QG-3 の実装充足と乖離ゲート限定、単位 Issue と Wave スコープ、実行担当サブエージェント委譲、staleness check、docs 整合性検査、Findings 記録、capture 責務境界、Epic Wave 並列実行とべき等再実行、実行時間計測、REQ-017 execution contract の消費と blocked 遷移、verify-only closure（PR も carrier commit も存在しない Issue 完了。検証のみで完了する maintenance case を含む）における3検査と正規契約から導出した必要な検証の実行、SSoT コメント（Issue コメント）への実行証跡記録）
      - 対象外: execution contract の事前確定（REQ-017）、委譲時の判断と承認（REQ-003）、Epic/Wave 実行モデルの実行規則（Epic と Wave 実行モデル REQ）、同時起動上限の数値（Design）、実行担当サブエージェントの起動 API と並列度（harness 責務、REQ-011-018）、verify-only closure の判定条件の詳細と SSoT コメントの記録形式の詳細（Design）
  - id: ACT-REQ-003
    artifact: req
    operation: append
    target: docs/requirements/REQ-034.md
    target_area: "## 要件"
    source_items: ["AG-002", "AG-005", "AG-006"]
    content: |
      | REQ-034-051 | case-auto の親ループは、子 task の中断回復において worktree に未コミット変更が残留すると判定した場合、親が行うのは git status による軽量な状態確認と、変更ファイルの集合と子 task の作業意図（Issue の受け入れ条件、実装計画）との整合の判断に限り、複数ファイルにわたる差分読取と Issue の完了条件の各検証項目の検証は、実行担当から独立した書き込み禁止の検証委譲が行うこと。整合の判断と検証の両方が成立した場合に限り commit、push、PR 作成を代行すること。検証が不成立の場合は当該子 task を `blocked` とし、停止理由と再開情報を SSoT コメントに記録すること。作業意図と整合しない、または帰属を確認できない場合は、blocked として確定させず、再委譲も強制 commit も行わず終了確認まで実行枠を保持すること（親ループが続行を断念する場合は停止理由「未コミット変更の帰属不明」を停止報告に含める）。この回復で実行（実装）の再委譲を起こさないこと |
      | REQ-034-052 | case-auto の親ループは、子 task の中断回復において base からの commit があり PR が未作成と判定した場合（commit の帰属が確認できない対象を除く。当該対象は代行せず、再委譲も強制 commit も行わず終了確認まで実行枠を保持すること）、最新 main への追従（rebase）、push、PR 作成を代行し、PR 本文に回復代行の旨を記録して `completed-pr` として記録し case-close へ合流させること。子 task で実行（実装）の再委譲を起こさないこと |
      | REQ-034-053 | case-auto の親ループは、子 task の中断回復において対象 Case・base・head に対応する PR が実在すると確認した場合、委譲応答の欠落・異常の有無にかかわらず実行を再委譲せず、最終 HEAD とそれに対応する検証証跡を照合して成果物を回収すること。PR の実在が記録された後続不能の確定と矛盾する場合は照合の結果を確認するまで実行枠を保持すること。PR の存在が確認できない場合は不存在の証拠として扱わず、観測可能になるまで実行枠を保持すること |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-034.md
    target_area: "## 要件"
    source_items: ["AG-012"]
    content: |
      | REQ-034-031 | case-auto は、次の4状態を区別して集約・報告すること。(1) 各工程の実行結果（pass / warn / fail）(2) 各 artifact_action の適用結果（applied / skipped / failed / no-op）(3) 定義適用工程の完了状態（case-ready の Definition 保存・確定の成否）(4) OU ライフサイクルの完了状態（Issue 作成 / PR 作成 / PR マージ / Issue クローズ）。warn であっても全必須 action が applied または正当な no-op なら「警告付き工程完了」とできる。必須 action に skipped または failed が1件以上ある場合は「定義適用完了」と報告しないこと。warn を pass へ変換して集約しないこと。定義適用工程が成功していても OU ライフサイクルが完了していなければ OU 完了と報告しないこと。完了経路が `verify` の OU では PR 作成と PR マージを非適用として報告し、非適用を未完了に数えないこと。artifact_actions 適用の完了と OU 完了（Issue/PR/Case 完了）は別々に報告すること |
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: "実行担当サブエージェント委譲フェーズ"
    source_items: ["AG-002", "AG-003", "AG-004", "AG-005", "AG-010"]
    content: |
      ### 実行担当サブエージェント委譲フェーズ

      - 実行担当サブエージェント起動（adapter protocol: `agentdev-workflow-case-run`）（v2:ADR-0128, REQ-034-015/017）。委譲契約の詳細は前述「委譲契約」セクション参照。起動手段は AGENTS.md および references/<harness>.md 参照（REQ-011-018）
       - 委譲プロンプト: 実行 command を prompt 内で指定（command の具体名は AGENTS.md 参照）
       - 実行担当サブエージェント責務: 委譲 prompt 内で指定された command による目標分解、observable evidence 要求、品質ゲート（code review + QA review + gate review）、test strategy 項目の test-fix ループ（各項目ごとの検証、不合格時処置（fix-and-reverify / record-in-findings）、全項目処理までの反復、REQ-031-008）
       - 委譲起動失敗・異常終了・応答途絶時の扱い: 即 `failed` と確定せず、durable state（worktree の git 状態、PR の存在、Issue コメント）による状態分類に従う（REQ-031-030）。PR、worktree、Issue コメント、Issue 状態のいずれかを観測できない対象と稼働中または稼働状態不明の対象は観測不能・帰属不明として再起動せず、正規完了条件と最終 HEAD に対応する独立照合済みの子完了は維持する。Issue が closed の対象は成功とせず、成果・受入・記録・後片付けを個別に照合する。commit や未コミット変更の帰属が確認できない対象は観測不能・帰属不明として再委譲も回復代行もしない。成果物が実在し確定記録（blocked、failed、delegation-unavailable）もある対象は矛盾として観測不能・帰属不明とし、照合の結果を確認するまで実行枠を保持する。成果物が実在する対象は再実行せずに成果物の照合と回収を行い（REQ-034-053）、確定記録（blocked、failed、delegation-unavailable）のある対象は後続不能確定として修復と再開条件の確認まで再委譲も回復代行もしない。実変更残存は case-auto 親ループの状態別回復（REQ-034-029、REQ-034-051、REQ-034-052）へ渡し、実行未試行は background で再委譲する。当該実行で再委譲の起動が成立しなかった対象は、委譲起動不能時の扱いの再試行計上契約に基づき `delegation-unavailable` として再開可能な停止報告へ確定する（REQ-031-030、REQ-034-028）
       - 委譲起動手段が制限された harness での起動不能時経路（REQ-031-033）: 実行担当の接合を起動できない場合、直ちに delegation-unavailable と判断せず、能力検出→接合形態の決定（委譲実行者によるプロセス内直接実装と、result 4状態・3点ゲート・PR 本文 SSoT の契約 self-apply）→記録の経路に従う。本経路は起動前の事前判定であり、上記の起動後の事後処理規定と排他的でなく接続する。接合形態決定の実行詳細は adapter skill reference（harness-delegation.md）が所有し、配布 SKILL（`agentdev-workflow-case-run` SKILL.md）の委譲契約自体は変更しない（REQ-031-007、起動手段は harness 責務）
       - case-run が直接行わない（実行担当サブエージェント責務）: work plan生成、実装実行、TDD、乖離検出（QG-3）、specs更新、関連ドキュメント整合性確認、ローカル検証、PR本文作成、PR作成、デプロイ検証
       - PR URL 受領: 実行担当サブエージェントが直接 PR 作成し PR URL を委譲 result として返却
       - Findings / Capture 候補: 実行担当サブエージェントが PR 本文の `## Findings / Capture候補` に記録
       - Design確定候補: 実行担当サブエージェントが PR 本文の `## Design確定候補` セクションに記録（v2:ADR-0123 Decision #4, REQ-001-015）
      - 実行担当サブエージェント result 処理（`agentdev-workflow-case-run` result 契約の4状態のいずれかを処理）
       - completed-pr: 実装完了、PR作成済み。完了経路 `pr` を伴う。commit hash・PR URL を受け取り、PR が durable state に実在することを読み取り専用の確認で確かめてからクリーンアップフェーズへ進む。PR の実在を確認できない場合は completed-pr として受理しない（REQ-031-029、REQ-031-030）
        - completed-pr（完了経路 `verify`）: verify-only closure。PR を作成せず、SSoT コメントを必須項目として受理し、検証証跡を case-close へ引き渡す（REQ-031-028、REQ-031-029）
       - blocked: 回答可能な blocker。詳細本文は Issue コメントに SSoT として記録済み
       - failed: repository context で回答不能な blocker。詳細本文は Issue コメントに構造化して記録済み
       - delegation-unavailable: 実行インフラが委譲を起動できなかった状態。実行未試行のため `pending` に戻す（REQ-035-004）
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto/references/task-recovery.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto/references/task-recovery
    target_area: "子 task 中断回復パス"
    source_items: ["AG-004", "AG-005", "AG-006", "AG-010"]
    content: |
      # 子 task 中断回復パス

      ## 子 task 中断回復パス（REQ-034-029、REQ-034-051、REQ-034-052、REQ-034-053）

      case-auto が stage 3（case-run インライン実行）で起動した子 task の bg task が破棄された場合、case-auto 親ループが当該子 task の状態を回復する。

      ### 同一 Root の自動再開

      承認済みの実行を所有する監督から、子 task の通知欠落や中断の照合を求められたら、同じ Root で通常の再開入口に合流する。ホストの観測は照合を始める根拠に使う。子 session の停止や通知の有無だけで工程を確定しない。起動時対象集合、委譲識別子、対応する子 session、Issue・PR・Git を突き合わせて未収束の工程を再構成する。

      | 確認結果 | 再開時の動作 |
      | --- | --- |
      | 子が稼働中、または稼働状態が不明 | 当該子の枠を保持し、同じ対象を再起動しない |
      | 子の成果が保存済み | 成果と工程の完了条件を照合する。未反映処理だけを行い、完了済みの副作用を再送しない |
      | 子が判断待ち | 既存の親判断解決へ接続する。人間に留保された判断は既存の質問・停止経路へ接続する |
      | 中断と未完了箇所が確定 | 元の委譲情報・成果物を使って当該箇所から継続する。実装の残留差分は本節の状態別回復に従う |

      工程別に下記を読み戻す。書込み応答の欠落や通信エラーは、書込みが未反映であることの証拠にならない。完了応答を受け取っていない場合も、対象を一意に特定し、期待する内容が反映済みならその成果を回収する。再送は、先行処理の終了を確認し、正規の読取経路で該当書込みの未反映を確認できた場合に限る。読取不能、複数候補、参照先や内容の不一致は、未反映として扱わない。

      - case-open / case-revise は Root Case、設計PR、元の入力とそれらの対応を確認する。
      - case-ready は設計PRの統合、作成済みの子 Issue と対応する実行単位、Epic 本文を別々に確認する。Epic 本文への反映前に中断した場合は、親 Case と確定済み実行単位に対応する既存の子 Issue を確認する。一致する子 Issue を回収し、不足の確定した作成・反映だけを行う。
      - case-run は worktree、コミット、リモートブランチ、対象 Case・base・head に対応する既存の実装PRを確認する。一致する PR を回収し、最終 HEAD と、その HEAD に対応する検証証跡を照合する。
      - case-close は対象 PR のマージ状態と取り込みコミット、Issue の終了、必要記録、後片付けを個別に確認する。マージ済みなら取り込み結果を回収し、未反映の記録・終了処理だけを継続する。

      正規成果物と実行の観測が矛盾し、再試行の安全性を確定できない場合は、既存の停止分類と再開入口を使う。

      ### 中断検知と状態分類

      case-auto が子 task の bg task 破棄を検知した場合、子 task の durable state（worktree の git 状態、PR の存在、Issue コメント）から、case-auto の Script の再開点決定（real-state.ts の classifyResumePoint）と同じ順序で次の処理を判定する。PR、worktree、Issue コメント、Issue 状態のいずれかを観測できない対象と稼働中または稼働状態不明の対象は観測不能・帰属不明（result-unknown）とし、当該子の枠を保持して同じ対象を再起動しない。正規完了条件と最終 HEAD に対応する独立照合済みの子完了は成果物実在（completed-saved）として維持する。Issue が closed の対象は成功とせず、成果・受入・記録・後片付けを個別に照合する（成果物実在）。commit や未コミット変更の帰属が確認できない対象は観測不能・帰属不明とし、(a) (b) のいずれにも分類せず、再実行も強制 commit もしない。PR が実在し確定記録（blocked、failed、delegation-unavailable）もある対象は矛盾として観測不能・帰属不明とし、照合の結果を確認するまで実行枠を保持する。PR が実在する対象は応答の欠落や異常の有無にかかわらず実行を再委譲せず、最終 HEAD と対応する検証証跡を照合して成果物を回収する（成果物実在。REQ-034-053）。確定記録のある対象は後続不能確定（failed）とし、修復と再開条件の確認まで再委譲も回復代行もしない。PR が実在せず、確定記録もない対象は当該子 task の worktree で `git status` を実行し、以下の3状態のいずれかに分類する。

      | 状態 | 判定条件 |
      |---|---|
      | (a) commit 済み、PR 未作成 | base からの commit があり、未コミット変更はない（commit の帰属が確認できる場合に限る） |
      | (b) 未コミット変更あり | 未コミット変更が worktree に残留する（commit 済みでもこちらを優先する） |
      | (c) クリーン（実行未試行） | commit 履歴も未コミット変更もない |

      状態 (c) クリーンの場合は回復対象がないため回復処理をスキップし、当該子 task を pending へ戻す（REQ-035-004 準拠）。
      状態 (a) (b) はそれぞれ後述の回復手順へ進む。

      ### 状態 (a) の回復（commit 済み、PR 未作成）

      case-auto 親ループが当該 worktree で回復処理を代行する。

      1. `git rebase origin/main` で最新の main へ追従する（必要時）。rebase で解消できないコンフリクトは [parallel-orchestration.md](parallel-orchestration.md)「コンフリクト解消モデル」節へ委譲する
      2. `git push` でリモートへ反映する
      3. PR 作成を代行する。PR の base branch、タイトル、本文は子 task の Issue に紐づく情報（Issue 番号、Issue タイトル、受け入れ条件、work_type）から生成する。子 task の Issue タイトルは Issue タイトル記述規則（`workflows/issue-title-policy` Design）適用済みの表示用タイトルである。PR タイトル自体は Conventional Commits 形式であり Issue タイトル記述規則 Design の対象外であるため、生成時に書式を複製せず Issue タイトルを入力として参照する
      4. 作成した PR の URL と commit hash を子 task の result に `completed-pr` として記録する
      5. 通常の case-close フローへ合流させる

      回復時の PR 作成代行は case-auto 親ループが担い、PR 本文に回復代行の旨を記録する。子 task で実行（実装）の再委譲を起こさない（REQ-034-052）。

      ### 状態 (b) の回復（未コミット変更あり）

      未コミット変更の帰属は安全上の懸念となるため、変更内容の作業意図整合確認ステップを必須とする。

      1. 親が `git status` で変更ファイルの集合を取る（軽量な状態確認は一〜二回のコマンドに限る）
      2. 親が変更ファイルの集合と子 task の case-run 作業意図（Issue の受け入れ条件、実装計画）とを照合し、整合するかを判断する
      3. 整合すると判断した場合、差分の読取と Issue の完了条件の各検証項目の検証を、実行担当から独立した書き込み禁止の検証委譲（`gate_check` 型）1 回で行う。検証には対象範囲外の変更（別 Issue 由来の変更）の検出を含める。テスト実行に伴う一時資材の作成と利用は、委譲時最小契約の副作用境界に具体名で列挙して許可する。親は検証スイートを直接実行しない
      4. 検証が成立した場合のみ、commit、push、PR 作成を代行する（PR 生成情報の Issue 紐づけは状態 (a) と同じ）
      5. 検証が不成立の場合（対象範囲外の変更が検出された場合は除く。当該場合は手順 6 に進む）は当該子 task を `blocked` とし、停止理由と再開情報を SSoT コメントに記録する。再開時は修復の確認後に実行を再委譲する（REQ-034-051）
      6. 作業意図と整合しない場合（別 Issue 由来の変更の混入を含む）、または帰属を確認できない場合は、blocked として確定させず観測不能・帰属不明（result-unknown）として扱う。再委譲も強制 commit もせず、終了確認まで実行枠を保持する。親ループが続行を断念する場合は、停止理由「未コミット変更の帰属不明」（REQ-034-022）を停止報告に含め、Issue には blocked の確定記録を残さない（REQ-034-051）

      安全のため、未確認の変更を強制 commit しない。
      強制 commit は帰属不明の変更を本流へ持ち込む原因となる。

      ### 回復後の再委譲形態（REQ-034-044）

      状態 (a)/(b) の親ループによる回復代行（REQ-034-029）は維持する。回復代行によらず子 task へ再委譲する場合（実行未試行判定時等）、再委譲の形態は同期実行によらず staggered background fan-out とし、並列性の回復を resume の反復で追求する（REQ-034-044、REQ-031-030、DEC-042）。background 再委譲の起動失敗が継続する場合は、委譲起動不能時の扱い（delegation-fallback.md）が所有する再試行計上契約に基づき delegation-unavailable として再開可能な停止報告へ確定する。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto/references/parallel-orchestration.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto/references/parallel-orchestration
    target_area: "コンフリクト解消モデル（3レベルエスカレーション）（REQ-003, v2:ADR-0132）"
    source_items: ["AG-009", "AG-010"]
    content: |
      ### コンフリクト解消モデル（3レベルエスカレーション）（REQ-032-010、REQ-032-011、REQ-034-030、v2:ADR-0132）

      PR マージコンフリクト発生時は、以下3レベルのエスカレーションで解消を図る。
      各レベルを試行しても解消できない場合のみ次のレベルへ進む。
      機械的競合（rebase で自動解決可能）は停止条件に含まず、Level 1 で case-close が解消する。

      | Level | 実行主体 | 解消手法 | 失敗時 |
      |---|---|---|---|
      | Level 1 | case-close | `git rebase` による機械的解消。自動解決時は再マージ（REQ-032-010） | case-auto へエスカレーション（REQ-032-011） |
      | Level 2 | case-auto | 両PRのdiffを読み取りコンフリクト箇所を特定し、コンフリクト文脈を付けて case-run へ再委譲する。再委譲の回数上限は 2 回（元の並列実行を含む計3回の case-run 実行）とし、上限の値は本 Design が所有する。再委譲の投入可否は case-auto の Script の決定的関数が判定し、配布スキルの本文に回数を書かない。上限に達した場合は Level 3 へ進む（REQ-034-030、REQ-125-023） | Level 3 へ |
      | Level 3 | case-auto | マージ順序変更、blocked 単位の隔離（REQ-034-035 拡張） | 停止 |

      **停止条件の段階化**: case-auto はコンフリクト解消に対して常に全力で解消を図る。
      発生元（同一 case-auto 内、別 case-auto 跨ぎ）に関わらずアクセス可能な文脈を総動員する。
      停止条件は Level 2 の再委譲が上限回数に達しても解消しない場合とする（上限の値は上表の Level 2 が所有する。REQ-034-030）。
      Level 1 で解消できる機械的競合は case-auto の停止条件から除外する。

      Level 1 の rebase 実行、エスカレーション判定は case-close の責務（`docs/designs/commands/case-close.md` コンフリクト解消 rebase パス参照）。
      case-auto は Level 2/3 のオーケストレーション級判断を担う。
  - id: ACT-DESIGN-004
    artifact: design
    operation: append
    target: docs/designs/foundations/multi-host-canonical-model.md
    target_design:
      operation: update
      domain: foundations
      slug: multi-host-canonical-model
    target_area: "投影モデルと installer 対象選択"
    source_items: ["AG-007"]
    content: |
      - 投影の編集境界は次の4点とする。(1) 利用プロジェクトでは、すべての投影を直接編集しない。(2) ジャンクション投影は自己ホスト開発でも編集しない（原本である src/ 配下のみを編集する）。(3) copy 投影は、原本を変更する自己ホストの Case だけが、原本と同一内容を同じ変更内で写し取り、投影を独自には編集しない（作業用 worktree でも同じ変更内で写し取る。全量整合性検査の pre-push が worktree root で IR-016 を検査するため）。(4) merge 後の main での同期は逸脱の修復用とする。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target_area: "結果状態の4次元集約（REQ-034-031）"
    source_items: ["AG-012"]
    content: |
      ## 結果状態の4次元集約（REQ-034-031）

      case-auto は各工程の結果を次の4状態次元で保持し、集約報告で次元を混同しない。各工程の output_contract（Workflow Skill（`agentdev-workflow-case-auto`）の工程別契約表）が情報源となる。

      | 次元 | 取得元 | 値 |
      |---|---|---|
      | (1) 工程結果 | 全工程（case-open / case-ready / case-revise / case-run / case-close）の pass/warn/fail | pass / warn / fail |
      | (2) artifact_action 適用結果 | case-ready / case-revise の action id ごとの適用結果 | applied / skipped / failed / no-op |
      | (3) 定義適用工程の完了状態 | (1)(2) の組み合わせから導出 | 定義適用完了 / 警告付き工程完了 / 定義適用未完了 |
      | (4) OU ライフサイクル完了状態 | case-open（Issue 作成）、case-run（PR 作成）、case-close（PR マージ、Issue クローズ）の各成否 | 各ライフサイクル事象ごとに完了 / 未完了 / 非適用（完了経路 `verify` の OU の PR 作成・PR マージ） |

      集約規則:

      - (3) の導出: 全必須 action が applied または正当な no-op で工程結果 (1) が pass なら定義適用完了、同条件で (1) が warn なら警告付き工程完了とする。warn を pass へ変換しない。必須 action に skipped または failed が1件以上ある場合は定義適用未完了とし、定義適用完了または警告付き工程完了と報告しない。正当な no-op は case-ready / case-revise の contract が対象外と判定した action 不実施を指す。正当な理由なく必須 action を飛ばした場合は skipped とする。
      - (4) の OU ライフサイクル完了状態は (3) と独立して扱う。(3) が定義適用完了または警告付き工程完了でも、case-open（Issue 作成）が未実行なら OU ライフサイクルは未完了と報告する。
      - 完了経路が `verify` の OU では、PR 作成と PR マージを非適用として報告し、非適用を未完了に数えない。非適用は報告の区分であり、品質ゲートや検証の必須項目を減らさない。
      - Phase 0 と OU 完了の分離: Phase 0 成功（(3) の定義適用完了/警告付き工程完了）と OU 完了（(4) の全ライフサイクル事象完了）を別々に報告する。一方を他方へすり替えて報告しない。
      - warn 変換禁止: (1) が warn の工程を pass として集約しない。完了報告には warn を warn のまま残す。
      - 完了報告（停止時フォーマットを含む）には4次元を工程別・action id 別・ライフサイクル事象別に列挙する。実行定義は Workflow Skill（`agentdev-workflow-case-auto`）の「結果状態の4次元集約（REQ-034-031）」および「結果状態の4次元報告（REQ-034-031）」を正とする。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto/references/delegation-fallback.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto/references/delegation-fallback
    target_area: "委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）"
    source_items: ["AG-004", "AG-010"]
    content: |
      ### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）

      委譲工程（case-open / case-ready / case-revise / case-close）の委譲が起動できなかった場合、case-auto は当該工程を delegation-unavailable として報告する。

      case-run インライン実行時の実行担当サブエージェントへの委譲失敗は、case-run result 契約（completed-pr / blocked / failed / delegation-unavailable）に従い処理する。
      delegation-unavailable の場合は当該子Issue を pending に戻す（REQ-035-004）。

      並列起動不能（REQ-034-028、REQ-034-044、DEC-042）: 当該 stage の起動可能対象集合に対して背景起動が1件も成立しない場合は、直列化で完了を装わず停止理由「並列起動不能」（原因の断定を含まない）と再開可能性を報告して停止する。弁別基準と優先規則は次のとおりとする:

      - 個別対象の起動失敗は delegation-unavailable として集約し、並列起動不能と二重分類しない
      - 並列起動不能（orchestration レベル）は当該 stage の起動可能対象集合に対する背景起動の成立数が 0 の場合に限り報告し、個別対象の起動失敗の報告に優先する
      - 一部の対象の起動が成立している場合は部分継続原則（REQ-034-014、REQ-034-025）に従い、起動失敗対象を delegation-unavailable で確定させ、稼働中の対象と起動可能な残対象の継続を妨げない

      再試行計上契約（DEC-042 決定 2〜4）: 当該実行で background 再委譲の起動が成立しなかった対象は、個別対象の起動失敗として delegation-unavailable へ確定させる。この確定は反復の打ち切りではない。停止報告に起動試行履歴（対象ごとの試行回数、起動成立数、最終成功起動時刻）を含め、再開時に再び対象とする。再開の反復に回数上限を設けず、固定上限を要件へ固定しない。

      genuine blocker（実装上の問題、スコープ外操作、コンフリクト解消不能等）は停止条件として扱う。

      context 管理:
      - case-run インライン実行時のコンテキスト管理は harness の責務（REQ-011-018）
      - REQ-034-007（親コンテキスト非累積）は case-run インライン実行時の例外として取り扱う
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: "停止状態"
    source_items: ["AG-010"]
    content: |
      ## 停止状態

      - result が blocked の場合（回答可能な blocker。詳細は Issue コメント SSoT。ユーザー判断待ちとして停止、Root Case 指定による正規再開経路）。
      - result が failed の場合（repository context で回答不能な blocker。詳細は Issue コメント SSoT）。
      - result が delegation-unavailable の場合（実行未試行のため Issue を `pending` に戻す、REQ-035-004）。
      - 前工程からの引き継ぎ停止判定（`agentdev_handoff: true`）検出時（実装開始せず停止する）。
      - worktree precondition gate 失敗時（worktree、ブランチ未作成なら実行担当サブエージェントを起動しない）。
      - 完了条件の不足、曖昧さ、矛盾、実現不能の検出時（自律補完せず blocked とする。execution contract 消費境界参照）。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto/references/parallel-orchestration.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto/references/parallel-orchestration
    target_area: "停止理由分類（REQ-034-015/108 拡張）"
    source_items: ["AG-005"]
    content: |
      ### 停止理由分類（REQ-034-015/108 拡張）

      case-auto は停止時に停止理由を以下の分類で報告する。本節が停止理由分類（10分類）の値域・定義・対応（実行結果状態、利用者判断の要否、再開入口）の単一原本であり、Workflow Skill（`agentdev-workflow-case-auto`）の実行参照文書・停止報告・再開指示は本節の分類値を列挙し本節を名前で参照する（配布物本文に REQ/Decision 識別子の新規参照を追加しない）。分類は再開コマンド選択とユーザー通知の精度向上が目的であり、HITL 境界の変更ではない。本節は分類の新設・廃止を行わず、現行10分類の値域を維持する。

      本節は次の概念を区別する。停止条件（いつ停止するか。全量は REQ-034-015）、停止理由分類（なぜ停止したかの報告分類。本節の10分類）、原因別処理（失敗・停止理由の原因分類。8原因分類は REQ-096-012）、停止種別（Case 失敗 blocked / failed と区別される報告種別。infra-transient）、停止伝播に付随する報告分類（user-decision-required。分類一覧の値ではない）。検出・分類適用・報告の手順は Workflow Skill が所有し、本節はこれらを複製しない。

      | 分類 | 定義 | 対応停止条件 | 実行結果状態 | 利用者判断の要否 | 再開入口 |
      |---|---|---|---|---|---|
      | req-define 合意要件からの逸脱 | case-open または後続工程が合意済み要件、対象外、受け入れ条件を変更した場合、合意されていない機能要件または制約を追加した場合、合意済み OU を欠落・統合・分割して要件の意味を変更した場合 | (1) | blocked（要件再合意が必要） | 要 | req-define での再合意後に case-auto を再開（Root Case 指定） |
      | command 契約・実装不整合 | execution_unit へ分割可能であるにもかかわらず case-open が単一 Epic 子 Issue 上限により停止した場合、case-open または後続工程の実装が契約へ整合していない場合、構成生成事前検証（REQ-032-015）が実装されていない場合 | (11) | fail（実装・契約側の欠陥） | 原則不要（実装の修正） | 実装修正後に case-auto を再開 |
      | 要件未合意のスコープ拡大 | 合意されていないスコープが実行中に追加された場合 | (2) | blocked（要件再合意が必要） | 要 | req-define での再合意後に case-auto を再開 |
      | repo 外実体変更 | DB マイグレーション実行、デプロイ/apply、クラウドリソース操作、外部SaaS設定変更、課金、権限、認証情報変更が必要な場合 | (3)(4)(5)(6) | blocked（repo 外操作の実行待ち） | 要（repo 外操作の実行判断） | 利用者による repo 外操作の実行・承認後に case-auto を再開 |
      | CI/test/lint 失敗 | コンフリクト解消モデル（v2:ADR-0132）の Level 2 まで試行しても自己修復不能な場合 | (7)(8) | fail | 原則不要（実装・検証の修正） | 修正後に case-auto を再開 |
      | branch 削除検出 | 作成元不明 branch / user-owned branch / 他作業 branch の削除を検出した場合 | (9) | blocked（削除判断待ち） | 要（削除の判断） | 利用者の削除判断後に case-auto を再開 |
      | 未コミット変更の帰属不明 | 変更の由来が不明で安全に続行できない場合 | (10) | 停止（帰属確認待ち。観測不能・帰属不明として扱い、Issue に blocked の確定記録を残さない） | 要（帰属の確認） | 帰属確認後に case-auto を再開 |
      | 上位合意矛盾 | bounded parent decision resolution で decision_context が現行正規情報源間の矛盾に起因し、既存正規契約から導出できない場合に限る。解決可能な不一致は権威優先で解消して自走停止にせず、未解決規範矛盾に該当する場合のみ本分類で報告する（REQ-034-034、DEC-008 決定3） | —（STEP-6 経由） | blocked（矛盾解消待ち） | 要（矛盾の解消判断） | 矛盾解消（finding 経路を含む）後に case-auto を再開 |
      | 新規ユーザー判断事項 | 同 decision_context が、新しいユーザー価値判断、対象範囲変更、外部契約変更を必要とし、正規契約から導出できず case-auto に委譲された裁量（REQ-096-015）の範囲外である場合、すなわち人間に留保された判断（REQ-096-005）の新規確定を要する場合（REQ-034-034、DEC-008 決定4） | —（STEP-6 経由） | blocked（新規判断の確定待ち） | 要（人間に留保された判断の新規確定） | req-define での再合意後に case-auto を再開 |
      | 並列起動不能（実行環境由来） | 停止条件11項目に対応しない独立停止事由。当該 stage の起動可能対象集合に対して背景起動が1件も成立しない場合。原因の断定を含まない。delegation-unavailable との弁別基準は「委譲起動不能時の扱い」節を参照（REQ-034-028、REQ-034-044、DEC-042）。停止報告には起動試行履歴（試行回数、起動成立数、最終成功起動時刻）を含める（REQ-034-045） | —（独立停止事由） | 停止（並列性の回復待ち） | 要（実行環境の回復運用） | 実行環境の回復後に durable state からの冪等再開（REQ-034-044） |
      infra-transient（ツール基盤故障）は停止種別であり、本表の分類軸ではない。Case 失敗（blocked / failed）と区別して報告し、判定条件（単一ツール恒常失敗・プロセス生存・再試行無効・他経路正常の4条件同時成立）と回復経路は「infra-transient（ツール基盤故障）停止分類」節が所有する。

      user-decision-required（adversarial-review 由来）は停止伝播に付随する報告分類であり、本表の分類軸ではない（case-run result enum の第5状態でもない）。受領した decision_context はまず bounded parent decision resolution へ入力し、上位合意矛盾・新規ユーザー判断事項のいずれかに帰着した場合に限り自走停止してユーザー判断を待機し、正規契約から導出可能なもの・委譲された裁量の範囲内のものは回答して当該下位の resume point から再開する（位置づけは「user-decision-required の位置づけ（REQ-014-012）」節）。

      execution_unit 分割可能性があるにもかかわらず case-open が停止した場合、「req-define 合意要件からの逸脱」ではなく「command 契約・実装不整合」として報告する。
      これは case-open の契約・実装不整合であり、要件doc側の問題ではない。

      「上位合意矛盾」「新規ユーザー判断事項」は bounded parent decision resolution（REQ-034-032〜034、DEC-008）で case-auto が decision_context を自律解決できない場合の停止理由分類である。
      case-auto は正規契約から導出できる（REQ-096-003）、または case-auto の工程進行・実行調整に委譲された裁量（REQ-096-015）の範囲内にある decision_context を自律解決するが、それらの範囲外のものは本2分類のいずれかへ分類してユーザーへ返す。
      本分類は REQ-096-012 の失敗・停止理由の原因別処理（8原因分類: 実装不具合、証拠不足、外部依存障害、運用前提不足、上流投影不備、解決可能な不一致、未解決規範矛盾、人間留保判断）と対応し、各原因に対する回復責務の判定は REQ-096-012 を正とする。
      詳細は後述「bounded parent decision resolution（REQ-034-032〜034、DEC-008）」節を参照。

      詳細な停止条件の全量は REQ-034-015（本拡張で11項目）を参照。
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target_area: "子 task 中断回復パス（REQ-002）"
    source_items: ["AG-010"]
    content: |
      ## 子 task 中断回復パス（REQ-034-029、REQ-034-051、REQ-034-052、REQ-034-053）

      詳細は references/task-recovery.md を参照（遅延読み込み）。

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: |
      REQ-031-028 は verify-only closure の必須3検査に docs-check を挙げるが、Design（docs/designs/commands/case-run/references/gate-semantics.md、docs/designs/commands/case-close/references/close-procedures.md）と Skill（case-run の references/delegation-and-result.md）は runtime-unresolved-reference 検査（IR-055）を含む必須3検査を挙げる。docs-check は本体リポジトリ専用（REQ-010-001）であり、配布物の検査には存在しない。
    resolution: |
      必須3検査を配布依存境界、runtime-unresolved-reference、traceability に統一し、REQ-031-028 を Design と Skill に合わせて更新する（ACT-REQ-001）。docs-check の結果を SSoT コメントへ記録する義務を失わないよう、その義務はこのリポジトリの AGENTS.md の機械強制の節へ 1 文で置く（AG-001、RA-001）。AGENTS.md の最上位制約と既存のゲートは変えない。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-002
    conflict: |
      case-run の references/delegation-and-result.md の異常終了時事後処理は、親が `bun test`・`bunx tsc` 等で検証して commit と PR 作成を行う。これは REQ-125-009（親の直接の調査・検査は、対象パスが確定している単一ファイルの限定的確認か一〜二回の軽量な状態確認コマンドに限る）と REQ-031-008（検証は実行担当の責務）に反する。
    resolution: |
      親は git status による軽量な状態確認と作業意図整合の判断に限り、複数ファイルにわたる差分読取と検証は実行担当から独立した書き込み禁止の検証委譲（gate_check 型。case-close と同じ分離）が実行する。整合の判断と検証の両方が成立した場合にだけ親が commit・push・PR 作成を代行し、検証が不成立の場合は blocked として SSoT コメントに記録する。作業意図と整合しないか帰属を確認できない場合は、確定記録を残さず観測不能・帰属不明として扱う（AG-005、REQ-034-051）。新しい委譲型は追加しない。
  - id: CR-003
    conflict: |
      未コミット変更残存の回復で検証を親が直接行わない場合、検証のための委譲が必要になる。一方、case-auto の real-state.ts は実変更が残存する対象について「新規委譲を起こさない」としており、検証のための委譲と文言上矛盾し得る。
    resolution: |
      「新規委譲」は実行（実装）の再委譲を指すものとして文言を狭め、再開点の区分（partial）と再委譲の抑止（rerunForbidden）の値は変えない（AG-005、RA-012）。
  - id: CR-004
    conflict: |
      case-run の references/delegation-and-result.md は委譲の起動失敗・異常終了を即 failed とせず「実装完了、検証未完了」として一括に扱う。case-run の Design は異常終了を REQ-031-004 を根拠に扱うが、REQ-031-004 は委譲された裁量と blocked の判断に関する要件であり、委譲の異常終了回復を定めていない。REQ-031-030 と real-state.ts は durable state による状態分類を定めている。
    resolution: |
      一括の扱いを廃止し、durable state による状態分類へ統一する。REQ-031-030 を起動消失以外の異常にも適用できる形へ更新し、Design と Skill の両方に即 failed としないことと状態分類を書く（AG-004、ACT-REQ-001、ACT-DESIGN-001）。分類の実装は real-state.ts を正とし、新しい結果状態を追加しない。
  - id: CR-005
    conflict: |
      case-run の SKILL.md は `.opencode/` 投影パスへの直接変更を違反とする一方、SKILL.md と references/subagent-protocol.md は source と projection の手動両辺編集を指示し、repo-* は worktree でも直接編集できると記す。copy 投影（.opencode/skills/repo-agentdev-integrity）は git 管理の実ディレクトリで worktree にも伝播し、worktree root で全量整合性検査を行う pre-push の IR-016 が原本との内容不一致を検出する。copy 投影を再構築するスクリプトはなく、直近の原本変更（785cd961c 等）は原本と copy 投影を同じ PR で変更している。投影の編集を全面禁止すると原本を変更する Case は worktree から push できなくなる。
    resolution: |
      投影を 2 種類に書き分ける。ジャンクション投影は自己ホスト開発でも編集しない。copy 投影は原本を変更する自己ホストの Case だけが原本と同一内容を同じ変更内で写し取る。merge 後の main での同期は逸脱の修復用とする（AG-007、ACT-DESIGN-004、RA-006）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-006
    conflict: |
      case-auto の SKILL.md は本文に再試行回数（最大2回）を置くが、REQ-125-023 は実行制御パラメータの数値を本文に置かず、決定的な待機・再試行を Script または Custom Tool のコードが担うことを求める。
    resolution: |
      再委譲の投入可否を Script の決定的関数が判定し、SKILL.md 本文から数値を除く。上限の値の所有者は並列 orchestration の Design。「Level 3 で解消しなければ停止」は SKILL.md の安全箇条として残す（AG-009、ACT-DESIGN-003、RA-008）。
  - id: CR-007
    conflict: |
      case-run の通常工程は references/ に依存するが、REQ-125-023 は通常経路の SKILL.md 単体での完結を求め、REQ-125-024 は 4 スキルの SKILL.md と references/ の Markdown の合計を 25 ファイル・180 KB 以下に制限する。現状は 25 ファイル・約 175 KB で余裕が小さい。
    resolution: |
      通常経路を SKILL.md へ移し、references/ を例外手順・テンプレート・スキーマに限定する。SKILL.md と references/ の重複、詳細例と長大表を除いて上限内に収め、必須規範、禁止事項、停止条件、ゲートは刈り込まない。収まらない場合は当該 Case を blocked とし、上限条項の改定を req-define の再合意へ戻す（AG-008、RA-007、TS-008）。
  - id: CR-008
    conflict: |
      新規の要件 3 行の置き場所として、RU の正規所有者とアンカーは REQ-031 を挙げる。一方、回復の実行主体は case-auto の親ループであり、REQ-034-028、REQ-034-044、DEC-042 決定5 は親ループの回復代行を REQ-034-029 に紐付ける。case-run の Design は case-run 本体による PR 作成を対象外としている。
    resolution: |
      REQ-034-051〜053 として REQ-034 へ置く。REQ-031-029 と REQ-031-030 は結果の契約と検出・分類の更新に限定する（ACT-REQ-001、ACT-REQ-003）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-009
    conflict: |
      verify-only closure の完了を、completed-pr とは別の結果状態として扱うか、completed-pr のまま扱うかで扱いが分かれ得る。REQ-031-023 は新しい結果状態の追加を禁じ、REQ-031-029 は completed-pr に commit hash と PR URL を必須とするため、PR を作らない完了を completed-pr として受理できない。
    resolution: |
      完了経路 `verify` を付した completed-pr として扱い、必須項目は SSoT コメントとする。lifecycle-state-machine.md が既に定める完了経路（pr / verify）を使い、新しい結果状態を追加しない（AG-003、ACT-REQ-001）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-010
    conflict: |
      completed-pr の受理を委譲応答の記載だけに依存すると、応答の PR URL と実状態が食い違う場合（委譲応答は受領したが PR が実在しない、または委譲応答が欠落したが PR が実在する）に、完了していない作業を完了として扱い、または完了済みの作業を再実行する。
    resolution: |
      completed-pr の受理に PR の実在の読み取り専用確認を必須とし、確認できない場合は受理しない。再委譲の前に durable state を確認し、PR が実在する場合は再実行せず成果物を回収する（AG-002、AG-006、REQ-034-053）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-011
    conflict: |
      中断回復で worktree に未コミット変更が残る子 task のうち、作業意図と整合しない、または帰属を確認できない変更について、case-auto の Design（references/task-recovery.md）は blocked として報告する。一方、case-auto の Script（real-state.ts）は帰属を確認できない変更を確定記録の有無にかかわらず観測不能・帰属不明（result-unknown）とし、再実行・強制 commit をしない。Design に従えば blocked の確定記録が残って再開時に後続不能確定として扱われ、Script に従えば確定記録が残らず観測不能・帰属不明として扱われるため、停止報告と再開時の処理が食い違う。
    resolution: |
      Script の既存の規定を正とする。帰属を確認できない変更は blocked として確定させず、観測不能・帰属不明（result-unknown）として再委譲も強制 commit もせず実行枠を保持し、親ループが続行を断念する場合だけ停止理由「未コミット変更の帰属不明」（REQ-034-022）を停止報告に含め、並列 orchestration の Design の停止理由分類の当該行も同じ内容へ更新する。検証が不成立の場合は blocked として SSoT コメントに記録する。Design の手順を同じ内容へ書き換え、Script の分類と値は変えない（文言の狭義化は RA-012）（AG-005、REQ-034-051、ACT-DESIGN-002、ACT-DESIGN-008）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-012
    conflict: |
      REQ-031-030、DEC-042 決定 4、case-auto の Design（references/task-recovery.md）は、委譲起動不能の確定条件を Design の再試行計上契約に求めるが、該当する Design の節が存在しない。case-run の Design は起動後の再委譲（実行未試行は background で再委譲）と起動不能の確定（delegation-unavailable）を併記し、両者を切り分ける条件がない。
    resolution: |
      再試行計上契約を委譲起動不能時の扱い（docs/designs/commands/case-auto/references/delegation-fallback.md）に置く。当該実行で background 再委譲の起動が成立しなかった対象を delegation-unavailable として確定させ、停止報告に起動試行履歴を含め、再開時に再び対象とする。反復の回数上限は設けず、固定上限を要件へ固定しない（DEC-042 決定 2〜4）。Design の節を新設せず参照を Decision へ付け替える案は、配布物から docs/ を参照できないため採らない（AG-004、ACT-DESIGN-006）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-013
    conflict: |
      完了経路 `verify` の OU ライフサイクルを PR 作成・PR マージの非適用として報告する規定を case-auto の Skill だけに置くと、REQ-034-031（OU ライフサイクルの完了状態は Issue 作成、PR 作成、PR マージ、Issue クローズとし、未完了なら OU 完了と報告しない）と case-auto の Design が旧設定のまま残る。
    resolution: |
      REQ-034-031 に 1 文で追記し、case-auto の Design（結果状態の4次元集約）と Skill（references/completion-report.md）に同じ文を置く。非適用は報告の区分にのみ使い、品質ゲートや検証の必須項目を減らさない。records-report.ts には完了経路や PR 作成・PR マージの区分を組むコードがないため変更しない（AG-012、ACT-REQ-004、ACT-DESIGN-005）。判断主語は利用者から書面で委任を受けた監督である。
  - id: CR-014
    conflict: |
      操作単位を REQ と Design の単位で分けると、OU-001（REQ-031 と case-run の Design）と OU-002（REQ-034 と case-auto の Design）の間に必須依存は生じない。一方、実装は skill 単位で分かれ、OU-002 の回復規定は OU-001 が確立する completed-pr の受理条件と完了経路に対応して意味をなす。両 OU を同時に実行すると、片方の実装がもう片方の検証の読取対象を変更途中で読む。
    resolution: |
      OU-002 は OU-001 に必須依存し、推奨順は OU-001、OU-002 の順とする。検証項目には担当する操作単位を割り当て、片方の操作単位だけで完結する検証と、後続の操作単位が全体として実施する検証に分ける（operation_units、case_open_hints、TS-001〜TS-014）。
  - id: CR-015
    conflict: |
      case-auto の Design（references/task-recovery.md）は case-run のインライン実行を「Phase 2」と呼ぶが、case-auto の Design 本体は同じ工程を stage 3 として扱い、stage 2 を case-ready に充てている。
    resolution: |
      task-recovery.md の当該箇所を case-auto の Design 本体の呼称（stage 3）へ合わせる。意味の変更はない（ACT-DESIGN-002）。

# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
  - ou_id: OU-001
    source_ru: RU-0350
    target_req: REQ-031
    target_design:
      - docs/designs/commands/case-run.md
      - docs/designs/foundations/multi-host-canonical-model.md
      - docs/designs/commands/case-auto/references/delegation-fallback.md
      - docs/designs/commands/case-run/references/adversarial-review-insertion.md
      - docs/designs/commands/case-run/references/gate-semantics.md
      - docs/designs/commands/case-run/references/case-run-execution-adapter.md
      - docs/designs/commands/case-run/references/traceability-usage.md
      - docs/designs/commands/case-run/references/parallel-and-observability.md
      - docs/designs/commands/case-close.md
      - docs/designs/commands/case-close/references/close-procedures.md
      - docs/designs/workflows/references/delegation-types-and-constraints.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0350
    target_req: REQ-034
    target_design:
      - docs/designs/commands/case-auto/references/task-recovery.md
      - docs/designs/commands/case-auto/references/parallel-orchestration.md
      - docs/designs/commands/case-auto.md
      - docs/designs/commands/case-auto/references/observability-and-commit-scope.md
    operation: append
    scale: large
    depends_on: ["OU-001"]
    recommended_order: 2
    issue_policy: single
result: {}

# test_strategy: 各合意項目（AG-*）の検証方法。各項目は3要素（条件（成果状態）・検証方法・合格条件（反例条件を含む））を必須とし、on_failure は任意要素
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      1. REQ-031-028 と case-run の Design（docs/designs/commands/case-run/references/gate-semantics.md の verify-only closure に関わる節）、case-close の Design（docs/designs/commands/case-close/references/close-procedures.md の verify-only closure の QG-4 達成判定）、case-run の Skill（agentdev-workflow-case-run の references/delegation-and-result.md の「verify-only closure の検証実行と SSoT コメント記録」節）を読み、必須3検査の記述を突き合わせる。
      2. `rg -n "docs-check" docs/requirements/REQ-031.md docs/designs/commands/case-run src/common/skills/agentdev-workflow-case-run src/common/skills/agentdev-workflow-case-close src/common/skills/agentdev-workflow-case-auto` を実行し、verify-only closure の必須3検査として docs-check を挙げる記述が 0 件であることを確認する（実行結果は読み取りのみでファイルへ書き出さない。rg がない場合は同等の正規表現検索を使い、以下の検証項目の rg も同じ扱いとする）。
      3. AGENTS.md の機械強制の節に、verify-only closure の SSoT コメントへ全量整合性チェックの結果を記録する旨の文があることを確認する。
    pass_criteria: |
      REQ-031-028、case-run と case-close の Design、case-run の Skill のそれぞれが、必須3検査を配布依存境界、runtime-unresolved-reference（IR-055）、traceability として同一に記述していること。verify-only closure の必須3検査として docs-check を挙げる記述が 0 件であること。AGENTS.md の機械強制の節に上記の 1 文があり、最上位制約に変更がないこと。反例: REQ-031-028 だけが直され Design または Skill が旧来のまま残っている場合、docs-check を必須3検査から外したことで SSoT コメントへの全量整合性チェック結果の記録義務が失われている場合、AGENTS.md の最上位制約を変更している場合は不合格。
  - id: TS-002
    target_item: AG-002
    verification: |
      1. REQ-031-029 と case-run の Design の result 処理の記述、case-run の Skill（SKILL.md の「Result 契約と3点ゲート」節と STEP-S5 の受理手順）を読み、completed-pr の受理条件を突き合わせる。
      2. real-state.ts の再開点決定に対するテスト（real-state.test.ts）を実行し、PR が open・merged の場合は成果回収と再委譲の抑止が返ること、PR の観測が unobtainable の場合は result-unknown が返ることを確認する。
      3. `bun test ./src/common/skills/agentdev-workflow-case-auto/scripts/` を実行する。
    pass_criteria: |
      REQ-031-029、Design、Skill の3者とも、completed-pr の受理に commit hash・PR URL と PR の実在確認を必須とし、確認できない場合は受理しないと記述していること。テストが全て合格すること。反例: PR URL の記載だけですぐに completed-pr を受理する記述が残っている場合、実行・検証の要約で受理の確認を代替できる記述がある場合、PR が実在する対象を再委譲する経路が残っている場合は不合格。
  - id: TS-003
    target_item: AG-003
    verification: |
      1. lifecycle-state-machine.md の完了経路（pr / verify）の定義と、REQ-031-029、case-run の Design と Skill（SKILL.md の「Result 契約と3点ゲート」と「最終返却本文のサマリ上限」、references/delegation-prompt-construction.md の委譲契約必須要約、SKILL.md の STEP-S5（STEP-S5-1 を含む））、case-close の Skill（references/issue-resolution-and-qg4.md の verify-only closure の QG-4 達成判定）を読み、完了経路の表現と必須項目を突き合わせる。
      2. REQ-031-023 のとおり結果状態の追加がないことと、case-run の result 契約の状態が 4 つのままであることを確認する。
    pass_criteria: |
      verify-only closure の完了が、完了経路 `verify` を付した completed-pr として一意に扱われ、必須項目が SSoT コメントであること。完了経路が委譲契約必須要約、result 契約、最終返却本文の八項目のそれぞれに現れ、八項目の名称と順序が変わっていないこと。完了経路も PR URL もない応答を受理しないこと。結果状態は 4 つのままであり、5 番目の状態が追加されていないこと。反例: verify-only closure を completed-pr とは別の結果状態として扱っている場合、経路 verify の完了に PR URL や commit hash を要求している場合、完了経路と PR URL のどちらもない応答を受理している場合、八項目の名称や順序を変えている場合は不合格。
  - id: TS-004
    target_item: AG-004
    verification: |
      1. REQ-031-030、case-run の Design の委譲フェーズと停止状態の記述、case-run の Skill（references/delegation-and-result.md の回復系例外手順）、case-auto の Design（references/task-recovery.md の中断検知と状態分類、references/delegation-fallback.md の委譲起動不能時の扱い）を読み、再開点の区分と次の処理を突き合わせる。
      2. real-state.ts の再開点決定（classifyResumePoint）の判定順序を読み、case-auto の Design（references/task-recovery.md の中断検知と状態分類）と case-run の Skill（references/delegation-and-result.md の回復系例外手順）の列挙が、実行中と観測不能の枠保持、独立照合済みの子完了の維持、Issue closed の個別照合、帰属を確認できない対象の分類からの除外、PR 実在と確定記録の矛盾、成果物実在の回収、確定記録のある対象の再委譲と回復代行の禁止、実変更残存、実行未試行の各処理を欠落なく含み、Script と同じ順序で並び、逆の優先順位を書いていないことを確認する。case-run の Design の委譲フェーズの要約がこれらと矛盾しないことを確認する。
      3. `rg -n "実装完了、検証未完了" docs/designs src/common/skills/agentdev-workflow-case-auto src/common/skills/agentdev-workflow-case-run` を実行し、0 件であることを確認する。
      4. real-state.ts の ResumePointKind を読み、再開点の区分が既存の 5 値（untried、partial、completed-saved、result-unknown、failed）のままであることを確認してから real-state.test.ts を実行する。
    pass_criteria: |
      「実装完了、検証未完了」の一括扱いが Design と Skill の両方から除去され、durable state による状態分類と「即 failed としない」ことが両方に記述されていること。Design と Skill の列挙が real-state.ts の判定順序と処理を欠落なく含むこと。委譲起動不能の確定条件が Design の委譲起動不能時の扱いに書かれていること。再開点の区分は 5 値のままで、新しい結果状態や新しいゲートが追加されていないこと。テストが全て合格すること。反例: Design だけが直され Skill に旧規定が残る場合、確定記録のある対象を回復代行や再委譲の対象にしている場合、未コミット変更がある対象を commit 済みとして分類している場合、帰属を確認できない対象を commit 済みまたは未コミット変更ありとして分類している場合、分類の追加によって結果状態が 4 つでなくなっている場合は不合格。
  - id: TS-005
    target_item: AG-005
    verification: |
      1. REQ-034-051 と case-auto の Design（references/task-recovery.md の状態 (b) の回復、references/parallel-orchestration.md の停止理由分類の「未コミット変更の帰属不明」の行）、case-run の Skill（references/delegation-and-result.md の case-auto 子 task 中断回復プロトコル）を読み、検証の実施主体と代行完了の条件、帰属を確認できない変更の扱いを突き合わせる。
      2. `rg -n "bun test|bunx tsc" src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md` を実行し、親が検証スイートを直接実行する手順が残っていないことを確認する。
    pass_criteria: |
      未コミット変更残存の回復で、親の作業意図整合の判断と書き込み禁止の検証委譲による検証の両方が成立した場合にだけ親が commit・push・PR 作成を代行すること、検証が不成立なら blocked として SSoT コメントに記録すること、作業意図と整合しないか帰属を確認できない場合は blocked として確定させず観測不能・帰属不明として扱うことが、REQ・Design・Skill の3者で一致していること。テスト実行に伴う一時資材の作成と利用を委譲時最小契約の副作用境界に具体名で列挙して許可する規定が Skill に書かれていること。親が検証スイートを直接実行する記述が 0 件であること。停止理由分類の行が blocked の確定記録を残さない旨で更新されていること。反例: 検証を通さずに commit する経路が残る場合、帰属を確認できない変更を blocked として SSoT 記録している場合、検証で対象範囲外の変更が検出された場合に blocked として SSoT 記録する経路が残る場合、未確認の変更を強制 commit する手順がある場合は不合格。
  - id: TS-006
    target_item: AG-006
    verification: |
      1. REQ-034-052 と REQ-034-053、case-auto の Design（references/task-recovery.md の状態 (a) の回復と分類の前置き）、case-run の Skill（references/delegation-and-result.md の回復プロトコル）、real-state.ts の成果回収と commit 済み回復の経路を読み、突き合わせる。
      2. real-state.test.ts を実行し、commit 済み PR 未作成では commit 済みの回復と再委譲の抑止、PR 実在では成果回収と再委譲の抑止、PR の観測が unobtainable では result-unknown が返ることを確認する。
    pass_criteria: |
      commit 済み PR 未作成の代行完了（追従、push、PR 作成、PR 本文への回復代行の記録、completed-pr、case-close 合流）と、PR 実在時の再実行禁止と成果回収が REQ・Design・Skill で一致しており、代行は commit の帰属が確認できる場合に限られていること。テストが全て合格すること。反例: commit 済み PR 未作成の対象を実行の再委譲で処理している場合、commit の帰属が確認できない対象を代行している場合、PR の存在を確認できない対象を未試行として再委譲している場合は不合格。
  - id: TS-007
    target_item: AG-007
    verification: |
      1. case-run の SKILL.md と references（subagent-protocol.md を含む）、agentdev-git-worktree の references/worktree-operations.md、docs/designs/foundations/multi-host-canonical-model.md の「投影モデルと installer 対象選択」節を読み、投影の編集境界の記述を突き合わせる。
      2. `rg -n "両辺編集|直接編集してかまいません|src 側のみ編集|投影実体は git 管理外|worktree 内 ..opencode/. は空|投影パスへの直接変更は違反" src/common/skills/agentdev-workflow-case-run src/common/skills/agentdev-git-worktree` を実行し、0 件であることを確認する。
      3. IR-016 の実装（repo-agentdev-integrity の rules 配下の ir-016.ts）が copy 投影を skip なしで検査することと、scripts/git-hooks/pre-push が worktree root で全量整合性検査を実行することをコードで確認する。
    pass_criteria: |
      4 点の編集境界が Design と Skill の両方に書き分けられており、手動両辺編集を指示する文、repo-* の直接編集を許す文、copy 投影を git 管理外とする文、worktree 内の `.opencode/` が空であるという記述がジャンクション投影以外にまで拡げられている文が 0 件であること。ジャンクション投影の編集禁止が維持されていること。反例: copy 投影の同一変更内での写し取りを許したことでジャンクション投影の編集禁止が外れている場合、逆に copy 投影の編集を全面禁止したままで原本を変更する Case が worktree から push できなくなる場合は不合格。
  - id: TS-008
    target_item: AG-008
    verification: |
      1. case-run の SKILL.md を読み、通常経路（委譲と結果の受理）が SKILL.md 単体で完結していることと、AG-008 に挙げた項目が SKILL.md にあることを確認する。
      2. case-run の scripts 配下のテスト一式（process-conformance、record-comments、split-routing-pins 等を含む `bun test ./src/common/skills/agentdev-workflow-case-run/scripts/`）を実行する。
      3. 4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree）の SKILL.md と references/ 配下の Markdown について、ファイル数と合計バイト数を読み取りのみで測る（本ドラフト作成時点の実測は 25 ファイル・175,108 B、上限までの余裕は 4,892 B）。OU-001 と OU-002 がそれぞれ自分の変更後に測り、OU-002 が両方の変更を含む最終値を確認する。
    pass_criteria: |
      通常経路が references/ を読まずに SKILL.md で完結し、references/ が例外手順・テンプレート・スキーマに限定されていること。名前で参照されている節名が維持され、全 reference に到達できること。テストが全て合格すること。4 スキルの合計が 25 ファイル以下かつ 180,000 B 以下であること。反例: SKILL.md に harness 固有の語（task の category 名、エージェントの起動ツール名、起動 API、結果の受領に使う harness のツール名）を移している場合、節名の変更で他 skill からの参照が切れている場合、上限を超えている場合は不合格。
    on_failure: |
      fix-and-reverify。上限を超える場合は、移設する内容のうち重複と必須でない記述（詳細例、長大表、既存本文との重複）を刈り込んで上限内に収める。必須規範、禁止事項、停止条件、ゲートは刈り込まない。刈り込んでも収まらない場合は当該 Case を blocked とし、上限条項の改定を req-define の再合意へ戻す（上限条項を勝手に改定しない）。
  - id: TS-009
    target_item: AG-009
    verification: |
      1. parallel-orchestration.md のコンフリクト解消モデル、runtime-execution-model.md の runtime 制御ループの再試行カウンタ、case-auto の Script（wave-gate.ts の投入可否を返す決定的関数と preparation.ts の起動入口）とそのテスト、case-auto の SKILL.md（Level 2 の表と起動入口の呼出し）を読み、上限の値の所有者、判定の実施者、実施回数の数え方を突き合わせる。
      2. 追加した決定的関数のテスト（実施回数 0 で許可、上限未満で許可、上限到達と上限超過で不許可と理由を返す）と起動入口のテストを実行する。
      3. `rg -n "最大2回" src/common/skills/agentdev-workflow-case-auto` を実行し、0 件であることを確認する。
    pass_criteria: |
      case-auto の SKILL.md と references/ に再試行回数の数値が 0 件であり、Level 3 で解消しなければ停止する旨の安全箇条が SKILL.md に残っていること。上限の値が Design に残り、投入可否が Script の決定的関数で判定され、SKILL.md に起動入口の呼出しが書かれていること。実施回数が durable な状態に置かれておらず、再開をまたいで引き継がれていないこと。テストが全て合格すること。反例: 数値が SKILL.md に残る場合、Design から上限の値を失い上限の所有者がいなくなる場合、安全箇条まで削除されている場合、実施回数を Issue コメントなどの durable な記録へ数え始めている場合は不合格。
  - id: TS-010
    target_item: AG-010
    verification: |
      1. `rg -n "REQ-002-00[234]|中断回復パス（REQ-002）|REQ-003-00[1-6]|REQ-003（コンフリクト解消モデルと実行時間観測）|REQ-031-008/030|反復、REQ-031-009|REQ-031-003/025|REQ-031-004、REQ-003|PR ?番号を受|PR 番号を子 task|PR番号/ PR URL|\*\*PR番号\*\*を伴う|REQ-002-002|REQ-003, v2:ADR-0132|REQ-034-013, REQ-031-003|REQ-003-009、REQ-031-017|REQ-011（case-auto 最大自走モード）|REQ-011（完了条件チェックボックス case-close 専任）" docs/designs/commands/case-run.md docs/designs/commands/case-run docs/designs/commands/case-auto.md docs/designs/commands/case-auto docs/designs/commands/case-close.md docs/designs/commands/case-close/references/close-procedures.md docs/designs/workflows/references/delegation-types-and-constraints.md src/common/skills/agentdev-workflow-case-run` を実行し、0 件であることを確認する（RA-009 の実施後に実行する）。あわせて `rg -n "REQ-031-00[34]|REQ-031-025" docs/designs/commands/case-close.md docs/designs/commands/case-close/references/close-procedures.md` を実行し、0 件であることを確認する。
      2. `rg -n "PR ?番号を受|PR 番号を子 task|PR番号/ PR URL|\*\*PR番号\*\*を伴う|REQ-031-008/030|反復、REQ-031-009" docs/designs/commands/case-run.md docs/designs/commands/case-run/references/adversarial-review-insertion.md docs/designs/commands/case-auto/references/task-recovery.md src/common/skills/agentdev-workflow-case-run` を実行し、0 件であることを確認する。
      3. 修正先の要件行（REQ-034-028、REQ-035-004、REQ-034-029、REQ-032-010、REQ-032-011、REQ-034-030、REQ-031-008、REQ-011-018、REQ-032-001）と REQ-032、REQ-034 の各要件書の概要の記述を読み、引用の意味が本文と一致することを確認する。
    pass_criteria: |
      AG-010 に挙げた誤参照が対象のファイルで 0 件で、各修正先の引用が参照先の要件行の本文と意味的に一致していること。completed-pr の受理を PR 番号だけで行う記述が手順 2 の検索語で 0 件であること（最終返却本文の Issue/PR 番号の項は除く）。OU-001 が case-run と case-close の Design と case-run の Skill の修正を完了したあとに、OU-002 が case-auto の Design の修正と全体の最終走査を完了していること。反例: 修正先の要件行が参照の意味を裏付けられない場合、意味を変える書き換えをしている場合、見出しを名前で参照している箇所が切れている場合は不合格。
  - id: TS-011
    target_item: AG-011
    verification: |
      1. case-run の Design と Skill（capture と SSoT のチャネル分離の記述）、case-close の Design（references/close-procedures.md の verify-only closure の QG-4 達成判定）と Skill（references/issue-resolution-and-qg4.md）を読み、検証義務の引き渡し経路を突き合わせる。
      2. real-state.test.ts で、成果物が実在する対象と実変更が残存する対象に再委譲の抑止が返ることを確認する。
    pass_criteria: |
      completed-pr の検証義務の SSoT が PR 本文、verify-only closure の SSoT が Issue コメントであり、一時会話や中間ファイルを経由しないこと。再開時に成果物が実在する対象や実変更が残存する対象を再委譲しないこと。反例: 検証義務を一時会話で引き渡す経路が残る場合、再開時に成果物が実在する対象を再実行する場合は不合格。
  - id: TS-012
    target_item: AG-008
    verification: |
      1. 変更後の worktree を対象に、main root から `bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <worktree root>` を実行する（パスは forward slash 形式）。
      2. `bun run src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts --profile source --json` と `--profile link` を実行する。
      3. repo-agentdev-integrity の lint_skills.ts を当該スクリプトの契約に従う引数で実行する。
      4. `bun test ./src/common/skills/repo-agentdev-integrity/scripts/` と、変更した case-run、case-auto、case-close、agentdev-git-worktree の scripts 配下のテストを実行する。
      5. `bun run src/common/skills/agentdev-traceability/scripts/src/check.ts --root <repo root> --req <REQ 行 ID>` を対象 REQ 行ごとに実行し、自分の操作単位が変更した REQ 行（OU-001 は REQ-031-028〜030、OU-002 は REQ-034-031 と REQ-034-051〜053）の design 対応、実装対応、検証対応が sidecar に登録されていることを確認する。
    pass_criteria: |
      1〜5 のすべてのコマンドが終了コード 0 で完了し、配布依存境界の違反が 0 件であること。配布物の本文に REQ-ID や docs/ 配下のパスが混入していないこと。変更した REQ 行の design 対応、実装対応、検証対応が sidecar に登録されていること。反例: いずれかのコマンドが 0 以外で終了する場合、SKILL.md への移設によって配布物に docs/ 配下のパスやトレーサビリティ情報が入り込んでいる場合、sidecar の登録を欠いている場合は不合格。
  - id: TS-013
    target_item: AG-012
    verification: |
      1. REQ-034-031、case-auto の Design（docs/designs/commands/case-auto.md の「結果状態の4次元集約（REQ-034-031）」節）、case-auto の Skill（references/completion-report.md の結果状態の4次元報告）、records-report.ts を読み、経路 verify の報告を突き合わせる。
      2. records-report.ts と records-report.test.ts に差分がないことを確認する。
    pass_criteria: |
      REQ-034-031 の追記が 1 文であり、REQ、Design、Skill の3者とも、経路 verify の OU では PR 作成と PR マージを非適用として報告し、非適用を未完了に数えないと記述していること。records-report.ts に変更がないこと。非適用を理由に品質ゲートや検証の必須項目を省いていないこと。反例: 4次元報告が経路 verify の OU を未完了として報告する場合、非適用を不合格や warn へ集約している場合、records-report.ts に報告の区分のための変更を加えている場合は不合格。
  - id: TS-014
    target_item: AG-005
    verification: |
      1. real-state.ts の partial の basis 文言と rerunForbidden の注釈が「実行（実装）の再委譲を起こさない」の語で揃っていること、resumePoint と rerunForbidden の値が変わっていないことをコードで確認する。
      2. real-state.test.ts を実行し、実変更残存では再委譲の抑止、commit 済み PR 未作成では commit 済みの回復と再委譲の抑止、PR 実在では成果回収と再委譲の抑止が返ることを確認する。
      3. real-state.ts の文言を固定する新しいテストが追加されていないことを確認する（テストは resumePoint と rerunForbidden の値だけを検査する）。
    pass_criteria: |
      partial の basis 文言と rerunForbidden の注釈が「実行（実装）の再委譲を起こさない」を含み、再開点の区分と再委譲の抑止の値が変わっていないこと。テストが全て合格すること。反例: partial の対象について実行の再委譲を許すように分類を変えている場合、文言を固定する新しいテストを追加している場合は不合格。


# realization_actions: 実現面の変更方針
realization_actions:
  - id: RA-001
    concern: verify-only closure の必須3検査の統一と、リポジトリ固有の docs-check 義務の置き場所
    responsibility: |
      case-run の Skill（references/delegation-and-result.md の verify-only closure の節）と case-close の Design（docs/designs/commands/case-close/references/close-procedures.md）は、現行どおり runtime-unresolved-reference 検査（IR-055）を含む必須3検査を記述する。AGENTS.md の機械強制の節に、verify-only closure の SSoT コメントへ全量整合性チェック（docs-check）の結果を記録する旨の 1 文を追加する。
    ownership_hints:
      - AGENTS.md（機械強制の節）
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md（verify-only closure の検証実行と SSoT コメント記録）
      - docs/designs/commands/case-close/references/close-procedures.md（verify-only closure の QG-4 達成判定。変更しない）
    intent: |
      REQ-031-028 の修正に合わせて、Design と Skill がすでに採用している runtime-unresolved-reference 検査を正とする。docs-check を必須3検査から外すことで SSoT コメントへの全量整合性チェック結果の記録が失われないよう、その義務はリポジトリ固有の文章（AGENTS.md）へ 1 文で置く。AGENTS.md の最上位制約と既存のゲートは変えない。「pre-push が発火しないことがある」ことを理由には書かず、義務そのものを書く。
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-002
    concern: completed-pr の受理確認と完了経路の Skill 本文への反映
    responsibility: |
      agentdev-workflow-case-run の SKILL.md（Result 契約と3点ゲート、STEP-S5 の受理手順、最終返却本文のサマリ上限）と references/delegation-and-result.md、references/delegation-prompt-construction.md が、completed-pr の受理時に PR の実在を読み取り専用で確認すること、確認できない場合は受理しないこと、完了経路（pr / verify）を result 契約、委譲契約必須要約、最終返却本文の八項目（項目名と順序は変えず Issue/PR 番号の項に併記）に書くこと、経路 `verify` の completed-pr を SSoT コメントを必須項目として受理することを記述する。完了経路も PR URL もない応答は不足として受理しない。PR 番号だけで完了条件を受け取る記述は、commit hash と PR URL（経路 `verify` の場合は SSoT コメント）へ改める。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/SKILL.md（Result 契約と3点ゲート、STEP-S5、最終返却本文のサマリ上限）
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md（verify-only closure の節。STEP-S5-1 の受理手順は RA-007 の移設後に SKILL.md にある）
      - src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md（委譲契約必須要約）
    intent: |
      durable state の確認は、委譲応答の PR URL と実状態の照合として行う。PR を探すための検索へのフォールバック（委譲プロンプトで禁じている探索）は使わない。確認には取得不能を含め、取得不能を不存在の証拠にしない。完了経路は lifecycle-state-machine.md が定める属性を使い、検証義務は PR 本文または SSoT コメントで引き渡す。
    verification_refs: ["TS-002", "TS-003"]
    source_items: ["AG-002", "AG-003", "AG-010", "AG-011"]
  - id: RA-003
    concern: 委譲の起動失敗・異常終了時の扱いの、durable state による状態分類への置き換え
    responsibility: |
      agentdev-workflow-case-run の references/delegation-and-result.md（委譲起動不能時の事前判定経路と異常終了時事後処理）が、委譲の起動消失・起動失敗・異常終了・応答途絶を実装完了・検証未完了として一括に扱う規定を廃止し、再開点の5区分（実行未試行 untried、実変更残存 partial、成果物実在 completed-saved、観測不能・帰属不明 result-unknown、後続不能確定 failed。いずれも real-state.ts の ResumePointKind の値）と判定順序、各区分の次の処理を記述する。列挙には、観測不能と稼働中の枠保持、独立照合済みの子完了の維持、Issue closed の個別照合、帰属を確認できない対象の分類からの除外、PR 実在と確定記録の矛盾、成果物実在の回収、確定記録のある対象の再委譲と回復代行の禁止、実変更残存、実行未試行を含め、case-auto の Design（references/task-recovery.md の中断検知と状態分類）と同じ順序で並べる。case-run の Design の委譲フェーズも同じ分類へ更新する。委譲起動不能の確定条件は case-auto の Design の委譲起動不能時の扱いが所有する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md（委譲起動不能時の事前判定経路と異常終了時事後処理）
      - docs/designs/commands/case-run.md（実行担当サブエージェント委譲フェーズ）
      - src/common/skills/agentdev-workflow-case-auto/scripts 配下の real-state.ts（再開点決定。区分と順序の参照先）
    intent: |
      分類の決定的な実装は real-state.ts の再開点決定を正とし、Skill は AG-004 の区分名（ResumePointKind の値に対応付ける）と判定順序を使う。実行中と観測不能の対象は再起動せず、確定記録のある対象は回復代行も再委譲もしない。新しい結果状態と新しいゲートを追加しない。
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-004
    concern: 状態別回復における検証の実施主体の分離
    responsibility: |
      agentdev-workflow-case-run の references/delegation-and-result.md（case-auto 子 task 中断回復プロトコル）が、未コミット変更残存の回復で親は git status による変更ファイルの集合の取得と作業意図整合の判断に限ること、差分の読取と Issue の完了条件の各検証項目の検証を書き込み禁止の検証委譲（gate_check 型）1 回で行うこと、テスト実行に伴う一時資材の作成と利用を委譲時最小契約の副作用境界に具体名で列挙して許可すること、整合の判断と検証の両方が成立した場合にだけ親が commit・push・PR 作成を代行すること、検証が不成立なら blocked として SSoT コメントに記録すること、作業意図と整合しないか帰属を確認できない場合は blocked として確定させず観測不能・帰属不明として扱うことを記述する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md（case-auto 子 task 中断回復プロトコル）
    intent: |
      親の直接の調査は一〜二回の軽量な状態確認コマンドに限る（REQ-125-009）。検証委譲は既存の gate_check 型を使い、新しい委譲型を追加しない。検証が不成立なら blocked とし、再開時は修復確認後に実行を再委譲する。Script の文言の変更は RA-012 が担う。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-005
    concern: commit 済み PR 未作成の代行完了と、PR 実在時の成果回収の Skill 本文への反映
    responsibility: |
      agentdev-workflow-case-run の references/delegation-and-result.md の case-auto 子 task 中断回復プロトコルが、commit 済み PR 未作成の代行完了（追従、push、PR 作成、PR 本文への回復代行の記録、PR の URL と commit hash を伴う completed-pr、case-close 合流。commit の帰属が確認できる場合に限る）と PR 実在時の再実行禁止と成果回収を記述する。状態表 (a)(b)(c) は、PR が実在せず確定記録もない対象の下位分類として接続する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md（case-auto 子 task 中断回復プロトコル）
    intent: |
      PR 本文への回復代行の記録は、completed-pr の SSoT が PR 本文であることに合わせた記録であり、新しい記録チャネルは追加しない。Script 側の再開点の値の確認は RA-012 が担う。
    verification_refs: ["TS-006"]
    source_items: ["AG-006", "AG-011"]
  - id: RA-006
    concern: 投影の編集境界の Skill 本文への反映
    responsibility: |
      agentdev-workflow-case-run の SKILL.md（「driver サブエージェント引き継ぎプロンプト制約」節の source と projection の手動両辺編集の指示と worktree 内の `.opencode/` が空であるという記述、STEP-S3-5 の `.opencode/` 投影パスへの直接変更を違反とする記述）と references/subagent-protocol.md（両辺編集の指示と worktree 内の `.opencode/` が空であるという記述、プロンプトテンプレート断片にある repo-* の worktree での直接編集を許す文）、agentdev-git-worktree の references/worktree-operations.md（src 側のみ編集と投影実体の git 管理外の記述）が、AG-007 の 4 点の編集境界を記述する。手動両辺編集を指示する文、repo-* は worktree でも直接編集できるとする文、投影実体を git 管理外とする文を除去する。`.opencode/` が空であるという記述はジャンクション投影に限って空であることを示し、copy 投影（.opencode/skills/repo-agentdev-integrity）は worktree にも実在することを書く。投影パスへの直接変更を違反とする記述は、ジャンクション投影への直接変更と copy 投影の独自の編集に限る。新しい記述に「両辺編集」という語は使わない。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/SKILL.md（driver サブエージェント引き継ぎプロンプト制約、STEP-S3-5 配布依存境界の事前委譲 gate）
      - src/common/skills/agentdev-workflow-case-run/references/subagent-protocol.md
      - src/common/skills/agentdev-git-worktree/references/worktree-operations.md（標準運用と git 操作の前置確認）
    intent: |
      2 種類の投影（ジャンクション投影と copy 投影）で書き分ける。copy 投影は git 管理の実ディレクトリであり、原本と同一内容を同じ変更内で写し取る（全量整合性検査の pre-push が worktree root で IR-016 を検査するため）。
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-007
    concern: case-run の通常経路の SKILL.md 単体への完結
    responsibility: |
      agentdev-workflow-case-run の SKILL.md が通常経路（委譲と結果の受理）を単体で完結させる。references/delegation-and-result.md、references/delegation-prompt-construction.md、references/harness-delegation.md、references/capture-boundaries.md は例外手順、テンプレート、スキーマに限定する。case-run の scripts 配下のテスト（process-conformance、record-comments、split-routing-pins）を移設に合わせて更新する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/SKILL.md
      - src/common/skills/agentdev-workflow-case-run/references 配下（delegation-and-result.md、delegation-prompt-construction.md、harness-delegation.md、capture-boundaries.md）
      - src/common/skills/agentdev-workflow-case-run/scripts 配下のテスト（process-conformance.test.ts、record-comments.test.ts、split-routing-pins.test.ts）
    intent: |
      節名の維持、テストが固定する語句、全 reference の到達性を守る。harness 固有の語（task の category 名、エージェントの起動ツール名、起動 API、結果の受領に使う harness のツール名（background_output など））は SKILL.md へ移さない。AgentDevFlow の Custom Tool 名（agentdev_gh など）は harness 固有の語に含めない。文言を固定する新しいテストは追加しない（DEC-080 決定1）。4 スキルのファイル数とサイズの上限（25 ファイル・180,000 B）は改定しない。本ドラフト作成時点の実測は 25 ファイル・175,108 B（case-run 70,864 B、agentdev-git-worktree 40,093 B、case-close 37,016 B、case-auto 27,135 B）であり、上限までの余裕は 4,892 B しかない。移設に伴う追記は、SKILL.md 内の重複（参照先表と See Also の重複、STEP-S5 への移設後に「Result 契約と3点ゲート」節と重複する受理手順の記述）と references の詳細例・長大表を除いて賄い、各操作単位が自分の変更後に TS-008 の測定で確認する。
    verification_refs: ["TS-008", "TS-012"]
    source_items: ["AG-008"]
  - id: RA-008
    concern: Level 2 再委譲の投入可否を返す Script の決定的関数
    responsibility: |
      agentdev-workflow-case-auto の scripts 配下の wave-gate.ts に、Level 2 の再委譲の投入可否を返す決定的関数を追加する（再委譲の上限回数の定数、実施回数の入力、可否と理由の返却。既存のゲート関数と同じ純関数）。SKILL.md から呼び出すための起動入口を preparation.ts の部分コマンドとして置く（`plan` と同じ形式）。実施回数は当該実行内のローカルな再試行カウンタで数え、durable な状態には置かない。関数と起動入口のテストを追加する。SKILL.md は起動入口の呼出しと停止条件だけを書く。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-auto/scripts 配下の wave-gate.ts と preparation.ts
      - src/common/skills/agentdev-workflow-case-auto/scripts 配下のテスト（wave-gate.test.ts、preparation.test.ts）
      - src/common/skills/agentdev-workflow-case-auto/SKILL.md（Level 2 の表と STEP-7）
    intent: |
      上限の値の所有者は並列 orchestration の Design。再試行カウンタは runtime 制御ループのローカルな一時状態であり、durable な状態には含めない。SKILL.md 本文から再試行回数の数値を除き、Level 3 で解消しなければ停止する旨の安全箇条は残す。
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]
  - id: RA-009
    concern: 実行コアの Design に残る誤った要件参照の修正
    responsibility: |
      OU-001 は、docs/designs/commands/case-run.md（委譲契約の起動方法のノートと test-fix ループの参照、See Also の REQ-011 の記述）、docs/designs/commands/case-run/references 配下（adversarial-review-insertion.md の result 処理で受け取る PR 番号、gate-semantics.md の起動手段と runtime workspace の責務の参照、case-run-execution-adapter.md の起動手段と runtime workspace の責務の参照と See Also の REQ-011 の記述、traceability-usage.md と parallel-and-observability.md の test-fix ループの参照、parallel-and-observability.md の L2 タイムスタンプ計測の参照）、docs/designs/commands/case-close/references/close-procedures.md（コンフリクト解消の Level、squash merge 後のローカル先行 commit 検出、コンフリクト解消 rebase パスの参照）、docs/designs/commands/case-close.md（See Also の REQ-003 と REQ-011 の記述）、docs/designs/workflows/references/delegation-types-and-constraints.md（委譲起動不能時の扱いと起動手段の配置の参照）の誤った要件参照を、AG-010 の対応で修正する。OU-002 は、docs/designs/commands/case-auto.md（委譲工程の実行、対象外、起動方法のノート、See Also の REQ-003 の記述）と docs/designs/commands/case-auto/references/parallel-orchestration.md（並列判定の記述の参照）と docs/designs/commands/case-auto/references/observability-and-commit-scope.md（L2 タイムスタンプ計測の記述の参照）の誤った要件参照を修正する。task-recovery.md、delegation-fallback.md、case-run.md の委譲フェーズと停止状態、parallel-orchestration.md のコンフリクト解消モデルの見出し、case-auto.md の子 task 中断回復パスの見出しの参照は artifact_actions（ACT-DESIGN-001、ACT-DESIGN-002、ACT-DESIGN-003、ACT-DESIGN-006、ACT-DESIGN-007、ACT-DESIGN-009）の適用で修正する。
    ownership_hints:
      - OU-001 が担う docs/designs/commands/case-run.md（委譲契約）と docs/designs/commands/case-run/references 配下（adversarial-review-insertion.md、gate-semantics.md、case-run-execution-adapter.md、traceability-usage.md、parallel-and-observability.md）
      - OU-001 が担う docs/designs/commands/case-close/references/close-procedures.md（Epic Wave クローズと単一 Issue クローズ）と docs/designs/commands/case-close.md（See Also）、docs/designs/workflows/references/delegation-types-and-constraints.md
      - OU-002 が担う docs/designs/commands/case-auto.md と docs/designs/commands/case-auto/references/parallel-orchestration.md（並列判定の記述）と docs/designs/commands/case-auto/references/observability-and-commit-scope.md（L2 タイムスタンプ計測の記述）
    intent: |
      意味を変えない機械的な参照修正として扱う。修正先の要件行の本文と意味が一致することを確認してから修正する。見出しの変更は、その見出しを名前で参照している箇所がないことを確認してから行う。
    verification_refs: ["TS-010"]
    source_items: ["AG-010"]
  - id: RA-010
    concern: 変更した要件行のトレーサビリティ対応の登録
    responsibility: |
      各操作単位は、自分の実装が実体を作った段階で、変更した要件行の実装対応と検証対応を traceability の sidecar へ追加する（OU-001 は REQ-031-028〜030、OU-002 は REQ-034-031 と REQ-034-051〜053）。Design の ADF-COVERS 宣言の追随は case-open の手順 3 が Definition Package の構成要素として担うため、実装側では重複して付与しない。
    ownership_hints:
      - traceability 配下の agentdev-workflow-case-auto.yaml（real-state.ts、wave-gate.ts、preparation.ts、references/completion-report.md の登録エントリ）
      - traceability 配下の agentdev-workflow-case-run.yaml（SKILL.md と delegation-and-result.md の登録エントリ）
    intent: |
      実装対応と検証対応は、実体ができた時点で各操作単位が登録する。既存の ADF-COVERS 宣言と traceability の保証を緩めない。登録の確認は agentdev-traceability の check で行う。
    verification_refs: ["TS-012"]
    source_items: ["AG-005", "AG-006", "AG-009", "AG-012"]
  - id: RA-011
    concern: 完了経路 verify の4次元報告
    responsibility: |
      agentdev-workflow-case-auto の references/completion-report.md（結果状態の4次元報告）が、経路 `verify` の OU は PR 作成と PR マージを非適用として報告し、非適用を未完了に数えないことを記述する。scripts 配下の records-report.ts は変更しない（完了経路や PR 作成・PR マージの区分を組むコードを持たないため）。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-auto/references/completion-report.md（結果状態の4次元報告）
    intent: |
      非適用は報告の区分としてのみ使い、品質ゲートや検証の必須項目を減らさない。REQ-034-031 と case-auto の Design への反映は artifact_actions（ACT-REQ-004、ACT-DESIGN-005）が担う。
    verification_refs: ["TS-013"]
    source_items: ["AG-012"]
  - id: RA-012
    concern: real-state.ts の再開点決定の文言の狭義化と値の維持
    responsibility: |
      agentdev-workflow-case-auto の scripts 配下の real-state.ts は、partial の basis 文言と rerunForbidden の注釈（true の対象を新規委譲してはならない）を「実行（実装）の再委譲を起こさない」の語へ狭め、resumePoint と rerunForbidden の値は変えない。判定順序と5区分は変えない。文言を固定する新しいテストは追加しない。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-auto/scripts 配下の real-state.ts と real-state.test.ts
    intent: |
      Design と Skill の状態分類は real-state.ts を正とするため、Script 側は文言の狭義化だけを行い、分類の実装を変えない。検証委譲が書き込み禁止であることは、Script の再委譲の抑止と矛盾しない。
    verification_refs: ["TS-014"]
    source_items: ["AG-005", "AG-006"]
  - id: RA-013
    concern: 停止理由分類の「未コミット変更の帰属不明」の行の実行結果状態の更新
    responsibility: |
      docs/designs/commands/case-auto/references/parallel-orchestration.md の停止理由分類にある「未コミット変更の帰属不明」の行は、実行結果状態を blocked から、観測不能・帰属不明として扱い Issue に blocked の確定記録を残さない旨へ更新する（ACT-DESIGN-008 の適用）。分類の値域、利用者判断の要否、再開入口は変えない。
    ownership_hints:
      - docs/designs/commands/case-auto/references/parallel-orchestration.md（停止理由分類）
    intent: |
      停止理由分類は停止報告の単一原本であり、子 task 中断回復の手順（AG-005）と同じ扱いに揃える。新しい分類は追加しない。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]


# review_dispositions: 採否判断（covered / rejected 等）の記録
review_dispositions:
  - id: RD-001
    source_ru: RU-0350
    source_item: 対象/F-01
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      委譲結果 4 状態と状態別必須項目の完全化と completed-pr 誤受理の防止を AG-002、AG-003 として要件化し、REQ-031-029 の更新へ反映した。
    evidence:
      path: docs/requirements/REQ-031.md
      section: 要件（REQ-031-029）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0350
    source_item: 対象/F-02
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      一括の扱いの廃止と durable state による状態分類を AG-004〜AG-006 として要件化し、REQ-031-030 の更新と REQ-034-051〜053 の追加へ反映した。
    evidence:
      path: docs/requirements/REQ-031.md
      section: 要件（REQ-031-030）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0350
    source_item: 対象/F-03
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      必須3検査の統一を AG-001 として要件化し、REQ-031-028 の更新と RA-001 へ反映した。
    evidence:
      path: docs/requirements/REQ-031.md
      section: 要件（REQ-031-028）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0350
    source_item: 対象/F-04
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      投影の編集境界の書き分けを AG-007 として要件化し、ACT-DESIGN-004 と RA-006 へ反映した。
    evidence:
      path: docs/designs/foundations/multi-host-canonical-model.md
      section: 投影モデルと installer 対象選択
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0350
    source_item: 対象/F-05
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      通常経路の SKILL.md 単体での完結を AG-008 として要件化し、RA-007 と TS-008 へ反映した。上限条項は改定しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/SKILL.md
      section: STEP 表（STEP-S4、STEP-S5 の references への委譲）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0350
    source_item: 対象/F-06
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      再試行回数の Script への移設を AG-009 として要件化し、ACT-DESIGN-003 と RA-008 へ反映した。
    evidence:
      path: docs/designs/commands/case-auto/references/parallel-orchestration.md
      section: コンフリクト解消モデル（3レベルエスカレーション）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0350
    source_item: 対象/工程間接続
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      検証義務の引き渡しと再開時の二重実行防止について、現行契約に必須の矛盾はないことを確認し、AG-011 と TS-011 として保持した。新たな契約は追加しない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      section: verify-only closure の検証実行と SSoT コメント記録
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0350
    source_item: 要件化の方向/F-03（REQ の妥当性確認と一体統一）
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      REQ-031-028 の docs-check が REQ-010-001 と現行 Design に反することを確認し、REQ・Design・Skill を一式で統一する方針を AG-001 と CR-001 として確定した。
    evidence:
      path: docs/requirements/REQ-010.md
      section: 要件（REQ-010-001）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0350
    source_item: 要件化の方向/F-05（サイズ・ファイル数上限の方針決定）
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      上限条項は改定せず、現行の上限内で移設と重複の除去によって収める方針を AG-008 と CR-007 として確定した。REQ-125 の行は変更しない。
    evidence:
      path: docs/requirements/REQ-125.md
      section: 要件（REQ-125-024）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0350
    source_item: 要件化の方向/F-04（同期義務と編集禁止境界の区別）
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      自己ホスト開発における原本と投影の同期義務と、利用プロジェクトおよび作業用 worktree における編集禁止境界を混同しない記述を AG-007 と CR-005 として確定した。
    evidence:
      path: docs/designs/integrity/rules/IR-016-source-projection-integrity.md
      section: "IR-016: Source/projection 整合性"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0350
    source_item: 決定的受け入れ条件/1（F-01〜F-06 の統一）
    disposition: covered
    reason_code: covered_by_test_strategy
    reason: |
      F-01〜F-06 と工程間接続を AG-001〜AG-012 として要件化し、対応する検証を TS-001〜TS-014 として定義した。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0350
    source_item: 決定的受け入れ条件/2（入力状態ごとの処理の一意判定）
    disposition: covered
    reason_code: covered_by_test_strategy
    reason: |
      通常終了、異常終了、起動不能、中断、再開、verify-only closure の各入力状態に対する処理を AG-002〜AG-006、AG-011、AG-012 として一意に定め、TS-002〜TS-006、TS-011、TS-013、TS-014 で検証する。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0350
    source_item: 決定的受け入れ条件/3（整合性検査とテストの通過）
    disposition: covered
    reason_code: covered_by_test_strategy
    reason: |
      既存の整合性検査と関連テストが終了コード 0 で通過することを TS-012 として定義した。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/cli.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0350
    source_item: 対象外/1（抜本的リファクタリング）
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      1 Issue と複数委譲の関係の再定義、ワークフロー制御の Script への全面移管、工程省略、スキル構成再編は行わない。本ドラフトは現行契約の整合の是正に限定する。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0350
    source_item: 対象外/2（品質ゲート等の緩和）
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      品質ゲート、独立検証、HITL 承認境界は緩和しない。docs-check の義務は AGENTS.md へ移して維持する。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0350
    source_item: 対象外/3（実行コア以外のスキル監査・配布境界の欠番履歴整理）
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      RU-0351 が担当する。本ドラフトでは対象 7 スキルと関連 REQ・Design のみを扱う。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0350
    source_item: 対象外/4（再発防止検査と文言固定テスト是正）
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      RU-0352 が担当する。本ドラフトでは文言を固定する新しいテストは追加せず、決定的関数と起動入口に必要なテストだけを追加する。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0350
    source_item: 正規所有者とアンカー/REQ-125（上限・本文規律の要件行）
    disposition: covered
    reason_code: already_satisfied
    reason: |
      REQ-125-015、REQ-125-023、REQ-125-024、REQ-125-026、REQ-125-030 は変更しない。AG-008、AG-009 で現行の要件行に合わせて是正する。
    evidence:
      path: docs/requirements/REQ-125.md
      section: 要件（REQ-125-023、REQ-125-024）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0350
    source_item: 正規所有者とアンカー/REQ-010（REQ-010-001）
    disposition: covered
    reason_code: already_satisfied
    reason: |
      REQ-010-001（docs-check は本体リポジトリ専用）は変更しない。AG-001 でその専門性を保ったまま AGENTS.md へ義務を置く。
    evidence:
      path: docs/requirements/REQ-010.md
      section: 要件（REQ-010-001）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0350
    source_item: 正規所有者とアンカー/対象スキルのうち case-close、quality-gates、issue-management、adversarial-review
    disposition: covered
    reason_code: covered_by_test_strategy
    reason: |
      case-close の Design（docs/designs/commands/case-close/references/close-procedures.md）と Skill（references/issue-resolution-and-qg4.md）は verify-only closure の必須3検査と検証義務の引き渡しの記述を持ち、Design の誤った要件参照の修正（RA-009）以外は変更しない。TS-001 と TS-011 が、req-define の修正後も REQ-031-028 と case-run の Design・Skill と整合していることを読取で確認する。quality-gates、issue-management、adversarial-review は変更対象に含めない（adversarial-review の Design の PR 番号の記述だけを RA-009 で修正する）。旧規定の語句の残存は、対象を定めた走査（TS-001、TS-004、TS-007、TS-009）で検証する。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0350
    source_item: 依存関係
    disposition: not_applicable
    reason_code: informational
    reason: |
      依存先の RU-0349 の修正は main に統合済みである。後続の RU-0352 の前提となる点は本ドラフトの範囲外である。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0350
    source_item: Source Summary
    disposition: not_applicable
    reason_code: history_only
    reason: |
      起票の背景の記録であり、要件ではない。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0350
    source_item: 目的
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      実行コア 7 スキルと関連 REQ・Decision・Design の仕様不整合（F-01〜F-06）の解消、および全ての終了状態で次の処理が一意に判断できる状態の確立という目的は、AG-001〜AG-012、REQ-031-028〜030 の更新、REQ-034-051〜053 の追加、REQ-034-031 の追記、Design 9 節（6 文書）の更新と TS-001〜TS-014 によって満たす。優先度と先行修正計画の位置づけは、結果契約と case-run を先に行う OU-001 に親ループの回復と実行制御の OU-002 を依存させる直列構成に反映した。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-024
    source_ru: RU-0350
    source_item: 正規所有者とアンカー/REQ-031（REQ-031-028、REQ-031-029、REQ-031-030、REQ-031-033）
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      REQ-031-028〜030 は ACT-REQ-001 で更新する。REQ-031-033（委譲起動手段が制限された harness での起動不能時経路）は変更せず、case-run の Design の該当する記述も現状を保つ（ACT-DESIGN-001 の内容に含む）。
    evidence:
      path: docs/requirements/REQ-031.md
      section: 要件（REQ-031-028〜030）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-025
    source_ru: RU-0350
    source_item: 正規所有者とアンカー/Design（gate-semantics.md、case-auto/、case-close/）
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      gate-semantics.md の verify-only closure の必須3検査の記述は現行のままとし、REQ-031-028 を Design に合わせて更新する（AG-001、TS-001）。docs/designs/commands/case-run.md は ACT-DESIGN-001 と ACT-DESIGN-007、docs/designs/commands/case-auto/references/task-recovery.md は ACT-DESIGN-002、docs/designs/commands/case-auto/references/parallel-orchestration.md は ACT-DESIGN-003 と ACT-DESIGN-008、docs/designs/commands/case-auto/references/delegation-fallback.md は ACT-DESIGN-006、docs/designs/commands/case-auto.md は ACT-DESIGN-005 と ACT-DESIGN-009、docs/designs/foundations/multi-host-canonical-model.md は ACT-DESIGN-004 で更新する。ACT-DESIGN-003 と ACT-DESIGN-009 は節の見出しを変更するため、組立証拠は上位の節を組立対象にして記録し、target_area は置換対象の節の現行の見出しを示す。case-close の Design は誤った要件参照の修正（RA-009）以外は変更しない。
    evidence:
      path: docs/designs/commands/case-run/references/gate-semantics.md
      section: verify-only closure の検証実行と SSoT コメント記録工程
      checked_at_commit: null
    related_removed_items: []
  - id: RD-026
    source_ru: RU-0350
    source_item: 正規所有者とアンカー/対象スキルのうち case-auto、case-run、git-worktree
    disposition: covered
    reason_code: covered_by_agreed_items
    reason: |
      agentdev-workflow-case-run は RA-001〜RA-007、agentdev-workflow-case-auto は RA-008、RA-011、RA-012、agentdev-git-worktree は RA-006、停止理由分類の Design の行は RA-013 が変更を担う。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-027
    source_item: "対論型レビュー（agentdev-adversarial-review）の STEP-8 での呼出（独立 2 系統の Reviewer）"
    disposition: covered
    reason_code: review_findings_reflected
    reason: |
      対論型レビューを独立 2 系統の Reviewer で呼び出し、10 件と 8 件の指摘を受けた。全件を採用してドラフトへ反映した。うち利用者の判断を要する 3 件（帰属を確認できない未コミット変更の扱い、委譲起動不能の確定条件の置き場所、完了経路 verify の4次元報告の反映範囲）は、利用者から書面で委任を受けた監督が代理で回答し、CR-011〜CR-013 に記録した。未解決のユーザー判断事項はない。
      その後の保存前監査でも同じ 2 系統の Reviewer を呼び出した。第 2 ラウンドは 22 件（論理系 9 件、検証性系 13 件。BLOCKER なし）を受け、全件を反映した。主な反映は、再開点の列挙を case-auto の Script の判定順序と同じ順序に揃え、帰属を確認できない対象を分類から除外したこと（ACT-DESIGN-002、AG-005、AG-006）、Design の更新範囲を case-run の停止状態と並列 orchestration の停止理由分類へ広げたこと（ACT-DESIGN-007、ACT-DESIGN-008）、Script の文言の変更を実現操作へ分離したこと（RA-012）、Phase 2 の呼称を stage 3 へ合わせたこと（CR-015）である。第 3 ラウンドは BLOCKER がなく、残った指摘 10 件はすべて反映した。主な反映は、case-run の Design の委譲フェーズの要約を Script と同じ順序に並べ替え、検証手順が照合する箇所を具体的に示したこと（ACT-DESIGN-001、TS-004）、所有者のいなかった誤参照に操作を割り当てたこと（ACT-DESIGN-009、RA-009）、見出しの参照修正を上位の節を組立対象とする操作へ移したこと（ACT-DESIGN-003）、委譲起動不能の状態をほかの状態と同じ階層に置いたこと（ACT-DESIGN-001）、投影の編集境界の編集対象を src/ 配下に修正したこと（AG-007、ACT-DESIGN-004）である。誤参照の修正対象は AG-010 に挙げた参照に限り、それ以外はこの Definition の対象外とする。
      第 4 ラウンドは変更点だけを対象に同じ 2 系統で確認し、BLOCKER 1 件、MAJOR 1 件、MINOR 13 件を受けた。BLOCKER（節の見出しを変更する 2 操作で、組立対象とした上位の節が Design 保存での置換範囲と食い違う点）は、target_area を置換対象の節の現行の見出しへ戻し、組立証拠だけを上位の節から取る形へ修正した（ACT-DESIGN-003、ACT-DESIGN-009、RD-025）。MAJOR（case-run の Design の委譲フェーズの要約に Issue closed の照合が抜けている点）は要約へ補い、検証手順の点名列と Skill への指示へも加えた（ACT-DESIGN-001、TS-004、RA-003）。MINOR のうち次を採用した。再委譲上限による停止条件と case-run の See Also の置換先（REQ-034）を AG-010 に明記すること、Skill 側で PR 番号だけで受け取る記述を RA-002 に指示すること、状態表 (a)(b)(c) の接続を RA-005 に指示すること、ResumePointKind を読んでからテストを実行する手順を TS-004 に加えること、TS-010 に case-close の Design の残存参照の検査を加えて合格条件の文言を正確にすること、RD-025 を文書ごとの操作の対応へ書き換えること、手編集で修正する Design の文書を操作単位の target_design に加えること。4 状態と完了経路 `verify` の字下げを変える指摘は、原文の字下げの規約（1 段下ごとに 1 空白）に沿っており、既存行の書式を変えることは合意範囲を超えるため採用しなかった。正規成果物への重要変更の事前通知は第 1 ラウンドの反映後に、第 2〜4 ラウンドで追加した変更の差分の通知はドラフト保存より先に、実行出力へ提示した。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []

# assembly_evidence: 局所修正・追記の組立検査証拠。optional soft-contract
assembly_evidence:
  - target_file: "docs/requirements/REQ-031.md"
    target_content_sha256: "bed1de09264b14eae3cb476661b9435437163e9c34f7ad744e5ec926ca194b26"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "1dc31617652d1fc72ce92b5f09c7bf2896ae37ca91ac4989e09e25cb282c3e22"
      new_text_sha256: "c68244e3ac85ee23bad2c671e51cd15eefcfeb3aec2f3a4418acd22003e6ec63"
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
    executed_at: "2026-12-18T03:20:27.094Z"
  - target_file: "docs/requirements/REQ-031.md"
    target_content_sha256: "bed1de09264b14eae3cb476661b9435437163e9c34f7ad744e5ec926ca194b26"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "564adb23e41f494333d2fc1d6ccb8953e17999f9d7001b7d096b30c512263525"
      new_text_sha256: "a6058499e0cfca5e7eb9511c73e96b54637336b7eb1145b1b71d2cd7fd04f3a6"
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
    executed_at: "2026-12-18T03:20:27.099Z"
  - target_file: "docs/requirements/REQ-031.md"
    target_content_sha256: "bed1de09264b14eae3cb476661b9435437163e9c34f7ad744e5ec926ca194b26"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "02190e83c32a2babbc9901c4edf933088a1f75c7c36f7d9cea3e083ebcb93223"
      new_text_sha256: "3556c153b3160dbdfba9aede0e0733e0345c80956b1d70694dcfda7752e50202"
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
    executed_at: "2026-12-18T03:20:27.100Z"
  - target_file: "docs/requirements/REQ-031.md"
    target_content_sha256: "bed1de09264b14eae3cb476661b9435437163e9c34f7ad744e5ec926ca194b26"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "63741599fc6843323c60b517778cfaa7a0da2469ef252c105e29021adde87cfa"
      new_text_sha256: "121f81fadbfd5cada2b052636a0b9be4f83767a91d4b212eac03dfbe7c449194"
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
    executed_at: "2026-12-18T03:20:27.101Z"
  - target_file: "docs/requirements/REQ-031.md"
    target_content_sha256: "bed1de09264b14eae3cb476661b9435437163e9c34f7ad744e5ec926ca194b26"
    check_scope:
      heading: "## 適用範囲"
      start_line: 56
      end_line: 60
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4f8fcb0f6dc0c193e2eb70c3377edb2b70475593b6a93532e2534ddea8ad2fae"
      new_text_sha256: "d964918150e47dfb50298f9a97b89af038042ae72c4edb740cb1eae12f5a9c04"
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
    executed_at: "2026-12-18T03:20:27.107Z"
  - target_file: "docs/requirements/REQ-034.md"
    target_content_sha256: "0b28c416a366bfc415c0494bea87bda66e9023329e2e8bcacc5093535996ed5a"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 67
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "c4d23d2d6cf274aaa5da44308df4a69135d7ff14ed548f8154e972d2b880e9b0"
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
    executed_at: "2026-12-18T03:20:27.109Z"
  - target_file: "docs/requirements/REQ-034.md"
    target_content_sha256: "0b28c416a366bfc415c0494bea87bda66e9023329e2e8bcacc5093535996ed5a"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 67
    execution_conditions:
      operation: "replace"
      old_text_sha256: "99cbfa148b1a8e1e8dd2cc2badb3b669eda2752cff1c039b962c23a9dc65b2dd"
      new_text_sha256: "7cdb028c13f8a5e631171cf0b9bf3ecce8b2447d5d393a89367c74748841b7f5"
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
    executed_at: "2026-12-18T03:20:27.110Z"
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "f48f1633e2962d197c6d2c94e99d8036010839ba070cd941b5cf094840b08f6f"
    check_scope:
      heading: "### 実行担当サブエージェント委譲フェーズ"
      start_line: 97
      end_line: 113
    execution_conditions:
      operation: "replace"
      old_text_sha256: "623f5c236c4371a8ba33526832d3b8fa34008087c270cb616c457b14fc8fd9f7"
      new_text_sha256: "ac9a06454752f500ad80f8bea71d5059864ecb47eb80a6085871270df49db815"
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
    executed_at: "2026-12-18T03:20:27.113Z"
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "f48f1633e2962d197c6d2c94e99d8036010839ba070cd941b5cf094840b08f6f"
    check_scope:
      heading: "### 実行担当サブエージェント委譲フェーズ"
      start_line: 97
      end_line: 113
    execution_conditions:
      operation: "replace"
      old_text_sha256: "43c5240e22e0ef20f02685df84945d46073af5885448fbed5e3001d5e76aa07a"
      new_text_sha256: "53312ff554d573efebfb40fce3c8ba7bcefdc2a89796c9f699631376edfe7d8f"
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
    executed_at: "2026-12-18T03:20:27.115Z"
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "f48f1633e2962d197c6d2c94e99d8036010839ba070cd941b5cf094840b08f6f"
    check_scope:
      heading: "### 実行担当サブエージェント委譲フェーズ"
      start_line: 97
      end_line: 113
    execution_conditions:
      operation: "replace"
      old_text_sha256: "3eaa2741955940323497e25bbed1aef4dba05a20f7a8e5a01e71a2b292d080d5"
      new_text_sha256: "6e1028d4d66a104e028d046d2422f73845433d2834d70c02ddaa5b80cbdf1ea9"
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
    executed_at: "2026-12-18T03:20:27.119Z"
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "f48f1633e2962d197c6d2c94e99d8036010839ba070cd941b5cf094840b08f6f"
    check_scope:
      heading: "### 実行担当サブエージェント委譲フェーズ"
      start_line: 97
      end_line: 113
    execution_conditions:
      operation: "replace"
      old_text_sha256: "aae640e30981ef988b1c7584f8aa8b51f60f41a07609a344d3e142fe41b2a5eb"
      new_text_sha256: "534cd831477fe0c5f2b2b14a516f56e1a81d40434b584c3c145a64d46a221ddd"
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
      changed_lines_count: 2
      added: 2
      removed: 1
    executed_at: "2026-12-18T03:20:27.120Z"
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "f48f1633e2962d197c6d2c94e99d8036010839ba070cd941b5cf094840b08f6f"
    check_scope:
      heading: "### 実行担当サブエージェント委譲フェーズ"
      start_line: 97
      end_line: 113
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c10a4d897b5e975e5ed1071058160867ae0742752aad986f06e2ce9fa93b1987"
      new_text_sha256: "848806166ef30c2c3727363b029f1738676509de4c0323ef54425521b3a8505f"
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
    executed_at: "2026-12-18T03:20:27.122Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f2be661f060a8f289a6760f90d9df57a8b71f1271a802a89ce02960f6fcf0690"
      new_text_sha256: "91dd86b6bee8b08aa383dd6034088b0ab8bd194bc9dfdd53b531fb6587733c53"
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
    executed_at: "2026-12-18T03:20:27.134Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a47ed8683a97e65448f620bde8179aac86f94ed6cd18435d1cf060d70b6d402b"
      new_text_sha256: "e69707560de6590a9d362de518d70e76c4b135787a17b2c8defde1040556929a"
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
    executed_at: "2026-12-18T03:20:27.134Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "53bc38661654ce846d2f91bafb1eea88f0ea0f3991ce33276c0c62f4c3206a71"
      new_text_sha256: "2643787f25a0d83cf919a3cf00ba55b5ea54556b5f2a577cc7b5f41acb58827b"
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
    executed_at: "2026-12-18T03:20:27.135Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "828be1ab30b018185ecc66e0f599c2865561ac71efc65fb3b1f8531c990054bc"
      new_text_sha256: "50380278d951036fc079c43e8d1a1a8099a9becd710efc92ef701b13e4a6c52d"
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
    executed_at: "2026-12-18T03:20:27.135Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "10592b50b68970d60dd6dd799a10cb08dc3b4ded2774b30708fdadf2cfc661f7"
      new_text_sha256: "7f1110ffa1fd2f4cb4cb3b5f5bb18342e04b1a52de1b844e36c0da02d0b8cb7a"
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
    executed_at: "2026-12-18T03:20:27.136Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b792df5b98d4a2c563b7952a350cea8c51afaf309da16926683556436f3b2355"
      new_text_sha256: "5aa40947fba3ee6051007695fc9865c5fa49f82e95d525075de5bada4a00a09d"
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
    executed_at: "2026-12-18T03:20:27.136Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "5fb8a331946a861ef9c705c27b5454f81b5851d84398f18df5da570d63c9b9dc"
      new_text_sha256: "95a95a5236b54c0a16a482cd62579295572b39ef0ac343cc8ee310bfbff0c9cf"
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
    executed_at: "2026-12-18T03:20:27.137Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "083c3bea7ee6ca2f7b6cb68a6bbb42dba248249598a6d1f0611aa50b12f3e534"
      new_text_sha256: "2e5413cefdd5333477b8996d3ca20ebbfc7c3132fc148ccdf0f9eb4d8263c280"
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
    executed_at: "2026-12-18T03:20:27.137Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "994cfb7dabd55999c72545d2d1f4f1a0f97477ca8166d1cd7a9e7748c57e0e07"
      new_text_sha256: "5d9b50992c86558332d99b1515e0da7d47a780f394b4ec64d2e55a731d39f22b"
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
    executed_at: "2026-12-18T03:20:27.138Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f93cf8d7579bcf660da73746810c90992e98146951ef6f1decf382915d3e690b"
      new_text_sha256: "a0da2c44005cc3780fcd050cb5475a04201dbae515ae37c1a1c0bbbff55ab7e3"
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
      changed_lines_count: 6
      added: 6
      removed: 4
    executed_at: "2026-12-18T03:20:27.138Z"
  - target_file: "docs/designs/commands/case-auto/references/task-recovery.md"
    target_content_sha256: "bf14f977782274a5672680ec54002490a504554823488c1e3f37a44761214e4f"
    check_scope:
      heading: "# 子 task 中断回復パス"
      start_line: 10
      end_line: 76
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a3988bb4030eea69654f6d36b4e1cfa5d60c00fa0e5dc87f41310c0cd95986c4"
      new_text_sha256: "c1515dd59db48562b935af8675d6d4966a1e8661666eeee695447e63885d88e2"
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
    executed_at: "2026-12-18T03:20:27.139Z"
  - target_file: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    target_content_sha256: "d699277c699967259e419d230ebebcad722b6b6b78cd0776249ce5c2968bf8a0"
    check_scope:
      heading: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））"
      start_line: 24
      end_line: 200
    execution_conditions:
      operation: "replace"
      old_text_sha256: "981805a174c448e7a74f920728402ff1139a8359a2e3a3f2c3c42fd4c266480e"
      new_text_sha256: "b29c7790bdba8de0967e0bfbb001d2719b9ff372a73cfdfae566a625029b929f"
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
    executed_at: "2026-12-18T03:20:27.146Z"
  - target_file: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    target_content_sha256: "d699277c699967259e419d230ebebcad722b6b6b78cd0776249ce5c2968bf8a0"
    check_scope:
      heading: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））"
      start_line: 24
      end_line: 200
    execution_conditions:
      operation: "replace"
      old_text_sha256: "1e02c761382fdbe7d691409b0c56f9f87ff084b4aec305b6ace665e08d5ab436"
      new_text_sha256: "7416ad12a8168bcd1c3650dd3194160e66cb66705211aba6dd8676095471c4af"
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
    executed_at: "2026-12-18T03:20:27.147Z"
  - target_file: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    target_content_sha256: "d699277c699967259e419d230ebebcad722b6b6b78cd0776249ce5c2968bf8a0"
    check_scope:
      heading: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））"
      start_line: 24
      end_line: 200
    execution_conditions:
      operation: "replace"
      old_text_sha256: "e999792cefb02686077be123ae65245e05155f7816885744a2db58088099b5c2"
      new_text_sha256: "70b98e220dc631003ee7a349c753bc7ea3dfd2fcdc679abbcb994602dcdaf6d9"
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
    executed_at: "2026-12-18T03:20:27.149Z"
  - target_file: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    target_content_sha256: "d699277c699967259e419d230ebebcad722b6b6b78cd0776249ce5c2968bf8a0"
    check_scope:
      heading: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））"
      start_line: 24
      end_line: 200
    execution_conditions:
      operation: "replace"
      old_text_sha256: "fbea0234d6ad8a32fd99854c348d4178540ee93ed136d699661262bf17167621"
      new_text_sha256: "9d66a8c3cd20e4cad6111e4e1a4573185e7607692ae7984e964e87b5d5e409d9"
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
    executed_at: "2026-12-18T03:20:27.151Z"
  - target_file: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    target_content_sha256: "d699277c699967259e419d230ebebcad722b6b6b78cd0776249ce5c2968bf8a0"
    check_scope:
      heading: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））"
      start_line: 24
      end_line: 200
    execution_conditions:
      operation: "replace"
      old_text_sha256: "5b1577e23b575ccc18e74f1d3e1fe249377bd16d6faa0c29769d449d463f69ac"
      new_text_sha256: "f084902c25178cf417685f484405eec6db6496a904e8a80218580238bb242419"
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
    executed_at: "2026-12-18T03:20:27.153Z"
  - target_file: "docs/designs/foundations/multi-host-canonical-model.md"
    target_content_sha256: "7b347b0e7ca6108266dcf7651df1c90c8ecce3b491c71fd5c97b3565a6f394e7"
    check_scope:
      heading: "## 投影モデルと installer 対象選択"
      start_line: 37
      end_line: 51
    execution_conditions:
      operation: "append"
      old_text_sha256: null
      new_text_sha256: "26d6f42b722a751e6ed45416f78a9f698ca17d71d0bf1097d3e96ebeaa1b8816"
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
    executed_at: "2026-12-18T03:20:27.163Z"
  - target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "5aab45a1b24e707a2c001f061ee212b0bce6dc890d25db2967299189ee9e5669"
    check_scope:
      heading: "## 結果状態の4次元集約（REQ-034-031）"
      start_line: 142
      end_line: 160
    execution_conditions:
      operation: "replace"
      old_text_sha256: "77b10df8724d61263cad46880ac5ba1d1d15242c10ae324d4fd56af067a9ea58"
      new_text_sha256: "d65bd9cac7c0a18911a211d5cc0a213d4aee660ca9c4fbd29f446e1504a5b83e"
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
    executed_at: "2026-12-18T03:20:27.164Z"
  - target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "5aab45a1b24e707a2c001f061ee212b0bce6dc890d25db2967299189ee9e5669"
    check_scope:
      heading: "## 結果状態の4次元集約（REQ-034-031）"
      start_line: 142
      end_line: 160
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a0ecd4742656567300c46bec109feeeff75da7a1b4b8803a5f3857fdbd67ef24"
      new_text_sha256: "92f24c7c7654e3279d0d886daa0d3f0c471af4bd5e3cf0a430d219f8cec576f4"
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
      removed: 0
    executed_at: "2026-12-18T03:20:27.166Z"
  - target_file: "docs/designs/commands/case-auto/references/delegation-fallback.md"
    target_content_sha256: "7159c45062eba95e848100747e0cc5c479318f60aa41271459e4e2b8ba630d94"
    check_scope:
      heading: "### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）"
      start_line: 12
      end_line: 30
    execution_conditions:
      operation: "replace"
      old_text_sha256: "5d9736a254f6b54fffc52e7ec9c834647b80a9a74de006edd6417bb9a7b26eb4"
      new_text_sha256: "7b3ed01927c2f4e9a91e72710654128f5be383727d57c7571849fbefc4ab94ab"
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
    executed_at: "2026-12-18T03:20:27.172Z"
  - target_file: "docs/designs/commands/case-auto/references/delegation-fallback.md"
    target_content_sha256: "7159c45062eba95e848100747e0cc5c479318f60aa41271459e4e2b8ba630d94"
    check_scope:
      heading: "### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）"
      start_line: 12
      end_line: 30
    execution_conditions:
      operation: "replace"
      old_text_sha256: "95d072f16ebebbb5163974463fc6b6181125b42bfb0fe56c4fd448f685c55a85"
      new_text_sha256: "d9ed51f9093a2b5791e9eedfe971e41a89a28caa07418325f2de15805f801f80"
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
    executed_at: "2026-12-18T03:20:27.172Z"
  - target_file: "docs/designs/commands/case-auto/references/delegation-fallback.md"
    target_content_sha256: "7159c45062eba95e848100747e0cc5c479318f60aa41271459e4e2b8ba630d94"
    check_scope:
      heading: "### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）"
      start_line: 12
      end_line: 30
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f63f87c4c549a04b793ecc4c7ffe62445b3e392f580dbec3168b71d98cf2a699"
      new_text_sha256: "ffffed9adc4b7ac637444b8668e4f42a22364490ee53d463322224645b983441"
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
      changed_lines_count: 2
      added: 2
      removed: 0
    executed_at: "2026-12-18T03:20:27.173Z"
  - target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "f48f1633e2962d197c6d2c94e99d8036010839ba070cd941b5cf094840b08f6f"
    check_scope:
      heading: "## 停止状態"
      start_line: 207
      end_line: 215
    execution_conditions:
      operation: "replace"
      old_text_sha256: "472485cc2b95a69079926c05cbf42721f6e3a3755cccbe2e6fa48ba30852274d"
      new_text_sha256: "e364d45d70464efbfc067b2a4d51b522e3db69d617aa02cfa5188eda3cd54176"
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
    executed_at: "2026-12-18T03:20:27.174Z"
  - target_file: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    target_content_sha256: "d699277c699967259e419d230ebebcad722b6b6b78cd0776249ce5c2968bf8a0"
    check_scope:
      heading: "### 停止理由分類（REQ-034-015/108 拡張）"
      start_line: 133
      end_line: 164
    execution_conditions:
      operation: "replace"
      old_text_sha256: "0d4d0af599c327c12b3df8222ecc27dcd8dd023880629dec7abaaaa837853e5d"
      new_text_sha256: "ee02a878beac3a79769fd7512c847157cd265facdee72d1090f3afb48307173d"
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
    executed_at: "2026-12-18T03:20:27.178Z"
  - target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "5aab45a1b24e707a2c001f061ee212b0bce6dc890d25db2967299189ee9e5669"
    check_scope:
      heading: "# case-auto Design"
      start_line: 25
      end_line: 262
    execution_conditions:
      operation: "replace"
      old_text_sha256: "f2be661f060a8f289a6760f90d9df57a8b71f1271a802a89ce02960f6fcf0690"
      new_text_sha256: "91dd86b6bee8b08aa383dd6034088b0ab8bd194bc9dfdd53b531fb6587733c53"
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
    executed_at: "2026-12-18T03:20:27.181Z"

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: false
  decomposition: |
    OU-001（REQ-031 の更新、case-run の Design、投影モデル Design、委譲起動不能時の扱いの Design 更新）と OU-002（REQ-034 への 3 行の追加と REQ-034-031 の追記、task-recovery と parallel-orchestration と case-auto の Design 更新）について、OU-002 は OU-001 に必須依存し、OU-001 を先に実行する。各 OU は単独根のため Epic 化の対象にならず、それぞれ Standard flow として実行される。OU-002 の回復規定は REQ-031-029 と REQ-031-030 の結果契約と対応して意味をなすため、両 OU の Definition は同じ stage 2（case-ready）で保存を完了させてから実装へ進む（現行の stage 収束規則どおり）。
    実装は対象ファイルが重ならない 2 つの担当領域へ分ける。
    - OU-001 側: agentdev-workflow-case-run（SKILL.md の通常経路の再構成、references の例外手順化、回復プロトコルと完了経路の記述、投影の編集境界、scripts 配下のテスト）、agentdev-git-worktree の references/worktree-operations.md（投影の編集境界）、AGENTS.md の機械強制の節（1 文）、docs/designs/workflows/references/delegation-types-and-constraints.md、docs/designs/commands/case-run.md（委譲契約と停止状態）と references 配下（adversarial-review-insertion.md、gate-semantics.md、case-run-execution-adapter.md、traceability-usage.md、parallel-and-observability.md）、docs/designs/commands/case-close.md（See Also）と docs/designs/commands/case-close/references/close-procedures.md の参照修正。
    - OU-002 側: agentdev-workflow-case-auto（wave-gate.ts の Level 2 再委譲の投入可否を返す決定的関数と preparation.ts の起動入口とそれらのテスト、real-state.ts の basis 文言、SKILL.md から再試行回数の除去、completion-report.md の経路 verify の報告）、docs/designs/commands/case-auto/references/parallel-orchestration.md の並列判定の記述と docs/designs/commands/case-auto/references/observability-and-commit-scope.md の L2 タイムスタンプ計測の記述の参照修正、sidecar の登録。
    いずれかの側が実行担当サブエージェントへ委譲する 1 課題・1 小モジュールの規模を超える場合は、case-open が当該側をさらに分割してよい（F-05 の SKILL.md 再構成は分割候補）。
    検証項目の担当は次のとおりである。OU-001 は TS-001〜TS-008、TS-011 と TS-012（自分の変更分）を担う。OU-002 は TS-009、TS-013、TS-014 を担い、TS-010（全体の最終走査）と TS-008 のサイズ測定、TS-012 の整合性検査を両 OU の変更を含む状態で最終確認する。
  wave_hints: []
draft-meta:
  spec-candidates: []
  split-forecast:
    target: "draft"
    metrics:
      requirement_lines: 7
      concern_classifications: 3
      artifact_types: 2
    signals:
      concern_mixing: "結果契約（委譲結果の受理）、回復（中断からの状態別回復）、構造（Skill の本文構成と Script による実行制御、投影の編集境界）という 3 つの関心が混在する。いずれも実行コアの委譲・回復・検証・投影契約という同一の理由（F-01〜F-06 の横断不整合の解消）に由来し、相互に依存する（回復の検証主体は結果契約の受理条件と整合する必要がある）。"
    assessment: "関心は 3 分類されるが、同一理由に由来し、1 つの Definition 変更として一体で整合を取る必要があるため SPLIT 候補としない。実装は操作単位（OU-001 の後に OU-002）で対象スキル群が重ならないように分割し、直列で実行する。"
    proposal: "SPLIT の提案は行わない。"
```

# summary

実行コア 7 スキルと関連 REQ・Decision・Design の間の仕様不整合（F-01〜F-06）と工程間接続を解消する要件定義ドラフトである。

- REQ-031-028〜030 を更新し、REQ-034 に子 task 中断回復の 3 行を追加し、REQ-034-031 に完了経路 `verify` の報告を 1 文で追記する。Design の 9 節を同じ内容へ更新する。
- verify-only closure の必須3検査を配布依存境界・runtime-unresolved-reference・traceability に統一する。docs-check の結果を SSoT コメントへ記録する義務は、このリポジトリの AGENTS.md の機械強制の節へ 1 文で置く。
- completed-pr の受理に PR の実在確認を必須とし、verify-only closure の完了を完了経路 `verify` を付した completed-pr とする。経路 verify の OU は PR 作成と PR マージを非適用として報告する。
- 委譲の起動失敗・異常終了を、case-auto の Script の再開点決定と同じ 5 区分による状態分類へ置き換える。委譲起動不能の確定条件を Design の委譲起動不能時の扱いに置く。
- 未コミット変更残存の回復では、書き込み禁止の検証委譲が検証し、成立した場合にだけ親ループが代行完了する。作業意図と整合しないか帰属を確認できない変更は blocked として確定させず、観測不能・帰属不明として扱う。
- 投影の編集境界をジャンクション投影と copy 投影で書き分ける。copy 投影は原本を変更する自己ホストの Case だけが同じ変更内で写し取る。
- case-run の通常経路を SKILL.md 単体へ完結させ、Level 2 再委譲の投入可否を Script の決定的関数へ移す。REQ-125 の上限条項と AGENTS.md の最上位制約は変えない。
- 実装は OU-001（結果契約と case-run）の後に OU-002（親ループの回復と実行制御）を続ける直列構成とする。新規 Decision は不要。設計判断は利用者から書面で委任を受けた監督が代理で回答したものである。
