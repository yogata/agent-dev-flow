---
draft_type: req_draft
topic_slug: agentdev-gh-body-file-sha256-and-catalog-expansion
status: saved
created_at: "2026-12-22T14:19:04.815Z"
source_rus:
  - RU-0353
---


# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
work_type: feature

# scale: standard / large（全 work_type で設定可。未設定の場合は standard 準拠）
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: "agentdev_gh の本文ファイル入出力と sha256 照合、操作カタログの拡充（RU-0353）。本文を入力とする書き込み操作 7 操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）の本文をファイルパス（body_file）でのみ受け取るようにし、文字列の本文入力を廃止する。書き込みの成功確認を送信本文と読み戻し本文の改行正規化後の sha256 の一致で行い、成功結果に sha256 を含める。issue_read と pr_read に本文の出力先ファイルへの出力を加える。body_file と出力先パスに作業ツリー配下と許可された一時領域の境界を設ける。操作カタログに pr_close と pr_list を追加し、pr_read の成功結果に CI 検査結果を含める。Local 版のマージ結果と Pull Request の状態の判定を Pull Request 単位に変える。本文ファイル入出力と sha256 照合は REQ-134 として新設し、操作カタログの拡充は REQ-011 へ 5 行を追加し、REQ-011-030 と対象外を更新する。Design は 4 文書 7 節を更新する。Decision は新設しない。6,000 字の分割手順と投稿後のバイト一致比較の手順の常設、Definition 編集の機械抽出と適用後の突合の手順化、コメント一覧の本文ファイル出力は対象外とし、後二者は後続の要件単位に引き継ぐ。"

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
    content: |-
      agentdev_gh の本文を入力とする書き込み操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）は、本文をファイルパス（body_file）でのみ受け取る。文字列の本文の入力は廃止し、公開入力契約から除く。文字列の本文を含む要求は副作用の発生前に入力契約違反として拒否する。文字列とファイルの双方を受け取る二重モードは設けない（REQ-134-001）。
      対象は 7 操作すべてとし、操作ごとの移行期間や併用期間は設けない。本文ファイルの読み取りは Tool の engine が行い、GitHub 版と Local 版の runner、ホスト接続領域の adapter は読み取り済みの本文を受け取る。ホストの公開スキーマは手で記述され追加のプロパティを許さないため、body_file と読取操作の出力先パスを、操作の原本テーブル、契約型、公開スキーマのすべてに追加する。操作の原本テーブルの更新だけで全ての接続経路へ反映されることを契約テストで確認する（GitHub I/O 操作契約 Design「本文のファイル入出力と sha256 照合」節）。
  - id: AG-002
    content: |-
      body_file と読取操作の出力先パスにパスの境界を設ける。解決結果が (1) Tool の実行コンテキストが示す作業ツリーのルート配下、(2) 許可された一時領域であるメイン repo root 配下の `.agentdev/tmp/` のいずれかにある場合にのみ受理し、領域外と解決不能のパスは副作用の発生前に path-unresolvable として拒否する（REQ-134-002）。判定はシンボリックリンクとジャンクションを解決した実パスで行い、プロセスのカレントディレクトリには依存しない。オペレーティングシステムの一時領域は許可しない。
      許可された一時領域の定義は Design が持つ。`.agentdev/tmp/` の配置規則は一時ファイルの配置規律（REQ-018-008、worktree root 相対）が所有し、この変更で再定義しない。worktree から呼び出された場合にメイン repo root 側の `.agentdev/tmp/` を許可する規則は、issue_close の終了前提の判定記録の保存場所の解決規則と同一である。
      境界の目的は事故的な迂回と規律欠落の抑止であり、同一マシン上の悪意ある呼出元の防御は対象外とする。作業ツリー内の任意のファイルは読み取り可能であるため、境界は秘匿情報の漏洩に対するセキュリティ境界ではない（issue_close の終了前提と同じ限界の宣言）。境界は Tool の入出力パスに適用されるものであり、呼出側が受け取った本文ファイルを別の領域へ複製することを妨げない。
      この境界は新規の hard control であるため、新規統制追加の原則（DEC-001 決定4）の 7 条件を次のとおり立証する。(1) 問題: 本文の文字列引数への依存によって LLM の引数再生成による本文の汚染と欠損が複数回観測されており、本文ファイル化はその解消である。ファイルからの読み取りを正規経路にすると同時に、正規経路から任意のファイルを GitHub へ送る経路が開く。この経路への境界の不在は、いまだ観測された問題ではなく、本文ファイル化と一体で導入する予防である。(2) 被害: 作業ツリー外の秘匿情報（資格情報、環境の設定ファイル）が本文として GitHub へ書き込まれる被害は取り消せない。(3) 他の手段で防げないこと: engine が本文ファイルを読み取る構造では、呼出側へのガイダンスだけでは読み取るファイルを制限できない。(4) 強制: engine によるパスの解決と拒否として機械的に強制できる。(5) 正規所有者: GitHub I/O 操作契約 Design「本文のファイル入出力と sha256 照合」節。(6) 削除と簡略化: 文字列の本文入力と、それを前提とした呼出側の手順（本文の短縮、確認不一致時の再生成）を削除する。(7) 再評価条件: 一時資材の 3 層分離（一時ファイル、工程間の引継ぎ、恒久証跡の保存先と寿命）の定義が確定して許可された一時領域の見直しが必要になった時点、および境界が正規の呼出しを拒否したことが観測された時点。
  - id: AG-003
    content: |-
      本文ファイルは UTF-8（BOM なし）のテキストであることを要求する。ファイルが存在しない、読み取れない、BOM を含む、UTF-8 として厳密に復号できない（不正なバイト列を含む）いずれかの場合は、副作用の発生前に入力契約違反として拒否する。復号は不正なバイト列を検出する方式で行い、検出されずに置き換えられた文字を本文として送らない（REQ-134-003）。
  - id: AG-004
    content: |-
      本文を書き込む操作の成功確認は、送信した本文と読み戻した本文を同一の改行正規化（CRLF を LF へ置換し、末尾の改行を除去する）で正規化した後の sha256 の一致によって行う。正規化の規則は本文を扱う 7 操作で同一とし、読み戻した本文が一致しない場合は成功を返さない。文字数や行数の比較では検出できない同数の文字置換も検出する。pr_create の base と head の照合は維持する（REQ-134-004、REQ-011-035）。
      期待値は Tool が送信する本文から計算し、呼出元から期待値の入力を受け取らない。本文を書き込んだ操作の成功結果に、照合に使用した正規化後の本文の sha256 を含める。呼出側はこの値を、原本ファイルに同一の正規化を施して独立に計算した値と機械的に比較し、目視による一致判断に代替させない（REQ-134-005）。GitHub 側の保存時の改行の扱いは実装時に実測し、正規化の規則が 7 操作で同一になることを確認する。
  - id: AG-005
    content: |-
      issue_read と pr_read は、本文の出力先ファイルパスを任意の入力として受理する。指定時は読み取った本文の改行を LF に正規化して UTF-8（BOM なし）で保存し、成功結果に出力先のパスと出力した本文（ファイルの内容そのもの）の sha256 を含め、本文全文を含めない。出力先への書込みに失敗した場合は成功を返さない。出力ファイルは呼出側が読み取るため操作ごとの Tool による自動削除の対象とせず、回収は呼出側の責務とする。出力先の指定がない場合は本文を成功結果に含む（REQ-134-006）。
      REQ-011-030「Pull Request 読取（pr_read）は Pull Request 本文（body）を成功結果に含むこと」は、出力先の指定時に本文全文を含めないことと両立しないため、出力先の指定時は sha256 を含める旨を追記して更新する。
      コメント一覧（comment_list）の本文ファイル出力とコメント更新（comment_update）の本文ファイルの作成方式はこの変更の対象外とする。後続の要件単位（RU-0354「一時資材・SSoT 記録の 3 層分離」）が、SSoT コメント 1 件追記契約と comment_update の全文置換の衝突の方式選定をこの変更の成果を入力として行うため、そこに引き継ぐ。出典は RU-0353 の Sources（本文ファイル渡しの候補が対象とする書き込み系操作 6 操作）と RU-0354 の要件化の方向である。
  - id: AG-006
    content: |-
      操作カタログに pr_close と pr_list を追加し、pr_read の成功結果に CI 検査結果を含める。カタログは 20 操作から 22 操作となる（REQ-011-036、REQ-011-037、REQ-011-038）。
      pr_close は Pull Request を統合せずに閉じる WRITE とし、閉じた後に読み戻して対象の state が closed であることを確認する。pr_list は READ とし、issue_list と同じ完全一覧・安全上限・絞り込みの規律に従う。pr_read の CI 検査結果は各検査の名前と結論の一覧と、成功・失敗・保留・検査なしの別による集約とする。Local 版は CI を持たないため検査なしを返し、検査なしを失敗として扱わない。Pull Request の reopen 操作はカタログに含めない。
      case-ready は設計PRの CI 検査結果を pr_read で確認し、失敗がある場合は統合しない。REQ-011 の対象外「Pull Request の close・reopen 操作」は reopen 操作のみに更新する。生 gh の読み取り例外を正規文書化する代替案は採用しない。
  - id: AG-007
    content: |-
      Local 版の Pull Request の単位と状態を次のとおり定める。Pull Request の実体はローカルIssueの `## マージ前確認` セクションであり、各セクションの PR head 行が Pull Request を識別する。Pull Request の状態の正はセクション内の PR 状態行（`### PR state:`、値は open または closed）とし、pr_create は open を記録し、pr_close は closed へ置換する。状態行のないセクションは open とみなす。
      pr_merge は対象セクションの PR head 行から取り込み元ブランチを取得してマージ結果を記録し、マージ結果は取り込み元ブランチ（PR head）によって統合した Pull Request に紐づける。取り込み元ブランチを記録しないマージ結果は、どの Pull Request にも紐づかず、pr_merge の再統合の拒否、pr_mergeable、pr_read の state のいずれの判定にも用いない。同一の Pull Request について結果が PASS のマージ結果は高々 1 つとし、結果が PASS のマージ結果が既に記録された Pull Request への pr_merge は拒否する。同一 Issue に紐づく他の Pull Request のマージ結果は、対象の Pull Request の作成・読取・統合の成否に影響しない（REQ-011-039、REQ-011-040）。
      pr_read の state は、PR 状態が closed なら closed、そうでなければ対象の Pull Request に紐づく結果 PASS のマージ結果があれば merged、なければ open とする。pr_mergeable は、PR 状態が open で対象の Pull Request に紐づく結果 PASS のマージ結果がなければ MERGEABLE、そうでなければ UNKNOWN を返し、CONFLICTING は返さない。Issue の status は state と mergeable の判定条件に含めない。PR 状態行のないセクションへの pr_close は closed の PR 状態行をセクションへ追加し、merged の Pull Request への pr_close は拒否する。これにより、設計PRと実装PRを伴う Case で、設計PRの取り込みの後に実装PRの pr_create の成功確認が失敗することはない。GitHub 版は Pull Request を head ブランチで特定しており、変更しない。
  - id: AG-008
    content: |-
      この変更の対象外とし、次のとおり扱う。
      (1) 6,000 字を上限とする本文の分割手順と、投稿後の改行正規化済みバイト一致比較の手順: 常設しない。本文はファイルで渡し、Tool が sha256 で照合するため、呼出側での分割とバイト比較を要しない。転記を誘発する既存の手順（本文の短縮、確認不一致時の本文の再生成）は body_file を使う手順に置き換える。出典は RU-0353 の Sources（長文日本語の LLM 手転写の再発と 6,000 字分割・投稿後バイト一致比較の標準手順化の候補）と要件化の方向。
      (2) Design 編集の oldText と newText の実ファイルからの機械抽出（一意性確認）と、case-open と case-ready の適用後の verbatim 突合（行単位・全件・HEAD 実測）の手順化: この変更では扱わず、case 系 workflow 契約・機械工程の整合（RU-0359）の主題に含まれる判断候補として引き継ぐ。RU-0359 の主題は prepare_definition_pr.ts の行構造検査と case-open と case-ready の機械工程の手順である。RU-0359 の Sources と要件化の方向にこの項目は明示されていないため、RU-0359 の要件定義で引き継ぎの受理を突合する。出典は RU-0353 の要件化の方向と RU-0359 の Sources と要件化の方向。
      (3) コメント一覧の本文ファイル出力とコメント更新の本文ファイルの作成方式: RU-0354 に引き継ぐ。
      (4) Pull Request の reopen 操作、review 系操作、pr_update による base branch の変更: カタログに追加しない。
      (5) REQ-011-013 に環境依存の例として記載された `--body-file`: gh のオプションの取り扱いを Tool 内部に隠蔽する例として成立しているため変更しない。Design の「ローカル版実装差し替え」節と runner の注釈、README に残る、body_file を前提としない `--body-file` の記述は更新する。
  - id: AG-009
    content: |-
      配布物は、agentdev_gh の本文を文字列引数で組み立てる手順、本文を短縮して引数に収める手順、確認不一致時に本文を再生成する手順を含まない（REQ-134-007）。Issue と Pull Request の更新は、issue_read と pr_read の本文ファイル出力で得た本文ファイルを機械的な置換・追記で編集し、そのファイルを body_file として渡す。本文候補をサブエージェントから親エージェントへ渡す委譲接続点はファイルパスで受け渡す規律を維持し、Tool の本文指定は body_file とする。
      agentdev-issue-management Design の委譲接続点の節にある引用（REQ-031-003/025/026）は、いずれもファイルパスでの受け渡しを定める行ではない（REQ-031-003 は case-run の外部書き込みの成功確認、REQ-031-025 と REQ-031-026 は docs 整合性検査の起動と変更ファイル検出）ため、REQ-134-001 の参照に修正する。
  - id: AG-010
    content: |-
      Decision は新設せず、承認済みの Decision の記述は変更しない。本文の入力形式と操作カタログは GitHub I/O 操作契約 Design が所有する。Local 版のマージ結果の単位の変更は、既存の統制変更の原則（DEC-067）に従う変更であり、マージ結果の単位を定める Decision はない。パスの境界は新規の hard control であるため、新規統制追加の原則（DEC-001 決定4）の 7 条件の立証を合意内容に記録する。
      work_type は feature、scale は large とする。実行単位の分解は case-open が決定し、この draft は分解の参考情報を示す。Issue の階層は case-open が決定する。
      変更の完了後、agentdev_gh の契約テストとローカル版実装のテストを含む bun test、変更した .ts を持つ package の型検査、全量整合性検査、この変更の要件行を指定したトレーサビリティ検査がすべて終了コード 0 で合格すること。新規 REQ の番号 REQ-134 は draft 作成時点（main 306ca92e8、REQ の最大番号 REQ-133）の採番の見込みであり、保存時に採番される。

# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: create
    target: new:github-io-body-file-and-sha256-verification
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-009"]
    content: |
      ---
      id: REQ-134
      title: "GitHub I/O の本文ファイル入出力と sha256 照合"
      created: ""
      updated: ""
      ---

      ## 目的

      LLM が本文を文字列引数として生成・再構成することで生じる本文の転記誤り、圧縮、欠損を、GitHub I/O を担う Tool の操作契約によって構造的に排除する。本文はファイルで受け渡し、書き込みの成功は正規化後の本文の sha256 の一致で確認し、読み取った本文はファイルへ出力して呼出側が再構成せずに編集できるようにする。
      操作の種別と操作カタログは REQ-011 が、本文の構造とテンプレートは agentdev-workflow-templates が、ファイルパスで本文候補を受け渡す委譲接続点の規律は agentdev-issue-management Design が、検証に伴う一時資材の配置は REQ-018-008 が、それぞれ既に定め、本 REQ は Tool の操作契約における本文の入出力の形式と照合を定める。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-134-001 | agentdev_gh の本文を入力とする書き込み操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）は、本文をファイルパス（body_file）でのみ受け取ること。文字列の本文入力は公開入力契約に含めず、これを含む要求は副作用の発生前に入力契約違反として拒否すること | 7 操作の公開入力契約、公開される Tool スキーマ、実行時 validator のいずれにも文字列の本文入力が存在しないこと。文字列の本文を含む要求が GitHub 版、Local 版、ホスト接続領域の adapter のすべてで副作用の発生前に拒否されること | TS-001, TS-002 |
      | REQ-134-002 | body_file と本文の出力先のパスは、Tool の実行コンテキストが示す作業ツリーの配下、および Design が定める許可された一時領域のいずれかに解決できる場合にのみ受理すること。領域外のパスは副作用の発生前に拒否すること。パスの解決はプロセスのカレントディレクトリに依存しないこと | 作業ツリー配下と許可された一時領域のパスが受理されること。領域外（オペレーティングシステムの一時領域を含む）、シンボリックリンクやジャンクション経由で領域外へ解決されるパス、解決不能のパスが副作用の発生前に拒否されること。カレントディレクトリを変えても受理の判定が変わらないこと | TS-003 |
      | REQ-134-003 | 本文ファイルが存在しない、読み取れない、UTF-8（BOM なし）のテキストとして厳密に読み取れない、のいずれかの場合は、副作用の発生前に入力契約違反として拒否すること。検出されずに置き換えられた文字を本文として送信しないこと | 不在、読取不能、BOM あり、不正なバイト列を含むそれぞれの本文ファイルで要求が拒否され、外部副作用と読み戻し確認が発生しないこと | TS-004 |
      | REQ-134-004 | 本文を書き込む操作の成功確認は、送信した本文と読み戻した本文を同一の改行正規化（CRLF を LF へ置換し、末尾の改行を除く）で正規化した後の sha256 の一致によって行うこと。正規化の規則は本文を扱う 7 操作で同一とすること。読み戻した本文が一致しない場合は成功を返さないこと | 7 操作のそれぞれで、読み戻した本文の末尾の改行や CRLF の差があっても同一の sha256 で成功すること。本文の 1 文字の置換、空行の欠落がある場合に成功が返らないこと | TS-005, TS-006 |
      | REQ-134-005 | 本文を書き込んだ操作の成功結果に、照合に使用した正規化後の本文の sha256 を含めること。呼出側はこの値を、原本ファイルから独立に計算した値と機械的に比較すること | 成功結果の sha256 が、送信した本文ファイルに同一の正規化を施して計算した sha256 と一致すること | TS-007 |
      | REQ-134-006 | Issue 読取（issue_read）と Pull Request 読取（pr_read）は、本文の出力先ファイルパスを任意の入力として受理すること。指定時は読み取った本文の改行を LF に正規化して UTF-8（BOM なし）で当該ファイルへ保存し、成功結果に出力先のパスと出力した本文の sha256 を含め、本文全文を含めないこと。出力先への書込みに失敗した場合は成功を返さないこと | 出力先の指定時に、本文ファイルが LF・UTF-8（BOM なし）で生成され、その内容が読み取り対象の本文の改行を LF に正規化した値と一致すること。成功結果の sha256 が生成されたファイルの内容の sha256 と一致すること。成功結果に本文全文が含れないこと。出力先への書込みに失敗した場合に成功が返らないこと。出力先の指定がない場合は本文を成功結果に含むこと | TS-008 |
      | REQ-134-007 | 配布物（command、skill、参照文書）は、agentdev_gh の本文を文字列引数で組み立てる手順、本文を短縮して引数に収める手順、確認不一致時に本文を再生成する手順を含まないこと。Issue と Pull Request の更新は、読取操作が出力した本文ファイルを機械的に編集して body_file へ渡すこと | 配布対象 Markdown にこれらの手順が 0 件であること。Issue と Pull Request の本文を更新する呼出箇所で body_file を渡す呼出しが確認できること | TS-009 |

      ## 適用範囲

      - 対象: GitHub I/O を担う agentdev_gh の本文を扱う操作契約（入力、出力、成功確認、失敗の意味）と、それを提供する Custom Tool、Local 実装、ホスト接続領域の adapter。agentdev_gh の本文を扱う操作を呼び出す command、skill、参照文書の手順。Pull Request を統合せずに閉じる操作、Pull Request 一覧、Pull Request 読取の CI 検査結果は REQ-011 が定める。
      - 対象外: 本文の生成、構造、テンプレート（agentdev-workflow-templates）。コメント一覧の本文ファイル出力と、コメント更新の本文ファイルの作成方式。Tool の入出力パス以外の場所への本文ファイルの複製、一時ファイルの寿命と回収（REQ-018-008）。本文の文字数の上限と分割の手順。Design 編集の機械的な抽出と適用後の突合（case 系 workflow の Definition 適用の手順）。

      ## 検証

      表の検証 ID は親 Case の要件ドラフトに定義する検証義務を指す。検証結果とその根拠は親 Case の記録から読み戻せるようにする。
  - id: ACT-REQ-002
    artifact: req
    operation: append
    target: docs/requirements/REQ-011.md
    target_area: "## 要件"
    source_items: ["AG-006", "AG-007"]
    content: |
      | REQ-011-036 | Pull Request を統合せずに閉じる操作（pr_close）を提供すること。pr_close は WRITE とし、閉じた後に読み戻して対象 Pull Request の state が closed であることを確認してから成功を返すこと。Pull Request の reopen 操作は操作カタログに含めないこと |
      | REQ-011-037 | Pull Request 一覧（pr_list）を提供すること。pr_list は READ とし、Issue 一覧（issue_list）と同じ完全一覧・安全上限・絞り込みの規律に従うこと（REQ-011-027、REQ-011-033） |
      | REQ-011-038 | Pull Request 読取（pr_read）は成功結果に対象 Pull Request の CI 検査結果（各検査の名前と結論の一覧、および成功・失敗・保留・検査なしの別による集約）を含むこと。CI を持たない実装は検査なしを返し、検査なしを失敗として扱わないこと。CI 検査結果は時間変化し得る READ 値であり、連続読取の一致を成功条件としないこと |
      | REQ-011-039 | Pull Request 読取（pr_read）の state は対象の Pull Request 自身の状態から判定すること。同一 Issue に紐づく他の Pull Request のマージ結果によって、対象の state を merged としないこと |
      | REQ-011-040 | Pull Request 統合（pr_merge）のマージ結果は、統合した Pull Request ごとに記録し、記録から対象の Pull Request を一意に特定できること。結果が成功のマージ結果が既に記録された Pull Request の再統合は拒否し、同一 Issue に紐づく他の Pull Request のマージ結果を理由に pr_merge を拒否しないこと。GitHub 版と Local 版の物理写像は Design が定めること |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-011.md
    target_area: "## 要件"
    source_items: ["AG-005"]
    content: |
      | REQ-011-030 | Pull Request 読取（pr_read）は Pull Request 本文（body）を成功結果に含むこと。ただし本文の出力先ファイルの指定を受けた場合は、成功結果に本文全文を含めず、出力した本文の sha256 を含むこと（REQ-134-006）。Pull Request 更新操作（pr_update）を提供し、title と body を項目単位の部分更新（指定されていない項目の保持）の対象とし、読み戻しによって要求値の反映を確認してから成功を返すこと |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-011.md
    target_area: "### 対象外"
    source_items: ["AG-006"]
    content: |
      ### 対象外

      外部連携を行わない内部 command および skill を対象外とする。

      本文生成ロジックを対象外とする。

      完了判定ロジックを対象外とする。

      Epic 依存判定ロジックを対象外とする。

      capture 分類ロジックを対象外とする。

      harness 固有詳細（agent 名、model 名、必須 skill 名、timeout、再試行等）を対象外とする。

      実行計画内部形式を対象外とする。

      コード構造・テスト構造を対象外とする。

      操作カタログ拡張に伴う対象外: Issue 削除操作、Pull Request の reopen 操作、Pull Request review の作成、inline review comment の作成・編集・削除、assignee 操作、milestone 操作、GitHub Projects 操作、lock / unlock、pin / unpin、pr_update による base branch 変更と draft 状態変更、GitHub API 全機能の網羅
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/responsibilities/custom-tool-contracts.md
    target_design:
      operation: update
      domain: responsibilities
      slug: custom-tool-contracts
    target_area: "## 対象操作の境界（初期セット）"
    source_items: ["AG-004", "AG-005", "AG-006", "AG-007"]
    content: |
      ## 対象操作の境界（初期セット）

      操作カタログを以下の22操作として定義する。

      - 基本操作: issue_create、issue_read、issue_update、issue_close、pr_create、pr_read、pr_merge、pr_changed_files、pr_mergeable、pr_update、pr_close、pr_list
      - 追跡Issue操作: issue_list、issue_reopen
      - Release 操作: release_create、release_list、release_read、release_publish。Release 草稿作成（release_create）はタグ名、タイトル、本文、prerelease を入力とする WRITE であり、作成後の読み戻しでタグ対応・draft 状態・prerelease を VERIFY し、本文は「本文のファイル入出力と sha256 照合」節の照合を行う。Release 一覧読取（release_list）と Release 読み戻し（release_read）は READ であり、タグと Release の対応確認用に正規化して返す。Release 公開（release_publish）はタグ名と公開承認の根拠（承認した HITL 質問 ID・回答の記録参照）を入力とする WRITE であり、対象 Release の draft 解除のみを行い（タイトル・本文・prerelease を変更しない）、作成後の読み戻しで draft=false・published_at を VERIFY する。承認根拠の検証は Tool 境界では構造検査（必須・非空・形式）までとし、参照された承認記録の実在・承認済み確認は呼出元 workflow の責務とする（Tool は実行機構であり、判断・承認の所有者は Workflow／利用者側）。release_create の入力契約には公開モード（draft の解除、publish 相当のフィールド）を含めず、契約外の公開指定フィールドを含む要求は副作用発生前に入力契約違反として拒否する
      - Comment 操作: comment_create、comment_list、comment_update、comment_delete。Comment は Issue と Pull Request の会話コメントを同一の論理リソースとして扱う。comment_list の各要素は commentId、body、createdAt、updatedAt、url を返す。comment_update と comment_delete は commentId を対象識別子として使用する。commentId の公開型は文字列とし、GitHub 実装は数値コメント id を文字列化する
      - 廃止済み操作: issue_comment（body あり＝追加、body なし＝読取の二重モード）は正規操作カタログから除去済みであり、ADF 内部の呼出元は Comment 操作への移行が完了している。GitHub 版・Local 版のいずれの実装にも issue_comment は存在せず、廃止は確定している
      - pr_create の入力契約・対象識別契約: Pull Request 作成の公開入力契約は GitHub Draft PR を生成する入力（draft）を含まない。契約外の draft フィールドを含む要求は副作用発生前に REQ-011-028 の入力契約違反として拒否する（REQ-011-031）。Draft 状態は pr_read による観測対象であり、作成・更新操作での指定・変更の対象としない。作成対象の Case（Issue）は公開入力契約による明示的な対象識別（対象番号の指定）で解決する。Local 実装は対象を最新Caseの推測で解決せず、対象識別を欠く要求は副作用発生前に入力契約違反として拒否する。GitHub 実装は対象識別を受理するが PR 作成の対象解決には使用せず、対象は head branch で特定する（受理条件差は本 Design が宣言する例外であり、pr_merge の commitHash と同一の形式。両版の公開契約の同一性は維持する）
      - pr_create の読戻し照合: 成功確認（VERIFY）は作成時送信値と読戻し値の一致を base・head・body の3項目すべてで必須とし、各項目の不一致は成功確認を拒否する。読戻しに必要な取得情報（base・head・body の取得、head の短縮形式〔branch 名〕と完全形式〔owner:branch〕等の物理表現の正規化を含む）は runner 実装が取得し、比較は正規化後の論理値で行う
      - pr_read の拡張: 成功結果に Pull Request 本文（body）と Pull Request の Draft 状態を表す boolean（isDraft）を含む。GitHub backend は対象 Pull Request の実際の Draft 状態を isDraft に写像し、Local backend は false を返す（REQ-011-032）。本文の出力先ファイルの指定を受けた場合は成功結果に本文全文を含めず、出力した本文の sha256 を含める（「本文のファイル入出力と sha256 照合」節。REQ-011-030、REQ-134-006）。本文の論理的な範囲はローカル版の物理写像（ローカルIssue共通スキーマ Design）に従い、読み取りと更新が round-trip 可能な同一の論理範囲（ローカル版ではマージ前確認・Design確定候補・Findings / Capture候補の3セクション群の直列化）とする
      - pr_update: title と body を対象とする項目単位の部分更新操作。指定されていない項目は保持し、更新後は読み戻しによって要求値の反映を確認する。ローカル版では Pull Request タイトルの正をマージ前確認セクション内の PR タイトル行とし、pr_update の title は同行を置換する
      - pr_close と pr_list: Pull Request を統合せずに閉じる pr_close は WRITE であり、閉じた後に読み戻して対象 Pull Request の state が closed であることを VERIFY する（REQ-011-036）。Pull Request 一覧の pr_list は READ であり、issue_list と同じ完全一覧・安全上限・絞り込みの規律に従う（REQ-011-037）。Pull Request の reopen 操作はカタログに含めない
      - pr_read の CI 検査結果: pr_read の成功結果に対象 Pull Request の CI 検査結果（各検査の名前と結論の一覧、および成功・失敗・保留・検査なしの別による集約）を含める（REQ-011-038）。GitHub backend は GitHub の検査結果をこの正規化へ写像し、Local backend は検査なし（一覧は空、集約は none）を返す。CI 検査結果は時間変化し得る READ 値であり、連続読取の一致を要求しない。検査なしは失敗として扱わない
      - Pull Request の単位とマージ結果: pr_read・pr_update・pr_merge・pr_close の対象は単一の Pull Request であり、その state は対象自身の状態から判定する（REQ-011-039）。pr_merge のマージ結果は統合した Pull Request ごとに記録し、記録から対象の Pull Request を一意に特定できるものとする（REQ-011-040）。GitHub backend は Pull Request を head ブランチで特定し、Local backend の物理写像はローカルIssue共通スキーマ Design が定める
      - pr_merge の入力契約: pr_merge はローカル版の取り込み確認情報として commitHash（文字列、任意フィールド）を受理する。ローカル版では必須として検証し（実在確認）、GitHub 版では受理してマージ動作には使用しない
      - issue_update の部分更新不変条件: 変更を要求していない追跡Issue軸（role）を保持する。VERIFY の照合対象は追跡軸の完全一致と要求通常ラベルの包含とし、確認時点での第三者による通常ラベル追加を不変条件違反として失敗扱いにしない
      - issue_reopen の追跡Issue取扱い: 再オープンによって role と通常ラベルを保持する。追跡状態の再オープン遷移（クローズ済み→検討中）は本文の状態保持節の更新として呼出側が行い、Tool は追跡状態遷移を機械適用しない。Case Issue には追跡状態遷移を適用しない。既に open の追跡Issueへの再オープンは要求的状態の確認をもって冪等に成功とする

      VERIFY 適用（READ / WRITE 分離）:
      - WRITE 操作（issue_create、issue_update、issue_close、issue_reopen、comment_create、comment_update、comment_delete、pr_create、pr_update、pr_merge、pr_close、release_create、release_publish）: 副作用そのものを読み戻し、要求した状態の反映と保持対象不変条件の維持を確認する。Comment WRITE は対象 Comment の存在・本文で判定し、Issue / Pull Request の open / closed 状態を成功証拠として使用しない
      - READ 操作（issue_read、issue_list、comment_list、pr_read、pr_list、pr_changed_files、pr_mergeable、release_list、release_read）: 取得結果の構造と契約上必要な意味的整合性を確認する。時間変化し得る値（mergeable、isDraft 等）について連続読取の一致を要求せず、取得時点の状態を正規化して返す。pr_mergeable は単一読取の正規化結果を返し、直後の再読取との一致確認を行わない

      一覧完全性:
      - issue_list、pr_list と comment_list は Tool 内部で必要なページをすべて取得し、完全一覧として返す。上位層は GitHub API のページングを指定しない
      - フィルタ可能な軸（state、labels 等）はサーバ側絞り込みクエリへ推送し、安全上限への到達可能性を低減する。上限値は本 Design のパラメータとして定義する
      - issue_list の search 指定はサーバ側絞り込み推送の対象である（REQ-011-033）。search 指定時は search/issues エンドポイント（q=repo:{owner}/{repo} is:issue state:{state} {search} in:title label:...）へ切替え、クライアント側 title フィルタ（title.includes）は Local 版のみの実現手段とする。search 未指定時は従来どおり list 系クエリの完全走査とする
      - 物理写像差異の宣言（REQ-011-024）: GitHub 版 in:title は tokenized 照合であり substring と異なり前方部分文字列照合（例: 「REQ-012」で「REQ-0122」を拾う）が成立しない場合がある。重複回避検索の呼出側は検索キー選定でこの差を考慮する。Local 版は includes() を維持し同一観測契約とする
      - 運用注意: GitHub search index の更新遅延（作成直後の Issue が検索に現れるまで秒〜分程度かかる可能性）、search API rate limit（30 req/min）。安全上限（10ページ×100件）の意味は変更しない
      - 安全上の上限によって完全取得できない場合は再試行可能な失敗（operation-failed）として扱い、不完全な一覧を完全な成功結果として返さない。呼出側の回避手順（期間分割等）は各 workflow 文書が定める

      失敗分類の判定規則:
      - 存在しない対象（Issue 番号、commentId、PR 番号）への操作は、入力が構造的に有効であれば operation-failed とする（存在性は入力妥当性ではない）
      - runner 実行時の外部操作失敗（gh / GitHub API の HTTP エラーを含む）は operation-failed に分類し、Tool / runner 自体の異常終了のみを enforcement-crashed に分類する
      - WRITE 実行後に読み戻し確認を完了できない場合は verification-incomplete とする

      GitHub版 / Local版等価性:
      - 両版は操作名、入力構造、出力構造（pr_read の isDraft を含む）、Comment 識別概念（commentId の役割と公開型）、Issue の論理状態遷移、READ / WRITE の成功意味、失敗の意味を同値とする
      - 物理写像に起因する値域差異（ローカル版追跡Issueの通常ラベル非許容。issue-tracking Design の値域定義に従う）と、role: case の状態モデルに起因する受理条件差（ローカル版 case の再オープン拒否。ローカルIssue共通スキーマ Design の状態遷移に従う）、および Local 版が GitHub Draft PR に相当する状態を持たないことによる isDraft の値差異（Local 版は常に false。REQ-011-032）は、本 Design が例外として明示する
      - pr_merge の入力契約に起因する受理条件差（ローカル版は commitHash を取り込み確認情報として必須検証〔実在確認〕し、GitHub 版は受理してマージ動作に使用しない。「pr_merge の入力契約」の宣言に対応）は、本 Design が例外として明示する
      - Pull Request の状態と CI 検査結果の値差異（Local 版は Draft 状態を持たず isDraft は false。Local 版は CI を持たず CI 検査結果は検査なし。Local 版の Pull Request の closed はマージ前確認セクション内の PR 状態行で表現する）は、本 Design が例外として明示する
      - Release 操作（release_create、release_list、release_read、release_publish）は GitHub 接続専用とし、Local 版は構造化失敗（operation-failed。ローカル環境では GitHub Release 相当の状態を持たない旨を詳細に含む）を返す。失敗分類は既存の値域を維持する。この例外は本 Design が明示する

      操作カタログの完全列挙（22操作）は契約テストで固定し、対象外機能の追加を検出する。

      - 操作の模擬追加で、原本1箇所の更新だけで全利用側へ反映されることを確認する。実装内部の変更箇所の数は合格基準としない
      - 危険な操作が追加されないこと・操作種別・互換性の独立外部契約検査は現行のまま維持する
      - ローカル版 rules yaml（frontmatter・headings・labels・status）は操作用スキーマの記述にとどまらず、実行器が実行時に消費する機械可読定義として運用する
      - 操作一覧と定型入力検査の原本は `src/common/tools/agentdev-gh/operation-catalog.ts` の `GH_TOOL_OPERATION_DEFINITIONS` 単一テーブルである。操作名称・副作用分類・入力フィールド宣言・not-a-record 様式を原本テーブルで所有し、`GH_TOOL_OPERATIONS` / `GH_TOOL_OPERATION_CATALOG` / 公開スキーマの enum と説明文 / specs の共通入力検査を派生させる。specs 登録（buildRequest / parseSuccess / verify の操作固有実装）は自動派生不可能な差分実装として原本テーブルの対象外である。共通入力検査の detail メッセージ文言は原本の定型形式へ正規化するが、機械契約（error code / field 名）は不変とする
      - ローカル版 rules yaml の実行時消費範囲（required フィールド、id パターン、role enum、forbidden フィールド、comment_seq minimum）は前書きの値域・必須・パターンの正である。`LocalIssueFrontmatter` の TS 型はコンパイル時契約として残置する。forbidden フィールド混入と required: true フィールド欠落の読取拒否（fail-closed）を実行時に強制する

      ### issue_close の終了前提（Case Issue）

      issue_close は、対象が Case Issue（case role の Issue）である場合、終了操作の前提として機械受理の判定記録を検証する。判定記録は case-close 機械工程が生成し、決定的な保存場所（メイン repo root の `.agentdev/close-acceptance/issue-{NNNN}.json`）に置かれる。Tool は呼出元の申告を受け取らず、自ら記録を読み取り、対象 Issue 番号と判定対象版（close 時点の対象を識別する版情報。様式はライフサイクル Design が所有）への束縛と判定内容（変更後の正規完了判定に基づく機械受理の成立）を検証してから副作用を実行する。記録が存在しない、読み取れない、対象 Issue または対象版と一致しない（過去の合格結果の再利用を含む）、判定が不成立のいずれかの場合は副作用を実行せず構造化失敗を返す（fail-closed、REQ-052-004 と同型）。追跡Issue（tracking role）の終了には本前提を適用しない。記録の保存場所はメイン repo root に固定し、Tool は worktree コンテキストから呼び出された場合も main repo root 側の保存場所へ解決する（呼出側の cwd に依存しない単一の決定的解決規則）。判定記録の様式・保存場所・回収は検証に伴う一時資材の取扱いと後片付け責任 Design が所有する。同一マシン上の呼出元による判定記録の偽造防止は本契約の対象外（事故的迂回と規律欠落の抑止を対象とする）とし、生 gh WRITE の迂回検出は REQ-052-002 の既存 Plugin/Hook guard が担う。

      ### pr_merge の一時的失敗の扱い

      pr_merge は、gh のエラー出力が HTTP 5xx・レート制限による 403・429・要求送信前の接続失敗のいずれかを示す場合に限り再試行する（副作用が発生していないことが確定した失敗のみ。接続失敗では再試行の前の PR 状態読取で確定する）。レート制限による 403・429 の判別は応答の HTTP 状態と応答ヘッダを根拠とする（HTTP 429、x-ratelimit-remaining が 0 の 403、retry-after の指定を伴う 403 のいずれか。ヘッダ名は大文字小文字を区別せずに読む）。要求送信前の接続失敗は HTTP 応答を伴わない失敗として検出する（gh は要求送信前の接続失敗と応答待ち中の転送断を同じエラー出力に畳み込むため、送信前であることを出力から確定できない。再送の安全は再試行の前の PR 状態読取で担保する）。権限不足・認証失敗の 403、409・405、対象不在は再試行しない。応答 timeout は副作用の有無が確定しないため再送せず、PR の状態を読んで判定する。再試行は失敗の種類ごとに次の 2 系とし、回数・間隔の値は本 Design が所有する。(1) HTTP 5xx と要求送信前の接続失敗は間隔 5 秒で最大 5 回再試行する。(2) レート制限による 403・429 は、応答の retry-after で指定された待ち時間（応答に retry-after がない場合は 60 秒）を 1 回だけ待ってから試し直す。(2) の試し直しは pr_merge の操作ごとに合計 1 回までとし、(1) の回数と間隔に含めない。再試行の前には PR の状態を読み、既に merged の場合はマージ要求を再送せず VERIFY へ進む。状態読取に失敗した場合はマージ要求を再送せず構造化エラーを返す。VERIFY の merged 読戻しは伝播遅延を吸収する上限付きの再照合を行う（release_create と同型）。上限超過時は再試行不能の失敗として構造化エラーを返し、検証未了のまま成功を返さない（verification-incomplete）。再マージの禁止は case-close の停止条件として維持する。待ち時間の根拠は GitHub の公式文書（REST API の rate limits。レート制限の応答では retry-after で指定された秒数を待ち、指定がなければ x-ratelimit-reset まで、いずれもなければ少なくとも 1 分待つ）であり、retry-after がない場合の待ち時間は 60 秒とする。
  - id: ACT-DESIGN-002
    artifact: design
    operation: append
    target: docs/designs/responsibilities/custom-tool-contracts.md
    target_design:
      operation: update
      domain: responsibilities
      slug: custom-tool-contracts
    target_area: "### 本文のファイル入出力と sha256 照合"
    placement: tail
    anchor: "## 対象操作の境界（初期セット）"
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005"]
    content: |
      ### 本文のファイル入出力と sha256 照合

      本文を入力とする書き込み操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）の本文は、ファイルパスの指定（body_file）でのみ受け取る。文字列の本文入力は公開入力契約に含めず、これを含む要求は副作用の発生前に入力契約違反（invalid-input）として拒否する（REQ-134-001、REQ-134-003）。本文ファイルの読み取りは engine が行い、GitHub 版・Local 版の runner とホスト接続領域の adapter は読み取り済みの本文を受け取る。パスの解決を runner や配布物が担わない。

      パスの境界（REQ-134-002）: body_file と読取操作の出力先パスは、解決結果が次のいずれかの配下にある場合にのみ受理する。(1) Tool の実行コンテキストが示す作業ツリーのルート配下（Custom Tool は呼出コンテキストの worktree、adapter 経由は adapter が渡す作業ツリー。プロセスのカレントディレクトリには依存しない）、(2) 許可された一時領域であるメイン repo root 配下の `.agentdev/tmp/`（worktree から呼び出された場合もメイン repo root 側へ解決する。issue_close の終了前提の判定記録の保存場所と同一の解決規則）。`.agentdev/tmp/` 自体の配置規則は一時ファイルの配置規律（REQ-018-008）が所有し、本 Design は再定義しない。判定は許可ルートと対象の両方をシンボリックリンク・ジャンクションを解決した実パスで比較し（Windows では大文字小文字を区別しない）、領域外または解決不能のパスは path-unresolvable として副作用の発生前に拒否する。オペレーティングシステムの一時領域は許可しない。本境界は Tool の入出力パスに適用されるものであり、呼出側が受け取った本文ファイルを別の領域へ複製することを妨げない。境界の目的は事故的な迂回と規律欠落の抑止であり、同一マシン上の悪意ある呼出元の防御は対象外とする（作業ツリー内の任意ファイルは読み取り可能であるため、秘匿情報の漏洩に対するセキュリティ境界ではない。issue_close の終了前提と同じ限界）。本境界は新規の hard control であり、新規統制追加の原則（DEC-001 決定4）に基づく。7 条件のうち問題の条件は、本文の文字列引数の廃止と一体の予防として成立する（境界の不在それ自体は観測された問題ではない）。再評価の条件は、一時資材の 3 層分離（一時ファイル、工程間の引継ぎ、恒久証跡の保存先と寿命）の定義の確定によって許可された一時領域の見直しが必要になった時点、および境界が正規の呼出しを拒否したことが観測された時点とする。

      本文ファイルの読み取り: 本文ファイルは UTF-8（BOM なし）のテキストであることを要求する。ファイルが存在しない、読み取れない、BOM を含む、UTF-8 として厳密に復号できない（不正なバイト列を含む）いずれかの場合は副作用の発生前に invalid-input として拒否する（REQ-134-003）。復号は不正なバイト列を検出する方式で行い、検出されずに置き換えられた文字を本文として送らない。

      sha256 照合（REQ-134-004）: 本文を扱う書き込み操作の VERIFY は、送信した本文と読み戻した本文それぞれを改行正規化（CRLF を LF へ置換し、末尾の改行を除去する）した後の sha256 を比較し、一致した場合にのみ成功を返す。正規化の規則は本文を扱う 7 操作で同一とする。読み戻した本文が正規化後に送信本文と一致しない場合は verification-incomplete として成功を返さない。文字数・行数の比較では検出できない同数の文字置換も sha256 の不一致として検出する。pr_create の base・head の照合は「pr_create の読戻し照合」の規定のまま行う。

      成功結果の sha256（REQ-134-005）: 本文を書き込んだ操作の成功結果に、照合に使用した正規化後の本文の sha256（16 進・小文字）を含める。呼出側はこの値を、原本ファイルに同一の正規化を施して独立に計算した値と機械的に比較する。比較はスクリプト等の機械的手段で行い、目視による一致判断に代替させない。期待値の入力を呼出元から受け取らず、Tool が送信本文から計算した値を返す。

      読取操作の本文ファイル出力（REQ-134-006）: issue_read と pr_read は本文の出力先ファイルパスを任意の入力として受理する。指定時は読み取った本文の改行を LF に正規化して UTF-8（BOM なし）で当該ファイルへ保存し、成功結果に出力パスと出力本文（ファイルの内容そのもの）の sha256 を含め、本文全文を含めない（REQ-011-030）。出力先の書込みに失敗した場合は成功を返さない（外部への副作用は発生していない。operation-failed）。出力ファイルは呼出側が読み取るため、操作ごとに Tool が削除する一時ファイルには含めず、回収は呼出側の責務とする。

      Comment 操作の本文: comment_create と comment_update の本文も body_file で受け取る。コメント本文の読み取りは comment_list のまま（本文を成功結果に含める）とする。コメント一覧（comment_list）の本文ファイル出力と comment_update の本文ファイルの作成方式は、本節の対象外とする。

      公開スキーマ: body_file と読取操作の出力先パスは、操作の原本テーブル（operation-catalog.ts）、契約型（contracts.ts）、公開スキーマ（public-schema.ts）のすべてに追加する。公開スキーマの properties は手で記述され、追加のプロパティを許さない（`additionalProperties: false`）ため、公開スキーマへの追加を欠くと、Custom Tool を登録するホストの入力検査で要求が Tool の拒否に届く前に落とされる。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/responsibilities/custom-tool-contracts.md
    target_design:
      operation: update
      domain: responsibilities
      slug: custom-tool-contracts
    target_area: "## ローカル版実装差し替え"
    source_items: ["AG-001", "AG-008"]
    content: |
      ## ローカル版実装差し替え

      ローカル版は同一の操作契約で Case ファイル読み書きを実装した Local 実装を提供する（REQ-011-006、DEC-004）。
      Workflow は GitHub 版と Local 版の差を認識しない。

      ローカル版の正規原本は `src/common/tools/agentdev-gh/local/` とし、通常版 `src/common/tools/agentdev-gh/` と同一の `agentdev-gh` 名で対応させる。
      GitHub I/O の操作契約、VERIFY、失敗時動作、環境依存隠蔽、ローカル版実装差し替えの正規所有は本 Design が一元的に担う。
      操作契約表と拡大手続き（PR 変更ファイル一覧取得、PR mergeable 状態取得）は「対象操作の境界（初期セット）」が所有する。gh 直接記述の検出スコープは IR-053（gh 直接記述検出）が所有する。Windows 環境依存の実装詳細（コンソールエンコーディング初期化、一時ファイル運用等）は Tool 内部に隠蔽し、Design では正規所有しない。本文のファイル入力（body_file）と読取操作の本文ファイル出力は「対象操作の境界（初期セット）」の「本文のファイル入出力と sha256 照合」節が正規所有する。
      GitHub I/O 操作契約の implementation 対応（REQ-011-001、REQ-011-002、REQ-011-003、REQ-011-005、REQ-011-008、REQ-011-009、REQ-011-013、REQ-011-014、REQ-011-015）は本 Design の実装対応宣言が所有する。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/local/local-case-file.md
    target_design:
      operation: update
      domain: local
      slug: local-case-file
    target_area: "### マージ結果の記録方針（role: case）"
    source_items: ["AG-007"]
    content: |
      ### マージ結果の記録方針（role: case）

      `## マージ結果` セクションには、ローカル版 `case-close` がローカル Git 上で実施済みの取り込み、反映結果を記録する。GitHub PR 取り込みは実行しない。

      必須記録項目: 実行した操作、関連するコミットハッシュ、実行日時、結果（`PASS` / `FAIL`）。
      ブランチを使用した場合は取り込み先ブランチ、取り込み元ブランチも記録する（ブランチ未使用時はブランチ名の記録を必須としない）。pr_merge による取り込みでは、取り込み元ブランチは対象の `## マージ前確認` セクションの PR head 行から取得し、呼出元の申告では決めない（PR head 行のないセクションへの pr_merge は拒否する）。
      マージ結果は統合した Pull Request ごとに記録し、取り込み元ブランチ（PR head）によって対象の Pull Request に紐づける。取り込み元ブランチを記録しないマージ結果は、どの Pull Request にも紐づかず、pr_merge の再統合の拒否、pr_mergeable、pr_read の state のいずれの判定にも用いない。同一の Pull Request について結果が PASS のマージ結果は高々 1 つとし、結果が PASS のマージ結果が既に記録された Pull Request への pr_merge は拒否する。同一 Issue に紐づく他の Pull Request のマージ結果は、対象の Pull Request の作成・読取・統合の成否に影響しない（REQ-011-039、REQ-011-040）。
      取り込み、反映結果が失敗または未完了の場合、ローカル版 `case-close` は `status` を `blocked` に更新し、理由を `## 残課題` に記録する。
      ローカル版 Tool はマージ結果の記録に際し、関連コミットハッシュのローカル Git 上の実在を確認（VERIFY）してから記録する。実在しないコミットハッシュでは記録せず失敗する。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/local/local-case-file.md
    target_design:
      operation: update
      domain: local
      slug: local-case-file
    target_area: "## PR 系操作の対象解決"
    source_items: ["AG-006", "AG-007"]
    content: |
      ## PR 系操作の対象解決

      PR 系操作の対象解決（拡張）:

      - PR 系操作（pr_create、pr_read、pr_merge、pr_changed_files、pr_mergeable、pr_update、pr_close、pr_list）の対象は role: case のローカルIssueに限る
      - ローカル版における Pull Request 本文の論理範囲は、`## マージ前確認`、`## Design確定候補`、`## Findings / Capture候補` の3セクションの内容を定義順に直列化したものとする。pr_read の body は当該直列化を返し、pr_update の body 指定は当該3セクションの内容を置換する（セクション見出し構造は呼出側の round-trip 責任。GitHub 版の本文全体置換と同一規律）
      - Pull Request タイトルの正は `## マージ前確認` セクション内の PR タイトル行とし、pr_read の title は同行から、pr_update の title 指定は同行を置換する。frontmatter の title はローカルIssue（Issue 側）のタイトルであり Pull Request タイトルの更新対象としない
      - `## マージ前確認` セクションが存在しない場合、pr_read と pr_update は operation-failed とする。セクションが複数存在する場合（pr_create の繰り返し実行時）、最後のセクションを対象とする
      - Pull Request の状態の正は対象セクション内の PR 状態行（`### PR state:`。値は open または closed）とする。pr_create は open を記録し、pr_close は closed へ置換する。PR 状態行のないセクションは open とみなす。PR 状態行は PR base 行・PR head 行と同じく論理 PR 本文から除外する
      - pr_read の state は、PR 状態が closed なら closed、そうでなければ対象の Pull Request に紐づく結果 PASS のマージ結果（「マージ結果の記録方針（role: case）」節）があれば merged、なければ open とする
      - pr_mergeable は、PR 状態が open で対象の Pull Request に紐づく結果 PASS のマージ結果がない場合に MERGEABLE を返し、PR 状態が closed の場合と結果 PASS のマージ結果がある場合に UNKNOWN を返す。CONFLICTING は Local 版では返さない。Issue の status を state と mergeable の判定条件に含めない
      - pr_close は PR 状態行を closed へ置換した後、読み戻して state が closed であることを VERIFY する。PR 状態行のないセクションへの pr_close は、PR 状態行（closed）を当該セクションへ追加した後、読み戻して VERIFY する。state が merged の Pull Request への pr_close は拒否する。`## マージ前確認` セクションが存在しない場合の pr_close と pr_mergeable は operation-failed とする（pr_read と pr_update に準じる）。pr_list は `## マージ前確認` セクションを持つ role: case のローカルIssueを走査し、Issue ごとに最後のセクションから number（ローカルIssue番号）、title、state、head（PR head 行）、base（PR base 行）、isDraft（false）を返す
      - PR 状態行の様式は case-schema の機械可読定義が所有する
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-issue-management.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-issue-management
    target_area: "## 委譲接続点と本文受け渡し"
    source_items: ["AG-001", "AG-004", "AG-009"]
    content: |
      ## 委譲接続点と本文受け渡し

      case-open がサブエージェントへ本文生成を委譲する接続点では、本文候補をメッセージ本文ではなくファイルパスで受け渡す。Tool の書き込み操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）の本文はファイルパス（body_file）でのみ受け取る（REQ-134-001）。

      - サブエージェントは生成した本文候補を UTF-8（BOM なし）の一時ファイルへ保存し、親エージェントへはファイルパスを返す
      - 親エージェントは受領したファイルパスを Tool 操作契約の本文指定（body_file）に渡す。本文テキストをメッセージ本文で再送、再構成しない。ファイルは Tool のパス境界（作業ツリー配下または許可された一時領域。GitHub I/O 操作契約 Design「本文のファイル入出力と sha256 照合」節）の内側に置く
      - これにより、サブエージェントと親エージェント間のメッセージ本文圧縮、Markdown レンダリング正規化による LF・空行欠損を構造的に排除する
      - 親エージェントが本文修正（変数置換漏れの解消等、現行の本文構造契約（REQ-101-002）に整合する修正）を行う場合も、修正後の本文を改めてファイル保存し、そのファイルを Tool 操作契約へ渡す
      - Tool は書き込みの成功結果に正規化後の本文の sha256 を返す。呼出側は原本ファイルに同一の正規化（CRLF を LF へ置換し、末尾の改行を除く）を施して計算した sha256 と機械的に比較し、目視による一致判断を行わない（REQ-134-005）
      - Issue と Pull Request の更新（issue_update、pr_update）は、読取操作の本文ファイル出力（issue_read、pr_read の出力先ファイル指定）で得た本文ファイルを機械的な置換・追記で編集し、そのファイルを body_file として渡す。読み取った本文をメッセージ本文や引数文字列として再構成しない
      - 本文の文字列引数を前提とする手順（引用符の回避のための本文の短縮、確認不一致時の本文の再生成）は行わない。本文が読み戻しで一致しない場合は Tool が成功を返さないため、呼出側は失敗の種類に応じて処理する
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/commands/case-ready.md
    target_design:
      operation: update
      domain: commands
      slug: case-ready
    target_area: "## 内部構成"
    source_items: ["AG-006"]
    content: |
      ## 内部構成

      - Definition 受入: 設計PRの忠実性確認（req-define 合意内容との投影検査）、整合性検査、品質検査、merge 前の Draft 状態確認（pr_read の isDraft、REQ-061-032）と CI 検査結果の確認（pr_read の CI 検査結果。失敗がある場合は統合しない。Local 環境の検査なしは失敗として扱わない。REQ-011-038）。人間に留保された判断（REQ-096-005）の新規確定が不要で、既存の正規契約から導出できる解消と委譲された裁量の範囲内の判断（作業仮定の明示を含む）である場合は追加承認なしで自動確定・merge。人間に留保された判断（REQ-096-005）を新規に確定する必要がある場合、または既存の安全境界が要求する操作承認を要する場合は停止し HITL とする（REQ-061-003）。人間判断への移送の判定は語の使用（新しい Decision、意味変更、対象範囲の確定、意味的な不整合の解消）だけで行わず、当該判断が REQ-096-005 の留保事項に該当するか否かで行う。判断の難易度、確信度、評価器間の不一致、結果状態、唯一解でないことだけを理由として人間判断へ移送しない（REQ-096-003、REQ-096-004、REQ-096-006）。停止理由は REQ-096-012 の原因分類へ対応させる。proposed Decision の受理評価は REQ-061-021 の導出ベース判定を維持する
      - overlap 突合（REQ-061-039）: 設計PR受入は、draft の宣言変更ファイル集合（artifact_actions の target 集合）と pr_changed_files 実報告の差分検査（overlap 突合）を含む。スタック構造（PR が兄弟 Case の commit を含む）や宣言・実報告の乖離を検出した場合は警告し、隔離 worktree での差分再構成手順に従って救済する。実効 squash diff が自 Case 分に収まった場合もスタック検出の警告は省略しない（スタック底が最後 merge の場合に空 diff / 同一領域競合となるリスクのため）
      - 保存実体: REQ / Decision / Design の保存は req-file-manager、decision-file-manager、design-file-manager、artifact-validation へ委譲する。case-ready 自身は保存手続きを実装しない。REQ の保存では設計根拠対応が未成立の要件行が残っても保存を失敗させない（REQ-012-031。設計根拠対応の成立判定は ready 遷移ゲートの責務）
      - canonical 再取得: merge 後に canonical Definition を再取得し、traceability check を機械実行する（REQ-061-023）。check は inline declaration と top-level `traceability/` 配下の sidecar を同じ論理的な対応関係へ正規化した対応関係全体を検査対象とする。プロジェクトの採用した工程・成果物規約が要求する設計根拠対応の欠落（missing-design）を検出した場合は case-open への差し戻し経路を扱う
      - Design 対応ゲート: 対象 Definition の要件行ごとに、プロジェクトの採用した工程・成果物規約が要求する設計根拠対応（独立 Design 文書を必須とする採用の場合は Design 対応 1 件以上）が存在することを ready 遷移の必要条件とする（REQ-021-024、REQ-061-023。欠落残存時は ready へ遷移させない）。判定条件の前提となる工程・成果物規約は、採用済み規約から解決する（`../foundations/adopted-conventions.md`）。採用宣言が存在しない間は移行期デフォルト（REQ-105-008）として当該プロジェクトの現に実効している運用を用い、採用機構の実装前でも判定経路は一意に解決する。verification policy（`traceability/policy.yaml`）との整合も同一の check で検証し、verification policy の不正を検出した場合は ready へ遷移させない
      - 検証対応の作成責務: required 行の verification 対応の作成・更新は case-run が担い、missing-verification を含む対応完全性の最終検査は case-close の QG-4 が担う（REQ-021-015、REQ-021-018）。case-ready の ready 遷移条件に verification 対応の完全性を含めない。policy の既定値は required であり、optional は policy の明示指定のみで成立する。新規要件行を含む Definition は、その行の verification 対応が case-run で作成される前の状態で ready を通過できる
      - 実行契約の確定: canonical Definition の確定後に、対象範囲（対象要件、主な変更対象、対象外）、関連 REQ/Decision/Design への必要な参照、実現方針（再判断してはならない合意がある場合のみ）、完了条件（条件、検証方法、合格条件、達成状態のチェックボックス形式と必要な品質検証の統合）を Issue 本文の対応する章へ確定する（REQ-017-001〜005）。work_type、scale、ユーザー明示 review 発動契約、Issue 構成の分類を Issue 本文の正規契約として確定しない
      - 実行構造確定: 連結成分、3軸判断、単独根の Standard 化、構成検証（Epic サイズ上限、意味的依存の維持〔DAG 整合〕、全 operation_unit の Wave 割当）、子 Issue 確定後の変更対象重複検出（詳細は本 Design「構成判断基準・Wave 構成ルール・重複前置検出契約」節）。Epic の実行構成（子 Issue、Wave、意味的依存、子状態）は一つの表（`| Wave | Issue | 前提 | 状態 |`）として確定する。Wave は意味的依存 DAG のみから構成され、Wave サイズに実行時並列数・同時実行上限を適用しない（DEC-075、REQ-061-010、REQ-061-038）
      - 横断依存検査: canonical Definition と未クローズ Case 群の同一パス重複・共有領域（トレーサビリティポリシー、sidecar 等）への登録重複需要の検出（警告+HITL 3選択肢、警告は ready 遷移判定を変更しない。REQ-061-029〜031）
      - クリーンアップ: 成功後に draft / RU を削除する（blocked / failed / 中断時は保持）。設計PR を merge した Case では、merge 完結後に agentdev-git-worktree の手順に従い設計側 worktree（`.worktrees/{N}-definition`）を削除し、ローカル設計系ブランチ（`definition/issue-{N}`）を squash merge 後の条件付き -D 判定を経て削除する。実変更なし（設計PR 不在）の Case ではこの削除をスキップする。削除失敗時は警告表示して停止する

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: |-
      REQ-011-030 は pr_read が Pull Request 本文（body）を成功結果に含むことを定め、GitHub I/O 操作契約 Design の pr_read の拡張の規定も本文を成功結果に含む。本文の出力先ファイルの指定時に成功結果に本文全文を含めないことは、これらと両立しない。
    resolution: |-
      出力先の指定時は本文全文の代わりに出力した本文の sha256 を含める旨を REQ-011-030 に追記し、Design の pr_read の拡張の規定に同じ条件を加える。出力先を指定しない場合は本文を成功結果に含む現行の動作を保つ。design 対応事前確認（coverage --req REQ-011-030）は 2026-12-22 の main 306ca92e8 で実施し、design、implementation、verification の欠落は 0 件であった。
  - id: CR-002
    conflict: |-
      REQ-011 の対象外は「Pull Request の close・reopen 操作」を対象外とし、操作カタログに close 操作はない。
    resolution: |-
      pr_close をカタログに追加し、対象外を reopen 操作のみに更新する。reopen 操作は追加しない。Q3 は利用者が回答しました（監督が伝達。2026-12-22）。pr_close、pr_list、pr_read の CI 検査結果欄を追加する (a) で確定する。生 gh の読み取り例外を正規文書化する代替案は、正規 Tool の迂回を正規とするため採用しない。
  - id: CR-003
    conflict: |-
      Local 版はマージ結果セクションの存在によって state を merged とし、マージ結果が 1 件でもあれば pr_merge を拒否する（1 Issue = 1 マージ結果）。設計PRと実装PRを伴う Case では、設計PRの取り込みの後に実装PRの pr_create の成功確認（state が open であること）が構造的に失敗する。
    resolution: |-
      マージ結果と Pull Request の状態の判定を Pull Request 単位に変える。Pull Request はマージ前確認セクションの PR head 行で識別し、マージ結果は取り込み元ブランチ（PR head）で紐づける。state は PR 状態行と、対象の Pull Request に紐づく結果 PASS のマージ結果の有無から判定する。Q4 は利用者が回答しました（監督が伝達。2026-12-22）。Local 版のマージ結果を PR 単位に紐づけて判定する (a) で確定する。この変更は既存の統制変更の原則（DEC-067）に従う変更で、マージ結果の単位を定める Decision はないため Decision は新設しない。マージ結果のセクションが複数並ぶ場合の case-revise と case-close の適用順序の保証は、この変更では扱わない。
  - id: CR-004
    conflict: |-
      操作カタログの拡充を Decision の新設とともに行った前例（DEC-061）があり、pr_close・pr_list・CI 検査結果の追加が Decision を要するかは自明でない。
    resolution: |-
      Decision は新設しない。操作カタログは GitHub I/O 操作契約 Design が所有し、今回の追加はいずれの承認済みの Decision の記述も置き換えない。REQ-011 の対象外の記述は REQ の行であり Decision ではないため、REQ の更新で解消する。Q4 の Decision の要否は STEP-4 で確認し、Decision が必要になった場合は利用者へ質問する方針であったが、不要と判定されたため質問は起票していない。
  - id: CR-005
    conflict: |-
      本文の入力形式（文字列からファイルパスへの変更）が Decision を要するか。
    resolution: |-
      Decision は新設しない。Decision の新設の禁止ゲート（Design と前例で解決できる事項は Decision にしない）により、操作契約の入力形式は GitHub I/O 操作契約 Design が所有する。本文の入力形式を定める Decision は存在しない。
  - id: CR-006
    conflict: |-
      許可された一時領域をメイン repo root 配下の `.agentdev/tmp/` とすることと、一時ファイルの配置規律（REQ-018-008）が `.agentdev/tmp/` を worktree root 相対として定めることの関係。
    resolution: |-
      REQ-018-008 の配置規則を変更しない。worktree 内の `.agentdev/tmp/` は作業ツリー配下に含まれる。worktree から呼び出された場合にメイン repo root 配下の `.agentdev/tmp/` を許可する規則を、Design のパスの境界に追加する。`.agentdev/tmp/` 自体の定義は Design で再定義しない。一時領域の層分離の見直しは RU-0354 が扱う。
  - id: CR-007
    conflict: |-
      パスの境界は新規の hard control であり、新規統制追加の原則（DEC-001 決定4）は 7 条件の立証を求める。境界の不在それ自体は、いまだ観測された問題ではない。
    resolution: |-
      本文ファイル化（観測された問題の解消）が新たに開く読み取り経路への予防として、本文ファイル化と一体で 7 条件を立証して導入する。立証は AG-002 に記録し、Decision は新設しない。境界の目的を事故的な迂回と規律欠落の抑止とし、悪意ある呼出元の防御は対象外であることを Design に明記する。条件 1 の立証（本文ファイル化と一体の予防であること）と再評価条件（一時資材の 3 層分離の確定による許可された一時領域の見直し時、境界が正規の呼出しを拒否したことの観測時）も Design のパス境界の節に記し、draft の削除後も正規文書から読めるようにする。この点は対論型レビューの指摘（条件 1 が境界単独では「念のため」に近いこと、立証と再評価条件が draft にしか残らないこと）による。
  - id: CR-008
    conflict: |-
      領域外のパスの拒否の失敗の分類を、入力契約違反（invalid-input）とするか、対象パスを安全に解決できない（path-unresolvable）とするか。
    resolution: |-
      path-unresolvable とする。入力契約違反は契約にない入力と型の不正（文字列の本文の入力、読取不能な本文ファイル）に使い、領域外と解決不能は既存の「対象パス等を安全に解決できない」の意味に収まる。REQ-134-002 は失敗の分類を指定せず「拒否すること」と定め、分類は Design が定める。出力先への書込みの失敗は operation-failed とする。この点は対論型レビューの指摘による。
  - id: CR-009
    conflict: |-
      本文ファイル入出力と sha256 照合の要件を REQ-011 へ追記するか、新規の REQ として新設するか。REQ-011 は 34 行を持ち、5 行を追記すると 39 行となる。
    resolution: |-
      新規の REQ（REQ-134）として新設する。操作カタログの拡充（Pull Request の操作）は REQ-011 の関心であるため REQ-011 へ 5 行を追記し、本文の入出力の形式と照合は新規 REQ が所有する。J5 は利用者が異議なしと回答しました（監督が伝達。2026-12-22）。新規 REQ の新設と REQ-011 への追記で確定する。
  - id: CR-010
    conflict: |-
      RU-0353 は 6,000 字以下の分割上限と投稿後の改行正規化済みバイト一致比較の VERIFY 手順の常設を候補として挙げる。
    resolution: |-
      常設しない。本文をファイルで渡し Tool が sha256 で照合するため、呼出側の分割とバイト比較を要しない（AG-008(1)）。転記を誘発する既存の手順の置換のみを行う。Q5 は利用者が回答しました（監督が伝達。2026-12-22）。分割上限とバイト一致比較の手順は対象外とする (a) で確定する。
  - id: CR-011
    conflict: |-
      RU-0353 は Design 編集の oldText と newText の実ファイルからの機械抽出と適用後の verbatim 突合の手順化を候補として挙げる。
    resolution: |-
      この変更では扱わず、case 系 workflow 契約・機械工程の整合（RU-0359）に引き継ぐ（AG-008(2)）。Q6 は利用者が回答しました（監督が伝達。2026-12-22）。RU-0359 へ引き継ぐ (a) で確定する。RU-0359 の内容は再解釈せず、引き継ぐ事項と出典のみを記録する。RU-0359 の Sources と要件化の方向にこの項目は明示されていないため、RU-0359 の主題に含まれる判断候補として引き継ぐ。
  - id: CR-012
    conflict: |-
      読取操作の本文ファイル出力の対象にコメント一覧（comment_list）を含めるか。
    resolution: |-
      含めない。comment_update の本文ファイルの作成方式と SSoT コメント 1 件追記契約との関係は、RU-0354 がこの変更の成果を入力として方式選定を行う。Q2 は利用者が回答しました（監督が伝達。2026-12-22）。コメント操作は読取のファイル出力の対象外とし、RU-0354 へ引き継ぐ (a) で確定する。
  - id: CR-013
    conflict: |-
      文字列の本文入力を廃止して body_file のみにするか、文字列とファイルの双方を受け取るか。
    resolution: |-
      廃止する。双方を受け取ると文字列引数による転記の経路が残り、呼出側の手順も 2 系統になる。Comment 操作で二重モードを設けない REQ-011-022 の前例に従う。Q1 は利用者が回答しました（監督が伝達。2026-12-22）。文字列入力を廃止し 7 操作すべてを body_file 限定とする (a) で確定する。
  - id: CR-014
    conflict: |-
      GitHub I/O 操作契約 Design の「ローカル版実装差し替え」節と runner の注釈、agentdev-gh の README に、本文を gh の `--body-file` で渡す実装詳細の隠蔽を述べる記述があり、body_file を公開入力とする契約との関係が読み取りにくい。
    resolution: |-
      Design の該当箇所から `--body-file` の記述を除き、本文のファイル入力の正規所有を「本文のファイル入出力と sha256 照合」節へ示す（ACT-DESIGN-003）。README と runner の注釈は実装の変更で更新する。REQ-011-013 の `--body-file` の記述は、gh のオプションの取り扱いを Tool 内部に隠蔽する例として成立しているため変更しない。
  - id: CR-015
    conflict: |-
      agentdev-issue-management Design の委譲接続点の節は、本文候補をファイルパスで受け渡す規律を (REQ-031-003/025/026) に由来するとして引用するが、REQ-031-003 は case-run の外部書き込みの成功確認、REQ-031-025 と REQ-031-026 は docs 整合性検査の起動と変更ファイル検出を定める行であり、いずれもファイルパスでの受け渡しを定めない。
    resolution: |-
      引用を REQ-134-001 に修正する。規律の本文は変更せず、Tool の本文指定が body_file であることを追記する（ACT-DESIGN-006）。

# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
  - ou_id: OU-001
    source_ru: RU-0353
    target_req: REQ-134
    target_design: docs/designs/responsibilities/custom-tool-contracts.md
    operation: create
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
    result: {}
  - ou_id: OU-002
    source_ru: RU-0353
    target_req: REQ-011
    operation: append
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
    result: {}
  - ou_id: OU-003
    source_ru: RU-0353
    target_req: REQ-011
    operation: update
    scale: large
    depends_on: ["OU-002"]
    recommended_order: 2
    issue_policy: epic
    result: {}

# test_strategy: 各合意項目（AG-*）の検証方法。各項目は3要素（条件（成果状態）・検証方法・合格条件（反例条件を含む））を必須とする
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      src/common/tools/agentdev-gh の操作の原本テーブル、契約型、公開スキーマを読み、本文を入力とする 7 操作の入力定義を確認する。契約テストで、7 操作のそれぞれに文字列の本文を含む要求と body_file を欠く要求を与え、失敗の分類、返されるフィールド名、runner の呼出しの有無を記録する。
    pass_criteria: |-
      7 操作の入力定義が body_file を必須とし、文字列の本文の入力を含まないこと。公開スキーマと実行時 validator が同じ入力を受理すること。文字列の本文を含む要求と body_file を欠く要求が、runner の呼出しと外部副作用の前に invalid-input として拒否され、問題のフィールド名を特定できる情報を返すこと。反例条件: 7 操作のいずれかが文字列の本文を受け取ること。拒否の前に runner が呼び出されること。公開スキーマは受理するが実行時 validator が拒否する、またはその逆の入力があること。
  - id: TS-002
    target_item: AG-001
    verification: |-
      GitHub 版の runner、Local 版の runner、ホスト接続領域の adapter を経由する各接続経路で、body_file を含む要求と文字列の本文を含む要求を与え、受理と拒否を確認する。
    pass_criteria: |-
      すべての経路で body_file を含む要求が受理され、文字列の本文を含む要求が拒否されること。反例条件: 経路ごとに受理される入力が異なること。adapter が文字列の本文を組み立てて engine へ渡すこと。
  - id: TS-003
    target_item: AG-002
    verification: |-
      一時ディレクトリに、メイン repo root 配下の linked worktree、メイン repo root 配下の `.agentdev/tmp/`、領域外のディレクトリ、領域外へ向くシンボリックリンクまたはジャンクションを再現する配置を作る。各位置の本文ファイルと出力先を body_file と読取操作の出力先に指定して、受理と拒否、失敗の分類、外部副作用の有無を記録する。プロセスのカレントディレクトリを変えて同じ要求を繰り返す。
    pass_criteria: |-
      作業ツリー配下とメイン repo root 配下の `.agentdev/tmp/` が受理されること。領域外、オペレーティングシステムの一時領域、リンク経由で領域外へ解決されるパス、解決不能のパスが path-unresolvable として副作用の前に拒否されること。カレントディレクトリを変えても判定が変わらないこと。反例条件: リンクを解決する前に領域内と判定されること。カレントディレクトリからの相対パスの解決によって領域外が受理されること。
  - id: TS-004
    target_item: AG-003
    verification: |-
      存在しないパス、読取権限のないファイル、BOM 付きの UTF-8、不正なバイト列を含むファイル、UTF-8（BOM なし）の正常なファイルを body_file に指定して 7 操作について要求し、失敗の分類、runner の呼出しの有無、送信された本文を記録する。
    pass_criteria: |-
      不在、読取不能、BOM あり、不正なバイト列のそれぞれで invalid-input として副作用の前に拒否されること。正常なファイルでは送信された本文がファイルの内容と一致すること。反例条件: 不正なバイト列が置換文字に置き換えられて送信されること。拒否の前に外部副作用が発生すること。
  - id: TS-005
    target_item: AG-004
    verification: |-
      7 操作のそれぞれについて、送信する本文ファイルを LF、CRLF、末尾に改行がある、末尾に改行がないの組合せで用意し、読み戻し値が送信値と改行表現のみ異なる場合と同一の場合に成功するかを契約テストで確認する。読み戻しの正規化後の sha256 と、送信ファイルに同一の正規化を施して独立に計算した sha256 を比較する。GitHub 側の保存時の改行の扱いは実装時に実測し、読み戻しを模した値に反映する。
    pass_criteria: |-
      すべての組合せで成功し、正規化後の sha256 が一致すること。反例条件: 末尾の改行や CRLF の差だけで成功が返らないこと。正規化の規則が操作ごとに異なること。
  - id: TS-006
    target_item: AG-004
    verification: |-
      読み戻し値が送信値と異なる場合（同一長の 1 文字の置換、空行の欠落、末尾の改行を除く差分）を模した読み戻しを与え、7 操作の結果を確認する。
    pass_criteria: |-
      いずれの場合も成功が返らず、verification-incomplete として分類されること。反例条件: 文字数と行数が同じだけで成功すること。
  - id: TS-007
    target_item: AG-004
    verification: |-
      本文を書き込む操作の成功結果を読み、sha256 の値を、送信した本文ファイルに改行正規化（CRLF を LF へ置換し、末尾の改行を除去）を施して計算した sha256 と比較する。公開入力契約に呼出元が期待値を与える入力がないことを確認する。
    pass_criteria: |-
      成功結果の sha256 が計算値と一致すること。期待値の入力が公開入力契約に存在しないこと。反例条件: 成功結果に sha256 がなく読み戻し本文だけが返ること。呼出元の期待値によって照合の成否が変わること。
  - id: TS-008
    target_item: AG-005
    verification: |-
      issue_read と pr_read に出力先ファイルを指定して実行し、生成されたファイルの内容を読み取り対象の本文の改行を LF に正規化した値と比較し、成功結果の sha256 を生成されたファイルの内容から計算した sha256 と比較する。出力先を指定しない場合と、出力先に書き込めない場合を実行する。
    pass_criteria: |-
      出力先の指定時に本文ファイルが UTF-8（BOM なし）・LF で生成され、内容が読み取り対象の本文の改行を LF に正規化した値と一致すること。成功結果に出力先と sha256 が含まれ、sha256 が生成されたファイルの内容の sha256 と一致し、本文全文が含まれないこと。出力先を指定しない場合は本文が成功結果に含まれること。出力先に書き込めない場合は成功が返らないこと。反例条件: 出力先の指定時に成功結果に本文全文が含まれること。読み取った本文の CRLF がそのままファイルへ残ること。書込みに失敗しても成功が返ること。
  - id: TS-009
    target_item: AG-009
    verification: |-
      配布対象の Markdown（src/common の command、skill と参照文書、各ホスト接続領域の文書）を検索し、agentdev_gh の本文を文字列引数で組み立てる手順、本文を短縮して引数に収める手順、確認不一致時に本文を再生成する手順の有無を確認する。Issue と Pull Request の本文を更新する呼出箇所を読み、body_file を渡していることと、更新前の本文を読取操作の本文ファイル出力で得ていることを確認する。agentdev-gh の README、runner の注釈、知識文書に body_file を前提としない `--body-file` の記述が残っていないことを確認する。
    pass_criteria: |-
      該当する手順が 0 件であること。確認した呼出箇所がすべて body_file を渡すこと。反例条件: 本文を引数文字列として組み立てる呼出しが残ること。転記を防ぐ目的で本文を短縮する手順が残ること。
  - id: TS-010
    target_item: AG-006
    verification: |-
      契約テストで操作カタログの完全列挙を確認する。pr_close、pr_list、pr_read の CI 検査結果について、GitHub 版と Local 版のそれぞれで成功時の読み戻しと結果の構造を確認する。
    pass_criteria: |-
      操作カタログが 22 操作であり、契約テストが完全列挙を固定していること。pr_close が読み戻して state が closed であることを確認してから成功を返すこと。pr_list が完全一覧を返し、安全上限に達した場合は operation-failed とすること。pr_read の CI 検査結果に各検査の名前と結論と集約が含まれ、Local 版は検査なしを返すこと。反例条件: pr_close が読み戻さずに成功を返すこと。Local 版の検査なしを失敗として扱うこと。操作の追加が契約テストで検出されないこと。
  - id: TS-011
    target_item: AG-007
    verification: |-
      Local 版で、1 つのローカルIssueに設計PRと実装PRの 2 つの `## マージ前確認` セクションがある状態を作り、(1) 1 つ目の Pull Request の pr_merge、(2) 2 つ目の Pull Request の pr_create、(3) 2 つ目を対象とする pr_read と pr_mergeable、(4) 1 つ目を対象とする pr_read と pr_mergeable と再統合、(5) 2 つ目の Pull Request の pr_merge、続けて 2 つ目を対象とする pr_mergeable と pr_close、(6) pr_list をこの順に実行し、それぞれの結果を記録する。別に、PR 状態行と PR base 行・PR head 行のない `## マージ前確認` セクションを持ち、status が review 以外のローカルIssueで (7) pr_read と pr_mergeable、(8) pr_close、(9) pr_read をこの順に実行する。
    pass_criteria: |-
      (1) で 1 つ目の PR head 行から取り込み元ブランチを取得したマージ結果が記録されること。(2) の pr_create の成功確認が成功すること。(3) の state が open、mergeable が MERGEABLE であること。(4) の state が merged、mergeable が UNKNOWN であり、再統合が拒否されること。(5) の pr_merge が成功し、その後の mergeable が UNKNOWN であり、merged の Pull Request への pr_close が拒否されること。(6) の pr_list が Issue ごとに 1 件を返すこと。(7) の state が open、mergeable が MERGEABLE であること。(8) が成功すること。(9) の state が closed であること。反例条件: 1 つ目のマージ結果によって 2 つ目の Pull Request の state が merged になること。取り込み元ブランチを記録しないマージ結果が Pull Request に紐づくこと。Issue の status によって state や mergeable が変わること。
  - id: TS-012
    target_item: AG-010
    verification: |-
      変更の完了後、src/common/tools/agentdev-gh とその local 配下の bun test、変更した .ts を持つ package の型検査、全量整合性検査を実行する。src/common/skills/agentdev-traceability/scripts を cwd として「bun src/check.ts --root <リポジトリルート> --req REQ-134-001,REQ-134-002,REQ-134-003,REQ-134-004,REQ-134-005,REQ-134-006,REQ-134-007,REQ-011-030,REQ-011-036,REQ-011-037,REQ-011-038,REQ-011-039,REQ-011-040」を実行する。
    pass_criteria: |-
      列挙した各検証が終了コード 0 で完了すること。トレーサビリティ検査の missing-design、missing-implementation、missing-verification の findings が空であること。数値の内訳: baseline は main 306ca92e8 で、既存行の REQ-011-030 は 3 検査とも 0 件（2026-12-22 の実測）、新規行 12 行（REQ-134 の 7 行と REQ-011 の 5 行）は REQ の保存直後の時点で implementation と verification が各 12 件。増減の理由: design 軸は Definition 保存時の Design ヘッダの対応宣言の更新により 12 行が解消される。implementation 軸と verification 軸は実装の対応宣言と検証対応の作成により 12 行が解消される。期待は 0 件。反例条件: 終了コードが 0 以外であること。3 検査のいずれかに findings が残ること。

  - id: TS-013
    target_item: AG-008
    verification: |-
      変更前後の配布対象 Markdown と Design を比較し、6,000 字を上限とする本文の分割手順、投稿後の改行正規化済みバイト一致比較の手順、Design 編集の oldText と newText の機械抽出と適用後の突合の手順、コメント一覧の本文ファイル出力が、この変更で新設されていないことを確認する。REQ-011-013 の行と操作カタログに reopen 操作がないことを確認する。
    pass_criteria: |-
      列挙した手順と出力が新設されていないこと。REQ-011-013 の行に変更がないこと。操作カタログに reopen 操作がないこと。反例条件: 分割上限やバイト一致比較の手順が agentdev-issue-management の参照文書に追加されること。この変更で Definition 編集の機械抽出の手順が case-open と case-ready に追加されること。

# realization_actions: 実現面の変更方針
realization_actions:
  - id: RA-001
    concern: "agentdev_gh の操作契約と engine に body_file 入力、本文ファイル出力、パスの境界、sha256 照合を実装する"
    responsibility: |-
      操作の原本テーブル（operation-catalog.ts）で本文を入力とする 7 操作の入力定義を body_file のみにし、issue_read と pr_read に出力先パスの任意入力を加える。契約型（contracts.ts）と公開スキーマ（public-schema.ts。properties は手で記述され追加のプロパティを許さない）へ同じ入力と、成功結果の sha256 と出力先を加える。engine で本文ファイルの読み取り（UTF-8、BOM なし、不正なバイト列の検出）、パスの境界（作業ツリー配下とメイン repo root 配下の `.agentdev/tmp/`。実パスの比較、カレントディレクトリ非依存）、改行正規化後の sha256 による VERIFY を実装する。runner と adapter は読み取り済みの本文を受け取る。失敗の分類は、文字列の本文の入力と読取不能な本文ファイルを invalid-input、領域外と解決不能のパスを path-unresolvable、出力先の書込み失敗を operation-failed、読み戻しの不一致を verification-incomplete とする。
    ownership_hints:
      - "src/common/tools/agentdev-gh/operation-catalog.ts"
      - "src/common/tools/agentdev-gh/contracts.ts"
      - "src/common/tools/agentdev-gh/public-schema.ts"
      - "src/common/tools/agentdev-gh/specs-*.ts"
      - "src/common/tools/agentdev-gh/engine.ts"
      - "src/opencode/plugins/agentdev-gh-tool/ と src/senpi/tools/agentdev-gh-tool/registration.ts（公開スキーマの登録）"
      - "src/codex/ と src/antigravity/ の adapter（request.json を engine が検証するため原本テーブルに追従）"
    intent: "本文の文字列引数への依存を操作契約の側で排除し、呼出側の転記に依存せずに本文の一致を機械的に確かめる"
    verification_refs: ["TS-001", "TS-002", "TS-003", "TS-004", "TS-005", "TS-007", "TS-008"]
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005"]
  - id: RA-002
    concern: "GitHub 版の runner で本文をファイルから渡し、CI 検査結果の取得と pr_close・pr_list を実装する"
    responsibility: |-
      runner-cli.ts は engine から受け取った本文を GitHub へ渡す際にコマンドライン引数に本文を含めず、要求 JSON のファイル入力（gh api の --input）を使う。読み戻しは本文を返す取得で行う。pr_read は対象 Pull Request の検査結果（検査名、状態、結論）を取得し、成功・失敗・保留・検査なしへ正規化して返す。pr_close は対象 Pull Request を閉じ、読み戻して state が closed であることを確認する。pr_list は issue_list と同じ完全一覧・安全上限・絞り込みの規律で Pull Request の一覧を返す。Pull Request 一覧の取得と CI 結果の確認を生 gh の読み取り例外で行う運用は、正規経路の操作で置き換える。
    ownership_hints:
      - "src/common/tools/agentdev-gh/runner-cli.ts"
      - "src/common/tools/agentdev-gh/runner.ts"
      - "src/common/tools/agentdev-gh/contracts.ts（CI 検査結果の型）"
    intent: "Pull Request を閉じる、一覧を取る、CI の結果を見る操作を正規経路で可能にし、設計PRの受入を正規 Tool だけで完結させる"
    verification_refs: ["TS-002", "TS-005", "TS-006", "TS-010"]
    source_items: ["AG-004", "AG-006"]
  - id: RA-003
    concern: "Local 版の runner で本文の受け取り、PR 状態行、Pull Request 単位のマージ結果、pr_close・pr_list を実装する"
    responsibility: |-
      runner-local.ts は engine から受け取った本文をローカルIssueへ書き込む。pr_create はマージ前確認セクションに PR 状態行（open）を記録する。pr_merge は対象セクションの PR head 行から取り込み元ブランチを取得してマージ結果に記録し、結果 PASS のマージ結果が既に紐づく Pull Request への統合を拒否する。pr_read の state と pr_mergeable は PR 状態行と、PR head に紐づく結果 PASS のマージ結果の有無から判定し、Issue の status を判定条件に含めない。pr_close は PR 状態行を closed へ置換し、PR 状態行のないセクションには closed の PR 状態行を追加する。pr_list はマージ前確認セクションを持つローカルIssueを走査する。CI 検査結果は検査なしを返す。PR 状態行の様式は case-schema の機械可読定義に反映し、PR 状態行は論理 PR 本文から除外する。local/README.md の冒頭の操作数の記載と読み替え規則の表を同じ変更で更新する。
    ownership_hints:
      - "src/common/tools/agentdev-gh/local/runner-local.ts"
      - "src/common/tools/agentdev-gh/local/case-schema/（case-file.md、headings.yaml）"
      - "src/common/tools/agentdev-gh/local/README.md"
      - "src/common/tools/agentdev-gh/local/tests/（runner-local.test.ts、existing-asset-compat.test.ts）"
    intent: "1 つの Issue に複数の Pull Request が紐づく Case でも、Local 版が GitHub 版と同じ操作契約で統合と状態の判定を行えるようにする"
    verification_refs: ["TS-002", "TS-010", "TS-011"]
    source_items: ["AG-001", "AG-006", "AG-007"]
  - id: RA-004
    concern: "操作契約の変更有無を検出する契約テストを更新する"
    responsibility: |-
      操作カタログの完全列挙の固定を 22 操作に更新する。公開スキーマと実行時 validator の一致性の検証、読み戻し契約の検証（7 操作の sha256 照合、検出すべき不一致、成功結果の sha256）、パスの境界の検証（受理、拒否、リンク経由、カレントディレクトリ非依存）、本文ファイルの読取りの検証、読取操作の本文ファイル出力の検証、pr_close・pr_list・CI 検査結果の検証、Local 版の Pull Request 単位のシナリオの検証を、GitHub 版と Local 版の両方について同じ公開契約に対して置く。GitHub への書き込みを伴う検証は読み戻しを模した runner で行い、実 GitHub への副作用をテストが持たないようにする。
    ownership_hints:
      - "src/common/tools/agentdev-gh/tests/（readback-contract.test.ts、操作カタログと公開スキーマの契約テスト）"
      - "src/common/tools/agentdev-gh/local/tests/runner-local.test.ts"
    intent: "文字列の本文入力の廃止、sha256 照合、パスの境界、操作の追加が、実装のどの接続経路でも同じ契約として保たれていることを機械的に確かめる"
    verification_refs: ["TS-001", "TS-002", "TS-003", "TS-004", "TS-005", "TS-006", "TS-007", "TS-008", "TS-010", "TS-011"]
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006", "AG-007"]
  - id: RA-005
    concern: "配布物の agentdev_gh の呼出箇所を body_file を渡す手順に更新する"
    responsibility: |-
      agentdev-issue-management の参照文書（呼出形式、VERIFY、更新、安全性、Tool の操作と回復）と、case-open、case-ready、case-revise、case-close、case-run の各 workflow skill と参照文書、agentdev-workflow-templates の委譲テンプレートにある、Issue、Pull Request、コメント、Release の本文を agentdev_gh へ渡す手順を、本文ファイルを作って body_file を渡す手順に更新する。本文を短縮して引数に収める手順、確認不一致時に本文を再生成する手順、文字列引数の引用符の回避を目的とする手順を除く。更新系の操作では、読取操作の本文ファイル出力で得た本文ファイルを機械的な置換・追記で編集して渡す手順に置き換える。成功結果の sha256 と原本ファイルから計算した sha256 の機械的な比較を VERIFY の呼出側の手順に加える。配布物に REQ-ID や docs/ への参照を書かない。
    ownership_hints:
      - "src/common/skills/agentdev-issue-management/references/（call-form-and-search-discipline.md、verification-and-history.md、update-and-reconcile.md、issue-operation-safety.md、tool-operations-and-recovery.md）"
      - "src/common/skills/agentdev-issue-management/SKILL.md（標準呼出形式。本文の指定は body_file とする）"
      - "src/common/skills/agentdev-workflow-case-open/、agentdev-workflow-case-ready/、agentdev-workflow-case-revise/、agentdev-workflow-case-close/、agentdev-workflow-case-run/"
      - "src/common/skills/agentdev-workflow-templates/（委譲テンプレート）"
    intent: "Tool の契約を変えても呼出側が文字列の本文を組み立てていれば転記誤りが残るため、呼出側の手順を本文ファイルを渡す形にそろえて転記の経路をなくす"
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]
  - id: RA-006
    concern: "agentdev-gh の README と runner の注釈を body_file を前提とする記述に更新する"
    responsibility: |-
      agentdev-gh の README（操作カタログの説明、入力の例、実装詳細の隠蔽の説明）と runner.ts のヘッダ注釈にある、本文を文字列引数として渡す前提の記述と `--body-file` の記述を、body_file を受け取る現行の契約に更新する。README の操作一覧に pr_close と pr_list を加える。
    ownership_hints:
      - "src/common/tools/agentdev-gh/README.md"
      - "src/common/tools/agentdev-gh/runner.ts"
    intent: "配布物の説明が操作契約と矛盾して、呼出側が文字列の本文を組み立てる原因とならないようにする"
    verification_refs: ["TS-009"]
    source_items: ["AG-008", "AG-009"]
  - id: RA-007
    concern: "本文の検証に関する知識文書を、Tool の sha256 照合を正とする記述に更新する"
    responsibility: |-
      docs/knowledge/llm-body-verification-filesystem-truth.md のうち、Tool の VERIFY の変更を対象外とする記述と、呼出側での比較の手順を正とする記述を、本文ファイル入力と Tool の sha256 照合を正とする記述に更新する。
    ownership_hints:
      - "docs/knowledge/llm-body-verification-filesystem-truth.md"
    intent: "知識文書が現行の契約と矛盾する手順を案内しないようにする"
    verification_refs: ["TS-009"]
    source_items: ["AG-009"]

# review_dispositions: 採否判断（covered / rejected 等）の記録。optional soft-contract
review_dispositions:
  - id: RD-001
    source_ru: RU-0353
    source_item: "要件化の方向-1"
    disposition: partially_covered
    reason_code: scope_changed
    reason: |-
      構造的解決（ファイルパス渡しと sha256 機械照合）を採用した。転記防止手順と分割上限の標準化は常設せず、転記を誘発する既存の手順を body_file を使う手順に置き換える（AG-008(1)、AG-009）。Q5 は利用者が回答しました（監督が伝達。2026-12-22）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0353
    source_item: "要件化の方向-2"
    disposition: covered
    reason_code: adopted
    reason: |-
      書き込み系 6 操作に release_create を加えた 7 操作の本文を body_file のみにした（REQ-134-001、AG-001）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0353
    source_item: "要件化の方向-3"
    disposition: covered
    reason_code: adopted
    reason: |-
      読み戻しの照合を改行正規化後の sha256 の一致で行い、成功結果に sha256 を返す。送信側の期待値は呼出元から与えず、Tool が送信本文から計算する。呼出側は原本ファイルから独立に計算した値と機械的に比較する（REQ-134-004、REQ-134-005、AG-004）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0353
    source_item: "要件化の方向-4"
    disposition: covered
    reason_code: adopted
    reason: |-
      pr_close、pr_list、pr_read の CI 検査結果を操作カタログに追加した（REQ-011-036〜038、AG-006）。生 gh の読み取り例外を正規文書化する代替案は採用しない。Q3 は利用者が回答しました（監督が伝達。2026-12-22）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0353
    source_item: "要件化の方向-5"
    disposition: covered
    reason_code: adopted
    reason: |-
      Local 版のマージ結果と Pull Request の状態の判定を Pull Request 単位に変えた（REQ-011-039、REQ-011-040、AG-007）。Q4 は利用者が回答しました（監督が伝達。2026-12-22）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0353
    source_item: "要件化の方向-6"
    disposition: rejected
    reason_code: out_of_scope
    reason: |-
      6,000 字以下の分割上限と投稿後のバイト一致比較の手順は常設しない。本文はファイルで渡し Tool が sha256 で照合するため、呼出側の分割とバイト比較を要しない（AG-008(1)）。同字数の文字置換の検出は Tool の sha256 照合が担う（REQ-134-004）。Q5 は利用者が回答しました（監督が伝達。2026-12-22）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0353
    source_item: "要件化の方向-7"
    disposition: rejected
    reason_code: out_of_scope
    reason: |-
      Definition 編集の oldText と newText の機械抽出と適用後の verbatim 突合の手順化は、case 系 workflow 契約・機械工程の整合（RU-0359）の主題に含まれる判断候補として引き継ぐ（AG-008(2)）。RU-0359 の Sources と要件化の方向にこの項目は明示されていない。Q6 は利用者が回答しました（監督が伝達。2026-12-22）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0353.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []

# assembly_evidence: 局所修正・追記の組立検査証拠。assemble-draft-section.ts の戻り値 evidence を 1 操作 1 エントリで記録する。
# 同一ファイルの複数操作は上から順に適用した状態でそれぞれ検査している。2 番目以降のエントリの target_content_sha256 は、
# 直前までの操作を適用した内容のハッシュである。Design の update の content は対象見出し行から節末尾までの全文（末尾の空行を除く）。
# ACT-REQ-001（新規 REQ）は全文をモデルが生成したため組立検査の対象外。
assembly_evidence:
  # ACT-DESIGN-001 op 1/10 (操作数 20→22)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 2205142ad1941ba73b8347c10a5f45b5e1c034c1b2e220241e5a58b19fa2aca3
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":97}
    execution_conditions: {"operation":"replace","old_text_sha256":"8128992dc54201207956110fdc7035b818cf75483005ec8462317e5df72e534f","new_text_sha256":"6632ded12b9797e6a928133e8ffb86d3d858a31e62c31ad0849169b8d73a61e6","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.793Z
  # ACT-DESIGN-001 op 2/10 (基本操作へ pr_close・pr_list)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 9b8cf7e2d1afcc9e77a0b9329bd10664763312ad44385210196aa92fa417cdeb
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":97}
    execution_conditions: {"operation":"replace","old_text_sha256":"d67f5cce09f135733f3deadb5269644591be0fbe452250b146815fdd52ace98a","new_text_sha256":"c531328e5b70dbaaa273b844ee7fc01c64d659bc650dc45f31707c9fa6cf71e4","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.796Z
  # ACT-DESIGN-001 op 3/10 (pr_close・pr_list・CI 検査結果・PR 単位の規定を追加)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: b6847b5b13508a40d126c49fdf785cd6b120e7ce50ecd9f3574a61a00bb2beab
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":97}
    execution_conditions: {"operation":"replace","old_text_sha256":"4d8b634a3d2549fce3b0ae93cd5ad243d1a67c26019656e0ad58c04f62a08bf7","new_text_sha256":"41ddceaac307b898147628a4ce2265237e1b2c627c55a8a3f63123f88f2e3f40","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":3,"added":3,"removed":0}
    executed_at: 2026-12-22T14:19:04.797Z
  # ACT-DESIGN-001 op 4/10 (WRITE 操作へ pr_close)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 57ec467228420c1f70cfa13bc461be1d5ce41b76b4d909edde455d00a5344f6e
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":100}
    execution_conditions: {"operation":"replace","old_text_sha256":"157a2c9419bf609ed0d3d1700559b45862853a6f0c3a799bad6b80d69b0c5ac7","new_text_sha256":"290870cf91456ad3b0d07bc6a92dda45a6663a7edcfe82960cbbbb3c049779d5","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.798Z
  # ACT-DESIGN-001 op 5/10 (READ 操作へ pr_list)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 64d5d63bea97649d4b03d3daaec4db1dc2206fc7c84e85304833ae1179f1a7c7
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":100}
    execution_conditions: {"operation":"replace","old_text_sha256":"ab945550916cc0028ed5dbfd0ce86d66e8c1204a9598b70f1b41bf384bc71216","new_text_sha256":"99809be31fa656b5d99b2597cd2dd4cdd9722db3b9cf69cfd606c20243597ebc","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.800Z
  # ACT-DESIGN-001 op 6/10 (契約テストの操作数 20→22)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: d5d422ee2c7bf894b1c9b282999d97e1493454385bc499ab1c32d90f2e474019
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":100}
    execution_conditions: {"operation":"replace","old_text_sha256":"dcc8b356a88d0e45f15a997c152327b981ad7e2b411ac1ad3ceb71f071a34f1e","new_text_sha256":"cfbac9ca3457d32c28f58257322f85d2aa963626373d088e438af60044d248b0","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.801Z
  # ACT-DESIGN-001 op 7/10 (Release 操作の本文の照合)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: b61b56d08e3e0160649be8fefa73599d97f8cb2254b1484e85bb01ebf686c754
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":100}
    execution_conditions: {"operation":"replace","old_text_sha256":"4bbde7170675adc001de19b091abc928fda94351f4e3b65f06868e5cd607ca6a","new_text_sha256":"a11be3c50aa404752932df0f74f0ca64c0e4f8bb1e33a62236edee68a9a592c5","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.801Z
  # ACT-DESIGN-001 op 8/10 (一覧完全性へ pr_list)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 823c13f050a200951d1ebbc7ef40a002b27d9eaaed64b966923076c3ad160596
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":100}
    execution_conditions: {"operation":"replace","old_text_sha256":"5b09d9c0ad5d202c476df2505aca24785cebd095cfd7c670f277b9a54765addd","new_text_sha256":"fda452856f03c1c946d23abebb2bb8156fd777fd2ed472b2a13105b0e7f2239a","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.802Z
  # ACT-DESIGN-001 op 9/10 (等価性の例外へ状態と CI 検査結果の値差異を追加)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 07fa3294998b4ee7d37d7a64893c0c1af3acc6373d04e8322df7afa39cb791df
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":100}
    execution_conditions: {"operation":"replace","old_text_sha256":"139acdcf40ed49ed408d4085253ee46a63f0fd8d3640f7c313ed36eb6f52cfde","new_text_sha256":"87540d3d68dc8a0d7e9a32c55b2633ccd72f1c041f55119075306956cb6f9f37","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":2,"added":2,"removed":1}
    executed_at: 2026-12-22T14:19:04.803Z
  # ACT-DESIGN-001 op 10/10 (pr_read の本文ファイル出力)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 2492bace34528ac6cc69a1fdfa613a3520bbd888806d5f5115e1b15567f107ea
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":101}
    execution_conditions: {"operation":"replace","old_text_sha256":"3b7807813187fc6c7e4702280a0928073a76b7cacc9600c631b45fcf46e2eefd","new_text_sha256":"85f8f51456ce610611207a082818d586e46266fae88db940aa3eab938e544adb","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.803Z
  # ACT-DESIGN-002 append (本文のファイル入出力と sha256 照合)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 034ccc1c09de14f9cee051adbfae874db636132200cf371a51557a5b91ac9c51
    check_scope: {"heading":"## 対象操作の境界（初期セット）","start_line":41,"end_line":101}
    execution_conditions: {"operation":"append","old_text_sha256":null,"new_text_sha256":"95f460d2f0a8619028444fa876c3aff1e586b937ff3b47f170a65dc45c7ac735","expected_old_count":null}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}}
    diff_compact: {"changed_lines_count":17,"added":17,"removed":0}
    executed_at: 2026-12-22T14:19:04.804Z
  # ACT-DESIGN-003 op 1/1 (本文ファイル入力の正規所有)
  - target_file: docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: fd2a1a5921df6b611cbc6d4c32db3798209de383cca9df1c7a8d18da78466cba
    check_scope: {"heading":"## ローカル版実装差し替え","start_line":119,"end_line":128}
    execution_conditions: {"operation":"replace","old_text_sha256":"910265b71b97568549467df0f93cbb45e6b94786cf2e1229ba4f62b56c80f35e","new_text_sha256":"b58d880cdce92fc003540a988b2e9eaf11409ec83feae37fffb611848e91e682","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.805Z
  # ACT-DESIGN-004 op 1/1 (マージ結果の PR 単位への紐づけ)
  - target_file: docs/designs/local/local-case-file.md
    target_content_sha256: eb55c495f7de254be58dd0f78d6c0ec4bf25646994ad2156893bcd88e967c49e
    check_scope: {"heading":"### マージ結果の記録方針（role: case）","start_line":142,"end_line":150}
    execution_conditions: {"operation":"replace","old_text_sha256":"1a93fb35b3d4faabf2efb76d7af9690d071be20cf6f3d0900d867fd20a255395","new_text_sha256":"0a991b77b929bf10c83a8f68410b2e3ff748bab358db4d1df3dd7feacd9a98bb","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":2,"added":2,"removed":1}
    executed_at: 2026-12-22T14:19:04.807Z
  # ACT-DESIGN-005 op 1/2 (PR 系操作へ pr_close・pr_list)
  - target_file: docs/designs/local/local-case-file.md
    target_content_sha256: 3251e6e7c53cef82d854dabe02af8bfdfef004b6db31b75a945ca1a93b65a449
    check_scope: {"heading":"## PR 系操作の対象解決","start_line":152,"end_line":160}
    execution_conditions: {"operation":"replace","old_text_sha256":"54f02dc97408d995007392cc4c2e7404c0372b4d371b808ab2888facf3c7fbb1","new_text_sha256":"11edf8ada19fb95424552703da17e59be26b7f8f7e31b014437445e7bc0f32ec","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.808Z
  # ACT-DESIGN-005 op 2/2 (PR 状態行・state 判定・pr_close・pr_list の物理写像)
  - target_file: docs/designs/local/local-case-file.md
    target_content_sha256: 2d95f8ade51cc58670dba3c84b5f0febb647fce3374ecdcc25e8dd52d79cdc2e
    check_scope: {"heading":"## PR 系操作の対象解決","start_line":152,"end_line":160}
    execution_conditions: {"operation":"replace","old_text_sha256":"f420a750e20fa9b1dd56792d9ec074954dd7116cca550539f90887740f307cd4","new_text_sha256":"f1ae66eb48b3c19f7283c7f811a9bea46ce24d5be2e1963e9e1522beb416fffd","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":5,"added":5,"removed":0}
    executed_at: 2026-12-22T14:19:04.808Z
  # ACT-DESIGN-006 op 1/3 (body_file 限定と引用の修正)
  - target_file: docs/designs/skills/agentdev-issue-management.md
    target_content_sha256: 87a618a01c291f4ae4a9c70c0ac57353da471e2707b93d235a01843fb35b1f7f
    check_scope: {"heading":"## 委譲接続点と本文受け渡し","start_line":41,"end_line":49}
    execution_conditions: {"operation":"replace","old_text_sha256":"fe6302e5a25a8adb30a0af5a8ae0a64dfd04450f5307722f534725e3be84945f","new_text_sha256":"c865da7e806662497a55b26839aa9fc59fe64356b14aeee5369d1f1ebc9cf352","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.809Z
  # ACT-DESIGN-006 op 2/3 (本文指定とパス境界)
  - target_file: docs/designs/skills/agentdev-issue-management.md
    target_content_sha256: 5a6b6cf4a343d6abdf7eeecd9ef12ed3562b6170e330ffd546c95aa74fa2228a
    check_scope: {"heading":"## 委譲接続点と本文受け渡し","start_line":41,"end_line":49}
    execution_conditions: {"operation":"replace","old_text_sha256":"f86a8827a83364d169f759b60247431b5f1cc4fcadecfe19452160df3b06e7b1","new_text_sha256":"a637da61945eb754058713b346ff4cb20aa74e1a00d7d8de39e275ceab359520","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.810Z
  # ACT-DESIGN-006 op 3/3 (sha256 比較・更新系の本文ファイル・転記誘発手順の排除)
  - target_file: docs/designs/skills/agentdev-issue-management.md
    target_content_sha256: 03bcfa9639af77e379460a64e9e22d77f02020e472e24df8e668438cc7f5eafc
    check_scope: {"heading":"## 委譲接続点と本文受け渡し","start_line":41,"end_line":49}
    execution_conditions: {"operation":"replace","old_text_sha256":"370b232f42647ed746e20dc35376c4fb92300b5817592c96d795b586b517b8ce","new_text_sha256":"b8dd063ad2d011cfef08b3169ab9a5898d8cbef9ad58ecc218723bd57826f48b","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":3,"added":3,"removed":0}
    executed_at: 2026-12-22T14:19:04.810Z
  # ACT-DESIGN-007 op 1/1 (設計PRの CI 検査結果の確認手段)
  - target_file: docs/designs/commands/case-ready.md
    target_content_sha256: 57fb79d47197c7b11e715b9b0275f352c7b7fedc9bb4d09721f0eb254181e3ba
    check_scope: {"heading":"## 内部構成","start_line":34,"end_line":46}
    execution_conditions: {"operation":"replace","old_text_sha256":"e2e47ac45d88a851d072303ac13021607376153c9b0d821d92334498c957aa26","new_text_sha256":"02a4dbe11933645d130f28461f10b3dd576c7882f7207c3966351832b06b4f57","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.810Z
  # ACT-REQ-002 op (要件表の末尾へ REQ-011-036〜040 を追記)
  - target_file: docs/requirements/REQ-011.md
    target_content_sha256: 97c1566e70c5e03c29a15cf7d42898893dffb4249f4bc9a713ce5c7e3f30e2dc
    check_scope: {"heading":"## 要件","start_line":22,"end_line":60}
    execution_conditions: {"operation":"replace","old_text_sha256":"4c1a06f2ae7da6145b96688c2b0b1c8dc1267b97fa9622246a2a9a36e813e886","new_text_sha256":"d15859de9bc093672563d4af5e64c624022b4e807af4cbd1e6e2f94c29353912","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":5,"added":5,"removed":0}
    executed_at: 2026-12-22T14:19:04.812Z
  # ACT-REQ-003 op (REQ-011-030 の行を更新)
  - target_file: docs/requirements/REQ-011.md
    target_content_sha256: 1efea5a78edeabf740e65fffb3fb8b124867aeb4e29700475102ad9e991d3f9b
    check_scope: {"heading":"## 要件","start_line":22,"end_line":65}
    execution_conditions: {"operation":"replace","old_text_sha256":"8f52dd131a41590e186442d43948606017e8179d5691d9bed4d20fa9ce8dd01e","new_text_sha256":"f16c1441b090081f2cfa7a1afaf812b132becee5ea08baafeeee766e94906738","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.812Z
  # ACT-REQ-004 op (対象外の close・reopen を reopen のみに更新)
  - target_file: docs/requirements/REQ-011.md
    target_content_sha256: b2f433dc26696be46006c19a7391b3d538fd3a5fd46c117a92d9b640ec4811e8
    check_scope: {"heading":"### 対象外","start_line":78,"end_line":96}
    execution_conditions: {"operation":"replace","old_text_sha256":"73676d298e8b5471b54042088936aa31b625c0a0b640e3fda9973453680cdbda","new_text_sha256":"eb7e56a690bec0a917ef1184137b0bcd4f55292e8f136e4cfe8a138fde15bcf4","expected_old_count":1}
    checker: {"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}}
    result_affecting_references: {"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"}
    checks_summary: {"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}}
    diff_compact: {"changed_lines_count":1,"added":1,"removed":1}
    executed_at: 2026-12-22T14:19:04.813Z

# important_change_notices: STEP-9 のドラフト保存より前に実行出力へ通知した重要変更の記録（通知日時、対象の ACT-ID、通知の要旨）。
important_change_notices:
  - notified_at: "2026-12-22T23:19:04+09:00"
    act_ids: ["ACT-REQ-001", "ACT-REQ-002", "ACT-REQ-003", "ACT-REQ-004", "ACT-DESIGN-001", "ACT-DESIGN-002", "ACT-DESIGN-003", "ACT-DESIGN-004", "ACT-DESIGN-005", "ACT-DESIGN-006", "ACT-DESIGN-007"]
    summary: |-
      既存の正規成果物への重要変更を通知した。(1) REQ-011 へ操作カタログ拡充の 5 行（REQ-011-036〜040）を追加し、REQ-011-030（pr_read は本文を成功結果に含む）を出力先ファイルの指定時は本文全文を含めず sha256 を含める旨に更新し、対象外の「Pull Request の close・reopen 操作」を reopen 操作のみに更新する（ACT-REQ-002〜004）。理由は pr_close・pr_list・pr_read の CI 検査結果が正規経路で利用できず、Local 版で設計PRと実装PRを伴う Case の pr_create の成功確認が構造的に失敗するため。
      (2) GitHub I/O 操作契約 Design の操作カタログを 20 操作から 22 操作にし、文字列の本文入力を廃止して body_file のみを受け取り、読取操作に本文ファイル出力を加え、パスの境界と sha256 照合の新節を設ける（ACT-DESIGN-001〜003）。(3) ローカルIssue共通スキーマ Design でマージ結果と Pull Request の状態の判定を Pull Request 単位に変え、PR 状態行を導入する（ACT-DESIGN-004〜005）。(4) agentdev-issue-management Design の委譲接続点を body_file と sha256 比較の手順に更新し、引用を修正する（ACT-DESIGN-006）。(5) case-ready Design に設計PRの CI 検査結果の確認手段を加える（ACT-DESIGN-007）。
      想定される影響: 文字列の本文を渡す既存の呼出しはすべて拒否されるため、配布スキルの呼出箇所の更新を必ず伴う。ローカルIssueのマージ前確認セクションに PR 状態行が加わり、Local 版の pr_read の state と pr_mergeable は Issue の status によらず Pull Request 自身の状態で判定される。取り込み元ブランチを記録しない既存のマージ結果はどの Pull Request にも紐づかず、state と mergeable と再統合の可否の判定に用いられない。設計PRの CI に失敗がある場合は case-ready が統合しない。
      確定済み: Q1〜Q6 は利用者が回答（監督が伝達。2026-12-22）。Decision は新設しない。6,000 字の分割手順と投稿後のバイト一致比較の手順の常設、Definition 編集の機械抽出と適用後の突合の手順化、コメント一覧の本文ファイル出力は対象外（後者 2 件は RU-0359 と RU-0354 へ引き継ぎ）。
      未確認・前提: (1) パスの境界は新規の hard control であり、新規統制追加の 7 条件のうち条件 1（再現した問題）は本文ファイル化と一体での立証で、境界単独では未観測である。(2) GitHub 側の保存時の改行の扱いは実装時に実測する（正規化の規則は Design で確定）。(3) 新規 REQ の番号 REQ-134 は draft 作成時点の採番の見込みであり、保存時に採番される。Design 本文の ADF-COVERS 宣言の更新は Design 保存工程の責務である。(4) Local 版の case-ready が設計PRを pr_merge する経路は Design に明文がなく、実装で確認が必要である。(5) RU-0359 の Sources と要件化の方向に Definition 編集の機械抽出の項目は明示されていない（RU-0359 の主題に含まれる判断候補として引き継ぐ）。

# boundary_risk_analysis: 変更誘発境界リスク分析（5観点境界）の確認記録。導出した case-specific risk は test_strategy へ投影する。
boundary_risk_analysis:
  change_summary: "agentdev_gh の本文の入力を body_file に限定し、sha256 照合と読取操作の本文ファイル出力とパスの境界を加える。操作カタログに pr_close・pr_list・CI 検査結果を加える。Local 版のマージ結果と状態の判定を Pull Request 単位に変える。配布物の呼出箇所を更新する。"
  observations:
    - viewpoint: dependency boundary
      crosses_boundary: true
      change: "engine が本文ファイルの読み取りとパスの解決を担い、runner と adapter は読み取り済みの本文を受け取る。公開スキーマ、契約型、原本テーブルの 3 箇所の入力定義が一致している必要がある。配布スキルの呼出箇所が body_file を渡す必要がある。"
      risk: "3 箇所のいずれかの更新を欠くと、ホストの入力検査で正規の要求が落とされるか、実行時 validator が公開スキーマと矛盾する。配布スキルの呼出箇所の更新を欠くと、文字列の本文を渡す呼出しが拒否されて workflow が停止する。"
      verification_refs: ["TS-001", "TS-002", "TS-009"]
    - viewpoint: client/server boundary
      crosses_boundary: true
      change: "GitHub API への本文の渡し方を要求 JSON のファイル入力に変え、検査結果の取得と Pull Request を閉じる操作と一覧の取得を加える。"
      risk: "GitHub 側の保存時の改行の扱いが正規化の規則と食い違い、正しい本文が一致しないと判定される。検査結果の正規化が GitHub の状態を取りこぼす。"
      verification_refs: ["TS-005", "TS-010"]
    - viewpoint: execution boundary
      crosses_boundary: true
      change: "書き込み操作の VERIFY が sha256 の比較になる。パスの境界による拒否は副作用の前に発生する。case-ready が設計PRの CI 検査結果を見て統合の可否を決める。"
      risk: "境界の判定の誤りによって正規の呼出しが拒否されるか、領域外のファイルが読み取られる。CI の検査なしを失敗として扱うと Local 環境で case-ready が停止する。"
      verification_refs: ["TS-003", "TS-006", "TS-010"]
    - viewpoint: build/runtime boundary
      crosses_boundary: true
      change: "engine にファイルの読取りとパスの解決の処理が加わる。Local 版のローカルIssueのマージ前確認セクションに PR 状態行が加わる。"
      risk: "型の不整合がテストスイートの実行を妨げる。PR 状態行のないセクションを open とみなす規定、取り込み元ブランチを記録しないマージ結果をどの判定にも用いない規定、Issue の status を state と mergeable の判定条件に含めない規定の実装が漏れる。"
      verification_refs: ["TS-011", "TS-012"]
    - viewpoint: environment propagation boundary
      crosses_boundary: true
      change: "Windows 環境でシンボリックリンクとジャンクション、大文字小文字を区別しないパス、CRLF の本文ファイルを扱う。配布物の Markdown を編集する。"
      risk: "リンクを解決する前の比較で領域外が受理される。編集時に文字符号化と行末が壊れる。"
      verification_refs: ["TS-003", "TS-005", "TS-012"]

# split_forecast: SPLIT 予兆の意味評価の記録。計測値は補助情報であり、SPLIT 要否は意味評価で判断する。
split_forecast:
  - target: "REQ-011"
    metrics:
      requirement_lines: 39
      concern_classifications: 1
      artifact_types: 1
    signals: {}
    assessment: "34 行に 5 行を追記して 39 行となる。追加する 5 行は Pull Request の操作という、既存の操作カタログの関心に収まる。本文の入出力の形式と照合は新規 REQ に分離した。SPLIT 候補と評価しない。"
    proposal: "SPLIT の提示は不要。APPEND と 2 行の UPDATE を継続する。"
  - target: "new"
    metrics:
      requirement_lines: 7
      concern_classifications: 1
      artifact_types: 1
    signals: {}
    assessment: "7 行はいずれも Tool の操作契約における本文の入出力という単一の関心に収まる。SPLIT 候補と評価しない。"
    proposal: "SPLIT の提示は不要。scale large の分解計画を case-open の参考情報として示す。"

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: true
  decomposition:
    - key: U1
      name: 操作契約と engine の body_file 化と GitHub 版 runner
      includes:
        - "操作の原本テーブル、契約型、公開スキーマ、engine の body_file 入力、本文ファイル出力、パスの境界、sha256 照合（RA-001）"
        - "GitHub 版 runner の本文のファイル入力渡しと読み戻し（RA-002）"
        - "契約テストの更新（RA-004 の GitHub 版と engine の分）"
        - "agentdev-gh の README と runner の注釈の更新（RA-006）"
      depends_on: []
    - key: U2
      name: 操作カタログの拡充（pr_close、pr_list、CI 検査結果）
      includes:
        - "GitHub 版の pr_close、pr_list、pr_read の CI 検査結果（RA-002）"
        - "契約テストの 22 操作への更新（RA-004 の操作カタログの分）"
      depends_on: ["U1"]
    - key: U3
      name: Local 版の PR 単位のマージ結果と状態、pr_close・pr_list
      includes:
        - "runner-local.ts の PR 状態行、PR head によるマージ結果の紐づけ、pr_close、pr_list、CI 検査なし（RA-003）"
        - "case-schema と local/README.md の更新"
        - "Local 版の契約テスト（RA-004 の Local 版の分）"
      depends_on: ["U1", "U2"]
    - key: U4
      name: 配布物の呼出箇所と知識文書の更新
      includes:
        - "agentdev-issue-management と case 系 workflow skill と委譲テンプレートの本文を渡す手順の更新（RA-005）"
        - "知識文書の更新（RA-007）"
      depends_on: ["U1"]
  wave_hints:
    - "Wave 1: U1。U2 と U4 は U1 の完了後、U3 は U2 の完了後。"
    - "U1 と U2 は操作の原本テーブル、契約型、公開スキーマを同じ変更で触れるため並列に置かない。"
    - "bun test を含む重い検証は全体の最後に直列に実行する。"
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

RU-0353 の要件ドラフト。agentdev_gh の本文を入力とする書き込み操作 7 操作の本文をファイルパス（body_file）でのみ受け取り、文字列の本文入力を廃止する。書き込みの成功確認を送信本文と読み戻し本文の改行正規化後の sha256 の一致で行い、成功結果に sha256 を含める。issue_read と pr_read は本文を出力先ファイルへ出力できる。body_file と出力先パスには作業ツリー配下と許可された一時領域の境界を設ける。

操作カタログに pr_close と pr_list を追加し、pr_read の成功結果に CI 検査結果を含める。Local 版はマージ結果と Pull Request の状態を Pull Request 単位で判定し、設計PRと実装PRを伴う Case でも実装PRの作成と統合が正規経路でできるようにする。

本文ファイル入出力と sha256 照合は REQ-134 として新設する。操作カタログの拡充は REQ-011 へ 5 行を追加し、REQ-011-030 と対象外を更新する。Design は 4 文書 7 節を更新する。Decision は新設しない。

6,000 字の分割手順と投稿後のバイト一致比較の手順の常設、Definition 編集の機械抽出と適用後の突合の手順化、コメント一覧の本文ファイル出力は対象外とし、後者 2 件は RU-0359 と RU-0354 に引き継ぐ。
