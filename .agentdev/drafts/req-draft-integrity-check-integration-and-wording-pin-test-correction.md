---
draft_type: req_draft
topic_slug: integrity-check-integration-and-wording-pin-test-correction
status: draft
created_at: 2026-12-20T00:38:41Z
source_rus:
  - RU-0352
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
work_type: maintenance

# scale: standard / large
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: "再発防止の機械検査統合と文言固定テスト是正・横断回帰検証（RU-0352）。配布対象 Markdown の構造と参照の整合性（括弧と引用符の開閉の対応、backtick パスと Markdown リンクの相対解決、Design 名・節名、Skill 名、Skill 内文書の文書名・節名、Script ファイル名による参照の解決先の実在と一意性）を docs-check の検査クラスとして既存の整合性検査へ統合する。プロンプト本文の文言を固定するテストを REQ-125-015 に適合させて是正し、横断監査から引き継いだ監査指摘 6 件と、U03-V4-1 の発生源である agentdev-authoring の実行時パス規約と Design の配置境界を是正し、8 パターンの契約シナリオレビューと、この要件の定義と実装の Case が通過する workflow の実機検証を記録する。日付・保留語の ADF 固有履歴は恒久機械検査とせず一回限りの全件確認で扱い、Script の公開操作の実在は機械検査の対象外とする。恒常的な検査責務は REQ-010 への 3 行、検証手段の区別は REQ-125 への 1 行として追加し、一回限りの到達状態は REQ-133（配布物の構造と参照の整合性検査の統合と文言固定テストの是正）として新設する。Design は 4 節を更新する。Decision は新設しない。"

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
      docs-check は、配布対象 Markdown 全件（REQ-131-001 の配布領域の Markdown。src 配下の tests 配下と tools の Local 実装を除く。src/common/skills 配下の repo-local の skill の Markdown を含む）を対象に、既存の整合性検査のルール登録へ統合した次の検査クラスを持つこと。
      (1) 開閉の対応: 段落と表セルを単位とした括弧と引用符の開き・閉じの対応。コードブロック内の記述は検査対象外とし、複数行にまたがる正常な文を誤検出しないこと。
      (2) 参照パスの解決: `/` を含み、`{}`、`<…>`、`*` を含まない backtick 内のパスと Markdown リンクについて、参照元ファイルの配置位置からの相対解決を第一の解決順、参照元が属する配布単位のルートからの解決を第二の解決順、配布先の投影ルート（共有スキル入口投影 `.agents/skills/`、接続投影 `.agents/agentdev/`、`.opencode/commands/agentdev/`、`.opencode/tools/agentdev-*/`、`.opencode/plugins/`）からの解決を第三の解決順として実在を判定すること。Markdown リンクを backtick 運用の違反として扱わず、解決先の実在を検査すること。先頭要素が `.agentdev/`、`traceability/` であるパスは利用プロジェクト側の実行時パスとして候補外とし、先頭要素が src/ または docs/ であるパス記述は原本位置の案内として解決対象外とすること。
      (3) 名前による参照: Design の文書名と節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名と節名、Script のファイル名による参照が、所有者表現（Design 名、Skill 名、文書名）で絞った候補集合の中で、実在する文書・節・Skill・ファイルの 1 つに解決すること。節は ATX 見出しと「第N節」の表現に限定し、節名は見出しから分類用の装飾（先頭の「公開知識節：」等のラベル、末尾の括弧書き）を除いた名前とし、節名または見出し全体との完全一致を認めて候補を 1 つに限ること。太字のラベルとリスト項目を節としないこと。引用名が見出しの一部に含まれるだけの一致は解決としないこと。解決先が 0 件の参照は未解決、2 件以上の参照は曖昧として違反とすること。
      (4) Script の参照はファイルの実在のみを検査し、公開操作の実在は機械検査の対象外とすること。
  - id: AG-002
    content: |
      検査クラスの候補抽出は、backtick 内のパスと Markdown リンクは形状（次項）により候補とし、文書名・節名の引用と Skill 名は所有者表現（Design 名、Skill 名、文書名）を伴う引用名に限ること。コードブロック内の記述、見本の値、プレースホルダー、実行時の状態・入出力ファイル、利用プロジェクト側に置かれるファイルを候補としないこと。
      backtick 内のパスは `/` を含み、`{}`、`<…>`、`*` を含まないものに限ること。拡張子付きの裸名は、Script のファイル名として所有者表現を伴うもの以外は候補としないこと。
      開閉と参照の不整合は strict として検出し、push 前検証で不合格として停止すること。承認一覧による恒久管理は行わず、検出のたびに直接修正で解消すること。
      検査クラスごとに、正常例、違反例、境界例、許容例、過去に発生した再現例を含む回帰テストが存在すること（REQ-010-068 準拠）。
      新規ルールは、push 前検証が実行する投影へ同一変更で反映すること。
  - id: AG-003
    content: |
      ADF 固有の変更履歴・一時的な判断や保留の記述（日付表現、保留を示す語）について、恒常的な機械検査を新設しないこと。これらは決定論的な検出では見本の値や書式の説明との区別がつかず、意味診断（開発用情報・変更履歴の混入の観点）が担う。
      この変更単位では、配布領域について REQ-131-001 と同じ閉じたパターンと計上対象外で一回限りの全件確認を行い、検出した行の分類を検証の記録に残し、ADF 固有の変更履歴・保留に該当する行は修正すること。この確認は、配布領域を変更する他の実行単位の完了後の状態に対して行うこと。
  - id: AG-004
    content: |
      配布成果物に係るテストは、決定論的なコードと checker の振る舞いの検証と、自然言語で書かれた契約の意味の検証を区別すること。プロンプト本文や見出しの文言との文字列一致、および SKILL.md と references/ を連結した本文の検索によって、契約の存在や意味の検証に代えないこと。文言の固定を除いて失われる検証の目的のうち、機械的に検証できる部分はコードと checker の振る舞いの検証として保持し、意味の部分はその契約を変更する変更単位の検証（代表的な入出力によるシナリオレビューまたは実機での実行）として扱い、決定論的な検証とは別に記録すること。
  - id: AG-005
    content: |
      プロンプト本文の文言を固定するテストを REQ-125-015 と REQ-125-031 に適合させて是正すること。対象は、配布対象 Markdown を読み込むテストのうち、読み込んだ本文の見出し名・文・句への文字列一致による assertion とする（機械的に消費される値の検証は除く）。走査範囲は src/ と scripts/ とする。棚卸しの結果は処分とともに実装 Case の検証の記録に置き、件数は受け入れ条件に使わないこと。
      是正は次のとおりとすること。
      (1) SKILL.md と references/ の連結読込を除き、SKILL.md 単独または参照先単独の通常の読取による検査に分割すること。
      (2) プロンプト本文の文・句・見出し名への文字列一致による検証を除くこと。必須節の存在は、その契約を変更する変更単位のシナリオレビューへ移すこと。親文書から分割先への参照到達を検証する構造テストは文言の固定ではないため是正対象外として保持すること。見出しの存在を確認する checker を別形として新設しないこと。
      (3) script のソース文字列への一致による検証は、検査目的を維持できることを確認してから振る舞いを検証するテストへ置き換えること。行動テストで同価に検証できるものは置き換え、同価に置き換えられないものは保持してその理由を検証の記録に残すこと。既存のテストが同じ振る舞いを検証している場合は重複を除くこと。
      (4) frontmatter のフィールド、公開 command 名、親が解析する出力の様式など機械的に消費される値の検証は、契約の検査として保持すること。
      検証しなくなった契約とその行先、および保持した検証の一覧を検証の記録に残すこと。
  - id: AG-006
    content: |
      横断監査（Issue #4477、PR #4479 の分離記録）から引き継いだ監査指摘 6 件を次のとおり処分すること。
      (1) U02-V9-02（要件ファイル管理 skill の .agentdev 表記の先頭ドット欠け）は誤検出として変更しないこと。対象の 4 件はすべて先頭ドット付きである。
      (2) U03-V4-1（機械工程 script の起動列が source ツリーのパスで、配布先で実行不能）: case-open、case-ready、case-close の機械工程 script の USAGE 文字列と、case-open の reference 文書の起動コマンドを共有スキル入口投影の配布先パス（`.agents/skills/<skill>/scripts/src/<file>.ts`）へ変更し、USAGE を固定する golden を同じ変更で再生成すること。
      (3) U08-V10-001（受領記録の旧様式を null として読む後方互換）: 受領記録の frontmatter 検証から旧様式の互換読み取りを除くこと。provenance は null でないこと、bodyDigest は 64 桁の十六進であること、adoptionBasis はキーが必須で値が null、user-explicit、decision のいずれかであることを必須とし、キーの欠落は null と区別して拒否すること。受理結果のエントリの読み取りは現行契約のまま変更しないこと。旧様式を固定していたテストを欠落時の拒否へ反転させ、script の README から旧様式の記述を除くこと。移行スクリプトは置かず、エラーの文言に不足フィールドと再受領または記録修正の案内を含めること。
      (4) U12-RU-1（配布テストのヘッダコメントに開発用の語彙が残る）: 4 ファイルのヘッダコメントから、トレーサビリティの対応を開発リポジトリの sidecar が保持する旨の記述を除くこと。アサーションは変更しないこと。
      (5) U13a-V3-1（公開 command 名の固定一覧が 8 件で migrate を欠く）: 公開 command 名の一覧を配布 command の配置から導出し、第二の固定一覧を持たないこと。
      (6) U14-V3-2（senpi の非参照境界が src/opencode/ のみ）: senpi の tool 領域の README の拘束条件と横断構造テストを、他のホスト接続領域すべてを参照しないことを検証する形へ拡張すること。
      (7) U03-V4-1 の発生源（agentdev-authoring の実行時パス規約）: references/runtime-path-rules.md の配置対応表と記述規則の 2 箇所、references/review-checklist.md の OK 例と確認項目の 2 箇所、Design（docs/designs/skills/agentdev-authoring.md の配置境界にある実行時パスの規定）を、共有スキル入口投影の `.agents/skills/` を正とする現行の配置へ修正すること。導入 script が配置しない旧配置（`.opencode/skills/agentdev-*`）を正とする記述を残さないこと。
  - id: AG-007
    content: |
      新たに検出される未解決・曖昧な参照をすべて解消し、配布対象 Markdown 全件で違反 0 件で通過させること。規則の確定前に現 HEAD で検査クラスを暫定的に実行し、検出件数を真の欠陥・誤検出・参照ではないものに分類して検証の記録に残すこと。誤検出が多数を占める場合は候補抽出と許容条件を再審し、真の欠陥は直接修正すること。承認一覧への登録や warning への格下げによる解消は行わないこと。
      全件検査（Issue #4476）から引き継いだ指摘のうち、現 HEAD（973d73850）で確認できた既知の未解決の参照は 2 箇所 3 行であり、引用側を実在する見出し名への完全一致へ修正すること。agentdev-workflow-case-auto の SKILL.md にある case-auto Design「停止理由分類」節への参照 2 行（実見出しは「orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類」）、同じく references/input-output-contract.md にある SKILL.md「入出力」（SKILL.md の見出しは「入力」と「出力」）。
  - id: AG-008
    content: |
      自然言語で書かれた契約の意味の検証を、決定論的な検証とは別に実施し記録すること。
      8 パターン（completed-pr で PR URL 欠落、completed-pr で commit 欠落、blocked で再開情報欠落、起動失敗で変更なし、実行状態不明、実装済みで PR 未作成、verify-only で検証証跡なし、verify-only で必要な検証成立）について、契約本文の記載箇所、期待される扱い、判定結果を 1 パターンごとに記録すること。契約本文から期待される扱いが一意に読み取れないパターンは合格とは扱わず、契約本文を修正せず、出所をつけて分離して記録して受理条件の対象から外すこと（契約本文の修正は別の合意による）。
      実機検証の対象は、この要件の定義と実装の Case 自身が通過する workflow（req-define、case-auto〔case-run を含む〕）とし、他は対象外とすること。実機検証の合格条件は、対象の workflow の実行記録があることとし、停止した場合は停止理由の分類と再開入口が契約どおり記録されていることで判定すること。全 workflow の完走の最終判定は Epic の横断最終検証の義務として保持し、この変更単位では下さないこと。
      req-define 分の記録は、この要件の定義を実行した agent ではなく、利用者から委任を受けた監督が作成すること。bun test が検証する決定的な部分を同じ記録に混ぜないこと。記録先は Case Issue の SSoT コメントとすること。
  - id: AG-009
    content: |
      検査の責務分担を定める Design 3 文書を現行化すること。
      (1) 配布物整合性検査ルール Design（docs/designs/integrity/docs-spec-rebuild-integrity.md）: 開閉の対応と参照先の実在と一意性を検証エンジンのルールが担い、構文健全性、ID 除去の残骸の意味、主語・目的語の欠落文、責務整合を意味診断が担う分担へ更新する。検証エンジンに追加しないとする境界の記述と、現行の実装に存在しない規則名に依存する根拠を置き換える。ルール単位の追加根拠（新規 IR 登録 gate (a)(b)）は各ルール文書に記録し、検査クラス全体の根拠を DEC-001 決定4 の 7 条件について本 Design に記録する。
      (2) 配布依存境界 Design（docs/designs/integrity/distribution-boundary.md）: backtick パスと Markdown リンクの相互参照パス解決について、「実装は別作業単位」としている記述を実装する規則（解決順、一意性、原本位置の案内の扱い、候補の限定、公開操作は対象外）へ更新し、Markdown リンクを backtick 運用の違反信号として扱う記述を解決先の実在検査へ置き換える。
      (3) inspect-docs Design（docs/designs/commands/inspect-docs.md）: 配布物整合性検査の記述から、決定論的に検出するようになった観点を除き、意味診断で残す観点を明記する（REQ-036-008）。agentdev-workflow-inspect-docs の判断基準（references/req-structure-criteria.md、references/skill-structure-criteria.md）からも同じ観点を除くこと。
      新規検査クラスの追加にあたり、IR 別関連マッピング表（docs/designs/integrity/rule-ownership.md）と要件影響マップ（docs/designs/responsibilities/req-impact-map.md）をルール文書とルールカタログと同じ変更で更新すること。ルールドメイン一覧は規則追加ごとの同期対象外とすること。
  - id: AG-010
    content: |
      変更の完了後、全量整合性検査、検証エンジンのテストスイート、bun test（検証エンジンの suite は src 側で pre-push Step 2 と同じ形式で実行、src 側の skill script テスト、repo ルート系）、変更した .ts を持つ package の型検査、配布依存境界 gate、push 前検証がすべて終了コード 0 で合格すること。
      bun test の copy 投影（.opencode/skills/repo-agentdev-integrity/scripts/）はテストファイルを配布しない構造のため対象 0 件・終了コード 1 となる構造的性質として検証の記録に残し、合格判定に含めないこと。
      bun test の正規形 3 cwd 分割の対象外である手動 live 検証 script の既知の失敗は、本要件の完了判定に含めないこと。

# artifact_actions: REQ/Decision/Design への保存対象
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-010.md
    target_area: 要件
    source_items: ["AG-001"]
    content: |
      | REQ-010-088 | docs-check は、配布対象 Markdown の本文と表セルについて、括弧と引用符の開き・閉じの対応を機械検査する検査クラスを持つこと（構造と参照の整合性）。コードブロック内の記述を検査対象外とし、複数行にまたがる正常な文を誤検出しないこと（REQ-010-068 準拠） |
      | REQ-010-089 | docs-check は、配布対象 Markdown から張られた backtick 内のパスと Markdown リンクについて、参照元の配置位置からの相対解決を第一の解決順とする実在の判定により機械検査する検査クラスを持つこと。Markdown リンクを backtick 運用の違反として扱わないこと（REQ-010-068 準拠） |
      | REQ-010-090 | docs-check は、配布対象 Markdown から張られた Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による参照について、所有者表現で絞った候補集合の中で実在する文書・節・Skill・ファイルの 1 つに解決することを機械検査する検査クラスを持つこと。節は見出し（分類用のラベルと末尾の括弧書きを除いた節名、または見出し全体）と「第N節」の表現に限定し、解決先が複数ある参照を違反として検出すること。Script の公開操作の実在は検査対象外とすること（REQ-010-068 準拠） |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-010.md
    target_area: 適用範囲
    source_items: ["AG-001"]
    content: |
      ## 適用範囲

      - **対象**:
        - docs-check 自己監査 command の検査責務と配布境界、機械検出と意味診断の分離境界（docs-check 側）、検査層と severity 分類、検出事項の報告、整合性検証基盤自身の整合性検証、checker 詳細の委譲、回帰テスト、手動管理の索引一覧と実ファイル配置の整合性検査、保存工程と完了工程の変更ファイル限定検査、変更ファイル限定検査の files_checked 空時の検査見逃し扱い、self-hosting 配布境界検査、テストの checker 規則再実装禁止
        - 共通ポリシー意味識別子の整合性検査（未定義参照、重複定義、廃止済み Gxx 表記の残存検出、REQ-051-005）、実行時配布対象の未解決プレースホルダー検査（許容条件付き）、廃止語彙検査（歴史的識別子許容付き）、旧パス・削除済み名称検査、新規検査クラスの回帰テスト義務
        - 配布対象 Markdown の構造と参照の整合性検査（括弧と引用符の開閉の対応、backtick パスと Markdown リンクの相対解決、Design 名・節名、Skill 名、Skill 内文書の文書名・節名、Script ファイル名による参照の解決先の実在と一意性）
      - docs/designs 相対リンク実在検査
        - 既知 delta の区分維持の報告反映
      - **対象外**:
        - 一時成果物（draft、RU、取り込み項目、学習エントリ、検出事項）の配置、ライフサイクル、構造化契約、draft type registry（REQ-008）
        - REQ と Design の健全性指標と分割予兆の定量定義（REQ-001）
        - IR 体系の実効性監査と存在条件厳格化（REQ-028、retired。恒常契約は DEC-013 と検出と診断コマンド群側移管行が所有）
        - 検出と診断コマンド群（inspect 系）、取り込みパイプライン（intake）、学習パイプライン（learning）、バックログ統合（backlog-review）の各責務（各分割先 REQ）
        - 要件定義プロセスの実行契約（REQ-004）、完了報告と成果物品質ゲート（REQ-007）
        - checker 個別ルール、検出シグナル定義、enum 値一覧、ルート表、誤検出抑制アルゴリズム、検出ロジック、スクリプト内部実装、個別検出事項の修正実行
        - 検出シグナルの正規表現、許容条件の判定実装、fixture 配置、checker 個別ルール（integrity 関連 Design と checker 実装が所有）、自然言語上の意味矛盾や責務分界の妥当性判断（意味診断は inspect 系）
  - id: ACT-REQ-003
    artifact: req
    operation: append
    target: docs/requirements/REQ-125.md
    target_area: 要件
    source_items: ["AG-004"]
    content: |
      | REQ-125-031 | 配布成果物に係るテストは、決定論的なコードと checker の振る舞いの検証と、自然言語で書かれた契約の意味の検証を区別すること。プロンプト本文や見出しの文言との文字列一致、および SKILL.md と references/ を連結した本文の検索によって、契約の存在や意味の検証に代えないこと。文言の固定を除いて失われる検証の目的のうち、機械的に検証できる部分はコードと checker の振る舞いの検証として保持し、意味の部分はその契約を変更する変更単位の検証（代表的な入出力によるシナリオレビューまたは実機での実行）として扱い、決定論的な検証とは別に記録すること | TS-004 |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-131.md
    target_area: 目的
    source_items: ["AG-003"]
    content: |
      ## 目的

      AgentDevFlow 本体固有の変更履歴、取消理由、一時的な判断や保留の記述が配布スキルの参照文書に混入している状態を解消し、要件行欠番の記録を本体リポジトリの正規の採番管理文書が所有する状態を定める。既知の該当箇所は agentdev-req-file-manager の参照文書「要件行の既知欠番の記録」の表と、それに付随する暫定根拠・再評価条件の記述である。
      配布成果物が ADF 固有の契約と境界のみを保持する恒常的な責務は REQ-002-049 が、リポジトリ内文書に過去の経緯・保留記録を書かない恒常的な制約は AGENTS.md 最上位制約 9 と REQ-001-014 が、配布対象 Markdown の参照の解決は REQ-130-003 が、欠番の記録と識別子再利用禁止の要求は REQ-129-005 がそれぞれ既に定め、本 REQ はそれらの状態を再定義しない。本 REQ は配布物からの除去と記録の移設の到達状態を所有する。
      日付や保留記録の混入は決定論的な機械検査では見本の値や書式の説明と区別がつかないため機械検査の対象外とし、本 REQ は一回限りの機械検索による確認で到達状態を定める。決定論的に検出できる配布物の構造と参照の整合性は docs-check が検査する（REQ-010）。
  - id: ACT-REQ-005
    artifact: req
    operation: create
    target: new:integrity-check-integration-and-wording-pin-test-correction
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006", "AG-007", "AG-008", "AG-009", "AG-010"]
    content: |
      ---
      id: REQ-133
      title: "配布物の構造と参照の整合性検査の統合と文言固定テストの是正"
      created: ""
      updated: ""
      ---

      ## 目的

      先行する是正で解消した文章の欠落・破損、参照の不整合、配布境界の汚染の再発を防ぐ検査クラスを既存の整合性検査へ統合し、プロンプト本文の文言を固定するテストを是正し、全体の横断回帰検証を完了した到達状態を定める。
      docs-check の恒常的な検査責務は REQ-010 が、文の完結と参照の解決の恒常的な状態は REQ-053-003、REQ-053-008、REQ-053-010 と REQ-130-003 が、配布成果物が ADF 固有の契約と境界のみを保持する責務は REQ-002-049 が、プロンプト本文の文言をテストで固定しないことと検証手段の区別は REQ-125-015 と REQ-125-031 が、配布領域の履歴・保留記録の不在は REQ-131-001 が、それぞれ既に定め、本 REQ はそれらの状態を再定義しない。本 REQ は検査クラスの統合、既知の不整合の解消、テストの是正、監査指摘の処分、および検証の実施という一回限りの到達状態を所有する。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-133-001 | docs-check に統合した配布対象 Markdown の構造と参照の整合性検査（REQ-010-088、REQ-010-089、REQ-010-090）について、配布対象 Markdown 全件で違反 0 件で通過すること。新規ルールは DEC-001 決定4 の 7 条件の立証を記録して追加し、検査クラスごとの回帰テストを伴うこと | 検証エンジンの全量実行で追加した検査クラスの検出が 0 件であること。回帰テスト（正常例、違反例、境界例、許容例、再現例）がすべて合格すること。ルール単位の 7 条件の立証が各ルール文書に、検査クラス全体の根拠が配布物整合性検査ルール Design に記録されていること。push 前検証が実行する投影へ新規ルールが反映されていること | TS-001, TS-002 |
      | REQ-133-002 | 既知の未解決の参照 2 箇所 3 行（agentdev-workflow-case-auto の SKILL.md にある case-auto Design の停止理由分類の節への参照 2 行、references/input-output-contract.md にある SKILL.md の入出力の節への参照 1 行）を実在する見出し名への完全一致へ修正し、追加した検査クラスの全量実行で新たに検出された未解決・曖昧な参照をあわせて解消すること。規則の確定前に現 HEAD で検査クラスを暫定的に実行し、検出件数を真の欠陥・誤検出・参照ではないものに分類して検証の記録に残すこと | 当該 3 行が実在する見出し名と完全一致していること。配布対象 Markdown 全件で未解決・曖昧な参照の検出が 0 件であること。暫定実行の検出件数の分類が検証の記録に残っていること | TS-007 |
      | REQ-133-003 | ADF 固有の変更履歴・一時的な判断や保留の記述（日付表現、保留を示す語）について、恒常的な機械検査を新設しないこと。配布領域で REQ-131-001 と同じ閉じたパターンと計上対象外による一回限りの全件確認を行うこと | 日付・保留語を検出する恒常的な機械検査が追加されていないこと。全件確認で検出した行の分類が検証の記録に残り、ADF 固有の変更履歴・保留に該当する行が 0 件であること | TS-003 |
      | REQ-133-004 | 配布成果物に係るテストのうち、SKILL.md と references/ を連結して読み込む構造と、プロンプト本文の文・句・見出し名への文字列一致による検証を除き、REQ-125-015 と REQ-125-031 に適合させること。script のソース文字列への一致による検証は、同価に検証できる振る舞いのテストへ置き換えること。文言の固定を除いて失われる検証の目的のうち、機械的に検証できるものはコードと checker の振る舞いの検証として保持すること | agentdev-workflow-case-run の process-conformance.test.ts に連結読込が存在しないこと。抽出条件に該当するテストにプロンプト本文の文言・見出し名への文字列一致が 0 件であること。run-gate の振る舞いがソース文字列によらないテストで検証され合格すること。検証しなくなった契約とその行先、保持した検証の一覧が検証の記録に残っていること。bun test が fail 0 件で合格すること | TS-004, TS-005 |
      | REQ-133-005 | 横断監査から引き継いだ監査指摘のうち、機械工程 script の起動列の配布先パス、受領記録の旧様式の互換読み取り、配布テストのヘッダコメント、公開 command 名の固定一覧、senpi の非参照境界の 5 件と、U03-V4-1 の発生源である agentdev-authoring の実行時パス規約（規則 4 箇所と Design の配置境界の実行時パスの規定）に該当する状態が解消されていること。.agentdev 表記の先頭ドット欠けの指摘は誤検出であるため、対象の表記を変更しないこと | 起動列と case-open の reference 文書の起動コマンドが共有スキル入口投影の配布先パス（`.agents/skills/<skill>/scripts/src/<file>.ts`）で、golden が一致していること。受領記録の frontmatter で provenance、bodyDigest、adoptionBasis の欠落が拒否され、旧様式を固定するテストが残っていないこと。4 ファイルのヘッダコメントに開発用の語彙が残っていないこと。公開 command 名の固定一覧がなく、全公開 command について解決の検証が合格すること。senpi の横断構造テストが他のホスト接続領域すべてを検査すること。agentdev-authoring の references/runtime-path-rules.md、references/review-checklist.md、Design の配置境界に旧配置 `.opencode/skills/` を正とする記述が残っていないこと。先頭ドットを欠く .agentdev 表記が 0 件で変更がないこと | TS-006 |
      | REQ-133-006 | 検査の責務分担を定める Design 3 文書（配布物整合性検査ルール、配布依存境界、inspect-docs）の該当節が、機械的検出と意味診断の現行の分担と一致すること。意味診断側に決定論的に検出するようになった観点を保持しないこと（REQ-036-008） | 3 文書の該当節が現行の実装と一致し、検証エンジンに追加しないとする旧の境界の記述、「実装は別作業単位」の記述、Markdown リンクを違反信号とする記述が残っていないこと。inspect-docs の判断基準（references/req-structure-criteria.md、references/skill-structure-criteria.md）に移した観点が残っていないこと。検査クラス全体の根拠が 7 条件について配布物整合性検査ルール Design に記録されていること。全量整合性検査で Design の検出が 0 件であること | TS-009 |
      | REQ-133-007 | 8 パターンの契約シナリオレビューと主要ワークフローの実機検証を、決定論的な検証とは別に実施し記録すること。実機検証の対象は、この要件の定義と実装の Case 自身が通過する workflow（req-define、case-auto〔case-run を含む〕）とし、他は対象外とすること。8 パターンのうち契約本文から期待される扱いが一意に読み取れないものは合格とは扱わず、契約本文を修正せず、出所をつけて分離して記録して受理条件の対象から外すこと | 8 パターンそれぞれに契約本文の記載箇所、期待される扱い、判定結果が Case Issue の SSoT コメントに記録されていること。対象の workflow の実行記録があること。停止した場合は停止理由の分類と再開入口が契約どおり記録されていること。req-define 分の記録が監督によって作成されていること | TS-008 |
      | REQ-133-008 | 変更の完了後、全量整合性検査、検証エンジンのテストスイート、bun test（検証エンジンの suite は push 前検証が実行する形式で src 側で実行、src 側の skill script テスト、repo ルート系）、変更した .ts を持つ package の型検査、配布依存境界 gate、push 前検証がすべて終了コード 0 で合格すること。bun test の正規形 3 cwd 分割の対象外である手動 live 検証 script の既知の失敗は完了判定に含めないこと | 列挙した各検証が終了コード 0 で完了すること | TS-010 |

      ## 適用範囲

      - 対象: 既存の整合性検査（repo-agentdev-integrity）への検査クラスの統合、回帰テスト、投影への反映。既知の未解決参照 2 箇所 3 行の修正。プロンプト本文の文言を固定するテストの是正（agentdev-workflow-case-run の process-conformance.test.ts と棚卸し対象のテスト）。横断監査から引き継いだ監査指摘 6 件の処分と、U03-V4-1 の発生源の修正（agentdev-authoring の実行時パス規約と Design の配置境界）。検査の責務分担を定める Design 3 文書の現行化。8 パターンの契約シナリオレビューと、この要件の定義と実装の Case が通過する workflow の実機検証の記録。日付・保留語の一回限りの全件確認。完了検証。
      - 対象外: 恒常的な検査責務（REQ-010）。文の完結と参照の解決の恒常的な状態（REQ-053、REQ-130-003）。プロンプト本文の文言固定の禁止と検証手段の区別（REQ-125-015、REQ-125-031）。ワークフローや公開コマンドの抜底的再設計。行数・バイト数上限の検査や自然言語文言の固定テストの新設。独立した別体系のチェッカー・ゲートの新設。日付・保留語の恒常的な機械検査の新設。括弧・引用符以外の Markdown 構文欠落の恒常的な機械検査。先頭要素が src/、docs/ である原本位置の案内としてのパス記述の解決。Script の公開操作の実在の機械検査。この要件の対象に含まれない既存の要件行と Design の記述の修正。手動 live 検証 script の既知の失敗の修正。検証対象外の 4 スキルの機能意味論の変更。

      ## 検証

      表の検証 ID は親 Case の要件ドラフトに定義する検証義務を指す。検証結果とその根拠は親 Case の記録から読み戻せるようにする。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/integrity/docs-spec-rebuild-integrity.md
    target_design:
      operation: update
      domain: integrity
      slug: docs-spec-rebuild-integrity
    target_area: 検査バックエンド責務分担（検証エンジン cli.ts vs inspect-* skills）
    source_items: ["AG-001", "AG-009"]
    content: |
      ## 検査バックエンド責務分担（検証エンジン cli.ts vs inspect-* skills）

      配布物整合性検査（本 Design が定義する構文健全性、文意保持、責務整合の検出パターン）の実行バックエンドを以下の通り確定する。
      `docs-check` バックエンド（`検証エンジン cli.ts`）と inspect-* skills の責務分担を明確化し、検出漏れと NG 汚染を防ぐ（REQ-010-004）。

      ### 責務分担（決定論的 vs 意味的診断）

      [integrity-contracts.md](integrity-contracts.md) 「3層検出構造の責務分担」に基づき、配布物整合性検査のうち括弧と引用符の開閉の対応と参照先の実在・一意性を機械的検出層が担い、残りの観点を**意味的診断層**が担う。

      | 層 | 担当 | 配布物整合性検査における役割 |
      |-----|------|------------------------------|
      | 機械的検出 | `docs-check` + `検証エンジン cli.ts`（IR ルール） | 配布対象 Markdown 全件（REQ-131-001 の配布領域の Markdown。src 配下の tests 配下と tools の Local 実装を除く。src/common/skills 配下の repo-local の skill の Markdown を含む）について、frontmatter 許可フィールド、ID 一意性、リンク到達性等、IR ルールカタログ既定の決定論的検出に加え、構造と参照の整合性（括弧と引用符の開閉の対応、backtick パスと Markdown リンクの相対解決による実在、Design 名・節名、Skill 名、Skill 内文書の文書名・節名、Script ファイル名による参照の解決先の実在と一意性）を検出する |
      | 意味的診断 | inspect-* skills（inspect-docs / inspect-skills） | **配布物整合性検査の本体**。本 Design が定義する構文健全性（frontmatter 重複、見出し重複、Markdown 構文破損）、文意保持（壊れた括弧、壊れた参照表現、主語/目的語欠落文）、責務整合（command↔Design、command↔skill 責務説明照合、case-* 責務境界一致）を診断する。機械的検出へ移した観点（括弧と引用符の開閉の対応、参照先の実在と一意性）は保持しない（REQ-036-008） |
      | 査読時観点 | doc-writing skill | 文書品質の査読 |

      ### 境界の明文化

      - **`検証エンジン cli.ts`（docs-check バックエンド）の扱い**: 配布物に対して REQ/Design/reference 整合性（frontmatter 許可フィールド、ID 一意性、リンク到達性等、IR ルールカタログ既定の決定論的検出）と、構造と参照の整合性（開閉の対応、参照先の実在と一意性）を実施する。検出条件、誤検出を抑える方式、回帰テストの詳細は各 IR ルール文書が所有する。
      - **inspect-* skills の扱い**: 配布物整合性検査（本 Design）は inspect-docs（STEP-3: 配布物整合性検査）、inspect-skills（配布物 frontmatter 構文健全性、見出し構文健全性、Markdown 構文破損、壊れた括弧/参照残骸、command-skill 責務説明矛盾）で運用する。機械的検出へ移した観点（括弧と引用符の開閉の対応、参照先の実在と一意性）は診断観点から除く（REQ-036-008）。
      - **ルール登録との整合**: 構造と参照の整合性は既存のルール登録（1ルール1ファイル、ルールカタログとの同一変更）へ IR ルールとして追加し、検査カテゴリの新設は行わない。push 前検証は投影の `cli.ts` を実行するため、新規ルールファイルは同一変更で投影へ反映する。

      ### 根拠

      - 開閉の対応と参照先の実在・一意性は文字列とファイルシステムの照合で一意に決まり、意味判断を要しない。検出を機械的検出層へ移すことで、配布先でしか顕在化しない参照の解決不能を公開前に検出できる。
      - `検証エンジン cli.ts` は決定論的検出（IR ルール）に特化し、実行速度、再現性、CI 適性を維持する。意味的診断を混入しないことで NG ノイズを低減する。

      ### 新規検査クラスの追加根拠（DEC-001 決定4）

      構造と参照の整合性の検査クラスを新規の hard control として追加する根拠を、DEC-001 決定4 の 7 条件について次のとおり記録する。ルール単位の追加根拠は各ルール文書に新規 IR 登録 gate (a)(b) の様式（references/ir-governance.md の 7 条件）で記し、検出方法に誤検出の抑制方式を書く。本節は検査クラス全体の根拠を記録する。

      開閉の対応は、DEC-065 決定4 が廃止した決定的破損検査クラスが検査していた Markdown 記法（コードスパン・強調・リンク記法）の対応ではなく、契約本文の括弧・引用符の開き・閉じの対応である。文章表層の品質検査（REQ-010-075）ではなく、構造と参照の決定的整合性検査（REQ-010-071）の一部として追加する。Markdown リンクの相対解決は、integrity/distribution-boundary.md が採用した参照先の実在検査を実装するものである。

      1. 再現性: 文章の欠落・破損と参照の不整合が先行する是正で連続して観測され（既知の検出箇所は REQ-130-001 の受け入れ条件が記す。参照の不整合の全件検査は Issue #4476）、是正後の全件検査でも未解決・近似一致の参照が再検出された
      2. 被害: 配布物は導入先で実行される契約本文であり、参照の解決不能は下流工程の実行不能に直結する。括弧・引用符の開閉の不整合は契約本文の欠落・破損と同じ検出対象（REQ-130-001）であり、欠けた契約本文による誤実行として下流工程の実行不能に直結する
      3. 他手段での防止不能: 一回限りの全件検索は同じ級の問題の再発を防げず、プロンプトへの注意書きは対策として認められない（REQ-125-020）
      4. 強制可能性: 既存の push 前検証が実行する検証エンジンに乗り、別のゲートは新設しない
      5. 正規所有者: 検査クラスは REQ-010、状態は REQ-053、REQ-130-001、REQ-130-003、検出モデルは本 Design と `integrity/distribution-boundary.md`
      6. 削除と簡略化: プロンプト本文の文言を固定するテストの削除、SKILL.md と references/ の連結読込の除去、意味診断側の決定論的観点の重複の解消
      7. 再評価条件: 偽陽性による修正負荷が継続して発生した場合、または候補抽出の限定により検出できない参照型が判明した場合
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/integrity/distribution-boundary.md
    target_design:
      operation: update
      domain: integrity
      slug: distribution-boundary
    target_area: 配布物本文の記述規則
    source_items: ["AG-001", "AG-009"]
    content: |
      ## 配布物本文の記述規則

      配布物（配布 command / skill / template / script）の本文・コメント・reference における
      記述規則を以下のとおり明文化する。
      - 配布対象成果物の本文・コメントへ、producer 側トレーサビリティ metadata（inline ADF-COVERS 宣言、要件行 ID、Decision ID 等の concrete ID を含む）を記載しない。consumer distribution closure 内の producer 側トレーサビリティ metadata は0件とする
      - 配布対象成果物の対応関係（REQ / Decision ID との対応）は、producer / project 側の `traceability/` 配下 sidecar のみへ保持する。対応関係を配布物へ投影せず、配布時 strip 処理を前提としない
      - 配布物本文は設計契約名、Design 節名、内容説明などの一般化表現で記述する
      - docs/ 内部パス参照（docs/designs/、docs/requirements/ 等のパス表記）を配布物へ残さない。
        導入先で解決できない参照は「Design一覧」等の一般名詞表現へ置換する
      - 本規則は REQ-029（配布依存境界）および IR-055 の enforcement に接続し、
        違反は配布依存境界検査・IR-055 検査で検出する

      distribution purity check は、distribution-bound artifact 内の producer 側トレーサビリティ metadata を例外許容せず検出する。
      検出シグナルは distribution-bound テキスト成果物全文に対する ADF-COVERS 宣言マーカー一致とし、役割フィルタやパスフィルタによる例外許容を持たない。
      対象は配布テキスト成果物の全種別（command、skill、reference、tool、plugin / hook、template、runtime script、package 付随ファイル、その他 consumer distribution closure に含まれるテキスト成果物）とする。
      配布入力となる製品ソース自体を clean な状態で保持し、変換工程を通さない配布形態（link projection を含む）でも同一の clean 状態が維持される。

      原本参照の backtick パス運用: 配布 skill 間の原本参照は backtick パスで記述する運用を正とし、Markdown リンクも解決先の実在を検査して扱う。配布境界 checker の concrete path 検証（hits 0 確認）を併記し、backtick パス記述の運用が concrete path 検出の誤検出源にならないことを確認する。

      相互参照パス解決可能性検査: 配布物本文内の相互参照パスについて配布レイアウトでの実在解決を検証エンジンの IR ルールとして検査する。検出対象は配布テキスト成果物本文中の backtick 内パス参照（`/` を含み、`{}`、`<…>`、`*` を含まないもの）と Markdown リンク（skill・command・reference 間の原本参照）とする。解決は参照元ファイルの配置位置からの相対解決を第一の解決順、参照元が属する配布単位のルートからの解決を第二の解決順（skill は skill のルート、command 領域とホスト接続領域はそれぞれの領域のルート）、配布先の投影ルートからの解決を第三の解決順（共有スキル入口投影 `.agents/skills/`、接続投影 `.agents/agentdev/`、`.opencode/commands/agentdev/`、`.opencode/tools/agentdev-*/`、`.opencode/plugins/` を配布先の対応する原本の位置へ写像する。旧配置の `.opencode/skills/agentdev-*` と `.senpi/skills/agentdev-*` は配置対象外のため写像しない）とし、解決先が 1 つなら合格、0 なら未解決、2 つ以上なら曖昧として違反とする。文脈による緩和は新規の解決規則では用いない。先頭要素が `.agentdev/`、`traceability/` であるパスは利用プロジェクト側の実行時パスとして候補外とする。Markdown リンクは backtick 運用の違反信号とはせず、backtick パスと同じ解決規則で解決先の実在を検査する。原本領域の案内（先頭要素が src/、docs/ であるパス記述）は原本位置の案内記述として解決対象外とし、配布レイアウト内に解決される参照のみを検査する。既存ルールが `.opencode/` 先頭のパスを共通原本の位置へ写像する扱いは、原本位置の案内として残し、新規の解決順には含めない。Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による参照は、所有者表現（Design 名、Skill 名、文書名）で絞った候補集合の中で、実在する文書・ATX 見出し（「第N節」の表現を含む）・Skill ディレクトリ・ファイルの 1 つに解決することを検査し、太字のラベルとリスト項目を節としない。節名は見出しから分類用の装飾（先頭の「公開知識節：」等のラベル、末尾の括弧書き）を除いた名前とし、節名または見出し全体との完全一致を認める。Script の公開操作の実在は検査対象外とする。所有者表現の文法と索引に載せる表記はルール文書が定める。採用根拠は、backtick パス運用の正規化により参照形式が確定し機械検出の入力が安定したこと、配布先での参照破損は consumer 側でしか顕在化しないため公開前の機械検査が唯一の検出経路となることである。checker 実装単位は本節の解決規則に従う。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/commands/inspect-docs.md
    target_design:
      operation: update
      domain: commands
      slug: inspect-docs
    target_area: 現在の動作
    source_items: ["AG-009"]
    content: |
      ## 現在の動作

      処理段階（外部から意味のある順序）。
      各段階の詳細手順は Workflow Skill（`agentdev-workflow-inspect-docs`）が正規情報源である（本 Design の対象は診断工程であり、read-only-diagnostic 型と同じ節構成の読み取り専用工程として REQ-027-003 により STEP model 対象外）。

      - スキャン対象の収集（`docs/requirements/`, `docs/decisions/`, `docs/designs/`, `docs/guides/`, `README.md`, `.opencode/`）
      - REQ 参照 ID 整合性確認（`agentdev-workflow-inspect-docs`）
      - 第一参照導線確認（`agentdev-workflow-inspect-docs`）
      - 現行/廃止/世代境界確認（`agentdev-workflow-inspect-docs`）
      - Design 意味診断（Design が REQ/Decision/guides の代替、将来計画の混入、実行時依存先としての不適切扱いを確認）
      - Decision 意味診断（承認済み Decision のみを現行判断の根拠として扱っているか確認）
      - guides 意味診断（guides が navigation layer の範囲を超えていないか確認）。履歴混入検出時は route 追加（guides 意味診断契約は REQ-036-029 系）
      - README 索引診断（README 索引が導線の範囲を超えていないか確認）。内容過多検出時は分割誘導
      - REQ structure review（6観点）（SPLIT/MERGE/MOVE/DUPLICATE/RETIRE/DRIFT（`agentdev-workflow-inspect-docs`））
      - 文書分類一貫性検査（`docs/designs/foundations/document-model.md` の classification policy への適合確認）。REQ 要件行への Design 分離基準違反残留（スキーマ field、enum 値一覧、判定表、file pattern、テンプレート種別、report format、内部アルゴリズム、作業履歴、実装パラメータ等）自動検出
      - 配布物整合性検査。配布物（`src/common/commands/agentdev/`、`src/common/skills/agentdev-*/`）について、`docs/designs/integrity/docs-spec-rebuild-integrity.md` が定義する検査パターンに従い、構文健全性（frontmatter 重複、見出し重複、Markdown 構文破損）、文意保持（壊れた括弧、壊れた参照表現、主語/目的語欠落文）、責務整合（command 本体と Design 間の責務説明照合、case-open/run/close/auto の責務境界一致）を診断する（`agentdev-workflow-inspect-docs` 参照）。括弧と引用符の開閉の対応、参照先の実在と一意性は docs-check が検査し、本診断には保持しない（REQ-036-008）
      - docs-check route 判定（意味的疑いのうち機械的検査に落とせるものを docs-check ルール／検査データ候補として提示）
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-authoring.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-authoring
    target_area: 配置境界
    source_items: ["AG-006"]
    content: |
      ### 配置境界

      - 実行時に配布物として読まれるか、執筆時にだけ参照される資料かで配置を判定する。実行時配布物は skill、script、template へ配置し、執筆時にだけ参照される規範は Design、Decision、guide へ配置する
      - skill の `references/` には実行時配布物のみを含め、執筆時にだけ参照される資料を含めない
      - command 固有の実行手順を skill にせず command に置く。複数 workflow 共通の能力は Capability Skill とし、workflow 固有の工程は Workflow Skill が所有する。両者を同一 skill に混在させない
      - command 本文と skill 本文が参照するパスは実行時パス（配布 skill は共有スキル入口投影の `.agents/skills/` 配下、command、tool、plugin は `.opencode/` 配下）とする。source ツリー（`src/` 配下）のパスは導入先環境に投影されないため、配布物の本文に書かない。導入 script が配置しない旧配置（`.opencode/skills/agentdev-*`）のパスは書かない
      - command は Workflow Skill を名レベルで参照し、STEP 内部のパスに直接依存しない。command 固有の Step 番号を skill 側に保持しない
      - 参照は実在するパスか概念名で示し、自然言語のラベルだけで参照しない。skill から command を参照するときは Step 番号ではなく概念名を使う

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: "配布物整合性検査ルール Design は、配布物整合性検査（構文健全性の重複検出、文意保持の意味解析、責務整合の照合）を検証エンジン cli.ts に追加しないと定め、配布物整合性検査を意味的診断層に集約する。RU-0352 は括弧対応と参照解決の機械検査を既存の整合性検査へ統合する。"
    resolution: "開閉の対応と参照先の実在・一意性は機械的に一意に決まるため機械的検出層へ移し、文脈を要する診断は意味的診断層に残す。Design の該当節を更新して分担を現行化する（ACT-DESIGN-001）。DEC-006 の 3 層の重複なしの原則と REQ-036-008 に従う。"
  - id: CR-002
    conflict: "配布依存境界 Design は Markdown リンクを backtick 運用違反の検出信号として区別して報告すると定める一方、配布物の README は Markdown リンクを使用し、RU-0352 は Markdown リンクの相対解決を検査対象とする。同 Design の相互参照パス解決可能性検査は「実装は別作業単位」としている。"
    resolution: "Markdown リンクは違反信号とせず backtick パスと同じ解決規則で解決先の実在を検査する。同節を実装する規則へ更新する（ACT-DESIGN-002）。"
  - id: CR-003
    conflict: "REQ-131 の目的節は再発防止の機械検査は新設せず一回限りの機械検索による確認とすると定め、RU-0352 の補強対象観点 5 は ADF 固有履歴の検出を機械検査の統合対象に含める。"
    resolution: "日付・保留語は恒久機械検査とせず一回限りの全件確認で扱い、決定論的に検出できる構造と参照の整合性のみを機械検査に統合する。REQ-131 の目的節を現在形の分担へ更新する（ACT-REQ-004）。Q1 は利用者が選択しました（監督が伝達）。恒久の機械検査は作らず一回限りの全件確認で行い、該当する行は修正する。(a) で確定する。"
  - id: CR-004
    conflict: "DEC-065 決定4 は textlint、センチネル検査、決定的破損検査クラスを廃止している。括弧と引用符の開閉の対応の検査の追加は、廃止した決定的破損検査クラスの復活と読み得る。"
    resolution: "開閉の対応は構造と参照の整合性（REQ-010-071 の配布物の構造と参照の決定的整合性検査）として位置づけ、文章表層の品質検査は復活させない。Design に明記する（ACT-DESIGN-001）。括弧・引用符以外の Markdown 構文の破損は恒久機械検査の対象外とし、DEC-065 決定4 を維持する。Q4 は利用者が選択しました（監督が伝達）。(a) で確定する。"
  - id: CR-005
    conflict: "全件検査（Issue #4476）の引継ぎは、引用だけでは対象が 1 つに決まらない 2 規則（同一 Skill の scripts/lib と scripts/src の同名ファイル、docs の Design と authoring Skill の同名ファイル）について RU-0352 が正を決めるよう求める。"
    resolution: "所有者表現（Design 名、Skill 名、文書名）で絞った候補集合の中で、解決先が 1 つなら合格、0 なら未解決、2 つ以上なら曖昧として違反とする単一規則に一般化し、特定の配置を優先する特別規則と文脈による緩和は設けない。Design 名と節名の組で一意になる参照は曖昧とならない。Q2 は利用者から委任を受けた監督が代理で回答したものであり、(a) で確定する。"
  - id: CR-006
    conflict: "複合見出し（「・」で結ばれた見出し）の一部を引用する参照（case-auto Design「停止理由分類」節）が現 HEAD に残存する。"
    resolution: "包含一致は解決とせず、違反として引用側を実見出しの完全一致へ修正する。節名は見出しから分類用の装飾（先頭の「公開知識節：」等のラベル、末尾の括弧書き）を除いた名前とし、節名または見出し全体との完全一致を認めて候補を 1 つに限る。lifecycle の「共通報告・Decision・自律確定規約」節への名レベル参照と、case-close から case-run の「実行担当委譲契約（外部実行アダプター）」節への参照はこの形式で解決する。既知の 2 箇所 3 行（agentdev-workflow-case-auto の SKILL.md の 2 行と references/input-output-contract.md の 1 行）の修正をこの変更単位に含める。Q3 は利用者から委任を受けた監督が代理で回答したものであり、(a) で確定する。"
  - id: CR-007
    conflict: "RU-0352 の補強対象観点 4 は Script の公開操作の実在確認を含む。公開操作を機械検査するには操作一覧の解析か全 script への宣言様式の新設を要する。"
    resolution: "ファイルの実在のみを機械検査とし、公開操作の実在は対象外とする。公開操作への参照の既知の不整合は監査指摘 U03-V4-1（起動列）のみで、AG-006(2) と RA-006 でこの変更単位に修正する。U03-V4-1 以外に既知の不整合はない（出所: PR #4479 の分離記録）。Q6 は利用者が選択しました（監督が伝達）。(a) で確定する。"
  - id: CR-008
    conflict: "見出し名の存在を確認するテストは、REQ-125-016 の必須節の維持を検証する構造検証として読むことも、REQ-125-015 の削除可能性を損なう文言固定として読むこともできる。"
    resolution: "見出し名はプロンプト本文の文言に含まれ、固定すると節の削除・統合・改名を妨げるため REQ-125-015 違反として是正する。置き換えは RU-0352 の「検査目的を維持できることを確認してから置換」に従い、置き換えられないものは理由を記録して保持する。必須節の存在は契約を変更する変更単位のシナリオレビューへ移し、親文書から分割先への参照到達を検証する構造テストは文言の固定ではないため保持し、見出し存在 checker は新設しない。Q7 は利用者から委任を受けた監督が代理で回答したものであり、(a) で確定する。"
  - id: CR-009
    conflict: "新規の検査クラスは DEC-001 決定4 の 7 条件の立証を要する hard control であり、Decision を新設するか、Design に立証を記録するかが分かれる。"
    resolution: "既存のルール登録モデル（DEC-013）と plugin 型検証エンジン（DEC-065 決定3）への追加で、旧判断を置き換えないため Decision は新設しない。ルール単位の 7 条件の立証は各ルール文書に新規 IR 登録 gate (a)(b) の様式で記録し、検査クラス全体の根拠を Design に記録する（ACT-DESIGN-001）。DEC-006 の 3 層の重複なしの原則に従う。Q4 は利用者が選択しました（監督が伝達）。(a) で確定するため、Decision は新設しない。"
  - id: CR-010
    conflict: "PR #4479 の分離記録は U13a-V3-1 について「正規参照表・Design・REQ は 9」と記すが、REQ-036-002 と REQ-124-001 は「公開8コマンド」のままである。"
    resolution: "実ファイルを正として記録する。要件行の修正は RU-0352 の対象外とし、出所つきで review_dispositions に記録する。"
  - id: CR-011
    conflict: "全件検査（Issue #4476）から引継いだ未解決 3 件・近似一致 3 件・候補 2 件のうち 5 件は PR #4477 で解消済みで、受け入れ条件に「8 件」を使えない。"
    resolution: "現 HEAD（973d73850）で残存する 2 箇所 3 行を既知の未解決参照として扱い、受け入れ条件は残存分の解消と新規ルールの全量実行で違反 0 件とする。"
  - id: CR-012
    conflict: "手動 live 検証 script（scripts/self/release/case-auto-preparation-isolated.ts）は L90 が常時失敗する既知の失敗があり、PR #4479 は修正を別 Case としている。RU-0352 の横断回帰検証は既存テストスイートの合格を求める。"
    resolution: "同 script は bun test に発見されない手動検証であり、RU-0352 の完了判定に含めない。修正は別 Case の対象のままにし、出所つきで review_dispositions に記録する。"
  - id: CR-013
    conflict: "検証手段の区別（決定論的な検証と意味の検証）を全 Case の義務として読むと、既存の QG に新しい統制を追加することになる。"
    resolution: "REQ-125-031 は検証の所属を明示するのにとどめ、意味の検証はその契約を変更する変更単位で実施するものとする。毎 Case のシナリオレビューは要求しない。"
  - id: CR-014
    conflict: "RU-0352 の受け入れ条件は主要ワークフローの実機検証を求める一方、この変更単位で定義どおりに通過させられる workflow は、この要件の定義と実装の Case 自身が通過するものに限られる。"
    resolution: "実機検証の対象をこの Case 自身が通過する workflow（req-define、case-auto〔case-run を含む〕）に限定し、他は対象外とする。合格条件は完走の実行記録と、停止した場合の停止理由の分類と再開入口の記録とする。req-define 分の記録は監督が作成する。8 パターンは契約本文から期待される扱いをたどるシナリオレビューとし、Case Issue の SSoT コメントへ記録する。一意に読み取れないパターンは合格とは扱わず分離して記録する。Q5 は利用者から委任を受けた監督が代理で回答したものであり、(a) で確定する。"
  - id: CR-015
    conflict: "agentdev-authoring の実行時パス規約（references/runtime-path-rules.md、references/review-checklist.md）と Design の配置境界は `.opencode/skills/` を実行時パスの正とするが、導入 script は共有スキル入口投影 `.agents/skills/` を正とし旧配置を除去する。この規約は監査指摘 U03-V4-1 の発生源である一方、この変更単位に含めると合意済み RU-0352 の範囲を広げる。"
    resolution: "この変更単位に含めて修正する（AG-006(7)、REQ-133-005、ACT-DESIGN-004、RA-006）。Q9 は利用者が選択しました（監督が伝達）。(b) で確定する。"

# operation_units: 複数RU入力時の統合/分離結果
operation_units:
  - ou_id: OU-001
    source_ru: RU-0352
    target_req: REQ-010
    operation: append
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
    result: {}
  - ou_id: OU-002
    source_ru: RU-0352
    target_req: REQ-125
    operation: append
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
    result: {}
  - ou_id: OU-003
    source_ru: RU-0352
    target_req: REQ-133
    target_design: docs/designs/integrity/docs-spec-rebuild-integrity.md
    operation: create
    scale: large
    depends_on: ["OU-001", "OU-002"]
    recommended_order: 2
    issue_policy: epic
    result: {}
  - ou_id: OU-004
    source_ru: RU-0352
    target_req: REQ-131
    operation: update
    scale: large
    depends_on: ["OU-001", "OU-002"]
    recommended_order: 2
    issue_policy: epic
    result: {}

# test_strategy: 各合意項目（AG-*）の検証方法
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      検証エンジンを全量実行し、追加した検査クラスの検出件数と走査対象ファイル数を確認する。検査クラスごとの回帰テスト（正常例、違反例、境界例、許容例、再現例）を実行する。違反例では開閉の不整合、実在しない参照先、解決先が 2 つある参照を準備する。再現例は、複合見出しの一部引用、分類用のラベルや末尾の括弧書きを除いた節名による引用、見出し全体による引用、別 skill の SKILL.md の節への参照、「第N節」の表現、節「…」節「…」の入子形式を含む。
    pass_criteria: |
      配布対象 Markdown 全件で追加した検査クラスの検出が 0 件であること。走査対象ファイル数が配布対象 Markdown の実数（REQ-131-001 の計上対象外を除く）と一致すること。回帰テストの全例が合格し、違反例が検出され、許容例（コードブロック内の括弧、複数行の正常な文、見本の値、原本位置の案内、表セル内のエスケープ付きパイプを含む括弧、英字の箇条書き記号、共有スキル入口投影のルートから書いた実在するパス）が検出されないこと。Markdown リンクが backtick 運用の違反として報告されないこと。
  - id: TS-002
    target_item: AG-002
    verification: |
      候補抽出の対象を確認する（backtick 内パス、Markdown リンク、文書名・節名の引用、Skill 名）。strict の違反を注入した状態で push 前検証を実行する。push 前検証が実行する投影の検証エンジンで追加したルールが有効であることを確認する。変更ファイルを限定する検査では、全ファイルを対象とする case-close の profile で違反を注入して検出されることを確認する。
    pass_criteria: |
      見本の値、プレースホルダー、実行時の状態・入出力ファイル、利用プロジェクト側に置かれるファイル、`{}`、`<…>`、`*` を含む backtick 内の記述が候補に含まれないこと。違反時に push 前検証が停止すること。承認一覧への追加や warning への格下げによる解消が行われていないこと。走査対象ファイル数が配布対象 Markdown の実数（REQ-131-001 の計上対象外を除く）と一致すること。投影へ新規ルールが反映され、push 前検証の Step 1 と Step 2 が終了コード 0 であること。
  - id: TS-003
    target_item: AG-003
    verification: |
      REQ-131-001 の受け入れ条件と同じ検索パターン（ISO 形式の日付表現、保留を示す語）と計上対象外（src 配下の tests 配下、tools の Local 実装、ADF-COVERS 宣言の行）で配布領域を検索し、検出した行を全件分類する。検証エンジンのルール登録に日付・保留語を検出する規則が含まれないことを確認する。
    pass_criteria: |
      ADF 固有の変更履歴・保留に該当する行が 0 件で、履歴に該当しない行の理由を含む分類の記録が Case Issue の SSoT コメントにあること。日付・保留語を検出する恒常的な機械検査が追加されていないこと。
  - id: TS-004
    target_item: AG-004
    verification: |
      抽出条件（配布対象 Markdown を読み込むテストのうち、読み込んだ本文の見出し名・文・句への文字列一致による assertion。走査範囲は src/ と scripts/）で棚卸し対象のテストを走査し、SKILL.md と references/ の連結読込の有無を確認する。bun test を実行する。
    pass_criteria: |
      プロンプト本文の文・句・見出し名への文字列一致と連結読込が 0 件であること。機械的に消費される値（frontmatter のフィールド、公開 command 名、親が解析する出力の様式）の検証が残っていること。保持した検証（同価に置き換えられなかった検証とその理由、文言の固定ではない構造テスト）が一覧のとおりであること。bun test が fail 0 件であること。見出しの存在を確認する checker や文言の固定の別形が新設されていないこと。
  - id: TS-005
    target_item: AG-005
    verification: |
      process-conformance.test.ts を読み、連結読込（SKILL.md と references/ を結合して読み込む処理）の除去、run-gate のソース文字列への一致の置換、8 パターンの契約の文言固定の除去を確認する。run-gate の振る舞いテストを実行する。検証しなくなった契約と行先の一覧を確認する。
    pass_criteria: |
      同ファイルに連結読込が存在しないこと。run-gate の振る舞いがソース文字列によらないテストで検証され合格すること。抽出条件に該当するテストの処分（置換、削除、保持）と、保持した検証を同価に置き換えられない旨の根拠が一覧に残っていること。
  - id: TS-006
    target_item: AG-006
    verification: |
      (1) は req-file-manager の SKILL.md と save-procedure.md の .agentdev 表記を検索する。(2) は 3 script の USAGE と case-open の reference 文書（references/definition-pr-and-idempotency.md）の起動コマンド、golden を確認し、導入検証の check が通ることを確認する。(3) は provenance、bodyDigest、adoptionBasis を欠く受領記録で受領記録の照会と prior 照合が拒否されることを確認し、phase-theme-collaboration のテストを実行する。(4) は 4 ファイルのヘッダコメントを検索する。(5) は command-entry のテストを実行する。(6) は senpi の横断構造テストを実行する。(7) は agentdev-authoring の references/runtime-path-rules.md、references/review-checklist.md、Design の配置境界を読み、旧配置を正とする記述がないことを確認する。
    pass_criteria: |
      (1) 先頭ドットを欠く表記が 0 件で変更がないこと。(2) 起動列と起動コマンドが共有スキル入口投影の配布先パス（`.agents/skills/<skill>/scripts/src/<file>.ts`）で、golden が一致していること。(3) 3 フィールドの欠落が拒否され、旧様式を固定するテストが残っておらず、README に旧様式の記述がないこと。(4) 開発用の語彙が 0 件でアサーションに変更がないこと。(5) 固定一覧がなく全公開 command について合格すること。(6) src/codex/ と src/antigravity/ を参照する fixture が拒否されること。(7) agentdev-authoring の規則 4 箇所と Design の配置境界が共有スキル入口投影のパスを正としており、`.opencode/skills/` を正とする記述が 0 件であること。
  - id: TS-007
    target_item: AG-007
    verification: |
      規則の確定前に現 HEAD で検査クラスを暫定的に実行し、検出件数を分類して検証の記録に残す。追加した検査クラスを全量実行する。既知の最低例 2 箇所の引用が実在する見出しと完全一致していることを確認する。
    pass_criteria: |
      配布対象 Markdown 全件で未解決・曖昧な参照の検出が 0 件であること。暫定実行の検出件数の分類（真の欠陥・誤検出・参照ではないもの）が検証の記録に残っていること。既知の 3 行（case-auto の SKILL.md の 2 行と input-output-contract.md の 1 行）が実在する見出し名と完全一致していること。
  - id: TS-008
    target_item: AG-008
    verification: |
      8 パターンごとに、契約本文（case-run の SKILL.md と references/delegation-and-result.md、references/delegation-prompt-construction.md）の記載箇所から期待される扱いをたどり、判定結果を Case Issue の SSoT コメントへ記録する。req-define の実行記録は監督が作成し、実装（case-auto〔case-run を含む〕）の実行記録と同じコメントへ記録する。実行記録には対象の workflow、開始と終了の日時、到達した工程、結果（完走または停止）、停止した場合は停止理由の分類と再開入口を書く。完走の最終判定は Epic の横断最終検証まで保留し、この変更単位では実行記録と、停止した場合の停止理由の分類と再開入口の記録を確認する。
    pass_criteria: |
      8 パターンすべてに記載箇所・期待される扱い・判定結果があること。期待される扱いが一意に読み取れないパターンは合格とは扱われず、出所をつけて分離して記録され、受理条件の対象から外されていること。対象の workflow の実行記録があること。停止した場合は停止理由の分類と再開入口が契約どおり記録されていること。req-define 分の記録が監督によって作成されていること。bun test の結果が同じ記録に混ざっていないこと。
  - id: TS-009
    target_item: AG-009
    verification: |
      Design 3 文書の該当節を読み、更新後の記述を確認する。agentdev-workflow-inspect-docs の判断基準（references/req-structure-criteria.md、references/skill-structure-criteria.md）を読む。全量整合性検査を実行する。
    pass_criteria: |
      検証エンジンに追加しないとする旧の境界の記述、「実装は別作業単位」の記述、Markdown リンクを違反信号とする記述、現行の実装に存在しない規則名が残っていないこと。判断基準 2 ファイルに開閉の対応と参照先の実在・一意性の観点が残っていないこと。検査クラス全体の根拠が 7 条件について配布物整合性検査ルール Design に記録されていること。意味診断側に決定論的に検出するようになった観点が残っていないこと。全量整合性検査で Design の検出が 0 件であること。
  - id: TS-010
    target_item: AG-010
    verification: |
      全量整合性検査（検証エンジンの cli.ts）、検証エンジンのテストスイート（bun test を pre-push Step 2 と同じく src/common/skills/repo-agentdev-integrity/scripts/ を対象に実行）、bun test（src 側の skill script テスト、repo ルート系）、変更した .ts を持つ package の型検査、配布依存境界 gate、push 前検証を実行し、終了コードと保存ログの先頭行を確認する。
    pass_criteria: |
      列挙した各検証が終了コード 0 で完了し、fail 0 件であること。型検査は package ディレクトリを cwd にした正規形で実行し、usage の出力と終了コード 0 の組合せを合格として扱わないこと。bun test の copy 投影（.opencode/skills/repo-agentdev-integrity/scripts/）が対象 0 件・終了コード 1 となる構造的性質が検証の記録に残っていること。

# realization_actions: 実現面の変更方針
realization_actions:
  - id: RA-001
    concern: 配布対象 Markdown の構造と参照の整合性を検証エンジンの IR ルールとして実装する
    responsibility: "既存の整合性検査（repo-agentdev-integrity）のルール登録へ 1 ルール 1 ファイルで追加する。既存の関心は既存のコアを拡張する（backtick パスは既存の参照パス解決のコアへ参照元ファイル相対・配布単位ルート相対・投影ルート相対の解決順を追加し、文脈による緩和は新規の解決規則では用いない。Markdown リンクは既存の相対リンク検査の対象を配布 Markdown へ拡張、Skill 名は既存の Skill 参照検査へ実在しない Skill 名の検出を追加。名前による参照は新規 IR ファイルとし、既存の IR-062 の規則文書を現行の解決規則へ更新する）。開閉の対応は新規 IR ファイルとし、引用符の文字集合に backtick を含めず、検出事項分類は既存の 6 分類のいずれかに割り当てて詳細はサブカテゴリとしてルール文書に記す。trusted-distribution-gate には重ねて実装しない。各ルール文書に新規 IR 登録 gate (a)(b) を記録し、検出方法に誤検出の抑制方式を書く。所有者表現の文法と索引に載せる表記はルール文書が定める。ルール文書とルールカタログを同じ変更で更新し、新規 IR ファイルの対応宣言を sidecar へ追加する。"
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/ の rules/ と engine/（markdownLinks の抽出は既存、消費ルールを追加）
      - docs/designs/integrity/rules/ と docs/designs/integrity/integrity-rule-catalog.md
      - docs/designs/integrity/rules/IR-062-reference-path-existence.md
      - traceability/ 配下の sidecar
      - ルール数の固定記述（src/common/skills/repo-agentdev-integrity/SKILL.md、src/common/skills/repo-agentdev-integrity/rules/index.ts、docs/designs/integrity/integrity-engine-plugin-architecture.md）
    intent: "先行する是正で解消した文章の欠落・破損と参照の不整合の再発を、配布先で顕在化する前に公開前の機械検査で防ぐ"
    verification_refs: ["TS-001", "TS-002"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: push 前検証が実行する投影へ新規ルールを反映する
    responsibility: "pre-push は .opencode/skills 配下の投影の cli.ts を実行するため、新規ルールファイルを投影へ同一変更で反映する"
    ownership_hints:
      - scripts/git-hooks/pre-push
      - .opencode/skills/repo-agentdev-integrity/
    intent: "追加した検査クラスが push 前検証で実際に実行されるようにする"
    verification_refs: ["TS-002"]
    source_items: ["AG-002"]
  - id: RA-003
    concern: 既知の未解決参照 2 箇所 3 行を修正し、暫定実行の検出件数を分類する
    responsibility: "agentdev-workflow-case-auto の SKILL.md にある case-auto Design の節への参照 2 行と、references/input-output-contract.md にある SKILL.md の節への参照 1 行を実在する見出し名への完全一致へ修正する。規則の確定前に現 HEAD で検査クラスを暫定的に実行し、検出件数を真の欠陥・誤検出・参照ではないものに分類して検証の記録に残す。誤検出が多数を占める場合は候補抽出と許容条件を再審し、真の欠陥は直接修正する。"
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-auto/SKILL.md
      - src/common/skills/agentdev-workflow-case-auto/references/input-output-contract.md
      - docs/designs/commands/case-auto.md
    intent: "追加した検査クラスを配布対象 Markdown 全件で違反 0 件で通過させる"
    verification_refs: ["TS-007"]
    source_items: ["AG-007"]
  - id: RA-004
    concern: process-conformance.test.ts の文言固定と連結読込を是正する
    responsibility: "SKILL.md と references/ を連結して読み込む処理を除き、SKILL.md 単独または参照先単独の読取に分割する。プロンプト本文の文・句・見出し名への文字列一致を除き、機械的に検証できる目的は run-gate 等の振る舞いの検証として保持する。run-gate のソース文字列への一致は、検査目的を維持できることを確認してから、行動テストで同価に検証できるものを振る舞いのテストへ置き換え、既存の run-gate.test.ts と重複する場合は除く。同価に置き換えられないものは保持してその理由を検証の記録に残す。8 パターンの契約の意味はシナリオレビューへ移す。"
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/scripts/tests/process-conformance.test.ts
      - src/common/skills/agentdev-workflow-case-run/scripts/tests/run-gate.test.ts
    intent: "REQ-125-015 の削除可能性を回復し、連結読込が通常経路の欠落を見逃す構造を除く"
    verification_refs: ["TS-004", "TS-005"]
    source_items: ["AG-005"]
  - id: RA-005
    concern: 棚卸し対象のテストの文言固定を是正する
    responsibility: "抽出条件（配布対象 Markdown を読み込むテストのうち、読み込んだ本文の見出し名・文・句への文字列一致による assertion。走査範囲は src/ と scripts/）に該当する process-conformance.test.ts 以外のテストを是正する。fixture やエンジン出力の検証、文言の固定ではない構造テストは対象外とする。ファイル単位の処分（置換、削除、保持）を検証の記録に残す。"
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/scripts/tests/ 配下の record-comments のテスト
      - src/common/skills/agentdev-workflow-case-auto/scripts/tests/wave-gate.test.ts
      - src/common/skills/agentdev-workflow-case-close/scripts/tests/ の final-acceptance と close_mechanical_steps の各テスト
      - src/common/skills/agentdev-workflow-backlog-auto/tests/ の serialization-queue-pins と ru-numbering-history の各テスト
      - src/common/skills/agentdev-workflow-templates/tests/case-issue-records-sections.test.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts
      - scripts/self/release/epic-reflect-coordination.test.ts
      - scripts/self/release/realization-actions-contract.test.ts
    intent: "配布文書の削除・統合・縮小を可能にし、文言の一致で契約の存在を検証したことにしない"
    verification_refs: ["TS-004"]
    source_items: ["AG-005"]
  - id: RA-006
    concern: 機械工程 script の起動列と agentdev-authoring の実行時パス規約を配布先の投影パスへ修正する（U03-V4-1）
    responsibility: "case-open、case-ready、case-close の機械工程 script の USAGE 文字列と、case-open の reference 文書の起動コマンドを共有スキル入口投影の配布先パス（`.agents/skills/<skill>/scripts/src/<file>.ts`）へ変更する。USAGE を固定する golden を同じ変更で再生成する。agentdev-authoring の実行時パス規約（references/runtime-path-rules.md の配置対応表と記述規則の 2 箇所、references/review-checklist.md の OK 例と確認項目の 2 箇所）と Design（docs/designs/skills/agentdev-authoring.md の配置境界の実行時パスの規定）を、共有スキル入口投影の `.agents/skills/` を正とする現行の配置へ修正する。"
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts
      - src/common/skills/agentdev-workflow-case-ready/scripts/src/accept_definition_checks.ts
      - src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts
      - src/common/skills/agentdev-workflow-case-open/references/definition-pr-and-idempotency.md
      - scripts/self/case-gate-shared-lib-b1-1/ の golden
      - scripts/install.ps1 の MechanicalStepProbeContract
      - src/common/skills/agentdev-authoring/references/runtime-path-rules.md
      - src/common/skills/agentdev-authoring/references/review-checklist.md
      - docs/designs/skills/agentdev-authoring.md
    intent: "配布先に存在しない source ツリーのパスを起動コマンドとして案内しない"
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-007
    concern: 受領記録の旧様式の互換読み取りを除く（U08-V10-001）
    responsibility: "受領記録の frontmatter 検証で provenance、bodyDigest、adoptionBasis を必須とし、キーの欠落を null と区別して拒否する。旧様式を固定するテストを欠落時の拒否へ反転する。script の README から旧様式の記述を除く。受理結果のエントリの読み取りは変更しない。移行スクリプトは置かない。"
    ownership_hints:
      - src/common/skills/agentdev-phase-theme-collaboration/scripts/lib/schema.ts
      - src/common/skills/agentdev-phase-theme-collaboration/scripts/tests/received.test.ts
      - src/common/skills/agentdev-phase-theme-collaboration/scripts/tests/receive.test.ts
      - src/common/skills/agentdev-phase-theme-collaboration/scripts/README.md
    intent: "AGENTS.md 最上位制約1（後方互換性は維持しない）に合わせ、互換読み取りとそれを固定するテストを除く"
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-008
    concern: 配布テストのヘッダコメントから開発用の語彙を除く（U12-RU-1）
    responsibility: "4 ファイルのヘッダコメントから、トレーサビリティの対応を開発リポジトリの sidecar が保持する旨の記述を除く。アサーションは変更しない。"
    ownership_hints:
      - src/common/skills/agentdev-epic-tracker/scripts/tests/tracking-table.test.ts
      - src/common/skills/agentdev-workflow-templates/tests/case-issue-records-sections.test.ts
      - src/common/skills/agentdev-workflow-backlog-auto/tests/serialization-queue-pins.test.ts
      - src/common/skills/agentdev-workflow-backlog-auto/tests/ru-numbering-history.test.ts
    intent: "AGENTS.md 最上位制約10（配布物ゼロ汚染）に合わせ、開発用トレーサビリティ情報を配布物に残さない"
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-009
    concern: 公開 command 名の固定一覧を除く（U13a-V3-1）
    responsibility: "公開 command 名の一覧を配布 command の配置から導出し、第二の固定一覧を持たない。各公開 command が対応する workflow skill へ解決することの検証は保持する。"
    ownership_hints:
      - src/common/skills/agentdev-skill-resolution/scripts/tests/command-entry.test.ts
      - src/common/commands/agentdev/README.md
    intent: "正規参照表との二重管理による陳腐化をなくす（REQ-010-062）"
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-010
    concern: senpi の非参照境界を全ホスト接続領域へ拡張する（U14-V3-2）
    responsibility: "senpi の tool 領域の README の拘束条件と横断構造テストを、他のホスト接続領域すべてを参照しないことを検証する形へ拡張する。git 管理対象の 4 領域（src/opencode/、src/senpi/、src/codex/、src/antigravity/）を正とし、git 非追跡の領域は列挙対象外とする。"
    ownership_hints:
      - src/senpi/tools/README.md
      - src/senpi/tools/tests/structure.test.ts
      - docs/designs/foundations/multi-host-canonical-model.md
    intent: "ホスト接続領域の増加後に追跡対象の一部が検査の網外になる状態を解消する"
    verification_refs: ["TS-006"]
    source_items: ["AG-006"]
  - id: RA-011
    concern: 8 パターンの契約シナリオレビューと主要ワークフローの実機検証を記録する
    responsibility: "8 パターンごとに契約本文の記載箇所、期待される扱い、判定結果を Case Issue の SSoT コメントへ記録する。実機検証の対象はこの要件の定義と実装の Case 自身が通過する workflow（req-define、case-auto〔case-run を含む〕）とし、その実行記録をもって証拠とする。req-define 分の記録は監督が作成する。完走の最終判定は Epic の横断最終検証の義務として保持し、bun test の結果とは別に記録する。"
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-run/SKILL.md
      - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
      - src/common/skills/agentdev-workflow-case-run/references/delegation-prompt-construction.md
    intent: "自然言語契約の意味の検証を文言の一致に押し込まず、決定論的な検証と区別して記録する"
    verification_refs: ["TS-008"]
    source_items: ["AG-008"]
  - id: RA-012
    concern: 日付・保留語の一回限りの全件確認を行う
    responsibility: "REQ-131-001 の受け入れ条件と同じ検索パターンと計上対象外で配布領域を検索し、検出した行を全件分類して検証の記録に残し、ADF 固有の変更履歴・保留に該当する行は修正する。この確認は、配布領域を変更する他の実行単位の完了後の状態に対して行う。"
    ownership_hints:
      - src/common/ 配下の配布領域
      - src/opencode/、src/senpi/、src/codex/、src/antigravity/ のホスト接続領域
    intent: "恒常的な機械検査を新設せずに、配布領域の履歴・保留記録の不在を確認する"
    verification_refs: ["TS-003"]
    source_items: ["AG-003"]
  - id: RA-013
    concern: IR 別関連マッピング表と要件影響マップへ新規検査クラスの行を追加する
    responsibility: "新規 IR の追加にあたり、docs/designs/integrity/rule-ownership.md の IR 別関連マッピング表と docs/designs/responsibilities/req-impact-map.md へ新規検査クラスの行をルール文書とルールカタログと同じ変更で追加する。ルールドメイン一覧は規則追加ごとの同期対象外とする。"
    ownership_hints:
      - docs/designs/integrity/rule-ownership.md
      - docs/designs/responsibilities/req-impact-map.md
    intent: "正規契約から機械検査までの所有関係を一方向に保つ（REQ-047）"
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]
  - id: RA-014
    concern: inspect-docs の判断基準から機械的検出へ移した観点を除く
    responsibility: "agentdev-workflow-inspect-docs の references/req-structure-criteria.md と references/skill-structure-criteria.md から、docs-check が検査するようになった観点（括弧と引用符の開閉の対応、参照先の実在と一意性）を除く。構文健全性の観点は残す。"
    ownership_hints:
      - src/common/skills/agentdev-workflow-inspect-docs/references/req-structure-criteria.md
      - src/common/skills/agentdev-workflow-inspect-docs/references/skill-structure-criteria.md
    intent: "Design と意味診断の判断基準の分担を一致させ、同じ観点を二重に診断しない（REQ-036-008）"
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]

# review_dispositions: 採否判断の記録
review_dispositions:
  - id: RD-001
    source_ru: RU-0352
    source_item: 対象-1
    disposition: partially_covered
    reason_code: scope_changed
    reason: "機械検査の統合は AG-001 と AG-002 で扱う。観点 4 の「公開操作の実在確認」と観点 5 の「ADF 固有履歴の検出」は恒久機械検査の対象外へ変更した（Q1・Q6 とも利用者が (a) を選択。監督が伝達）。観点 1 の「明確な構文欠落」は括弧・引用符の開閉のみと読み、それ以外の Markdown 構文の破損は恒久機械検査の対象外とした（Q4 は利用者が (a) を選択。監督が伝達）。参照パスは先頭要素が src/、docs/ である原本位置の案内を解決対象外とした（出所: 対論型レビューの反証と Reviewer の再評価）。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0352
    source_item: 対象-2
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-005 と AG-004 で扱う。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0352
    source_item: 対象-3
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-008 と AG-010 で扱う。実機検証の対象は Q5 への回答で確定する。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0352
    source_item: 対象外-1
    disposition: not_applicable
    reason_code: excluded_by_ru
    reason: "RU の対象外。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0352
    source_item: 対象外-2
    disposition: not_applicable
    reason_code: excluded_by_ru
    reason: "RU の対象外。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0352
    source_item: 対象外-3
    disposition: not_applicable
    reason_code: excluded_by_ru
    reason: "RU の対象外。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0352
    source_item: 要件化の方向-1
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-001 と AG-002 で扱う。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0352
    source_item: 要件化の方向-2
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-004 で扱う。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0352
    source_item: 決定的受け入れ条件-1
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "REQ-133-001 と REQ-133-002 で扱う。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0352
    source_item: 決定的受け入れ条件-2
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "REQ-133-004 で扱う。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0352
    source_item: 決定的受け入れ条件-3
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "REQ-133-007 と REQ-133-008 で扱う。"
    evidence:
      path: .agentdev/backlog/req-units/RU-0352.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0352
    source_item: 引継ぎ-未解決3件
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-007 で扱う。うち 2 件は PR #4477 で解消済み（出所: Issue #4476、PR #4478 の引継ぎ節）。"
    evidence:
      path: src/common/skills/agentdev-workflow-case-auto/references/input-output-contract.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0352
    source_item: 引継ぎ-近似一致3件
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-007 で扱う。うち 1 件は PR #4477 で解消済み。残存 1 件 2 行の扱いは Q3 への回答で確定する（出所: Issue #4476、PR #4478 の引継ぎ節）。"
    evidence:
      path: src/common/skills/agentdev-workflow-case-auto/SKILL.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0352
    source_item: 引継ぎ-候補2件
    disposition: covered
    reason_code: already_satisfied
    reason: "2 件とも PR #4477 で解消済み（U07-C-5、U09-V9-2。出所: Issue #4476、PR #4478 の引継ぎ節）。U07-C-5 は src/common/skills/agentdev-artifact-validation/SKILL.md、U09-V9-2 は src/common/skills/agentdev-traceability/scripts/lib/links.ts で解消済み。"
    evidence:
      path: src/common/skills/agentdev-artifact-validation/SKILL.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0352
    source_item: 引継ぎ-曖昧2規則
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-001 の解決規則（一意のみ合格）で扱う。Q2 への回答で確定する（出所: Issue #4476、PR #4478 の引継ぎ節）。"
    evidence:
      path: docs/designs/integrity/distribution-boundary.md
      section: 配布物本文の記述規則
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0352
    source_item: 監査-U02-V9-02
    disposition: not_applicable
    reason_code: not_defect
    reason: "誤検出。対象の .agentdev 表記は 4 件すべて先頭ドット付き（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: src/common/skills/agentdev-req-file-manager/references/save-procedure.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0352
    source_item: 監査-U03-V4-1
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-006(2) と RA-006 で扱う。"
    evidence:
      path: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0352
    source_item: 監査-U08-V10-001
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-006(3) と RA-007 で扱う。"
    evidence:
      path: src/common/skills/agentdev-phase-theme-collaboration/scripts/lib/schema.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0352
    source_item: 監査-U12-RU-1
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-006(4) と RA-008 で扱う。"
    evidence:
      path: src/common/skills/agentdev-epic-tracker/scripts/tests/tracking-table.test.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0352
    source_item: 監査-U13a-V3-1
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-006(5) と RA-009 で扱う。"
    evidence:
      path: src/common/skills/agentdev-skill-resolution/scripts/tests/command-entry.test.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0352
    source_item: 監査-U14-V3-2
    disposition: covered
    reason_code: mapped_to_agreed_items
    reason: "AG-006(6) と RA-010 で扱う。"
    evidence:
      path: src/senpi/tools/tests/structure.test.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0352
    source_item: report-definition-U01-V3-01
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/req-define/references/adversarial-review-insertion.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0352
    source_item: report-definition-U03-V1-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: traceability/agentdev-workflow-case-open.yaml
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-024
    source_ru: RU-0352
    source_item: report-definition-U03-V2-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/requirements/REQ-021.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-025
    source_ru: RU-0352
    source_item: report-definition-U03-V2-2
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。docs 側の実在しない script の引用であり、配布 Markdown を対象とする検査クラスの範囲に含まれない（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/case-ready.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-026
    source_ru: RU-0352
    source_item: report-definition-U03-V3-2
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-027
    source_ru: RU-0352
    source_item: report-definition-U03-V3-3
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/case-ready.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-028
    source_ru: RU-0352
    source_item: report-definition-U04-V1-001
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/requirements/REQ-096.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-029
    source_ru: RU-0352
    source_item: report-definition-U04-V2-001
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。U13a-V3-1 の是正（テスト側）と隣接するが、要件行の修正は Definition 変更である。REQ-036-002 も同じ旧表記を持つ（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/requirements/REQ-124.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-030
    source_ru: RU-0352
    source_item: report-definition-U04-V3-002
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。docs 側の実在しない test の引用であり、配布 Markdown を対象とする検査クラスの範囲に含まれない（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/skills/agentdev-workflow-backlog-auto.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-031
    source_ru: RU-0352
    source_item: report-definition-U04-V3-003
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/backlog-auto/references/review-stage.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-032
    source_ru: RU-0352
    source_item: report-definition-U05-V3-002
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/intake-promote.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-033
    source_ru: RU-0352
    source_item: report-definition-U05-V3-003
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/learning-promote.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-034
    source_ru: RU-0352
    source_item: report-definition-U06-V3-01
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/commands/inspect-docs/references/disposition-stage.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-035
    source_ru: RU-0352
    source_item: report-definition-U07-V1-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。対応宣言の欠落であり、この要件の実装とは別の要件行の宣言である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: traceability/agentdev-artifact-validation.yaml
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-036
    source_ru: RU-0352
    source_item: report-definition-U09-V2-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/requirements/REQ-012.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-037
    source_ru: RU-0352
    source_item: report-definition-U09-V2-2
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。同一 REQ への行追加（REQ-125-031）と隣接するが、既存行の意味変更を伴う Definition 変更である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/requirements/REQ-125.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-038
    source_ru: RU-0352
    source_item: report-definition-U09-R1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/foundations/project-extensions.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-039
    source_ru: RU-0352
    source_item: report-definition-U09-R4
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。対応宣言の付け先の変更であり、この要件の実装とは別の要件行の宣言である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: traceability/agentdev-traceability.yaml
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-040
    source_ru: RU-0352
    source_item: report-definition-U10-V1-01
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。対応宣言の欠落であり、この要件の実装とは別の成果物の宣言である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: src/common/commands/agentdev/templates/
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-041
    source_ru: RU-0352
    source_item: report-definition-U10-V3-02
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。配置位置を伴わない template 参照の修正は、参照先の指定を要する Design 側の判断である。新規の名前による参照の検査クラスが配布 skill の reference 内の参照を検出した場合はこの要件の是正対象となる（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: src/common/skills/agentdev-workflow-templates/references/issue-progress-sections.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-042
    source_ru: RU-0352
    source_item: report-definition-U10-V5-01
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。監査単位の範囲外として報告された事項である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: src/common/commands/agentdev/templates/case-run/standard.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-043
    source_ru: RU-0352
    source_item: report-definition-U12-V4-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。docs 側の実在しない file 名であり、配布 Markdown を対象とする検査クラスの範囲に含まれない（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/designs/foundations/project-extensions.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-044
    source_ru: RU-0352
    source_item: report-definition-U12-§5
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。要件・Design 側の確定事項として別の合意を要する（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: src/common/skills/agentdev-project-extensions/references/command-integration-contracts.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-045
    source_ru: RU-0352
    source_item: report-definition-U13b-V1-01
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。対応宣言の欠落であり、この要件の実装とは別の要件行の宣言である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: traceability/agentdev-gh.yaml
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-046
    source_ru: RU-0352
    source_item: report-definition-U14-V1-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。対応宣言の欠落であり、この要件の実装とは別の成果物の宣言である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-047
    source_ru: RU-0352
    source_item: report-definition-U14-V2-1
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。U14-V3-2 の是正と隣接するが、要件行の修正は Definition 変更である（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: docs/requirements/REQ-099.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-048
    source_ru: RU-0352
    source_item: report-definition-U14-V3-4
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。Design 同型の表現であり、配布物単独では是正できない（出所: Issue #4477、PR #4479 の分離記録）。"
    evidence:
      path: src/senpi/README.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-049
    source_ru: RU-0352
    source_item: 追加-REQ-036-002
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。公開コマンド数の旧表記「公開8コマンド」が残る要件行（正規参照表は 9）。PR #4479 の分離記録には挙げられていない。"
    evidence:
      path: docs/requirements/REQ-036.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-050
    source_ru: RU-0352
    source_item: 追加-case-auto-preparation-isolated
    disposition: rejected
    reason_code: out_of_scope
    reason: "手動 live 検証 script の既知失敗（L90）。PR #4479 の検証証跡が修正を別 Case としており、bun test に発見されないため RU-0352 の完了判定に含めない。"
    evidence:
      path: scripts/self/release/case-auto-preparation-isolated.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-051
    source_ru: RU-0352
    source_item: 追加-REQ-099-002
    disposition: rejected
    reason_code: out_of_scope
    reason: "RU-0352 の対象外。2 ホスト期の表現のまま残る要件行（REQ-099-002、REQ-099-004）。要件行の修正は Definition 変更であり、この要件の検査クラスの統合とは別の変更である。"
    evidence:
      path: docs/requirements/REQ-099.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-052
    source_ru: RU-0352
    source_item: 追加-case-run-旧配置投影の記述
    disposition: rejected
    reason_code: out_of_scope
    reason: "agentdev-workflow-case-run の worktree 内の投影の状態に関する記述のうち、ジャンクション投影 `.opencode/skills/agentdev-*` を現行の投影として扱う 3 箇所（SKILL.md の worktree の投影の説明、references/subagent-protocol.md の投影の状態の説明 2 箇所）。この配置は導入 script の stale 除去対象であり、この要件の機械検査の候補（`*` を含む backtick 内の記述と裸文の記述は候補外）にもならないため採用しない。記述の修正は intake から別の変更単位で扱う（出所: 対論型レビューの Reviewer 再評価 A の最終報告と stream B の B-02 の訂正）。"
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/subagent-protocol.md
      section: null
      checked_at_commit: null
    related_removed_items: []

# assembly_evidence: 局所修正・追記の組立検査証拠。optional soft-contract
assembly_evidence:
  - target_file: docs/requirements/REQ-010.md
    target_content_sha256: 519dbb02deda0458d03a3bf7972d337dcd265e872dc7a9dc5fd819c4f9fec73a
    check_scope: {"heading":"## 適用範囲","start_line":52,"end_line":67}
    execution_conditions: {"operation":"replace","old_text_sha256":"fc915e62aa076c45e6f6da662b80607e62babd99346537e93504158d9c0dc5bc","new_text_sha256":"21a9c39477b1e9cc017ee48295317df3eea9b68d2d5315e31e957c868695ddc0","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":0}
    executed_at: 2026-12-20T04:44:44.275Z
  - target_file: docs/requirements/REQ-131.md
    target_content_sha256: 1fcd492740ff3581320e575525babee046a4df0b1e3de939a83c8fe5e82e905b
    check_scope: {"heading":"## 目的","start_line":10,"end_line":15}
    execution_conditions: {"operation":"replace","old_text_sha256":"ec30f6d4c2193928ea4322550d8f072a2bc99971c9e2eea827f53e114efedc03","new_text_sha256":"297f155d7e349a2a61f5067030e70eb516b491a44420861d2f0e9a44d6bc76f0","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-20T04:44:44.447Z
  - target_file: docs/designs/integrity/docs-spec-rebuild-integrity.md
    target_content_sha256: 806551bebe1ff0be8bf36f13199f4c4129c909a26d3c4118cf4fbfb74ce79087
    check_scope: {"heading":"## 検査バックエンド責務分担（検証エンジン cli.ts vs inspect-* skills）","start_line":13,"end_line":38}
    execution_conditions: {"operation":"replace","old_text_sha256":"a9a6f39becea653fd68c6666bc4985721ebee5bdda85c8c4fc03bec285fae11e","new_text_sha256":"71d9fdfb437044289e229e99c3c7c63cc4ece9f4a53df681a5027bbb3e90030c","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":32,"added":32,"removed":18}
    executed_at: 2026-12-20T04:44:44.528Z
  - target_file: docs/designs/integrity/distribution-boundary.md
    target_content_sha256: efcf59b5f8773cc37f92837a3e78e8ca6b5b37565f304eeb0b8ed48dd78f032a
    check_scope: {"heading":"## 配布物本文の記述規則","start_line":47,"end_line":67}
    execution_conditions: {"operation":"replace","old_text_sha256":"3a0c55b53fcdbac0a7775f60ec3a9c3deb56601e3ca94c0209438887027c1029","new_text_sha256":"d6c32441b859acdc76d025d958c03ba459c7f30d7a0e4aea1969bcbc5621248f","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":3,"added":3,"removed":3}
    executed_at: 2026-12-20T04:44:44.620Z
  - target_file: docs/designs/commands/inspect-docs.md
    target_content_sha256: 9713a0a131477e9e01f4b29de6c7ddd77d34085918e852cb038188e0c9741f85
    check_scope: {"heading":"## 現在の動作","start_line":52,"end_line":69}
    execution_conditions: {"operation":"replace","old_text_sha256":"cc0dd8b65c480cfa5d414f653fcca18fcb7a8b726b9455ba9db3236282e13c16","new_text_sha256":"8e4ffe047532969265710ebff3c4d9c64ec8f58276dd29e6a1fc6bc46110e80f","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-20T04:44:44.731Z
  - target_file: docs/designs/skills/agentdev-authoring.md
    target_content_sha256: b90a46850ed9e4558d2afd0a7dca068ca68b38f3e4d9729b208377099be43ff4
    check_scope: {"heading":"### 配置境界","start_line":34,"end_line":42}
    execution_conditions: {"operation":"replace","old_text_sha256":"51fc7f617d372d12097e6380930a42117e053fd5c3bd0db5d54a90f847d9067f","new_text_sha256":"a7fe718a845d6691bb514e6ddbb42440fb88e08ba48d5356e312bcf1b7a0cc40","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-20T04:44:44.821Z

# important_change_notices: STEP-9 のドラフト保存より前に実行出力へ通知した重要変更の記録（通知日時、対象の ACT-ID、通知の要旨）。
important_change_notices:
  - notified_at: "2026-12-20T03:32:23Z"
    act_ids: ["ACT-REQ-005", "ACT-DESIGN-001"]
    summary: "Decision を新設しない（CR-009）。ADF 固有履歴（観点 5）と Script の公開操作の実在（観点 4）を恒久機械検査の対象から外し、観点 1 の「明確な構文欠落」を括弧・引用符の開閉のみと読み、それ以外の Markdown 構文の破損を対象外とする狭窄を質問として提示した（Q1・Q4・Q6）。実行単位の依存辺（OU-004 は U1・U2 の完了後）と REQ-133-008 の文言を段階名参照へ変えたことを通知した。"
  - notified_at: "2026-12-20T04:19:31Z"
    act_ids: ["ACT-REQ-005", "ACT-DESIGN-001", "ACT-DESIGN-003"]
    summary: "convergence audit の結果（閉じられる）と、Design から現行実装のない検出名 2 項目を除いたこと、実行経路と lint_skills.ts の事実を原文で確定したことを通知した。agentdev-authoring の実行時パス規約をこの変更単位に含めるか（Q9）、走査対象に repo-local の skill を含めること、既知の未解決参照を 2 箇所 3 行と数えることを提示した。"

# boundary_risk_analysis: 変更誘発境界リスク分析（5観点境界）の確認記録。導出した case-specific risk は test_strategy へ投影する（QG-1 観点 12）。
boundary_risk_analysis:
  change_summary: "検証エンジンへの配布対象 Markdown の構造と参照の整合性検査クラスの統合（規則、回帰テスト、投影への反映）、プロンプト本文の文言を固定するテストの是正、機械工程 script と受領記録の検証の是正、Design 3 文書の現行化"
  observations:
    - viewpoint: dependency boundary
      crosses_boundary: true
      change: "新規規則が、参照解決の共有 lib、検証エンジンの本文抽出、配布対象の一覧、規則登録に依存する。push 前検証は copy 投影の検証エンジンを実行する。"
      risk: "規則登録または変更ファイルに対応する規則の選択に新規規則が含まれない、または投影へ新規規則が反映されないと、検査が実行されないまま合格する。共有 lib の解決順の変更が既存規則の検出を変える。"
      verification_refs: ["TS-001", "TS-002", "TS-010"]
    - viewpoint: client/server boundary
      crosses_boundary: false
      change: "検証エンジンはローカルの CLI であり、server との入出力契約を持たない。USAGE 文字列の変更は起動列の表示のみで、入出力形式を変えない。"
      risk: null
      verification_refs: []
    - viewpoint: execution boundary
      crosses_boundary: true
      change: "strict の新規検査が、push 前検証（全量実行）と、全ファイルを対象とする case-close の変更ファイル限定検査の実行経路で有効になる。保存工程（docs/designs/*.md とその結合ファイル）と case-run（docs/、traceability/、AGENTS.md、README.md）の変更ファイル限定検査は配布物を走査しないため、Design 側の見出し改名で壊れた配布物の参照は push 時まで検出しない。"
      risk: "Design 側の見出し改名で壊れた配布物の参照は、保存工程と case-run では検出されず、case-close でもその Case が当該配布物を変更した場合に限り検出される。確実な検出点は push 前検証で、そこで停止する。違反の注入に対して push 前検証が停止しない。"
      verification_refs: ["TS-002", "TS-008"]
    - viewpoint: build/runtime boundary
      crosses_boundary: true
      change: "新規規則の TypeScript モジュールと、配布対象 Markdown の候補集合の導出が実行時構成に加わる。"
      risk: "候補集合が配布対象の実物より狭いと、検査対象外のファイルがある状態で違反 0 件と報告される。型の不整合がテストスイートの実行を妨げる。"
      verification_refs: ["TS-001", "TS-002", "TS-010"]
    - viewpoint: environment propagation boundary
      crosses_boundary: true
      change: "機械工程 script の起動列と golden を配布先の投影パスへ変更し、agentdev-authoring の実行時パス規約と Design の配置境界を現行の配置へ修正する。Windows 環境でファイルを編集する。"
      risk: "起動列のパス形式が導入検証が呼び出す入口と一致せず、配布先で起動列どおりに実行できない。編集時に文字符号化と行末が壊れる。"
      verification_refs: ["TS-006", "TS-010"]

# split_forecast: SPLIT 予兆の意味評価の記録（draft-meta.split-forecast。QG-1 観点 8）。計測値は補助情報であり、SPLIT 要否は意味評価で判断する。
split_forecast:
  - target: "REQ-010"
    metrics:
      requirement_lines: 33
      concern_classifications: 1
      artifact_types: 1
    signals: {}
    assessment: "現行 30 行に追加する 3 行は既存の要件行と同じ形式（1 行が 1 検査クラス）で、docs-check の検査責務という単一の関心に収まる。SPLIT 候補と評価しない。"
    proposal: "SPLIT の提示は不要。APPEND を継続する。"
  - target: "REQ-125"
    metrics:
      requirement_lines: 29
      concern_classifications: 1
      artifact_types: 1
    signals: {}
    assessment: "現行 28 行に追加する 1 行は配布成果物の検証に関する要件で、REQ-125 の関心に収まる。SPLIT 候補と評価しない。"
    proposal: "SPLIT の提示は不要。APPEND を継続する。"
  - target: "REQ-131"
    metrics:
      requirement_lines: 5
      concern_classifications: 1
      artifact_types: 1
    signals: {}
    assessment: "目的節の 1 文の更新であり、要件行は変わらない。SPLIT 候補と評価しない。"
    proposal: "SPLIT の提示は不要。UPDATE を継続する。"
  - target: "new"
    metrics:
      requirement_lines: 8
      concern_classifications: 1
      artifact_types: 6
    signals:
      artifact_type_mixing: "規則、テスト、script、Design、README など複数の成果物種別を対象に含む（先行する是正の再発防止と横断回帰検証の完了という一回限りの到達状態を表すため）"
    assessment: "関心は単一（この変更単位の到達状態）で、各要件行は同じ完了条件の一部を表す。成果物種別の多様さは実行単位の分解（case_open_hints の U1 から U3）で扱い、REQ の分割には当たらない。SPLIT 候補と評価しない。"
    proposal: "SPLIT の提示は不要。scale large の分解計画を case-open の参考情報として示す。"

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: true
  decomposition:
    - key: U1
      name: 検査器統合と既知参照の解消
      includes:
        - 検査クラスのルール実装と回帰テスト
        - ルール文書とルールカタログの更新
        - IR 別関連マッピング表と要件影響マップへの行追加
        - 投影への反映
        - Design 3 文書の現行化（ACT-DESIGN-001〜003）と inspect-docs の判断基準 2 文書の更新（RA-014）
        - 既知の未解決参照 2 箇所 3 行の修正と暫定実行による検出件数の分類
      depends_on: []
    - key: U2
      name: 文言固定テストの是正と監査指摘の是正
      includes:
        - process-conformance.test.ts の是正
        - 棚卸し対象テストの是正
        - U03・U08・U12・U13a・U14 の是正
        - agentdev-authoring の実行時パス規約 4 箇所と Design の配置境界の修正（ACT-DESIGN-004）
      depends_on: []
    - key: U3
      name: 意味的検証と実機検証
      includes: ["8 パターンのシナリオレビュー記録", "日付・保留語の一回限り全件確認", "完了検証"]
      depends_on: ["U1", "U2"]
  wave_hints:
    - "Wave 1: U1 と U2 は並列実行可。U2 の RA-006 の起動列は ACT-DESIGN-002 の投影ルート相対の解決と同じ形式を使い、U1 の規則との突合は U1・U2 完了後の全量実行で確認する。"
    - "Wave 2: U3 は U1 と U2 の完了後"
    - "bun test を含む重い検証は Wave 内で直列に実行する。並行負荷による wall-clock timeout は直列で再実行して判定し、初回の fail を記録に残す。"
```

# summary

<!-- 【任意】 人間可読サマリ。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

RU-0352 の要件ドラフト。配布対象 Markdown の構造と参照の整合性検査（括弧と引用符の開閉の対応、backtick パスと Markdown リンクの解決、Design 名・節名、Skill 名、Skill 内文書の文書名・節名、Script ファイル名による参照の解決先の実在と一意性）を docs-check の検査クラスとして既存の整合性検査へ統合し、プロンプト本文の文言を固定するテストを REQ-125-015 に適合させて是正し、横断監査から引き継いだ監査指摘と U03-V4-1 の発生源を処分し、8 パターンの契約シナリオレビューとこの要件の Case が通過する workflow の実機検証を記録する到達状態を定める。対論型レビューの convergence audit を完了し、未解決の質問はない。
