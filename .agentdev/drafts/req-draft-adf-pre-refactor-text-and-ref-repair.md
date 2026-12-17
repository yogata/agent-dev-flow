---
draft_type: req_draft
topic_slug: adf-pre-refactor-text-and-ref-repair
status: saved
created_at: "2026-12-17T22:29:02+09:00"
source_rus: [RU-0349]
agentdev_handoff: true
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
work_type: maintenance

# scale: standard / large
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: |-
  配布物（共通原本の command・skill とホスト接続領域の Markdown）に残る文章の欠落・破損（7 ファイル 20 行）と参照の不整合（相対リンク、アンカー、連結した参照文字列、実在しない節名への参照）を是正し、AgentDevFlow 本体リポジトリの内部文書へのパス依存を解消する。是正の正は現行の要件・Decision・Design とし、Git 履歴は失われた意味の特定にのみ用いる。既存の整合性検査・テスト・構成規約は維持し、恒久の検査コードは新設しない。定義は新規 REQ 1 件（要件行 4 件）で行い、単一 Case・単一 PR で実行する。既存の skill の旧名称や廃止した公開コマンド名への言及の整理は RU-0350・RU-0352 が担い、本 REQ には含めない。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |-
      配布対象 Markdown の本文と SKILL.md の frontmatter に、括弧や引用符の開きと閉じの不整合、文の途中で切れた箇所を残さないこと。統合や圧縮の過程で切り詰められて欠けた契約の記述は、現行の要件・Decision・Design を正として復元し、現行仕様に定める内容と整合して読み取れること。現行仕様に同等の契約がない断片は復活させず、残る文が単独で完結すること。復元した本文に、実行制御パラメータの数値、現行仕様に存在しない文書への参照、AgentDevFlow 本体リポジトリの内部文書へのパス、AgentDevFlow 本体リポジトリの具体的な識別子（要件・規則・Decision の ID、コミットのハッシュ等）、未確定内容のプレースホルダーを含めないこと。
  - id: AG-002
    content: |-
      単一 Issue の実行を担う workflow skill と要求定義の workflow skill の配布物において、result の 4 状態の定義と記録先、停止理由と再開情報、PR の base と同期基準、stage 2・4 の回復時の確認成果物、構造化文脈の項目、PR 作成操作の引数契約の 6 系統の契約を本文から読み取れること。それぞれの記述は現行の要件・Decision・Design と整合すること。現行の要件・Decision・Design に契約として存在しない内容、廃止した手順、既存の節との重複を本文に含めないこと。
  - id: AG-003
    content: |-
      配布対象 Markdown から張られた参照（相対リンク、アンカー、文書名や節名による参照）は、すべて実在するファイル・節へ解決すること。パスの重複や文字列の連結によって壊れた参照文字列、実在しない節名への参照を残さないこと。参照先はその所有先の文書名と節名で特定できる形で示し、統合前のスキル名や分類名だけを頼りに参照先を示す表現を残さないこと。参照先を改めることで解消する場合に、参照文言の削除によって必須の規範や停止条件を失わないこと。
  - id: AG-004
    content: |-
      配布対象 Markdown に、AgentDevFlow 本体リポジトリの内部文書（Design、Knowledge、ガイド等）へのパスを文字列として参照する箇所を残さないこと。これらの文書の内容を参照する場合は、文書名と節名による参照で示すこと。ただし REQ-125-023、REQ-125-025、REQ-125-027 の対象の skill では、配布物に存在しない文書や節への参照文言を本文に置かないことを優先し、配布物内の参照先へ付け替えること。適用プロジェクト自身の文書領域（配置を宣言する skill が定める保存先）を指すパスは本要件の扱いの対象外とし、その記載可否は対象の skill に適用される既存の要件が定めること。
  - id: AG-005
    content: |-
      是正の後、既存の整合性検査（検証エンジンの check_integrity、配布依存境界の検査、skill の lint）および関連テストが終了コード 0 で通過し、投影（.opencode/ 等）と原本に差分がないこと。既存の検査・テストを緩和・削除・新設しないこと。是正によって、配布成果物の構成規約（SKILL.md 単体で通常経路が完結する構成、references/ の役割の限定、実行コア 4 スキルと準備・品質ゲート 3 スキルのファイル数とバイト数の上限）が成立しなくならないこと。
  - id: AG-006
    content: |-
      対象は、共通原本の command 配下と skill 配下、ホスト接続領域（OpenCode、Senpi、Codex、Antigravity の各層）の配布対象 Markdown の本文と SKILL.md の frontmatter、参照の解決先、ホスト接続領域と投影の一致とする。テスト配置の領域と Local 実装領域は配布対象から除く。対象外は、ワークフローの抜本的な再設計や汎用の実行エンジンの導入、公開コマンド体系の変更や v5 有限実行モードへの標準経路の切り替え、品質ゲート・独立検証・承認境界の緩和（既存の整合性検査・テストの緩和・削除・新設を含む）、配布物の機能意味論の変更と矛盾の解消（RU-0350 が担う）、再発防止の機械検査の統合と文言を固定するテストの是正（RU-0352 が担う）、既存の skill や内部 lifecycle 段階の旧名称および廃止した公開コマンド名への言及のうち参照先が特定できるものの名称の統一、配布対象外の領域（repo-local の skill とその copy 投影、Local 実装領域、テスト配置の領域）、適用プロジェクト自身の文書領域を指すパス、配布物の全面的な書き換え・要約・重複の削除とする。分類名 adapter skill は現行 Design の実行主体分類の語であり、参照以外の用途での使用は除去対象としない。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: create
    target: "new:adf-pre-refactor-text-and-ref-repair"
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006"]
    content: |
      ---
      id: REQ-{NNNN}
      title: "配布文書の文章欠落・破損および参照不整合の是正"
      created: "YYYY-MM-DD"
      updated: "YYYY-MM-DD"
      ---

      <!-- ADF-COVERS(design): REQ-{NNNN}-001, REQ-{NNNN}-002, REQ-{NNNN}-003, REQ-{NNNN}-004（配布文書の是正を実行する REQ の構造判断面。復元の正、対象の切り分け、実行単位の構成の判断は本 REQ の記録と case_open_hints が保持する。REQ-116 型の covers 宣言） -->

      ## 目的

      AgentDevFlow の配布物（共通原本の command・skill とホスト接続領域の Markdown）は、利用プロジェクトのエージェントが読む契約本文である。複数の skill の統合と圧縮の後も、契約をなす文が完結し、参照先が実在し、配布先に存在しない文書に依存しない状態を保つ必要がある。既存の要件は参照の解決と配布物の構成について恒常的な状態を定めるが、統合の過程で生じた文章の欠落・破損の是正と、失われた契約の記述の復元を所有する行を持たない。本 REQ は、このうち配布物の文章の完結性、実行委譲と要件展開に必要な契約の可読性、参照の解決、AgentDevFlow 本体リポジトリの内部文書へのパス依存の解消を、この是正の到達状態として所有する。文の完結と参照の解決の恒常的な状態は REQ-053-003、REQ-053-008、REQ-053-010 が既に定め、本 REQ はそれらの状態を再定義しない。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-{NNNN}-001 | 配布対象 Markdown の本文と SKILL.md の frontmatter に、括弧や引用符の開きと閉じの不整合、文の途中で切れた箇所を残さないこと。統合や圧縮の過程で切り詰められて欠けた契約の記述は、現行の要件・Decision・Design に定める内容と整合して読み取れること。現行仕様に同等の契約がない断片を本文に含めないこと。 | 配布対象 Markdown 全件を対象とした括弧の対応検査で不整合が 0 件であり、配布対象の SKILL.md の frontmatter がすべて YAML として解析できること。既知の検出箇所（7 ファイル 20 行）に文の途中で切れた箇所が残っていないこと。復元した本文に、実行制御パラメータの数値、現行仕様に存在しない文書への参照、AgentDevFlow 本体リポジトリの内部文書へのパス、AgentDevFlow 本体リポジトリの具体的な識別子（要件・規則・Decision の ID、コミットのハッシュ等）、未確定内容のプレースホルダーが含まれないこと。 | TS-001 |
      | REQ-{NNNN}-002 | 単一 Issue の実行を担う workflow skill と要求定義の workflow skill の配布物において、result の 4 状態の定義と記録先、停止理由と再開情報、PR の base と同期基準、stage 2・4 の回復時の確認成果物、構造化文脈の項目、PR 作成操作の引数契約の 6 系統の契約を本文から読み取れること。それぞれの記述は現行の要件・Decision・Design と整合すること。現行の要件・Decision・Design に契約として存在しない内容、廃止した手順、既存の節との重複を本文に含めないこと。 | 6 系統の契約のそれぞれについて、配布物内の所有する節が特定でき、その節の記述が現行の要件・Decision・Design と整合していること。既存の節との重複と、廃止した手順の復活が 0 件であること。 | TS-002 |
      | REQ-{NNNN}-003 | 配布対象 Markdown から張られた参照（相対リンク、アンカー、文書名や節名による参照）は、すべて実在するファイル・節へ解決すること。パスの重複や文字列の連結によって壊れた参照文字列、実在しない節名への参照を残さないこと。参照先はその所有先の文書名と節名で特定できる形で示し、統合前のスキル名や分類名だけを頼りに参照先を示す表現を残さないこと。 | 配布対象 Markdown 全件を対象とした検査で、解決しない相対リンク・アンカー、実在しない節名への参照、壊れた参照文字列、分類名だけを頼りにした節参照のそれぞれが 0 件であること。既知の検出箇所がすべて解消していること。 | TS-003 |
      | REQ-{NNNN}-004 | 配布対象 Markdown に、AgentDevFlow 本体リポジトリの内部文書（Design、Knowledge、ガイド等）へのパスを文字列として参照する箇所を残さないこと。これらの文書の内容を参照する場合は、文書名と節名による参照で示すこと。ただし REQ-125-023、REQ-125-025、REQ-125-027 の対象の skill では、配布物に存在しない文書や節への参照文言を本文に置かないことを優先し、配布物内の参照先へ付け替えること。適用プロジェクト自身の文書領域（配置を宣言する skill が定める保存先）を指すパスは本要件行の扱いの対象外とすること。 | 配布対象 Markdown 全件を対象とした検索で、AgentDevFlow 本体リポジトリの内部文書へのパス文字列が 0 件であること。REQ-125-027 の対象 4 スキルで `docs/` またはその配下のパス文字列が 0 件であること。REQ-125-023、REQ-125-025、REQ-125-027 の対象 11 スキルで、AgentDevFlow 本体リポジトリの内部文書の文書名や節名による参照文言が 0 件であること。文書名と節名への置換えが、REQ-125-023・REQ-125-025・REQ-125-027 の対象外の skill で行われていること。 | TS-004 |

      ## 適用範囲

      - 対象: 配布対象 Markdown（共通原本の command 配下と skill 配下、ホスト接続領域〔OpenCode・Senpi・Codex・Antigravity〕の Markdown。テスト配置の領域と Local 実装領域を除く）の本文と SKILL.md の frontmatter、相対リンクとアンカーの解決先、文書名・節名による参照の参照先、単一 Issue の実行を担う workflow skill（agentdev-workflow-case-run）と要求定義の workflow skill（agentdev-workflow-req-define）の契約の記述、ホスト接続領域と投影の一致。
      - 対象外: ワークフローの抜本的な再設計や汎用の実行エンジンの導入。公開コマンド体系の変更や v5 有限実行モードへの標準経路の切り替え。品質ゲート・独立検証・承認境界の緩和（既存の整合性検査・テストの緩和・削除・新設を含む）。配布物の機能意味論の変更と矛盾の解消（RU-0350 が担う）。再発防止の機械検査の統合と文言を固定するテストの是正（RU-0352 が担う）。既存の skill や内部 lifecycle 段階の旧名称、廃止した公開コマンド名への言及のうち、参照先が特定できるものの名称の統一。配布対象外の領域（repo-local の skill とその copy 投影、Local 実装領域、テスト配置の領域）。適用プロジェクト自身の文書領域を指すパス。配布物の全面的な書き換え・要約・重複の削除。分類名 adapter skill は現行 Design の実行主体分類の語であり、参照以外の用途での使用は除去対象としない。

      ## 検証

      表の検証 ID は親 Case の要件ドラフトに定義する検証義務を指す。検証結果とその根拠は親 Case の記録から読み戻せるようにする。

conflict_resolutions:
  - id: CR-001
    conflict: REQ の保存操作として、既存 REQ への要件行の追記と新規 REQ の作成のどちらで定義するか。
    resolution: 新規 REQ を作成する。既存 REQ（REQ-031、REQ-053、REQ-125、REQ-127）は参照の解決と配布物の構成について恒常的な状態を定めるが、統合で生じた文章の欠落・破損の是正と、失われた契約の記述の復元を所有する行を持たない。REQ-053-003、REQ-053-008、REQ-053-010 は文の完結と参照の解決を恒常的な状態として既に所有するため、本 REQ の要件行はそれらを再定義せず、既存の違反の解消と復元の判断面をこの是正の到達状態として追加で所有する。新規 REQ とする判断主体は利用者から委任を受けた監督が代理で回答したもの。
  - id: CR-002
    conflict: 「統合前の参照表現残存」の対象を、既存の skill の旧名称や廃止した公開コマンド名を含む広義にするか、独立したスキルとして存在しない名称に限る狭義にするか。
    resolution: 狭義とする。既存の skill の旧名称や廃止した公開コマンド名への言及のうち、参照先が特定できるものの名称の統一は Findings に記録し、RU-0350・RU-0352 へ引き継ぐ。参照先が実在しない破損した参照（廃止した公開コマンドの定義への参照を含む）は AG-003 に従って本 REQ が解消する。範囲の決定の判断主体は利用者から委任を受けた監督が代理で回答したもの。破損した参照の扱いは、本ドラフトを作成したエージェントが AG-003 の参照の解決と突き合わせて定めたもの。
  - id: CR-003
    conflict: scale large に相当する実装規模を Epic 構成に分割するか、単一 Case で実行するか。
    resolution: 単一 Case・単一 PR で実行する。scale は実装スコープシグナル（影響ファイル数が 10 ファイル超、個別変更件数が 30 件超）により large とし、PR 内の修正単位は case_open_hints.decomposition に示す。判断主体は利用者から委任を受けた監督が代理で回答したもの。
  - id: CR-004
    conflict: 統合前の名称の例として挙げられた分類名 adapter skill を、配布物から全て置き換えるか、参照先が特定できない箇所だけを改めるか。
    resolution: 参照先を特定できない箇所だけを改める。adapter skill は現行 Design の実行主体分類表が定義する分類名であり、その instance は agentdev-workflow-case-run である。配布物中の 5 箇所のうち節参照は 2 箇所で、この 2 箇所を所有する skill の文書名と実在する節名で示す。残る 3 箇所は分類名としての使用であり除去しない。根拠は docs/designs/workflows/delegation-contracts.md の実行主体分類表と docs/designs/workflows/references/case-execution-terms.md。判断主体は本ドラフトを作成したエージェントであり、監督の回答した狭義の範囲を現行 Design の用語定義に照らして具体化したもの。
  - id: CR-005
    conflict: 既存の整合性検査・テストの通過と投影の一致（RU-0349 の受け入れ条件 3）を REQ の要件行とするか、検証と対象外で保持するか。
    resolution: 検証と対象外で保持する。既存の検査・テストの通過は各検査を定める要件が、投影の一致は整合性規則が既に所有しており、固有の到達状態を持つ要件行にならない。判断主体は本ドラフトを作成したエージェント。
  - id: CR-006
    conflict: 変更の性質を bugfix とするか、別の work_type とするか。
    resolution: maintenance とする。bugfix は REQ ファイルを作成せず Issue 本文だけで要件を管理する規約であり、新規 REQ を作成する本 Case は当てはまらない。現行仕様どおりの状態への復旧を目的とし、機能を追加しないことから maintenance とした。判断主体は本ドラフトを作成したエージェント。
  - id: CR-007
    conflict: REQ-125-024 の上限「180 KB」の単位の解釈（1000 B を 1 KB とするか、1024 B を 1 KB とするか）が定まっておらず、修復後の合計バイト数が 180,000 B を超えて 184,320 B 以下の場合に合否が分かれる。
    resolution: 合格基準は 180,000 B 以下とする（どちらの解釈でも満たす値）。REQ-125-024 の単位の解釈を本 REQ で定めない。修復前実測は 172,802 B であるため、7,198 B の余裕の中で修復全体（復元と参照の付け替えを含む）を行う。判断主体は本ドラフトを作成したエージェント。

  - id: CR-008
    conflict: agentdev-workflow-case-run の SKILL.md の frontmatter の description の引用符の未閉鎖（3 行目）を本 REQ の対象に含めるか。
    resolution: 含める。RU-0349 の受け入れ条件 1 は追加調査で特定した文切断箇所の解消を求めており、同箇所は対象ファイル内で文が途中で切れたものであるため。AG-001 と要件行 001 の対象を本文と SKILL.md の frontmatter、括弧と引用符へ広げた（既知の検出箇所は 7 ファイル 20 行）。修復は閉じ引用符の補完を最小とし、文言の追加は lint_skills の description 予算と同種の skill の記載に照合して決める。判断主体は本ドラフトを作成したエージェント。
  - id: CR-009
    conflict: 要件行 004 のただし書（REQ-125-023・REQ-125-025・REQ-125-027 の対象 11 スキルでは配布物内の参照先へ付け替える）に、受け入れ条件と検証を持たせて本 REQ で実施するか、ただし書を窄めて RU-0350 へ引き継ぐか。
    resolution: 受け入れ条件と検証を持たせて本 REQ で実施する。RU-0349 の受け入れ条件 2 は case-run を含む配布対象 Markdown の docs/ 依存の解消を求めており、対象 11 スキルでは既存の要件（REQ-125-023・REQ-125-025・REQ-125-027）が AgentDevFlow 本体リポジトリの内部文書の文書名や節名による参照を禁じているため、配布物内の参照先への付け替えが解消の方法になる。要件行 004 の受け入れ条件と TS-004 に判定を加えた。判断主体は本ドラフトを作成したエージェント。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0349
    target_req: REQ-{NNNN}
    operation: create
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      修復後に、配布対象 Markdown 全件（共通原本の command 配下と skill 配下、ホスト接続領域の Markdown。テスト配置の領域、Local 実装領域、依存パッケージの配置領域を除く）を対象に、コードブロックとインラインコードの外側にある括弧の開き・閉じの対応を行単位で検査する。SKILL.md の frontmatter は引用符の対応を確認し、YAML として解析できることを確認する。検査は一時的な検索で実施し、恒久の検査コードは新設しない。次に、要件ドラフトの realization_actions に列挙した修正対象候補のファイルを通読し、文の途中で切れた箇所が残っていないことを確認する。閉じ括弧の補完のみで修復した行については、Git 履歴で失われた末尾を確認し、必須規範・禁止事項・停止条件が失われていないことを確かめる。あわせて、修復の前後の差分に現れた追加文を確認し、要件行 001 の受け入れ条件に挙げた内容が含まれていないことを確認する。
    pass_criteria: |
      括弧の不整合が 0 件であり、配布対象の SKILL.md の frontmatter の YAML 解析失敗が 0 件であること。修正対象候補のファイルに、文の途中で切れた箇所が 0 件であること（反例: 括弧が対応していても文が完結しない行が残る場合は不合格）。修正対象候補として列挙した 7 ファイル 20 行（参考: 修復前実測。うち 18 行は括弧の不整合を伴い、1 行は括弧が対応する途中切断、1 行は frontmatter の description の引用符の未閉鎖）のすべてが解消していること。閉じ括弧の補完のみで修復した行のうち、失われた末尾に必須規範・禁止事項・停止条件を含むものが 0 件であること。修復で追加した文に、実行制御パラメータの数値、現行仕様に存在しない文書への参照、AgentDevFlow 本体リポジトリの内部文書へのパス、AgentDevFlow 本体リポジトリの具体的な識別子、未確定内容のプレースホルダーが 0 件であること。
  - id: TS-002
    target_item: AG-002
    verification: |
      6 系統の契約ごとに、修復後の配布物の該当する節を読み、現行の正（単一 Issue 実行の契約を定める REQ-031、委譲契約と実行主体分類を定める Design、case-run の Design、orchestration stage モデルと工程境界の永続状態を定める case-auto の Design と `agentdev-workflow-case-auto` SKILL.md「停止と再開（STEP-4/5/6）」）と照合する。stage 2・4 の回復時の確認成果物の正は、末尾の case-auto の Design と SKILL.md の節である。あわせて、修復の前後の差分に現れた追加文を確認し、それぞれに現行の正との対応があるかを確認する。
    pass_criteria: |
      6 系統の契約すべてについて、配布物内の所有する節が特定でき、現行の正と整合する記述があること（反例: 状態名だけが列挙され、記録先や状態別の必須欄が読み取れない場合、stage 2・4 の回復時の確認成果物が他の skill への参照だけで本文に書かれていない場合は不合格）。現行の正に対応しない追加文、廃止した手順の復活、既存の節との重複が 0 件であること。
    on_failure: |
      fix-and-reverify を選ぶ理由は、現行の正に対応しない追加文の削除が対象範囲と受け入れ条件の変更を伴わないためである。該当する追加文は削除し、残る文が単独で完結するように修正して再検証する。
  - id: TS-003
    target_item: AG-003
    verification: |
      修復後に、配布対象 Markdown 全件について、相対リンクとアンカーの解決先の実在検査、文書名や節名による参照の実在検査（参照先の文書の見出しとの一致）、参照文字列の破損の検査（パスの重複、文書名と参照ファイル名の連結、分類名だけを頼りにした節参照）を実施する。検査は一時的な検索で実施し、恒久の検査コードは新設しない。
    pass_criteria: |
      解決しない相対リンク・アンカーが 0 件、実在しない節名への参照が 0 件、壊れた参照文字列が 0 件、分類名だけを頼りにした節参照が 0 件であること。修正対象候補として列挙した箇所（参考: 修復前実測は相対リンク 1 箇所、ファイルをまたぐアンカー 1 箇所、連結した参照文字列 2 箇所、参照先の文書に実在しない節名への参照 7 種類、分類名を経由した節参照 2 箇所、廃止した公開コマンドの定義への参照 1 箇所、参照先が配布物に存在しない文書への節参照 2 箇所。分類は重なり得る）のすべてが解消していること（反例: 参照先を改める代わりに参照文言を削除し、必須の規範や停止条件が失われた場合は不合格）。
  - id: TS-004
    target_item: AG-004
    verification: |
      修復後に、配布対象 Markdown 全件を対象に `docs/` を検索語として全文検索し、検出した行を列挙して、参照先が AgentDevFlow 本体リポジトリの内部文書か、適用プロジェクト自身の文書領域かを個別に判定する。判定結果を行単位で Case の記録に残す。REQ-125-027 の対象 4 スキルについては `docs/` またはその配下のパス文字列の件数を数える。REQ-125-023、REQ-125-025、REQ-125-027 の対象 11 スキルについては `Design`、`Knowledge`、`ガイド`、`.md「` に加え、AgentDevFlow 本体リポジトリの Design のファイル名（拡張子を除く。Design 名だけで参照する行を掴むため）を検索語として行単位で列挙し、AgentDevFlow 本体リポジトリの内部文書の文書名や節名による参照か、配布物内の参照か、一般語としての使用かを個別に判定する。
    pass_criteria: |
      AgentDevFlow 本体リポジトリの内部文書へのパス文字列が 0 件であること（反例: 参照先が agent-dev-flow リポジトリにのみ存在する Design・Knowledge・ガイドへのパスが 1 件でも残れば不合格）。REQ-125-027 の対象 4 スキルで `docs/` の文字列が 0 件であること。REQ-125-023、REQ-125-025、REQ-125-027 の対象 11 スキルで、AgentDevFlow 本体リポジトリの内部文書の文書名や節名による参照文言が 0 件であること（反例: Design 名と節名で内部文書を参照する行が 1 件でも残れば不合格）。文書名と節名への置換えで解消した箇所が、REQ-125-023・REQ-125-025・REQ-125-027 の対象外の skill にあること。検出 0 件を、パス文字列の分割や語の言い換えで演出していないこと。
  - id: TS-005
    target_item: AG-005
    verification: |
      修復後に、実装の作業ツリーで既存の整合性検査（検証エンジンの check_integrity、配布依存境界の検査の source profile、skill の lint）と関連テスト（bun test）を実行して終了コードを確認する。投影と原本の一致は、merge 後に main の作業ツリーで自己ホストの同期検査（scripts/self-sync.ps1 -Mode check）により確認する（作業用 worktree には junction 投影が存在しないため）。実行コア 4 スキルと準備・品質ゲート 3 スキルについて、SKILL.md と references/ 配下の Markdown のファイル数と合計バイト数を測る。
    pass_criteria: |
      各検査とテストの終了コードが 0 であること。同期検査の結果、投影と原本の差分がないこと（反例: junction の不一致や copy 投影の差分が 1 件でもあれば不合格）。実行コア 4 スキルが 25 ファイル以下・180,000 B 以下、準備・品質ゲート 3 スキルが 15 ファイル以下・235,520 B 以下であること（参考: 修復前実測は 25 ファイル・172,802 B、14 ファイル・233,297 B。上限は REQ-125-024・REQ-125-026 の定義による。REQ-125-024 の 180 KB は単位の解釈を定めていないため、1000 B を 1 KB とする解釈と 1024 B を 1 KB とする解釈のどちらでも満たす 180,000 B で判定する）。既存の検査・テスト・規則の削除と緩和が 0 件であること。
  - id: TS-006
    target_item: AG-006
    verification: |
      PR の差分が対象外の領域に及んでいないことを、変更ファイルの一覧で確認する。導入した REQ の要件行について、トレーサビリティの check を実行して検出件数を確認する。
    pass_criteria: |
      配布対象外の領域（repo-local の skill とその copy 投影、Local 実装領域、テスト配置の領域）に差分がないこと。公開コマンドの定義体の差分は参照文言の修復に限られ、コマンドの一覧・分類と各コマンドの業務契約の意味の変更を含まないこと（反例: 公開コマンドの増減や業務契約の変更を伴えば不合格）。既存の REQ・Decision に差分がないこと（新規 REQ の保存に伴う索引の更新を除く。反例: 既存の要件行や Decision の本文が変更されていれば不合格）。既存 Design の変更は、配布物の参照先の名称への追随に限ること。トレーサビリティ check の policy-invalid が 0 件、新規 REQ の要件行について missing-design・missing-implementation が 0 件であること。missing-verification は、新規行が verification の任意登録により計上対象外となるため、基準時点の件数から増加しないこと（内訳: 新規 REQ 行 4 件・任意登録 4 件）。

realization_actions:
  - id: RA-001
    concern: 統合時に切断された契約文の復元
    responsibility: 配布物の本文の正規所有者は共通原本（src/common/ 配下の command・skill）。復元する内容の正は現行の REQ・Decision・Design（単一 Issue 実行の契約を定める REQ-031、委譲契約と実行主体分類を定める Design、case-run の Design、orchestration stage モデルと工程境界の永続状態を定める case-auto の Design と `agentdev-workflow-case-auto` SKILL.md「停止と再開（STEP-4/5/6）」）。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-run/SKILL.md:112,123,125,143、同ファイル 3 行目（frontmatter の description の閉じ引用符）"
      - "src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md:24,103,111,130"
      - "src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md:20,26,73,77,78,128,131"
      - "src/common/skills/agentdev-workflow-case-run/references/harness-delegation.md:24"
      - "src/common/skills/agentdev-workflow-case-run/references/self-healing-and-errors.md:44"
      - "src/common/skills/agentdev-workflow-case-run/references/subagent-protocol.md:54"
      - "src/common/skills/agentdev-workflow-req-define/references/steps-requirement-development.md:186"
      - "導入コミット（欠落した意味の特定にのみ使用）: 7677cd10e（18 行）、41a5fce74（1 行）"
    intent: |-
      Git 履歴は失われた意味の特定にのみ用い、復元する内容は現行の REQ・Decision・Design に照合して確定する。stage 2・4 の回復時の確認成果物の正は case-auto の Design（orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類、工程・投入境界のハンドオフ）と `agentdev-workflow-case-auto` SKILL.md「停止と再開（STEP-4/5/6）」であり、delegation-and-result.md:103 は現行の前提（durable state に worktree の git 状態を含む）で stage 2・4 の確認成果物を本文として書き直す。同 SKILL.md の節への名レベル参照は併記に留め、それだけで済ませない（同節は stage 2・4 の確認成果物を列挙しない）。SKILL.md の frontmatter の description は閉じ引用符の補完を最小の修復とし、文言の追加は lint_skills の description 予算と同種の skill の記載に照合して決める。現行仕様に同等の契約がない断片（例: 委譲並列時の worktree 非保持の前提、中間成果物を解釈しない旨の文言）は復活させず、残る文を完結させる。復元文に実行制御パラメータの数値、現行仕様に存在しない文書への参照、内部文書へのパス、AgentDevFlow 本体リポジトリの具体的な識別子（要件・規則・Decision の ID、コミットのハッシュ等）（委譲契約が定めるテンプレート上の識別子は含まない）、プレースホルダーを置かない（委譲プロンプトの雛形における記入箇所の説明文は、雛形としての使用を前提とするため含めない）。Markdown ファイルを新設しない。
    verification_refs: ["TS-001", "TS-002"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: 相対リンク・アンカー・参照文字列・節名参照の修復
    responsibility: 参照の所有先は、参照を書いた配布物の正規所有者（共通原本の各 skill）。付け替え先の節の正規所有者は、その契約を所有する skill の本文。
    ownership_hints:
      - "相対リンク: src/common/skills/agentdev-workflow-templates/references/selection-rules.md:57（references/ の二重）"
      - "アンカー: src/common/skills/agentdev-issue-management/references/search-zero-and-population.md:15（issue-operation-recovery.md の見出しとの不一致）"
      - "連結した参照文字列: src/common/skills/agentdev-adversarial-review/SKILL.md:89、src/common/skills/agentdev-workflow-templates/references/issue-progress-sections.md:38"
      - "節名「adversarial-review 由来の停止信号」: src/common/skills/agentdev-adversarial-review/SKILL.md:89"
      - "節名「欠番の扱い」: src/common/skills/agentdev-req-file-manager/references/numbering-and-validation.md:64〜71 の 8 行"
      - "節名「冪等分岐」: src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md:104、references/root-case-and-definition-package.md:55"
      - "節名「委譲結果受領の最終ゲート（3点ゲート）」: src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md:143"
      - "節名「起動環境障害の known-issues」: src/opencode/plugins/agentdev-gh-tool/README.md:23、src/common/skills/agentdev-issue-management/references/issue-operation-recovery.md:68"
      - "節名「main 基準と鮮度確認」: src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md:39"
      - "節名「再開プロトコル」: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md:98（`agentdev-workflow-case-auto` SKILL.md には同節がなく、実在する節は「停止と再開（STEP-4/5/6）」）"
      - "分類名を経由した節参照: src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md:143,147"
      - "廃止した公開コマンドの定義への参照: src/common/skills/agentdev-workflow-lifecycle/SKILL.md:91"
      - "参照先のパスが解決しない節参照: src/common/skills/agentdev-req-file-manager/SKILL.md:67、src/common/skills/agentdev-workflow-case-run/SKILL.md:58"
    intent: |-
      相対リンクは正しい相対パスへ、アンカーは実在する見出しへ、連結した参照文字列は Design 名と参照文書名の区切りを復元して「文書名「節名」節」の形へ整える。節名参照は所有先に実在する節へ付け替える。分類名（adapter skill）を経由した節参照は、所有する skill の文書名と実在する節名で示す。廃止した公開コマンドの定義への参照は、同一の規則本文を保持する現行の所有先へ付け替える。節名「欠番の扱い」は参照先の Design に節が存在しないため、節名を引用しない形（numbering-policy Design で欠番レジストリ契約を整備した時点で再評価する旨）に改め、再評価条件の文言は保持する。numbering-policy Design 側の欠番管理の記述の欠落は Findings に記録する。AgentDevFlow 本体リポジトリの内部文書を参照先とする節参照は RA-003 の方法（対象 11 スキルでは配布物内の参照先へ付け替える）に従い、両者の指示が重なる箇所（例: case-run の SKILL.md:58）では RA-003 を優先する。
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]
  - id: RA-003
    concern: AgentDevFlow 本体リポジトリの内部文書へのパス依存の解消
    responsibility: パス参照を書いた配布物の正規所有者（共通原本の各 skill・command、ホスト接続領域の README）。適用プロジェクトの文書領域の配置の正は、配置を宣言する各 skill。
    ownership_hints:
      - "src/common/commands/agentdev/templates/common/git-error-messages.md:49、src/common/skills/agentdev-issue-management/references/issue-operation-recovery.md:26（docs/knowledge/git-noninteractive-auth.md）"
      - "src/common/skills/agentdev-issue-management/references/issue-operation-safety.md:32（docs/knowledge/llm-body-verification-filesystem-truth.md）"
      - "src/common/skills/agentdev-adversarial-review/SKILL.md:109、references/adversarial-review-protocol.md:4（Design へのパス参照）"
      - "src/common/skills/agentdev-design-file-manager/references/design-restructuring.md:11、design-script-contract.md:10,13、target-resolution-detail.md:8,9（Design 領域のパス）"
      - "src/common/skills/agentdev-workflow-case-run/SKILL.md:58,143,147、references/delegation-and-result.md:98、references/delegation-prompt-construction.md:96,115,117、references/harness-delegation.md:10、scripts/README.md:28、src/common/skills/agentdev-quality-gates/SKILL.md:70（Design 名のみによる参照）、src/common/skills/agentdev-workflow-templates/templates/pr_desc.md:39（Design の文書名・節名による参照）"
      - "src/common/skills/agentdev-artifact-semantics/scripts/README.md:50、src/common/skills/agentdev-phase-theme-collaboration/scripts/README.md:102、src/common/skills/agentdev-authoring/references/placement-and-granularity.md:23,26,29"
      - "src/antigravity/README.md、src/codex/README.md、src/opencode/README.md、src/common/README.md、src/senpi/README.md、src/senpi/tools/README.md（Design・ガイドへのパス。antigravity・codex・senpi・common はホスト領域ごとの junction で利用者から見える）"
      - "src/common/skills/agentdev-workflow-intake-promote/SKILL.md:71（docs/designs/<foundations/durable-state-and-recovery>.md）"
      - "判定の対象外: REQ・Decision・Design の各ファイル管理、トレーサビリティ、成果物検証の各 skill が宣言する適用プロジェクトの保存先のパス"
    intent: |-
      検出した行ごとに、参照先が AgentDevFlow 本体リポジトリの内部文書か、適用プロジェクト自身の文書領域かを判定する。REQ-125-023、REQ-125-025、REQ-125-027 の対象の skill（実行コア 4、準備・品質ゲート 3、要求入口・バックログ駆動・診断 4 の計 11 スキル）では配布物内の参照先へ付け替え、それ以外では文書名と節名による参照へ置き換える。配置を宣言する skill が宣言する適用プロジェクトの保存先のパスは変更しない。
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-004
    concern: ホスト接続領域と投影との同期
    responsibility: 投影は原本から同期処理で生成される。修復は原本のみを編集する。投影と原本の一致は整合性規則（IR-016、IR-068）が検査する。
    ownership_hints:
      - "src/opencode/、src/senpi/、src/codex/、src/antigravity/ の Markdown"
      - "copy 投影を持つ repo-local の skill（src/common/skills/repo-agentdev-integrity）と src/common/tools 配下の local/ は修復対象に含めない"
    intent: |-
      ホスト接続領域の Markdown も配布対象として検査する。copy 投影を持つ領域を修復対象に含めず、両辺編集を生じさせない。投影と原本の一致は merge 後に main の作業ツリーで確認する。
    verification_refs: ["TS-005"]
    source_items: ["AG-005", "AG-006"]
  - id: RA-005
    concern: 既存の構成規約・検査・テストとの整合
    responsibility: 配布成果物の構成規約（REQ-125-023〜REQ-125-027）。配布物の文言・構造を固定する既存テスト（references へのリンク到達、委譲識別子の非存在、節の存在を検査するテスト群）。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/execution_ident_contract.test.ts"
      - "src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts"
      - "src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts（references が 300 行を超える場合の目次必須）"
    intent: |-
      ファイルを新設せず、修復全体（復元と参照の付け替えを含む）によるバイト数の増分を抑える（修復前実測での上限までの余裕は、実行コア 4 スキルが 7,198 B、準備・品質ゲート 3 スキルが 2,223 B）。修復全体の増分が上限を超える場合は、同一スキル内の重複する記述の削減で相殺する（必須規範・禁止事項・停止条件・ゲートは欠落なく保持する）。それでも上限を超える場合は修復方法を見直し、上限の引き上げや検査の緩和ではなく証拠とともに報告する。references が 300 行を超える場合は目次を置く。既存テストが修復で失敗する場合は、テストを緩和せず修復方法を調整する。文言を固定するテストそのものの是正は RU-0352 が担う。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-006
    concern: 新規 REQ 行のトレーサビリティ宣言
    responsibility: design 対応は REQ ファイル内の covers 宣言で充足する。implementation 対応はトレーサビリティの sidecar で修復対象ファイルを宣言する。verification 対応は恒久の検証手段を新設しないため、トレーサビリティポリシーへ任意登録する。
    ownership_hints:
      - "covers 宣言は子行 ID を並べた 1 行のコメントとする（REQ-127.md の前例）"
      - "sidecar は traceability/req-127-docs-designs-structure-normalization.yaml と同じ様式で、修復対象の既存ファイルのパスを列挙する"
      - "任意登録は traceability/policy.yaml の verification.optional に、検証手段の宣言を持たない行として登録する（policy.yaml の記録規約による）"
    intent: |-
      covers 宣言は子行 ID を並べた 1 行のコメントとする。ポリシーへの登録は REQ 行と同一の Definition 変更として扱う。sidecar に書くパスは検査時に存在する修復対象ファイルに限る。
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0349
    source_item: 目的
    disposition: covered
    reason_code: adopted
    reason: |-
      本 REQ の目的として引き継ぎ、文章の完結性、契約の可読性、参照の解決、内部文書へのパス依存の解消を所有範囲として定義した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0349.md
      section: "## 目的"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0349
    source_item: 対象-1（文章欠落・破損の検出済み箇所と類似文切断の全量調査・復元）
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-001、AG-002、RA-001 が引き継ぐ。定義時点の調査では検出箇所は 7 ファイル 20 行だった（うち 1 行は括弧が対応する途中切断、1 行は frontmatter の description の引用符の未閉鎖）。全量調査は修復後の全件検査（TS-001）で担保する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/SKILL.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0349
    source_item: 対象-2-相対リンク誤り
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-003、RA-002 が引き継ぐ。RU が例示した selection-rules.md の二重 references/ を含め、配布対象の相対リンクとアンカーの全件を TS-003 で検査する。
    evidence:
      path: src/common/skills/agentdev-workflow-templates/references/selection-rules.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0349
    source_item: 対象-2-参照文字列の破損
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-003、RA-002 が引き継ぐ。agentdev-adversarial-review/SKILL.md と issue-progress-sections.md の連結した参照文字列を修正対象候補に列挙した。
    evidence:
      path: src/common/skills/agentdev-adversarial-review/SKILL.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0349
    source_item: 対象-2-存在しない節名への参照
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-003、RA-002 が引き継ぐ。RU が記す機械照合の 23 種類は、節名が他の文書に実在するものや表記のゆれを欠落として数えた場合の数であり、定義時点の調査では参照先の文書に実在しない節名は 7 種類だった（うち 6 種類はどこにも実在しない節名、1 種類は参照先の文書にのみ実在しない節名）。是正の判定は種類数でなく全件検査（TS-003）で行う。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0349
    source_item: 対象-2-統合前の参照表現残存
    disposition: partially_covered
    reason_code: out_of_scope
    reason: |-
      独立したスキルとして存在しない名称への参照は adapter skill を経由した節参照 2 箇所のみで、AG-003 で解消する。adapter skill は現行 Design の実行主体分類の語であるため語自体の除去は行わない。既存の skill の旧名称と廃止した公開コマンド名への言及のうち、参照先が特定できるものの名称の統一は、利用者から委任を受けた監督が代理で回答した範囲の決定により本 REQ の対象外とし、RU-0350・RU-0352 へ引き継ぐ。参照先が実在しない破損した参照は AG-003 で解消する。
    evidence:
      path: docs/designs/workflows/delegation-contracts.md
      section: "実行主体分類表"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0349
    source_item: 対象-2-配布先から参照できない開発用文書への依存解消
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-004、RA-003 が引き継ぐ。配置を宣言する skill が宣言する適用プロジェクト自身の保存先のパスは、既存の要件（REQ-125-027）が正としている記述のため対象外とした。
    evidence:
      path: docs/requirements/REQ-125.md
      section: "REQ-125-027"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0349
    source_item: 対象-3（対象ファイル群）
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-006 の対象として引き継ぐ。ホスト固有層は配布対象として検査し、投影は原本からの同期で一致させる（RA-004）。copy 投影を持つ repo-local の skill は配布対象外のため対象外とした。
    evidence:
      path: scripts/install.ps1
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0349
    source_item: 対象外
    disposition: covered
    reason_code: adopted
    reason: |-
      RU の対象外（抜本的再設計や汎用実行エンジンの導入、公開 Command 体系の変更や v5 有限実行モードへの標準経路の切り替え、品質ゲート・独立検証・承認境界の緩和、RU-0350・RU-0352 の担当分）を過不足なく AG-006 の対象外として引き継いだ。
    evidence:
      path: .agentdev/backlog/req-units/RU-0349.md
      section: "## 対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0349
    source_item: 要件化の方向
    disposition: covered
    reason_code: adopted
    reason: |-
      3 項目を RA-001（Git 履歴は欠落した意味の特定にのみ使用、復元内容は現行の正に照合）、RA-001 と RA-003（配布物へ REQ-ID・docs/ 参照・開発用トレーサビリティ情報を混入させない）、RA-004（ホスト固有層と投影の同期確認）の intent として引き継いだ。
    evidence:
      path: .agentdev/backlog/req-units/RU-0349.md
      section: "## 要件化の方向"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0349
    source_item: 決定的受け入れ条件-1
    disposition: covered
    reason_code: adopted
    reason: |-
      REQ の要件行 001、002 と TS-001、TS-002 が引き継ぐ。
    evidence: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0349
    source_item: 決定的受け入れ条件-2
    disposition: covered
    reason_code: adopted
    reason: |-
      REQ の要件行 003、004 と TS-003、TS-004 が引き継ぐ。統合前スキル名のうち分類名 adapter skill は節参照の付け替えで扱い、既存の skill の旧名称等への言及のうち参照先が特定できるものは対象外とする（RD-006）。
    evidence: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0349
    source_item: 決定的受け入れ条件-3
    disposition: covered
    reason_code: adopted
    reason: |-
      固有の到達状態を持たない回帰の維持であるため要件行とせず、AG-005、TS-005、AG-006 の対象外として保持した。
    evidence: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: false
  decomposition:
    - group: "A（切断された契約文の復元）"
      scope: "agentdev-workflow-case-run の SKILL.md（frontmatter を含む）と references/ の 5 ファイル、agentdev-workflow-req-define の references/steps-requirement-development.md（計 7 ファイル 20 行）。RA-001 の候補一覧による。"
      depends_on: []
    - group: "B（参照の修復）"
      scope: "相対リンク 1 箇所、ファイルをまたぐアンカー 1 箇所、連結した参照文字列 2 箇所、参照先の文書に実在しない節名への参照 7 種類、分類名を経由した節参照 2 箇所、廃止した公開コマンドの定義への参照 1 箇所、参照先が配布物に存在しない文書への節参照 2 箇所。RA-002 の候補一覧による。"
      depends_on: ["A"]
    - group: "C（内部文書へのパス依存の解消とトレーサビリティ宣言）"
      scope: "RA-003 の候補一覧と、対象 11 スキルを Design 名等の検索語で行単位に列挙した箇所（TS-004）、RA-006 の sidecar とポリシー登録。"
      depends_on: ["A", "B"]
  wave_hints: []
```

# summary

単一 Issue として実行する。A・B・C は PR 内の修正単位であり、Issue の分割を意味しない。REQ 番号と要件行 ID は Definition 保存時に採番される（定義時点の次番は REQ-130）。
