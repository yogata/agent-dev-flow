---
draft_type: req_draft
topic_slug: docs-designs-structure-normalization
status: saved
created_at: "2026-12-13T00:16:36+09:00"
source_rus: [RU-0346]
---


# draft-data

```yaml
work_type: maintenance

scale: large

summary: |-
  RU-0346（利用者承認済み）に基づき、docs/designs 配下の構造正常化を要件化した。廃止したコマンド名・旧スキル名をファイル名に含む Design 文書 14 件を統合せずにすべて改名・移動し、対応宣言を後継へ全件継承する。相対リンク切れと旧名参照を 0 件にし、索引・トレーサビリティ宣言・配布物の参照・検証コードの固定値を同一変更で同期する。実行は依存関係のある 2 実行単位（改名・移設と参照の同期、相対リンク修復）からなる Epic とし、横断条件は Epic の最終受入で確認する。要件は REQ-127（5 要件行）とし、Decision は新設しない。
  再合意（2026-12-12、利用者承認）により、REQ-127-004 の要件本文と受け入れ条件、REQ-127-003 の除外項目、実装対応の宣言方式、対応宣言の継承の比較範囲を改定する。既存の正規成果物である REQ-127 の要件行を更新する重要変更であり、変更の理由は case-run で検出した実行契約の矛盾（同一の成果物・役割を sidecar と inline が宣言するとトレーサビリティ検査に不合格となることと、宣言の継承の比較が inline への追記を許さないこと）の解消である。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      目的: docs/designs 配下の設計記述を、現行のスキル・コマンド構成と整合した状態へ正常化する。Requirement Unit RU-0346（利用者が 2026-12-12 に承認）に基づき、次の 2 点を Epic として完了する。(1) docs/designs 配下の相対リンク切れを 0 件にする。(2) 廃止したコマンド名・旧スキル名をファイル名に残す Design 文書 14 件を現行の責務名へ改名・移動し、旧名への参照を解消する。
      対象: docs/designs 配下の Design 文書と索引（docs/designs/INDEX.md）、Design 文書への参照を保持する文書・配布物（src 配下）、Design 文書の配置に依存する検証コード。Design 文書が保有する要件行と役割の対応宣言も対象とする。
      要件定義時点の実測（2026-12-12、作業ツリー）: docs/designs 配下は Markdown 186 ファイル、相対リンクのうち解決しないもの 52 件（27 ファイル）。リンクの総数は抽出規則の細部で前後するため、較正には使わない。対象 14 件の明細は RA-001 が、旧名を指す参照の実測は RA-003 が保持する。
      基準点: 実行時点の origin/main。件数は実行時に再実測した値を変更前値とし、要件定義時点の実測値は検査の較正に使う。
  - id: AG-002
    content: |
      docs/designs 配下の全 Markdown ファイルについて、コードブロックとインラインコードの外にある相対リンク（インライン形式と参照形式の両方）が、実在するファイルまたはディレクトリへ解決すること（REQ-127-001）。
      判定の規則: リンク先の相対パスを実在検査する。コードブロック（行頭の三連の逆引用符または三連のチルダで囲まれた領域）とインラインコード（逆引用符の対で囲まれた部分）は検査対象外とする。リンク先のパス部からフラグメント（# 以下）とクエリ（? 以下）を除いて検査し、絶対 URL（http、https、mailto、tel）とフラグメントのみのリンクは対象外とする。アンカーの実在は検査しない。
      修正の方針: リンク先が改名・移動で場所を変えた場合は現行の所在へ付け替え、階層のずれの場合は正しい相対パスへ修正する。引退した所有先を指す場合は現行の相当先へ付け替えるか、相当先がなければリンクを外して説明だけを残す。修正によって本文の意味を変えない。
      本変更では恒久のリンク検査器やテストを新設しない（DEC-080、利用者承認）。到達は各実行単位と Epic の最終受入で行う一回限りの実在検査（TS-001）で確認する。
  - id: AG-003
    content: |
      廃止した名称をファイル名に含む Design 文書 14 件（旧コマンド名の Design 2 件と、旧スキル名の references Design 12 件）は、統合せず、すべて改名・移動する（REQ-127-002、REQ-127-003）。各文書は独立した設計記述であり、親の Design からの参照または索引の親行の備考欄で案内できる。親へ統合すると親が肥大化し、単一トピックを references 配下へ分離する現行の構成（REQ-125-011）と衝突する。
      改名の規則:
      (1) references 配下の 12 件は同じディレクトリに置き、ファイル名からスキルの接頭辞（agentdev-）を除いた責務名へ改名する。廃止したコマンド名を含む 1 件は責務名（skill-structure-diagnostics）へ改名する。
      (2) 旧コマンド名の 2 件（backlog-review 工程と処分工程（inspect-promote）の Design）は、現在その工程を担うコマンドの Design 配下の references へ移動し、工程の段階名へ改名する（backlog-auto 配下の review-stage と、inspect-docs 配下の disposition-stage）。工程名そのもの（backlog-review 工程、処分工程（inspect-promote））は現行の名称であり、本文中の言及は残す。
      付随する修正: 各文書の frontmatter の title と H1 は、現在の書式を保ち、旧名の部分を新しいファイル名の語幹へ置き換える（例: `agentdev-intake-pipeline` Design → `intake-pipeline` Design、backlog-review Design → review-stage Design、inspect-promote Design → disposition-stage Design）。移動した 2 件は、本文の相対リンクが移動先の階層から解決するよう修正する。本文の中の旧ファイル名・旧 Design 名への参照は AG-005 に従って置き換える。これら以外の本文は書き換えない。対応宣言行（ADF-COVERS）への REQ-127 の要件行の追記は AG-010 に従って行い、本文の書き換えには含めない。
      残置の禁止: 旧名のファイル、転送のみを目的とした本文、互換のための空の文書は残さない。旧名と新しいファイル名の対応は RA-001 が保持する。
  - id: AG-004
    content: |
      改名・移動の対象 14 件が宣言している要件行と役割の対応（design、implementation、verification の各 ADF-COVERS 宣言）は、後継の 14 件へすべて引き継ぐ（REQ-127-004）。要件定義時点の実測では、design 宣言は 4 文書（要件行 ID として 14 件）、verification 宣言は 3 文書（同 5 件）、implementation 宣言は 14 文書すべてに存在する。traceability 配下の sidecar に旧パスの宣言はない。
      継承の判定: 引き継ぎの比較は旧文書とその移動先の 1 対 1（移動先ごと）で行い、既存の要件行（REQ-127 の要件行以外）について（要件行 ID、役割）の組の多重集合が、移動先ごとに完全一致することを確認する。REQ-127 の要件行の実装対応の宣言の追記だけをこの比較から分離して扱い、AG-010 の宣言方式に従って追加する。追加した宣言は、宣言方式への適合と実際の対応（宣言先の成果物がその要件行を実際に実現していること）に基づいて検証する（TS-011 (4)、CR-016）。
      本変更を起因とする既存要件行の design 対応欠落・検証対応欠落を生じさせない。変更前に存在した欠落は本変更で解消義務を負わず、次の扱いとする。トレーサビリティの既存欠落はトレーサビリティポリシーの任意登録（design・implementation・verification の optional）と sidecar の修復に限って処置し、本文の書き換えで解消しない。任意登録と sidecar の修復は設計 PR の中でのみ行い、実行単位の PR でトレーサビリティポリシー（traceability/policy.yaml）を編集しない。要件定義時点で本変更によって表面化する既存欠落はない（対象 14 件が宣言する既存行のうち 3 行〔REQ-004-031、REQ-004-032、REQ-004-033〕は変更前から検証対応を欠くが、本変更起因ではなく対象外とする）。実行中に判明した既存欠落は本変更で解消せず、intake inbox へ分離して記録する。新規に設ける 5 要件行を design・implementation の optional に登録しない（REQ-021-031）。
  - id: AG-005
    content: |
      改名・移動に伴い、旧ファイル名と旧 Design 名への参照を、対象とする領域のすべてで新しいファイル名・Design 名へ更新する（REQ-127-005）。対象領域は、docs 配下（監査履歴の Report〔docs/reports〕と承認済み Decision の歴史言及を除く）、src 配下の配布物とローカル実装、traceability 配下、プロジェクト固有設定（.agentdev/extensions 配下）と配布テンプレートからの参照である。
      索引と派生物を同一変更で同期する。docs/designs/INDEX.md の該当行を新しいファイル名へ更新し、移動した 2 件分の行は親 Design の行の備考欄へ併記する（references 配下の Design は親行の備考欄で挙げる現行の記載方式を踏襲する）。自動生成の索引は再生成する。Design 文書の配置に依存する検証コード（テストが固定値として保持する Design のパス）は新しいパスへ更新し、配列の順序と件数を変えない。
      索引・自動生成物・配置の整合という不変条件は既存の要件行（REQ-010-011、REQ-010-059、REQ-010-078）が所有するため、本 REQ には新設しない。
  - id: AG-006
    content: |
      Epic 全体の横断条件（相対リンク切れ 0 件、旧名のファイル 0 件、旧名参照 0 件、自己ホストの投影と原本の一致、pre-push と同等の 3 検査の通過）を、取り込み済みの全実行単位を通じた最終状態について受入条件として確認するのは Epic の最終受入（横断最終検証義務）のみとする。各実行単位は同じ検証を自身の対象範囲について実施し、それを単位の完了条件とする。他の実行単位の対象範囲の状態を完了条件にせず、子 Issue 間で互いの完了を前提とする循環を作らない。
      実行単位と要件行・検証の対応:
      - 改名・移設と参照の同期の単位（OU-001）: 完了する要件行は 002、003、004、005。単位の検証は TS-002、TS-003、TS-004、TS-005、TS-006、TS-008、TS-009、TS-010、TS-011、TS-012。
      - リンク修復の単位（OU-002）: 完了する要件行は 001。単位の検証は TS-001、TS-008、TS-011、TS-012。
      各実行単位は、自身の対象範囲について完了条件と検証を単独で満たす。子 Issue の本文で対象範囲、関連 REQ（要件行単位で示す）、変更対象、実現方針、完了条件、test strategy を取得できるようにする。
      実行単位の区分（operation_units）は子 Issue の構成を定めるものである。両方の実行単位の REQ 操作は同じ 1 つの定義保存操作であり、REQ の Definition 更新（ACT-REQ-002、ACT-REQ-003）は Case で 1 回だけ行う。
      各実行単位は、工程ごとの証拠（検査のコマンドと出力、終了コード、実測値）と結果を返す。
      最終受入での確認項目: TS-001（相対リンク切れ 0 件）、TS-002（旧名のファイル 0 件）、TS-005（旧名参照 0 件）、TS-007（自己ホストの同期検査で差分なし）、TS-008（3 検査すべて終了コード 0）、TS-011（トレーサビリティ検査の合格、新規 5 行すべての実装対応の宣言、2 単位全件の追加宣言の役割・宣言方式・実対応の検証）。
  - id: AG-007
    content: |
      対象外とする事項:
      - docs/designs の本文の書き直し・要約・重複の削除（リンク先の修正、ファイル名と Design 名の置換、frontmatter の title と H1 の更新、対応宣言行への要件行の追加を除く）。
      - src 配下の機能変更。Design 文書の配置変更に伴う参照の置き換えと検証コードの固定値の差し替えに限り同期する。
      - docs/reports 配下の過去レポートと、承認済み Decision の歴史言及の書き換え。
      - docs/designs 配下以外の相対リンクの実在。
      - 配布プロンプトの行数・バイト数の上限の設定と、新規の恒久テストの追加（DEC-080）。
      - 公開リリースの作成と公開。
      実行中に対象外の事項を検出した場合、本変更で解消せず、intake inbox（.agentdev/backlog/intake/inbox）へ分離して記録する。要件定義時点で把握している分離候補は AG-012 に記す。
  - id: AG-008
    content: |
      実行条件:
      (1) PR の構成: 各実行単位（子 Issue）ごとに 1 本の PR とし、その PR の中で Design 文書の変更、配布物の参照の同期、Capture を分割しない。設計 PR（要件行の作成とトレーサビリティポリシーの登録）は Case 単位で 1 本とし、実装の PR とは分ける。
      (2) main との同期と履歴の保護: 各実行単位は origin/main の最新を起点とする。改名・移動は git の改名として記録して追跡できるようにし、履歴の書き換え（既存コミットの改変、履歴のフィルタリング、強制 push）と、作業物を消去する破壊的操作を行わない。
      (3) 配布物への混入禁止: src 配下の変更は、Design 文書のパスと Design 名の置換、および検証コードの固定値の差し替えに限る。配布物へ要件行 ID、docs 配下への参照、開発用の追跡情報を新たに書き込まない。
      (4) 既存の保証を緩めない: 既存要件行の design 対応の保証、ワークフローの HITL 承認点、配布物の境界検査を緩めたり省略したりしない。
      (5) 中間状態の健全性: 改名・移設の単位の PR だけを取り込んだ状態で、改名・移設の対象への参照がすべて更新済みであり、3 検査（TS-008）を終了コード 0 で通過する。
      (6) 既存検出の扱い: 改名・移動によって検査上で新規の本文として扱われる既存の検出事項を、変更前後の検査結果の対照により変更起因のものと区別する。変更起因の検出は修正する。変更起因でない検出は AG-004 と AG-007 の扱い（実行単位では intake inbox への分離。任意登録と sidecar の修復は設計 PR に限る）とし、検査を通過しないものが残る場合は blocked として報告する。
      (7) 自律遂行: 利用者の承認済みの範囲と正規契約から導出できる判断は自律的に確定する。自律的に回復できない事態、重大な矛盾、安全境界の変更に直面したときは停止して報告する。
  - id: AG-009
    content: |
      変更差分: Design 文書 14 件の改名・移動、旧名参照の更新、相対リンク切れの修正、索引と検証コードの同期。5 観点の確認結果と導出したリスクは次のとおり。
      - 依存境界: 変更あり。Design 文書間の相対リンク、インラインコード内のパス、索引、配布物からの参照が改名・移動に依存する。リスク R-01「旧名への参照の更新漏れ」（コードブロック・インラインコード内のパスはリンク検査で検出されない）→ TS-005 のテキスト検索で検出する。
      - client/server 境界: 変更なし。GitHub の Issue・PR 操作は既存の Custom Tool の契約のままで、入出力形式の変更がない。リスクなし。
      - 実行境界: 変更あり。git による改名、および検査の変更ファイル限定実行が改名を追加と削除として扱うこと。リスク R-02「改名した本文の既存検出が新規違反として表面化する」→ TS-009 の前後対照で分離する。リスク R-03「プロジェクト固有設定・配布テンプレートからの参照の見逃し」→ RA-003 の対象に含め TS-005 で検証する。リスク R-06「実装対応の宣言の不整合な二重宣言（inline と sidecar、sidecar 同士）と、実現していない成果物への宣言」→ TS-011 (2) の check と TS-011 (4) の検証で検出する。
      - build/runtime 境界: 変更あり。検証コードが Design のパスを固定値として保持し、索引と配下の Design の配置の整合が検査対象である。リスク R-04「固定値の差し替え漏れによる検証の失敗と索引の不整合」→ TS-006、TS-008 で検証する。
      - 環境伝播境界: 変更あり。ホスト別の投影と自己ホストの同期。リスク R-05「投影と原本の乖離」→ TS-007、TS-010 で検証する。
      構成変更（ビルド構成、検証構成、参照構成）とタスク依存の組合せは本変更に含まれない。
  - id: AG-010
    content: |
      新規に設ける 5 要件行の対応:
      - design: 新規 REQ 文書の冒頭に REQ-116 型の covers 宣言（5 行を一括）を置く。本 REQ は文書体系の構造を正常化する実行義務の REQ であり、後継配置・改名の規則・実行単位の構成の構造判断は REQ の記録と case_open_hints が保持する（REQ-124 と同じ方式）。
      - implementation: 実際に要件を実現する成果物（改名・移動した Design 文書、索引、修正した Design 文書、検証コード）への対応を、case-run・case-close が宣言する。単に変更されたファイルを要件へ自動対応付けしない（REQ-021-015）。宣言方式は、対応先の成果物が既に inline の実装宣言を持つかどうかで使い分ける（AG-013。producer 側文書は inline 宣言、配布物は sidecar という REQ-021-015 の使い分けに従う）。
        (a) 既に inline の ADF-COVERS(implementation) 宣言を持つ開発側の文書（docs 配下の Design 文書）は、その inline 宣言へ要件行を追記する。後継 14 文書はすべてこの形である。後継 14 文書における要件行別の実現根拠は、REQ-127-002（現行の責務名での配置）、REQ-127-003（設計記述の保有）、REQ-127-004（対応宣言の保有）は 14 文書すべてであり、REQ-127-005 は当該文書の Design 名（frontmatter の title と H1）の旧名の解消または本文中の旧ファイル名・旧 Design 名の参照の新名称への置換によって実現する（いずれにも該当しない文書には 005 を付与しない）。
        (b) inline の実装宣言を持たない成果物と配布物（src 配下の成果物を含む）は、sidecar で宣言する。宣言先の sidecar は agentdev-traceability の「対応宣言追加前の component / sidecar 対応一覧の事前確認」と「同一 artifact × role を跨ぐ宣言の集約規則」に従って決める。宣言先の成果物パス × 役割が既に既存 sidecar に存在する場合はその既存 sidecar へ要件行を追加し、存在しない場合に限り REQ 単位の sidecar（traceability 配下に新設する。REQ-124 の corpus 更新の sidecar と同じ形式）で宣言する。
        同一の成果物・役割について、inline と sidecar、または 2 つの sidecar で新たに二重宣言しない。同一の成果物・役割が inline と sidecar の双方で宣言されている場合に限り、宣言の追加は agentdev-traceability の「inline 宣言と sidecar の集合一致の適用前確認」に従う。トレーサビリティ検査エンジンの変更と検査の緩和は行わない。
        追加した実装対応の宣言は、宣言方式への適合と実際の対応（宣言先の成果物がその要件行を実際に実現していること）に基づいて検証する（TS-011 (4)。後継 14 文書への追加分は AG-004 の継承の比較から分離して扱う）。
      - verification: 5 行とも恒続的な検証手段を持たないため、トレーサビリティポリシー（traceability/policy.yaml）の verification の optional へ登録する（REQ-021-029 と同じ区分）。001・002・005 は状態の不変条件、003・004 は改名・移動に伴う保全条件であり、いずれも DEC-080 準拠により checker とテストを新設しない。登録は要件行の作成と同一の Definition 変更として設計 PR に含める。
      登録コメント案（REQ-124 と同じ書式）: 「REQ-127(001〜005): 任意維持 — 恒続的な検証手段の宣言なし（現行 corpus 実測）。DEC-080 準拠により恒久の checker とテストを新設せず、測定は実行単位の受入時と Epic の最終受入で行う一回限りの実行に依存する。資料区分 H: 有限作業・履歴照合の領域で恒続的な検証対象でない」
      既存行の扱い: 改名・移動の対象 14 件が宣言する既存要件行の対応宣言は AG-004 のとおり引き継ぐ。既存行の optional 登録は、変更によって表面化した既存欠落に限って行う。
  - id: AG-011
    content: |
      利用者の事前承認（2026-12-12、要件定義の前提。逐語）: 「RU-0346 の全条件を維持。14件は内容量と読みやすさで親に統合又は現行責務名へ改名、宣言を各移動先に全件継承、スタブなし。リンク切れ0と旧名ファイル0はEpic最終受入のみ。DEC-080、test_strategy、バイト上限・恒久テスト追加なし。reports履歴とaccepted Decision歴史言及は検出・変更から除外。設計・実装・Capture PR統合、履歴と元フォルダーを保護したmain同期、既存欠落に限るoptional登録・sidecar復旧、索引再生成、self-sync適用、範囲外はintake inboxへ分離を承認済み。HITL・配布物ゼロ汚染・既存REQのdesign保証を緩和しない。自律回復不能・重大矛盾・安全境界変更以外は自律遂行。公開リリース禁止。工程ごとの証拠と結果を返す。」
      採用の根拠はこの利用者の明示判断と有効な正規決定（DEC-080、DEC-082 決定5）に限る。承認文言の読み方は CR-007 から CR-010 に記録したとおりである。
  - id: AG-012
    content: |
      要件定義時点で把握している対象外の事項（実行時に intake inbox へ分離する候補）:
      - docs-check による docs/designs 配下の相対リンク検査（REQ-010-073）が未実装であるため、リンク切れの再発を恒久的に検出する仕組みがない。本変更は到達時点の 0 件を確認するに留まる。
      - Design 文書のコードブロック・インラインコード内のパスのうち、旧名を含まないもので実在しないもの。相対リンクの定義外であり、本変更では修正しない。
      - 索引（docs/designs/INDEX.md）の行にも親行の備考欄にもファイル名が挙げられていない既存の Design 文書（要件定義時点で 85 ファイル。INDEX.md 自身を除く 185 ファイルのうち。integrity/rules 22、commands 配下の references 32、integrity/references 11、responsibilities/references 11、workflows 8、foundations/references 1）。本変更は後継の 14 文書の記載のみを確保し、既存の未挙げの文書を解消しない。
      - 実行中に検出した対象外の事項（本文の内容の問題、docs/designs 配下以外のリンク切れ、変更起因でない既存の検出事項）。
  - id: AG-013
    content: |
      利用者の再合意の指示（2026-12-12、Definition 変更の前提。逐語）: 「https://github.com/yogata/agent-dev-flow/issues/4440 再合意済み Definition 変更。case-revise → case-ready → case-run → case-close の正規経路で継続。#4442 停止コメントと未統合PR #4444 を確認し既存作業を保全。2026-12-12 利用者が「推奨に従う」と回答し、案Aで要件本文と検査条件の両方を改定することを明示承認。正規に記録する。REQ-127-004 本文と受入条件、#4440 #4442 #4443 の該当する AG-004/010 RA-002 TS-004/011 等を同期。既存の要件行と役割の宣言は移動先ごとに多重集合の完全一致を維持し、今回の REQ-127 の実装宣言の追記のみを分けて実際の対応に基づき検証。既に実装宣言のある開発側文書は inline に追記し、ないもの・配布物は sidecar、二重宣言しない。検査エンジン変更・緩和禁止。設計変更のPR統合も承認済み。工程引継ぎ時は次の工程と証拠を日本語で返す。 利用者の事前承認を正規に記録して適用する。RU-0346 の全条件を維持。14件は内容量と読みやすさで親に統合又は現行責務名へ改名、宣言を各移動先に全件継承、スタブなし。リンク切れ0と旧名ファイル0はEpic最終受入のみ。DEC-080、test_strategy、バイト上限・恒久テスト追加なし。reports履歴とaccepted Decision歴史言及は検出・変更から除外。設計・実装・Capture PR統合、履歴と元フォルダーを保護したmain同期、既存欠落に限るoptional登録・sidecar復旧、索引再生成、self-sync適用、範囲外はintake inboxへ分離を承認済み。HITL・配布物ゼロ汚染・既存REQのdesign保証を緩和しない。自律回復不能・重大矛盾・安全境界変更以外は自律遂行。公開リリース禁止。工程ごとの証拠と結果を返す。」
      採用の根拠はこの利用者の明示判断に限る。指示文言の読み方は CR-016 と CR-017 に記録したとおりである。再合意は case-run の停止報告（子 Issue #4442 の実行契約に含まれる 3 つの条件が同時に成立しないことの報告と選択肢の提示）への利用者の回答であり、case-revise から case-ready を経て正規経路で反映する。

artifact_actions:
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: REQ-127
    target_area: "## 要件"
    # REQ-127-004 の要件本文と受け入れ条件を改定し、REQ-127-003 の除外項目に対応宣言行への要件行の追加を加える（再合意、CR-016）。要件テーブルのセクション全文を content に保持する（部分差分にしない）。変更のない行は現行の REQ-127.md と同じ本文である。
    source_items: ["AG-003", "AG-004"]
    content: |
      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-127-001 | docs/designs 配下の全 Markdown ファイルについて、コードブロックとインラインコードの外にある相対リンクが、実在するファイルまたはディレクトリへ解決すること。 | 実行時点の docs/designs 配下全件を対象とした相対リンクの実在検査で、解決しないリンクが 0 件であること | TS-001 |
      | REQ-127-002 | docs/designs 配下に、公開コマンドとして廃止した名称（backlog-review、inspect-promote、inspect-skills。内部 lifecycle 段階の名前は含めない）をファイル名に含む Design 文書、および references ディレクトリにスキルの接頭辞（agentdev-）を付けた旧スキル名の Design 文書を置かないこと。 | 旧名で配置されていた Design 文書が実在せず、後継の Design 文書が現行の責務名で実在すること | TS-002 |
      | REQ-127-003 | 旧名の Design 文書が保有していた設計記述は、後継の Design 文書が保有すること。改名・移動に伴って本文を削除・要約・書き換えないこと（ファイル名・Design 名、旧名への参照、リンク先の更新、対応宣言行への要件行の追加を除く）。転送のみを目的とした本文や互換のための空の文書を置かないこと。 | 改名・移動の前後で設計記述の欠落がなく、後継の各文書が実質的な本文を持ち、転送用・空の文書が 0 であること | TS-003 |
      | REQ-127-004 | 改名・移動の対象となった各 Design 文書が宣言する要件行と役割の対応の多重集合は、改名・移動の前後で後継の文書ごとに等しいこと。比較の対象は既存の要件行（本 REQ の要件行以外）とし、本 REQ の要件行については実装対応の宣言に限って後継の文書へ追加すること。既存の要件行について、design 対応および検証対応の欠落を新たに生じさせないこと。 | 既存の要件行について、改名・移動の前後で後継の各文書の対応の多重集合の差分がなく、トレーサビリティ検査の検出結果に変更起因の増分がないこと。後継の文書に追加した本 REQ の要件行の宣言は、すべて実装対応であること | TS-004, TS-011 |
      | REQ-127-005 | 現行の文書、配布物、トレーサビリティ宣言に、廃止したコマンド名・スキル名の Design 文書への参照を残さないこと。監査履歴の Report と承認済み Decision の歴史言及は対象外とすること。 | 廃止名称のファイル名と Design 名を検索語とした検索で、履歴記録領域を除く対象範囲の残存が 0 件であること | TS-005, TS-006 |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: REQ-127
    target_area: "## 適用範囲"
    # 対象外の除外に対応宣言行への要件行の追加を加える（再合意、CR-016）。セクション全文を content に保持する。
    source_items: ["AG-003", "AG-007"]
    content: |
      ## 適用範囲

      - 対象: docs/designs 配下の Design 文書と索引、相対リンクの解決先、廃止名称の Design 文書の後継配置、Design 文書が宣言する要件行と役割の対応、Design 文書への参照を保持する文書・配布物・トレーサビリティ宣言・検証コード。
      - 対象外: docs/designs の本文の書き直し・要約・重複の削除（リンク先の修正、ファイル名と Design 名の置換、frontmatter の title と H1 の更新、対応宣言行への要件行の追加を除く）。配布物の機能変更（Design 文書の配置に伴う参照と検証コードの固定値の同期を除く）。監査履歴の Report と承認済み Decision の歴史言及の書き換え。docs/designs 配下以外の相対リンク。配布プロンプトの行数・バイト数の上限の設定と新規の恒久テストの追加（DEC-080）。公開リリースの作成と公開。

conflict_resolutions:
  - id: CR-001
    conflict: "RU は 14 件の処置を「親 Design への統合」又は「現行責務名へのリネーム」と併記している。親への統合は、単一トピックを references 配下へ分離する現行の構成（REQ-125-011）と衝突し、親 Design の肥大化を招く。"
    resolution: "14 件すべてを改名・移動とし、親への統合は行わない。各文書が独立した設計記述であり、親 Design は配下の references への案内を担えるため。文書モデルの Design は 20 KB を超える大型設計文書を単一トピックの references へ分割する方針であり、旧コマンド名の 2 件を親へ統合すると親が 26 KB から 31 KB になり、この方針と逆行する。利用者承認の選択肢（統合又は改名）の範囲内である。"
  - id: CR-002
    conflict: "旧コマンド名の Design 2 件の行き先が特定できていない（backlog-auto 側へ統合・整理、inspect-docs 側へ統合・整理）。"
    resolution: "現在その工程を担うコマンドの Design 配下の references へ移動し、段階名へ改名する（review-stage、disposition-stage）。工程は backlog-auto・inspect-docs の内部工程であり、独立した command Design として置く現行の配置が現行構成と一致していないため。親への統合は、統合後の親が 20 KB を超える（backlog-auto で約 30.5 KB、inspect-docs で約 26.7 KB）ため、文書モデルの Design の分割方針に照らして取らない。"
  - id: CR-003
    conflict: "references 配下の命名について、12 件だけがスキルの接頭辞（agentdev-）を持ち、残る 67 件は責務名のみである（要件定義時点の実測）。"
    resolution: "多数派の慣行（責務名のみ）に合わせて接頭辞を除く。廃止したコマンド名を含む 1 件は責務名（skill-structure-diagnostics）へ改名する。"
  - id: CR-004
    conflict: "索引・自動生成物・配置の整合を新規の要件行にすると、既存の要件行（REQ-010-011、REQ-010-059、REQ-010-078）と重複する。"
    resolution: "新設せず、Epic の横断の最終受入条件（AG-006）と test strategy に保持する。"
  - id: CR-005
    conflict: "新規 REQ の作成に対し、APPEND または UPDATE 先の既存 REQ があり得るか。"
    resolution: "目的が一致する既存 REQ はない（REQ-010 は docs-check の検査責務、REQ-124 は backlog 一式の corpus 現行化、REQ-126 は .agentdev の正規構成を所有）。新規 REQ の CREATE とする。"
  - id: CR-006
    conflict: "Decision の新設要否。"
    resolution: "新設しない。数値上限と恒久テストを設けない方針は DEC-080 が、参照整合を同一変更で完結させる方針は DEC-082 決定5 が既に所有する。本件で新たな恒常原則はない。"
  - id: CR-007
    conflict: "利用者承認文言「DEC-080、test_strategy、バイト上限・恒久テスト追加なし」は、区切りが曖昧で、test_strategy を追加しない意味にも読める。"
    resolution: "「DEC-080 準拠」「test_strategy を定義する」「バイト上限と恒久テストは追加しない」と読む。RU の対象外に上限の REQ 化と恒久テスト追加の禁止が明記されており、test_strategy は req-define の必須出力であるため。"
  - id: CR-008
    conflict: "「設計・実装・Capture PR統合」の Capture PR は、成果物種別として定義されていない。"
    resolution: "各実行単位の PR の中で、Design 文書の変更・実装・Capture を分割しない意味と読む。設計 PR（要件行の作成とポリシー登録）は Case 単位で 1 本とし、実装の PR とは分ける（lifecycle の既存の契約）。"
  - id: CR-009
    conflict: "「履歴と元フォルダーを保護した main 同期」の「元フォルダー」は、正規文書に定義がない。"
    resolution: "git による改名・移動で履歴の追跡を保ち、履歴の書き換えとソース領域の破壊的操作を行わないことと読む。main との同期は lifecycle の既存の worktree 手順（origin/main 起点）による。"
  - id: CR-010
    conflict: "「既存欠落に限る optional 登録・sidecar 復旧」と、新規 5 行の verification 任意登録の関係。"
    resolution: "既存要件行の既存欠落は任意登録と sidecar の修復に限って処置する。新規 5 行は恒続的な検証手段を持たないため verification の optional に登録する。本変更が新たに生む欠落は宣言の継承で解消し、optional 化しない（REQ-021-031）。"
  - id: CR-011
    conflict: "RU のタイトルと依存関係にある「Phase 5a」「Phase 5b」は、セッション内の通称であり、正規の工程名ではない。"
    resolution: "要件行には番号を書かない。RU の範囲を「構造正常化」として要件化し、本文のスリム化（後続の作業）は対象外とする。"
  - id: CR-012
    conflict: "相対リンク切れの恒久検査（REQ-010-073）は未実装であり、本変更でも恒久の検査器を新設しないと、再発を検出できない。"
    resolution: "利用者承認と DEC-080 に従い恒久の検査器とテストは新設せず、一回限りの検査（TS-001）で到達を確認する。REQ-010-073 の実装状況は intake inbox への分離候補とする（AG-012）。"
  - id: CR-013
    conflict: "実行単位 2 つの間には依存（リンク修復は改名・移設後のパスを前提とする）があり、横断条件を各子 Issue の完了条件にすると循環や重複検証が生じる。"
    resolution: "改名・移設と参照の同期（OU-001）を先に、相対リンク修復（OU-002）を後に置く依存関係を持つ Epic とする。横断条件の確認は Epic の最終受入に限る（利用者承認の「Epic最終受入のみ」）。各実行単位は AG-006 の対応に従い、自身の対象範囲について該当する検証（改名・移設の単位は TS-002 から TS-006 等、リンク修復の単位は TS-001 等）を実施する。"
  - id: CR-014
    conflict: "PR の構成（単位ごとの 1 本か、Epic 全体で 1 本か）と、旧コマンド Design 2 件の処置（移動か統合か）は、アーキテクチャ助言で利用者確認事項に挙げられた。"
    resolution: "いずれも利用者の事前承認（「統合又は現行責務名へ改名」「設計・実装・Capture PR統合」）と lifecycle の契約（実行単位ごとの PR、設計 PR の分離）から導出できるため、新たな利用者判断は不要とする。要件doc の提示時に周知事項として示す。"
  - id: CR-015
    conflict: "文書モデルの Design の段階移送方針は Design の移送を段階的かつ個別に行い、一括移送を禁止し、移送単位で参照先を更新するとしており、本案の 14 件を 1 本の PR で改名・移設する方針と一見衝突する。"
    resolution: "同方針は既存の直下 Design の 6 ドメインディレクトリへの移送（Domain の体系化）を対象とする。引用先の REQ-001-005 と REQ-001-006 は現行では案内文書と索引文書の規定であり、移送とは無関係である。本件は commands と skills の層の内側での改名・移設であり、3 層構造を変えない。移送単位で参照を更新する趣旨は、14 件とその参照元を 1 つの単位として同じ PR で更新することで満たす。"
  - id: CR-016
    conflict: "AG-010 と TS-011 (3) は新規 REQ の要件行の実装対応を sidecar で宣言することを求めるが、REQ-127-003 と REQ-127-004 を実際に実現する後継 14 文書はすべて inline の ADF-COVERS(implementation) 宣言を持つ。agentdev-traceability の check は、同一の成果物・役割を sidecar と inline が宣言する場合に要件行 ID の集合の完全一致のみを合格とするため、sidecar への追加は検出される。inline 宣言へ行を追加すると、AG-004（宣言を内容を変えずに移す）と TS-004 (1)（宣言の多重集合の差分 0）に反する。sidecar の宣言先を REQ 単位の新設 1 本に固定すると、既存 sidecar が implementation で宣言済みの成果物で sidecar 同士の同じ検出が生じる。"
    resolution: "宣言方式を、対応先の成果物が既に inline の実装宣言を持つかどうかで使い分ける方式（AG-013。producer 側文書は inline 宣言、配布物は sidecar という REQ-021-015 の使い分けに従う）へ改める。inline の実装宣言を持つ開発側文書は inline 宣言へ要件行を追記し、それ以外の成果物と配布物は sidecar で宣言する（宣言先の sidecar は agentdev-traceability の事前確認と集約規則に従う）。トレーサビリティ検査エンジンの変更と検査の緩和は行わない。継承の比較（AG-004、RA-002、TS-004 (1)）は既存の要件行（REQ-127 の要件行以外）に限定して移動先ごとに行い、REQ-127 の要件行の実装対応の宣言の追記だけを比較から分離して、宣言方式への適合と実際の対応に基づいて検証する（TS-011 (4)）。REQ-127-004 の要件本文と受け入れ条件を同じ内容に改定し、REQ-127-003 の除外項目と適用範囲の対象外に対応宣言行への要件行の追加を加える。利用者の再合意（2026-12-12、AG-013）による。"
  - id: CR-017
    conflict: "再合意を case-revise へ入力するための req-define のドラフトが存在しない（Case 確立後の再合意であり、要件ドラフトと RU-0346 は case-ready で削除済み）。"
    resolution: "元ドラフト（commit 48e55f36e）を基底とし、再合意分（AG-003、AG-004、AG-006、AG-007、AG-009、AG-010、AG-013、RA-002、RA-006、TS-003、TS-004、TS-011、TS-012、ACT-REQ-002、ACT-REQ-003、operation_units、case_open_hints、CR-016）を反映した改訂ドラフトを同じパスへ保存し、保存時永続化する。RU-0346 の全条件は維持し、実行単位、依存関係、Wave 構成、その他の合意済み事項と検証項目は変更しない。"

# operation_units は実行単位（子 Issue）の区分である。両方の実行単位の REQ 操作（update、対象 REQ）は同じ 1 つの定義保存操作であり、REQ-127 の Definition 更新（ACT-REQ-002、ACT-REQ-003）は Case で 1 回だけ行う。
operation_units:
  - ou_id: OU-001
    source_ru: RU-0346
    target_req: "REQ-127"
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: epic
  - ou_id: OU-002
    source_ru: RU-0346
    target_req: "REQ-127"
    operation: update
    scale: large
    depends_on: [OU-001]
    recommended_order: 2
    issue_policy: epic
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-002
    verification: |
      docs/designs 配下の Markdown 全ファイルを読み、AG-002 の判定の規則に従い相対リンクの実在を検査する。検査にはリポジトリの外に置いた一時スクリプトを使い、リポジトリへ検査スクリプトを追加しない。変更前（基準点）と変更後の両方で実行し、ファイル数、リンク数、解決しない件数とその内訳を記録する。リンク修復の単位と Epic の最終受入で実施する。
    pass_criteria: |
      変更後の解決しないリンクが 0 件であること。較正は、変更前の解決しない件数（要件定義時点の実測は 52 件）と RA-004 の領域別の内訳で行う。リンクの総数は抽出規則の細部で前後するため較正に使わない。内訳が一致しない場合は検査の規則（AG-002）の解釈を確認する。較正のために実在しないリンクを検査から除外しない。基準点の前進による差は内訳を記録すること。
    on_failure: |
      fix-and-reverify。検出したリンクを AG-002 の修正の方針で修正し、再検査する。修正に本文の意味の変更を要するものは修正せず、blocked として報告する。
  - id: TS-002
    target_item: AG-003
    verification: |
      RA-001 の対応表の旧パス 14 件について不在を、新パス 14 件について実在を、ファイルの存在確認で確かめる。併せて docs/designs 配下の references ディレクトリにあるファイル名のうち agentdev- で始まるものと、docs/designs/commands 直下の backlog-review と inspect-promote を列挙する。
    pass_criteria: |
      旧パスの実在が 0 件、新パスの実在が 14 件、references 配下の agentdev- 接頭辞のファイルが 0 件、列挙結果が 0 件であること。
    on_failure: |
      fix-and-reverify。改名・移動の漏れや誤った配置を修正し、再検証する。
  - id: TS-003
    target_item: AG-003
    verification: |
      改名・移動の前後で各ファイルを比較する。
      ADF-COVERS 宣言行への REQ-127 の要件行の追記（AG-010）は TS-011 (4) の検証対象であり、本 TS の各比較から除く。
      (1) 履歴: 変更前との差分の名前状況（git diff --name-status -M）と追跡ログ（git log --follow --name-status）で、後継ファイルが改名として検出されることを確認する。
      (2) 規模: 後継ファイルの行数が、改名・移動前の行数（RA-001 に記載）から 10% 以上減っていないことを確認する。
      (3) 構造: H1 を除く見出し（## と ###）の集合が改名・移動の前後で一致することを確認する。
      (4) 名称: H1 と frontmatter の title が、改名・移動前の書式で旧名を新しい語幹へ置き換えたものと一致し、旧名を含まないことを確認する。
      (5) 移動した 2 件の相対リンクをファイル単位で実在検査し、移動前に解決していたリンクが移動後も解決することを確認する。
    pass_criteria: |
      (1) 14 件すべてが改名として検出されること。(2) 減少率が 10% 未満であること。(3) 見出しの集合が一致すること。(4) H1 と title が新しい Design 名であり、旧名を含まないこと。(5) 階層の変更に起因する解決しないリンクが 0 件であること。
    on_failure: |
      fix-and-reverify。差分が生じた箇所を改名・移動前の本文へ戻し、再検証する。
  - id: TS-004
    target_item: AG-004
    verification: |
      (1) 宣言集合の一致: 変更前（基準点）の旧 14 文書と変更後の後継 14 文書について、リポジトリ外の一時スクリプトで agentdev-traceability と同じ宣言解析規則に従い ADF-COVERS 宣言を解析し、（要件行 ID、役割）の組の多重度を集計して突合する。突合は旧文書とその移動先の 1 対 1（移動先ごと）で行い、14 文書分の合計を併記する。比較の対象は既存の要件行（REQ-127 の要件行以外）の宣言とする（REQ-127 の要件行の実装対応の宣言は TS-011 (4) で検証する）。
      (2) トレーサビリティ検査の対照: agentdev-traceability の check を変更前後で実行し、検出結果を比較する。比較の対象は既存要件行の検出とする。新規 REQ の要件行の検出は比較の対象外とし、件数の増減の理由（新規行、任意登録）を記録する。
    pass_criteria: |
      (1) 移動先ごとの組の多重度の差分が 0 件であること（要件定義時点の実測: design が 4 文書・要件行 ID 14 件、verification が 3 文書・要件行 ID 5 件、implementation が 14 文書）。(2) 既存要件行について、変更前にない検出が 0 件であること。
    on_failure: |
      fix-and-reverify。漏れた宣言を後継文書へ追加し、再検査する。
  - id: TS-005
    target_item: AG-005
    verification: |
      RA-001 の対応表の旧ファイル名を検索語として、次の領域を全文検索する。検索語は次の 2 群である。(a) 旧スキル名の語幹 12 語（agentdev- で始まる旧ファイル名から拡張子を除いたもの。拡張子と引用符の有無を問わず一致させる）。(b) 旧コマンド名の Design を指す形（backlog-review.md、inspect-promote.md、backlog-review Design、inspect-promote Design、backlog-review command Design、inspect-promote command Design）。工程名としての言及（backlog-review 工程、backlog-review workflow、処分工程（inspect-promote）など (b) に挙げない形）と、完了報告のテンプレートのディレクトリ名（templates/backlog-review、templates/inspect-promote）は Design 文書への参照ではないため検索語に含めない。検索領域は、docs 配下（docs/reports と docs/decisions を除く）、src 配下、traceability 配下、.agentdev/extensions 配下、scripts 配下とする。コードブロックとインラインコードを含む全文を対象とし、検出件数とファイルを記録する。
      網羅範囲と修正対象の一致: 検索範囲が修正対象の全体であり、修正対象を検索から除外しない。履歴領域（docs/reports、docs/decisions）と一時的な作業状態（.agentdev/backlog、.agentdev/drafts）は検出・変更の対象外とする。要件定義時点の一致ファイルの一覧は RA-003 に記載する。
    pass_criteria: |
      対象領域の検出が 0 件であること。要件定義時点の実測は、対象領域で 50 ファイル（docs/designs 39、src 11。src は 16 行）であり、履歴領域で 14 ファイル（docs/reports 13、docs/decisions 1）である。
    on_failure: |
      fix-and-reverify。検出箇所を新しいファイル名・Design 名へ置換し、再検索する。
  - id: TS-006
    target_item: AG-005
    verification: |
      (1) docs/designs/INDEX.md について、各行のリンク先の実在を確認する。旧ファイル名を含む行が 0 件、後継の 14 文書がすべて新しいファイル名で記載されていること（独立行または親行の備考欄）を確認する。索引に挙げる範囲は後継の 14 文書に限る。後継以外の既存の Design 文書で索引に挙げられていないものは本変更の対象外であり（AG-012）、修正しない。
      (2) 自動生成の索引 block の鮮度検査（check_autogen_freshness.ts）を実行する。
    pass_criteria: |
      (1) 旧名の行が 0 件、後継の 14 文書の記載があること、リンク切れが 0 件であること。(2) 鮮度検査の終了コードが 0 であること。
    on_failure: |
      fix-and-reverify。索引の行と備考欄を後継 14 文書の記載について修正し、自動生成の索引を再生成して、再検証する。
  - id: TS-007
    target_item: AG-006
    verification: |
      リポジトリルートで `pwsh ./scripts/self-sync.ps1 -Mode check` を実行する。Epic の最終受入で実施する。
    pass_criteria: |
      「No divergence detected」の出力と終了コード 0 が得られること。
    on_failure: |
      fix-and-reverify。self-sync の適用（-Mode apply）で投影を同期し、再検査する。
  - id: TS-008
    target_item: AG-006
    verification: |
      scripts/git-hooks/pre-push が呼び出す 3 検査と同じコマンドをリポジトリルートで実行する。
      (1) bun run .opencode/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts --root <repo root>
      (2) bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <repo root>
      (3) env -u GIT_DIR -u GIT_WORK_TREE -u GIT_INDEX_FILE -u GIT_QUARANTINE_PATH -u GIT_OBJECT_DIRECTORY -u GIT_ALTERNATE_OBJECT_DIRECTORIES -u GIT_PREFIX bun test ./src/common/skills/repo-agentdev-integrity/scripts/
      各実行単位の PR 作成前と Epic の最終受入で実行し、標準出力・標準エラー・終了コードを、git 管理対象外の .agentdev/integrity/reports/ 配下へ保存する。未追跡のファイルを作業ツリーに残さない（全量整合性検査は git 管理対象外の未追跡ファイルを検出する）。
    pass_criteria: |
      3 検査すべての終了コードが 0 であること。(3) は Design のパスを固定値として持つテスト（traceability_workflow.test.ts を含む）がすべて合格すること。
    on_failure: |
      fix-and-reverify。変更起因の検出を修正し、再実行する。変更起因でない既存検出は AG-008 (6) の扱いとする。
  - id: TS-009
    target_item: AG-008
    verification: |
      (1) 履歴の保護: 改名・移動がコミット履歴上で改名として追跡できることを TS-003 (1) で確認する。実行単位の PR が origin/main の履歴を書き換えていないことを確認する。
      (2) 検査の対照: 全量整合性検査（TS-008 の (2)）を改名・移設の前後で実行し、検出結果を比較して変更起因の検出を特定する。
      (3) 中間状態: 改名・移設の単位の PR だけを取り込んだ状態で、その単位の完了条件（TS-002 から TS-006）と 3 検査（TS-008）を満たすことを確認する。
      (4) 参照の隙間: .agentdev/extensions 配下と配布テンプレート（src/common/commands/agentdev/templates 配下）に旧名への参照が 0 件であることを TS-005 で確認する。
    pass_criteria: |
      (1) 改名が追跡可能で、履歴の書き換えがないこと。(2) 変更起因の検出の残存が 0 件であること。(3) 改名・移設のみの状態で TS-002 から TS-006 と 3 検査に合格すること。(4) 旧名への参照が 0 件であること。
    on_failure: |
      fix-and-reverify。変更起因の検出と参照の更新漏れを修正し、再検証する。履歴の書き換えを行った場合は変更をやり直す。
  - id: TS-010
    target_item: AG-008
    verification: |
      (1) src 配下の差分を一覧（git diff --stat）と差分本文で確認し、変更箇所が Design 文書のパスと Design 名の置換、および検証コードの固定値の差し替えのみであることを確認する。
      (2) 配布物への混入を全量整合性検査（TS-008 の (2)）で確認する。
    pass_criteria: |
      (1) 機能変更の差分がなく、置換・差し替え以外の差分が 0 行であること。(2) 配布物ゼロ汚染の検出が 0 件であること。
    on_failure: |
      fix-and-reverify。範囲を超える変更を戻し、再検証する。
  - id: TS-011
    target_item: AG-010
    verification: |
      (1) traceability/policy.yaml の verification の optional に新規 5 行の登録があることを確認する。
      (2) agentdev-traceability の check を実行し、ポリシーの不正と新規行の design 対応欠落を確認する。各実行単位についてはその単位が完了する要件行を --req で指定して実行し（行は1つずつ列挙する）、Epic の最終受入では 5 行すべてを指定して実行する。検出結果の計上は agentdev-traceability の 3 段判定（--req 限定実行時）に従い、対象要件行に帰属する検出を合否判定に使う。加えて、reqId を持たない検出（sidecar の参照先不在、形式不備、ポリシー不正、不整合な重複宣言〔duplicate-inconsistencies〕など）、および reqId が対象要件行集合に含まれない検出（unknown-req-refs 等）のうち、その単位が作成・変更した成果物・sidecar または新規登録に関するものは対象帰属として不合格とする。
      (3) 各実行単位の case-close の受理で、その実行単位が完了する要件行（改名・移設と参照の同期の単位は 002 から 005、リンク修復の単位は 001）の実装対応が、AG-010 の宣言方式（inline 宣言への追記、または sidecar での宣言）で宣言されていることを確認する。sidecar で宣言する分については、その宣言が AG-010 (b) の規則どおりの sidecar（既存 sidecar への追加統合分または REQ 単位の sidecar）に実在すること、同一の成果物・役割が 2 つの sidecar で宣言されていないことを確認する。5 行すべての宣言が揃っていることは Epic の最終受入で確認する。
      (4) 追加した宣言の検証: その単位で REQ-127 の要件行について追加した宣言（inline 宣言への追記分と sidecar への宣言分の両方）を全件列挙し、(a) すべてが実装対応であること（design・verification の役割で追加した宣言が 0 件であること）、(b) 各宣言が AG-010 の宣言方式に従っていること、(c) 宣言先の各成果物がその要件行を実際に実現していること（差分と要件行の対応）を確認する。単に変更されたファイルであることを理由にした宣言がないことを確認する。Epic の最終受入では 2 単位の全件について確認する。
    pass_criteria: |
      (1) 5 行の登録があること。(2) 対象要件行についてポリシーの不正と design 対応欠落が 0 件であり、かつ当該単位の作成・変更成果物や sidecar に関する reqId なしの検出および対象要件行集合外の検出（unknown-req-refs 等）が 0 件であること（対象外既出がない場合は終了コードが 0 であること。終了コードが非 0 の場合は、すべての検出が 3 段判定の対象外既出であることを記録で示し、実行エラーや検査不能でないこと）。単位の完了時点で、その単位が完了する要件行の実装対応の欠落が 0 件であること。Epic の最終受入では 5 行すべてについて実装対応と検証対応の欠落が 0 件であること。(3) 各実行単位について、その単位が完了する要件行の実装対応の宣言があること。Epic の最終受入では新規 5 行すべての宣言があること。(4) その単位で追加した宣言のうち、実装対応でないものが 0 件であり、宣言方式に従わないものと、その要件行を実際には実現していない成果物への宣言が 0 件であること。Epic の最終受入では 2 単位の全件について同じ条件を満たすこと。
    on_failure: |
      fix-and-reverify。登録と実装対応の宣言（inline または sidecar）を補い、再検査する。(4) で不備があった場合は、宣言を宣言方式に沿って移すか撤去して、再検査する。
  - id: TS-012
    target_item: AG-007
    verification: |
      (1) 変更の差分に docs/reports 配下と docs/decisions 配下が含まれないことを git diff --stat で確認する。
      (2) リンク修復と旧名参照の更新をしたファイルについて、リンク先と旧名の部分を除いた本文が変更前と一致することを確認する（差分がリンク・参照の更新だけで説明できること。docs/designs/INDEX.md における移動した 2 件分の独立行の削除と親行の備考欄への併記〔AG-005〕、検証コードの固定値の差し替え〔RA-003〕、ならびに ADF-COVERS 宣言行への REQ-127 の要件行の追記〔AG-010〕は参照の更新に含める。14 件自身の改名・移動に伴う確認は TS-003 が担う）。
      (3) 実行中に検出した対象外の事項が intake inbox へ分離記録されていること、または検出なしと記録されていることを確認する。
    pass_criteria: |
      (1) 該当パスの変更が 0 件であること。(2) リンク・参照の更新（上記に含める変更を含む）で説明できない差分が 0 行であること。(3) 分離の記録または検出なしの記録があること。
    on_failure: |
      fix-and-reverify。対象外への変更は戻して再検証する。対象外の事項そのものの解消は record-in-findings とし、intake inbox へ分離する。

realization_actions:
  - id: RA-001
    concern: "廃止名称 Design 文書 14 件の改名・移動"
    responsibility: "docs/designs の Design 文書の配置と命名。配置基準と命名規則は文書種別責務の Design（docs/designs/responsibilities/document-type-responsibilities.md）と文書モデルの Design が所有する。"
    ownership_hints:
      - "docs/designs/commands/backlog-review.md → docs/designs/commands/backlog-auto/references/review-stage.md（244 行。移動。references ディレクトリは新設）"
      - "docs/designs/commands/inspect-promote.md → docs/designs/commands/inspect-docs/references/disposition-stage.md（199 行。移動）"
      - "docs/designs/commands/case-run/references/agentdev-case-run-execution-adapter.md → 同ディレクトリの case-run-execution-adapter.md（166 行）"
      - "docs/designs/commands/case-run/references/agentdev-workflow-orchestration.md → 同ディレクトリの workflow-orchestration.md（70 行）"
      - "docs/designs/commands/inspect-docs/references/agentdev-doc-diagnostics.md → 同ディレクトリの doc-diagnostics.md（165 行）"
      - "docs/designs/commands/inspect-docs/references/agentdev-inspect-skills.md → 同ディレクトリの skill-structure-diagnostics.md（68 行）"
      - "docs/designs/commands/inspect-docs/references/agentdev-req-structure-diagnostics.md → 同ディレクトリの req-structure-diagnostics.md（68 行）"
      - "docs/designs/commands/intake-promote/references/agentdev-intake-pipeline.md → 同ディレクトリの intake-pipeline.md（149 行）"
      - "docs/designs/commands/learning-promote/references/agentdev-learning-capture.md → 同ディレクトリの learning-capture.md（106 行）"
      - "docs/designs/commands/learning-promote/references/agentdev-learning-pipeline.md → 同ディレクトリの learning-pipeline.md（146 行）"
      - "docs/designs/commands/req-define/references/agentdev-req-analysis.md → 同ディレクトリの req-analysis.md（191 行）"
      - "docs/designs/skills/agentdev-issue-management/references/agentdev-issue-tracking.md → 同ディレクトリの issue-tracking.md（56 行）"
      - "docs/designs/skills/agentdev-workflow-backlog-auto/references/agentdev-backlog-integration.md → 同ディレクトリの backlog-integration.md（120 行）"
      - "docs/designs/skills/agentdev-workflow-lifecycle/references/agentdev-workflow-routing.md → 同ディレクトリの workflow-routing.md（66 行）"
      - "新しい Design 名（frontmatter の title と H1）: 現在の書式で旧名を新しい語幹へ置き換える。12 件は語幹に Design を付けた名前（例: `intake-pipeline` Design）。移動した 2 件は review-stage Design と disposition-stage Design。"
      - "行数は要件定義時点（2026-12-12）の実測で、末尾の空行を除いた数である。14 件の frontmatter は title、status、created、updated の 4 項目で、id は持たない。"
    intent: "ファイル名から廃止した名称を除き、現行の責務名で参照できるようにする。内容は保持し、親への統合はしない。移動には git mv を使い、改名として履歴が追跡できるようにする。"
    verification_refs: ["TS-002", "TS-003"]
    source_items: ["AG-003"]
  - id: RA-002
    concern: "対応宣言の継承"
    responsibility: "Design 文書が保持する ADF-COVERS 宣言と、トレーサビリティの対応関係。契約は agentdev-traceability と agentdev-design-file-manager が所有する。"
    ownership_hints:
      - "改名・移動の対象 14 件の ADF-COVERS 宣言（design 4 文書、verification 3 文書、implementation 14 文書）。REQ-127 の要件行については、後継 14 文書がすべて inline の実装宣言を持つため、inline 宣言へ追記する。"
      - "traceability 配下の sidecar（旧パスの宣言は要件定義時点でなし）"
    intent: "宣言行は内容を変えずに後継ファイルへ移す。変更によって既存要件行の対応が失われないようにする。継承の確認は旧文書とその移動先の 1 対 1 ごとに、既存の要件行（REQ-127 の要件行以外）について（要件行 ID、役割）の組の多重集合が移動先ごとに一致することで行う。REQ-127 の要件行の実装対応の宣言の追記は AG-010 の宣言方式に従い、継承の比較から分離して実際の対応に基づき検証する。"
    verification_refs: ["TS-004", "TS-011"]
    source_items: ["AG-004"]
  - id: RA-003
    concern: "旧名を指す参照の更新"
    responsibility: "Design 文書への参照を保持する各領域の所有責務（docs、src 配下の配布物とローカル実装、索引）。"
    ownership_hints:
      - "検索語と検索領域は TS-005 に定義"
      - "docs/designs/INDEX.md の更新箇所（要件定義時点）: command Design 一覧の req-define、case-run、intake-promote、learning-promote、backlog-review、inspect-docs、inspect-promote の行、skill Design 一覧の agentdev-workflow-lifecycle、agentdev-issue-management、agentdev-workflow-backlog-auto の行"
      - "docs/designs/INDEX.md の記載方式: 移動した 2 件の独立行を削除し、親行（backlog-auto、inspect-docs）の備考欄へ併記する"
      - "検証コードの固定値: src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_workflow.test.ts の Design のパスを列挙する 2 つの配列（backlog-review.md と agentdev-doc-diagnostics.md を指す要素）。順序と件数を変えずに新しいパスへ差し替える"
      - "要件定義時点の一致ファイル（履歴領域を除く 50 ファイル）:"
      - "src: src/common/tools/agentdev-gh/README.md、src/common/tools/agentdev-gh/local/case-schema/case-file.md、src/common/tools/agentdev-gh/local/case-schema/rules/ の status.yaml、labels.yaml、headings.yaml、frontmatter.yaml"
      - "src: src/common/skills/agentdev-workflow-intake-promote/SKILL.md、src/common/skills/agentdev-workflow-intake-promote/references/intake-promotion.md、src/common/skills/agentdev-workflow-intake-promote/references/intake-extraction.md、src/common/skills/agentdev-issue-management/references/call-form-and-search-discipline.md、src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_workflow.test.ts"
      - "docs/designs/commands: req-define.md、req-define/references/current-behavior-details.md、intake-promote.md、inspect-docs.md、learning-promote.md、case-open/references/definition-package.md、case-run/references/adversarial-review-insertion.md、case-run/references/execution-contract-consumption.md、inspect-docs/references/perspective-registry.md、および対象 14 件のうち commands 配下の 11 件"
      - "docs/designs/skills: agentdev-workflow-lifecycle.md、agentdev-workflow-backlog-auto.md、agentdev-req-file-manager.md、agentdev-issue-management.md、agentdev-design-file-manager.md、agentdev-authoring.md、および対象 14 件のうち skills 配下の 3 件"
      - "docs/designs/workflows: standard-lifecycle.md、issue-title-policy.md、issue-lifecycle-records.md、collaboration-loop.md"
      - "docs/designs のその他: INDEX.md、foundations/system.md、local/local-case-file.md、integrity/docs-spec-rebuild-integrity.md、responsibilities/custom-tool-contracts.md、responsibilities/artifact-responsibilities.md"
    intent: "旧名への参照を新しいファイル名・Design 名へ置き換え、索引と検証コードを同じ変更で合わせる。コードブロック・インラインコード内のパスも対象とする。配布物の本文はパスと Design 名の置換に限り、機能を変えない。"
    verification_refs: ["TS-005", "TS-006", "TS-010"]
    source_items: ["AG-005", "AG-008"]
  - id: RA-004
    concern: "相対リンク切れの修復"
    responsibility: "docs/designs 配下の Design 文書の相互参照。"
    ownership_hints:
      - "要件定義時点の解決しないリンク 52 件（27 ファイル）の内訳: integrity/references 12、commands/req-define 9、commands/case-run 8、commands/case-auto 6、responsibilities/references 4、workflows/references 3、commands/case-open 2、commands 直下 2、foundations 2、commands/inspect-docs 1、commands/intake-promote 1、foundations/references 1、responsibilities 1"
      - "件数の多いファイル: commands/case-run/references の traceability-usage.md と commands/req-define/references の artifact-actions.md（各 6 件）、integrity/references の execution-profiles.md（5 件）、commands/case-auto/references の stage-session-handoff.md と integrity/references の docs-check-scope.md（各 3 件）"
      - "引退した Design を指すリンク（例: inspect-skills.md）は現行の相当先へ付け替えるか、リンクを外して説明だけを残す"
    intent: "参照先を実在する現在の所有先へ解決させる。本文の意味は変えない。"
    verification_refs: ["TS-001", "TS-012"]
    source_items: ["AG-002"]
  - id: RA-005
    concern: "索引と自動生成物の再生成"
    responsibility: "docs の索引（docs/designs/INDEX.md は手動管理）と自動生成の索引 block。整合性の検査責務は REQ-010 が所有する。"
    ownership_hints:
      - "docs/designs/INDEX.md（手動更新）"
      - "自動生成の索引 block（check_autogen_freshness.ts と generate_indexes.ts）"
    intent: "索引が実ファイルの配置と一致し、鮮度検査を通過するようにする。"
    verification_refs: ["TS-006", "TS-008"]
    source_items: ["AG-005"]
  - id: RA-006
    concern: "トレーサビリティの整合"
    responsibility: "トレーサビリティポリシーと対応宣言。契約は agentdev-traceability が、工程ゲートは REQ-021 が所有する。"
    ownership_hints:
      - "traceability/policy.yaml の verification の optional（新規 5 行の登録。設計 PR に含める）"
      - "REQ-127 文書の冒頭の covers 宣言（既存。変更なし）"
      - "traceability 配下の sidecar（実装対応のうち sidecar で宣言する分。inline の実装宣言を持たない成果物と配布物を対象。case-run・case-close が宣言。宣言先は agentdev-traceability の事前確認と集約規則に従い、既存 sidecar への追加統合または REQ 単位の sidecar〔traceability/req-127-docs-designs-structure-normalization.yaml。形式は traceability/req-124-corpus-renewal.yaml と同じ〕とする。実行単位ごとに別の sidecar を作らず、各実行単位が自分の完了する要件行を宣言する）"
    intent: "新規行の design 対応を設計 PR の時点で成立させ、検証対応は任意登録で扱う。実装対応は実際に要件を実現する成果物へ、AG-010 の宣言方式（既存の inline 実装宣言の有無による inline と sidecar の使い分け）で宣言する。"
    verification_refs: ["TS-004", "TS-011"]
    source_items: ["AG-004", "AG-010"]
  - id: RA-007
    concern: "実行上の保護（単位ごとの PR、履歴、検査の対照、投影の同期）"
    responsibility: "変更の実行手順。worktree と main 同期は agentdev-git-worktree と各 lifecycle 工程が、配布物の境界検査は pre-push が、投影の同期は scripts/self-sync.ps1 が所有する。"
    ownership_hints:
      - "改名・移設と対象 14 件への参照の更新は 1 本の PR で完結させる"
      - "全量整合性検査は改名・移設の前後で実行して検出結果を対照する"
      - "Epic の最終受入で scripts/self-sync.ps1 の check を実行し、差分があれば apply で同期する"
    intent: "改名による履歴の追跡を保ち、変更起因の検出と既存の検出を区別し、中間状態でも検査を通過させる。"
    verification_refs: ["TS-007", "TS-008", "TS-009"]
    source_items: ["AG-006", "AG-008"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0346
    source_item: "RU-0346 目的"
    disposition: covered
    reason_code: adopted
    reason: |-
      目的（相対リンク切れと旧名 Design 文書の解消による docs/designs の正常化）を AG-001 と新規 REQ の目的に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 目的"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0346
    source_item: "RU-0346 背景・問題 1（相対リンク切れ 52 件）"
    disposition: covered
    reason_code: adopted
    reason: |-
      件数を要件定義時点の実測で再確認し（186 ファイル、解決しない相対リンク 52 件）、AG-001 の実測値と TS-001 の較正値として採用した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 背景・問題"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0346
    source_item: "RU-0346 背景・問題 2（旧名設計ファイル 14 件の残存）"
    disposition: covered
    reason_code: adopted
    reason: |-
      14 件の実在を確認し、AG-003 と RA-001 の対応表に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 背景・問題"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0346
    source_item: "RU-0346 対象 1（相対リンク切れの完全修復）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-002 と REQ の要件行（相対リンクの解決）に反映した。判定の規則と修正の方針を AG-002 に明記した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "### 1. docs/designs/ 全域の相対リンク切れ 52 件の完全修復"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0346
    source_item: "RU-0346 対象 2（旧名設計ファイル 14 件の統合・リネーム整理）"
    disposition: partially_covered
    reason_code: partial_adoption
    reason: |-
      14 件すべてを改名・移動する方を採用した。親 Design への統合は行わない（CR-001、CR-002）。旧名参照の解消は AG-005 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "### 2. 旧名設計ファイル 14 件の統合・リネーム整理"
      checked_at_commit: null
    related_removed_items: ["RU-0346 対象 2 のうち親 Design への統合"]
  - id: RD-006
    source_ru: RU-0346
    source_item: "RU-0346 対象 3（ADF-COVERS 宣言の継承）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-004 と REQ の要件行（対応の集合の一致）に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "### 3. ADF-COVERS・traceability/・索引・参照の同期"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0346
    source_item: "RU-0346 対象 3（INDEX・traceability・相互参照の同期）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-005 と RA-003、RA-005 に反映した。整合の不変条件は既存の要件行が所有するため、新規の要件行にはしない（CR-004）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "### 3. ADF-COVERS・traceability/・索引・参照の同期"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0346
    source_item: "RU-0346 対象外 1（本文リライト・スリム化）"
    disposition: covered
    reason_code: adopted_as_out_of_scope
    reason: |-
      対象外として AG-007 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0346
    source_item: "RU-0346 対象外 2（src 配下の機能変更）"
    disposition: covered
    reason_code: adopted_as_out_of_scope
    reason: |-
      対象外として AG-007 に反映し、参照と検証コードの同期に限る条件を AG-008 (3) に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0346
    source_item: "RU-0346 対象外 3（reports と accepted Decision の歴史言及）"
    disposition: covered
    reason_code: adopted_as_out_of_scope
    reason: |-
      対象外として AG-007 に反映し、検索の対象外領域として TS-005 と TS-012 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0346
    source_item: "RU-0346 対象外 4（バイト上限・恒久テスト追加なし）"
    disposition: covered
    reason_code: adopted
    reason: |-
      対象外として AG-007 に反映し、新規行の検証対応の扱いとして AG-010 に反映した（CR-007、CR-012）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0346
    source_item: "RU-0346 正規所有者とアンカー"
    disposition: covered
    reason_code: adopted
    reason: |-
      対象領域を AG-001 に反映した。基準点は実行時点の origin/main とし、RU 記載のコミットは要件定義時点の実測の基準として扱う。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 正規所有者とアンカー"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0346
    source_item: "RU-0346 依存関係"
    disposition: covered
    reason_code: adopted
    reason: |-
      前提（配布物側の整理の完了）は満たされているものとして扱い、後続の本文スリム化は対象外として AG-007 に反映した（CR-011）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 依存関係"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0346
    source_item: "RU-0346 要件化の方向 1（スタブを残さない）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-003 と REQ の要件行（内容の保持と残置の禁止）に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 要件化の方向"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_ru: RU-0346
    source_item: "RU-0346 要件化の方向 2（design 宣言の保全）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-004 と REQ の要件行（対応の集合の一致）に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 要件化の方向"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_ru: RU-0346
    source_item: "RU-0346 要件化の方向 3（横断条件は Epic 最終受入、循環なし）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-006 と case_open_hints に反映した（CR-013）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 要件化の方向"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_ru: RU-0346
    source_item: "RU-0346 決定的受け入れ条件 1（相対リンク切れ 0 件）"
    disposition: covered
    reason_code: adopted
    reason: |-
      REQ の要件行と TS-001、AG-006 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_ru: RU-0346
    source_item: "RU-0346 決定的受け入れ条件 2（14 件の統合またはリネーム、旧ファイル名の残存なし）"
    disposition: covered
    reason_code: adopted
    reason: |-
      改名・移動によって条件を満たす。REQ の要件行と TS-002、TS-003 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_ru: RU-0346
    source_item: "RU-0346 決定的受け入れ条件 3（INDEX と traceability の未解決参照なし、design カバレッジの新規欠落なし）"
    disposition: covered
    reason_code: adopted
    reason: |-
      REQ の要件行と TS-004、TS-005、TS-006 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_ru: RU-0346
    source_item: "RU-0346 決定的受け入れ条件 4（self-sync の check で差分なし）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-006 と TS-007 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_ru: RU-0346
    source_item: "RU-0346 決定的受け入れ条件 5（pre-push と同等の 3 検査の通過）"
    disposition: covered
    reason_code: adopted
    reason: |-
      AG-006 と TS-008 に反映した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_ru: RU-0346
    source_item: "RU-0346 Source Summary"
    disposition: not_applicable
    reason_code: context_only
    reason: |-
      背景の要約であり、独立した要求項目ではない。背景は AG-001 に反映済み。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## Source Summary"
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_ru: RU-0346
    source_item: "RU-0346 承認情報"
    disposition: covered
    reason_code: adopted
    reason: |-
      承認の事実と承認文言を AG-011 に保持した。RU の agentdev_handoff（false）を踏襲する。
    evidence:
      path: .agentdev/backlog/req-units/RU-0346.md
      section: "## 承認情報"
      checked_at_commit: null
    related_removed_items: []

assembly_evidence: []

case_open_hints:
  epic_needed: true
  definition_save_note: "REQ の Definition 更新（ACT-REQ-002、ACT-REQ-003）は Case で 1 回だけ行う。operation_units は実行単位（子 Issue）の区分であり、Definition 保存操作の重複を表さない。本文の要件行 ID は REQ-127 に置換済みである（既存 REQ の更新）。"
  decomposition:
    - unit: OU-001
      title: "廃止名称 Design 文書の改名・移設と参照の同期"
      scope: "RA-001 の対応表に挙げた 14 件の改名・移動、frontmatter の title と H1 の更新、移動した 2 件の相対リンクの修正、後継文書への対応宣言の継承と REQ-127 の要件行の実装対応の宣言、対象 14 件の旧名を指す参照の更新（TS-005 の検索領域の全体。要件定義時点の一致は docs/designs と src 配下）、検証コードの固定値の差し替え、索引と自動生成物の再生成。"
      completes: "REQ-127-002、REQ-127-003、REQ-127-004、REQ-127-005。"
      unit_verification: ["TS-002", "TS-003", "TS-004", "TS-005", "TS-006", "TS-008", "TS-009", "TS-010", "TS-011", "TS-012"]
      atomicity: "14 件の改名・移動と、それらへの参照の更新は分割せず、1 本の PR で完結させる。"
      depends_on: []
    - unit: OU-002
      title: "docs/designs の相対リンク切れの修復"
      scope: "RA-004 に挙げた docs/designs 配下の解決しない相対リンク（要件定義時点で 52 件、27 ファイル）の修正と、修正した Design 文書への REQ-127-001 の実装対応の宣言（AG-010 の宣言方式）。改名・移設の単位で解消済みのリンクは除く。"
      completes: "REQ-127-001。"
      unit_verification: ["TS-001", "TS-008", "TS-011", "TS-012"]
      atomicity: "1 本の PR で完結させる。"
      depends_on: ["OU-001"]
  epic_cross_cutting_acceptance:
    owner: "Epic の最終受入（横断最終検証義務）"
    items: ["TS-001（相対リンク切れ 0 件）", "TS-002（旧名のファイル 0 件）", "TS-005（旧名参照 0 件）", "TS-007（自己ホストの同期検査で差分なし）", "TS-008（3 検査すべて終了コード 0）", "TS-011（トレーサビリティ検査の合格、新規 5 行すべての実装対応の宣言、2 単位全件の追加宣言の役割・宣言方式・実対応の検証）"]
    note: "子 Issue の完了条件として他の単位を含む最終状態を掲げない。各実行単位は AG-006 の対応に従い、自身の対象範囲について該当する TS を実施する。"
  size_fallback: "子 Issue が 2 件であり、Epic サイズの推奨（3〜10 件）には満たないが上限内である。実行構造の確定時に分割が必要と判定した場合の候補は、リンク修復の単位を docs/designs/commands 配下（要件定義時点で 29 件）とその他（同 23 件）に分けることである。両者は対象ファイルが重ならず、同じ Wave で並行できる。"
  wave_hints:
    - wave: 1
      units: ["OU-001"]
      depends_on: []
      rationale: "依存なし。改名・移設と、対象 14 件への参照の更新は同じ PR で完結させる。"
    - wave: 2
      units: ["OU-002"]
      depends_on: ["OU-001"]
      rationale: "リンク修復は改名・移設後のパスを前提とするため、改名・移設の単位の完了後に置く。"

important_change_notice:
  notified_before_draft_save: true
  notified_at: "2026-12-12T22:37:16+09:00"
  notice: |-
    再合意の通知（2026-12-12）: 既存の正規成果物である REQ-127 の要件行 REQ-127-004 の要件本文と受け入れ条件を改定する。比較の対象を既存の要件行（REQ-127 の要件行以外）に限定し、後継の文書ごとに判定する。REQ-127 の要件行については実装対応の宣言に限って後継の文書へ追加する。実行契約上の合意済み事項と検証条件も同じ内容に改める（実装対応は、既に inline の実装宣言を持つ開発側文書では inline 宣言へ、それ以外の成果物と配布物では sidecar で宣言する。sidecar の宣言先は agentdev-traceability の事前確認と集約規則に従う）。あわせて REQ-127-003 の除外項目と適用範囲の対象外に対応宣言行への要件行の追加を加える（この 003 の文言は案A の提示〔2026-12-12T22:37:16+09:00 の停止報告〕と利用者指示には明示されていなかった従属変更である。承認済みの inline 追記が REQ-127-003 と TS-012 (2) に矛盾しないようにするために論理的に必要な明文化であり、利用者への明示提示は case-revise の完了報告で行う。承認の記録は 2026-12-12 の利用者指示〔AG-013〕による）。変更の理由は case-run で検出した実行契約の矛盾であり、その意味は case-run の停止報告で示した案Aと同じである。Decision の新設とトレーサビリティ検査エンジンの変更はない。利用者は案Aの採用を明示承認済みである（AG-013）。
    既存の正規成果物である Design 文書 14 件の配置（ファイル名・設置場所）を変える。設計記述は同じまま改名・移動し（廃止したコマンド名・旧スキル名の解消。対応宣言行への要件行の追加を除く）、参照・索引・対応宣言を同一変更で追随させる。意味の変更はなく、Decision の新設もない。確定済み: 14 件は統合せず全件を改名・移動、実行単位は「改名・移設」と「リンク修復」の 2 つ（Epic）。未確認: 実行時点の main で対象ファイル・リンク数が増減している可能性（実行時に再実測して変更前値とする）。
```

# summary

- 対象は RU-0346 のみ。要件は REQ-127（5 要件行）で、Decision は新設しない。
- 実行は 2 実行単位の Epic。改名・移設と参照の同期（OU-001）の後に、相対リンク修復（OU-002）を実行する。横断条件は Epic の最終受入で確認する。
- 旧名と新しいファイル名の対応は RA-001、旧名を指す参照の対象は RA-003、リンク切れの内訳は RA-004 に記載する。
- 新規 5 行は verification の optional に登録し、design は REQ 文書自身の covers 宣言で対応づけ、implementation は case-run・case-close が、inline の実装宣言を持つ開発側文書では inline 宣言へ、それ以外の成果物と配布物では sidecar で宣言する。
- 再合意（2026-12-12）: REQ-127-004 の要件本文と受け入れ条件、REQ-127-003 の除外項目、実装対応の宣言方式、対応宣言の継承の比較範囲を改定した（AG-003、AG-004、AG-006、AG-007、AG-009、AG-010、AG-013、RA-002、RA-006、TS-003、TS-004、TS-011、TS-012、ACT-REQ-002、ACT-REQ-003、operation_units、case_open_hints、CR-016、CR-017）。RU-0346 の全条件、実行単位、依存関係、Wave 構成は変更しない。
