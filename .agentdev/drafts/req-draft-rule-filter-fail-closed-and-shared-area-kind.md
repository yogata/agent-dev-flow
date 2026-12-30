---
draft_type: req_draft
topic_slug: rule-filter-fail-closed-and-shared-area-kind
status: draft
created_at: 2026-12-31T04:35:00+09:00
source_rus: [RU-0378, RU-0368]
---


# draft-data

```yaml
work_type: bugfix

scale: standard

summary: |
  RU-0378（integrity engine の cli.ts --rule 入力検証）と RU-0368（横断依存検査の報告 kind と共有領域定義の永続化）を 1 回の req-define で要件展開した。RU-0378 は REQ-010 へ 3 行を追加し、--rule の未知 ID 指定と値欠落を検査を実行せず終了コード 2 で拒否する（selectRules が throw、エラーに指定 ID と選択可能 ID 一覧を含む。ACT-REQ-001、ACT-DESIGN-001〜002）。RU-0368 は REQ-061 へ 3 行を追加し、報告の需要報告に kind を含め、kind 不正・対象ファイル空を形式エラー（終了コード 1）で拒否し、共有領域の定義を case-ready の Workflow Extension の context（kind を持つエントリ）から解決する。定義がない場合は利用者へ確認する（ACT-REQ-002、ACT-DESIGN-003〜005）。実現面は context のディレクトリパスを CLI が配下ファイルへ展開し、file_results[].registered_rows をファイル単位へ変える（領域和集合のファイルごと複写により registered_rows 部分だけで約 10 MiB に肥大する実測に基づく。RA-002〜003）。本リポジトリの対応関係データは sidecar の明示列挙で拡張へ置く（CR-006）。監督の確定方針（2026-12-30 利用者合意）を CR-001〜002 に、実行側の設計判断を CR-003〜006 に記録する。Decision は新設しない。2 つの OU は主題・対象 REQ が異なり依存がないため、それぞれ独立の Standard Case として構成する（case_open_hints）。利用者へ確認して得た共有領域の定義は当該実行の検査入力としてのみ使用し、Workflow Extension へは書き込まない（監督の回答 2026-12-31、CR-007）。実行側の設計判断（CR-002〜006）と 2 Case 構成は監督確認済みである。未解決事項はない。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      docs-check の検証エンジン（cli.ts）は、--rule で指定された規則 ID が規則レジストリのいずれにも一致しない場合、検査を 1 件も実行せずにエラー（終了コード 2）で停止する。エラー出力は指定された規則 ID と、規則レジストリの登録順で並べた選択可能な規則 ID の一覧を含む。一致しない ID を無視して残りを実行する緩和は採用しない。既知 ID のみを指定した場合の選択挙動（当該規則のみ実行、大文字小文字を区別しない照合）は現行どおりであり、targeted docs guard（targeted-gate.ts が ruleFilter に null を渡す呼出し）は影響を受けない。根拠: 監督の確定方針（2026-12-30 利用者合意）。現行の実測（71e69ea65）: selectRules は runner.ts:77-91 で一致 0 件を空選択として返し、cli.ts:341 は rulesRun 0 のまま終了コード 0 を返す（空選択の黙示的成功）。終了コード 2 は integrity-contracts Design「スクリプト契約（Script Contract）」の終了コード定義（0 = OK、1 = 違反または warning、2 = 実行エラー）と、同ファイルの --workflow・--base-ref の値不正が throw して main の catch で 2 となる既存経路に従う。checker-execution-contracts Design「CLI 引数の silent skip 禁止」の適用範囲は check_distribution_boundary_cli.ts に限定され、共通 CLI 契約（cli_utils.ts）を使う checker は現行仕様のままにある。cli.ts は cli_utils.ts を使わないため適用外であり、cli.ts の引数受理・拒否の契約は integrity-engine-plugin-architecture Design「差分実行・自動起票ランナー」節が所有する。
  - id: AG-002
    content: |
      docs-check の検証エンジン（cli.ts）は、--rule に値が指定されない場合（--rule が引数列の末尾にある場合、直後に別のフラグが続く場合、値が空文字列の場合を含む）もエラー（終了コード 2）で停止する。値の欠落を全規則実行へ黙示的に切り替えない。エラーメッセージは `--rule` を含む。根拠: 監督の確定方針（2026-12-30 利用者合意）。現行の実測（71e69ea65）: cli.ts:74-76 は `options.rule = args[i] ?? null` とし、3 つの状態を区別しない。`--rule` が引数列の末尾にある場合は null（全規則実行）へ黙示的に切り替わり、直後に別のフラグが続く場合はフラグ文字列を規則 ID として受理し（`--rule --json` は rule="--json" となり --json が失われたうえで未知 ID の空選択により終了コード 0）、空文字列の場合は rule="" の空選択により終了コード 0 となる。cli.ts の --base-ref の値検証（cli.ts:100-106）は undefined と空文字列のみを拒否して後続フラグを検出しないため、--rule は parseCliArgs 内で値が undefined・空文字列・後続トークンが `--` で始まる場合の 3 通りを検出して throw する。
  - id: AG-003
    content: |
      横断依存検査（inspect_cross_dependencies.ts）の報告 JSON は、条件 (b) の共有領域ごとの需要報告（condition_b[] の各要素）に、当該領域の登録状態の読取方式（kind）を含む。読取方式の値域は横断依存検査の入力契約が定める SharedAreaKind の 3 種（req-row-list / adf-covers-declarations / req-row-mentions）と同一とする。kind は読取成功の領域と読取失敗（detection_unavailable）の領域の両方に出力する。検査入力に含まれる共有領域の定義について、kind が 3 種のいずれにも該当しない場合（欠落を含む）、対象ファイル（file_paths）が欠落・空の場合、ディレクトリ展開後にファイルが 0 件となる要素がある場合は、検査を実行せずに入力の形式エラー（終了コード 1）として拒否する。shared_areas 自体の欠落は case-open モードでは正当な省略（STEP-5 は同一パス重複のみを検出）であり、要素がある場合のみ検証する。根拠: 監督の確定方針（2026-12-30 利用者合意）が報告への kind 出力と値域を定め、欠落時の扱いは既存の I/O 契約（scripts README「I/O 契約」の形式エラー時 1、SharedAreaDefinition.kind は必須、REQ-061-050 の入力検証）から導出した。現行の実測（71e69ea65）: SharedAreaDemand（cross_dependency_types.ts:76-85）に kind がなく、engine（cross_dependency_engine.ts:168-188）も kind をコピーしない。kind 欠落の入力は readSharedAreaRegistration が undefined を返し engine 内で TypeError となって detection_unavailable に迂回される（形式エラーとして報告されない）。
  - id: AG-004
    content: |
      横断依存検査の共有領域の定義は、検査を実行する workflow の Workflow Extension の context から解決する。kind を持つ context エントリを共有領域の定義とし（文脈読込の対象ではない）、id を領域 ID（area_id）、paths を対象ファイルパス（file_paths）、purpose を表示名（display_name、欠落時は id）、kind を読取方式へ対応付けて検査入力の shared_areas へ渡す。paths には領域の意味（登録宣言を保持するファイル）に含まれるファイルのみを指定し、領域の意味に含まれないファイルを含むディレクトリを指定しない（読取方式 adf-covers-declarations は sidecar 形式の箇条書き行を役割キーに関係なく登録として受理するため、検証層の宣言ファイルを対応関係データの領域に含めると、対応宣言を持たない行が登録済みとして扱われる）。kind を持たない context エントリは従来どおり文脈として扱う。共有領域の定義の解決は case-ready モードのみで行い、case-open の STEP-5 は shared_areas を渡さない（共通の比較手続き本文を両 workflow が読むため、本文に適用範囲を明記する）。context エントリのスキーマは追加キーを拒否しないため kind を併記でき、context スキーマと checker の変更は行わない（kind の値域は CLI が検証する。kind は横断依存検査の入力契約が所有するキーであり、context スキーマの Zod 解析結果は現行の実行経路で未使用である）。配布共通の本文（case-open の references、case-ready の references、scripts README）にはプロジェクト固有の具体パスを書かない。本リポジトリの case-ready の Workflow Extension には共有領域の定義を置く。case-open の Workflow Extension には置かない（case-open の STEP-5 は shared_areas を消費せず、REQ-002-031 により case-ready は case-open の拡張を読めないため、case-open 側に置いた定義は到達不能となる。監督が両方の拡張ファイルを指名したため、この判断は監督が case-open にも共有領域の検出を実行させる意図であれば再合意が必要。CR-002）。根拠: 監督の確定方針（2026-12-30 利用者合意）。
  - id: AG-005
    content: |
      case-ready は、Workflow Extension の context に共有領域の定義がない場合、横断依存検査の実行前に利用者へ共有領域の定義を確認し、共有領域への登録重複需要の比較を黙示的に省略しない。確認は領域 ID・読取方式（req-row-list / adf-covers-declarations / req-row-mentions から選択）・対象パス・表示名を対象とし、検査入力 JSON を組む前に行う。確認で得た定義は当該実行の検査入力としてのみ使用し、Workflow Extension へは書き込まない。確認の際には、継続して使う場合は case-ready の Workflow Extension の context へ共有領域の定義を追記するよう利用者へ伝える。workflow が工程外の設定ファイルを書く経路は新設しない（監督の回答 2026-12-31、CR-007）。「共有領域なし」の回答は shared_areas を空として渡す。現行の共通本文（readiness-and-cleanup.md:37）が workflow に file_paths の和集合の構成を指示している箇所は、領域の意味の定義（どの成果物クラスで構成されるか）を残し、workflow がファイル一覧を構成する手続きを除く。根拠: 監督の確定方針（2026-12-30 利用者合意）。
  - id: AG-006
    content: |
      横断依存検査の CLI（inspect_cross_dependencies.ts）は、shared_areas の各要素の file_paths に含まれるディレクトリを配下の正規ファイル（再帰、symlink を除く、repo root 相対の posix 形式、昇順）へ展開してから engine へ渡す。LLM はファイル一覧を探索・構成しない（拡張の paths または利用者の回答をそのまま file_paths へ渡し、ディレクトリ要素のみ CLI が展開する）。ディレクトリ要素は末尾のスラッシュを除き、バックスラッシュをスラッシュへ置換したうえで子パスを組む。0 件判定は file_paths の要素ごとに行う（展開後にファイルが 0 件となるディレクトリ要素が 1 件でもあれば形式エラー）。engine は純粋関数のままとし、path の解決は CLI 境界で行う（script-invocation Design「機械工程 script の実行前提の解決」の「実行前提は workflow 側で解決し script へは明示入力として渡す」規律に従う）。拡張子フィルタは設けない（kind の読取が非該当ファイルを 0 行にする）。報告の file_results[].registered_rows は当該ファイルから読み取った登録行 ID のみを格納し、領域全体の和集合を複写しない（demand_cases[].unregistered_rows の判定は領域全体の和集合に基づく現行挙動を維持する）。根拠（71e69ea65 の実測）: 本リポジトリの共有領域「対応関係データ」は traceability/ 配下の sidecar 80 ファイルと docs/designs/ 配下 187 ファイルで構成され、traceability/ 配下の REQ ID 言及は 5125 件、対応関係データの和集合は 1443 ID である。現行の engine（cross_dependency_engine.ts:182-185）は registered_rows に領域和集合をファイルごとに複写するため、ディレクトリ展開により registered_rows 部分だけで約 10 MiB（267 ファイル × 1443 ID、行当たり約 27 バイトで見積り）となり、ファイル単位では約 85 KiB である。registered_rows の消費者はコード・文書に存在しない（types と engine のみ）。context.paths は checker の実在検査（check 9）により glob を持てず、ディレクトリは実在検査を通過する。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-010.md
    target_area: 要件
    source_items: ["AG-001", "AG-002"]
    content: |
      | REQ-010-092 | docs-check の検証エンジンは、--rule で指定された規則 ID が規則レジストリのいずれにも一致しない場合、検査を 1 件も実行せずにエラー（非ゼロの終了コード）で停止すること。空選択を成功扱いとせず、一致しない ID を無視して残りを実行しないこと（REQ-010-076、REQ-010-087 準拠） |
      | REQ-010-093 | docs-check の検証エンジンは、--rule に値が指定されない場合（値の欠落、空文字列を含む）もエラーで停止すること。値の欠落を全規則実行へ黙示的に切り替えないこと |
      | REQ-010-094 | docs-check の検証エンジンは、--rule による停止時に、指定された規則 ID と選択可能な規則 ID の一覧をエラー出力に含めること |
  - id: ACT-DESIGN-001
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_area: "差分実行・自動起票ランナー"
    placement: tail
    source_items: ["AG-001", "AG-002"]
    content: |
      `--rule <id>` の入力検証は fail-closed とする。cli.ts の引数受理・拒否の契約は本節が所有する。
      selectRules は ruleFilter が非 null で規則レジストリに一致する規則が 0 件の場合は Error を throw し、
      検査を 1 件も実行しない。エラーメッセージは指定された ID と、規則レジストリの登録順で並べた
      選択可能な規則 ID の一覧を含む。cli.ts の引数解析は `--rule` の値が欠落している場合（直後に別の
      フラグが続く場合、引数が尽きる場合、空文字列の場合を含む）も Error を throw し、エラーメッセージは
      `--rule` を含む。両者の Error は main の catch を経由して終了コード 2（実行エラー）で停止する
      （integrity-contracts Design「スクリプト契約（Script Contract）」の終了コード定義に従う）。規則 ID の
      照合は大文字小文字を区別せず、一致する規則がある場合の選択挙動は変更しない。targeted docs guard
      （targeted-gate.ts）は ruleFilter に null を渡すため影響を受けない
      （REQ-010-092、REQ-010-093、REQ-010-094）。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_area: "検証エンジン プラグインアーキテクチャ Design"
    source_items: ["AG-001", "AG-002"]
    oldText: |-
      <!-- ADF-COVERS(design): REQ-010-087 -->
    newText: |-
      <!-- ADF-COVERS(design): REQ-010-087 -->
      <!-- ADF-COVERS(design): REQ-010-092, REQ-010-093, REQ-010-094（--rule 指定の fail-closed 入力検証の設計対応） -->
    content: |-
      frontmatter 直後の対応宣言ブロックへ REQ-010-092〜094 の design 宣言行を追加する（Design 保存時の ADF-COVERS 宣言ブロック更新確認に従う）。oldText はファイル全体で一意である（現行 :8）。見出し外の宣言ブロックのため assemble-draft-section の対象外とし、一意性は grep で確認する。
  - id: ACT-REQ-002
    artifact: req
    operation: append
    target: docs/requirements/REQ-061.md
    target_area: 要件
    source_items: ["AG-003", "AG-004", "AG-005"]
    content: |
      | REQ-061-057 | case-ready の横断依存検査は、報告の共有領域ごとの需要報告に、当該領域の登録状態の読取方式（kind）を含めること。読取方式の値域は横断依存検査の入力契約が定める値域と同一とすること |
      | REQ-061-058 | case-ready の横断依存検査は、検査入力に含まれる共有領域の定義が不正な場合（読取方式 kind が定義済みのいずれにも該当しない場合、対象ファイルが空の場合を含む）、検査を実行せずに入力の形式エラーとして拒否すること（REQ-061-050 準拠） |
      | REQ-061-059 | case-ready は、横断依存検査の共有領域の定義を自身の Workflow Extension の context から解決すること。context に共有領域の定義がない場合は、検査の実行前に利用者へ共有領域の定義を確認し、共有領域への登録重複需要の比較を黙示的に省略しないこと。確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込まないこと。継続して使う場合は Workflow Extension の context へ共有領域の定義を追記するよう利用者へ伝えること |
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target: docs/designs/commands/case-ready.md
    target_area: "内部構成"
    source_items: ["AG-003", "AG-004", "AG-005"]
    oldText: |-
      横断依存検査: canonical Definition と未クローズ Case 群の同一パス重複・共有領域（トレーサビリティポリシー、sidecar 等）への登録重複需要の検出（警告+HITL 3選択肢、警告は ready 遷移判定を変更しない。REQ-061-029〜031）
    newText: |-
      横断依存検査: canonical Definition と未クローズ Case 群の同一パス重複・共有領域への登録重複需要の検出（警告+HITL 3選択肢、警告は ready 遷移判定を変更しない。REQ-061-029〜031）。共有領域の定義は case-ready の Workflow Extension の context が保持し、kind を持つ context エントリ（id を領域 ID、paths を対象ファイル、purpose を表示名、kind を読取方式へ対応付ける）から解決する。定義がない場合は検査の実行前に利用者へ確認し、共有領域への登録重複需要の比較を省略しない。確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込まない。継続して使う場合は Workflow Extension の context へ定義を追記するよう利用者へ伝える。報告の需要報告は領域ごとに読取方式（kind）を含み、読取方式が定義済みのいずれにも該当しない入力と対象ファイルが空の入力は形式エラーとして拒否する（REQ-061-057〜059）。対象パスの展開と検査入力の構成規則は case-open Design references script-invocation.md「機械工程 script の実行前提の解決」節が所有する
    content: |-
      「内部構成」節の横断依存検査の行を newText へ置換する。oldText はファイル全体で一意である（現行 :45）。組立検査は assembly_evidence の ACT-DESIGN-003 エントリのとおり。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target: docs/designs/commands/case-ready.md
    target_area: "case-ready Design"
    source_items: ["AG-003", "AG-004", "AG-005"]
    oldText: |-
      <!-- ADF-COVERS(design): REQ-061-056（Epic 限定の QG-2 独立検証委譲設計） -->
    newText: |-
      <!-- ADF-COVERS(design): REQ-061-056（Epic 限定の QG-2 独立検証委譲設計） -->
      <!-- ADF-COVERS(design): REQ-061-057, REQ-061-058, REQ-061-059（横断依存検査の報告 kind と共有領域定義の extension context 解決の設計対応） -->
    content: |-
      frontmatter 直後の対応宣言ブロックへ REQ-061-057〜059 の design 宣言行を追加する（Design 保存時の ADF-COVERS 宣言ブロック更新確認に従う）。oldText はファイル全体で一意である（現行 :17）。見出し外の宣言ブロックのため assemble-draft-section の対象外とし、一意性は grep で確認する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: append
    target_design:
      operation: update
      domain: commands/case-open/references
      slug: script-invocation
    target: docs/designs/commands/case-open/references/script-invocation.md
    target_area: "機械工程 script の実行前提の解決（REQ-029-014〜016）"
    placement: tail
    source_items: ["AG-003", "AG-004", "AG-005", "AG-006"]
    content: |
      - 共有領域の定義の解決（case-ready モードのみ。条件 (b) に適用）: case-open の STEP-5 は shared_areas を渡さず、本項を実行しない。case-ready は自らの Workflow Extension の context のうち kind を持つエントリを共有領域の定義とする（文脈読込の対象外。kind を持たない context エントリは従来どおり文脈として扱う）。id を領域 ID、paths を対象ファイルパス、purpose を表示名（欠落時は id）、kind を読取方式へ対応付けて検査入力の shared_areas へ渡す。paths には領域の意味（登録宣言を保持するファイル）に含まれるファイルのみを指定し、領域の意味に含まれないファイルを含むディレクトリを指定しない。kind を持つ context エントリがない場合は検査入力 JSON を組む前に利用者へ領域 ID・読取方式（req-row-list / adf-covers-declarations / req-row-mentions から選択）・対象パス・表示名を確認し、確認結果を当該実行の shared_areas へ対応付け、当該実行の検査入力としてのみ使用して Workflow Extension へは書き込まない。継続して使う場合は case-ready の Workflow Extension の context へ共有領域の定義を追記するよう利用者へ伝える（workflow が工程外の設定ファイルを書く経路は新設しない）。共有領域への登録重複需要の比較を黙示的に省略しない。「共有領域なし」の回答は shared_areas を空として渡す。配布共通の本文にはプロジェクト固有の具体パスを書かない（REQ-061-059）
      - 横断依存検査の CLI は、shared_areas の各要素の file_paths に含まれるディレクトリを配下の正規ファイル（再帰、symlink を除く、repo root 相対の posix 形式、昇順）へ展開してから engine へ渡す（LLM はファイル一覧を探索・構成しない。拡張の paths または利用者の回答をそのまま file_paths へ渡し、ディレクトリ要素のみ CLI が展開する）。ディレクトリ要素は末尾のスラッシュを除き、バックスラッシュをスラッシュへ置換したうえで子パスを組む。kind が定義済みの 3 種のいずれにも該当しない場合、file_paths が欠落・空の場合、または展開後にファイルが 0 件となるディレクトリ要素がある場合は形式エラー（終了コード 1）として検査を開始せず拒否する。shared_areas 自体の欠落は case-open モードでは正当な省略であり、要素がある場合のみ検証する。報告の condition_b[] は各領域の kind を含み、file_results[].registered_rows は当該ファイルから読み取った登録行 ID のみを格納する（領域全体の和集合を複写しない）（REQ-061-057、REQ-061-058）

conflict_resolutions:
  - id: CR-001
    conflict: |
      RU-0378: --rule に未知の ID が含まれる場合の挙動を、「一致しない ID を無視して残りを実行する」緩和にするか、1 件も検査を実行せず非ゼロ終了で拒否する fail-closed にするか。
    resolution: |
      監督の確定方針（2026-12-30 利用者合意）により fail-closed 拒否とする。緩和は検査が何も実行されないまま成功する状態を残すため採用しない。既知 ID のみの指定では現行の挙動を変えない。終了コードは 2（実行エラー）とする（AG-001）。
  - id: CR-002
    conflict: |
      RU-0368: 共有領域の定義の配置先をどこにするか。現状は .agentdev/project/ に定義がなく、共通本文（readiness-and-cleanup.md:37）が workflow に file_paths の和集合の構成を指示している（永続化された定義はない）。また監督は拡張ファイルとして case-open と case-ready の両 yaml を指名したが、case-open の STEP-5 は shared_areas を消費しない。
    resolution: |
      監督の確定方針（2026-12-30 利用者合意）により Workflow Extension の context に置く。配置は case-ready の拡張のみとする（実行側判断。REQ-002-031 により case-ready は case-open の拡張を読めず、case-open 側に置いた定義は到達不能となるため。AGENTS.md 最上位制約 2「予防的な抽象化をしない」）。監督が case-open にも共有領域の検出を実行させる意図であれば再合意が必要（AG-004）。監督確認済み（2026-12-31）: case-open 側で共有領域を検出させる意図はなく、差し戻しはない。
  - id: CR-003
    conflict: |
      RU-0368: 報告の file_results[].registered_rows が領域全体の和集合をファイルごとに複写する現行実装のまま、context のディレクトリを CLI が展開すると報告 JSON の registered_rows 部分だけでも約 10 MiB に肥大する（traceability/ 配下 sidecar 80 ファイル + docs/designs/ 187 ファイル × 和集合 1443 ID。traceability/ 配下の REQ ID 言及 5125 件、71e69ea65 の実測と行当たり約 27 バイトの見積り）。
    resolution: |
      本 RU で registered_rows をファイル単位（当該ファイルから読み取った ID のみ）へ変える（AG-006）。registered_rows の消費者はコード・文書に存在せず、ディレクトリ展開を成立させる直接の前提条件であるため別 RU としない。監督確認済み（2026-12-31、意図と一致）。
  - id: CR-004
    conflict: |
      RU-0368: shared_areas 自体の欠落（共有領域の定義が 1 件もない入力）を CLI の形式エラーとして機械強制するか、workflow の利用者確認（REQ-061-059）に任せるか。
    resolution: |
      workflow の利用者確認に任せる（AG-003）。監督の確定方針は定義がない場合に利用者へ確認する手順を定めており、利用者が「共有領域なし」と回答する場合を CLI が拒否すると手順が成立しない。CLI は shared_areas に要素がある場合のみ検証する。監督確認済み（2026-12-31、意図と一致）。
  - id: CR-005
    conflict: |
      RU-0368: extensions の checker（IR-056）へ context エントリの kind の構造検査（kind があれば非空文字列）を加えるか。
    resolution: |
      加えない。kind の値域は CLI が実行時に fail-closed で検証する。checker の未知キー報告は context エントリ全般に未整備であり kind のみを対象外として扱う一貫性の問題は既存の一般課題である。      checker-execution-contracts Design「宣言的データの silent skip 禁止」は checker の新規実装・修正時に適用される規約であり、本 RU は checker を修正しない。kind は横断依存検査の入力契約が所有するキーであり、project-extensions の context スキーマを変更しない（同スキーマの Zod 解析結果は現行の実行経路で未使用であり、実行時の resolver は LLM が YAML を直接読むため kind は保持される）。監督確認済み（2026-12-31、意図と一致）。
  - id: CR-006
    conflict: |
      RU-0368: 対応関係データの領域の paths にディレクトリ traceability/ を指定すると、検証層（verification optional）の宣言ファイル policy.yaml が adf-covers-declarations の読取で sidecar と同一に受理され、対応宣言を一切持たない 95 行（REQ-001-027、REQ-004-011 等）が対応関係データで登録済みとして扱われる（71e69ea65 の実測: 和集合は policy.yaml を含めると 1538、除くと 1443）。条件 (b) の重複需要検出がこれらの行で黙示的に無効化される。
    resolution: |
      paths には領域の意味に含まれるファイルのみを指定する規則を AG-004 に置き、本リポジトリの対応関係データは sidecar（traceability/*.yaml のうち policy.yaml を除く 80 ファイル）の明示列挙と docs/designs/ のディレクトリ指定で構成する（RA-005）。列挙は実現時に決定的な一覧から一度だけ拡張へ書き、実行時に LLM はファイル一覧を探索・構成しない（拡張の paths をそのまま渡す）。sidecar 追加時の列挙漏れは producer 側テストが検出する（RA-006、TS-008。scripts/self/ 配下は pre-push の対象外のため sidecar 追加時に明示実行する。gate への組込みは本 RU の範囲外）。除外機構（exclude_paths 等）を入力契約に追加する代替は、1 リポジトリの 1 ファイルのために 3 成分の契約を変更するため採用しない（AGENTS.md 最上位制約 2）。監督確認済み（2026-12-31、意図と一致）。
  - id: CR-007
    conflict: |
      RU-0368: 拡張に共有領域の定義がない場合に利用者へ確認して得た定義の行先。(a) 当該実行の検査入力としてのみ使い、拡張へは書き込まない / (b) case-ready の Workflow Extension の context へ追記して永続化する（workflow が拡張ファイルを書く経路が新設される）。監督の確定方針（2026-12-30）は「定義は拡張の context に置く。拡張にない場合は利用者に聞く」までを定め、確認結果の行先を定めていなかった（Q1）。
    resolution: |
      監督の回答（2026-12-31）により (a) を採用する。確認で得た定義は当該実行の検査入力としてのみ使用し、Workflow Extension へは書き込まない。確認の際には、継続して使う場合は case-ready の Workflow Extension の context へ共有領域の定義を追記するよう利用者へ伝える。workflow が工程外の設定ファイルを書く経路は新設しない。根拠: 監督の確定方針は workflow が拡張を書くことを定めておらず、現行も workflow は拡張を書かない。AGENTS.md 最上位制約（いちばん単純な実装、予防的な抽象化をしない）に従う。監督は利用者へ差し戻し可能な決定として報告する。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0378
    target_req: REQ-010
    target_design: docs/designs/integrity/integrity-engine-plugin-architecture.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0368
    target_req: REQ-061
    target_design: docs/designs/commands/case-ready.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      `bun test src/common/skills/repo-agentdev-integrity/scripts/tests/runner-rule-selection.test.ts` を実行し、追加した「ruleFilter が非 null かつ一致 0 件で selectRules が Error を throw する」ケースの合格を確認する。cli.ts を `--rule IR-999 --json`（登録済み規則に存在しない ID）で spawn し、終了コード・stdout・stderr を記録する。`docs/designs/integrity/integrity-contracts.md`「スクリプト契約（Script Contract）」の終了コード定義を本文読取で確認する。
    pass_criteria: |
      selectRules は未知 ID で Error を throw し、メッセージに指定 ID と規則レジストリの全 ID が含まれること。CLI は終了コード 2 で停止し、stderr に `[integrity-engine]` と指定 ID と選択可能 ID の一覧を含み、stdout にレポート JSON を出力しないこと（rulesRun 0 の成功扱いでないこと）。反例: 終了コード 0、1 件以上の規則の実行、メッセージからの指定 ID または一覧の欠落を検出した場合は不合格。
  - id: TS-002
    target_item: AG-002
    verification: |
      cli.ts を `--rule`（値なし、引数列の末尾）、`--rule --json`（直後にフラグ）、`--rule ""`（空文字列）の 3 通りで spawn し、終了コードと stderr を記録する。
    pass_criteria: |
      いずれも終了コード 2 で停止し、stderr のエラーメッセージに `--rule` を含み、選択可能 ID の一覧（未知 ID の文言）を含まないこと（`--rule --json` が `--json` を規則 ID として受理したまま未知 ID 扱いになっていないこと）。stdout にレポート JSON を出力せず、規則を 1 件も実行しないこと（全規則実行への切替でないこと）。反例: 終了コード 0 で全規則を実行、未知 ID の文言、1 件以上の規則の実行を検出した場合は不合格。
  - id: TS-003
    target_item: AG-001
    verification: |
      `bun test src/common/skills/repo-agentdev-integrity/scripts/tests/` を実行する。cli.ts を `--rule <登録済み ID> --json` で spawn し、報告の mode と rulesRun と終了コードを記録する。`src/common/skills/repo-agentdev-integrity/engine/targeted-gate.ts` の selectRules 呼出し（第 3 引数が null）を本文読取で確認する。
    pass_criteria: |
      既知 ID 指定で mode が "rule"、rulesRun が 1 であり、終了コードが現行（違反・warning なしで 0、ありで 1）と同一であること。runner-rule-selection.test.ts の既存 4 ケースと targeted-gate.test.ts がすべて合格すること。反例: 既知 ID 指定での throw、rulesRun が 1 以外、既存テストの失敗を検出した場合は不合格。
  - id: TS-004
    target_item: AG-003
    verification: |
      `bun test scripts/self/case-intake-cross-inspection/cross_dependency_inspection.test.ts` を実行する。検査入力に kind を持つ shared_areas を与え、読取成功の領域と読取失敗の領域を混在させ、報告の condition_b[] を確認する。
    pass_criteria: |
      読取成功・読取失敗の両分岐の condition_b[] 各要素が入力の kind と等しい kind を持つこと。反例: kind の欠落、読取失敗分岐での kind の欠落を検出した場合は不合格。
  - id: TS-005
    target_item: AG-003
    verification: |
      `src/common/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts` を、(a) kind 欠落、(b) kind が 3 種以外の文字列、(c) file_paths 欠落、(d) file_paths が空配列、(e) 配下に正規ファイルを持たない空ディレクトリ、(f) 正規ファイルを持つディレクトリと空ディレクトリを並べた file_paths（要素ごとの 0 件判定）、の各入力で実行する。shared_areas を欠落した case-open モードの入力でも実行する。`src/common/skills/agentdev-workflow-case-open/scripts/README.md`「I/O 契約」「検査入力 JSON」節を本文読取で確認する。
    pass_criteria: |
      (a)〜(f) はいずれも検査を実行せず終了コード 1 で stderr に形式エラーを報告すること。shared_areas 欠落の case-open モード入力は現行どおり受理され終了コード 0 であること。scripts README に kind 不正・file_paths 空・展開後 0 件の形式エラー（終了コード 1）と shared_areas 欠落の case-open モードでの扱いが記載されていること。反例: 終了コード 0 での成功、TypeError の detection_unavailable への迂回、(f) の受理、case-open モードの正当な省略の拒否、README の規定の欠落を検出した場合は不合格。
  - id: TS-006
    target_item: AG-006
    verification: |
      file_paths にディレクトリを含む検査入力で CLI を `--root .` で実行し、condition_b[].file_results[].file_path を確認する。file_paths にファイルとディレクトリを混在させた入力、末尾スラッシュ付きのディレクトリ要素とバックスラッシュ区切りのディレクトリ要素を含む入力でも実行する。symlink の除外は、一覧を注入した展開関数の単体テストで検証する（実ファイルシステムに symlink を作らない）。`src/common/skills/agentdev-workflow-case-open/scripts/README.md`「検査入力 JSON」節を本文読取で確認する。
    pass_criteria: |
      ディレクトリ要素が配下の正規ファイル（再帰、symlink を除く）へ展開され、repo root 相対の posix 形式で昇順に並ぶこと。末尾スラッシュ付き・バックスラッシュ区切りのディレクトリ要素から同じ posix 形式の子パスが生成されること（二重スラッシュを含まない）。ファイル要素はそのまま保持されること。scripts README にディレクトリ展開（正規化・symlink 除外・要素ごとの 0 件判定）と、kind 表の adf-covers-declarations 行が箇条書き行を役割キーの文脈によらず受理することの明記があること。反例: ディレクトリパスが engine へ渡され read_ok が false となる、絶対パス・バックスラッシュ・二重スラッシュの混在、実行ごとの順序変動、symlink の展開、README の規定の欠落を検出した場合は不合格。
  - id: TS-007
    target_item: AG-006
    verification: |
      本リポジトリの case-ready の Workflow Extension の共有領域エントリから検査入力 JSON を組み（mode: case-ready、current_case の target_rows に policy.yaml のみに存在する行 REQ-004-011 を含む）、CLI を `--root .` で実行し、報告 JSON のバイト数、領域ごとの file_results の件数、read_ok が false の件数、condition_b[].kind、file_results[].registered_rows、condition_b[].demand_cases[].unregistered_rows を記録する。拡張に列挙した sidecar ファイル数と docs/designs/ 配下の正規ファイル数を実測して file_results の件数と突合する。
    pass_criteria: |
      報告 JSON に領域ごとの condition_b[].kind が含まれること（トレーサビリティポリシーは req-row-list、対応関係データは adf-covers-declarations）。対応関係データの領域の file_results 件数が、拡張に列挙した sidecar ファイル数（71e69ea65 で 80）と docs/designs/ 配下の正規ファイル数（同 187）の和と一致し、read_ok が false の件数が 0 であること。REQ-004-011 が対応関係データの領域の unregistered_rows に現れ、トレーサビリティポリシーの領域には現れないこと。各 file_results[].registered_rows が当該ファイルから読み取った ID のみであること（領域和集合の複写でないこと）。報告 JSON が 2 MB 未満であること（参考: 71e69ea65 で traceability/ 配下の REQ ID 言及は 5125 件、対応関係データの和集合は 1443 ID。和集合複写のままでは registered_rows 部分だけで約 10 MiB となる見積り）。反例: kind の欠落、件数の不一致、read_ok false の発生、REQ-004-011 の登録済み扱い、和集合の複写、2 MB 以上を検出した場合は不合格。
  - id: TS-008
    target_item: AG-004
    verification: |
      `.agentdev/extensions/skills/agentdev-workflow-case-ready.yaml` を読み、kind を持つ context エントリが 2 つ（トレーサビリティポリシー、対応関係データ）存在し、paths の各要素が実在し、対応関係データの paths に policy.yaml が含まれないことを確認する。`bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --rule IR-056 --json`（extension 構造検査）を実行し、報告 JSON の `results[]` のうち ruleId が IR-056 の violations を読む（終了コードは内蔵検査の untracked-residue に影響されるため判定に使わない）。`bun test scripts/self/case-intake-cross-inspection/cross_dependency_inspection.test.ts` の sidecar 列挙の突合テストを実行する。`.agentdev/extensions/skills/agentdev-workflow-case-open.yaml` に kind を持つ context エントリが 0 件であることを確認する。
    pass_criteria: |
      case-ready.yaml の共有領域エントリが kind（req-row-list、adf-covers-declarations）と実在する paths を持ち、対応関係データの paths に列挙した traceability/*.yaml がリポジトリの traceability/*.yaml（policy.yaml を除く）と一致すること（追加漏れ・消失のなし）。IR-056 の violations が 0 件であること。case-open.yaml に共有領域エントリが存在しないこと。反例: エントリの欠落、paths の不存在、policy.yaml の含有、sidecar 列挙の不一致、IR-056 の違反、case-open.yaml への追加を検出した場合は不合格。
  - id: TS-009
    target_item: AG-005
    verification: |
      `src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md`「横断依存検査（case-ready 固有の実行手順）」節と `src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md`「横断依存検査（STEP-5 実行時）」節を本文読取で確認する。Case 差分の追加行のうち `src/common/**` 配下に限定して、`traceability/`、`docs/designs/`、`traceability/policy.yaml`、`.agentdev/extensions/skills/agentdev-workflow-case-ready.yaml` の文字列を grep する。
    pass_criteria: |
      共通本文が「共有領域の定義の解決は case-ready モードのみであり、case-open の STEP-5 は shared_areas を渡さないこと」「kind を持つエントリがない場合は検査入力 JSON を組む前に領域 ID・読取方式（3 種から選択）・対象パス・表示名を利用者へ確認し、確認結果を当該実行の shared_areas へ対応付けること（「共有領域なし」は shared_areas 空）」「実行順序（確認 → shared_areas の構成 → 入力 JSON の組立 → CLI 実行）」「確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込かないこと。継続して使う場合は case-ready の Workflow Extension の context へ定義を追記するよう利用者へ伝えること」を規定すること。workflow が file_paths を和集合で構成する手続きを含まないこと。`src/common/**` 配下の追加行に上記 4 文字列が 0 件であること（`.agentdev/extensions/**` の変更は対象外）。反例: case-open が共有領域を質問する経路、質問項目・順序の規定の欠落、拡張への書込みの規定の欠落、和集合構成手続きの残存、配布共通本文への具体パスの検出を検出した場合は不合格。
  - id: TS-010
    target_item: AG-004
    verification: |
      `docs/designs/commands/case-ready.md`「内部構成」節と `docs/designs/commands/case-open/references/script-invocation.md`「機械工程 script の実行前提の解決（REQ-029-014〜016）」節を本文読取で確認する。`src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md`「横断依存検査（STEP-5 実行時）」節を本文読取で確認する。
    pass_criteria: |
      Design と共通本文が「kind を持つ context エントリを共有領域の定義とし文脈読込の対象から外すこと（kind を持たないエントリは従来どおり文脈として扱う）」「id・paths・purpose・kind の対応付け」「paths は領域の意味に含まれるファイルのみを指定し、領域の意味に含まれないファイルを含むディレクトリを指定しないこと」「確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込まないこと」を規定すること。case-open 側の検出条件の行に「(b) の共有領域検出は case-ready モードのみで実施する」があること。ACT-DESIGN-003〜005 の Design 変更が保存されていること（case-ready.md の ADF-COVERS 宣言と本文、script-invocation.md の本文）。反例: 文脈読込除外の規定の欠落、paths と領域の意味の一致規則の欠落、モード別適用範囲の欠落、Design 変更の未保存を検出した場合は不合格。

realization_actions:
  - id: RA-001
    concern: integrity engine の --rule 入力検証の fail-closed 化（selectRules と cli.ts 引数解析）
    responsibility: |
      src/common/skills/repo-agentdev-integrity/engine/runner.ts の selectRules は、ruleFilter が非 null かつ一致する規則が 0 件の場合に Error を throw する（メッセージは指定 ID と規則レジストリ登録順の選択可能 ID 一覧を含む）。src/common/skills/repo-agentdev-integrity/scripts/cli.ts の parseCliArgs は --rule の値が欠落している場合（直後に別のフラグが続く場合、引数が尽きる場合、空文字列の場合）の 3 通りを検出して Error を throw する（--base-ref の検査は後続フラグを検出しないため、その転記では足りない）。値欠落のエラーメッセージは `--rule` を含む。終了コード 2 は既存の main の catch 経路を用いる。cli.ts のヘッダコメント（フラグ説明と EXIT CODES）を整合させる。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/engine/runner.ts:77-91（selectRules の ruleFilter 非 null 分岐）"
      - "src/common/skills/repo-agentdev-integrity/scripts/cli.ts:74-76（--rule の解析）"
      - "src/common/skills/repo-agentdev-integrity/engine/targeted-gate.ts:535（第 3 引数 null。変更不要）"
    intent: |
      未知 ID 指定と値欠落を検査実行前に終了コード 2 で拒否し、rulesRun 0 の黙示的成功をなくす。cli_utils.ts の共通パーサと checker-execution-contracts Design「CLI 引数の silent skip 禁止」の適用範囲（check_distribution_boundary_cli.ts）は変更しない。既知 ID 指定の挙動と targeted-gate.ts の呼出しは変えない。単体テストは runner-rule-selection.test.ts へ未知 ID で throw するケースを、CLI の spawn テストは既存の spawn 形式（req-id-roundtrip.test.ts 等）に準じて終了コード 2 と stderr の内容を検証するケースを追加する。
    verification_refs: ["TS-001", "TS-002", "TS-003"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: 横断依存検査 engine の報告 kind と registered_rows のファイル単位化
    responsibility: |
      src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_types.ts の SharedAreaDemand に kind: SharedAreaKind を追加する。src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts の detectSharedAreaDemand は読取失敗分岐と通常分岐の両方で area.kind を needs へコピーし、file_results[].registered_rows を当該ファイルから読み取った ID のみ（ファイルごとの Set）にする。demand_cases の判定は領域全体の和集合に基づく現行挙動を維持する。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_types.ts:76-85（SharedAreaDemand）"
      - "src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts:141-189（detectSharedAreaDemand の 2 分岐と registered_rows）"
    intent: |
      報告から領域ごとの読取方式を識別できるようにし、ディレクトリ展開後の報告肥大（領域和集合のファイルごと複写）を解消する。engine は純粋関数のままとし、ファイル I/O と path の解決は CLI 側に置く。SharedAreaKind の値域と shared_area_registration.ts の読取方式は変更しない。
    verification_refs: ["TS-004", "TS-007"]
    source_items: ["AG-003", "AG-006"]
  - id: RA-003
    concern: 横断依存検査 CLI の入力検証とディレクトリ展開
    responsibility: |
      src/common/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts の validateInput は、shared_areas が存在する場合に各要素の kind が SharedAreaKind の 3 種のいずれかであること、file_paths が空でない文字列配列であることを検証し、不正の場合は検査を開始せず fail（終了コード 1）する。main は engine へ渡す前に file_paths のディレクトリ要素を配下の正規ファイル（再帰、symlink を除く、--root 基準の相対 posix 形式、昇順）へ展開する。ディレクトリ要素は末尾のスラッシュを除き、バックスラッシュをスラッシュへ置換したうえで子パスを組む。展開後にファイルが 0 件となるディレクトリ要素が 1 件でもあれば fail する（要素ごとに判定する）。展開はディレクトリ一覧の取得と純粋なパス変換に分け、変換と symlink 除外の判定を一覧を注入した単体テストで検証できる形にする。stat 不能なファイル要素は現行どおり engine の読取失敗（detection_unavailable）として扱う。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts:50-61（validateInput）"
      - "src/common/skills/agentdev-workflow-case-open/scripts/src/inspect_cross_dependencies.ts:80-82（engine への readFile 注入）"
    intent: |
      kind 不正と対象ファイル空を形式エラーとして検査前に拒否し、TypeError による detection_unavailable への迂回をなくす。LLM によるファイル一覧の探索・構成を CLI の決定的な展開へ置き換える。shared_areas 自体の欠落は case-open モードの正当な省略として受理する。終了コード 1 は scripts README「I/O 契約」の形式エラー時の定義に従う。
    verification_refs: ["TS-005", "TS-006"]
    source_items: ["AG-003", "AG-006"]
  - id: RA-004
    concern: 共通本文（skill references と scripts README）の共有領域の解決規則
    responsibility: |
      src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md「横断依存検査（STEP-5 実行時）」節へ、項目「共有領域の定義の解決（case-ready モードのみ。条件 (b) に適用）」を追加する。case-open の STEP-5 は shared_areas を渡さず本項を実行しないこと、kind を持つ context エントリを共有領域の定義とし文脈読込の対象から外すこと（kind を持たないエントリは従来どおり文脈として扱う）、id・paths・purpose・kind の対応付け、paths は領域の意味に含まれるファイルのみを指定すること、kind を持つエントリがない場合は検査入力 JSON を組む前に領域 ID・読取方式（3 種から選択）・対象パス・表示名を利用者へ確認すること（「共有領域なし」は shared_areas 空）、確認で得た定義は当該実行の検査入力としてのみ使用し Workflow Extension へは書き込まないこと（継続して使う場合は case-ready の Workflow Extension の context へ定義を追記するよう利用者へ伝える）、実行順序（確認 → shared_areas の構成 → 入力 JSON の組立 → CLI 実行）、file_paths のディレクトリを CLI が展開することを記す。同節の検出条件の行には「(b) の共有領域検出は case-ready モードのみで実施する」を加える。src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md「横断依存検査（case-ready 固有の実行手順）」節の入力の構成規律の「対応関係領域の file_paths は traceability sidecar と design 対応 inline 宣言ファイルの和集合で構成する。」を「対応関係領域はトレーサビリティ sidecar と design 対応 inline 宣言ファイルから構成される（領域の意味の例。ファイル一覧は拡張の paths から渡す）」へ置き換え、shared_areas を case-ready の Workflow Extension の context（kind を持つエントリ）から case-open references の同節の対応付けに従って構成すること（kind を持つエントリがない場合は同節の利用者確認に従う。workflow はファイル一覧を探索・構成しない）を記す。src/common/skills/agentdev-workflow-case-open/scripts/README.md の I/O 契約と検査入力 JSON の説明へ、報告の condition_b[].kind、file_results[].registered_rows のファイル単位、kind 不正・file_paths 空・展開後 0 件の形式エラー（終了コード 1）、ディレクトリ展開（正規化・symlink 除外・要素ごとの 0 件判定）を記載し、kind 表の adf-covers-declarations 行へ「`- REQ-NNN-MMM` 形式の箇条書き行を役割キーの文脈によらず受理する。対応宣言以外の箇条書き登録（検証層ポリシー等）を含むファイルを当該領域に含めないこと」を追記する。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md:111-122（横断依存検査（STEP-5 実行時）節。:113 は case-ready の委譲指示、:118 は検出条件の行）"
      - "src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md:37（入力の構成規律の和集合の手続き）"
      - "src/common/skills/agentdev-workflow-case-open/scripts/README.md:26-31（I/O 契約）、:73-79（kind の表）、:162-164（検証専用経路）"
    intent: |
      配布共通の本文にプロジェクト固有の具体パスを書かない。確認で得た定義は拡張へ書き込まず、継続利用の場合は case-ready の Workflow Extension の context への追記を利用者へ伝える（Q1 (a)、CR-007）。case-open の STEP-5 は現行どおり同一パス重複のみを検出し、共有領域の検出を追加せず、利用者へ共有領域を質問する経路を開かない（case-open は対話を要しない工程）。
    verification_refs: ["TS-009", "TS-010"]
    source_items: ["AG-004", "AG-005", "AG-006"]
  - id: RA-005
    concern: 本リポジトリの case-ready の Workflow Extension への共有領域の定義の追加
    responsibility: |
      .agentdev/extensions/skills/agentdev-workflow-case-ready.yaml の context へ、kind を持つエントリを 2 つ追加する。id: shared-area-traceability-policy（paths: traceability/policy.yaml、kind: req-row-list、purpose: 横断依存検査の共有領域（トレーサビリティポリシー））と、id: shared-area-correspondence-data（paths: traceability/*.yaml のうち policy.yaml を除く 80 ファイルの明示列挙と docs/designs/、kind: adf-covers-declarations、purpose: 横断依存検査の共有領域（対応関係データ。トレーサビリティ sidecar と Design の inline 対応宣言））。sidecar はディレクトリで指定しない（policy.yaml は検証層の宣言ファイルであり、adf-covers-declarations の読取で sidecar と同一に受理されて、対応宣言を持たない 95 行が登録済みとなるため。CR-006）。列挙は実現時に決定的な一覧（traceability/*.yaml から policy.yaml を除く）から一度だけ書き、以降の sidecar 追加時には拡張へ 1 行を追加する（追加漏れは RA-006 の producer 側テストが検出する。scripts/self/ 配下は pre-push の対象外のため、sidecar 追加時には明示的に実行する）。フィールドの並びは既存エントリ（id、paths、purpose）に kind を続ける。
    ownership_hints:
      - ".agentdev/extensions/skills/agentdev-workflow-case-ready.yaml:5-13（context エントリ）"
      - ".agentdev/extensions/skills/agentdev-workflow-case-open.yaml（変更不要。case-open の STEP-5 は shared_areas を消費しない）"
    intent: |
      本リポジトリの共有領域の定義を拡張へ永続化し、workflow が file_paths を実行時に探索・構成しないようにする（paths は拡張からそのまま渡す）。paths にディレクトリを置けることは checker の実在検査（context-paths-existence）と整合する。paths は領域の意味に含まれるファイルのみとし、領域の意味に含まれないファイルを含むディレクトリは指定しない。extensions の checker と context のスキーマは変更しない。
    verification_refs: ["TS-008", "TS-007"]
    source_items: ["AG-004"]
  - id: RA-006
    concern: 横断依存検査の engine と CLI の回帰テスト
    responsibility: |
      producer 側検証スイートへ、(1) 読取成功・読取失敗の両分岐で condition_b[].kind が出力されること、(2) file_results[].registered_rows がファイル単位であること、(3) kind 欠落・kind 不正・file_paths 欠落・空配列・空ディレクトリが終了コード 1 で拒否されること、(4) shared_areas 欠落の case-open モード入力が受理されること、(5) ディレクトリが再帰・相対 posix・昇順で展開されること（末尾スラッシュ付き・バックスラッシュ区切りのディレクトリ要素を含む）、(6) 一覧を注入した展開関数の単体テストで symlink が除外されること、(7) 本リポジトリの実データで policy.yaml のみに存在する行（REQ-004-011）が対応関係データの領域で未登録行として検出されること、(8) 拡張の対応関係データの paths に列挙した traceability/*.yaml の集合がリポジトリの traceability/*.yaml（policy.yaml を除く）と一致すること、を追加する。engine の単体テストは scripts/self/case-intake-cross-inspection/cross_dependency_inspection.test.ts へ、CLI の spawn テストは scripts/self/case-intake-cross-inspection/batch_2026_09_15.test.ts の spawn 形式に従い、ディレクトリ要素の正規化は src/common/skills/agentdev-workflow-case-open/scripts/tests/inspect-cross-dependencies-path.test.ts（resolvePathArgument の単体テスト）へ追加する。
    ownership_hints:
      - "scripts/self/case-intake-cross-inspection/cross_dependency_inspection.test.ts（横断依存検査 engine の単体テスト。実データの fixture を置く producer 側の非配布領域）"
      - "scripts/self/case-intake-cross-inspection/batch_2026_09_15.test.ts:82-103（CLI の spawn 形式）"
      - "src/common/skills/agentdev-workflow-case-open/scripts/tests/inspect-cross-dependencies-path.test.ts（resolvePathArgument の純粋単体テスト。CLI を spawn しない）"
    intent: |
      期待値は入力の宣言から導出し、修正後の実装の出力から逆算しない。タイミング依存のない決定的なテストとする。
    verification_refs: ["TS-004", "TS-005", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-003", "AG-006"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0378
    source_item: 2026-12-07-cli-rule-requires-ir-id-unknown-logical-name-rulesrun-zero.md
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-001・AG-002 が対応する。cli.ts --rule に未知の ID を渡した際に rulesRun 0 で成功扱いになる挙動を、selectRules の throw と --rule 値欠落の拒否（終了コード 2）で解消する。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/cli.ts
      section: "--rule の解析（:74-76）と終了コード判定（:341）"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0368
    source_item: T7（Epic #4536 AG-009: 横断依存検査の報告 JSON の kind 欠落・共有領域定義の非永続化）
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |
      AG-003〜AG-006 が対応する。報告の需要報告へ kind を含め、共有領域の定義を case-ready の Workflow Extension の context へ永続化し、kind 不正と対象ファイル空を形式エラーで拒否する。
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_types.ts
      section: "SharedAreaDemand（:76-85）と CrossDependencyInspectionReport（:100-121）"
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - target_file: docs/requirements/REQ-010.md
    target_content_sha256: 1b941ef90b8677088201796e525f0ec90056a122ec95b9617fd468f998cee771
    check_scope: { heading: "## 要件", start_line: 17, end_line: 55 }
    execution_conditions: { operation: append, old_text_sha256: null, new_text_sha256: 4d33c15ef3273a8ab0d89d8f850c954fd0f54c9f2dd064f0e24357e5a5503198, expected_old_count: null }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: target section only }
    checks_summary: { pre: { count: 2, all_ok: true }, post: { count: 2, all_ok: true } }
    diff_compact: { changed_lines_count: 4, added: 4, removed: 0 }
    executed_at: 2026-12-30T20:11:06.647Z
    action_id: ACT-REQ-001
  - target_file: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_content_sha256: 4ca232e41a3ac5dbd66402e143fd3ec0a6136054e9bbb1e659e1e54ebfc4b6da
    check_scope: { heading: "## 差分実行・自動起票ランナー", start_line: 47, end_line: 57 }
    execution_conditions: { operation: append, old_text_sha256: null, new_text_sha256: fd6b63c78570519388b82083e357de881ecb8d41b4f2817a0f166331ca6fa503, expected_old_count: null }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: target section only }
    checks_summary: { pre: { count: 2, all_ok: true }, post: { count: 2, all_ok: true } }
    diff_compact: { changed_lines_count: 11, added: 11, removed: 0 }
    executed_at: 2026-12-30T20:11:06.736Z
    action_id: ACT-DESIGN-001
  - target_file: docs/requirements/REQ-061.md
    target_content_sha256: 8044c81fc32cc62c4919918eede6e3e20dc39ebdc3d5025d3770fb365ec3a7d3
    check_scope: { heading: "## 要件", start_line: 16, end_line: 75 }
    execution_conditions: { operation: append, old_text_sha256: null, new_text_sha256: 916b11ff7662bc0a8df24ffb0861b14a5bc4762b6c6c95459e90c50cf8e3487c, expected_old_count: null }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: target section only }
    checks_summary: { pre: { count: 2, all_ok: true }, post: { count: 2, all_ok: true } }
    diff_compact: { changed_lines_count: 4, added: 4, removed: 0 }
    executed_at: 2026-12-30T20:11:06.822Z
    action_id: ACT-REQ-002
  - target_file: docs/designs/commands/case-ready.md
    target_content_sha256: 2b0ce26636905357b013a36020046caed3ebf0589e33cf7e84a59ef885f96fa2
    check_scope: { heading: "## 内部構成", start_line: 35, end_line: 47 }
    execution_conditions: { operation: replace, old_text_sha256: 37f04cca5f67222fbda993a086a2bacfbf7cad22ffd8e108bd159e8bb0785d13, new_text_sha256: 01e30cbf825270fa5d3ef80739dd65a15f42014cb7825658c2d4a5d9f78e5072, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: target section only }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T20:11:06.915Z
    action_id: ACT-DESIGN-003
  - target_file: docs/designs/commands/case-open/references/script-invocation.md
    target_content_sha256: dfc5b6ebb4f724afc80bf299ba71a60bf4d67b7bf7c5265537a8ba37440ca82c
    check_scope: { heading: "#### 機械工程 script の実行前提の解決（REQ-029-014〜016）", start_line: 37, end_line: 45 }
    execution_conditions: { operation: append, old_text_sha256: null, new_text_sha256: b19917c5b945c38e4c86af7ee8d31d34ed0c5f158bbe812f04f23bc14d06dc4d, expected_old_count: null }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: target section only }
    checks_summary: { pre: { count: 2, all_ok: true }, post: { count: 2, all_ok: true } }
    diff_compact: { changed_lines_count: 3, added: 3, removed: 0 }
    executed_at: 2026-12-30T20:11:06.995Z
    action_id: ACT-DESIGN-005

case_open_hints:
  epic_needed: false
  decomposition: |
    2 つの OU は主題・対象 REQ・理由が異なり、依存と共通の変更ファイルがない。OU-001（RU-0378: REQ-010 へ 3 行追加 + integrity Design 1 節と宣言 1 行、実現面は runner.ts と cli.ts とそのテスト）と OU-002（RU-0368: REQ-061 へ 3 行追加 + case-ready Design 1 行と宣言 1 行 + case-open Design references 1 節、実現面は engine・CLI・README・references 2 件・case-ready の拡張 yaml とそのテスト）をそれぞれ独立の Standard Case（単独 Issue）として構成し、Epic は構成しない。TS-001〜003 は OU-001 の Case、TS-004〜010 は OU-002 の Case が担当する。scale は両 OU とも standard（単一の関心、各編集は数行、PR 肥大化のリスクなし。OU-002 は影響ファイル数が 10 を超えるが個々の変更は小さく、Epic 構成の利益がない）。監督確認済み（2026-12-31、意図と一致、差し戻しなし）。
  wave_hints:
    - "Wave 1: OU-001（RU-0378）と OU-002（RU-0368）は相互に依存せず並行実行可能。"
```

# summary

RU-0378（integrity engine の cli.ts --rule 入力検証）と RU-0368（横断依存検査の報告 kind と共有領域定義の永続化）を 1 回の req-define で要件展開した下書きである。RU-0378 は REQ-010 へ 3 行（ACT-REQ-001）と integrity Design の「差分実行・自動起票ランナー」節への追記（ACT-DESIGN-001〜002）で、--rule の未知 ID 指定と値欠落を検査を実行せず終了コード 2 で拒否する。RU-0368 は REQ-061 へ 3 行（ACT-REQ-002）と case-ready Design の横断依存検査の行の更新、case-open Design references の「機械工程 script の実行前提の解決」節への追記（ACT-DESIGN-003〜005）で、報告の需要報告に kind を含め、共有領域の定義を case-ready の Workflow Extension の context から解決する。実現面（RA-001〜006）は runner.ts、cli.ts、cross_dependency_types.ts、cross_dependency_engine.ts、inspect_cross_dependencies.ts、scripts README、references 2 件、case-ready の拡張 yaml とそのテストである。監督の確定方針（2026-12-30 利用者合意）を CR-001〜002 に反映した。work_type は bugfix、scale は standard。Decision は新設しない。未解決質問 Q1（利用者へ確認した共有領域定義の拡張への追記要否）は監督の回答（2026-12-31）により解消した（CR-007）。利用者へ確認して得た共有領域の定義は当該実行の検査入力としてのみ使用し、Workflow Extension へは書き込まない。実行側の設計判断と 2 Case 構成は監督確認済みである。未解決事項はなく auto_ready は true である。
