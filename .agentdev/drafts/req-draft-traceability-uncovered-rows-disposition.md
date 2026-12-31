---
draft_type: req_draft
topic_slug: traceability-uncovered-rows-disposition
status: draft
created_at: 2026-12-31T16:39:48+09:00
source_rus: [RU-0373, RU-0376]
---


# draft-data

```yaml
work_type: maintenance

scale: large

summary: トレーサビリティ対応なし行 27 行の処分を確定する。実現実体が要件文書自体・Git 履歴・現行 corpus の状態である 8 行（REQ-051-003、REQ-051-004、REQ-103-016、REQ-103-017、REQ-103-020、REQ-103-021、REQ-103-026、REQ-094-006）を廃止して物理削除し、Design 5 件・policy.yaml・sidecar 8 本・欠番表の参照を同一の Definition 変更で整理する。実装側 4 行（REQ-003-029、REQ-094-008、REQ-094-009、REQ-094-012）は要件文書自己対応宣言で閉じ、検証側 13 行は恒続的な検証手段の宣言がない行として traceability/policy.yaml の verification optional へ根拠記録付きで登録する。あわせて REQ-037-002 の「intake-capture」を現存する intake 取り込みの文言へ改める。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      REQ-051-003、REQ-051-004、REQ-103-016、REQ-103-017、REQ-103-020、REQ-103-021、REQ-103-026、REQ-094-006 の 8 行を廃止し、要件テーブルから物理的に削除する。自己宣言や optional 登録では残さない。廃止の根拠は、実現実体が要件文書自体・Git 履歴・現行 corpus の状態であり、恒久的な実装成果物も恒続的な検証手段も置かない行であること（RU-0373・RU-0376）。
      廃止に伴う参照の整理は同一の Definition 変更に含める。Design 5 件の行 ID 参照（AG-005）、traceability/policy.yaml の optional 登録解除（AG-006）、REQ-094-006 の implementation 宣言の削除（AG-007）、REQ-103 受け入れ条件対応表の整理（AG-002）、REQ-094-003 の語列挙の整合（AG-004）、欠番表への追記（AG-012）。
      廃止 8 行の ID を docs/（docs/reports/ 配下の歴史記録を除く）、traceability/、src/、.agentdev/extensions/ から 0 件にする。
  - id: AG-002
    content: |
      REQ-103.md の受け入れ条件対応表のうち、廃止行のみを定義所在とする AC-02（REQ-103-016、REQ-103-017）、AC-09（REQ-103-020）、AC-10（REQ-103-021）、AC-13（REQ-103-026）の 4 行を表から削除する。残る AC 番号を付け替えず、欠番を維持する。REQ-103-031 は「受け入れ条件対応節に定義のある AC-01 から AC-17 まで」を判定対象と定めており、削除後の表に適合するため、REQ-103-031 の文言は変更しない。節冒頭の説明文は「AC-01〜AC-17 のうち本表に定義のあるものを個別に判定する」へ読み替える。
  - id: AG-003
    content: |
      REQ-051 は 2 行（003、004）の廃止により要件行が残らないため、ファイル単位で RETIRE する。Definition 変更（設計 PR）では要件テーブルから 2 行を削除し、traceability/policy.yaml の verification 軸・design 軸の optional 登録を解除し、numbering-policy の欠番表から REQ-051 の行を除去する。
      ファイルの物理削除は前例（Epic #4566 の RA-001）に従い、実現面の docs-chore OU として作業 PR で行う。削除と同一の変更で次の参照を整理する。docs/requirements/REQ-052.md の適用範囲にある「ガードレール識別体系（REQ-051）、」、docs/designs/responsibilities/req-impact-map.md の影響マトリックスの REQ-051 行、docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md の「連番制度の廃止（REQ-051）に伴う」、docs/decisions/DEC-022.md の related_reqs と結果節の REQ-051、docs/decisions/DEC-062.md の related_reqs の REQ-051、traceability/japanese-terminology-correction.yaml の docs/requirements/REQ-051.md ブロック。docs/reports/ 配下の歴史記録は変更しない。廃止 REQ の保持体（アーカイブ文書）は作らない。
  - id: AG-004
    content: |
      REQ-094-003 の共通行の語列挙から「006 変更禁止、」を除去する。REQ-094-006 の廃止に伴う整合であり、REQ-094-003 の意味を変えない。
  - id: AG-005
    content: |
      廃止行を参照する Design 5 件を次のとおり整理する。節の論点を変えず、参照されている要件行 ID と、廃止行の内容を複製する文だけを除去する。
      (1) docs/designs/foundations/operating-model.md: H1 直下の位置づけ段落から REQ-103-020・REQ-103-021 の参照を除去する。ヘッダの ADF-COVERS(design) 宣言から REQ-103-016・REQ-103-020・REQ-103-021 を除去し、REQ-103-001 と REQ-103-027 の対応を残す（Design 保存内部責務のヘッダ宣言ブロックの確認による反映。REQ-021-026）。
      (2) docs/designs/foundations/responsibility-boundaries.md: 「REQ-096 と DEC-048 との関係（全面再評価の処遇判定材料）」節から REQ-103-016 の参照を除去する。
      (3) docs/designs/quality/quality-gate-model.md: 「統制種別と必要性（REQ-103-018・019）」節の ledger 行と「統制種別の検証体制（REQ-103-018・019 の検証方法）」節から REQ-103-017 の参照を除去する。
      (4) docs/designs/workflows/lifecycle-state-machine.md: 「状態契約の関連規則」節から REQ-103-020 の参照を含む文を除去する。
      (5) docs/designs/responsibilities/document-type-responsibilities.md: ヘッダの ADF-COVERS(design) 宣言から REQ-094-006 を除去する。本文の変更はない。設計 PR の宣言追随で反映する（前例: 設計 PR 7ea69f036 による Design ヘッダ宣言の編集）。
      セクション置換の適用後、次の見出し行の前に空行 1 行を維持する。
  - id: AG-006
    content: |
      traceability/policy.yaml から次の optional 登録を解除する。
      verification 軸: REQ-051(003)、REQ-051(004) のコメントとエントリを削除する。REQ-103(016、017、026、027、028、029、030、031) のグループコメントを REQ-103(027、028、029、030、031) へ編集し、REQ-103-016・017・026 のエントリを削除する。
      design 軸: REQ-051(003)、REQ-051(004) のコメントとエントリを削除する。
      解除は廃止行の削除と同じ Definition 変更（設計 PR）で行う（REQ-021-028、REQ-021-032 の準用）。設計 PR の適用経路以外で policy.yaml を編集しない。
  - id: AG-007
    content: |
      REQ-094-006 の implementation 宣言を traceability sidecar から削除する。対象は 7 本 42 箇所である。japanese-terminology-correction.yaml（20 箇所）、japanese-prose-correction.yaml（3 箇所）、decisions-terminology-batch.yaml（14 箇所）、agentdev-workflow-req-define.yaml（1 箇所）、agentdev-workflow-learning-promote.yaml（1 箇所）、agentdev-workflow-case-auto.yaml（2 箇所）、agentdev-workflow-backlog-auto.yaml（1 箇所）。REQ-094-006 のエントリ行のみを除去し、他行の宣言と sidecar の構造を保持する。
      あわせて ra010-traceability-modernization.yaml の design 宣言から REQ-103-017 と REQ-103-026 のエントリを除去する。
      削除前に、src/ 配下の配布物本体に REQ-094-006 の inline ADF-COVERS 宣言が 0 件であることを確認する（REQ-021-030）。削除は廃止行の削除と同じ Definition 変更（設計 PR）で行う。
  - id: AG-008
    content: |
      実装側 4 行（REQ-003-029、REQ-094-008、REQ-094-009、REQ-094-012）は要件文書自己対応宣言（agentdev-traceability Design「要件文書自己対応宣言」節、Epic #4536 AG-007）で閉じる。
      REQ-003.md の frontmatter 終了行の直後に、空行を挟まず次の宣言行を追加する。
      <!-- ADF-COVERS(implementation): REQ-003-029（否定的状態要件であり、要件文書自体が実現の実体。ハーネス内部メトリクスの管理対象外を保つ恒久的な実装成果物を持たない） -->
      REQ-094.md の frontmatter 終了行の直後に、空行を挟まず次の宣言行を追加する。
      <!-- ADF-COVERS(implementation): REQ-094-008, REQ-094-009, REQ-094-012（語彙管理の区別軸・固定置換の限定・用語選択原則の継続適用を定める状態要件であり、要件文書自体が実現の実体。3 行はリポジトリに実装成果物を持たない） -->
      書式は REQ-133.md の宣言行に倣い、注記内に要件行 ID と宣言の終了記号を書かない。宣言行の追加は要件行の意味の変更に該当しないため（REQ-021-034）、Definition 保存操作ではなく case-run の実現面として行う。4 行の verification 軸の optional 登録は現行のまま維持する。
  - id: AG-009
    content: |
      検証側 13 行（REQ-001-003、REQ-001-062、REQ-010-005、REQ-010-006、REQ-010-007、REQ-010-009、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003、REQ-034-007）を traceability/policy.yaml の verification optional へ登録する。新しい試験は作らない。13 行の文言変更と RETIRE は行わない。
      登録は verification.optional の末尾へ、既存ブロックと同じ書式（行別のコメントと行エントリ）で追加する。コメントには「恒続的な検証手段の宣言なし（現行 corpus 実測）」と行別の根拠を記録する。REQ-001-003、REQ-010-006、REQ-010-007 は検証の実体を特定できない行。REQ-010-005、REQ-010-012、REQ-010-079、REQ-010-083、REQ-019-001、REQ-019-002、REQ-019-003 は検証の実体が入口（cli.ts）または実装そのものである行。REQ-001-062 は Decision 間の意味関係の追跡が記録運用領域であり恒続的な機械検証手段を持たない行。REQ-010-009 は検査体系の所有分散が状態要件であり恒続的な機械検証手段を持たない行。REQ-034-007 は case-auto の Workflow Skill 委譲契約が workflow 振る舞い規定であり恒続的な機械検証手段を持たない行。
      将来これらの行に試験を新設した場合は、optional の解除と宣言の付与へ移行する。design 軸で既に optional 登録済みの行（REQ-001-062、REQ-010-005、REQ-010-006、REQ-010-012、REQ-019-001、REQ-019-002）の登録は維持し、design 宣言を持つ REQ-019-003 の宣言は変更しない。
  - id: AG-010
    content: |
      13 行の区分を「達成義務あり（optional 登録不可）」から「恒続的な検証手段の宣言がない行は達成義務なし」へ改める（利用者承認 2026-12-31）。REQ-021-031 は達成義務の有無によって optional 区分を定めており、現行規約下の行であること自体を登録禁止条件としない。Issue #4541 の棚卸しによる「現行規約下の行（optional 登録不可）」の区分を、本変更で解除する。
      各行の根拠記録を policy のコメントへ伴わせる。REQ-021-028 のとおり区分の変更を当該要件行の変更として扱い、廃止行の削除と同じ Definition 変更（設計 PR）で登録する。REQ-021 の文言は変更しない。
  - id: AG-011
    content: |
      REQ-037-002 の「intake-capture」は src/common/commands/agentdev/ に現存しないため、現存する agentdev-workflow-intake-promote が会話で受け付ける取り込みを指す文言へ改める。意味は変えない。文言は .agentdev/README.md とコマンドリファレンスが使う「会話経由の intake capture（agentdev-workflow-intake-promote スキル「公開知識節（intake pipeline）」節）」に合わせる。
  - id: AG-012
    content: |
      docs/designs/foundations/numbering-policy.md の欠番表へ REQ-103 の 016、017、020、021、026 と REQ-094 の 006 を引き継ぎ先なしで追記する。REQ-051 はファイル単位の RETIRE により同表から REQ-051 の行を除去する。追記は要件行を取り消す Definition 変更と同じ変更（設計 PR）で行う。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-103.md
    target_area: 要件
    source_items: ["AG-001"]
    content: |
      | ID | 要件 |
      |---|---|
      | REQ-103-001 | ADF の目的、Standard Operating Model と Runtime / Adapter / Project Model の責務境界、成果物モデル（REQ、Decision、Design、Implementation、Evidence の意味境界）、公開入口と内部ライフサイクル、品質モデル、人間判断境界、Project Extensions と安全境界、Intake / Learning / Backlog の責務、durable state と再構成・再実行の原則を、旧設計を前提とせずに正規文書群から一意に説明できること |
      | REQ-103-013 | soft contract を、厳格な API schema や過剰な互換維持機構を要求しない契約特性として定義すること（soft contract を LLM 解釈必須の理由、機械的処理を避ける理由、schema validation の全面禁止の理由として扱わない。存在確認、型、値の名前、ID、参照関係、明示的な構造等の決定的に扱える部分を機械的に処理できる） |
      | REQ-103-014 | Root Case 確立、Definition 受入、REQ/Decision/Design 保存、execution contract 確定、Standard/Epic 構成、Child Issue 構成、Wave/依存 DAG、実装実行、Verification/QG、merge/close、revise/resume の主要責務について正規所有者が一意であること（同一責務を複数工程が現行責務として所有しない） |
      | REQ-103-015 | Wave、意味的依存、実行並列上限、競合情報の各概念を混同せず、それぞれの正規責務と決定方法を一意に定めること |
      | REQ-103-018 | 現行の hard gate、fail-closed、checker、禁止規則、must_not、adversarial-review、HITL、fallback、duplicated validation、state、ledger、routing、additional schema の各統制について、正規モデル上の必要性を説明できること（必要性を説明できない統制を維持せず、統制追加の前に責務削減、契約縮小、重複除去、決定的導出、所有者統合、不要経路廃止での解消を優先する） |
      | REQ-103-019 | 本要件の実現のために、必要性が立証されていない中央 router、ledger、新規状態、新規 gate、新規 schema、新規 checker、恒久台帳を追加しないこと |
      | REQ-103-022 | 廃止済み command、旧 lifecycle 名、旧成果物名等の旧語彙が、歴史的説明を除いて現行規範として使用されていないこと |
      | REQ-103-023 | 現行規範として有効な docs 配下全体を横断して読んだとき、ADF の設計思想、判断責務、ライフサイクル、用語、所有関係について相互矛盾する現在像が得られないこと |
      | REQ-103-024 | Command、Workflow Skill、Capability Skill、Script、Tool、Template、Extension、checker 等の実現物が、確定した正規モデルと矛盾する責務・判断経路を実装していないこと |
      | REQ-103-025 | 本要件の合意内容が、正規契約、実行入力、検証義務へ意味を保って投影されていること（静的呼出元の有無、試験内参照モデル、手順文面の存在確認を、実運用入力の検査と拒否結果による副作用抑止の証明として扱わない） |
      | REQ-103-027 | 再収束後も v4 の Standard Operating Model の目的と中核（要件に基づく継続的な開発という目的、要求・判断権限・永続状態・実行安全、証拠連鎖の意味上の性質）を維持できること（維持できないことが判明した場合は本要件の作業内で暗黙に v5 化せず、理由と必要な新規判断事項を提示して停止する。工程名・工程数・内部配置・現在の実現方式の変更だけを中核放棄と判定しない。外部契約の変更は人間に留保された判断として扱う） |
      | REQ-103-028 | 再収束の変更開始前の main commit に、release version と混同されない非 SemVer の baseline tag（baseline-v4-canonical-convergence-20261007）が存在し、既存 tag の移動・再利用を行わないこと。再収束後の状態から当該 tag により作業前状態との差分を一意に比較できること |
      | REQ-103-029 | 全域再評価を今回限りの有限な作業として完了させること（無関係な改善、新しい研究、継続的再評価能力の整備を完了条件に追加せず、作業中に見つかった同じ対象問題の残存と変更による不整合を扱い、範囲外の発見は別課題として記録するが本要件の未達を別課題へ送って完了としない） |
      | REQ-103-030 | 正規モデル合意後の領域別の反映を独立性に従って並列化し、最終的に横断整合と実経路での成立を確認すること |
      | REQ-103-031 | 最終検証において、受け入れ条件対応節に定義のある AC-01 から AC-17 までを少なくとも pass、fail、blocked、not applicable で個別に判定し、fail または blocked が残る場合に完了と報告しないこと（各判定は受け入れ条件対応節の定義所在と検証義務から根拠証拠へ到達できること。covered の自己宣言、AC 番号の言及のみ、工程終了の記録を証明として扱わない。not applicable は正規モデル上の廃止等、適用されない根拠を説明できる場合に限り、未評価、未投影、未実装、未検証、証拠不足、検証不能を not applicable としない。判定は現在の契約・対象成果物・評価範囲に有効な証拠に基づく。確定した完了条件への具体的な反証が出た場合は正規の訂正経路で扱い、新しい観測の増加だけを理由に完了対象を無期限に拡張しない） |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-103.md
    target_area: 受け入れ条件対応
    source_items: ["AG-001", "AG-002"]
    content: |
      ## 受け入れ条件対応

      本要件の完了判定は本節の対応に従い、受け入れ条件 AC-01〜AC-17 のうち本表に定義のあるものを個別に判定する。本節が AC 番号の定義所在を所有し、RU および要件ドラフトの消費後も番号、条件の定義所在、検証義務を一意に再構成できる（中央台帳・checker は新設しない）。

      | AC | 条件の定義所在（要件行） | 検証義務 |
      |---|---|---|
      | AC-01 | REQ-103-001 | TS-001 |
      | AC-03 | REQ-103-013 | TS-008 |
      | AC-04 | REQ-103-014 | TS-009 |
      | AC-05 | REQ-103-015 | TS-009 |
      | AC-06 | REQ-103-022 | TS-013 |
      | AC-07 | REQ-103-018 | TS-011 |
      | AC-08 | REQ-103-019 | TS-011 |
      | AC-11 | REQ-103-023 | TS-013、TS-001 |
      | AC-12 | REQ-103-024、REQ-103-025 | TS-014 |
      | AC-14 | REQ-103-027 | TS-015 |
      | AC-15 | REQ-103-028 | TS-016 |
      | AC-16 | REQ-103-028 | TS-016 |
      | AC-17 | REQ-103-031（判定規則） | TS-017 |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-094.md
    target_area: 要件
    source_items: ["AG-001", "AG-004"]
    content: |
      | ID | 要件 |
      |---|---|
      | REQ-094-001 | 人間向けの日本語文章は、日本語として意味が完結し、自然に読める文章であること。英字表記を文章中に残すのは、その表記自体を維持する必要がある場合に限定すること（文の記述様式は REQ-001-017〜019 が所有する） |
      | REQ-094-002 | 英語由来で日本語の技術用語として定着したカタカナ語は、日本語表現として扱うこと |
      | REQ-094-003 | 対象語は、標準的な日本語で表現する語、定着したカタカナ技術用語、日本語で意味を説明すべき語、原表記を維持する語の4分類で管理すること。Project契約行（001 意味完結、002 カタカナ語の日本語表現扱い、004 文脈応答、005 概念説明化、010 対象+履歴保持、012 継続適用）と共通行（007 正式名称、008 語彙管理、009 固定置換限定、011 意味不変）の境界を本表の行構成として明示する。各分類の判定基準と語例は文書種別責務 Design の用語政策が所有すること |
      | REQ-094-004 | 複数の自然な表現があり得る語は、文脈に応じた表現を選択すること。英単語の排除のみを目的とした不自然な漢語化を行わないこと |
      | REQ-094-005 | 直訳やカタカナ化だけでは意味が明確にならない概念は、意味に応じた日本語への置換または文章による説明へ改めること。短い訳語で意味を正確に保持できない場合は、単語を置き換えるのではなく文章そのものを書き換えること |
      | REQ-094-007 | ADF の正式なモデル名・成果物名は変更しないこと。人間向けの日本語文章では、正式名称を裸の英単語として日本語文章へ直接混在させることを基本形とせず、日本語で意味を説明し、正式名称を明示する必要がある箇所だけ正式名称を併記すること |
      | REQ-094-008 | 語彙管理は、推奨される日本語表現、定着したカタカナ表現、文脈ごとの使い分け、原語を保持すべき条件、固定置換の可否、文脈判断の要否、文章として説明すべき概念の各区別軸を保持して管理できること |
      | REQ-094-009 | 自動的な固定置換の対象を、文脈によって意味の変わらない安全な表現に限定すること。複数の訳語があり得る語、意味が文脈依存する語、文章構造そのものの修正を要する語を、固定置換規則へ含めないこと（機械検査と意味判断の委譲境界は現行 REQ-053・REQ-010・REQ-036 が所有する） |
      | REQ-094-010 | docs/ 配下および src/ 配下に存在するすべての Markdown ファイルを本要件の確認対象とすること。過去記録・retired 文書・Report を含み、履歴上その文字列自体を保持する必要がある正式名称、識別子、状態値、事実関係は変更しないこと。本要件による是正は、文章表層品質検査における機械検査対象の拡大を意味しないこと |
      | REQ-094-011 | 文章修正の前後で、要件、設計上の意味、状態遷移、契約、失敗時動作、履歴上の事実が変化しないこと |
      | REQ-094-012 | 新規または更新される Markdown に対しても本要件と同じ用語選択原則を適用できる状態とし、一括修正のみで完了する仕組みとしないこと |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-051.md
    target_area: 要件
    source_items: ["AG-001", "AG-003"]
    content: |
      | ID | 要件 |
      |---|---|
  - id: ACT-REQ-005
    artifact: req
    operation: update
    target: docs/requirements/REQ-037.md
    target_area: 要件
    source_items: ["AG-011"]
    content: |
      | ID | 要件 |
      |---|---|
      | REQ-037-001 | intake pipeline はユーザー入力とクローズ済み Issue や PR からの作業候補を蓄積すること |
      | REQ-037-002 | 会話経由の intake capture（`agentdev-workflow-intake-promote` スキル「公開知識節（intake pipeline）」節）は、ユーザー入力から明示できる内容のみを intake 項目として整理すること |
      | REQ-037-003 | intake-promote は、取得可能な根拠から正規契約からの導出または委譲された裁量の範囲で採用・保留・却下を判定できる item はユーザー承認なしで確定して promoted へ配置または削除し、人間に留保された判断となる item のみを HITL 対象とすること（判断確定の境界は REQ-096（ADF判断アーキテクチャ）の確定権限3分類に従う） |
      | REQ-037-004 | intake pipeline の成果物配置先は inbox または promoted に限定すること |
      | REQ-037-005 | intake-promote は恒久契約候補のみを要件化経路へ送ること |
      | REQ-037-006 | 同一観測から intake と learning の両方が発生する場合は別々の成果物に分離すること |
      | REQ-037-007 | REQ 再構成の intake は通常の intake 経路と区別し、独立した扱いを維持すること |
      | REQ-037-008 | システムは intake と learning の capture 責務境界を一次参照として定義すること |
      | REQ-037-009 | capture 境界定義は判断質問、代表例、非対象例を含むこと |
      | REQ-037-010 | 実行コマンド群の capture 振る舞いは構成コマンドの責務境界に従って統一すること |
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/foundations/operating-model.md
    target_design:
      operation: update
      domain: foundations
      slug: operating-model
    target_area: ADF Operating Model（目的・三層責務・Project Contract・寿命・文書モデル）
    source_items: ["AG-005"]
    content: |
      # ADF Operating Model（目的・三層責務・Project Contract・寿命・文書モデル）

      位置づけ: 本 Design は現行モデルの定義である。歴史的成果物・過去の移行記録は、現行規範として参照されない限り過去時点の事実として保持し、保持の恒久性は Git 履歴で担保し対照表・baseline 等の恒久維持義務を前提としない。歴史的成果物は現行契約として誤認されず、正規所有者へ到達できる。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/foundations/responsibility-boundaries.md
    target_design:
      operation: update
      domain: foundations
      slug: responsibility-boundaries
    target_area: REQ-096 と DEC-048 との関係（全面再評価の処遇判定材料）
    source_items: ["AG-005"]
    content: |
      ### REQ-096 と DEC-048 との関係（全面再評価の処遇判定材料）

      REQ-103 の全面再評価における REQ-096 と DEC-048 の処遇判定は確定済みである。本節は処遇判定に必要な対応材料を記録する（処遇の確定自体は本 Design の責務でない）。

      - REQ-096-002（判断方法3分類の定義）、REQ-096-003・005・006（確定権限3分類と人間判断境界）、REQ-096-012（8原因区別）、REQ-096-022（判断の局所所有と中央機構不導入）、REQ-096-029（中央判断機構を必須としない）は、本 Design「ADF判断アーキテクチャ詳細基準」節が詳細基準を集約所有する同一意味内容である。要件行（原則水準）と本節（詳細基準水準）の2層構造として意味上の重複を生じない
      - REQ-096-023（新旧モデルの同時正規契約化の除去）は、障害時契約・人間判断移行条件と矛盾しない残存旧記述の除去を要求する
      - DEC-048 決定(1)（判断方法3分類）は本 Design が詳細基準を集約所有し、REQ-096-002 と同一の独立軸構造である。決定(2)〜(7)（確定権限の独立軸、判断の局所所有、判断確定と副作用実行の分離、8原因、閉じた意味評価の非評価器依存、DEC-073 が所有する責務境界分）は現行契約として維持される意味内容である
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/quality/quality-gate-model.md
    target_design:
      operation: update
      domain: quality
      slug: quality-gate-model
    target_area: 統制種別と必要性（REQ-103-018・019）
    source_items: ["AG-005"]
    content: |
      ## 統制種別と必要性（REQ-103-018・019）

      REQ-103-018 が列挙する統制種別ごとの正規モデル上の必要性と、詳細契約の正規所有を定める。本節は統制種別の必要性説明の正規節であり、個別適用箇所の列挙を恒久管理しない（適用箇所の列挙は検証時に機械検索で行う。恒久台帳の新設禁止〔REQ-103-019〕に従う）。必要性説明を欠く統制は維持せず、本節へ追加する統制は必要性説明を同一変更で記録する。

      | 統制種別 | 正規モデル上の必要性 | 詳細契約の正規所有 |
      |---|---|---|
      | hard gate | 状態遷移を誤った前提で進行させない機械的拒否。モデルの遵守判断に委ねず、遷移・副作用の前に拒否する | 本 Design「5 概念の定義と責務」（Gate = 状態遷移 predicate）、runtime-execution-model（authority 格子と直列化単位） |
      | fail-closed | 検査不能・異常・設定不備時に成功を偽装せず停止する。静かな成功による品質境界の崩壊を防ぐ | runtime-execution-model「fail-closed 適用範囲」（書込み経路の統制点は fail-closed。助言的統合〔検査・診断系等〕のみ fail-open 許容） |
      | checker | 整合性検査の実行手段と検出基準を契約化し、検証の属人化と誤検出の反復を防止する | checker-execution-contracts（checker 共通実行契約、detector 命名規約）、integrity-contracts（深刻度分類） |
      | MUST NOT / 禁止規則 / must_not | 機械拒否に落とせない前提契約を規範として宣言し、checker・guard 実装の根拠を与える（LLM fallback 禁止、raw gh 書込み禁止、自動ループバック禁止、guard 迂回禁止等） | 各禁止を正規所有する REQ/Decision/Design（LLM fallback 禁止: responsibility-boundaries「開いた推論の適用範囲限定」、raw gh 書込み禁止: custom-tool-contracts「迂回防止」） |
      | adversarial-review | 本質的争点を人間判断へ引き上げる前に、複数視点の相互反証で争点解消を試みる。恒久統制ゲートではなく審議契約であり、skip 条件を契約として持つ | REQ-082、共通配布 Skill agentdev-adversarial-review（3論理役割・動的レビュー戦略・read-only 境界） |
      | HITL | 人間に留保された判断の確定を、判断確定のみに限定して工程へ接続する。作業実行の代行、運用介入の承認と混同しない | responsibility-boundaries「HITL 判断確定原則」「人間判断への引き上げ条件」 |
      | fallback | 障害時に正規の再実行・再開経路へ戻れること自体が要件である場合の代替経路のみを許し、判定方式の代替・無断の品質劣化経路を禁止する（LLM fallback 禁止、publish の copy/rename fallback 不導入） | responsibility-boundaries「開いた推論の適用範囲限定」、durable-state-and-recovery「部分失敗の調整」 |
      | duplicated validation | 同一命題を正規工程として再判定することは禁止する。一方、副作用の成功保証としての入力検証＋読戻し照合、列挙件数と期待件数の突合など、命題の異なる防御的な二重確認は区別して許容する | artifact-contracts（Custom Tool 操作契約の読戻し検証）、checker-execution-contracts「パターンマッチ・網羅検査設計の標準規約」（件数突合） |
      | state | 判断・進行・証跡の durable な保持と、復旧後の正規再開経路を契約化する。導出可能情報を恒久保持しない | durable-state-and-recovery（5 分類と配置表、状態権威、部分失敗調整） |
      | ledger | 判断根拠の到達性を保つ追跡対象を限定して保持する。恒久台帳の新設は必要性が立証された場合に限り、今回限りの記録を恒久台帳化しない | traceability policy と sidecar（agentdev-traceability）、checker-execution-contracts「IR-055 warning 総数 ratchet と baseline provenance の実行契約」（provenance 付き baseline） |
      | routing | artifact 種別から必要な品質能力を決定的に導出し、検査の適用漏れと過剰適用の双方を防ぐ | artifact-quality-control-routing（合成規則、能力キー定義、QG-2 投影契約） |
      | additional schema | 構造化された副作用操作の入出力を検証可能にする。soft contract の決定的に扱える部分（存在確認、型、列挙値、ID、参照関係）の機械処理を許容する（REQ-103-013）。schema 検証の全面禁止を意味しない | artifact-contracts（soft contract 再定義、req_draft 出力構造）、custom-tool-contracts（Custom Tool 操作契約） |
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/quality/quality-gate-model.md
    target_design:
      operation: update
      domain: quality
      slug: quality-gate-model
    target_area: 統制種別の検証体制（REQ-103-018・019 の検証方法）
    source_items: ["AG-005"]
    content: |
      ### 統制種別の検証体制（REQ-103-018・019 の検証方法）

      統制種別ごとの現行適用箇所の列挙は、Wave 実行時および横断検証時に機械検索（guards 配下の統制点、checker 実行入口、plugin/hook 登録、規範文書の禁止規則箇所、Custom Tool の検証処理）で行い、本節の必要性説明と突合する。検証のために恒久 checker、恒久台帳、新規 schema を新設しない（REQ-103-019）。検証の結果記録は当該 Case の検証記録（PR 本文の検証差分セクション）へ置き、恒久管理しない。必要性を説明できない統制を検出した場合は、統制の除去・縮小を契約と実装の両面へ反映してから再突合する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/workflows/lifecycle-state-machine.md
    target_design:
      operation: update
      domain: workflows
      slug: lifecycle-state-machine
    target_area: 状態契約の関連規則
    source_items: ["AG-005"]
    content: |
      ## 状態契約の関連規則

      共通実行契約、runtime 実行状態の非永続化と正規状態からの再構成、報告における実行状態・停止理由・再開可否・処理固有結果の区別を定める（REQ-005-025/026/027/028）。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/foundations/numbering-policy.md
    target_design:
      operation: update
      domain: foundations
      slug: numbering-policy
    target_area: 要件行の欠番の記録
    source_items: ["AG-012"]
    content: |
      ### 要件行の欠番の記録

      要件行の取り消し・移管で生じた行連番の欠番は埋めず、本節の表に記録する。本表は現行実定義が持つ既知欠番の現状態の記録であり、取り消しの理由、日付、一時的な判断や保留の記述を含まない（履歴は Git ログが唯一の原本である）。本表は網羅的な旧新対応表ではなく、行の対応の詳細は各 REQ の本文内メタデータと Git 履歴で確認する。REQ、Decision、IR のファイル単位の識別子は「廃止時の扱い」のとおり保持体を設けない。行 ID の採番方法と形式の詳細は `agentdev-req-file-manager` が所有する。要件行を取り消す Definition 変更は、同一変更内で本表へ欠番を追記する。

      | 親REQ番号 | 欠番行番号 | 引き継ぎ先の行の所在 |
      |---|---|---|
      | 101 | 005 | 同一親の行 003 |
      | 010 | 011 | 同一親の行 078 |
      | 010 | 059 | なし |
      | 059 | 002 | 同一親の行 001 |
      | 059 | 003 | なし |
      | 061 | 037 | なし |
      | 099 | 025 | なし |
      | 099 | 032 | 同一親の行 035 |
      | 099 | 033 | なし |
      | 099 | 041 | なし |
      | 103 | 002 | なし |
      | 103 | 003 | なし |
      | 103 | 004 | なし |
      | 103 | 005 | なし |
      | 103 | 006 | なし |
      | 103 | 007 | なし |
      | 103 | 008 | なし |
      | 103 | 009 | なし |
      | 103 | 010 | なし |
      | 103 | 011 | なし |
      | 103 | 012 | なし |
      | 103 | 016 | なし |
      | 103 | 017 | なし |
      | 103 | 020 | なし |
      | 103 | 021 | なし |
      | 103 | 026 | なし |
      | 094 | 006 | なし |
      | 111 | 027 | なし |
      | 111 | 028 | なし |
      | 001 | 027 | REQ-036 の行 025 |

conflict_resolutions:
  - id: CR-001
    conflict: |
      Issue #4541 の棚卸しは 13 行を「現行規約下の行（optional 登録不可）」に区分し、RU-0376 は optional 登録を行わない前提を置く。承認された方針は 13 行を verification optional へ登録する。
    resolution: |
      利用者承認（2026-12-31）の区分改定「恒続的な検証手段の宣言がない行は達成義務なし」を適用する。REQ-021-031 は達成義務の有無で optional 区分を定めており、現行規約下の行であること自体を登録禁止条件としない。根拠を policy コメントに記録し、REQ-021-028 のとおり廃止行の削除と同じ Definition 変更で登録する（AG-009、AG-010）。
  - id: CR-002
    conflict: |
      RU-0373 と RU-0376 は行の処分を case-revise 経路（Definition 側変更）へ報告する方向を記す。対象の Epic #4536 と Case #4651 は closed であり、再合意を受け付ける開状態の Case が存在しない。
    resolution: |
      case-open で新規 Root Case を確立し、設計 PR で Definition 変更を実施する。Epic 構成は作らず、単独根の req_backed_case で進める。
  - id: CR-003
    conflict: |
      REQ-051 は 2 行の廃止により要件行が残らず、numbering-policy は廃止済みファイルの物理削除を求める。一方で policy.yaml の編集は設計 PR 経由に限られ、artifact_actions の operation は create、append、update の 3 値でファイル削除を表現できない。
    resolution: |
      設計 PR で 2 行の削除と policy 登録の解除と欠番表から REQ-051 行の除去を行い、ファイルの物理削除と文書レベル参照の整理は前例（Epic #4566 の RA-001）どおり実現面の docs-chore OU として作業 PR で行う。設計 PR の merge 後から作業 PR の merge まで、REQ-051.md は要件テーブルが空の状態で存在する中間状態を許容する。
  - id: CR-004
    conflict: |
      REQ-103.md の受け入れ条件対応表の AC-02、AC-09、AC-10、AC-13 は廃止行のみを定義所在とし、行の削除後に参照先を失う。
    resolution: |
      当該 4 行を表から削除し、AC 番号は付け替えず欠番を維持する。REQ-103-031 は「受け入れ条件対応節に定義のある AC-01 から AC-17 まで」を判定対象と定め、削除後の表に適合するため文言を変えない。節冒頭の説明文だけを「本表に定義のあるもの」へ読み替える（AG-002）。
  - id: CR-005
    conflict: |
      REQ-021-028 は policy への登録・解除を「当該要件行の変更と同一の Definition 変更」として扱うが、13 行は文言を変更しない。
    resolution: |
      区分（達成義務の有無）の変更を当該要件行の変更として扱い、廃止行の削除と同じ設計 PR で登録する。文言変更なしでの登録には policy.yaml の既存ブロック（Epic #4536 の棚卸しによる登録、「対象行の文言変更と RETIRE は行わない」）が前例となる（AG-010）。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0373
    target_req: REQ-103
    target_design: docs/designs/foundations/operating-model.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0373
    target_req: REQ-051
    operation: update
    scale: large
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0373
    target_req: REQ-094
    target_design: docs/designs/responsibilities/document-type-responsibilities.md
    operation: update
    scale: large
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    target_req: REQ-037
    operation: update
    scale: large
    depends_on: []
    recommended_order: 4
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      設計 PR の branch で traceability check（bun src/check.ts --root <root>、cwd は src/common/skills/agentdev-traceability/scripts）を実行する。廃止 8 行の ID を docs/（docs/reports/ を除く）、traceability/、src/、.agentdev/extensions/ から rg で検索する。
    pass_criteria: |
      8 行の ID が上記の範囲で 0 件であること。traceability check の unknown-req-refs と policy-invalid が 0 件であること。反例として、8 行のいずれかが REQ ファイルの要件テーブル、policy.yaml、sidecar、Design に残存すれば不合格とする。
  - id: TS-002
    target_item: AG-002
    verification: |
      REQ-103.md の受け入れ条件対応表を読んで AC 番号を列挙し、各 AC 行の定義所在が現存する要件行を指すことを確認する。REQ-103-031 の文言を main との diff で確認する。
    pass_criteria: |
      AC-01、AC-03、AC-04、AC-05、AC-06、AC-07、AC-08、AC-11、AC-12、AC-14、AC-15、AC-16、AC-17 の 13 行であり、AC-02、AC-09、AC-10、AC-13 が存在しないこと。定義所在が REQ-103-001、REQ-103-013〜015、REQ-103-018、REQ-103-019、REQ-103-022〜025、REQ-103-027、REQ-103-028、REQ-103-031 のみを指すこと。REQ-103-031 の文言が変更前と同一であること。
  - id: TS-003
    target_item: AG-003
    verification: |
      作業 PR の branch で docs/requirements/REQ-051.md が存在しないことを確認する。REQ-051（行 ID を除くファイルレベルの参照）を docs/（docs/reports/ を除く）と traceability/ から rg で検索する。全体整合性チェック（bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <root>）を実行する。
    pass_criteria: |
      REQ-051.md が存在しないこと。ファイルレベルの参照が 0 件であること。traceability check の invalid-artifact-paths が 0 件であること。全体整合性チェックが合格すること。反例として、japanese-terminology-correction.yaml に docs/requirements/REQ-051.md のブロックが残れば不合格とする。
  - id: TS-004
    target_item: AG-004
    verification: |
      REQ-094.md の REQ-094-003 を読む。
    pass_criteria: |
      共通行の列挙が「007 正式名称、008 語彙管理、009 固定置換限定、011 意味不変」であり「006」を含まないこと。Project契約行の列挙が変更前と同一であること。
  - id: TS-005
    target_item: AG-005
    verification: |
      Design 5 件について廃止 8 行の ID を rg で検索する。operating-model.md と document-type-responsibilities.md のヘッダ宣言を読む。変更した節の残りの文を main との diff で確認する。
    pass_criteria: |
      廃止 8 行の ID が 5 件で 0 件であること。operating-model.md の ADF-COVERS(design) 宣言が REQ-103-001 と REQ-103-027 の対応を含むこと。document-type-responsibilities.md の ADF-COVERS(design) 宣言が REQ-094-006 を含まないこと。各節の残りの文が変更前と同一であること。節の置換後に次の見出し行の前に空行があること。
  - id: TS-006
    target_item: AG-006
    verification: |
      traceability/policy.yaml で REQ-051-003、REQ-051-004、REQ-103-016、REQ-103-017、REQ-103-026 を rg で検索する。policy 内容試験（traceability_policy_content.test.ts）を bun test で実行する。
    pass_criteria: |
      上記 5 行の ID が 0 件であること。試験が合格すること。REQ-103-027、REQ-103-028、REQ-103-029、REQ-103-030、REQ-103-031 の verification optional 登録が残存すること。
  - id: TS-007
    target_item: AG-007
    verification: |
      sidecar 7 本と ra010-traceability-modernization.yaml で REQ-094-006、REQ-103-017、REQ-103-026 を rg で検索する。src/ 配下の inline ADF-COVERS 宣言で REQ-094-006 を検索する。traceability check を実行する。
    pass_criteria: |
      sidecar 8 本と src/ 配下で上記 3 行の ID が 0 件であること。traceability check の unknown-req-refs と malformed-declarations が 0 件であること。sidecar 7 本に残る他行の coverage が変更前と同一であること。
  - id: TS-008
    target_item: AG-008
    verification: |
      REQ-003.md と REQ-094.md の frontmatter 終了行の直後に ADF-COVERS(implementation) 宣言行があることを確認する。4 行について coverage（bun src/coverage.ts --root <root> --req <行 ID>）を実行し、traceability check を実行する。
    pass_criteria: |
      4 行の coverage にそれぞれ REQ-003.md と REQ-094.md が含まれること。traceability check の missing-implementation が 0 行であること。注記内に要件行 ID と宣言の終了記号がないこと。
  - id: TS-009
    target_item: AG-009
    verification: |
      traceability/policy.yaml の verification optional に 13 行があることを確認し、traceability check を実行する。
    pass_criteria: |
      13 行が登録済みであること。missing-verification が 0 行であること。policy-invalid が 0 件であること。design 軸の optional 登録（REQ-001-062、REQ-010-005、REQ-010-006、REQ-010-012、REQ-019-001、REQ-019-002）が維持されていること。
  - id: TS-010
    target_item: AG-010
    verification: |
      policy.yaml の 13 行のコメントを読み、REQ-021.md の REQ-021-028 と REQ-021-031 が main との diff で変更がないことを確認する。policy.yaml の変更が設計 PR に含まれることを PR の変更ファイルで確認する。
    pass_criteria: |
      各コメントが「恒続的な検証手段の宣言なし」と行別の根拠を含むこと。REQ-021 の文言変更がないこと。policy.yaml の登録が廃止行の削除と同じ PR に含まれること。反例として、policy.yaml の登録が単独の PR で適用されれば不合格とする。
  - id: TS-011
    target_item: AG-011
    verification: |
      REQ-037.md の REQ-037-002 を読み、intake-capture を docs/requirements/REQ-037.md から rg で検索する。
    pass_criteria: |
      行が agentdev-workflow-intake-promote が会話で受け付ける取り込みを主語とし、「ユーザー入力から明示できる内容のみを intake 項目として整理すること」を保つこと。REQ-037.md で intake-capture が 0 件であること。
  - id: TS-012
    target_item: AG-012
    verification: |
      numbering-policy.md の欠番表を読む。
    pass_criteria: |
      103 の 016、017、020、021、026 と 094 の 006 の 6 行があること。051 の行がないこと。既存の他行が変更前と同一であること。

realization_actions:
  - id: RA-001
    concern: REQ-051.md の物理削除とファイルレベル参照の整理
    responsibility: |
      物理削除を伴う docs-chore OU（agentdev-workflow-case-run の references/execution-unit-construction.md）。廃止 REQ の保持体は作らない。
    ownership_hints:
      - docs/requirements/REQ-051.md（削除対象）
      - docs/requirements/REQ-052.md（適用範囲の対象外の「ガードレール識別体系（REQ-051）、」）
      - docs/designs/responsibilities/req-impact-map.md（影響マトリックスの REQ-051 行）
      - docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md（前身検査の廃止節の「連番制度の廃止（REQ-051）に伴う」）
      - docs/decisions/DEC-022.md（related_reqs と結果節の REQ-051）
      - docs/decisions/DEC-062.md（related_reqs の REQ-051）
      - traceability/japanese-terminology-correction.yaml（docs/requirements/REQ-051.md のブロック）
    intent: |
      設計 PR で要件行が 0 になった REQ-051.md をファイルごと削除し、削除によって参照先を失うファイルレベルの参照を同一の作業 PR で除去する。削除対象への参照を extensions、templates 等の実行時設定からも事前確認し、参照責務に隙間を残さない。
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]
  - id: RA-002
    concern: REQ-003.md への REQ-003-029 の要件文書自己対応宣言の追加
    responsibility: |
      case-run の実行担当が ADF-COVERS 宣言行の追加として行う（REQ-021-034、Epic #4536 AG-002）。Definition 保存操作には該当しない。
    ownership_hints:
      - docs/requirements/REQ-003.md（frontmatter 終了行の直後）
      - docs/designs/skills/agentdev-traceability.md（要件文書自己対応宣言）
      - docs/requirements/REQ-133.md（宣言行の書式の前例）
    intent: |
      実現の実体が要件文書自体である REQ-003-029 の implementation 対応を、実装成果物を新設せず宣言で確定する。
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]
  - id: RA-003
    concern: REQ-094.md への REQ-094-008、REQ-094-009、REQ-094-012 の要件文書自己対応宣言の追加
    responsibility: |
      case-run の実行担当が ADF-COVERS 宣言行の追加として行う（REQ-021-034、Epic #4536 AG-002）。Definition 保存操作には該当しない。
    ownership_hints:
      - docs/requirements/REQ-094.md（frontmatter 終了行の直後）
      - docs/designs/skills/agentdev-traceability.md（要件文書自己対応宣言）
      - docs/requirements/REQ-133.md（宣言行の書式の前例）
    intent: |
      実現の実体が要件文書自体である 3 行の implementation 対応を、実装成果物を新設せず宣言で確定する。REQ-094.md は設計 PR の ACT-REQ-003 でも編集するため、設計 PR の merge 後に実施する。
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0373
    source_item: RU-0373
    disposition: covered
    reason_code: covered
    reason: |
      対象 15 行のうち現存する 11 行の処分を AG-001（8 行の廃止）と AG-008（4 行のうち実装側 3 行の自己宣言）で確定した。REQ-051-001、REQ-051-002、REQ-051-007、REQ-051-008 は既に廃止済みで対象外である。RU が想定する case-revise 経路は対象 Case が closed のため新規 Root Case で実施する（CR-002）。
    evidence:
      path: docs/designs/foundations/numbering-policy.md
      section: 要件行の欠番の記録
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0376
    source_item: RU-0376
    disposition: covered
    reason_code: covered
    reason: |
      対象 6 行のうち REQ-094-006、REQ-103-020、REQ-103-021 は AG-001 で廃止し、REQ-001-062、REQ-010-009、REQ-034-007 は AG-009 で verification optional へ登録した。RU が設計した「検証対応の確立」は恒続的な検証手段を持たない領域であるため行わず、区分改定（AG-010）により処分した。
    evidence:
      path: traceability/policy.yaml
      section: verification.optional
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: false
  decomposition:
    - |
      Definition（設計 PR、case-open）: ACT-REQ-001〜005、ACT-DESIGN-001〜006、traceability/policy.yaml の解除と 13 行の登録（case-open の検証スコープポリシー追随工程）、sidecar 8 本の宣言削除、Design ヘッダ宣言の追随（operating-model.md、document-type-responsibilities.md）。
    - |
      実現面（作業 PR、case-run）: RA-001〜003。
    - |
      経路は req_backed_case（REQ 保存あり・設計 PR あり・Epic 構成なし）。work_type は maintenance、scale は large。影響ファイルは設計 PR が約 18 件、作業 PR が約 9 件。
  wave_hints:
    - |
      Wave 1 は設計 PR で、OU-001〜004 と policy.yaml・sidecar・Design の追随を同一 PR に含める。policy.yaml の登録・解除と欠番表の追記は廃止行の削除と同じ PR で行う（REQ-021-028）。
    - |
      Wave 2 は作業 PR で、RA-001〜003 を含める。RA-001 は設計 PR の merge 後に実施する。REQ-094.md は設計 PR（ACT-REQ-003）と RA-003 の両方で編集するが、同一ブランチ系列で直列に実施するため競合しない。
    - |
      RA-001 は物理削除を伴う docs-chore OU である。削除対象への参照を extensions、templates 等の実行時設定から事前確認し、OU の対象範囲へ含める。
```

# summary

トレーサビリティ対応なし行 27 行の処分を確定した。8 行は廃止して物理削除し、4 行は要件文書自己対応宣言で閉じ、13 行は verification optional へ根拠記録付きで登録する。廃止に伴う Design 5 件・policy.yaml・sidecar 8 本・欠番表の整理は同一の Definition 変更（設計 PR）で行い、REQ-051.md の物理削除と自己宣言の追加は実現面（作業 PR）で行う。あわせて REQ-037-002 の intake 取り込みの文言を現存する仕組みに合わせる。
