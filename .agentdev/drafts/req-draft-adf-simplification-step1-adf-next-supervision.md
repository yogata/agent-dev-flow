---
draft_type: req_draft
topic_slug: adf-simplification-step1-adf-next-supervision
status: saved
created_at: 2027-01-01T10:20:00+09:00
source_rus: [RU-0379]
---


# draft-data

```yaml
work_type: feature

scale: standard

summary: >-
  変更駆動経路（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）の「次に起動すべき工程」を
  永続状態（git・Issue・Pull Request・作業フォルダ・要件ドラフト・RU・親 Issue 本文の実行構成表）から
  判定して提案する読み取り専用 CLI adf-next と、監督の基本ループ・停止条件・不変制約・裁量と学習の領域を
  記した薄い監督ハンドブックを、新規の Capability Skill agentdev-supervision として新設する。
  JSON の出力項目 merge_state・conflicts_with・parallel_safe・requires_main_lock の意味、実変更集合が
  未確定のときに「重なりなし」と確定しない境界、作業フォルダ残存と観測不能への fail-closed、
  main を抑える提案と親 Epic の完了提案の 1 回の実行で高々 1 件、排他機構を持たないことを新規 REQ として定める。
  既存の 5 工程・case-auto のコードと試験、再利用するモジュールの本体は変えない。既存 REQ・Decision・Design の変更はない。
  重要変更の通知: 対象なし（既存の正規成果物への変更を含まない。STEP-9 の前に通知済みの重要変更はない）。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations:
    - "ローカル環境の .agents/skills/agentdev-supervision junction は scripts/install.ps1 -Mode apply の再実行で作成する（.agents/ は git 管理対象外。コード変更は不要）"
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: >-
      公開入口と引数・出力契約。ADF は変更駆動経路の次の工程を判定して提案する読み取り専用の CLI を、
      監督スキル agentdev-supervision の script として提供する。公開 command と scripts/ 直下の公開入口は追加しない。
      CLI の標準出力は 1 つの JSON 文書だけであり、--json は受理して常に有効として扱う。
      --ru ID 指定時は、RU に紐づく要件ドラフトがある間は前段の工程を案内する（ドラフトに未解決の質問が残れば要件定義へ、
      残らなければ Case 確立へ）。ドラフトがなければ Issue を検索して次の工程を判定する。--case N 指定時はその Issue とその子に観測と提案を限定する。
  - id: AG-002
    content: >-
      読み取り専用・無副作用・機構なし。CLI は git・gh への書き込み、ファイルの作成・変更・削除、状態の保存を行わず、
      観測は読み取り専用のコマンドとファイルの読取に限る。前回実行の結果と工程の進行位置を保存せず、実行のたびに永続状態から次の工程を導出する。
      読み取り元は作業フォルダと git の状態、Issue と Pull Request、要件ドラフト、RU、親 Issue 本文の実行構成表に限る。
      gh は issue と pr の list と view に限り、許可しない操作は実行前に拒否する。gh の許可リストを監督スキルが所有しない。
      CLI は判定結果を報告するだけとし、排他制御、実行中の台帳、他の実行の起動拒否のいずれの機構も持たない。
  - id: AG-003
    content: >-
      JSON 出力項目の意味。merge_state は Pull Request のマージ可否状態を GitHub が報告する値のまま出す。
      conflicts_with は変更対象ファイルが重なる他の Issue の番号の一覧であり、重なりを判定できた場合に限り一覧で示す
      （重なりなしは空の一覧）。実変更集合が未確定で重なりを判定できない場合は一覧ではない値で判定不能を示し、空の一覧と区別する。
      parallel_safe は、ファイルの重なりなし・依存充足・main への書き込み不要の 3 条件が全て成り立つときに限り true とし、
      いずれかの条件が判定できない場合は true にしない。requires_main_lock は main への書き込みを伴う操作
      （設計 PR の統合、完了時の統合）において true とする。CLI は main への書き込みを伴う提案を 1 回の実行で高々 1 件とする。
      CLI の判定は Issue・Pull Request・作業フォルダの状態だけで構成し、受入評価や case-auto 固有の先行作業の取り込みを入力にしない。
  - id: AG-004
    content: >-
      fail-closed と状態の読み替え。作業フォルダが残る Issue について実行中か停止したままかを判別できないときは、
      新規に投入する候補から外し、task_state を unknown として出す。観測に失敗した対象には提案を立てず、
      取得に失敗した項目を提案の根拠に使わない。観測不能を「変更なし」や「完了」として扱わない。
      子 Issue が CLOSED なら完了して受入済みと読み替え、依存関係の判定でも CLOSED の子は充足と扱う。
      親 Epic の完了工程の提案は全ての子 Issue が CLOSED であるときに限り行い、1 回の実行で高々 1 件とする。
  - id: AG-005
    content: >-
      監督ハンドブック。監督スキルの SKILL.md は、監督の基本ループ・停止条件・不変制約・裁量と学習の領域を含む薄いハンドブックとする。
      不変制約には、提案を使う側が毎回の投入の前に CLI を再実行し、前回の提案を再利用することを含める。
      既存の配布物の host 非依存規律と配布物ゼロ汚染の規律に従い、ホスト固有の名前、要件 ID、docs 配下の参照を書かない。
  - id: AG-006
    content: >-
      再利用。CLI は既存スキルが持つ判定関数と解析実装を書き写さず、相対パスで読み込んで再利用する。
      再利用する側のモジュールの本体に差分を入れない。再利用する部品は case-auto の再開点分類・依存ゲート・
      投入計画・兄弟交差検出・git 状態観測、case-open の読取専用 collectors と gh 許可リスト・共有領域の交差 engine、
      epic-tracker の実行構成表の解析とする。case-auto の投入計画（planNextDispatch）と受入評価を入力に必要とする
      Epic 終了判定（canCloseEpic）は使わない。依存の向きと、後続の簡素化のときに必要な部品を監督スキル側へ移管する前提を Design に記録する。
  - id: AG-007
    content: >-
      Design の内容。新規 Design docs/designs/skills/agentdev-supervision.md に、CLI の引数と終了コード、JSON の型
      （conflicts_with は判定不能を null で表す）、段階判定の規則、conflicts_with・parallel_safe・requires_main_lock の算出、
      CLOSED の子 Issue から依存判定で充足と扱われる実行レコードを合成する規則、gh の読取を case-open の
      collect_status_summary.ts を subprocess で呼ぶ経路に統一すること、再利用 8 モジュールの棚卸しと推移的依存、
      Capability Skill から Workflow Skill の script への依存が初例であることと後続の簡素化での移管前提、
      SKILL.md の 30〜40 行の行数上限と 4 要素、配布境界の走査対象、登録手順（manifest の 2 copy、junction、
      docs/designs/INDEX.md の行、traceability sidecar）を記録する。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: create
    target: new:adf-simplification-step1-adf-next-supervision
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006"]
    content: |
      ---
      id: REQ-135
      title: "変更駆動経路の監督: 次の工程を判定する読み取り専用 CLI と監督ハンドブック"
      created: "2027-01-01"
      updated: "2027-01-01"
      ---

      ## 目的

      監督するエージェントが「次にどの工程を起動すべきか」を会話の記憶ではなく実状態（git・Issue・Pull Request・作業フォルダ・要件ドラフト）から決めるための読み取り専用の CLI を提供し、自己学習のない初期の監督でも初日から運用できる最小の手順を薄いハンドブックとして配布する。AgentDevFlow の抜本的な簡素化の第 1 歩として位置づけ、既存の 5 工程（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）と case-auto の動作は変えない。
      停止・再開のモデル（現在の工程位置を保存せず永続状態から再構成する）は DEC-038 決定(3) と REQ-034 が、配布物の配置と host 非依存は REQ-002 が、配布物ゼロ汚染は AGENTS.md の最上位制約が既に定め、本 REQ は CLI の公開入口、出力の意味、安全境界（fail-closed、main を抑える提案の上限、機構を持たないこと）と監督ハンドブックの必須内容を定める。JSON の項目の型、引数の詳細、再利用する部品、登録手順は agentdev-supervision Design が定める。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-135-001 | ADF は、変更駆動経路（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）の次の工程を、永続状態から判定して提案する読み取り専用の CLI を、監督スキル `agentdev-supervision` の script として提供すること。公開 command と `scripts/` 直下の公開入口は追加しないこと | CLI の実体が `src/common/skills/agentdev-supervision/scripts/src/adf-next.ts` に存在し、`--root <dir>` で起動できること。`src/common/commands/agentdev/` と `scripts/` 直下に新規の入口が存在しないこと | TS-001, TS-010 |
      | REQ-135-002 | CLI の標準出力は 1 つの JSON 文書だけであること。`--json` は受理して常に有効として扱うこと | `--json` の有無にかかわらず標準出力が単一の JSON として解析できること | TS-001 |
      | REQ-135-003 | CLI は git・gh への書き込み、ファイルの作成・変更・削除を行わないこと。観測は読み取り専用のコマンドとファイルの読取に限ること | 実行の前後で作業ツリー、`.agentdev/` 配下、作業フォルダのファイル集合に差分がないこと。gh に書き込み系の操作が送られないこと | TS-002 |
      | REQ-135-004 | CLI は前回実行の結果と工程の進行位置を保存せず、実行のたびに永続状態から次の工程を導出すること | 同一の状態に対する 2 回の連続実行の出力が一致すること。実行によって `.agentdev/` 配下のファイルが増えないこと | TS-009 |
      | REQ-135-005 | CLI の読み取り元は、作業フォルダと git の状態、Issue と Pull Request、要件ドラフト、RU、親 Issue 本文の実行構成表に限ること | 受入評価、case-auto の実行中状態、会話履歴を入力として参照せず、これらを与えなくても判定が成立すること | TS-003, TS-004 |
      | REQ-135-006 | gh は issue と pr の list と view に限ること。許可しない操作は実行前に拒否すること。gh の許可リストを監督スキルが所有しないこと | edit、close、comment 等の操作が要求されても実行されず、当該対象は観測不能として扱われること。監督スキルの script に gh を直接起動する箇所が存在しないこと | TS-002, TS-004 |
      | REQ-135-007 | 提案の候補ごとに、Pull Request のマージ可否状態（`merge_state`）を GitHub が報告する値のまま出力すること | CLEAN、DIRTY、BLOCKED、BEHIND 等の値がそのまま出力されること。既知の値以外も変換されずに透過されること | TS-003 |
      | REQ-135-008 | `conflicts_with` は、変更対象ファイルが重なる他の Issue の番号の一覧であり、重なりを判定できた場合に限り一覧で示すこと（重なりなしは空の一覧）。実変更集合が未確定で重なりを判定できない場合は、一覧ではない値で判定不能を示し、空の一覧と区別すること | 変更が確定し重なりがない場合だけ空の一覧が出ること（要件ドラフトが示す変更予定の領域で判定できる場合も含む）。要件ドラフトも作業フォルダも Pull Request もない Issue では空の一覧ではなく判定不能の値が出ること | TS-003 |
      | REQ-135-009 | `parallel_safe` は、ファイルの重なりなし・依存充足・main への書き込み不要の 3 条件が全て成り立つときに限り true とすること。いずれかの条件が判定できない場合は true にしないこと | 3 条件が全て成立する場合だけ true となること。重なり判定不能、依存未充足、main への書き込みを要する操作のそれぞれで false となること | TS-003 |
      | REQ-135-010 | `requires_main_lock` は、main への書き込みを伴う操作（設計 PR の統合、完了時の統合）において true とすること | 設計 PR の統合と完了時の統合の提案で true となり、作業フォルダ内での実行の提案で false となること | TS-003 |
      | REQ-135-011 | CLI は、main への書き込みを伴う提案を 1 回の実行で高々 1 件とすること | 複数の main 書き込み候補がある状態で、`requires_main_lock` が true の提案が 1 件以下であること | TS-003 |
      | REQ-135-012 | CLI は判定結果を報告するだけとし、排他制御、実行中の台帳、他の実行の起動拒否のいずれの機構も持たないこと | CLI の実行によってロックや台帳のファイルが生成されないこと。監督スキルの script に状態を書き込む処理が存在しないこと | TS-002 |
      | REQ-135-013 | 作業フォルダが残る Issue について、実行中か停止したままかを判別できないときは、新規に投入する候補から外し、`task_state` を `unknown` として出力すること | 作業フォルダが残る Issue が新規投入の提案に含まれず、`task_state: "unknown"` で出力されること（Pull Request がある Issue の統合可否は REQ-135-007 と REQ-135-010 に従って別に判定する） | TS-004 |
      | REQ-135-014 | 観測に失敗した対象には提案を立てず、取得に失敗した項目を提案の根拠に使わないこと。観測不能を「変更なし」や「完了」として扱わないこと | gh や git の取得失敗を模擬したとき、当該対象の提案が 0 件で、観測不能として報告されること | TS-004 |
      | REQ-135-015 | 子 Issue が CLOSED なら、完了して受入済みと読み替えること。依存関係の判定でも CLOSED の子は充足と扱うこと | 子が全て CLOSED のとき依存が充足と判定されること。子に OPEN があるときは充足と判定されないこと | TS-004 |
      | REQ-135-016 | 親 Epic の完了工程の提案は、全ての子 Issue が CLOSED であるときに限り行い、1 回の実行で高々 1 件とすること | 子が 1 件でも OPEN なら親の提案が 0 件であること。全て CLOSED なら親の case-close の提案を `deferred` を含めて高々 1 件出すこと（他の main への書き込みの提案が優先された場合は `deferred` に入る。REQ-135-011 の上限に従う） | TS-004 |
      | REQ-135-017 | `--ru ID` 指定時は、RU に紐づく要件ドラフトがある間は前段の工程を案内すること（ドラフトに未解決の質問が残れば要件定義へ、残らなければ Case 確立へ）。ドラフトがなければ Issue を検索して次の工程を判定すること | 未解決の質問を含むドラフト、含まないドラフト、ドラフトなしの 3 状態で、案内がそれぞれ要件定義・Case 確立・Issue 検索の結果に対応すること | TS-001 |
      | REQ-135-018 | `--case N` 指定時は、その Issue とその子に観測と提案を限定すること | N とその子以外の Issue が出力に含まれないこと | TS-001 |
      | REQ-135-019 | CLI の判定は Issue・Pull Request・作業フォルダの状態だけで構成し、受入評価や case-auto 固有の先行作業の取り込みを入力にしないこと | 受入評価を入力に与えなくても判定が成立すること。case-auto の投入計画（時刻・スロット制御を含む）が出力に影響しないこと | TS-003, TS-004 |
      | REQ-135-020 | 監督スキルの SKILL.md は、監督の基本ループ・停止条件・不変制約・裁量と学習の領域を含む薄いハンドブックとすること。不変制約に、提案を使う側が毎回の投入の前に CLI を再実行し、前回の提案を再利用しないことを含めること | 4 要素の見出しを含むこと。再実行の不変制約が記載されていること。既存の配布物の host 非依存規律とスキル構造の検査に合格すること | TS-005 |

      ## 適用範囲

      - 対象: 変更駆動経路（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）を監督するエージェントが次に起動する工程を決めるために使う、読み取り専用の CLI の公開入口・引数の意味・出力 JSON の項目の意味・安全境界、と監督ハンドブックの必須内容。複数 Issue / Pull Request の並走、二重起動の防止、ファイルの競合、main を抑える操作の排他、Epic の親子関係（親 Epic は全ての子 Issue の完了後に完了工程を 1 回だけ提示する）、取得不能時の fail-closed の判定資料。
      - 対象外: 既存の 5 工程・case-auto のコードと試験の変更。公開 command（`adf` 入力）と `scripts/` 直下の公開入口の新設。排他制御・実行中台帳・起動拒否の機構。CLI による工程の起動・実行そのもの（利用者と監督の運用責務）。工程駆動経路の監督、および検証の権威の序列と監督再検証の要求条件の列挙（REQ-110 の対象外と同じく、監督側の運用知識として ADF の操作契約に入れない）。後続の簡素化（req-draft の廃止と case-define への統合、case-auto の削除と Wave バリアの削除、backlog-auto）。監督側の運用やスキルの変更（配布物の外）。配布物ゼロ汚染と host 非依存の規律そのもの（AGENTS.md と REQ-002 が既に定める。本 REQ は従う）。

      ## 検証

      表の検証 ID は、各行を保存した Case の要件ドラフトに定義する検証義務を指す。検証結果とその根拠は、各行の保存元の Case の記録から読み戻せるようにする。
  - id: ACT-DESIGN-001
    artifact: design
    operation: create
    target_design:
      operation: create
      domain: skills
      slug: agentdev-supervision
    target: docs/designs/skills/agentdev-supervision.md
    source_items: ["AG-003", "AG-004", "AG-005", "AG-006", "AG-007"]
    content: |
      ---
      title: agentdev-supervision Design
      status: draft
      created: 2027-01-01
      updated: 2027-01-01
      ---

      <!-- ADF-COVERS(design): REQ-135-001, REQ-135-002, REQ-135-003, REQ-135-004, REQ-135-005, REQ-135-006, REQ-135-007, REQ-135-008, REQ-135-009, REQ-135-010, REQ-135-011, REQ-135-012, REQ-135-013, REQ-135-014, REQ-135-015, REQ-135-016, REQ-135-017, REQ-135-018, REQ-135-019, REQ-135-020 -->

      # agentdev-supervision Design

      ## 目的

      変更駆動経路（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）を監督するエージェントに、次に起動すべき工程を永続状態から判定する読み取り専用 CLI `adf-next.ts` と、監督の基本ループ・停止条件・不変制約・裁量と学習の領域を記した薄いハンドブック（SKILL.md）を提供する。Workflow STEP も command も持たない Capability Skill である。

      ## 適用対象

      - USE FOR: 監督エージェントが毎回の投入の前に「次にどの工程を起動すべきか」を実状態から判定する。複数 Issue / Pull Request の並走可否、ファイルの競合、main を抑える操作の有無、親 Epic の完了タイミング、作業フォルダ残存・観測不能の検出。
      - DO NOT USE FOR: 工程の起動・実行そのもの。排他制御、実行中台帳、起動拒否。工程駆動経路の監督。検証の権威の序列や監督再検証の要求条件の列挙。単一 Case の定型状態サマリ（case-open の `collect_status_summary.ts` が担う）。実行を伴う投入計画（case-auto の `planNextDispatch` が担う）。

      ## 提供する判断、操作

      - 監督ハンドブック（SKILL.md、30〜40 行）: 基本ループ（観測 → 判定 → 1 件投入 → 自ら起動した実行が返るのを待つ → 再観測）、停止条件（未解決の質問、観測不能、提案なし、レート制限・課金エラー）、不変制約（毎回再実行・前回提案の再利用禁止、自ら起動した実行が返る前に次の投入を行わない、1 回に高々 1 件の main 書込み、観測不能な対象に提案しない、git・gh への書き込みを CLI は行わない）、裁量と学習の領域（監督が学習で良くできる判断と、不変制約として固定する判断の区別。`conflicts_with` が null の候補に投入するかは裁量）。
      - 所有 script: `scripts/src/adf-next.ts`（公開 CLI 契約。下記「現在の動作」）。
      - 試験: `scripts/tests/adf-next.test.ts`（モックとフィクスチャで全分岐）。
      - パッケージ: `scripts/package.json`・`scripts/tsconfig.json`・`scripts/bun.lock`（case-auto の scripts と同一構成。devDependencies は typescript と @types/bun のみ。test script は `bun test`）。

      ## 参照する references

      なし。SKILL.md 単体で完結する（REQ-125）。host 固有の名前は書かない。

      ## 現在の動作

      ### CLI 契約

      - 起動: `bun src/common/skills/agentdev-supervision/scripts/src/adf-next.ts --root <dir> [--case N] [--ru ID] --json`。`--root` は必須（workspace root。`.agentdev/` が存在するディレクトリ）。`--json` は受理して常に有効。`--case` と `--ru` は排他とし、両方指定時は引数契約違反。
      - 標準出力は 1 つの JSON 文書。診断は標準エラー出力。
      - 終了コード: 0 = JSON を出力した（提案 0 件を含む）。1 = 引数契約違反。2 = `--root` が workspace root として解決できない、または観測全体が成立しない。部分観測失敗は終了コード 0 のまま該当対象を観測不能として JSON に含める（fail-closed は提案の有無で表す）。
      - 副作用: ゼロ。git は `worktree list --porcelain` と `observeGitState`（merge-base・rev-parse・diff --name-status・ls-files --others。fetch・pull・checkout なし）。gh は case-open の `collect_status_summary.ts` を subprocess で起動し、その許可リスト（issue / pr × list / view）と読取専用 collectors を再利用する（`--sections issues --issues-args "<gh args>" --root <dir>`。`pr view N --json mergeStateStatus` 等も許可内）。監督スキルは gh を直接起動せず、gh 許可リストを定義しない。ファイルは `.agentdev/drafts/req-draft-*.md`・`.agentdev/backlog/req-units/RU-*.md`・作業フォルダを読むだけ。
      - subprocess の契約: `--issues-args` は空白分割のため gh 引数は空白を含まない 1 コマンドに限る（`--search` には `RU-<番号>` など空白を含まない 1 トークンだけを渡す）。`--limit`（既定 10。足りないと `status: partial`）と `--max-bytes`（既定 15360 バイト。報告全体の上限で `--jq` による選択より前に判定され、超えると `ok: false`）は毎回明示し、既定値に頼らない。本文つきの Issue の全件取得はしない（本リポジトリで 4,600 件超・数十 MB になる）。一覧は本文なし（`number,title,state`）・OPEN 限定で取得し、本文は Root Case と実行構成表の子と `--ru` の候補だけを `issue view <n> --json number,title,state,body` で個別に取得する。結果の `status` が `ok` 以外（`empty`・`partial`・`unavailable`）または `ok:false` の取得は観測不能として扱い、空を対象なしの証拠に使わない。Pull Request のファイル一覧は Pull Request 単位の `pr view N --json files,mergeStateStatus,headRefName` で取得する。子 Issue の集合は親本文の実行構成表を正とし、観測で欠けた子は `unobservable` に置く。

      ### JSON の型

      - `proposals`: 提案の配列。各要素は `{ stage, issue, parent, merge_state, conflicts_with, parallel_safe, requires_main_lock, task_state, basis }`。
        - `stage`: `req-define` / `case-open` / `case-ready` / `case-run` / `case-close` のいずれか（case-auto SKILL.md の stage 名に合わせる）。
        - `merge_state`: 文字列。`gh pr view --json mergeStateStatus` の値をそのまま透過（CLEAN / DIRTY / BLOCKED / BEHIND / UNKNOWN 等。Pull Request がない候補では null）。
        - `conflicts_with`: `number[] | null`。重なりを判定できた場合だけ配列（重なりなしは `[]`）。未着手（作業フォルダも Pull Request もない）で実変更集合が未確定の場合は `null`（判定不能）。`[]` と `null` を区別する。
        - `parallel_safe`: 真理値。`conflicts_with` が `[]`（重なりなし確定）かつ依存充足かつ `requires_main_lock` が false のときだけ true。
        - `requires_main_lock`: 真理値。設計 PR の統合（case-ready）と完了時の統合（case-close）で true。
        - `task_state`: `unknown`（作業フォルダ残存。実行が戻ったか停止したままかを判別できない）/ `pr`（作業フォルダなし・Pull Request あり）/ `unstarted`（作業フォルダなし・Pull Request なし）の 3 値。
        - `basis`: 判定根拠の短い文字列（観測した Issue・Pull Request・作業フォルダの状態）。
      - `waiting`: 統合できない Pull Request を持つ対象の配列（`{ issue, stage, merge_state, reason }`）。提案ではない。監督は「待ち」か「対応要」かを merge_state で判別する。
      - `deferred`: main 書き込みを要するが 1 件制約で提案から外れた Issue 番号の配列（提案ではない）。
      - `unobservable`: 観測に失敗した対象（`{ target, reason }`）。
      - `summary`: `{ proposals, main_lock_proposals, waiting, deferred, unobservable }` の件数。

      ### 段階判定の規則

      判定順序は再利用する `classifyResumePoint` と同じく「観測不能 → 収束済み → 成果実在 → 実変更残存 → 未試行」の順で適用する。

      1. `--ru ID`: `.agentdev/backlog/req-units/<ID>.md` を読む。frontmatter の `source_rus` に当該 RU を含む `req-draft-*.md` がある場合、それら全ての `auto_gate.auto_ready` が true なら `case-open` を、1 つでも false なら `req-define`（前段への回答）を提案する。draft がない場合は、本文にその RU の ID（`RU-<番号>`）が含まれる Issue を該当とする（Root Case の本文に起源の RU の ID が書かれる慣行による。SKILL や雛形はこれを義務づけない）。候補は `issue list --search <ID> --state all --json number,title,state` で本文なしに絞り、候補の本文を `issue view` で個別に取得して `RU-<番号>` の包含で確定する（検索語のトークン化に依存しない）。RU のタイトルの語の一致は使わない。該当の整理は、他の該当 Issue の実行構成表に子として載っている Issue をその子とみなし、残りを Root Case とする。Root Case が複数なら番号昇順に全てを対象とし、それぞれについて 2. 以下を適用する（main への書き込みを伴う提案は全体で高々 1 件）。該当が 0 件なら提案を立てず `unobservable` に `{ target: "<ID>", reason: "issue-not-found" }` を置く（未着手の RU か、本文に ID の書かれていない Case かを CLI は判別できないため。投入は監督の裁量）。
      2. `--case N` または全体: Issue を観測する。観測は、本文なしの OPEN の Issue 一覧と、Root Case の本文、実行構成表に載る子の状態に限る（本文つきの全件取得はしない）。子 Issue はタイトル先頭 `[Case #N]`、親子関係と前提は親本文の実行構成表 `| Wave | Issue | 前提 | 状態 |` から組み立てる（解析は `agentdev-epic-tracker/scripts/lib/tracking-table.ts` を再利用）。全体では OPEN の Issue を `[Case #N]` の N ごとにまとめ、N の本文を `issue view N` で取得する。`--case N` では N とその子に限定する。
      3. 各 Issue の分類（上から順に最初に当たったものを適用）:
         - 観測不能（取得失敗・`status` が `ok` 以外）→ `unobservable` に置き、提案にも `waiting` にも `deferred` にも入れない。
         - CLOSED → 完了。提案なし。
         - OPEN かつ Pull Request あり（作業フォルダの有無は問わない）→ `merge_state` を読む。CLEAN なら当該統合を提案し `requires_main_lock: true` とする（設計 PR〔ブランチ `definition/issue-N`・`definition-amend/issue-N`〕は `stage: case-ready`、実装 PR は `stage: case-close`）。DIRTY / BEHIND / BLOCKED / UNKNOWN は統合できない状態として `waiting` に `{ issue, stage, merge_state, reason }` を置き、統合の提案は立てない。作業フォルダが残る場合は `task_state: "unknown"` のまま（実行が戻ったかは判別できない。不変制約「自ら起動した実行が返る前に次の投入を行わない」で監督が抑える）。
         - OPEN かつ Pull Request なし・作業フォルダ `.worktrees/{N}-{type}` 残存 → `task_state: "unknown"`。新規に投入する候補から外す（実行中か停止したまま回収されていないかを判別できないため）。
         - OPEN かつ Pull Request なし・作業フォルダなし → 未着手（`task_state: "unstarted"`）。実行構成表の前提が全て CLOSED なら `case-run` の投入候補（`conflicts_with: null`）。前提が未充足なら提案なし。
      4. 親 Epic: 全ての子 Issue が CLOSED なら `case-close` を提案（`requires_main_lock: true`）。子に OPEN があれば提案しない。
      5. `requires_main_lock: true` の提案は優先順位（子を親より先、同列は番号昇順）で 1 件だけ出し、残りは `deferred` に列記する。親 Epic の case-close が `deferred` に入ることがある（REQ-135-011 の上限を REQ-135-016 も守る）。
      6. 観測に失敗した対象は `unobservable` に置き、提案にも `deferred` にも入れない。

      ### conflicts_with と parallel_safe の算出

      - 変更集合は、作業フォルダがある Issue は `observeGitState(<worktree>, "main")` の `changedPaths`、Pull Request がある Issue は `gh pr view N --json files` から得る。
      - 実装前に変わる予定の領域は、その Case の要件ドラフトの `artifact_actions[].target`（パス形のもの）と `realization_actions[].ownership_hints`（パス形のもの）から組み立てた宣言パスで表す。draft がある間は case-open の `inspectCrossDependencies`（`lib/cross_dependency_engine.ts`）に宣言パスを渡し（条件はパス比較のみ。共有領域の定義は読取元に含まれないため扱わない）、交差する相手を `conflicts_with` に入れる。作業フォルダ・Pull Request を持つ未完了 Case とはその実変更集合とパス比較する。交差がなければ `[]`（設計時点で重なりなしは確定。実装後は作業フォルダの変更集合で再判定する）。
      - 実変更集合が確定した Issue どうしは `detectSiblingIntersections` に変更集合を渡し、`intersections` から `conflicts_with` を作る（重なりなしは `[]`）。
      - 判定不能の伝播: `unobtainable` に 1 件でも残る間（比較相手の変更集合が取得できない）、比較できた Issue の `conflicts_with` も `null` とする（`detectSiblingIntersections` は取得不能な相手とのペアを `intersections` に入れないため、残ったまま `[]` にすると誤って「重なりなし確定」になる）。draft も作業フォルダも Pull Request もない Issue は `conflicts_with: null`。
      - `parallel_safe` は `conflicts_with === []` かつ `isDependencySatisfied(...).satisfied` かつ `!requires_main_lock` のときだけ true。`conflicts_with` が `null` の候補は false とし、投入の判断は監督の裁量に委ねる（SKILL.md の裁量と学習の領域）。

      ### 子 Issue の実行レコードの合成

      - 依存判定には case-auto の `wave-gate.ts`（`isDependencySatisfied`）を使う。Issue CLOSED の子は、完了かつ受入済みとして `ChildExecutionRecord` を合成する（`canCompleteChild` が受入欠如で拒否しないよう、受入済みを表す acceptance を必ず設定する。語彙は `wave-gate.ts` の型定義に合わせる）。OPEN の子は未完了として合成する。
      - `canCloseEpic` は使わない（受入評価を入力に必要とするため）。親の起動は Issue 状態で判定する。`planNextDispatch` は使わない（case-auto 固有の先行作業の取り込みと時刻・スロット制御を含むため）。

      ### 再利用する部品と依存の向き

      相対パスは `scripts/src/adf-next.ts` 基準。再利用する側の本体に差分を入れない。

      | 由来 | モジュール | 使うもの | 備考 |
      |---|---|---|---|
      | case-auto | `../../../agentdev-workflow-case-auto/scripts/src/real-state.ts` | `classifyResumePoint` と観測・判定の型 | 純関数。`wave-gate.ts` を推移 import |
      | case-auto | `../../../agentdev-workflow-case-auto/scripts/src/wave-gate.ts` | `isDependencySatisfied`、`canCompleteChild` と `ChildExecutionRecord` 等の型 | 純関数。import 文なし。`canCloseEpic` は使わない |
      | case-auto | `../../../agentdev-workflow-case-auto/scripts/src/slot_queue.ts` | `planSlotAdmissions` と型 | 純関数。`wave-gate.ts` を推移 import |
      | case-auto | `../../../agentdev-workflow-case-auto/scripts/src/sibling-changes.ts` | `detectSiblingIntersections` と型 | 純関数。`preparation.ts` → `slot_queue.ts` → `wave-gate.ts` を推移 import（`planNextDispatch` は未使用でもモジュールは読み込まれる） |
      | case-auto | `../../../agentdev-workflow-case-auto/scripts/src/git-state.ts` | `observeGitState(cwd, comparisonRef)` | 唯一の I/O。読み取り専用。`cwd` は各作業フォルダのパス |
      | case-open | `../../../agentdev-workflow-case-open/scripts/src/collect_status_summary.ts` | gh 許可リストと読取専用 collectors | **subprocess で起動**（許可リストは非 export のため import では再利用できない） |
      | case-open | `../../../agentdev-workflow-case-open/scripts/lib/status_summary_types.ts` | `StatusSummaryReport` 等の結果型 | subprocess 出力の解析に使う |
      | case-open | `../../../agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts` と `cross_dependency_types.ts` | `inspectCrossDependencies(input, readFile)` | draft がある間の共有領域の交差。`src/inspect_cross_dependencies.ts` は import 時に `main()` が走るため直接 import しない |
      | epic-tracker | `../../../agentdev-epic-tracker/scripts/lib/tracking-table.ts` | `EXECUTION_TABLE_HEADER`、`findChildRow`、`parseStatusCell` 等 | 実行構成表の正規 parser。前例: case-close の `close_mechanical_steps.ts` |

      - 依存の向き: `agentdev-supervision`（Capability）→ `agentdev-workflow-case-auto` / `agentdev-workflow-case-open`（Workflow）と `agentdev-epic-tracker`（Capability）の script。REQ-002-017 の列挙（protocol 名・Step 名・Section 名・見出し名・references 内部パス）には TypeScript の import は含まれず、Workflow → Workflow（case-ready / case-close → case-open）、Workflow → Capability（case-close → epic-tracker）のコード再利用の前例がある。**Capability → Workflow のコード依存は本スキルが初例**であり、後続の簡素化（Step 2: req-draft の廃止と case-define への統合、Step 3: case-auto の削除と Wave バリアの削除）のときに、必要な部品を `agentdev-supervision` 側へ移管して向きを解消する前提の最小実装である（利用者 2027-01-01 承認）。移管対象の棚卸しは上の表。
      - 投影: `.agents/skills/agentdev-*` は `src/common/skills/agentdev-*` への個別 junction で、相対 import は realpath 基準で解決される。worktree では junction が伝播しないため、SKILL.md の呼出しパスは固定せず skill 解決規則で示す。

      ### 配布境界

      - `scripts/src/adf-next.ts` と SKILL.md は配布境界の走査対象（`scripts/tests/**` は対象外）。`XX-123` 形の ID（REQ・DEC 等）、`ADF-COVERS(`、`docs/requirements`・`docs/decisions` のパスを書かない。依存の向き・移管前提などの開発用情報は本 Design にだけ置く。
      - SKILL.md: frontmatter は `name` と `description` のみ。description は 600 字以内、内部 ID と マーカー語（soft guard / 直接起動）を含まない。30〜40 行。

      ### 登録手順

      1. `src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` の `skills:` へ `- agentdev-supervision` を追加し、copy 投影 `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` へ同一内容を書く（manifest は `repo-agentdev-integrity` 配下で copy 投影対象。両者の byte 一致が検査される）。
      2. `docs/designs/INDEX.md` の skill Design 一覧へ新規行（status: draft）を追加。
      3. `traceability/agentdev-supervision.yaml` を新設。`component: agentdev-supervision`、`design:` は `docs/designs/skills/agentdev-supervision.md`（全行）、`implementation:` は `src/common/skills/agentdev-supervision/scripts/src/adf-next.ts`（REQ-135-001 〜 019）と `src/common/skills/agentdev-supervision/SKILL.md`（REQ-135-020）、`verification:` は `src/common/skills/agentdev-supervision/scripts/tests/adf-next.test.ts`（全行）。宣言は sidecar に集約し、Design 冒頭の ADF-COVERS(design) と sidecar の集合を一致させる。`derivations.yaml` の導出対象は変えない。
      4. `scripts/install.ps1 -Mode apply` を再実行し `.agents/skills/agentdev-supervision` junction を作成（ディレクトリ列挙で自動。コード変更なし）。
      5. 検証エンジンの型検査テストの対象リストは固定列挙のため、新 package の型検査は `scripts/` を cwd に `tsc --noEmit` を試験に含める。

      ## 対象外

      - 工程の起動・実行、排他制御・実行中台帳・起動拒否の機構（DEC-049 決定(5)）。
      - 公開 command の新設（REQ-005-028）と `scripts/` 直下の公開入口（DEC-021）。
      - 工程駆動経路の監督、検証の権威の序列と監督再検証の要求条件の列挙（REQ-110 対象外と同じ）。
      - 後続の簡素化（Step 2 〜 4）そのもの。Step 3 の case-auto 削除と Wave バリア削除は実行アーキテクチャの変更となるため、その Case で Decision を検討する。
      - 再利用するモジュールの本体の変更。`scripts/src/` に置かれた純関数の配置是正（Step 3 の移管で解消）。

      ## 検証観点

      変更誘発境界リスク（5 観点）と検証義務の投射。

      | 観点 | 境界をまたぐ変化 | case-specific risk | 検証義務 |
      |---|---|---|---|
      | dependency boundary | 新スキルが case-auto 5・case-open 3・epic-tracker 1 の script を相対 import（推移: sibling-changes → preparation → slot_queue → wave-gate） | 再利用モジュールの変更・削除で型検査と実行が壊れる。Capability → Workflow 依存は初例 | 再利用モジュール無差分（TS-006）、新 package の型検査（TS-011）、依存棚卸しを本 Design に記録 |
      | client/server boundary | gh CLI と GitHub API（mergeStateStatus・Issue / Pull Request 状態）。subprocess の `--limit` 既定 10・`--max-bytes` 既定 15360 バイト | 認証失敗・空応答・未知の mergeStateStatus 値を「変更なし」と誤扱いする。既定値による切り詰め（`partial`・`ok:false`）を全件として扱う | 取得失敗時の提案 0 件（TS-004）、merge_state の透過（TS-003）、`--limit` / `--max-bytes` の明示（TS-002 の呼出記録） |
      | execution boundary | `bun <path>` 起動、`--root` 解決、junction 投影パスからの相対 import | 投影先から起動したとき相対 import が解決しない。worktree で junction 非伝播 | junction 経由と src パスの同一出力（TS-010）、SKILL.md にパスを固定しない |
      | build/runtime boundary | 新 package.json・tsconfig.json・bun.lock、`bun test` の cwd | 型検査テストの対象が固定リストで新 package が自動検査されない | 新 package の `tsc --noEmit`（TS-011）、`bun test` を `scripts/` で明示（TS-008） |
      | environment propagation boundary | manifest の 2 copy、junction 作成、source / link 両 profile | manifest の片側だけ更新すると検査が fail。worktree で junction が無い | 両 profile の配布境界（TS-007）、全量整合性 OK 26 / NG 0（TS-008） |

      - 配布境界（source / link 両 profile）違反 0 件（TS-007）。
      - 全量整合性 OK 26 / NG 0（静的分母: 25 IR ルール + builtin）、traceability check pass 12 / fail 0（12 種検査の固定分母）（TS-008）。
      - `bun test` は `scripts/` を cwd に実行し、全試験合格（TS-008）。検証エンジン本体の試験数は増減理由型で記録する。

      ## v4 責務分類

      - **意味判断担当**: 0 件（CLI は決定論的処理のみ。提案の採否と投入は監督の裁量で、SKILL.md が裁量と学習の領域を示す）。
      - **決定的処理委譲先**: `scripts/src/adf-next.ts`（段階判定・conflicts_with・parallel_safe・requires_main_lock の算出）。再利用する case-auto・case-open・epic-tracker の script。
      - **知識提供**: 監督の基本ループ・停止条件・不変制約・裁量と学習の領域（SKILL.md）。

conflict_resolutions:
  - id: CR-001
    conflict: "REQ-110 の対象外「検証の権威の序列および監督再検証の要求条件の列挙（監督側の運用知識として ADF の操作契約に入れない）」と、監督ハンドブックを配布物に置くことの緊張"
    resolution: >-
      REQ-110 の対象外は工程駆動経路（REQ-110:81 の対象）に紐づく。新 REQ は変更駆動経路の監督に限定し、
      検証の権威の序列と監督再検証の要求条件の列挙を新 REQ の対象外として鏡写しする。ハンドブックは基本ループ・停止条件・
      不変制約・裁量と学習の領域だけを書き、これらの列挙を持たない。REQ-110 は変更しない。（アーキテクチャ助言: 確信度 high）
  - id: CR-002
    conflict: "スキル間の相対 import（Capability Skill から Workflow Skill の script を読む依存は初例）が REQ-002-017 の名レベル参照契約に反するか"
    resolution: >-
      REQ-002-017 の列挙は protocol 名・Step 名・Section 名・見出し名・references 内部パスであり、TypeScript の import は含まれない。
      Workflow → Workflow（case-ready / case-close → case-open）、Workflow → Capability（case-close → epic-tracker）の
      コード再利用の前例がある。Step 1 の最小実装として利用者が 2027-01-01 に承認。依存の向きと Step 2 / 3 での移管前提を Design に記録する。
      Decision は新設しない（配置規約・作業手段は禁止ゲートの対象。移行前提付きで向きは解消される）。
  - id: CR-003
    conflict: "DEC-049 決定(5)「クロスホスト排他機構、実行中台帳、起動拒否機構を新設しない」と、requires_main_lock を出力すること"
    resolution: >-
      CLI は判定結果を報告するだけで、排他制御・台帳・起動拒否の機構を持たないことを REQ-135-012 で明文化した。
      直列化は監督と利用者の運用責務（DEC-049 決定(5) の後段）。
  - id: CR-004
    conflict: "DEC-038 決定(3)「cursor 的状態を正規状態として保存しない」と、CLI が次の工程を提示すること"
    resolution: >-
      CLI は毎回 永続状態から導出し何も保存しない（REQ-135-004）。監督が出力をキャッシュして cursor 化することを防ぐため、
      ハンドブックの不変制約に「毎回の投入の前に再実行し、前回の提案を再利用しない」を入れる（REQ-135-020）。
  - id: CR-005
    conflict: "探索エージェント間の分岐: junction 投影（.agents/skills/agentdev-*）配下から ../../../ の相対 import が実行時に解決できない可能性"
    resolution: >-
      アーキテクチャ助言が実測で裁定: realpath 基準と junction 基準の両方で解決先が実在し、junction 経由の実行時 import は成功する。
      「投影側で解決不能」とする理由付け（skill_external_imports.test.ts）は copy 投影（repo-agentdev-integrity）専用。
      TS-010 で junction 経由と src パスの同一出力を検証する。
  - id: CR-006
    conflict: "gh の許可リスト（issue / pr × list / view）の正規所有者は case-open の collect_status_summary.ts の非 export 定数であり、import では再利用できない。監督スキル側で同じ定数を書くと二重所有（REQ-002-039）になる"
    resolution: >-
      gh の読取は collect_status_summary.ts を subprocess で起動してその許可リストと collectors を再利用する。
      監督スキルの script に gh 許可リストの定義は置かない（REQ-135-006 の受け入れ条件）。lib の再利用は結果型のみ。
  - id: CR-007
    conflict: "アーキテクチャ助言の「manifest への追加は src 側だけでよい」という指摘と、利用者の指示「src/ 側と .opencode/ 側の両方」"
    resolution: >-
      利用者の指示が正しい。manifest ファイル自体が copy 投影対象（repo-agentdev-integrity 配下）で src/ 側と .opencode/ 側の
      2 copy が存在し、両者の byte 一致が検査される（現在 2669 bytes で一致）。助言は「agentdev-* スキルの .opencode/ copy」を
      manifest の copy と読み違えたもの。両方へ同一内容を書く。
  - id: CR-008
    conflict: "adversarial-review F-01: 「作業フォルダが残る Issue は提案から外す」という Design の分類は、実装 worktree が case-close でしか削除されないため、Pull Request が CLEAN でも統合提案（RU-0379 の 40 行目が求める完了時の統合）を全て消す"
    resolution: >-
      REQ-135-013 は利用者の文言「新規に投入する候補から外す」のまま（統合提案は新規投入ではない）。Design の分類順序を
      再利用する classifyResumePoint と同じ「観測不能 → CLOSED → Pull Request あり → 作業フォルダ残存・Pull Request なし → 未着手」に修正し、
      Pull Request がある Issue は Pull Request の状態で統合の提案を判定する（task_state は unknown のまま）。
      PR 作成後も case-run が残る競合は、ハンドブックの不変制約「自ら起動した実行が返る前に次の投入を行わない」で抑える。
      利用者の確定方針を変えない導出のため未解決質問にはせず、報告で明示する。
  - id: CR-009
    conflict: "adversarial-review F-05: --ru で draft がなく Issue の特定が 0 件のとき、req-define を自動提案するか（助言案）、提案を立てないか"
    resolution: >-
      提案を立てず unobservable に reason: issue-not-found を置く。特定は Root Case の本文に起源の RU の ID が書かれる慣行
      （SKILL や雛形は義務づけない）に頼るため、0 件は「未着手」と「本文に ID の書かれていない Case」を区別できず、REQ-135-014
      （観測不能を変更なし・完了として扱わない）と case-open の「空を対象なしの証拠にしない」規律に従う。
      誤って進行中の Case に req-define を提案すると二重の draft を生む。
      未着手の RU に req-define を起動するかは監督の裁量（SKILL.md の裁量と学習の領域）。助言案のうち 0 件時の自動提案だけを採用しなかった。
      監督が 2027-01-01 にこの扱いを承認した。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0379
    target_req: REQ-135
    target_design:
      operation: create
      domain: skills
      slug: agentdev-supervision
    operation: create
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      フィクスチャリポジトリ（.agentdev/drafts/ に未解決の質問を含む draft、含まない draft、draft なし、同 RU を含む draft が 2 つの 4 状態と、
      Issue を模した gh の shim）に対して `bun src/common/skills/agentdev-supervision/scripts/src/adf-next.ts --root <dir> --json` と、
      `--json` を省略した起動、`--ru <ID>`、`--case <N>`、`--case` と `--ru` の併用を実行し、標準出力を JSON.parse する。
      gh の shim が返す Issue は、(i) 本文に `RU-<ID>` を含み実行構成表に子を 2 件持つ Root Case、(ii) 本文に同じ `RU-<ID>` を含むその子、
      (iii) RU のタイトルの語だけを含み `RU-<ID>` を含まない Issue、(iv) 別の RU の ID だけを含む Issue、(v) 該当なし、を切り替えて用意する。
    pass_criteria: |
      いずれの起動でも標準出力が単一の JSON として解析できること（--json の省略でも同じ）。
      --ru 指定時に、未解決の質問を含む draft では req-define、含まない draft では case-open、draft が 2 つあって一方だけ未解決なら req-define が提案されること。
      draft なしで (i)(ii) のとき、Root Case を 1 つの対象としてその状態から判定し、子は Root にまとめられて別の Root として数えられないこと。
      (iii)(iv) を該当にしないこと。(v) のときは提案 0 件で unobservable に reason: issue-not-found が入ること。
      --case N 指定時に N とその子以外の Issue が出力に含まれないこと。
      --case と --ru の併用で引数契約違反の終了コードになること。
      反例: --json 省略時に人間可読の文言が標準出力へ出る場合は不合格。--case N 指定時に N 以外の Issue が含まれる場合は不合格。
      draft なし・該当 Issue なしで req-define が自動提案される場合は不合格（未着手と ID の書かれていない Case を区別できないため）。
      RU のタイトルの語だけが一致する (iii) を該当にした場合は不合格。子 (ii) を別の Root として重複して提案する場合は不合格。
  - id: TS-002
    target_item: AG-002
    verification: |
      CLI の実行前後で、作業ツリーの `git status --porcelain`、`.agentdev/` 配下のファイル一覧、`.worktrees/` 配下のファイル一覧を比較する。
      gh は PATH 上の shim（呼出された引数を記録し、edit・close・comment 等には失敗を返す実行ファイル）で置き換え、CLI の終了後に記録を調べる。
      監督スキルの scripts/src/ に gh の直接起動（`spawnSync("gh"`、`execSync("gh`、`Bun.spawn` で gh を渡す箇所）と状態を書き込む処理がないことを grep で確認する。
      `collect_status_summary.ts` の subprocess 起動を mock して、渡された引数をすべて記録する。
    pass_criteria: |
      実行前後でファイル集合と git 状態に差分がないこと。ロックや台帳のファイルが生成されないこと。
      gh の shim に edit・close・comment 等が送られていないこと（送られた要求はすべて subprocess 側で拒否されること）。
      scripts/src/ に gh の直接起動が 0 件、`collect_status_summary.ts` の subprocess 起動だけが 1 箇所であること。
      scripts/src/ に writeFileSync・appendFileSync・`git commit`・`git push`・`gh .* edit` の実行箇所が 0 件であること。
      記録された起動のすべてに `--limit` と `--max-bytes` が明示されていること。`--search` に空白を含む語を渡していないこと。
      本文は `issue view <n>` で個別に取得し、`issue list` に `body` を含む `--json` を渡していないこと。
      反例: 実行後に .agentdev/ 配下や作業フォルダに 1 つでもファイルが増えた場合は不合格。scripts/src/ から gh を直接起動している場合は不合格。
      `--limit` または `--max-bytes` を欠く起動が 1 つでもある場合は不合格。本文つきの Issue 一覧を取得している場合は不合格。
  - id: TS-003
    target_item: AG-003
    verification: |
      次のフィクスチャを用意して CLI を実行する: (a) 変更集合が確定し他の Issue と重なる、(b) 変更集合が確定し重ならない、
      (c) draft も作業フォルダも Pull Request もない未着手、(d) 前提の Issue が OPEN、(e) mergeStateStatus が CLEAN / DIRTY / BEHIND / BLOCKED / 既知以外の値、
      (f) main 書き込みを要する候補が 2 件以上、(g) 設計 PR（ブランチ definition/issue-N）が CLEAN の候補と、作業フォルダなしの未着手で依存充足の候補、
      (h) draft があり宣言パスが他の未完了 Case と交差する / 交差しない、(i) 兄弟の 1 件の変更集合だけが取得できない。
    pass_criteria: |
      (a) で conflicts_with に重なる Issue 番号が入ること。(b) でのみ conflicts_with が空配列になること。
      (c) で conflicts_with が null になり空配列にならないこと。(h) で交差する場合は相手の番号が入り、交差しない場合は空配列になること。
      (i) で取得できた兄弟の conflicts_with も null になること（空配列にしないこと）。
      parallel_safe が (b) かつ依存充足かつ main 書き込み不要の場合だけ true になること。(a)(c)(d)(f)(i) で false になること。
      requires_main_lock が (g) の設計 PR 統合で true、未着手の実行候補で false になること。
      (g) で設計 PR 候補の stage が case-ready、未着手の実行候補の stage が case-run であること。
      (f) で requires_main_lock が true の提案が 1 件以下で、残りが deferred に入ること。
      (e) のうち CLEAN は提案に入り、DIRTY / BEHIND / BLOCKED / 既知以外の値は waiting に入り merge_state がそのまま出ること（変換しない）。
      反例: (c) で conflicts_with が空配列の場合は不合格。(d) で parallel_safe が true の場合は不合格。
      設計 PR の統合候補の stage が case-open や case-close になる場合は不合格。(i) で取得できた兄弟が空配列になる場合は不合格。
      BLOCKED の Pull Request が proposals・waiting・deferred・unobservable のいずれにも現れない場合は不合格。
  - id: TS-004
    target_item: AG-004
    verification: |
      次のフィクスチャを用意して CLI を実行する: (a) 作業フォルダが残り Pull Request がない OPEN の Issue、(b) gh と git の取得失敗をモック、
      (c) 子が全て CLOSED の親 Epic、(d) 子が 1 件 OPEN の親 Epic、(e) 前提の子が CLOSED / OPEN の Issue、(f) 受入評価を入力に与えない起動、
      (g) 作業フォルダが残り Pull Request が CLEAN の Issue、(h) 全ての子が CLOSED の親 Epic B と、子の実装 PR が CLEAN の親 Epic A が併存する状態、
      (i) gh の取得結果の status が partial / empty、--max-bytes 超過で ok:false の状態。
    pass_criteria: |
      (a) の Issue が新規投入の提案（stage: case-run）に含まれず task_state が "unknown" で出力されること。
      (g) の Issue は case-close の統合提案に入り、task_state は "unknown" のままであること（PR がない Issue だけを投入候補から外す）。
      (b) で当該対象の提案が 0 件で unobservable に入り、「変更なし」「完了」として扱われないこと。
      (i) も (b) と同じく観測不能として扱われ、空の結果を対象なしの証拠に使わないこと。
      (c) で親の case-close 提案が 1 件であること。(d) で親の提案が 0 件であること。
      (h) で requires_main_lock が true の提案が子の統合の 1 件だけで、親 B の case-close が deferred に入ること（高々 1 件）。
      (e) で前提の子が CLOSED なら依存充足、OPEN なら未充足と判定されること。
      (f) でも判定が成立すること。case-auto の投入計画（時刻・スロット制御）を変えても出力が変わらないこと。
      反例: (d) で親の case-close 提案が出る場合は不合格。(b) で取得失敗した対象が空配列の conflicts_with で提案される場合は不合格。
      (g) の Issue が「作業フォルダ残存」だけで提案から外れ統合提案が出ない場合は不合格。(a) の Issue に case-run が提案される場合は不合格。
  - id: TS-005
    target_item: AG-005
    verification: |
      `src/common/skills/agentdev-supervision/SKILL.md` の行数を bun（readFileSync で読み LF で分割）で計測する。基本ループ・停止条件・不変制約・裁量と学習の領域の
      4 要素の見出しと再実行の不変制約を grep で確認する。`bun run .opencode/skills/repo-agentdev-integrity/scripts/lint_skills.ts --root <repo-root>` を実行する。
      OpenCode・Hermes・Codex 等のホスト名を grep する。
    pass_criteria: |
      行数が 30 以上 40 以下であること（参考: 最も短い既存 SKILL.md は 66 行。lint に行数の下限・上限規則はない）。
      4 要素の見出しと「毎回の投入の前に再実行し、前回の提案を再利用しない」「自ら起動した実行が返る前に次の投入を行わない」旨の不変制約が存在すること。
      lint_skills.ts の ng が 0 件であること（description は 600 字以内、内部 ID とマーカー語を含まない、frontmatter は name と description のみ）。
      ホスト名が 0 件であること。要件 ID と docs/ 配下のパスが 0 件であること。
      反例: 行数が 29 以下または 41 以上の場合は不合格。host 名が 1 件でもある場合は不合格。references/ ディレクトリを新設して SKILL.md から参照している場合は不合格（単体完結）。
  - id: TS-006
    target_item: AG-006
    verification: |
      基準 commit に対して再利用するモジュールのパス（case-auto の real-state.ts・wave-gate.ts・slot_queue.ts・sibling-changes.ts・git-state.ts・preparation.ts、
      case-open の collect_status_summary.ts・status_summary.ts・status_summary_types.ts・cross_dependency_engine.ts・cross_dependency_types.ts・inspect_cross_dependencies.ts、
      epic-tracker の tracking-table.ts）に対して `git diff --quiet <base> -- <path>` を実行する。
      case-auto と case-open の scripts/ を cwd に `bun test` を実行する。
    pass_criteria: |
      再利用モジュールのすべてのパスで差分がないこと（終了コード 0）。case-auto と case-open の既存試験がすべて合格すること。
      監督スキルの scripts/src/ に classifyResumePoint・isDependencySatisfied・detectSiblingIntersections・observeGitState・
      実行構成表の解析と同一のロジックの写しが存在しないこと（grep で関数定義 0 件、import だけであること）。
      反例: 再利用モジュールに 1 行でも差分がある場合は不合格。
  - id: TS-007
    target_item: AG-002
    verification: |
      `bun run .opencode/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts --root <repo-root> --profile source` と
      `--profile link` を実行する。終了コードと違反件数を確認する。
    pass_criteria: |
      source profile と link profile の両方で終了コード 0、違反 0 件であること。
      反例: `scripts/src/adf-next.ts` に XX-123 形の ID や ADF-COVERS( が 1 つでもある場合、SKILL.md に docs/requirements や docs/decisions の
      パスがある場合は不合格。
  - id: TS-008
    target_item: AG-007
    verification: |
      (1) `bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <repo-root>` を実行し summary を確認する。
      (2) `src/common/skills/agentdev-traceability/scripts` を cwd に `bun src/check.ts --root <repo-root>` を実行する。
      (3) `src/common/skills/agentdev-supervision/scripts` を cwd に `bun test` を実行する。
      (4) `bun test ./src/common/skills/repo-agentdev-integrity/scripts/` を実行する。
      (5) manifest の src/ 側と .opencode/ 側の byte 一致を確認する。
    pass_criteria: |
      (1) で OK 26 / NG 0 であること（静的分母: 25 IR ルール + builtin。manifest 未登録だと IR-068 が NG になる）。
      (2) で pass 12 / fail 0 であること（12 種検査の固定分母。新規 REQ 行の design・implementation・verification 宣言が揃うと missing-* は fail にならない）。
      (3) で adf-next.test.ts がすべて合格すること。
      (4) の検証エンジン本体の試験は 0 fail であること。件数は増減理由型（基準 commit の件数 + 新規に追加した test ファイル分）で記録し、固定値を期待しない。
      (5) で manifest の 2 copy が byte 一致すること。
      反例: manifest の src/ 側だけ更新して .opencode/ 側が古いままの場合は不合格（copy 投影の内容一致の検査が fail になる）。
      docs/designs/INDEX.md に行を追加しないままの場合は不合格。新規 REQ 行の verification 宣言を欠く場合は不合格（missing-verification で fail になる）。
  - id: TS-009
    target_item: AG-002
    verification: |
      同一のフィクスチャに対して CLI を 2 回連続実行し、標準出力を比較する。2 回目の実行前に `.agentdev/` 配下のファイル一覧を記録し、実行後に比較する。
    pass_criteria: |
      2 回の出力が byte 一致すること（nowMs 等の時刻を含まない）。実行によって .agentdev/ 配下のファイルが増えないこと。
      反例: 2 回目の出力が 1 回目と異なる場合、前回の結果を読むキャッシュファイルができる場合は不合格。
  - id: TS-010
    target_item: AG-001
    verification: |
      junction 作成後（scripts/install.ps1 -Mode apply 実行後）に `bun .agents/skills/agentdev-supervision/scripts/src/adf-next.ts --root <dir> --json` を実行し、
      src パスからの実行結果と比較する。worktree 内（junction がない環境）では src パスから実行する。
    pass_criteria: |
      junction 経由の起動で相対 import が解決され、src パスからの実行と同一の JSON が出力されること。
      junction がない環境で src パスから実行できること。
      反例: junction 経由で "Cannot find module" になる場合は不合格。junction 経由と src パスで proposals の内容が 1 件でも異なる場合は不合格。
  - id: TS-011
    target_item: AG-007
    verification: |
      `src/common/skills/agentdev-supervision/scripts` を cwd に `bunx tsc --noEmit` を実行する。`bun.lock` が存在し package.json と整合することを確認する。
    pass_criteria: |
      型エラー 0 件であること（../../../ の相対 import が型検査に含まれること）。bun.lock が存在すること。
      反例: 再利用モジュールの型を any にキャストして通す場合は不合格。

realization_actions:
  - id: RA-001
    concern: "監督スキルの新設（SKILL.md と scripts/ 一式）"
    responsibility: >-
      src/common/skills/agentdev-supervision/ に SKILL.md（30〜40 行の監督ハンドブック）、scripts/src/adf-next.ts（読み取り専用 CLI）、
      scripts/tests/adf-next.test.ts、scripts/package.json・tsconfig.json・bun.lock を新設する。再利用するモジュールの本体は変えない。
    ownership_hints:
      - "src/common/skills/agentdev-supervision/SKILL.md"
      - "src/common/skills/agentdev-supervision/scripts/src/adf-next.ts"
      - "src/common/skills/agentdev-supervision/scripts/tests/adf-next.test.ts"
      - "src/common/skills/agentdev-supervision/scripts/package.json"
      - "src/common/skills/agentdev-supervision/scripts/tsconfig.json"
      - "src/common/skills/agentdev-supervision/scripts/bun.lock"
      - "設計の正: docs/designs/skills/agentdev-supervision.md（ACT-DESIGN-001）"
    intent: >-
      変更駆動経路の次の工程を永続状態から判定して提案する。merge_state・conflicts_with（判定不能は null）・parallel_safe・
      requires_main_lock を出し、作業フォルダ残存と観測不能に fail-closed とする。main を抑える提案と親 Epic の完了提案は高々 1 件。
      gh の読取は case-open の collect_status_summary.ts を subprocess で呼ぶ。case-auto・case-open・epic-tracker の純関数と parser を相対 import で再利用する。
    verification_refs: ["TS-001", "TS-002", "TS-003", "TS-004", "TS-005", "TS-006", "TS-009", "TS-010", "TS-011"]
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006"]
  - id: RA-002
    concern: "新スキルの登録（manifest 2 copy・Design INDEX 行・traceability sidecar・junction）"
    responsibility: >-
      src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml の skills: へagentdev-supervision を追加し、
      .opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml へ同一内容を書く。
      docs/designs/INDEX.md の skill Design 一覧へ行を追加。traceability/agentdev-supervision.yaml を新設。
      scripts/install.ps1 -Mode apply で .agents/skills/agentdev-supervision junction を作成。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml"
      - ".opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml"
      - "docs/designs/INDEX.md"
      - "traceability/agentdev-supervision.yaml（形式は traceability/agentdev-quality-gates.yaml）"
      - "scripts/install.ps1（コード変更なし。再実行だけ）"
    intent: >-
      スキル集合の正（src/common/skills/ のディレクトリ列挙）と manifest の不一致を IR-068 が検出するため、manifest の 2 copy に同一内容を書く。
      新規 REQ 行の design・implementation・verification 宣言を sidecar に集約し traceability check を pass 12 / fail 0 に保つ。
    verification_refs: ["TS-007", "TS-008"]
    source_items: ["AG-007"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0379
    source_item: ru-target-readonly-cli
    disposition: covered
    reason_code: covered_by_req_and_design
    reason: |
      読み取り専用 CLI adf-next.ts（起動形、JSON 専、副作用ゼロ、相対パス再利用）を REQ-135-001 〜 006、012 と ACT-DESIGN-001 の CLI 契約・再利用表で扱った。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0379
    source_item: ru-target-json-items
    disposition: covered
    reason_code: covered_by_req_and_design
    reason: |
      merge_state・conflicts_with・parallel_safe・requires_main_lock の意味と、実変更集合が未確定のときに「重なりなし」と確定しない境界
      （判定不能は null、空配列は重なりなし確定）を REQ-135-007 〜 011 と Design の JSON 型で扱った。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0379
    source_item: ru-target-technical-defaults
    disposition: covered
    reason_code: covered_by_req_and_design
    reason: |
      読み取り元、CLOSED の読み替え、作業フォルダ残存の task_state unknown、--ru と --case の意味、planNextDispatch と canCloseEpic を使わないことを
      REQ-135-005、013、015、017、018、019 と Design の段階判定・合成規則で扱った。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0379
    source_item: ru-target-handbook
    disposition: covered
    reason_code: covered_by_req_and_design
    reason: |
      薄い監督ハンドブック（30〜40 行、4 要素、host 非依存、配布物ゼロ汚染）を REQ-135-020 と Design の「提供する判断、操作」「配布境界」で扱った。
      行数上限と frontmatter 規則は Design に置いた。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0379
    source_item: ru-target-package-and-tests
    disposition: covered
    reason_code: covered_by_design_and_test_strategy
    reason: |
      scripts/ の package.json・tsconfig.json・bun.lock と scripts/tests/adf-next.test.ts（モックとフィクスチャ）を Design の「提供する判断、操作」と
      TS-001 〜 004、TS-008、TS-011 で扱った。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0379
    source_item: ru-target-definition-changes
    disposition: covered
    reason_code: covered_by_artifact_actions
    reason: |
      新規 REQ（REQ-135。現行最大 134 の実ファイル列挙で確認。保存時に採番を再計算する）、Design、sidecar、manifest の 2 copy を
      ACT-REQ-001・ACT-DESIGN-001・RA-002 で扱った。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0379
    source_item: ru-reuse-inspect-cross-dependencies
    disposition: partially_covered
    reason_code: mechanism_adjusted
    reason: |
      RU は inspect_cross_dependencies.ts を再利用対象に挙げたが、同ファイルは import 時に main() が無条件に走るため直接 import できない。
      Design で lib/cross_dependency_engine.ts と cross_dependency_types.ts の直接 import による再利用に切り替えた。再利用の意図は保たれる。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts
      section: "L188"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0379
    source_item: ru-reuse-collect-status-summary-allowlist
    disposition: partially_covered
    reason_code: mechanism_adjusted
    reason: |
      RU は collect_status_summary.ts の collectors と gh 許可リストの再利用を想定したが、許可リストは非 export の定数で import では再利用できない。
      Design で collect_status_summary.ts を subprocess で起動する経路に切り替え、許可リストの二重所有を避けた。lib は結果型だけを再利用する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/src/collect_status_summary.ts
      section: "L39-40, L221"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0379
    source_item: ru-reuse-module-list-extended
    disposition: covered
    reason_code: derived_from_principle
    reason: |
      RU の列挙（case-auto 5、case-open 2）に対し、実行構成表の正規 parser である agentdev-epic-tracker/scripts/lib/tracking-table.ts を再利用対象に追加した
      （case-close の close_mechanical_steps.ts L44 に前例）。「既存の純関数を書き写さず、再利用する」原理からの導出。Design の再利用表に記載。
    evidence:
      path: src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts
      section: "L44"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0379
    source_item: ru-out-of-scope-later-steps
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      後続の簡素化（req-draft の廃止と case-define への統合、case-auto の削除と Wave バリアの削除、backlog-auto）は本 Case の対象外。
      Design の依存の向きの節に移管前提だけを記録した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0379.md
      section: 対象外
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: false
  wave_hints: []

draft_meta:
  split_forecast:
    target: "new"
    metrics:
      requirement_lines: 20
      concern_classifications: 1
      artifact_types: 3
    signals:
      concern_mixing: "なし（単一関心: 変更駆動経路の監督。成果物種別は REQ・Design・skill で一つの目的に揃う）"
    assessment: "SPLIT 候補なし。CLI とハンドブックは同じ監督ループの道具と手順であり、分離すると相互参照だけが増える"
    proposal: "SPLIT 不要。1 Case（Standard）で実装・検証・統合する（利用者 2027-01-01 承認）"
  spec_candidates:
    - id: SC-001
      content: "CLI の引数（--root 必須、--case と --ru の排他、--json 常時有効）と終了コード 0 / 1 / 2"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "route / 内部パラメータ"
      source: "REQ-135-001, REQ-135-002, REQ-135-017, REQ-135-018"
    - id: SC-002
      content: "JSON の型（proposals・deferred・unobservable・summary、conflicts_with: number[] | null、task_state の値、basis）"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "schema field / enum 値一覧"
      source: "REQ-135-007, REQ-135-008, REQ-135-013"
    - id: SC-003
      content: "段階判定の規則、conflicts_with と parallel_safe の算出、main 書込み提案の優先順位と deferred"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "内部アルゴリズム / 詳細判定表"
      source: "REQ-135-008, REQ-135-009, REQ-135-011, REQ-135-016"
    - id: SC-004
      content: "CLOSED の子 Issue から ChildExecutionRecord を合成する規則（受入済みの acceptance を必ず設定）"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "内部アルゴリズム / fixture detail"
      source: "REQ-135-015"
    - id: SC-005
      content: "gh の読取を collect_status_summary.ts の subprocess 起動に統一し、gh 許可リストを所有しない"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "内部アルゴリズム"
      source: "REQ-135-006"
    - id: SC-006
      content: "再利用 8 モジュールの棚卸し、推移的依存、Capability → Workflow の依存が初例であることと移管前提"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "作業履歴 / 配置 / file pattern"
      source: "AG-006"
    - id: SC-007
      content: "SKILL.md の 30〜40 行、frontmatter は name と description のみ、description 600 字以内・内部 ID とマーカー語禁止、4 要素の内容"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "行数上限 / template 種別"
      source: "REQ-135-020"
    - id: SC-008
      content: "配布境界の走査対象（scripts/src は対象、scripts/tests は対象外、禁止パターン）"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "checker 個別ルール"
      source: "AG-005"
    - id: SC-009
      content: "登録手順（manifest の 2 copy、docs/designs/INDEX.md の行、traceability sidecar、junction、型検査の対象）"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "lifecycle / file pattern"
      source: "AG-007"
    - id: SC-010
      content: "5 観点境界の case-specific risk と検証義務の投射、分母（OK 26、pass 12）の根拠"
      intended_spec: "docs/designs/skills/agentdev-supervision.md"
      classification: "regression test 条件"
      source: "AG-007"
  decision_judgment:
    result: "新設しない"
    candidates_considered:
      - "スキル間の相対 import（Capability → Workflow が初例）: 作業手段Decision拒否ゲート（どの実装手段で再利用するかの選択）の対象。利用者承認（2027-01-01）と移管前提付き。Design に棚卸しと依存の向きを記録"
      - "新規 Capability Skill の配置: DEC-049 決定(1)・DEC-076・DEC-081 が既に所有（禁止ゲート: 命名・ディレクトリ規約）"
      - "読み取り専用の助言系 CLI と排他機構を持たないこと: DEC-039 決定(6)・DEC-049 決定(5) が既に所有"
      - "conflicts_with の表現（null と空配列の区別）: 入出力形式（禁止ゲート item 6）→ REQ に意味、Design に型"
    applied_criteria: "Decision 閾値判定ブリッジ（アーキテクチャ変更・複数システム影響・長期間有効・取り返しがつかない変更のいずれにも該当しない）と Decision 禁止ゲート item 1 〜 7"
    basis_facts:
      - "REQ-002-017 の列挙に TypeScript import は含まれない（REQ-002.md:36）"
      - "Workflow → Workflow・Workflow → Capability のコード再利用の前例がある（accept_definition_checks.ts:29、close_mechanical_steps.ts:44/58）"
      - "アーキテクチャ助言: Decision 不要（確信度 high）。Step 3 の case-auto 削除は Decision になる公算大だが本 Case の対象外"
  boundary_risk_analysis:
    dependency_boundary:
      crosses: true
      risk: "再利用モジュールの変更・削除で型検査と実行が壊れる。Capability → Workflow の依存は初例"
      verification_obligations: ["TS-006", "TS-011"]
    client_server_boundary:
      crosses: true
      risk: "gh の認証失敗・空応答・未知の mergeStateStatus 値を「変更なし」と誤扱いする"
      verification_obligations: ["TS-003", "TS-004"]
    execution_boundary:
      crosses: true
      risk: "投影先（junction）から起動したとき相対 import が解決しない。worktree で junction 非伝播"
      verification_obligations: ["TS-010"]
    build_runtime_boundary:
      crosses: true
      risk: "型検査テストの対象が固定リストで新 package が自動検査されない"
      verification_obligations: ["TS-008", "TS-011"]
    environment_propagation_boundary:
      crosses: true
      risk: "manifest の片側だけ更新で検査が fail。worktree で junction が無い"
      verification_obligations: ["TS-007", "TS-008"]
  architecture_advice:
    consulted_at: "2027-01-01"
    outcome: "ユーザー確認事項なし、ブロッカーなし。Decision 新設なしで確定。C1 〜 C8 すべて解消済み（conflict_resolutions 参照）"
  adversarial_review:
    status: "done"
    reviewed_at: "2027-01-01"
    streams: ["A: 契約・安全境界（REQ 行どうし、REQ と Design の整合、fail-closed の伝播、REQ/Design の配置境界）", "B: 監督の実用・検証充足（実ワークフローの SKILL.md と再利用モジュールを実読し、各状態で非学習の監督が次の工程を導けるか、TS が失敗を検出できるか）"]
    accepted:
      - id: F-01
        finding: "作業フォルダ優先の分類が統合提案を全て消す（実装 worktree は case-close でしか削除されないため PR あり + worktree 残存が統合待ちの正規状態）"
        disposition: "Design の分類順序を classifyResumePoint と同じ「観測不能 → CLOSED → Pull Request あり → 作業フォルダ残存・PR なし → 未着手」に修正。ハンドブックの不変制約に「自ら起動した実行が返る前に次の投入を行わない」を追加。REQ-135-013 は利用者の文言（新規に投入する候補から外す）のまま。TS-004 (a)(g) を修正"
      - id: F-02
        finding: "設計 PR の統合工程が誤り（merge するのは case-ready STEP-1。case-open は PR 作成のみ）で stage: case-ready が到達不能"
        disposition: "Design の統合提案を 設計 PR → case-ready、実装 PR → case-close に修正。requires_main_lock の説明を修正。TS-003 (g) に stage 値を追加"
      - id: F-03
        finding: "REQ-135-016 の受入条件「全て CLOSED なら 1 件」が REQ-135-011 の上限と矛盾（他 Epic の子 PR 統合が優先されると 0 件になり得る）"
        disposition: "受入条件を「deferred を含めて高々 1 件」に修正。TS-004 (h) を追加"
      - id: F-04
        finding: "統合できない PR の報告先が JSON 型にない（BLOCKED の PR がどこにも現れない）"
        disposition: "JSON に waiting を追加。TS-003 (e) を waiting 内の merge_state に修正"
      - id: F-05
        finding: "subprocess 経路の契約が不在（--issues-args は空白分割、--limit 既定 10 で切り詰め、--max-bytes 超過で ok:false、empty を対象なしの証拠にしない規律）"
        disposition: "Design の CLI 契約に subprocess の契約を追加（status が ok 以外は観測不能、--limit と --max-bytes を毎回明示、PR 単位の pr view、子集合は実行構成表を正とする、本文は必要な Issue だけ個別取得）。--ru で draft がない場合の Issue 特定は、監督の事実訂正により RU の ID の本文一致とする（RU のタイトルの語の照合は、draft と Issue で表記が揺れるため使わない）。0 件の扱いは CR-009 に記録"
      - id: F-06
        finding: "conflicts_with の判定不能の伝播が欠ける（detectSiblingIntersections は取得不能な相手とのペアを intersections に入れないため、兄弟 M が取得不能でも N が [] になる）。draft からの宣言の組み立て方が不在"
        disposition: "Design に「unobtainable が 1 件でも残る間は確定した Issue の conflicts_with も null」を追加。draft の宣言パスは artifact_actions[].target と realization_actions[].ownership_hints から組み立てる（パス比較のみ）。TS-003 (i) を追加"
    limited:
      - id: F-07
        finding: "TS-002 の「gh 許可リストの定義が 0 件」は adf-next が gh 引数リテラルを持つため判定が曖昧"
        disposition: "「gh の直接起動が 0 件、subprocess 起動だけが 1 箇所」に置換。モックは PATH 上の gh shim と明記"
      - id: F-08
        finding: "decision_judgment の根拠ラベル「禁止ゲートの配置規約（item 4）」は依存の向きに当たらない"
        disposition: "「作業手段Decision拒否ゲート + 利用者承認・移管前提」に修正"
      - id: F-09
        finding: "REQ-135-006 は手段でなく状態で書く。REQ-135-003 の「状態の保存を行わない」は REQ-135-004 と重複。task_state の値域を列挙。--ru で同 RU の draft が複数ある場合の規則。wc -l は Windows で保証されない。TS-005/008/010 に反例を追加"
        disposition: "全て反映"
    rejected:
      - "adf-next が gh 引数文字列を構築するのは許可リストの二重所有 → 棄却（許可リストは policy 集合で呼出箇所のリテラルではない）"
      - "部分観測失敗で exit 0 は fail-closed 違反 → 棄却（unobservable と summary で表明し、REQ-135-014 は提案の有無を拘束する）"
      - "Capability → Workflow 依存に Decision を新設すべき → 棄却（作業手段の選択。利用者承認と移管前提がある）"
      - "30〜40 行は非現実的 → 棄却（利用者承認。lint に行数規則はない）"
    user_decision_items:
      - id: F-01-scope
        question: "REQ-135-013 の対象を「作業フォルダが残る Issue」から「作業フォルダが残り Pull Request がない Issue」へ狭めるか"
        parent_disposition: "未解決質問にしない。利用者の文言「新規に投入する候補から外す」のままで、Pull Request がある Issue の統合提案は Design の分類順序で成立する（RU-0379 の 40 行目が完了時の統合の提案を求めるための必要な読み）。どちらの文言でも統合提案の挙動は同じ。監督への報告で導出として明示し、文言の狭めを希望する場合は REQ 行だけ修正する"
    unresolved: []
```

# summary

変更駆動経路の次の工程を永続状態から判定する読み取り専用 CLI `adf-next` と薄い監督ハンドブックを、新規 Capability Skill `agentdev-supervision` として新設する。新規 REQ 1 件（20 行）と新規 Design 1 件、1 Case（Standard）。既存 REQ・Decision・Design の変更はなく、既存 5 工程・case-auto のコードと試験、再利用モジュールの本体は変えない。

- JSON の 4 出力項目の意味と、実変更集合が未確定のとき `conflicts_with` を空配列（重なりなし）にしない境界（判定不能は `null`。兄弟の 1 件でも変更集合が取れない間は全員 `null`）を REQ 行で定義。
- 作業フォルダ残存（`task_state: "unknown"`、新規投入の候補から外す）と観測不能への fail-closed、main を抑える提案と親 Epic の完了提案の 1 回の実行で高々 1 件（`deferred` に残りを列記）、排他機構を持たないことを REQ 行で定義。
- 分類順序は再利用する `classifyResumePoint` と同じ（観測不能 → CLOSED → Pull Request あり → 作業フォルダ残存・Pull Request なし → 未着手）。Pull Request がある Issue は統合可否で判定し、設計 PR の統合は `case-ready`、実装 PR は `case-close`。統合できない Pull Request は `waiting` に置く。
- gh の読取は case-open の `collect_status_summary.ts` を subprocess で呼び、許可リストを所有しない。`--limit`（既定 10）と `--max-bytes`（既定 15360 バイト）は毎回明示し、本文は Root Case と実行構成表の子と `--ru` の候補だけを `issue view` で個別に取得する（本文つきの全件取得はしない）。subprocess の結果が `ok` 以外は観測不能として扱う。実行構成表の解析は epic-tracker の正規 parser を再利用に追加（RU の列挙 7 件に対し 8 件目。導出の根拠は review_dispositions RD-009）。
- `--ru` で draft がない場合は、Issue の本文に `RU-<番号>` が含まれるものを該当とする（RU のタイトルの語の一致は使わない）。子は Root Case にまとめ、Root Case が複数なら全てを対象にする。該当なしは提案なし（`unobservable`）。
- 依存の向き（Capability → Workflow のコード依存は初例）と Step 2 / 3 での移管前提を Design に記録。
- 配布境界の走査は `scripts/src/adf-next.ts` が対象、`scripts/tests/` は対象外。manifest は src/ 側と .opencode/ 側の 2 copy に同一内容を書く。
- adversarial-review（STEP-8）: 採用 6 件・限定 3 件・棄却 4 件を反映済み。未解決のユーザー判断事項なし。reviewer がユーザー判断として挙げた REQ-135-013 の文言の狭めは、利用者の文言のままで Design の分類順序だけで解消できるため導出として扱い、報告で明示する（CR-008）。
