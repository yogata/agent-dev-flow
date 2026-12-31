---
draft_type: req_draft
topic_slug: cross-skill-reference-and-case-run-procedures
status: draft
created_at: 2027-01-01T00:32:28+09:00
source_rus:
  - RU-0369
  - RU-0370
  - RU-0377
agentdev_handoff: true
---


# draft-data

```yaml
work_type: maintenance
scale: standard
summary:
  source_rus:
    - RU-0369
    - RU-0370
    - RU-0377
  requirement: "まとまり⑤（RU-0369・RU-0370・RU-0377）。RU-0369: 他 skill の references/ 内部へのパスを配布物に書かない規則を authoring Design「配置境界」節へ置き、既存違反 3 件を向け替え、削除時の検索を分割・統合手順に 1 行加え、検証エンジン（IR-008・IR-062・IR-077）で機械検出する。RU-0370: 完了条件の達成に必要な修正が「主な変更対象」の宣言の外に及ぶが「対象要件」「対象外」「完了条件」等が変わらない場合、停止（hold 記録）→ 利用者の Case Issue コメントによる承認 → 再開 → 修正着手前の判断変更の記録 → 同じ PR または新規 PR での修正 → base 再確認 → 検証再実行で進む範囲外修正承認経路を REQ-031 と case-run Design に定める。RU-0377: 委譲 prompt の必須指示と case-auto の待機・中断回復の規則を更新し、ホスト固有の実行制御の値は src/opencode/ の reference へ記録する。"
  design: Design は 11 文書を更新する（authoring Design の配置境界と委譲定義の執筆基準、IR-008・IR-062・IR-077 のルール文書と rule-ownership、case-run Design の承認・HITL 境界・対象外・PR base、execution contract 消費境界の reference、委譲制約 Design、case-run 実行 adapter Design、case-auto Design の子 task 中断回復パス、harness 分離モデル Design）。既存セクションへの内容追加は Design 文書の契約に従い append（既存セクション配下の新規サブセクション）で行い、既存行の変更は update で行う（CR-009）。
auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []
agreed_items:
  - id: AG-001
    content: "配布物（command、SKILL.md、references）は、他 skill の `references/` 内部へのパスを書かない。他 skill は skill 名と責務名までで参照し、必要な references の読込判断は参照先の skill に委ねる。skill 自身が自分の `references/` を案内する形式は制限対象外とする。規則の正規所有は agentdev-authoring Design「配置境界」節とし、主語を command と skill の両方とする。同 Design「委譲定義の執筆基準」節にある command 限定の既存規則は配置境界の規則への参照へ置き換える。authoring skill の配布物（SKILL.md、design-principles.md、delegation-standards.md）は同じ規則に合わせて更新する。design-principles.md の「スキル間参照は起点を明示した相対パスで記す」規則は本規則と矛盾するため書き換える。既存の違反は 3 件で、いずれも参照先 skill の SKILL.md へ向け替える。lifecycle skill の reference-resolution.md が `.agents/skills/agentdev-workflow-case-run/references/delegation-and-result.md` へ向けている参照（投影パス形式、IR-077 の検出範囲）、issue-management skill の update-and-reconcile.md が `agentdev-epic-tracker` の references/epic-reflect-coordination.md へ向けている bare 参照、quality-gates skill の qg-4-final-acceptance.md が `agentdev-git-worktree` の references/worktree-bun-test-environment.md へ向けている bare 参照（後者 2 件は IR-008 の検出範囲。adversarial-review で追加検出）。根拠: 利用者確定方針（2026-12-30 承認、RU-0369 の (a)(b)）。"
  - id: AG-002
    content: "配布物の分割・統合・移動でファイルを削除する手順は、削除・移動するパスを全配布物（command、SKILL.md、references）から検索し、残る参照を同じ変更で解消してから削除する。規則の正規所有は agentdev-authoring Design「配置境界」節とし、手順の実体は authoring skill の配置判断フローとスキル粒度の reference にある分割・統合の手順に 1 行として置く。worktree と一時資料の削除手続（worktree-operations.md）は作業領域の後片付けであり配布物のパスを削除しないため変更しない。docs-chore OU の削除起因参照追随の Design 規則は現状のまま維持する。根拠: 利用者確定方針（2026-12-30 承認、RU-0369 の (c)）。書き込み先は監督指示「同じことを書く場所が複数あるときは、正規の所有者を 1 つ決める」により決めた（CR-003）。"
  - id: AG-003
    content: "検証エンジンは、配布 Markdown から他 skill の `references/` 配下へ張られたパス参照を検出して NG（cross-skill-references）として報告する。検出は参照形式とスコープの別により次を分担する。(1) 自 skill 相対の bare 参照であって他 skill の `references/` 配下へ文脈解決されるもの。SKILL.md と reference ファイルは IR-008（skill スコープ）、command 本文は IR-062（command スコープ）が同一 detector で検出する。(2) `.agents/` や `.opencode/` の投影パスや明示パスで他 skill の `references/` 配下を指すもの（IR-077。解決後の配置単位の比較）。`src/` から始まる原本パスは IR-077 のパス候補外であり、検出を主張しない。自 skill の `references/` への参照と、`references/` 以外の他 skill 資産（`scripts/`、`templates/` 等）への参照は従来どおりとする。references/ 内部の bare 参照への「明示パスへの修正」の促しは本検出に置き換える。既知の違反 3 件は AG-001 の向け替えで 0 件になり、新規違反 0 件を gate とする。根拠: 監督指示「注意を書き加えるだけでなく、手順としてまとめ直したり機械検査を加えたりすることを優先する」、RU-0369 の検証手段がトレーサビリティ宣言と異なること。"
  - id: AG-004
    content: "case-run は、完了条件の達成に必要な修正が Issue の「主な変更対象」に宣言する変更対象の範囲外（親 Epic の対象範囲の外を含む）に及ぶと判定して停止した場合、当該修正が Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わないときに限り、範囲外修正承認経路をとる。承認のチャネルは停止（hold 記録）→ 利用者の Case Issue コメントによる承認（承認者・承認日時はコメントから観測）→ 再開であり、自走中に承認点を追加しない。再開後、修正の着手前に case-run が承認の根拠（承認コメントの参照、対象とする修正、上記の変更を伴わない根拠）を判断変更の記録種別で Case の Issue コメントへ残す。撤回対象は当該修正を含まない「主な変更対象」の旧宣言とする（判断変更は合意変更の記録であり、必須セクションの撤回対象を空欄にしない）。停止時点で PR がある場合は同じ PR で、ない場合は修正を含めて PR を作成し、修正後は PR の base を再確認し、当該 Issue の検証を再実行する。承認が得られない場合、または上記の変更を伴う場合は blocked を維持し、Root Case 指定による正規再開経路（req-define での再合意）に従う。この承認は対象範囲（「対象要件」「対象外」）を変えず宣言された変更対象を広げる操作承認であり、人間に留保された判断の新規確定には当たらない（DEC-048 決定(2)、REQ-031-004/019、case-auto Design の承認点規定と両立。CR-005）。記録種別は既存の判断変更と停止を使い、新種別を追加しない。再開に伴うコメントの生成と停止のコメントの更新は行わない。要件は REQ-031 への要件行追加、Design は case-run Design「承認・HITL 境界」節（case-run 本体の承認点を持たない規定の更新と承認経路の追記）を正とし、同 Design「対象外」節のスコープ拡大の記載、execution contract 消費境界の reference、PR base 節を更新する。根拠: 利用者確定方針（2026-12-30 承認、RU-0370）、cluster ② の case-run で実施された運用（停止の記録、承認根拠の判断変更コメント、同じ PR での修正、base 再確認、検証再実行）。"
  - id: AG-005
    content: "case-run の委譲 prompt の必須指示に次を含める。(1) 委譲で指定するテストコマンドと対象パスの実在確認と、実行件数が 0 件の検証を不合格として扱うこと。(2) 委譲単位の予算（ターン数の目安と、実行制御の上限の値が共通本文にない旨とその確認先）と、途中成果を確定させる中間 commit の指示。(3) 成果物を worktree 内のファイルへ書き出し、親はそのファイルを直接読むこと（子の最終応答を受領経路にしない）。(4) 並列実行時に、委譲時に記載した HEAD が参考値である旨と commit の直前での再確認と path 限定 commit。Design は委譲制約 Design の委譲粒度の制約（予算と中間 commit、退避証跡の再利用）と case-run 実行 adapter Design の委譲プロンプト雛形へ必須契約要約の埋め込み節を更新する。根拠: 利用者確定方針（2026-12-30 承認、RU-0377）、学習記録 5 主題のうち委譲 prompt に属するもの。"
  - id: AG-006
    content: "case-auto の待機の規則は、子の最終応答の受領を完了の前提としない。子が終端報告を残さず停止した場合（実行基盤の利用上限や無活動停止を含む）は、durable state（worktree の git 状態、PR、Issue コメント）と case-run skill の harness 固有ノートに定める子セッションの状態確認手段で状態を判定し、子 task 中断回復パスの状態分類に従う。このとき base からの commit が残っていても、完了条件の充足が確認できるまでは完了として扱わず、退避証跡（中間 commit、検証証跡）が有効で残作業がある場合は残作業のみを再委譲し、全件やり直しの再委譲を起こさない。完了条件の充足が確認できた commit 済み・PR 未作成の状態は、既存の回復（PR 作成の代行、実装の再委譲なし）に従う。状態別回復の正は case-auto Design「子 task 中断回復パス」節とし、回復手順の実体は case-run skill の回復系例外手順の状態表が持つ。ホスト固有の状態確認手段が読めない場合はホストの設定を直接確認する。根拠: 利用者確定方針（2026-12-30 承認、RU-0377）、監督の実測（委譲すると完了待ちで止まり、監督側が子セッション状態と commit・PR を直接読んで完了判定した）。"
  - id: AG-007
    content: "ホスト固有の実行制御の値（子セッションのモデル、1 セッションあたりの tool-call 上限、無活動タイムアウト）は共通原本の本文に置かず、ホスト接続領域（OpenCode は `src/opencode/`）の reference に記録する。起動方法・エージェント型名・子セッションの状態確認手段などの harness 固有のノートは、harness 分離モデル Design の配置表のとおり各 skill の `references/` に置く（配布物として導入先へ届く）。汎用の原則（予算の明示、中間 commit、上限到達時の退避、完了判定の durable state 基準）は共通原本に置く。共通原本からは値を概念名で参照し、src/ 配下のパスは書かない。ホスト接続領域の reference は installer の OpenCode 投影対象に含まれないため、導入先では共通本文の「ホストの設定を直接確認する」手順を正とし、reference は確認できた値と設定所在を記録する自己ホストの資料とする（導入先へ値を配る場合は installer の投影対象追加を別要件とする。差し戻し可能な判断）。確認できない値は推測して書かず確認手順を記録する。正規配置の Design は harness 分離モデル Design「harness 側（実行制御）」節が所有し、同節の「起動 API、timeout 等の具体は各 skill の `references/` へ集約する」規定を本規則に置き換える。同 Design の「各 skill の `references/<topic>.md`: skill 固有の起動方法のノート」と「`references/`: 起動方法など harness 固有のノート」の規定は本規則と整合するため変更しない。根拠: 利用者確定方針（2026-12-30 承認、RU-0377）、マルチホスト原本モデル Design「ホスト接続領域の配置契約」節。"
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-031.md
    target_area: 要件
    content: "| REQ-031-037 | case-run は、完了条件の達成に必要な修正が Issue の「主な変更対象」に宣言する変更対象の範囲外（親 Epic の対象範囲の外を含む）に及ぶと判定して停止した場合、当該修正が Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わないときに限り、次の範囲外修正承認経路をとること。停止の記録（hold）を投稿して自走を停止し、利用者が Case の Issue に承認のコメントを投稿することで承認を得る（承認者・承認日時は承認コメントから観測する）。再開後、修正の着手前に承認の根拠（承認コメントの参照、対象とする修正、上記の変更を伴わない根拠）を判断変更の記録として Case の Issue コメントへ残す（撤回対象は当該修正を含まない「主な変更対象」の旧宣言）。停止時点で PR がある場合は同じ PR で、ない場合は修正を含めて PR を作成し、修正後は PR の base を再確認し、当該 Issue の検証を再実行すること。承認が得られない場合、または上記の変更を伴う場合は blocked を維持し、Root Case 指定による正規再開経路に従うこと |"
    source_items:
      - AG-004
  - id: ACT-DESIGN-001
    artifact: design
    operation: append
    target: docs/designs/skills/agentdev-authoring.md
    target_design:
      operation: append
      domain: skills
      slug: agentdev-authoring
    target_area: "#### 他 skill の references/ 内部へのパスと削除時の検索"
    placement: tail
    anchor: "### 配置境界"
    content: |-
      #### 他 skill の references/ 内部へのパスと削除時の検索
      - command と skill の本文は、他 skill の `references/` 内部へのパスを書かない。他 skill は skill 名と責務名までで参照し、必要な references の読込判断は参照先の skill に委ねる。skill 自身が自分の `references/` を案内する形式はこの制限の対象外とする。違反は検証エンジンの参照実在検査が検出する
      - 配布物の分割・統合・移動でファイルを削除する手順は、削除・移動するパスを全配布物（command、SKILL.md、`references/`）から検索し、残る参照を同じ変更で解消してから削除する
    source_items:
      - AG-001
      - AG-002
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-authoring.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-authoring
    target_area: 委譲定義の執筆基準
    oldText: "- command は他 skill の `references/` の内部パスを直接指定せず、skill 名と責務名までで参照する"
    newText: "- 他 skill の `references/` 内部へのパスを書かない規則は「配置境界」節が所有する（command と skill の両方に適用する）"
    source_items:
      - AG-001
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-008-skill-references-existence
    target_area: "IR-008: Skill references/ 存在"
    oldText: SKILL.md が参照する references/ ファイルが存在すること
    newText: "SKILL.md と reference ファイルが参照するパスが実ファイルを指すこと。他 skill の `references/` 配下へ解決される bare 参照を cross-skill-references として検出すること"
    source_items:
      - AG-003
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-008-skill-references-existence
    target_area: "IR-008: Skill references/ 存在"
    oldText: SKILL.md 内のパス抽出 → 存在確認。パス成分を囲む Markdown backtick（インラインコード修飾）はパス解決前に除去する（REQ-036-008）
    newText: "SKILL.md 内と reference ファイル内のパス抽出 → 存在確認 → bare 参照の文脈解決。パス成分を囲む Markdown backtick（インラインコード修飾）はパス解決前に除去する（REQ-036-008）。bare 参照が他 skill の `references/` 配下へ文脈解決される場合は cross-skill-references NG として報告し、skill 名と責務名による参照への修正を促す。`references/` 以外の他 skill 資産（`scripts/`、`templates/` 等）への bare 参照は従来どおり、SKILL.md は明示パスへの修正を促し、reference ファイルは文脈解決で ok とする"
    source_items:
      - AG-003
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-008-skill-references-existence
    target_area: "IR-008: Skill references/ 存在"
    oldText: "[REQ-036-008]"
    newText: "[REQ-036-008, REQ-002]"
    source_items:
      - AG-003
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-008-skill-references-existence
    target_area: "IR-008: Skill references/ 存在"
    oldText: 中。裸参照の解決ルールに注意。backtick で囲まれたパス成分はコード書式として扱い、パス解決の前に除去するため、backtick 起因の偽陽性は発生しない（REQ-036-008）
    newText: "中。裸参照の解決ルール（cross-skill-references では、自 skill の `references/` への bare 参照と、`references/` 以外の他 skill 資産への reference ファイルからの言及を対象外とする）に注意。backtick で囲まれたパス成分はコード書式として扱い、パス解決の前に除去するため、backtick 起因の偽陽性は発生しない（REQ-036-008）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-008-skill-references-existence
    target_area: "IR-008: Skill references/ 存在"
    oldText: check_reference_paths.test.ts
    newText: "`scripts/rules/rules.test.ts` describe `IR-008 / IR-062: パス参照実在`。正常系（自 skill の references/・templates/）・違反系（未解決パス・他 skill の `references/` 配下へ解決される bare 参照）・許容系（自 skill の references/ への bare 参照・他 skill の scripts/・templates/ への reference ファイルからの bare 参照）を同一ケースで保持"
    source_items:
      - AG-003
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-008-skill-references-existence
    target_area: "IR-008: Skill references/ 存在"
    oldText: 参照先を作成または参照を修正
    newText: "参照先を作成する、または参照を修正する。他 skill の `references/` 内部への参照は skill 名と責務名による参照へ修正する"
    source_items:
      - AG-003
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: 検出方法
    oldText: 3. SKILL.md のみ、他 skill に実在する bare 参照を cross-skill NG として報告する（明示パスへの修正を促す）。reference ファイルは正当な他 skill 資産への言及があり得るため文脈解決で ok とする
    newText: "3. 他 skill の `references/` 配下へ文脈解決される bare 参照を cross-skill-references NG として報告し、skill 名と責務名による参照への修正を促す（SKILL.md と reference ファイルの走査は IR-008 が、command 本文の走査は本 IR が、同一 detector で担う）。`references/` 以外の他 skill 資産（`scripts/`、`templates/` 等）への bare 参照は従来どおり、SKILL.md のみ明示パスへの修正を促し、reference ファイルは文脈解決で ok とする"
    source_items:
      - AG-003
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: 検出方法
    oldText: 両者の抽出・解決は相互に包含しない。
    newText: "両者の抽出・解決は相互に包含せず、他 skill の `references/` 配下への参照の検出（種別名 cross-skill-references で共通）は、bare 参照の文脈解決を IR-008（skill スコープ）と本 IR（command スコープ）が、明示パス・投影パスの解決を IR-077 が分担する"
    source_items:
      - AG-003
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: カタログフィールド
    oldText: ネストサブディレクトリ参照を含む）
    newText: "ネストサブディレクトリ参照を含む。他 skill の `references/` 配下への bare 参照を検出すること。scripts/ 等の内部構造は対象外）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: カタログフィールド
    oldText: "[REQ-010]"
    newText: "[REQ-010, REQ-002]"
    source_items:
      - AG-003
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: カタログフィールド
    oldText: reference ファイルの他 skill 資産への正当な裸パス言及は文脈解決で対象外とする
    newText: "自 skill の `references/` への参照と、`references/` 以外の他 skill 資産への reference ファイルからの言及は文脈解決で対象外とする"
    source_items:
      - AG-003
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: カタログフィールド
    oldText: "`check_reference_paths.test.ts`（ネスト参照の正常/異常、reference ファイル走査、CJK 句読点隣接、cross-skill 文脈解決を同一ケースで整備）"
    newText: "`scripts/rules/rules.test.ts` describe `IR-008 / IR-062: パス参照実在`（正常系・違反系を同一ケースで保持。cross-skill 文脈解決に加え、他 skill の `references/` 内部への bare 参照の NG と自 skill 参照の許容を整備）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: 8項目存在条件の充足（IR 存在資格 gate）
    oldText: "canonical basis: REQ-010、`agentdev-authoring.md`"
    newText: "canonical basis: REQ-010、REQ-002（配布成果物の責務境界。他 skill の内部構造への依存禁止。本 IR は references/ 配下への参照に限定する）、`agentdev-authoring.md`"
    source_items:
      - AG-003
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: 8項目存在条件の充足（IR 存在資格 gate）
    oldText: 実ファイルを指す
    newText: "実ファイルを指し、他 skill の `references/` 配下を参照しない"
    source_items:
      - AG-003
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: 8項目存在条件の充足（IR 存在資格 gate）
    oldText: "4. regression test: `check_reference_paths.test.ts`（正常/異常 fixture を同一ケースで保持）"
    newText: "4. regression test: `scripts/rules/rules.test.ts` describe `IR-008 / IR-062: パス参照実在`（正常/異常 fixture を同一ケースで保持）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: 8項目存在条件の充足（IR 存在資格 gate）
    oldText: "7. 他 IR 非包含: IR-008（SKILL.md の references/ 実在）、IR-013（completion-reports/ 種別パス）、IR-055（docs パス系の導入先未解決参照）はいずれも本 invariant と独立"
    newText: "7. 他 IR 非包含: IR-008（skill スコープのパス参照実在。bare 参照の cross-skill-references 検出をスコープ別に分担）、IR-013（completion-reports/ 種別パス）、IR-055（docs パス系の導入先未解決参照）、IR-077（明示パス・投影パスの解決と、解決後の他 skill references/ 配下の検出を分担）はいずれも本 invariant と独立"
    source_items:
      - AG-003
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: (b) hard governance 追加 gate の充足（blocking strict IR）
    oldText: 1. 既存統制と重複しない（既存 IR 群は本 invariant を包含しない。未登録検出の正典化である）
    newText: "1. 既存統制と重複しない（既存 IR 群は本 invariant を包含しない。他 skill の `references/` 配下への参照の検出は IR-008・IR-077 とスコープ別に分担し、同一参照を重複して報告しない）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-020
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-062-reference-path-existence
    target_area: (b) hard governance 追加 gate の充足（blocking strict IR）
    oldText: （設計意図のみの参照）は配布物の機能障害に直結する
    newText: "（設計意図のみの参照）、および他 skill の `references/` 内部への参照（参照先の skill が内部構造を変更した時点で参照切れとして現れる内部構造依存）は、配布物の機能障害に直結する"
    source_items:
      - AG-003
  - id: ACT-DESIGN-021
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "IR-077: distributed-markdown-path-reference"
    oldText: 配布単位ルート、投影対応写像の順で解決する
    newText: "配布単位ルート、投影対応写像の順で解決し、解決先が参照元と異なる skill の `references/` 配下である参照を cross-skill-references として検出する"
    source_items:
      - AG-003
  - id: ACT-DESIGN-022
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "IR-077: distributed-markdown-path-reference"
    oldText: "[REQ-010-089]"
    newText: "[REQ-010-089, REQ-002]"
    source_items:
      - AG-003
  - id: ACT-DESIGN-023
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "IR-077: distributed-markdown-path-reference"
    oldText: 曖昧として別種別で報告する
    newText: "曖昧として別種別で報告し、解決先が参照元と同じ skill の `references/` である参照と、他 skill の `scripts/`・`templates/` 配下への参照は cross-skill-references の対象外とする"
    source_items:
      - AG-003
  - id: ACT-DESIGN-024
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "IR-077: distributed-markdown-path-reference"
    oldText: "`scripts/rules/rules.test.ts` describe `IR-077: distributed-markdown-path-reference（REQ-010-089）`。正常系（相対パス・投影対応写像 `.agents/skills/`・`.opencode/skills/repo-*` 写像先原本実在）・違反系（backtick パス未解決・md リンク未解決・`.opencode/skills/repo-*` 写像先原本不在・旧配置 `.opencode/skills/agentdev-*`・`.senpi/skills/agentdev-*` 写像されず未解決）・境界系（複数解決先の曖昧）・許容系（原本位置案内・Design 後押し・NG 見本行・プレースホルダー）・再現系（skill 内 `scripts/lib/` 相対解決）を同一ケースで保持"
    newText: "`scripts/rules/rules.test.ts` describe `IR-077: distributed-markdown-path-reference（REQ-010-089）`。正常系（相対パス・投影対応写像 `.agents/skills/`・`.opencode/skills/repo-*` 写像先原本実在）・違反系（backtick パス未解決・md リンク未解決・`.opencode/skills/repo-*` 写像先原本不在・旧配置 `.opencode/skills/agentdev-*`・`.senpi/skills/agentdev-*` 写像されず未解決・他 skill の `references/` 配下へ解決される投影パス）・境界系（複数解決先の曖昧）・許容系（原本位置案内・Design 後押し・NG 見本行・プレースホルダー・自 skill の `references/` への参照）・再現系（skill 内 `scripts/lib/` 相対解決）を同一ケースで保持"
    source_items:
      - AG-003
  - id: ACT-DESIGN-025
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "IR-077: distributed-markdown-path-reference"
    oldText: 曖昧検出時は参照元の配置を正とする相対パスへ明示する
    newText: "曖昧検出時は参照元の配置を正とする相対パスへ明示し、cross-skill-references 検出時には他 skill の `references/` 内部へのパスを skill 名と責務名による参照へ修正する"
    source_items:
      - AG-003
  - id: ACT-DESIGN-026
    artifact: design
    operation: append
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: append
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "### cross-skill-references の検査項目"
    placement: tail
    anchor: "## 検査項目"
    content: |-
      ### cross-skill-references の検査項目
      | # | 検査項目 | 失敗時 |
      |---|----------|--------|
      | 4 | 解決先が参照元の配置単位と異なる skill の `references/` 配下である参照を cross-skill-references として報告すること | strict fail |
    source_items:
      - AG-003
  - id: ACT-DESIGN-027
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: IR-062 との分離
    oldText: 両者の抽出・解決は独立し、相互に包含しない。
    newText: "両者の抽出・解決は独立し、相互に包含しないが、他 skill の `references/` 配下への参照の検出（種別名 cross-skill-references で共通）は、bare 参照の文脈解決を IR-008（skill スコープ）と IR-062（command スコープ）が、明示パス・投影パスの解決を本ルールが分担する。`src/` から始まるパス記述は本ルールのパス候補外であり、検出を主張しない"
    source_items:
      - AG-003
  - id: ACT-DESIGN-028
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: exemption（許容条件）
    oldText: （IR-062 / IR-058 の検出対象）
    newText: "（IR-058 の検出対象。IR-062・IR-008 は `src/` 始まりのパスを抽出しない）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-029
    artifact: design
    operation: append
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: append
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: "### cross-skill-references に関する許容条件"
    placement: tail
    anchor: "## exemption（許容条件）"
    content: |-
      ### cross-skill-references に関する許容条件
      | 対象 | 理由 |
      |------|------|
      | 参照元と同じ skill の `references/` 配下への参照 | 自 skill の内部参照であり、cross-skill-references の対象外 |
      | 他 skill の `scripts/`・`templates/` 配下への参照 | `references/` 内部への参照のみを cross-skill-references の対象とする（SKILL.md からの bare 参照は IR-008 の従来検出による） |
    source_items:
      - AG-003
  - id: ACT-DESIGN-030
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: hard governance 追加 gate の充足（DEC-001 決定4 の7条件）
    oldText: "1. 既存統制と重複しない: IR-062 は command/SKILL.md/references スコープで配布全域と投影対応写像解決を包含しない（「IR-062 との分離」節）"
    newText: "1. 既存統制と重複しない: IR-062（command スコープ）と IR-008（skill スコープ）は bare 参照の文脈解決を、本ルールは明示パス・投影パスの解決を担い、他 skill の `references/` 配下への参照の検出（cross-skill-references）をスコープ別に分担する（「IR-062 との分離」節）"
    source_items:
      - AG-003
  - id: ACT-DESIGN-031
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-077-distributed-markdown-path-reference
    target_area: hard governance 追加 gate の充足（DEC-001 決定4 の7条件）
    oldText: 相対パスが実在しない状態は、配布・投影後の参照切れ（機能障害）に直結する
    newText: "相対パスが実在しない状態、および他 skill の `references/` 内部へのパス参照（参照先の skill が内部構造を変更した時点で参照切れとして現れる内部構造依存）は、配布・投影後の参照切れ（機能障害）に直結する"
    source_items:
      - AG-003
  - id: ACT-DESIGN-032
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: IR 別関連マッピング
    oldText: "| IR-008 | Skill references/ 存在 | REQ-036-008 | integrity-contracts.md |"
    newText: "| IR-008 | skill パス参照実在と他 skill references/ への bare 参照の検出 | REQ-036-008, REQ-002 | integrity-contracts.md, agentdev-authoring.md |"
    source_items:
      - AG-003
  - id: ACT-DESIGN-033
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: IR 別関連マッピング
    oldText: "| IR-062 | skill/command パス参照実在 | REQ-010 | integrity-contracts.md, agentdev-authoring.md |"
    newText: "| IR-062 | skill/command パス参照実在 | REQ-010, REQ-002 | integrity-contracts.md, agentdev-authoring.md |"
    source_items:
      - AG-003
  - id: ACT-DESIGN-034
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: IR 別関連マッピング
    oldText: "| IR-077 | distributed-markdown-path-reference | REQ-010-089 | ../integrity-rule-catalog.md, ../distribution-boundary.md |"
    newText: "| IR-077 | distributed-markdown-path-reference | REQ-010-089, REQ-002 | ../integrity-rule-catalog.md, ../distribution-boundary.md |"
    source_items:
      - AG-003
  - id: ACT-DESIGN-035
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: 承認・HITL 境界
    oldText: "- case-run 本体の承認点を持たない（Issue に確定済みの execution contract を再判断せず消費する）。"
    newText: "- case-run 本体は、Issue に確定済みの execution contract を再判断する承認点を持たない（確定済みの契約を消費する）。範囲外修正承認経路は確定済みの契約を再判断する承認点ではなく、停止（hold 記録）→ 利用者の Case Issue コメントによる承認 → 再開の形でとる操作承認であり、自走中に承認点を追加しない。承認者・承認日時は承認コメントから観測する。"
    source_items:
      - AG-004
  - id: ACT-DESIGN-036
    artifact: design
    operation: append
    target: docs/designs/commands/case-run.md
    target_design:
      operation: append
      domain: commands
      slug: case-run
    target_area: "### 範囲外修正承認経路"
    placement: tail
    anchor: "## 承認・HITL 境界"
    content: |-
      ### 範囲外修正承認経路
      blocked のうち、完了条件の達成に必要な修正が Issue の「主な変更対象」に宣言する変更対象の範囲外（親 Epic の対象範囲の外を含む）に及ぶが、Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わない場合は、範囲外修正承認経路をとる。停止の記録（hold）を投稿して自走を停止し、利用者が Case の Issue に承認のコメントを投稿することで承認を得る。再開後、修正の着手前に承認の根拠（承認コメントの参照、対象とする修正、上記の変更を伴わない根拠）を判断変更の記録として Case の Issue コメントへ残す（撤回対象は当該修正を含まない「主な変更対象」の旧宣言）。停止時点で PR がある場合は同じ PR で、ない場合は修正を含めて PR を作成する。修正後は PR の base を再確認し、当該 Issue の検証を再実行する。承認が得られない場合と上記の変更を伴う場合は blocked を維持し、Root Case 指定による正規再開経路に従う
    source_items:
      - AG-004
  - id: ACT-DESIGN-037
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: 対象外
    oldText: "- スコープ拡大、intake 候補の `.agentdev/backlog/intake/inbox/` 直接変更、learning 候補と intake 候補の混在、`.agentdev/backlog/learning/inbox/` 直接変更、Design確定候補と Findings の混在"
    newText: "- スコープ拡大（「承認・HITL 境界」節の範囲外修正承認経路で利用者が承認した修正は除く）、intake 候補の `.agentdev/backlog/intake/inbox/` 直接変更、learning 候補と intake 候補の混在、`.agentdev/backlog/learning/inbox/` 直接変更、Design確定候補と Findings の混在"
    source_items:
      - AG-004
  - id: ACT-DESIGN-038
    artifact: design
    operation: append
    target: docs/designs/commands/case-run.md
    target_design:
      operation: append
      domain: commands
      slug: case-run
    target_area: "### 停止からの再開後の PR 作成"
    placement: tail
    anchor: "## 作業用 worktree 作成元と PR base（REQ-031-024 の実行詳細）"
    content: |-
      ### 停止からの再開後の PR 作成
      停止からの再開後に PR を作成する場合（範囲外修正承認経路での修正後を含む）は、PR 作成の直前に base が main であることと worktree の分岐点を再確認する。main が前進している場合は既存の同期・競合解消の手順に従ってから PR を作成する。
    source_items:
      - AG-004
  - id: ACT-DESIGN-039
    artifact: design
    operation: append
    target: docs/designs/commands/case-run/references/execution-contract-consumption.md
    target_design:
      operation: append
      domain: commands
      slug: case-run/references/execution-contract-consumption
    target_area: "#### 範囲外修正承認経路"
    placement: tail
    anchor: "### blocked 遷移と Issue 更新の取扱い"
    content: |-
      #### 範囲外修正承認経路
      上記のうち、完了条件の達成に必要な修正が Issue の「主な変更対象」に宣言する変更対象の範囲外に及ぶが、Issue の「対象要件」「対象外」「完了条件」、受け入れ条件、REQ、Decision、Design、必須品質条件の変更を伴わない場合は、blocked の停止記録（hold）の後に case-run Design「承認・HITL 境界」節の範囲外修正承認経路（利用者の Case Issue コメントによる承認、修正着手前の判断変更の記録、同じ PR または新規 PR での修正、base 再確認、検証再実行）をとることができる。承認が得られない場合と上記の変更を伴う場合は blocked を維持し、Root Case 指定による正規再開経路に従う
    source_items:
      - AG-004
  - id: ACT-DESIGN-040
    artifact: design
    operation: update
    target: docs/designs/workflows/references/delegation-types-and-constraints.md
    target_design:
      operation: update
      domain: workflows
      slug: references/delegation-types-and-constraints
    target_area: 委譲制約（10）
    oldText: "Subagent への委譲単位は 1 課題または 1 小モジュール（30〜50 ターン規模を目安）に分割し、1 委譲で複数課題・複数モジュールを扱わせない。委譲先が上限・停止で完了しなかった場合は残務を分割して回収側が再委譲する。返却形式と子セッションの生ログ非読戻しは [親セッション向け委譲結果サマリ](result-summary-and-fallback.md) に従う"
    newText: "Subagent への委譲単位は 1 課題または 1 小モジュール（30〜50 ターン規模を目安）に分割し、1 委譲で複数課題・複数モジュールを扱わせない。委譲 prompt には委譲先が消費できる予算（ターン数の目安。実行制御の上限の値は共通本文に置かず、ホスト接続領域の reference またはホストの設定で確認する）と、途中成果を確定させる中間 commit の指示を明示する。委譲先が上限・停止で完了しなかった場合は、状態別回復（子 task 中断回復パス）に従い、退避証跡（中間 commit、検証証跡）が有効で残作業があるときは残作業のみを再委譲する。返却形式と子セッションの生ログ非読戻しは [親セッション向け委譲結果サマリ](result-summary-and-fallback.md) に従う"
    source_items:
      - AG-005
  - id: ACT-DESIGN-041
    artifact: design
    operation: append
    target: docs/designs/commands/case-run/references/case-run-execution-adapter.md
    target_design:
      operation: append
      domain: commands
      slug: case-run/references/case-run-execution-adapter
    target_area: "### 委譲実行上の必須指示"
    placement: tail
    anchor: "## 委譲プロンプト雛形への必須契約要約の埋め込み（RU-0162）"
    content: |-
      ### 委譲実行上の必須指示
      雛形の必須指示には、次の委譲実行上の指示も埋め込む。委譲で指定するテストコマンドと対象パスの実在確認と、実行件数が 0 件の検証を不合格として扱うこと。成果物を worktree 内のファイルへ書き出し、親はそのファイルを直接読むこと（子の最終応答を受領経路にしない）。並列実行時には、委譲時に記載した HEAD が参考値である旨と、commit の直前での再確認と path 限定 commit。予算と中間 commit の指示は委譲制約 Design の委譲粒度の制約に従う。
    source_items:
      - AG-005
  - id: ACT-DESIGN-042
    artifact: design
    operation: append
    target: docs/designs/commands/case-auto.md
    target_design:
      operation: append
      domain: commands
      slug: case-auto
    target_area: "### 終端報告なしの停止時の状態判定と残作業のみの再委譲"
    placement: tail
    anchor: "## 子 task 中断回復パス（REQ-034-029、REQ-034-051、REQ-034-052、REQ-034-053）"
    content: |-
      ### 終端報告なしの停止時の状態判定と残作業のみの再委譲
      子の最終応答の受領を完了の前提としない。子が終端報告を残さず停止した場合（実行基盤の利用上限や無活動停止を含む）は、durable state（worktree の git 状態、PR、Issue コメント）と case-run skill の harness 固有ノートに定める子セッションの状態確認手段で状態を判定し、上記の状態分類に従う。このとき base からの commit が残っていても完了条件の充足が確認できるまでは完了として扱わず、退避証跡（中間 commit、検証証跡）が有効で残作業がある場合は残作業のみを再委譲し、全件やり直しの再委譲を起こさない。完了条件の充足が確認できた commit 済み・PR 未作成の状態は、既存の回復（PR 作成の代行、実装の再委譲なし）に従う。
    source_items:
      - AG-006
  - id: ACT-DESIGN-043
    artifact: design
    operation: update
    target: docs/designs/foundations/harness-separation-model.md
    target_design:
      operation: update
      domain: foundations
      slug: harness-separation-model
    target_area: harness 側（実行制御）
    oldText: "本 Design は harness execution mechanism の境界宣言のみを所有し、起動 API、timeout 等の具体は各 skill の `references/` へ集約し、決定的な待機・再試行は各 skill の `scripts/` または Custom Tool のコードへ集約する。"
    newText: "本 Design は harness execution mechanism の境界宣言のみを所有し、起動 API、エージェント型名、起動方法、子セッションの状態確認手段などの harness 固有のノートは上の配置表のとおり各 skill の `references/` に集約する。実行制御の値（子セッションのモデル、1 セッションあたりの tool-call 上限、無活動タイムアウト等）は共通原本の本文に置かず、各ホストの接続領域の reference に記録する（配置契約はマルチホスト原本モデル Design「ホスト接続領域の配置契約」節。OpenCode は `src/opencode/` 配下）。共通原本は値を概念名で参照し、ホスト接続領域の reference が読めない導入形態ではホストの設定を直接確認する。決定的な待機・再試行は各 skill の `scripts/` または Custom Tool のコードへ集約する。"
    source_items:
      - AG-007
conflict_resolutions:
  - id: CR-001
    conflict: "authoring skill の design-principles.md「スキル間参照は起点を明示した相対パス: SKILL.md から他の skill の references を参照するときは、リポジトリのルートを起点とする相対パスで記す」が、利用者確定方針 (a)「他スキルの references/ 内部へのパスを書かない」と矛盾する。"
    resolution: 利用者確定方針（2026-12-30 承認）と REQ-002-017（他 skill の内部構造への依存禁止）を正とし、design-principles.md の同規則を書き換える（RA-001）。authoring Design の規則（配置境界）との二重所有は、Design を正、skill 側を適用例として解消する。
  - id: CR-002
    conflict: "既存の違反 3 件のうち 1 件は `.agents/skills/...` 投影パスで IR-077 の投影対応写像スコープで解決されて ok になっており、残る 2 件は bare 参照で IR-008（skill スコープ）の文脈解決で ok になっている。IR-062 は command スコープのみを走査し、SKILL.md の bare 参照への「明示パスへの修正」の促しは references/ 内部については方針 (a) と逆方向である。`src/` 始まりのパスは IR-077 のパス候補外である。"
    resolution: "機械検査の単一所有者は決めず、スコープ別に分担する。bare 参照の文脈解決で他 skill の references/ 配下へ解決されるものは IR-008（SKILL.md と reference ファイル）と IR-062（command 本文）が NG に変更し、IR-077 は解決後に参照元と異なる skill の references/ 配下である明示パス・投影パスを NG として追加する（種別名 cross-skill-references で共通。AG-003、RA-003）。`src/` 原本パスは検出を主張しない。既存 IR の検出方法拡張であり新規 IR ではない。"
  - id: CR-003
    conflict: 方針 (c)「削除を伴う手順へ 1 行を書き加える」の書き込み先として、監督の実測は配布物側の worktree・一時資料の削除手続（worktree-operations.md）と Design 側の docs-chore OU の削除起因参照追随を挙げている。一方、RU-0369 の観測事実は配布物（references）の削除・移動に起因する dangling である。
    resolution: 正規の所有者を authoring Design「配置境界」節（規則）と authoring skill の分割・統合手順（実体）の 1 つに決めた（AG-002、RA-001）。worktree の削除手続は作業領域の後片付けであり配布物のパスを削除しないため変更しない。docs-chore OU の Design 規則は現状のまま。監督が worktree 側を意図していた場合は差し戻し可能。
  - id: CR-004
    conflict: 監督指示は工程記録の種別を completion / decision_change / hold / stop の 4 つと数えているが、record-comments.ts の RECORD_KINDS は hold / decision_change / completion の 3 種であり stop 種別は存在しない。また判断変更は合意変更の記録で必須セクション「撤回対象」を持ち、再開に伴ってコメントを生成しない規約がある。
    resolution: 停止の記録は既存の hold、承認の根拠は既存の decision_change を使う。判断変更の意味は「主な変更対象」の宣言を利用者承認で広げた合意変更とし、撤回対象は当該修正を含まない旧宣言と明記する。承認の観測源は利用者の Case Issue コメントとし、再開時のコメント生成と停止コメントの更新は行わない。新種別を追加しない（AG-004、RA-004）。
  - id: CR-005
    conflict: RU-0370 の承認経路を新規 REQ にするか、既存 REQ-031 への要件行追加にするか。また承認経路という新規 HITL 方針について Decision が必要か。さらに「宣言する変更対象の範囲外だが対象範囲は変わらない」という中間領域が、人間に留保する判断を対象範囲の変更に限定する DEC-048 決定(2) と、対象範囲の変更に req-define 再合意を求める REQ-031-004/019・case-auto Design のもとで一意に分類できるか。
    resolution: "REQ-031（case-run 実行契約）への要件行追加とする。用語を Root Case テンプレートの節名に錨付けし、「主な変更対象」の宣言の外で「対象要件」「対象外」「完了条件」が変わらない修正を、宣言された変更対象を広げる操作承認として定義した。対象範囲は変わらないため DEC-048 決定(2) の留保対象に当たらず、REQ-031-004/019 の再合意経路を代替しない（適合確認済み。AG-004）。既存 REQ-031-004 は blocked からの req-define 再合意経路を定めており、今回の経路は Definition 変更を伴わない場合の追加経路として同じ REQ が所有する。Decision は不要（Decision 禁止ゲート 2・3・5: command 動作仕様、workflow 定義、運用ルールの変更）。方針の確定は利用者（2026-12-30 承認）。"
  - id: CR-006
    conflict: RU-0369 の規則について新規 REQ 行が必要か。
    resolution: REQ 変更なし。REQ-002-017 が「他 skill の内部構造（references 内部パス）へ直接依存しないこと」を既に所有し、Design は workflow-skill-model Design が既に対応宣言を持つ。今回は執筆規則の配置（authoring Design）と機械検査（IR-008・IR-062・IR-077）を整える。
  - id: CR-007
    conflict: RU-0377 の 5 主題について新規 REQ 行が必要か。
    resolution: REQ 変更なし。REQ-099-002（ホスト固有値の集約）、REQ-029-007（harness 固有の実行制御詳細への非依存）、REQ-125-001・010・012（返却サマリ、1工程1セッション、Subagent 粒度）が既に所有する。Design と配布物の手順を更新する。
  - id: CR-008
    conflict: "harness 分離モデル Design「harness 側（実行制御）」節は「起動 API、timeout 等の具体は各 skill の `references/` へ集約」と定めており、利用者確定方針 3「ホスト固有の値は src/opencode/ 側へ置く」と矛盾する。"
    resolution: "利用者確定方針（2026-12-30 承認）とマルチホスト原本モデル Design「ホスト接続領域の配置契約」節を正とし、同節の規定を実行制御の値の配置へ置き換える（AG-007、ACT-DESIGN-043）。起動方法・エージェント型名・状態確認手段のノートは同 Design の配置表のとおり各 skill の `references/` に維持する。ホスト接続領域の reference は installer の投影対象外のため、導入先ではホストの設定を直接確認する手順を正とする。"
  - id: CR-009
    conflict: Design の既存セクションへの内容追加を update の oldText/newText（末尾行 + 追記分）で表すと、組立検査器の事後条件（置換後に old_text が残らないこと）に反して拒否される。一方、req-draft-output.md の append operation は target_area を新規セクションの見出しとし、同名見出しの既存時はスキップされるため、既存見出しを target_area とした追記は case-ready の Definition 適用でスキップされる。
    resolution: "Design 文書の契約（req-draft-output.md）を正とし、既存セクションへの内容追加は append operation で既存セクション配下の新規サブセクション（placement: tail、anchor: 既存見出し、content は新規見出し行から始まる）として加える。既存行の変更は update（置換後に old_text が残らない本文の書き換え）で行う。検査項目表と exemption 表への行追加は、同じ列構造の表を持つサブセクションとして加える。REQ ファイルへの要件行追加は REQ の append 契約を使う。"
  - id: CR-010
    conflict: RU-0377 の「残作業のみの委譲」を case-auto Design「工程・投入境界のハンドオフ」節に置く案は、状態別回復を所有する「子 task 中断回復パス」節と、回復系例外手順の状態表 (a)「commit 済み・PR 未作成は実装の再委譲を起こさない」・REQ-031-030「成果物実在は実行を再委譲せずに回収」と整理されていなかった。終端報告なしの中途 commit は完了とも未完了とも読めた。
    resolution: 状態別回復の正は case-auto Design「子 task 中断回復パス」節とし、同節に規則を追記する（ACT-DESIGN-042）。終端報告なしの中途 commit は完了条件の充足が確認できるまでは完了として扱わず、退避証跡が有効で残作業がある場合は残作業のみを再委譲する。回復系例外手順の状態表 (a) の判定条件に「子の終端報告があり完了条件の充足が確認できること」を明記する（RA-006）。再開点決定の Script は変更しない。
operation_units:
  - ou_id: OU-001
    source_ru: RU-0369
    target_design: docs/designs/skills/agentdev-authoring.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0370
    target_req: REQ-031
    target_design: docs/designs/commands/case-run.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0377
    target_design: docs/designs/workflows/references/delegation-types-and-constraints.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
result: {}
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      1. `rg -n "skills/agentdev-[a-z-]+/references/" src/common` を実行し、投影パス形式の他 skill の references/ 参照が 0 件であることを確認する（bare 形式は rg で自 skill 参照と区別できないため、TS-003 の機械検査で判定する）。
      2. TS-003 の全量実行で IR-008 の cross-skill-references が 0 件であることを確認する。
      3. 手動読合（反例 grep は行わない）: authoring Design「配置境界」節に規則があること、「委譲定義の執筆基準」節に command 限定の規則が残っていないこと、authoring skill の SKILL.md・design-principles.md・delegation-standards.md と向け替え対象の 3 ファイルが新規則に沿っていることを読んで確認する。
    pass_criteria: 1 と 2 が 0 件であること。3 は読合結果を記録すること。プロンプト本文の文言は文字列照合で固定しない。
  - id: TS-002
    target_item: AG-002
    verification: |-
      1. `git diff --name-only` の対象ファイル一覧に worktree-operations.md が含まれないことを確認する。
      2. 手動読合: authoring Design「配置境界」節に削除時の検索規則があること、placement-and-granularity.md の分割・統合の手順に削除・移動するパスの検索が 1 行あることを読んで確認する。
    pass_criteria: 1 が成立すること。2 は読合結果を記録すること。
  - id: TS-003
    target_item: AG-003
    verification: |-
      1. `bun test ./src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts` を実行する（describe `IR-008 / IR-062: パス参照実在` と `IR-077: distributed-markdown-path-reference（REQ-010-089）`）。
      2. 新規 fixture を同一ケースに加える: reference ファイルと SKILL.md から他 skill の references/ を指す bare 参照（期待 ruleId IR-008）、`.agents/skills/<他 skill>/references/x.md` の投影パス（期待 ruleId IR-077）、自 skill の references/ への bare 参照（期待: 報告されない）、他 skill の scripts/ への reference ファイルからの bare 参照（期待: cross-skill-references として報告されない）。
      3. リポジトリルートで integrity 検査エンジン cli.ts の全量実行を行い、cross-skill-references の件数と IR-016（copy 投影整合）の結果を記録する。
    pass_criteria: "テストがすべて pass すること。全量実行で cross-skill-references が 0 件、IR-016 の違反が 0 件であること。反例: 既知の 3 件の形式が NG として報告されない場合、自 skill の参照または他 skill の scripts/ が cross-skill-references として報告される場合、同一参照に IR-008 と IR-077 が重複して付く場合は不合格。"
  - id: TS-004
    target_item: AG-004
    verification: |-
      1. integrity 検査エンジンの traceability check を実行し、REQ-031 の新規行が uncovered でないこと（case-run Design の ADF-COVERS(design) 宣言に追加済み）を確認する。
      2. `bun test ./src/common/skills/agentdev-workflow-case-run/scripts/` を実行し、record-comments の種別が hold / decision_change / completion の 3 種のままであることを確認する。
      3. 手動読合: REQ-031 の要件行、case-run Design「承認・HITL 境界」節（承認点を持たない規定の更新と承認経路）と「対象外」節、execution contract 消費境界の reference、PR base 節、case-run SKILL.md「委譲結果と停止」節、delegation-and-result.md の判断変更の行を読んで確認する。
    pass_criteria: "1 と 2 の機械検査が pass すること。3 は読合結果を記録すること。読合で不合格とする例: Definition 変更を伴う場合まで同じ PR で修正する手順、case-run が Issue 本文を書き換える手順、判断変更の撤回対象を空欄または「該当なし」にする手順、自走中に承認点を追加する手順。"
  - id: TS-005
    target_item: AG-005
    verification: |-
      1. `check_distribution_boundary.ts` の `--profile source` を実行し、新規違反 0 件を確認する。
      2. 手動読合: delegation-and-result.md「STEP-S4 委譲 prompt の必須指示一覧」、delegation-prompt-construction.md の委譲プロンプト雛形と委譲契約必須要約、委譲制約 Design の委譲粒度の行、case-run 実行 adapter Design の雛形埋め込み節を読んで確認する。
    pass_criteria: "1 が 0 件であること。2 は読合結果を記録すること。読合で不合格とする例: 0 件実行を合格扱いする記述、子の最終応答を受領経路とする記述、共通本文にホスト固有の値を置く記述。"
  - id: TS-006
    target_item: AG-006
    verification: |-
      1. `bun test ./src/common/skills/agentdev-workflow-case-auto/scripts/` を実行する。
      2. 手動読合: case-auto Design「子 task 中断回復パス」節、case-auto SKILL.md の待機の箇条書き、delegation-and-result.md「回復系例外手順」の状態表 (a) の判定条件を読んで確認する。
    pass_criteria: "1 が pass すること。2 は読合結果を記録すること。読合で不合格とする例: 完了判定を子の最終応答に依存する記述、終端報告なしの中途 commit を完了として扱い残作業を再委譲しない記述、全件やり直しの再委譲を指示する記述。"
  - id: TS-007
    target_item: AG-007
    verification: |-
      1. `rg -n -i "glm|gpt|claude|sonnet|opus|haiku" src/common/skills/agentdev-workflow-case-run src/common/skills/agentdev-workflow-case-auto` を実行し、モデル名が 0 件であることを確認する。
      2. `rg -n -i "(tool-call|無活動|タイムアウト)[^。]*[0-9]+" src/common/skills/agentdev-workflow-case-run src/common/skills/agentdev-workflow-case-auto` を実行し、数値を伴う上限・タイムアウトの記載が 0 件であることを確認する。
      3. 手動読合: harness 分離モデル Design「harness 側（実行制御）」節、`src/opencode/references/delegation-execution-values.md` の各値に設定所在または確認手順が添えられていること、`src/opencode/README.md` の配置内容表を読んで確認する。
    pass_criteria: "1 と 2 が 0 件であること。3 は読合結果を記録すること。読合で不合格とする例: 確認できていない値を確定値として reference に書いた記載、共通本文にホスト固有の値を置いた記載。"
realization_actions:
  - id: RA-001
    concern: authoring skill の配布物を他 skill の references/ 内部へのパス禁止と削除時の検索に合わせて更新する
    responsibility: agentdev-authoring（Capability Skill）。規則の正は agentdev-authoring Design「配置境界」節。
    ownership_hints:
      - src/common/skills/agentdev-authoring/SKILL.md「委譲定義の執筆基準」節の command 限定の行を配置境界の規則への参照へ置き換える
      - src/common/skills/agentdev-authoring/references/design-principles.md の「スキル間参照は起点を明示した相対パス」規則を「他 skill の references/ 内部へのパスは書かず、skill 名と責務名で参照する」へ書き換える
      - src/common/skills/agentdev-authoring/references/delegation-standards.md の「他 Skill 参照境界」節と delegated_check の委譲先の記述で、主語を command と skill の両方に広げ、他 skill の内部 reference path を直接指定しない規則を維持する
      - "src/common/skills/agentdev-authoring/references/placement-and-granularity.md の references/* の分割・統合の手順に、削除・移動するパスの全配布物への検索と残存参照の解消を 1 行として加える"
    intent: 配布物の規則を Design と一致させ、dangling の発生元（執筆時の直ポインタと削除時の検索漏れ）を手順として塞ぐ。配布物に REQ-ID や docs/ のパスを書かない。
    verification_refs:
      - TS-001
      - TS-002
    source_items:
      - AG-001
      - AG-002
  - id: RA-002
    concern: 既存の 3 件の他 skill の references/ 直ポインタを参照先 skill の SKILL.md へ向け替える
    responsibility: agentdev-workflow-lifecycle、agentdev-issue-management、agentdev-quality-gates（各 Capability Skill）の reference ファイル。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-lifecycle/references/reference-resolution.md の参照節にある `.agents/skills/agentdev-workflow-case-run/references/delegation-and-result.md` を指す行を、`agentdev-workflow-case-run` の SKILL.md（配布依存境界 最終 gate の所有者）を指す形へ向け替える"
      - "src/common/skills/agentdev-issue-management/references/update-and-reconcile.md の `agentdev-epic-tracker` の references/epic-reflect-coordination.md への bare 参照を、`agentdev-epic-tracker` の SKILL.md（per-Epic 排他制御と記録契機別反映の手順の所有者）を指す形へ向け替える"
      - "src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md の `agentdev-git-worktree` の references/worktree-bun-test-environment.md への bare 参照を、`agentdev-git-worktree` の SKILL.md（依存整備の運用規則の所有者）を指す形へ向け替える"
    intent: 既存違反を 0 件にし、機械検査（RA-003）の gate が成立する状態にする。
    verification_refs:
      - TS-001
      - TS-003
    source_items:
      - AG-001
  - id: RA-003
    concern: 他 skill の references/ 内部へのパス参照を検出する機械検査を IR-008・IR-062（bare 参照）と IR-077（明示パス・投影パス）に加える
    responsibility: repo-agentdev-integrity（検証エンジン）。Design の正は IR-008・IR-062・IR-077 のルール文書と rule-ownership.md。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/rules/reference-path-core.ts: bare 参照の文脈解決で解決先が他 skill の references/ 配下である場合を cross-skill-references NG として報告する。references/ 向けの remediation hint を「skill 名と責務名で参照する」へ変更する。references/ 以外の他 skill 資産は従来どおり。参照元 skill は skillDir（command は undefined）、参照先 skill は文脈解決ループの候補から保持する"
      - rules/ir-008.ts（SKILL.md と references/ を走査）と rules/ir-062.ts（command 本文を走査）は同じ detector を呼び、検出結果の ruleId はそれぞれ IR-008・IR-062 とする
      - "rules/distribution-md-core.ts と rules/ir-077.ts: 解決先の配置単位（skillOfDoc と resolvePathCandidates で取得）が参照元と異なり、解決先が references/ 配下である場合を NG として報告する。src/・docs/ 始まりはパス候補外のまま"
      - "scripts/rules/rules.test.ts の describe `IR-008 / IR-062: パス参照実在` と `IR-077: distributed-markdown-path-reference（REQ-010-089）` に正常系・違反系・許容系の fixture を同一ケースで加える（check_reference_paths.test.ts は存在しないため参照しない）"
      - ".opencode/skills/repo-agentdev-integrity/rules/ の copy へ rules/*.ts の同じ変更を反映する（IR-016 がファイル集合・内容一致を検査し、pre-push をブロックする）"
    intent: 注意書きに頼らず、docs-check の既存実行経路で違反を機械検出する。既存 detector の拡張にとどめ、新規 IR や新規 gate を作らない。配布物に REQ-ID や docs/ のパスを書かない。
    verification_refs:
      - TS-003
    source_items:
      - AG-003
  - id: RA-004
    concern: case-run の停止手順に範囲外修正承認経路を加え、判断変更の記録契機を明記する
    responsibility: agentdev-workflow-case-run（Workflow Skill）。Design の正は case-run Design「承認・HITL 境界」節。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/SKILL.md「委譲結果と停止」節の blocked 正規再開経路の箇条書きを更新し、Definition 変更を伴わない範囲外修正について、停止記録（hold）への承認要求の明記、利用者の Case Issue コメントによる承認の待機、修正着手前の判断変更の記録（撤回対象は旧宣言）、同じ PR または新規 PR での修正、PR 作成直前の base 再確認、当該 Issue の検証再実行を並べる
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md「工程記録の取りまとめ反映」節の判断変更の行に、範囲外修正の利用者承認を記録契機として加え、撤回対象と承認コメントの参照を記録することを明記する
      - src/common/skills/agentdev-workflow-case-run/scripts/record-comments.ts は変更しない（判断変更の種別を使い、撤回対象を空欄にしない）
      - docs/designs/commands/case-run.md の frontmatter の ADF-COVERS(design) 宣言へ、REQ-031 に追加した要件行 ID を追加する（traceability check の uncovered を 0 にする）
    intent: cluster ② の case-run で実施された運用を配布物の手順として定め、停止後の再開を正規経路として機能させる。新規の記録種別や Issue 本文の書き換えを導入しない。
    verification_refs:
      - TS-004
    source_items:
      - AG-004
  - id: RA-005
    concern: 委譲 prompt の必須指示にテストの実在確認と 0 件不合格、予算と中間 commit、成果物ファイルの書き出しと親の直接読取、HEAD の参考値扱いと commit 前再確認を加える
    responsibility: agentdev-workflow-case-run（Workflow Skill）。Design の正は委譲制約 Design の委譲粒度の制約と case-run 実行 adapter Design の雛形埋め込み節。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md「STEP-S4 委譲 prompt の必須指示一覧」に 4 項目の指示を 1 項目 1 行で加える
      - src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md の委譲プロンプト雛形と委譲契約必須要約（雛形埋め込み）に 4 項目の要約を埋め込む
      - src/common/skills/agentdev-workflow-case-run/references/harness-delegation.md の委譲可否 probe と実行形式の節にある前提の記述は、0 件実行を不合格とする 1 文だけを加えて更新する
    intent: 委譲先が 0 件のテスト実行を合格として報告する事故、tool-call 上限到達による未 commit の中断、子の最終応答の切り捨て、並列時の HEAD 失効を委譲指示の段階で防ぐ。ホスト固有の値は共通本文に書かず、ホスト接続領域の reference またはホストの設定で確認する旨を書く。
    verification_refs:
      - TS-005
    source_items:
      - AG-005
  - id: RA-006
    concern: case-auto の待機と完了判定の規則に、子の最終応答への非依存と終端報告なしの停止時の状態判定・残作業のみの再委譲を加える
    responsibility: agentdev-workflow-case-auto と agentdev-workflow-case-run（Workflow Skill）。Design の正は case-auto Design「子 task 中断回復パス」節。回復手順の実体は case-run skill の回復系例外手順。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-auto/SKILL.md「orchestration stage モデル」節の待機の箇条書きを更新し、子の最終応答の受領を完了の前提としないこと、終端報告なしの停止時は durable state と harness 固有ノートの状態確認手段で判定し子 task 中断回復パスに従うことを記す
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md「回復系例外手順」の状態表 (a) の判定条件に「子の終端報告があり完了条件の充足が確認できること」を明記し、終端報告なしの中途 commit は退避証跡が有効なら残作業のみを再委譲する旨を加える
      - src/common/skills/agentdev-workflow-case-auto/scripts/src/real-state.ts の再開点決定は変更しない
    intent: 委譲が完了待ちで止まったときに親が子の状態と成果物を durable state から判定できるようにし、無活動停止・利用上限到達後の全件やり直しを防ぐ。
    verification_refs:
      - TS-006
    source_items:
      - AG-006
  - id: RA-007
    concern: OpenCode のホスト固有の実行制御の値を host 接続領域の reference に記録する
    responsibility: src/opencode/（OpenCode ホスト接続領域）。配置契約の正はマルチホスト原本モデル Design「ホスト接続領域の配置契約」節。
    ownership_hints:
      - src/opencode/references/delegation-execution-values.md を新規作成する。子セッションのモデル、1 セッションあたりの tool-call 上限、無活動タイムアウトを項目として置く（起動方法・状態確認手段のノートは各 skill の references/ に維持し、移動しない）
      - 各値には設定所在または確認手順を添える。確認できない値は推測して書かず、確認手順だけを記録する（監督の実測ではモデル名 glm-5.3-flash のみ判明し、設定所在は未確認）
      - "src/opencode/README.md の配置内容表へ `references/` の行を追加する"
      - 共通原本（src/common/skills/agentdev-workflow-case-run、agentdev-workflow-case-auto）からは値を概念名で参照し、src/ のパスを書かない。reference が読めない導入形態ではホストの設定を直接確認する手順を共通本文に置く
      - installer（scripts/install.ps1）は変更しない。src/opencode/references/ は OpenCode 投影対象に含まれない（plugins のみ junction）
    intent: ホスト固有の値を共通原本から分離し、汎用の原則だけを共通本文に置く。値は変動するため設定所在と確認手順を中心に記録する。
    verification_refs:
      - TS-007
    source_items:
      - AG-007
review_dispositions:
  - id: RD-001
    source_ru: RU-0369
    source_item: 要件化の方向-1
    disposition: covered
    reason_code: resolved_by_agreed_item
    reason: 直ポインタ禁止の規則の所有先を authoring Design「配置境界」節とし、REQ-125-023 の適用指針としての位置づけは REQ-002-017 の執筆規則および機械検査として定めた（AG-001、AG-003、CR-006）。
    evidence:
      path: docs/designs/workflows/workflow-skill-model.md
      section: Workflow Skill と Capability Skill の参照契約（REQ-002-017 の対応宣言）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0369
    source_item: 要件化の方向-2
    disposition: covered
    reason_code: resolved_by_agreed_item
    reason: Wave 開始前の外部参照 grep を工程として新設せず、削除を伴う手順（authoring の分割・統合）への 1 行と docs-check による機械検出で塞いだ（AG-002、AG-003、CR-003）。
    evidence:
      path: src/common/skills/agentdev-authoring/references/placement-and-granularity.md
      section: "references/* 分割基準"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0370
    source_item: 要件化の方向-2
    disposition: covered
    reason_code: resolved_by_agreed_item
    reason: 承認者（利用者）、記録先（Case の Issue コメント。承認は利用者の承認コメント、承認根拠は修正着手前の判断変更の記録）、判定箇所（case-run の blocked 処理）を AG-004 として確定した。用語は Root Case テンプレートの節名に錨付けした。方針の確定は利用者（2026-12-30 承認）。
    evidence:
      path: docs/designs/commands/case-run.md
      section: 承認・HITL 境界
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0377
    source_item: 要件化の方向-5
    disposition: covered
    reason_code: resolved_by_agreed_item
    reason: 並行委譲の HEAD 失効 re-check の残部（HEAD 記載は参考値である旨、commit 前の再確認、path 限定 commit）を委譲 prompt の必須指示として AG-005 に含めた。並列兄弟 branch の実差分交差確認は既存のまま。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      section: 並列兄弟 branch 実差分交差確認（commit・push 前置）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0377
    source_item: 要件化の方向-2
    disposition: covered
    reason_code: resolved_by_agreed_item
    reason: harness 固有の値を src/opencode/ の host 接続領域の reference へ集約し（AG-007、RA-007）、harness 固有の手段のノートは各 skill の references/ に維持し、汎用原則を共通本文へ置いた（AG-005、AG-006）。パラメータ化は行わない。値が確認できないものは確認手順として記録する。
    evidence:
      path: docs/designs/foundations/multi-host-canonical-model.md
      section: ホスト接続領域の配置契約（src/opencode/、src/senpi/、src/codex/、src/antigravity/）
      checked_at_commit: null
    related_removed_items: []
assembly_evidence:
  - target_file: docs/designs/skills/agentdev-authoring.md
    target_content_sha256: b4399eed241b3a7868e1aae420caea33d0e5c03e5b59a3654a48340c0a4e0369
    check_scope:
      heading: "### 配置境界"
      start_line: 34
      end_line: 42
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 9f5dd2174df8b204826fb14a5a692d1233d61a926603f53fccfb4ebf8280eb8c
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.387Z"
  - target_file: docs/designs/skills/agentdev-authoring.md
    target_content_sha256: b4399eed241b3a7868e1aae420caea33d0e5c03e5b59a3654a48340c0a4e0369
    check_scope:
      heading: "### 委譲定義の執筆基準"
      start_line: 100
      end_line: 107
    execution_conditions:
      operation: replace
      old_text_sha256: 03d3df9d1e36ff28b519b7c71664da7609e6cc298801587fe0c29627c9c156d1
      new_text_sha256: 5684882926e938d52d4b7625c31b4aaf660a6ef112904233139b1adbadb321b3
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.389Z"
  - target_file: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_content_sha256: 753810ff9af0f4a97ad7a53cac00b9d426b9e73f04400936f26aaba0b3ae9803
    check_scope:
      heading: "# IR-008: Skill references/ 存在"
      start_line: 11
      end_line: 29
    execution_conditions:
      operation: replace
      old_text_sha256: 4435cec740d224735b77bd9b0933536b8a4cbe631e7395a18f785bacf0033cb9
      new_text_sha256: adcb677bc0a9e828d69ac2ff47facc8c2377541f515806d82e6c4e2d0c606922
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.390Z"
  - target_file: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_content_sha256: 753810ff9af0f4a97ad7a53cac00b9d426b9e73f04400936f26aaba0b3ae9803
    check_scope:
      heading: "# IR-008: Skill references/ 存在"
      start_line: 11
      end_line: 29
    execution_conditions:
      operation: replace
      old_text_sha256: 3cd7ef57de49a8232c8b6970cfa6cb6ad4b94fcc81359c8424f9886fa5698b86
      new_text_sha256: 49742b1ba567c65029eefb5007de7b3349760683dcf2b086030c4a44b130caea
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.390Z"
  - target_file: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_content_sha256: 753810ff9af0f4a97ad7a53cac00b9d426b9e73f04400936f26aaba0b3ae9803
    check_scope:
      heading: "# IR-008: Skill references/ 存在"
      start_line: 11
      end_line: 29
    execution_conditions:
      operation: replace
      old_text_sha256: 766b1a8c20ab2da224e5a75bba128178c308b7f31a3244096e65e01b683c481b
      new_text_sha256: a21a77af5e456e4fb02fdf8c5b9d48f8956e5f4f355d7e0011d195a8538102a3
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.390Z"
  - target_file: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_content_sha256: 753810ff9af0f4a97ad7a53cac00b9d426b9e73f04400936f26aaba0b3ae9803
    check_scope:
      heading: "# IR-008: Skill references/ 存在"
      start_line: 11
      end_line: 29
    execution_conditions:
      operation: replace
      old_text_sha256: 36f2aaa5d71f361d20e71153fa4572a245c2bb8686127f3b9518c8ab0e0c3e2e
      new_text_sha256: 11df649863a3d20bb8af648b478403dd70ba07a1d1c6b01bacaaf295d96fd718
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.391Z"
  - target_file: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_content_sha256: 753810ff9af0f4a97ad7a53cac00b9d426b9e73f04400936f26aaba0b3ae9803
    check_scope:
      heading: "# IR-008: Skill references/ 存在"
      start_line: 11
      end_line: 29
    execution_conditions:
      operation: replace
      old_text_sha256: 04a7f9202855ddb9d728d3cff3c0189c7651ff5383d84416726bef01f4c9d34b
      new_text_sha256: a2c55fa441dfcbaceb0eaacd770e894a6ed8776f54d9344e692caaff23bb7194
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.391Z"
  - target_file: docs/designs/integrity/rules/IR-008-skill-references-existence.md
    target_content_sha256: 753810ff9af0f4a97ad7a53cac00b9d426b9e73f04400936f26aaba0b3ae9803
    check_scope:
      heading: "# IR-008: Skill references/ 存在"
      start_line: 11
      end_line: 29
    execution_conditions:
      operation: replace
      old_text_sha256: ae3712df377d0fe34e344e34c79adbb86661119321ca1e8fc503ffdfd4649d9b
      new_text_sha256: f0a0c2dbd96723030f124e3827aad783587611cfefbc10f5cd90791b120beda3
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.391Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## 検出方法"
      start_line: 18
      end_line: 32
    execution_conditions:
      operation: replace
      old_text_sha256: 7928604c810a818b2b0ce148994ceeb42fe411dcf96e641aadea9b0211648ed1
      new_text_sha256: b472591e47418a00970bdc30f735cbf40a0ad8c368f0c6c017a3d2bb9a4ff45e
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.392Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## 検出方法"
      start_line: 18
      end_line: 32
    execution_conditions:
      operation: replace
      old_text_sha256: 0e05d7842be87f25394b21b77546870e7b2e8ff9ab40bcc7df6a95f795431043
      new_text_sha256: eefe92fcbbe54e3958c742b3f6f0c147049d62ee4e8cbd293e6a2737b55b5fc1
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.392Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## カタログフィールド"
      start_line: 37
      end_line: 55
    execution_conditions:
      operation: replace
      old_text_sha256: 9999ad06e98b3e94a4aa6ba555359e4dc84e4618fd2e64ff868f77f5a0f3890c
      new_text_sha256: 2ae1477797adedc58f8acc81e3ab7608ae8b579dd6634e99b5d0bc224ca10df6
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.393Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## カタログフィールド"
      start_line: 37
      end_line: 55
    execution_conditions:
      operation: replace
      old_text_sha256: 343f2ad6f173ab84f2b4562db45fe7d4732788e30ecc0c9672a5f4de1d69b8ee
      new_text_sha256: ec45580256e91da9400a06b8b0c600122002c6e4fe85503fa6b933d2119c5c02
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.393Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## カタログフィールド"
      start_line: 37
      end_line: 55
    execution_conditions:
      operation: replace
      old_text_sha256: 398798b71f0e5f4fcae1ab3a97685338bf014cff25df2c2010b5eef478f53836
      new_text_sha256: 8d8a8167f4a180271fcbe3c97ca6e0510b5e4ee8f15b28a41a050be7396ea02f
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.394Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## カタログフィールド"
      start_line: 37
      end_line: 55
    execution_conditions:
      operation: replace
      old_text_sha256: 81012796147b59bfbae1855a813a78ce4170cb64424c8962776d67278882229f
      new_text_sha256: d2e1e568918b9ffffaef4a6873dea8b785936d52e430c1363db57077db5fb219
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.394Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## 8項目存在条件の充足（IR 存在資格 gate）"
      start_line: 56
      end_line: 66
    execution_conditions:
      operation: replace
      old_text_sha256: 6f0ca6292ef4913de9401b24116f929c6d7f24059d665b770c0b69bff6dfbf50
      new_text_sha256: c6303e39cee31c05c3a50fbaba728536e2264c358ba5c51a1d0efe523a9064bb
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.395Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## 8項目存在条件の充足（IR 存在資格 gate）"
      start_line: 56
      end_line: 66
    execution_conditions:
      operation: replace
      old_text_sha256: 30109122893509e29fde545e4c429dc222a1baa77471fca2681fc9426dc804a4
      new_text_sha256: 188cc5b2634ad424bbf58ead8dc4cab6b8aced44cd75629b390afe2c39aa1579
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.395Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## 8項目存在条件の充足（IR 存在資格 gate）"
      start_line: 56
      end_line: 66
    execution_conditions:
      operation: replace
      old_text_sha256: bd2d6c3c119c653c379a3c160fbdd8addf773cb4808d35a1ce985f5904981d77
      new_text_sha256: c4cb4e396970f3cb5a030684042a172a314e485e72c6ee562e371cf2861c4d0d
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.396Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## 8項目存在条件の充足（IR 存在資格 gate）"
      start_line: 56
      end_line: 66
    execution_conditions:
      operation: replace
      old_text_sha256: a36f6a937b249df9a855a69f46b3c9a24644178ade71e6379defbee1f0275fd5
      new_text_sha256: 28f1317561873f562d59158750f9c30511e2f40e5b872c50f324b45eb0ad04bc
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.396Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## (b) hard governance 追加 gate の充足（blocking strict IR）"
      start_line: 67
      end_line: 78
    execution_conditions:
      operation: replace
      old_text_sha256: e51c8468a85f7b1a47dde08707d83dbf35b6bed52cc6b97269236d3ae8aea82b
      new_text_sha256: ceb6e17b1e6bcc0d8dc85d487bbd6fb4412499b4f9e362d425eeac2a481efba4
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.397Z"
  - target_file: docs/designs/integrity/rules/IR-062-reference-path-existence.md
    target_content_sha256: 2b22021ac1af2c32ae60ef55eabbc71fb9b1e5776150336cf5a1962aa777480e
    check_scope:
      heading: "## (b) hard governance 追加 gate の充足（blocking strict IR）"
      start_line: 67
      end_line: 78
    execution_conditions:
      operation: replace
      old_text_sha256: 6d646c651e7824583505da37b6d313809c0fc798d772b7aa28ca12a5352674ad
      new_text_sha256: 134f458d9b5af6ab64dd4af7aa2ffe6177ec6e76023381334d3db397ef9b4a4d
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.397Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "# IR-077: distributed-markdown-path-reference"
      start_line: 11
      end_line: 68
    execution_conditions:
      operation: replace
      old_text_sha256: 3703536cb72ff76be6b45f0bfe3658df0104ee672360c3e0c1df52587fdc0711
      new_text_sha256: 53611cb273edbfd1e906159c7aa0597cc4b8a74a96805927753d6f246fa7dd9c
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.397Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "# IR-077: distributed-markdown-path-reference"
      start_line: 11
      end_line: 68
    execution_conditions:
      operation: replace
      old_text_sha256: a4f2bc7da8e1549c61ff05375275aa30fffdfe4e734d2c7fa7d18becc0e7932a
      new_text_sha256: fdd68477c94d24cf197aa0e8748d28925500709ac92311157b35df62784e5c23
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.398Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "# IR-077: distributed-markdown-path-reference"
      start_line: 11
      end_line: 68
    execution_conditions:
      operation: replace
      old_text_sha256: 3245d3f0230adb73e1f440de98b68d7d25f57befbe93b19323673f1dfbdeeca1
      new_text_sha256: 9918a81c9be4761878db8511186437c54bf82338eeb8d5bc1ed42d4f0fda3454
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.398Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "# IR-077: distributed-markdown-path-reference"
      start_line: 11
      end_line: 68
    execution_conditions:
      operation: replace
      old_text_sha256: 1efe0d075c2ea56939f21f2f8a123bb09343fa07352e0344a192ed42aa9e0b6a
      new_text_sha256: b020ae6937fa8511f6d74b9f785e615baaaf7b304911d526ad1c56c6833c34b7
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.399Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "# IR-077: distributed-markdown-path-reference"
      start_line: 11
      end_line: 68
    execution_conditions:
      operation: replace
      old_text_sha256: ea757cd97702765cd708f1e5418cf30c374066304943330240564a1fdacb83cd
      new_text_sha256: 970e8a4733968962749aa3ee1941bed295cf8bd5ce22a3bf806d89a9358ddf7b
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.399Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "## 検査項目"
      start_line: 30
      end_line: 37
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 8cb3f496b5108d9e3e1c8d29dccb11c19301550bf67fa1b0f6376c3e3d3a1072
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 5
      added: 5
      removed: 0
    executed_at: "2026-12-31T15:32:28.400Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "## IR-062 との分離"
      start_line: 38
      end_line: 41
    execution_conditions:
      operation: replace
      old_text_sha256: a1cc3744ef46a03699ec25c80bfe1af78ea778d435e53edcc482acba705b874e
      new_text_sha256: 02f0201c64c912decea36cfed95dc6765fb887da86a55582fd19980f4e5925b4
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.400Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "## exemption（許容条件）"
      start_line: 42
      end_line: 51
    execution_conditions:
      operation: replace
      old_text_sha256: 7088cc6248bc3bf1d1f5c5d1bbbbdc2f0b79d3a18db01d64bfe814e5f8af2fb8
      new_text_sha256: 570039c50a79ef57e460301ee8fb4cde10e99b22d72696fcefef6660cc2b6d6f
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.401Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "## exemption（許容条件）"
      start_line: 42
      end_line: 51
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 552f235b18b270c5272a1a164f98367830b8b0365e72be0dc040b28bc831aeb4
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 6
      added: 6
      removed: 0
    executed_at: "2026-12-31T15:32:28.401Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）"
      start_line: 52
      end_line: 61
    execution_conditions:
      operation: replace
      old_text_sha256: afa2584ea7a63ac40a8fb69a88c0a7cd8633378ed92f423bca7d52750e592017
      new_text_sha256: 96170fcaf427710c8dd8816e3a434d70406daf2f08abf6068cf41af8feb9e324
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.401Z"
  - target_file: docs/designs/integrity/rules/IR-077-distributed-markdown-path-reference.md
    target_content_sha256: d318041ad5034920d8c154cc3509f3893bd88f1aba069a11249c5dddac5080bd
    check_scope:
      heading: "## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）"
      start_line: 52
      end_line: 61
    execution_conditions:
      operation: replace
      old_text_sha256: bf3b6e010e6a9acf735f953281455fc6a5ec7ea041a2617471c2e8453a08354f
      new_text_sha256: b368a14b1f14f79038100512197eb3d19d5f8f7ac7156c3a3a94c792af9454f5
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.402Z"
  - target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: 3e87c587f55b1125202f8be6f8e1cbc1e290acade41b84e36234afa27f67f955
    check_scope:
      heading: "## IR 別関連マッピング"
      start_line: 107
      end_line: 142
    execution_conditions:
      operation: replace
      old_text_sha256: ec2e1b265c73f9e51c0868c2486dbd86fc67762d10d035715ed84522ca4a6947
      new_text_sha256: c0ecff16d4d412e53ffdea8175997d677d6d07af4d057426de7f68fd63711ae8
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.402Z"
  - target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: 3e87c587f55b1125202f8be6f8e1cbc1e290acade41b84e36234afa27f67f955
    check_scope:
      heading: "## IR 別関連マッピング"
      start_line: 107
      end_line: 142
    execution_conditions:
      operation: replace
      old_text_sha256: 1eb5c9035b25040cf45881f25c9ef135c3093edcbaf8cce77f71a7bad0a4def7
      new_text_sha256: 172c02e1a33f711cc0addc85d1244159076627f52f38cf5955507fcc2f5c18a0
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.403Z"
  - target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: 3e87c587f55b1125202f8be6f8e1cbc1e290acade41b84e36234afa27f67f955
    check_scope:
      heading: "## IR 別関連マッピング"
      start_line: 107
      end_line: 142
    execution_conditions:
      operation: replace
      old_text_sha256: 1af0958dcb238250d18589879108a93671e0fc26a14dc0a18f9f255885e5ff31
      new_text_sha256: 5679174c2c48bf11e7da767278decbb7abfdb9693a6a67f7ea1df35775bb85f1
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.404Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: c3a429cc3a8e92beb0156a1decac38032220673f5ee85f82f5270b8c9c8c2c08
    check_scope:
      heading: "## 承認・HITL 境界"
      start_line: 46
      end_line: 51
    execution_conditions:
      operation: replace
      old_text_sha256: 7cd1e13bae9b307cad06d860a37fbf9776581b739dd1d639b70fec315ddc4a24
      new_text_sha256: d91e4ea55f05858c2e25e1801f3a6b7852e8d9843dad30d5ab7358149da8ff44
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.405Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: c3a429cc3a8e92beb0156a1decac38032220673f5ee85f82f5270b8c9c8c2c08
    check_scope:
      heading: "## 承認・HITL 境界"
      start_line: 46
      end_line: 51
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 096f6ca343c14fcfdc6099869f72e4807daa8689cc886bbbb7501554c85c580f
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 3
      added: 3
      removed: 0
    executed_at: "2026-12-31T15:32:28.407Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: c3a429cc3a8e92beb0156a1decac38032220673f5ee85f82f5270b8c9c8c2c08
    check_scope:
      heading: "## 対象外"
      start_line: 172
      end_line: 189
    execution_conditions:
      operation: replace
      old_text_sha256: ce31544297eb591f1cea24e1d37a1ff16496d65ca3f057c4511e92769810c88c
      new_text_sha256: 1c4ca049b22918b7e28bb4ab1e38d93fe0df7a46fd2e460e2212c1da0b6f44fb
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.408Z"
  - target_file: docs/designs/commands/case-run.md
    target_content_sha256: c3a429cc3a8e92beb0156a1decac38032220673f5ee85f82f5270b8c9c8c2c08
    check_scope:
      heading: "## 作業用 worktree 作成元と PR base（REQ-031-024 の実行詳細）"
      start_line: 169
      end_line: 171
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 88a4daeecf2d3f9637c63bebf941a302c7e16bdcf724c026168c33aad41110e8
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.409Z"
  - target_file: docs/designs/commands/case-run/references/execution-contract-consumption.md
    target_content_sha256: da08a7d897ac8255036eb5998ab75230cd2b24b6a2d2a2a084bb7b19ebf5a7c7
    check_scope:
      heading: "### blocked 遷移と Issue 更新の取扱い"
      start_line: 31
      end_line: 40
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 8c4da663dac33079c5393500a7ef92440dc4905fa3a61dbb177fa42cb44336ad
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 3
      added: 3
      removed: 0
    executed_at: "2026-12-31T15:32:28.410Z"
  - target_file: docs/designs/workflows/references/delegation-types-and-constraints.md
    target_content_sha256: 8cd2fe93b78b8b411a19399c4bd4ed5f45a9bfebab8f78315279e98edfc921da
    check_scope:
      heading: "## 委譲制約（10）"
      start_line: 31
      end_line: 49
    execution_conditions:
      operation: replace
      old_text_sha256: 205a9f2293af646e7d45b82fcdee4e750490f8daed3ef606036bbd4bce29a8ec
      new_text_sha256: 52928456d88ec5a13bb4d639f03a1d61bd178b9a1b4166ba9cf5d3a8e18ab1eb
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.411Z"
  - target_file: docs/designs/commands/case-run/references/case-run-execution-adapter.md
    target_content_sha256: 126a2a084b30bc6aba6a35be5881c543333b074d1058eceae10936fa6a46df90
    check_scope:
      heading: "## 委譲プロンプト雛形への必須契約要約の埋め込み（RU-0162）"
      start_line: 168
      end_line: 171
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: f9a3a735f4cc7b78ac23ae5f2ad8b01e342f855536d418194d470c42a2b90017
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.411Z"
  - target_file: docs/designs/commands/case-auto.md
    target_content_sha256: 18e434a3a093d941c69c1dc28289527bee77dc9cca24c2fd6d6e486b5d982903
    check_scope:
      heading: "## 子 task 中断回復パス（REQ-034-029、REQ-034-051、REQ-034-052、REQ-034-053）"
      start_line: 180
      end_line: 183
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 019eb444ad9bd73fb5b48703fc76c2890d451889d58fdd4a39dafdab80bd4fc2
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary:
      pre:
        count: 2
        all_ok: true
      post:
        count: 2
        all_ok: true
    diff_compact:
      changed_lines_count: 3
      added: 3
      removed: 0
    executed_at: "2026-12-31T15:32:28.412Z"
  - target_file: docs/designs/foundations/harness-separation-model.md
    target_content_sha256: acfc6eb3ed7660f907b24b41d3006a62b043b733b8af5f805d395f529f5f8e2b
    check_scope:
      heading: "### harness 側（実行制御）"
      start_line: 62
      end_line: 77
    execution_conditions:
      operation: replace
      old_text_sha256: d13e4c806ae9d169ee7f1c9e0b8d6667f81cd47081abf7285dd694a6cc30a27f
      new_text_sha256: ae4e6ef3a939f9954a399c258b4f03e9f52aad68df235ca1fb2eacea4e119d6f
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references:
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: "2026-12-31T15:32:28.413Z"
case_open_hints:
  epic_needed: false
  decomposition:
    scale_reason: 影響ファイル数は OU-001 が Design 5 件と配布物 7 件と検証エンジン 6 件（copy 投影 5 件を含む）、OU-002 が Design 3 件と配布物 2 件、OU-003 が Design 4 件と配布物 4 件とホスト接続領域 2 件。個々の変更は既存規則の置換と追記が中心で、標準の Design 保存経路で完結するため各 OU を standard とする。
    plan: "OU-001（RU-0369）: authoring Design の配置境界と委譲定義の執筆基準、IR-008・IR-062・IR-077・rule-ownership の更新と authoring・lifecycle・issue-management・quality-gates skill、検証エンジンの実装と copy 投影。OU-002（RU-0370）: REQ-031 への要件行追加、case-run Design の承認・HITL 境界・対象外・PR base 節、消費境界 reference の更新と case-run skill の手順。OU-003（RU-0377）: 委譲制約 Design、case-run 実行 adapter Design、case-auto Design、harness 分離モデル Design の更新と case-run・case-auto skill の手順、src/opencode/ の reference 新規作成と README。3 Issue はそれぞれ単独で完結する。"
    issues:
      - "Issue-1: OU-001（RU-0369）cross-skill references の禁止規則と機械検出"
      - "Issue-2: OU-002（RU-0370）Definition 変更を伴わない範囲外修正の承認経路"
      - "Issue-3: OU-003（RU-0377）委譲制御の手順更新とホスト固有値の分離"
  wave_hints:
    - 3 Issue に技術的依存はない。OU-002 と OU-003 は src/common/skills/agentdev-workflow-case-run の SKILL.md と references/delegation-and-result.md を異なる節で修正するため、並列実行する場合は case-ready の変更対象重複検出の競合リスク情報を参照し、直列実行（OU-002 → OU-003）を推奨する。
    - "OU-001 の機械検出は既存違反 3 件の解消と新規違反 0 件を gate とするため、RA-002 の向け替えを同じ Issue に含める。検証エンジンの rules/*.ts を変更した場合は .opencode/skills/repo-agentdev-integrity/rules/ の copy へ同じ変更を反映しないと IR-016 が pre-push をブロックする。"
  risk_analysis:
    five_boundary_check:
      dependency: 影響なし（新規依存の追加なし）
      client_server: 影響なし
      execution: 影響なし（docs-check の既存実行経路に乗る）
      build_runtime: 影響なし
      environment_propagation: 影響なし（installer の変更なし。src/opencode/references/ は導入先へ投影しない）
    case_specific_risks:
      - id: R-01
        boundary: execution
        risk: IR-008・IR-062・IR-077 の検出強化により、既知の 3 件以外の既存違反が検出される可能性
        projected_to:
          - TS-003
      - id: R-02
        boundary: dependency
        risk: OU-002 と OU-003 が case-run skill の同一ファイルを異なる節で修正する競合
        projected_to:
          - TS-004
          - TS-005
      - id: R-03
        boundary: environment_propagation
        risk: ホスト固有の値（モデル設定の所在、tool-call 上限、無活動タイムアウト）が実行時点で確認できず、src/opencode/ の reference に確認手順だけが記録される
        projected_to:
          - TS-007
  significant_change_notice:
    notified_before_save: true
    items:
      - IR-008（SKILL.md と reference ファイル）と IR-062（command 本文）は、他 skill の references/ 配下へ文脈解決される bare 参照を cross-skill-references NG として報告する（references/ 内部について「明示パスへの修正」の促しを置き換える）。IR-077 は解決後に他 skill の references/ 配下を指す明示パス・投影パスを NG として追加する。既存の docs-check が blocking 検査のため、既存違反 3 件（投影パス 1 件、bare 2 件）を同じ Issue で解消する。
      - harness 分離モデル Design「harness 側（実行制御）」節の「起動 API、timeout 等の具体は各 skill の references/ へ集約」規定を、実行制御の値はホスト接続領域の reference へ記録し harness 固有のノートは各 skill の references/ に置く規定へ置き換える。ホスト接続領域の reference は installer の投影対象外で、導入先ではホストの設定を直接確認する手順を正とする。
      - case-run に範囲外修正承認経路を加える（停止 hold 記録 → 利用者の Case Issue コメントによる承認 → 再開 → 修正着手前の判断変更の記録 → 同じ PR または新規 PR での修正 → base 再確認 → 検証再実行）。承認者は利用者。case-run Design「承認・HITL 境界」節の承認点を持たない規定と「対象外」節のスコープ拡大の記載を更新する。
      - REQ-031 に要件行を 1 件追加する（Definition 変更を伴わない範囲外修正の承認経路）。
      - Design の既存セクションへの内容追加は、Design 文書の契約（req-draft-output.md）に従い append（既存セクション配下の新規サブセクション）で行い、既存行の変更は update で行う。
  design_coverage_precheck: REQ-002-017 は workflow-skill-model Design が既に対応宣言を持つ（authoring Design は執筆規則の適用を記述するため宣言を追加しない）。REQ-031 に追加する要件行は case-run Design の ADF-COVERS(design) 宣言へ追加する（RA-004、TS-004）。REQ-031 の要件表は 2 列（ID、要件）で、追記行は同じ列構造に合わせる。要件行 ID は case-ready の採番結果に従う。
  decision_judgment:
    needed: false
    basis: Decision 禁止ゲート 2（command 動作仕様）・3（workflow 定義・状態遷移）・4（命名規約・ディレクトリ規約）・5（運用ルール）のいずれかに該当し、REQ 更新（REQ-031 への追加）と Design 更新として整理した。新規 HITL 方針（範囲外修正の承認経路）の確定は利用者（2026-12-30 承認）であり、エージェントは確定していない。承認経路の対象範囲の捉え方は DEC-048 決定(2) との適合確認済み（CR-005）。
    affected_items:
      - AG-001
      - AG-004
      - AG-007
  adversarial_review:
    executed: true
    mode: "default-on。独立 2 stream を oracle へ並行委譲した（A: 既存契約との整合、B: 機械検査の実現性）。Reviewee は各 finding の根拠を実ファイルで再検証し、受理した finding を draft へ反映した。"
    note: "finding 16 件（本質的 14、非本質的 2）。未解決の本質的争点 0 件。反証で解消したものは F-A04(1) のみ（harness 分離モデル Design L67・L105 は harness 固有ノートの配置規定であったため、L71 の置換を実行制御の値の配置へ狭めて矛盾を解消し、L67・L105 は変更しない）。対象外の既存不整合: case-run Design L84 は agentdev_handoff の停止を無条件に記載し、skill 側の repo 種別分岐（upstream-handoff.md L21）と既存で不一致。"
    streams:
      - "A: 契約整合（F-A01〜F-A08、handoff_flag_effect）"
      - "B: 機械検査の実現性（F-B01〜F-B08、existing_hits 3 件）"
    findings_total: 16
    essential_total: 14
    accepted_total: 16
    counter_resolved:
      - "F-A04(1): ACT-DESIGN の L71 置換を実行制御の値（モデル、tool-call 上限、無活動タイムアウト）の配置へ狭め、起動方法・エージェント型名・状態確認手段のノートは L67・L105 のとおり各 skill の references/ に維持する"
    unresolved_essential: []
    non_essential_accepted:
      - "F-B06: TS-007 の rg パターンをモデル名と数値を伴う上限・タイムアウトに絞った"
      - "F-B08: RA-007 に src/opencode/README.md の配置内容表への 1 行追加を加えた"
    convergence_audit: 反映後に次を再検証した。Design 向けの追記がすべて update（末尾行を含む置換）で組立検査に合格すること。IR-008（skill スコープ）・IR-062（command スコープ）・IR-077（投影・明示パス）の分担が実装のスコープと一致すること。承認経路の用語が Root Case テンプレートの節名に錨付けされ、DEC-048 決定(2)、REQ-031-004/019、case-auto Design の承認点規定と両立すること。test strategy の合格判定が機械検査結果に置かれ、本文の文言照合を機械判定に使わないこと。合意候補へ新たに混入した欠陥は検出されなかった。
```

# summary

- まとまり⑤（RU-0369・RU-0370・RU-0377）を 3 OU = 3 Issue として定義した。REQ は REQ-031 への 1 行追加のみ、Decision はなし。
- RU-0369: 他 skill の `references/` 内部へのパス禁止の規則を authoring Design「配置境界」節へ移した。既存 3 件（投影パス 1 件、bare 2 件）は参照先 skill の SKILL.md へ向け替える。削除時の検索は authoring の分割・統合手順に 1 行を加える。機械検出は IR-008・IR-062（bare 参照）と IR-077（投影・明示パス）に分担して加える。
- RU-0370: 「主な変更対象」の宣言の外で「対象要件」「対象外」「完了条件」等が変わらない修正は、停止（hold 記録）→ 利用者の Case Issue コメントによる承認 → 再開 → 修正着手前の判断変更の記録 → 同じ PR または新規 PR での修正 → base 再確認 → 検証再実行で進む経路を REQ-031 と case-run Design に定めた。
- RU-0377: 委譲 prompt の必須指示と case-auto の待機・中断回復の規則を更新した。ホスト固有の実行制御の値は `src/opencode/` の reference へ記録し、harness 固有のノートは各 skill の `references/` に維持する。
- 組立検査: Design 操作 43 件すべて assemble-draft-section の dry-run に合格した（assembly_evidence 参照）。Design への内容追加は Design 文書の契約に従い append（新規サブセクション）で、既存行の変更は update で行う。
- adversarial-review: 実行済み
- 未解決質問 0 件、auto_ready は true。
