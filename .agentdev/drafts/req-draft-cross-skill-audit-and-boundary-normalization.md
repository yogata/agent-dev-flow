---
draft_type: req_draft
topic_slug: cross-skill-audit-and-boundary-normalization
status: draft
created_at: 2026-12-19T00:27:03+09:00
source_rus:
  - RU-0351
---

# draft-data

```yaml
work_type: maintenance
scale: large

summary: |
  RU-0351 の要件定義。機械検査では検出できない意味的な欠落・矛盾の全領域横断監査是正と、配布スキル内に混入した ADF 固有の変更履歴・廃止理由・保留記録の除去（F-07）を 2 つの新規 REQ（OU）として確定する。要件行欠番の記録は採番管理 Design の欠番レジストリ（最小現行姿）へ移設し、REQ-129-005 の受け入れ条件は 7 行への限定文言へ更新する。監査記録（修正不要対象の確認範囲・根拠を含む）は Case Issue の SSoT コメントへ記録する。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      配布領域（共通原本 src/common/ の command・skill・tool・guard 配下と、ホスト接続領域 src/opencode・src/senpi・src/codex・src/antigravity。テスト配置と Local 実装を除く）から、AgentDevFlow 本体固有の変更履歴・取消理由・一時的な判断や保留の記述を除去する。既知の該当箇所は agentdev-req-file-manager の参照文書「要件行の既知欠番の記録」の表（8 行）と、それに付随する暫定根拠・再評価条件の記述である。
  - id: AG-002
    content: |
      REQ-129-005 が求める要件行欠番の記録（既知 8 件: 親REQ番号 101 行 005、010 行 011・059、059 行 002・003、061 行 037、117 行 011、123 行 004）を、正規の採番管理文書 docs/designs/foundations/numbering-policy.md の欠番レジストリへ移設する。レジストリは親REQ番号・欠番行番号・引き継ぎ先の行の所在のみを記録し、取消理由・日付・一時的な判断や保留の記録は移さない。配布スキル側の表と再評価条件の文章は完全に除く。取り消しの経緯は Git 履歴が唯一の原本とする。
  - id: AG-003
    content: |
      REQ-129-005 の受け入れ条件「欠番の記録に 7 件があり」を、索引類自動生成の除去で取り消した 7 行へ限定する文言へ更新する。8 行目（親REQ番号 101 行 005）は 2026-10-05 追加の先行変更由来であり REQ-129 の変更由来ではないため、要件本文は変更せず受け入れ条件の文言のみを整合させる。
  - id: AG-004
    content: |
      実行コア 7 スキルのうち case-auto・case-run・case-close・git-worktree の 4 スキル（RU-0350 が機能意味論の横断整合を完了済み）以外の全領域を 10 監査観点（要件に対する実装欠落、要件自体の誤り・曖昧さ、同一事項に対する異なる指示、実行不能な手順、入出力契約の不一致、廃止済み構成への依存、必須処理と任意処理の混同、停止・再開条件の欠落、配布先で成立しない参照、開発用情報・変更履歴の混入）で横断監査し、検出事項を是正または処分する。RU 本文の領域列挙を優先し、開発準備 3 スキル（case-open・case-ready・case-revise）を監査対象に含める。修正不要と判定した対象を含む監査記録（確認範囲・根拠・再実行可能な確認手段）は Case Issue の SSoT コメントへ記録する。
  - id: AG-005
    content: |
      要件・Decision・Design 側に検出された事項は再合意を要する Definition 変更であるため、監査の処分は修正と報告に分離する（報告、追跡 Issue 化、対象外の記録として監査記録へ記録）。文言を固定するテストに触れる修正は文書とテストを一体として取り扱い、単独の文書修正を行わない（RU-0352 へ回すか、監督への確認による）。
  - id: AG-006
    content: |
      要件の保存単位は 2 REQ（OU）とし、RU の決定的受け入れ条件を漏れなく割り当てる（条件 1 は横断監査是正 REQ、条件 2 は配布境界と欠番記録の正規化 REQ、条件 3 は両 REQ の完了条件）。横断監査 OU は配布境界と欠番記録の正規化 OU に依存する。横断監査 Case は単一 Issue とし、領域族順（要件定義→開発準備→継続的改善→診断→工程駆動→共通能力→導入・移行・ホスト層）の Wave 参考情報を付ける。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: create
    target: new:distribution-boundary-and-gap-registry-normalization
    source_items: ["AG-001", "AG-002", "AG-003"]
    content: |
      <!-- ADF-COVERS(design): REQ-{NNNN}-001, REQ-{NNNN}-002, REQ-{NNNN}-003, REQ-{NNNN}-004, REQ-{NNNN}-005（配布境界と欠番記録の正規化の到達状態と構造判断面。実装の構成、除去と移設の実行順序、実行単位の構成は本 REQ の記録と case_open_hints が保持する。REQ-116 型の covers 宣言） -->

      ## 目的

      AgentDevFlow 本体固有の変更履歴、取消理由、一時的な判断や保留の記述が配布スキルの参照文書に混入している状態を解消し、要件行欠番の記録を本体リポジトリの正規の採番管理文書が所有する状態を定める。既知の該当箇所は agentdev-req-file-manager の参照文書「要件行の既知欠番の記録」の表と、それに付随する暫定根拠・再評価条件の記述である。
      配布成果物が ADF 固有の契約と境界のみを保持する恒常的な責務は REQ-002-049 が、リポジトリ内文書に過去の経緯・保留記録を書かない恒常的な制約は AGENTS.md 最上位制約 9 と REQ-001-014 が、配布対象 Markdown の参照の解決は REQ-130-003 が、欠番の記録と識別子再利用禁止の要求は REQ-129-005 がそれぞれ既に定め、本 REQ はそれらの状態を再定義しない。本 REQ は配布物からの除去と記録の移設の到達状態を所有する。
      配布境界の機械検査（push 前検証）では日付や保留記録の混入を検出できない経路であったため、再発防止の機械検査は新設せず、一回限りの機械検索による確認とする。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-{NNNN}-001 | 配布領域（共通原本 src/common/ の command・skill・tool・guard 配下と、ホスト接続領域 src/opencode・src/senpi・src/codex・src/antigravity）に、AgentDevFlow 本体固有の変更履歴、取消理由、一時的な判断や保留の記述が存在しないこと | 対象範囲の検索（ISO 形式の日付表現、「保留中判断」「暫定根拠」のパターン）で検出した行をすべて分類した結果、AgentDevFlow 本体固有の変更履歴、取消理由、一時的な判断や保留の記述に該当する行が 0 件であること。履歴に該当しない行（見本の値、書式の説明、エラーの文言の例、データファイルを生成した日時など）は該当しない理由を検証の記録に残すこと（src 配下の tests 配下、tools の Local 実装、ADF-COVERS 宣言の行は計上対象外とする。docs/ 側は本行の対象外とする） | TS-001, TS-004 |
      | REQ-{NNNN}-002 | 要件行の既知欠番の記録を、正規の採番管理文書（docs/designs/foundations/numbering-policy.md）の欠番レジストリが所有すること。レジストリは親REQ番号、欠番行番号、引き継ぎ先の行の所在のみを記録し、取消理由・日付・一時的な判断や保留の記述と、要件行 ID の複合表記を含まないこと。REQ-129-005 が求める欠番の記録が当該レジストリで満たされること | 採番管理 Design に欠番レジストリが存在し、既知の 8 件（親REQ番号 101・010・059・061・117・123 の各行）が構成要素単位で記録されていること。レジストリに取消理由・日付・保留を示す語と要件行 ID の複合表記が 0 件であること。トレーサビリティ検査の検出結果に変更起因の増分がないこと | TS-002, TS-003 |
      | REQ-{NNNN}-003 | 配布スキル側の行欠番の規律が、識別子の構成要素と各リポジトリの採番規律への名レベル参照のみで構成されること。行を取り消す変更が、当該リポジトリの採番規律が定める記録先へ同一変更で欠番を追記する手順を、配布スキルの参照文書が名レベルで案内すること。参照文書間の節参照と表名参照が、すべて実在する節へ解決すること | 配布対象 Markdown の参照（節名による参照を含む）で解決しないものが 0 件であること。配布スキルの参照文書を調査した結果、AgentDevFlow 本体固有の識別子・具体値に該当する行が 0 件であること（見本の値、書式の説明は該当せず、該当しない理由は検証の記録に残す） | TS-001, TS-003 |
      | REQ-{NNNN}-004 | REQ-129-005 の受け入れ条件が、レジストリの移設後も一意に再検証できる文言であること | REQ-129-005 の受け入れ条件の変更が「7 件」を索引類自動生成の除去で取り消した行へ限定する文言のみであり、同 REQ の要件本文が変更されていないこと | TS-005 |
      | REQ-{NNNN}-005 | 変更の完了後、全量整合性検査、検証エンジンのテストスイート、push 前検証がすべて終了コード 0 で合格すること | 列挙した各検証が終了コード 0 で完了すること | TS-004 |

      ## 適用範囲

      - 対象: agentdev-req-file-manager の参照文書を含む全配布領域（共通原本 src/common/ とホスト接続領域）の本体固有記録の調査と除去。採番管理 Design の欠番レジストリ契約の新設と保持体規定の適用範囲明確化。REQ-129-005 の受け入れ条件の文言整合。トレーサビリティ宣言（sidecar の implementation 宣言の付け替え）。兄弟参照文書（restructure-operations.md 等）の文言調整。
      - 対象外: 恒常的な責務境界と参照解決の規定（REQ-002-047〜049、REQ-001-014、REQ-130-003）。REQ-129-005 の要求内容の再定義。再発防止の機械検査の統合と横断回帰検証（RU-0352）。実行コア 7 スキルの機能意味論（RU-0350）。10 観点横断監査の実施（「全ワークフロー・スキル横断監査是正」の REQ が担当）。履歴記録領域（docs/reports、.agentdev/backlog）。docs 側索引文書（docs/decisions/INDEX.md 等）の欠番記述の整理。
  - id: ACT-REQ-002
    artifact: req
    operation: create
    target: new:cross-workflow-skill-audit
    source_items: ["AG-004", "AG-005", "AG-006"]
    content: |
      <!-- ADF-COVERS(design): REQ-{NNNN}-001, REQ-{NNNN}-002, REQ-{NNNN}-003（全ワークフロー・スキル横断監査是正の到達状態と構造判断面。実装の構成、監査の実行順序、実行単位の構成は本 REQ の記録と case_open_hints が保持する。REQ-116 型の covers 宣言） -->

      ## 目的

      機械検査では検出できない意味的な欠落・矛盾を、全ワークフロー・スキル・コマンド・ホスト固有層（RU-0350 が機能意味論の横断整合を完了した case-auto・case-run・case-close・git-worktree を除く）について 10 監査観点で横断監査し、検出事項を是正または処分した到達状態を定める。監査は「配布境界と欠番記録の正規化」の完了後の状態を検証対象に含める。
      恒常的な診断能力と観点体系は REQ-036 が、docs-check 自己監査は REQ-010 が、トレーサビリティ検査と配布境界の機械検査は既存の整合性検査が所有し、本 REQ はそれらの恒常的な状態を再定義しない。本 REQ は一回性の監査と是正の到達状態を所有する。
      要件、Decision、Design 側に検出された事項は再合意を要する Definition 変更であるため、監査の処分は修正と報告に分離する（報告、追跡 Issue 化、対象外の記録）。文言を固定するテストに触れる修正は文書とテストを一体として取り扱い、単独の文書修正を行わない。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-{NNNN}-001 | 10 監査観点（要件に対する実装欠落、要件自体の誤り・曖昧さ、同一事項に対する異なる指示、実行不能な手順、入出力契約の不一致、廃止済み構成への依存、必須処理と任意処理の混同、停止・再開条件の欠落、配布先で成立しない参照、開発用情報・変更履歴の混入）の監査が、適用範囲に列挙する対象全領域について完了し、検出された実装欠落・矛盾・実行不能手順・参照不能・廃止構成依存が是正または処分済みであること。監査は要件・Decision から Design、Command、Workflow Skill、Capability Skill、Reference、Template、Script、Custom Tool、Tests への接続に沿って実施すること | 監査記録に全対象領域と全観点の監査結果が存在し、検出事項がすべて是正または処分（報告・追跡 Issue 化・対象外の記録）済みであり、要件・Decision・Design 側の検出が処分として分離記録されていること | TS-006 |
      | REQ-{NNNN}-002 | 修正不要と判定した対象を含む全監査対象について、確認した範囲と修正不要とした根拠、および再実行可能な確認手段（実行 cwd と実行コマンド列を含む）が、監査記録として Case Issue の SSoT コメントに記録されていること | SSoT コメントに全対象領域×10 観点の監査記録が存在し、修正不要対象ごとに確認範囲・根拠・確認手段が記載され、未監査の対象領域と観点が 0 件であること | TS-006 |
      | REQ-{NNNN}-003 | 是正が REQ-125-027、REQ-125-029、REQ-125-030 と REQ-130-001〜004 が定める到達状態を崩さないこと。監査に由来する修正の完了後、全量整合性検査、検証エンジンのテストスイート、push 前検証がすべて終了コード 0 で合格すること | 列挙した各検証が終了コード 0 で完了し、REQ-125 と REQ-130 の到達状態に関する検出が 0 件であること | TS-007 |

      ## 適用範囲

      - 対象: 要件定義系（agentdev-workflow-req-define、各種 file-manager スキル）、開発準備系（agentdev-workflow-case-open、case-ready、case-revise）、継続的改善系（agentdev-workflow-backlog-auto、intake-promote、learning-promote）、診断系（agentdev-workflow-inspect-docs、artifact-validation、artifact-semantics）、工程駆動系（phase 系 5 スキル、phase-theme-collaboration）、共通能力系（lifecycle、templates、traceability、adopted-conventions、authoring、epic-tracker、project-extensions 等）、導入・移行・ホスト層（migrate、skill-resolution、src/common/commands/agentdev/ 配下全ファイル、src/antigravity、src/codex、src/senpi、src/opencode）の配布 Skill・Command・Reference・Template・Script・Custom Tool・Tests と、それらの要件・Decision・Design との接続。監査記録の Case Issue の SSoT コメントへの記録。
      - 対象外: agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree（RU-0350 が機能意味論の横断整合を完了済みであり、文章・参照の是正は REQ-130 と「配布境界と欠番記録の正規化」が担当）。RU-0350 が確定した Design を変更する必要がある指摘は修正せず報告に処分する。ワークフローの抜本的再設計、汎用実行エンジンの導入、公開 Command 体系の変更。再発防止の機械検査の統合と横断回帰検証、文言を固定するテストに触れる是正（RU-0352。文書とテストを一体として扱う）。恒常的な診断能力と観点体系の規定（REQ-036、REQ-010）。品質ゲート・独立検証・承認境界の緩和。履歴記録領域（docs/reports、.agentdev/backlog）。
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-129.md
    target_area: "## 要件"
    source_items: ["AG-003"]
    content: |
      REQ-129-005 の受け入れ条件セル（「## 要件」表内の 1 箇所）の置換。
      旧文: 欠番の記録に 7 件があり
      新文: 欠番の記録に索引類自動生成の除去で取り消した 7 行の欠番が含まれており
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/foundations/numbering-policy.md
    target_area: "### 廃止時の扱い"
    source_items: ["AG-002"]
    content: |
      「### 廃止時の扱い」節の保持体規定文（1 箇所）の置換。
      旧文: 廃止識別子の保持のための tombstone ファイル等、現行実定義以外の保持体は用いない。
      新文: 廃止識別子の再利用禁止の担保または履歴保存を目的とする tombstone ファイル等、現行実定義以外の保持体は設けない。要件行 ID の既知欠番の現状態の記録は「要件行の欠番の記録」節が担い、本項の保持体には該当しない。
  - id: ACT-DESIGN-002
    artifact: design
    operation: append
    target: docs/designs/foundations/numbering-policy.md
    target_area: "### 廃止時の扱い"
    source_items: ["AG-002"]
    content: |
      「### 廃止時の扱い」節の末尾（次節「### 採番ミスの是正」の前）への新節の追加。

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
      | 117 | 011 | なし |
      | 123 | 004 | 同一親の行 006 |

conflict_resolutions:
  - id: CR-001
    conflict: 採番管理 Design の保持体規定（廃止識別子の保持のための tombstone ファイル等、現行実定義以外の保持体を用いない）と、欠番レジストリを同 Design へ新設することの緊張
    resolution: 保持体規定の目的を「再利用禁止の担保または履歴保存」へ限定し、レジストリを REQ-129-005 が要求する現状態の記録として新節へ位置づける。ファイル単位の識別子は従来どおり保持体を設けない。根拠は DEC-013 の IR tombstone 禁止（履歴保存目的）が源流であり、レジストリは採番の担保でも履歴保存でもないこと（アーキテクチャ助言の確定事項）。
  - id: CR-002
    conflict: REQ-129-005 の受け入れ条件「欠番の記録に 7 件があり」と現行の欠番表の 8 行（親REQ番号 101 行 005 は 2026-10-05 追加の先行変更由来で REQ-129 の変更由来ではない）の不整合
    resolution: 受け入れ条件を索引類自動生成の除去で取り消した 7 行へ限定する文言へ更新し、要件本文は変更しない（利用者から委任を受けた監督が代理で回答した判断に基づく提案）。
  - id: CR-003
    conflict: RU 本文の「実行コア 7 スキル以外の全領域」注記と、領域列挙が開発準備 3 スキル（case-open・case-ready・case-revise）を含むことの齟齬
    resolution: RU 本文の領域列挙を優先し、開発準備 3 スキルを監査対象に含める。除外は case-auto・case-run・case-close・git-worktree の 4 スキル（RU-0350 が機能意味論の横断整合を完了済み）とする（利用者から委任を受けた監督が代理で回答した判断）。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0351
    target_req: new:distribution-boundary-and-gap-registry-normalization
    operation: create
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0351
    target_req: new:cross-workflow-skill-audit
    operation: create
    scale: large
    depends_on: ["OU-001"]
    recommended_order: 2
    issue_policy: single

result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      対象配布領域（src/common/commands、src/common/skills、src/common/tools〔Local 実装を除く〕、src/common/guards、src/opencode、src/senpi、src/codex、src/antigravity）を rg で検索する。パターンは ISO 日付表現、「保留中判断」、「暫定根拠」。計上対象外は src 配下の tests 配下、tools の Local 実装、ADF-COVERS 宣言の行、docs/ 側（本検証の対象外とする解釈注記）。検索は検出候補を挙げる手段であり、検出した行をすべて分類して AgentDevFlow 本体固有の変更履歴、取消理由、一時的な判断や保留の記述への該当を判定する。修正対象列挙は本検索の分類結果から導出する。
    pass_criteria: |
      検出した行をすべて分類した結果、AgentDevFlow 本体固有の変更履歴、取消理由、一時的な判断や保留の記述に該当する行が 0 件であること。該当しないと分類した行は、その理由（見本の値、書式の説明、エラーの文言の例、データファイルを生成した日時など）を検証の記録に残すこと
  - id: TS-002
    target_item: AG-002
    verification: |
      docs/designs/foundations/numbering-policy.md の「要件行の欠番の記録」節を読み取り、表の行数と各列の値を確認する。あわせて当該節の範囲を rg で検索する（パターン: ISO 日付表現、「保留中判断」、「暫定根拠」、「REQ-」に続く数値）。
    pass_criteria: |
      欠番レジストリが存在し、既知の 8 件（親REQ番号 101・010・059・061・117・123 の各行）が構成要素単位（親REQ番号、欠番行番号、引き継ぎ先の行の所在）で記録されていること。当該節に ISO 日付表現・保留語・複合 ID 表記が 0 件であること
  - id: TS-003
    target_item: AG-002
    verification: |
      トレーサビリティ check を実行し、missing-design、missing-implementation、missing-verification、policy-invalid の件数を確認する。あわせて配布対象 Markdown の参照解消検査（REQ-130-003 の検証手段と同種の全件検査）を実施する。
    pass_criteria: |
      policy-invalid が 0 件であり、missing 系の件数が増減理由型の内訳（基準時点の件数 + 新規 REQ 行 8 行に対応する covers 宣言と sidecar 登録による解消 + numbering-and-validation.md の REQ-129-005 宣言の付け替え）と整合し、変更起因の増分がないこと。解決しない参照が 0 件であること
  - id: TS-004
    target_item: AG-001
    verification: |
      全量整合性検査、bun test（検証エンジンのテストスイート）、push 前検証を実行する。
    pass_criteria: |
      列挙した各検証が終了コード 0 で完了すること
  - id: TS-005
    target_item: AG-003
    verification: |
      docs/requirements/REQ-129.md の変更差分を確認する。
    pass_criteria: |
      REQ-129-005 の受け入れ条件の変更が「7 件」を索引類自動生成の除去で取り消した行へ限定する文言の置換のみであり、同 REQ の要件本文（要件列の要件部分）に差分がなく、変更箇所が 1 箇所であること
  - id: TS-006
    target_item: AG-004
    verification: |
      横断監査 Case の Issue の SSoT コメントを読み取り、監査記録の網羅性を確認する。
    pass_criteria: |
      対象 7 領域族×10 観点の監査記録が存在し、修正不要対象ごとに確認範囲・根拠・再実行可能な確認手段（実行 cwd と実行コマンド列を含む）が記載され、未監査の対象領域と観点が 0 件であること。検出事項がすべて是正または処分（報告・追跡 Issue 化・対象外の記録）済みであり、要件・Decision・Design 側の検出が処分として分離記録されていること
  - id: TS-007
    target_item: AG-004
    verification: |
      全量整合性検査（REQ-125-027、REQ-125-029、REQ-125-030 と REQ-130-001〜004 の到達状態の検出を含む）、bun test、push 前検証を実行する。
    pass_criteria: |
      列挙した各検証が終了コード 0 で完了し、REQ-125 と REQ-130 の到達状態に関する検出が 0 件であること

realization_actions:
  - id: RA-001
    concern: 配布スキル参照文書から本体固有の欠番表と暫定記述の除去
    responsibility: agentdev-req-file-manager の参照文書 numbering-and-validation.md の「要件行の既知欠番の記録」節を、識別子の構成要素と各リポジトリの採番規律への名レベル参照のみで構成される規律へ置き換える
    ownership_hints:
      - src/common/skills/agentdev-req-file-manager/references/numbering-and-validation.md
    intent: AGENTS.md 最上位制約 10（配布物ゼロ汚染）と REQ-002-049 への準拠。同ファイルの producer 保持宣言（具体値は producer 側リポジトリが保持する）の実現
    verification_refs: ["TS-001", "TS-003"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: 兄弟参照文書の表名・節参照の調整
    responsibility: restructure-operations.md の「欠番記録表」「要件行の既知欠番の記録」への参照（3 箇所）と理由の記載義務を、新しい規律と記録先に解決する文言へ調整する
    ownership_hints:
      - src/common/skills/agentdev-req-file-manager/references/restructure-operations.md
    intent: REQ-130-003（参照解消）の維持と、理由の記載義務の除去（最小現行姿のレジストリと整合）
    verification_refs: ["TS-001", "TS-003"]
    source_items: ["AG-002"]
  - id: RA-003
    concern: トレーサビリティ宣言の付け替え
    responsibility: traceability/req-129-index-generator-removal.yaml において、numbering-and-validation.md の implementation 宣言から REQ-129-005 を削除（REQ-130-003 は保持）し、docs/designs/foundations/numbering-policy.md へ REQ-129-005 を登録する
    ownership_hints:
      - traceability/req-129-index-generator-removal.yaml
    intent: 記録の実装体の移設に伴う宣言の現行化（REQ-128-004 の対応保全と同型）
    verification_refs: ["TS-003"]
    source_items: ["AG-002"]
  - id: RA-004
    concern: 全配布領域の本体固有記録の全件調査と除去
    responsibility: src/common/ と各ホスト接続領域の全配布領域を対象に、ISO 日付表現・保留語・本体固有識別子の全件調査を行い、検出箇所を除去する
    ownership_hints:
      - src/common/commands
      - src/common/skills
      - src/common/tools
      - src/common/guards
      - src/antigravity
      - src/codex
      - src/senpi
      - src/opencode
    intent: RU の決定的受け入れ条件 2（配布領域への ADF 固有記録の残存ゼロ）
    verification_refs: ["TS-001"]
    source_items: ["AG-001"]
  - id: RA-005
    concern: 10 観点横断監査の実行
    responsibility: 対象 7 領域族を領域族順（要件定義→開発準備→継続的改善→診断→工程駆動→共通能力→導入・移行・ホスト層）に監査し、監査記録（修正不要対象の確認範囲・根拠・再実行可能な確認手段を含む）を Case Issue の SSoT コメントへ記録する。要件・Decision・Design 側の検出は処分（報告・追跡 Issue 化・対象外）へ分離する
    ownership_hints:
      - 横断監査 Case の Issue
    intent: RU の決定的受け入れ条件 1（10 観点の監査完了と是正・監査記録）
    verification_refs: ["TS-006"]
    source_items: ["AG-004", "AG-005"]
  - id: RA-006
    concern: 監査検出事項の是正
    responsibility: 検出事項の文書修正を実施し、REQ-125-027・029・030 と REQ-130-001〜004 の到達状態を崩さないことを確認する。文言を固定するテストに触れる修正は文書とテストを一体として扱う
    ownership_hints:
      - 監査対象の配布 Skill・Command・Reference・Template・Script・Tests
    intent: RU の決定的受け入れ条件 1（是正）と条件 3（検査合格）
    verification_refs: ["TS-006", "TS-007"]
    source_items: ["AG-004", "AG-005"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0351
    source_item: 決定的受け入れ条件-1
    disposition: covered
    reason_code: mapped_to_new_req
    reason: |
      10 観点横断監査の完了・是正・監査記録を、横断監査是正 REQ（ACT-REQ-002）の要件行と test_strategy（TS-006、TS-007）へ割り当てた。
    evidence:
      path: .agentdev/backlog/req-units/RU-0351.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0351
    source_item: 決定的受け入れ条件-2
    disposition: covered
    reason_code: mapped_to_new_req
    reason: |
      配布領域への ADF 固有の履歴・廃止理由・保留記録の残存ゼロを、配布境界と欠番記録の正規化 REQ（ACT-REQ-001）の要件行と test_strategy（TS-001、TS-002）へ割り当てた。
    evidence:
      path: .agentdev/backlog/req-units/RU-0351.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0351
    source_item: 決定的受け入れ条件-3
    disposition: covered
    reason_code: mapped_to_new_req
    reason: |
      REQ-129-005 の充足維持と bun test・整合性検査の合格を、両 REQ の要件行と test_strategy（TS-003、TS-004、TS-005、TS-007）へ割り当てた。
    evidence:
      path: .agentdev/backlog/req-units/RU-0351.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - target_file: docs/requirements/REQ-129.md
    target_content_sha256: 089319d8b4cf9c82ba21abee6c2574b9752edaa264b48e5151888617d52daa93
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 27
    execution_conditions:
      operation: replace
      old_text_sha256: 99a826b6ab143113122342bb889aeb2fd6f3ce10cf9d2045200cd79588881423
      new_text_sha256: 10ff0464e00c2dbb456faa2a20f822e02e19b892f4aad0df6e8d2f0c2f003783
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-18T15:25:38.001Z"
  - target_file: docs/designs/foundations/numbering-policy.md
    target_content_sha256: 6789a5ef7a8c0761e9cb5f8647c05dc3dc7f91968f2d2471b40eb1deddf11447
    check_scope:
      heading: "### 廃止時の扱い"
      start_line: 51
      end_line: 57
    execution_conditions:
      operation: replace
      old_text_sha256: 6fda63c562bfcc929eb3bdda4e4e7ea64f28184b9b00552e127ed79e76624292
      new_text_sha256: 020e774d74eed5852c40b8982800b50cdaba0e0603c9010dcba24a3ee0101258
      expected_old_count: 1
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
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
    executed_at: "2026-12-18T15:25:38.092Z"
  - target_file: docs/designs/foundations/numbering-policy.md
    target_content_sha256: 6789a5ef7a8c0761e9cb5f8647c05dc3dc7f91968f2d2471b40eb1deddf11447
    check_scope:
      heading: "### 廃止時の扱い"
      start_line: 51
      end_line: 57
    execution_conditions:
      operation: append
      old_text_sha256: null
      new_text_sha256: 47afca078ec500f40f69bba150c31dc2853bd49eb05495e8bf6e5d7fca44cc12
      expected_old_count: null
    checker:
      name: assemble-draft-section
      version: 0.3.0
      settings:
        heading_match: exact-after-normalization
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
      changed_lines_count: 15
      added: 15
      removed: 0
    executed_at: "2026-12-18T15:25:38.230Z"

case_open_hints:
  epic_needed: false
  decomposition: |
    2 実行単位。OU-001（配布境界と欠番記録の正規化、standard、単一 Issue）を先行し、OU-002（全ワークフロー・スキル横断監査是正、large、単一 Issue）は OU-001 に依存する。RU の決定的受け入れ条件 1 は OU-002、条件 2 は OU-001、条件 3 は両 OU の完了条件へ割り当て済み。新規 REQ 行は REQ-116 型の covers 宣言（REQ-130 前例）とトレーサビリティポリシーの verification.optional 登録を前提とする。
  wave_hints:
    - OU-002 の監査は領域族順（要件定義→開発準備→継続的改善→診断→工程駆動→共通能力→導入・移行・ホスト層）で実行する
```

# summary

RU-0351 の要件定義として、2 つの新規 REQ を作成する。「配布境界と欠番記録の正規化」は、配布領域から AgentDevFlow 本体固有の変更履歴・取消理由・保留記録を除去し、要件行欠番の記録（既知 8 件）を採番管理 Design の欠番レジストリ（親REQ番号・欠番行番号・引き継ぎ先の行の所在のみの最小現行姿）へ移設する。あわせて REQ-129-005 の受け入れ条件を索引類自動生成の除去に由来する 7 行へ限定する文言へ更新する。「全ワークフロー・スキル横断監査是正」は、実行コア 7 スキルのうち RU-0350 が横断整合を完了した 4 スキル（case-auto・case-run・case-close・git-worktree）を除く全領域を 10 監査観点で監査し、検出事項を是正または処分（Definition 側は報告へ分離）する。修正不要対象を含む監査記録は Case Issue の SSoT コメントへ記録する。横断監査 Case は配布境界正規化 Case の完了後状態を検証するため依存関係を付ける。
