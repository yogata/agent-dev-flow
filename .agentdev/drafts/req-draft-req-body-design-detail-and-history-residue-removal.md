---
draft_type: req_draft
topic_slug: req-body-design-detail-and-history-residue-removal
status: draft
created_at: 2026-12-29T04:21:19+09:00
source_rus: [RU-0362]
---


# draft-data

```yaml
# RU-0362（REQ 本文の設計詳細・履歴残留の一括除去）の要件ドラフト下書き。
# status は draft（利用者判断 Q1〜Q5 が未解決のため saved へ進まない）。回答で変わり得る項目は AG-005（Q3）、
# AG-007（Q1-1）、AG-010（Q1-2）、AG-012（Q2）、AG-014（Q5）、AG-015（Q1-3）で、対応する ACT・RA を stop_reasons に記載する。
# それ以外の合意項目は既存規則（REQ-001-014/046/067/068、REQ-002、classification-boundary、req-writing-criteria、
# AGENTS.md 最上位制約 9）と Design の現行の所有内容から一意に定まる行編集である。
# 本ドラフトは RU の切り出しを行わず、配布物の振る舞いを変える改善を要件としないため agentdev_handoff は該当しない。
work_type: docs_chore

# 対象 REQ 11 文書（実行単位 11 件、REQ 編集 38 件）のため large。
scale: large

summary: >-
  RU-0362 の検出事項 14 件（ISP REQ-01/02/03/04/09/10/11/12/15/16/20/21/24/25）を既存規則に基づく REQ 行編集として処理する。
  REQ 行に残留した Design 所有の設計詳細（数値・フィールド名・工程番号・検出ロジック・テストファイル名・CLI フラグ）、作業履歴と経緯記述、
  作成バッチラベル、消費済み作業単位ラベル、IR 番号の層跨ぎ参照を除去し、Design が既に所有する内容への参照または状態の表現へ置き換える。
  REQ-048 の非標準節「実行観測手順（リポジトリ側）」を取り除き三区分へ復帰させる。REQ-009-044 は安定契約（公開入口）として維持する。
  行 ID の削除・追加はなく、Design・Decision の新規記述は行わない。安定契約例外候補（Q1）、REQ-021-031 の縮小（Q2）、
  REQ-048 残差の移設先（Q3）、REQ-118 目的節の履歴叙述の取扱い（Q4）、REQ-111 対象外の作業単位ラベルの言い換え（Q5）を利用者判断待ちとして保持する。

auto_gate:
  auto_ready: false
  unresolved_questions:
    - |-
      Q1 安定契約例外候補（RU-0362「要件化の方向」が壁打ちでの判断を求める ISP REQ-10・REQ-20・REQ-25）。推奨のとおりでよいか。1-2 と 1-3 は規則上の帰結が推奨肢と同じため、確認のみ求める。
      1-1 REQ-009-044「運用スクリプト（scripts/install.ps1、scripts/self-sync.ps1）は #Requires ディレクティブと comment-based help 解析を両立すること」。
      事実: ISP REQ-10 は script 実装互換性の詳細が REQ 行に残留するとし、安定契約例外候補（公開入口の品質要件の可能性）とする。当該行は公開入口 2 本を名指し、バージョン要件宣言とヘルプ解析の両立という利用者に見える性質を要求する。Design（docs/designs/local/install-script-usability.md「#Requires と comment-based help の両立」節）は当該行を実現する仕様としてこの文言を引用し（:239）、配置仕様（comment-based help を先頭に置き、#Requires をその直後に置く）を定める。classification-boundary.md は、成果を保証する記述と既定の手段を記す記述が同一行に混在する場合に成果・制約のみを REQ に残す分離を定めるため、#Requires は厳密には既定の手段側の語である。
      選択肢:
        1-1a 現状を維持する【推奨】。根拠は Design の引用の完全性（:239 が行 ID と文言を引用する）と、公開入口の品質要件を行 ID を変えずに保持できること。REQ-001-068 の安定契約「公開入口」に該当する。
        1-1b 「PowerShell のバージョン要件宣言と comment-based help を両立すること」へ一般化する（#Requires の表記のみ Design へ移す）。既定の手段の分離には最も沿うが、行 ID は残るものの Design :239 の引用文言が古くなるため Design の追随が要る。
        1-1c REQ から除去し Design へ移す。公開入口の品質要件が REQ から失われ、Design :239 の REQ-009-044 への参照を整理する必要が生じる。
      1-2 REQ-004-065「組立検査（expected_old_count 照合）」。
      事実: expected_old_count は req-define 組立 script の入力フィールド名（agentdev-workflow-req-define の scripts/README.md「expected_old_count defaults to 1」と references/steps-draft.md の oldText 転記規約）であり、REQ-001-067 により REQ 行からは除去される。残る選択は照合対象の説明を行に残すか否かのみである。REQ-004-065 自体が oldText の転記規約（行特定装飾を含まない部分文面）を定める行である。
      選択肢:
        1-2a 「組立検査（旧文一致件数の照合）」へ置き換える【推奨】。フィールド名のみを除去し、照合対象の意味を残す。
        1-2b 「組立検査」のみへ縮める。照合対象の説明を Design に委ねる。
      1-3 REQ-110「受け入れ条件対応」の TS-001〜005。
      事実: 5 行は「恒常検証手段: <skill> の <file>.test.ts。」と sidecar パスを列挙する。TS-006〜014 は「検証義務は X が所有し、対応関係は sidecar の verification 宣言が所有する」形式。節冒頭（REQ-110.md:60）は「要件行と恒常検証手段の対応関係の基準は sidecar 宣言であり、本節の対応表はその所在の解決先を提供する」と定める。ISP REQ-25 はテストファイル名と sidecar パスの両方を実装列挙とみなし、REQ-103:44-62 形式（所在ポインタのみ）への整形を案する。テストファイル名は classification-boundary.md の安定契約 8 種のいずれにも該当せず、REQ-001-067 により REQ 行から除去される。sidecar ポインタは節冒頭が約束する所在の解決先そのものであり、除去すると節冒頭と矛盾する。
      規則上の帰結: 1-3a に定まる（テストファイル名を除去し、sidecar ポインタは維持する）。ISP REQ-25 が案する sidecar パスの除去（REQ-103:44-62 形式）は節冒頭と矛盾するため採らない。
      選択肢:
        1-3a テストファイル名を skill 単位の所有宣言「検証義務は <skill> の skill が所有し、」へ置き換え、sidecar ポインタは維持する【推奨】。実装列挙（ファイル名）のみが除去され、所在の解決先（どの sidecar を読むか）は保たれる。
        1-3b 現状を維持する（安定契約例外とする）。テストファイル名は安定契約 8 種のいずれにも該当しないため、例外とする根拠を別途必要とする。ISP REQ-25 は未解決のまま残る。
    - |-
      Q2 REQ-021-031（corpus completeness の欠落行の処置方針）の縮小。ISP REQ-16 は「コーパス全体の棚卸しを実施し…」という反映作業そのものの行と経緯区分（旧要件行／現行規約下の新規行）の残留を指摘する。REQ-004-008/009 は状態のみを要件とし作業手段は対象外とする。
      事実: 棚卸しは完了済み（RU-0358、Case #4461）。当該行 ID は RU-0371・RU-0376（達成義務行の存置＋宣言付与）、docs/designs/foundations/traceability-model.md の ADF-COVERS(design)、traceability/agentdev-traceability.yaml、traceability/policy.yaml が参照するため ID は維持する。RU-0376:45 と traceability/policy.yaml:10 は当該行の「旧要件行」の区分の用語を使う。同一 REQ の REQ-021-032（本 RU の対象外）は「旧要件行」を 2 回使い、traceability/policy.yaml:10-11 も「旧要件行／現行規約下の新規行」を当該行 ID とともに用いる。「廃止候補行」は REQ-021.md:40 のみに現れる。
      選択肢:
        2a 状態の表現へ縮小する【推奨】: 「達成義務のない行は根拠記録を伴って policy の optional 側へ区分明示し、達成義務のある行の欠落は解消義務として区別して optional 化しないこと」。経緯ラベル（旧要件行／現行規約下の新規行）を義務の有無へ置き換え、RU-0371・RU-0376 の「達成義務行」の用語と一致させる（AGENTS.md 最上位制約 9、REQ-001-014）。optional 明示方針の記録、completeness 2層の判定不変、区分外の達成義務行の後続別要求化は維持する。影響: REQ-021-032 と policy.yaml:10-11 は経緯ラベルのまま残るため、同一機構を指す用語が当該 REQ 内で 2 組となる。両者は本 RU の対象外であり、次にそれらを編集するときに揃える（C-01）。
        2b 棚卸し作業の文（コーパス全体の棚卸しを実施し…を保持すること）のみを除去し、経緯区分の文言は維持する。ISP REQ-16 のうち経緯区分は残る。
        2c 本 RU では変更せず RU-0371 へ委譲する。ISP REQ-16 は未解決のまま残る。
        2d 経緯区分の用語を残したまま義務の有無を併記する: 「達成義務のない行（旧要件行）は根拠記録を伴って policy の optional 側へ区分明示し、達成義務のある行（現行規約下の新規行）の欠落は解消義務として区別して optional 化しないこと」。REQ-021-032 と policy.yaml の用語と一致するが、経緯ラベルが REQ 行に残る（ISP REQ-16 のうち経緯区分は一部残る）。
    - |-
      Q3 REQ-048 の非標準節「## 実行観測手順（リポジトリ側）」（現行 :59-83）の移設先。ISP REQ-04 は Design/知識文書への移設と三区分への復帰を求める。
      事実: 本文は (a) 集計の目的と読取専用、(b) 六指標の定義表、(c) 集計コマンド、(d) 比較の規律（期間・母集団を前後で一致させ、報告 JSON の population・since・until・sessions を母集団明示として記録）、(e) 六指標が REQ-048-007 の評価項目の測定可能近似であること、(f) 観測機構自身も REQ-048-005 の評価対象であることからなる。(a)(b)(c) は scripts/self/observability/collect-opencode-metrics.ts のヘッダーコメント（:3-18）が所有する（(b) は script 側がより新しい定義）。(f) は REQ-048-005、(e) の記録義務は REQ-048-016 が所有する。docs/・src/ に当該節への参照はない。Design に当該 script への参照はない。(d)(e) のみ REQ・script のいずれにも帰属しない残差である。知識文書（docs/knowledge/）は learning から昇華されて成長する文書種別で（docs/knowledge/README.md、REQ-056）、learning 処理は今回保留中のため、知識文書の新設は選択肢に含めない。
      選択肢:
        3a 残差 (d)(e) を script ヘッダーコメントへ追記し、節を取り除く【推奨】。使用方法と指標定義の唯一の所有者である script ヘッダーに比較規律を集約し、新しい文書種別・登録経路を増やさない。追記は case-run の実現面変更（RA-001。scripts/self/ は配布物外）。
        3b 移設せず節のみ取り除く。(d) の比較の目的は script ヘッダー :4 が「同一の期間・母集団定義で前後の集計値を比較する」と保持する。(e) の近似関係の明記と (d) の報告時の母集団明示は失われる（REQ-048-016 の義務は残る）。RA-001 を削除する。
    - |-
      Q4 REQ-118 目的節（:10）の歴史叙述の取扱い（ISP REQ-21 の対象外）。冒頭の契約説明に続き、「本再構成は、旧機構（…）が要求する未登録作成の完全機械検出を実現できず、…過剰・不適切であったことの是正である（RU-0270、2026-11-08 利用者承認）」という再編の経緯と承認記録が残る。同じ文書の REQ-118-009 も「既存機構の撤去に伴い不要となる文書、参照、状態、試験、実装を整理すること…」という撤去作業の指示を恒常契約の中に含む。いずれも REQ-001-014・AGENTS.md 最上位制約 9 に照らすと履歴・作業指示であり、ISP REQ-21 は AG ラベルのみを対象としている。
      選択肢:
        4a 本 RU には含めず、後続の inspect 診断（または別 RU）へ申し送ぐ【推奨】。目的節の叙述の書き換えは是正の根拠のうち残すべき内容の確定を伴い、バッチラベル除去とは性質が異なる。
        4b 本 RU に含める。AG-017 として目的節の経緯記述を「過剰・不適切であった旧機構の是正である」へ縮小し（RU-0270・承認日時の記載を除く）、REQ-118-009 の撤去作業指示の文を取り除く。縮小後の文言を監督が確認する必要がある。
    - |-
      Q5 REQ-111 の適用範囲の対象外に残る消費済み Definition の作業単位ラベル「B15／TS-012 の GitHub・Local 両版実経路検証」（ISP REQ-24）。RU は「主題記述への言い換えまたは識別子除去」の 2 経路を案する。
      事実: B15 は現行文書群に定義所在がなく、TS-012 は REQ-111 内に対応表を持たない。同じ対象外行は「新4操作への Local 適用義務」を別項目として掲げ、対象行（REQ-111.md:52）は「4操作と工程遷移の GitHub/Local 両対応」を要求する。B15 が 4 操作のどの作業単位に対応したかは ISP の記載からは確認できない。
      選択肢:
        5a 「4操作と工程遷移の GitHub・Local 両版実経路検証」へ言い換える【推奨】。対象行と同じ主題で表し、検証が実経路であることも残る。B15 と 4 操作の対応は監督の確認による。
        5b 識別子のみを除去し「GitHub・Local 両版実経路検証」へ縮める。対応関係の推定を含まないが、何の実経路検証かが行内から読み取れなくなる。
  unresolved_conflicts:
    - |-
      C-01 REQ-021-031 は RU-0371（:29）と RU-0376（:24、:45）が達成義務行（存置＋宣言付与）の根拠として引用する。Q2=2a は行 ID と義務の有無による区分を維持するため参照は壊れないが、RU-0376:45、REQ-021-032、traceability/policy.yaml:10-11 が使う「旧要件行」の文言が当該行から変わる。両 RU の確定時に当該行の現行文言を読み直し、REQ-021-032 と policy.yaml の用語は次にそれらを編集するときに揃える。
  out_of_repo_operations: []
  stop_reasons:
    - |-
      Q1（安定契約例外候補）の回答を得るまで ACT-REQ-018（AG-010、REQ-004-065 の照合説明の文言）と ACT-REQ-031〜035（AG-015、REQ-110 TS-001〜005 の整形）を確定しない。Q1-2・Q1-3 は規則上の帰結が推奨肢と同じため、回答は確認のみでよい。AG-007（REQ-009-044 の維持）は Q1-1 で 1-1b / 1-1c が選ばれた場合に新たな ACT と Design の追随を追加する。
    - |-
      Q2（REQ-021-031 の縮小）の回答を得るまで ACT-REQ-020（AG-012）を確定しない。
    - |-
      Q3（REQ-048 残差の移設先）の回答を得るまで RA-001（AG-005）を確定しない。ACT-REQ-012（節の除去）は全選択肢で共通。
    - |-
      Q4（REQ-118 目的節）は 4b が選ばれた場合に AG-017 と ACT を追加する。推奨は 4a。
    - |-
      Q5（REQ-111 対象外の作業単位ラベルの言い換え）の回答を得るまで ACT-REQ-030（AG-014）を確定しない。推奨は 5a。

agreed_items:
  - id: AG-001
    content: |-
      REQ-034-050 の「同時実行を5本以内、委譲起動間隔を10秒以上に制御し」を「同時実行を Design が定める同時起動数の上限と委譲起動間隔で制御し」へ置き換える（ACT-REQ-001）。
      根拠: 数値は Design（docs/designs/commands/case-auto/references/parallel-orchestration.md の先行作業経路の規定）が単一所有し、REQ-034 の対象外は同時起動数の数値を Design へ委譲する（REQ-001-067、ISP REQ-01）。行 ID は不変。
  - id: AG-002
    content: |-
      REQ-034-024 の「1 小モジュール（30〜50 ターン規模を目安）に分割し」を「1 小モジュールに分割し」へ置き換える（ACT-REQ-002）。
      根拠: 目安の数値は Design（docs/designs/workflows/references/delegation-types-and-constraints.md の委譲粒度の行、docs/designs/commands/case-auto.md の委譲単位の規定）が所有する（ISP REQ-01 の notes）。本項目は単独で取り下げることができる。
  - id: AG-003
    content: |-
      REQ-008-051・053・054・055・056 から session 由来 RU の frontmatter スキーマ詳細（フィールド名と値、ISO 8601 と時刻の大小規則、sources[].type / sources[].path と session:... の論理URI、既存最大番号+1、既存7値、session由来RU の識別フィールド）を除去し、Design の「RU アーティファクト契約（session由来RU）」が定める内容への参照へ置き換える（ACT-REQ-003〜007。各書き換え後の行は content のとおり）。
      根拠: REQ-008 の対象外は frontmatter・フィールド名・値一覧の詳細スキーマを Design へ委譲し（ISP REQ-02）、docs/designs/responsibilities/artifact-contracts.md の「RU アーティファクト契約（session由来RU）」節が全詳細（識別フィールド、7値、時刻規則、最大番号+1、論理URI、必須フィールド表、本文 8 セクション）を既に所有するため Design の新規記述は行わない。行 ID は不変。REQ-008-053〜056 は traceability policy の design.optional 登録により design coverage が 0 件だが、内容は当該 Design 節が既に所有する。covers 宣言の追加は本 RU（REQ 本文の整形）の対象外であり、本 Case で policy と Design の宣言は変更しない。
  - id: AG-004
    content: |-
      REQ-061-051・052・053・055 から報告 JSON と cleanup script のフィールド名（condition_a.warnings、detection_unavailable、報告 JSON の step の detail、removalPaths、skippedPaths）、工程番号（STEP-7）、draft 内部 ID の接頭辞一覧を除去し、状態・成果の表現へ置き換える（ACT-REQ-008〜011。各書き換え後の行は content のとおり）。工程番号は、-052 では「draft / RU 削除に先立つ canonical 再取得」、-043 では「draft / RU 削除と同期確認の工程」と主題で表現する。REQ-061-043 は ISP REQ-03 の列挙行の外だが、同一 REQ・同一種（工程番号）の所見のため AG-004 に含める（ACT-REQ-038。取下げの場合は ACT-REQ-038 のみを外す）。
      根拠: 除去内容は Design と skill 契約が所有する（docs/designs/commands/case-ready.md の QG-2 判定前の draft 内部 ID 残存報告の設計、agentdev-workflow-case-ready の SKILL.md の STEP-7「draft / RU 削除と同期確認」と references/readiness-and-cleanup.md の canonical 再取得→削除→同期確認の順序、accept_definition_checks.ts の入出力契約）。REQ-001-067、classification-boundary.md（Step/Phase 番号は Design とコマンドリファレンスが所有）、ISP REQ-03。行 ID は不変。
  - id: AG-005
    content: |-
      REQ-048.md の非標準節「## 実行観測手順（リポジトリ側）」（見出し行と本文全体）を取り除き、REQ-001-046 の三区分（目的・要件・適用範囲）へ復帰させる（ACT-REQ-012）。
      根拠: 本文の集計の目的・六指標の定義・集計コマンドは scripts/self/observability/collect-opencode-metrics.ts のヘッダーコメントが、観測機構自身の評価は REQ-048-005 が、評価項目は REQ-048-007 が、測定時の記録義務は REQ-048-016 が所有する。Design に当該 script への参照は存在しないため Design の変更は行わない。本文のうち REQ・script のいずれにも帰属しない残差（比較前後で期間と母集団を一致させる規律と報告 JSON による母集団明示、六指標が REQ-048-007 の評価項目の測定可能近似であること）の移設先は Q3 で確定する（RA-001）。
  - id: AG-006
    content: |-
      REQ-010-087 から「ある規則の glob の照合に他の規則の glob の変換結果を使い回さないこと」を、REQ-010-090 から「節は見出し（分類用のラベルと末尾の括弧書きを除いた節名、または見出し全体）と「第N節」の表現に限定し」を除去する（ACT-REQ-013・014）。087 の「規則間の glob 添字に依存しないこと」と 090 の「解決先が複数ある参照を違反として検出すること」は残す（規則選択と参照解決の結果の性質であり、検出ロジックではない）。
      根拠: REQ-010 の対象外は checker 個別ルール・検出シグナル定義・検出ロジックを Design へ委譲する。除去した検出ロジックは docs/designs/integrity/integrity-engine-plugin-architecture.md（差分実行と対象指定実行の規則選択。変換結果キャッシュの規則間非共有）と IR-078 named-reference-resolution（第N節・括弧付き引用・複数一致の曖昧さの検出）が所有する（ISP REQ-09）。行 ID は不変。
  - id: AG-007
    content: |-
      REQ-009-044「運用スクリプト（scripts/install.ps1、scripts/self-sync.ps1）は #Requires ディレクティブと comment-based help 解析を両立すること」は変更しない。
      根拠: 公開入口 2 本の品質要件であり、REQ-001-068 の安定契約（公開入口）と classification-boundary.md（公開入口は具体名込みで要約できる）に該当する。Design（docs/designs/local/install-script-usability.md「#Requires と comment-based help の両立」節）は当該行を実現する仕様として REQ-009-044 の文言を引用し、行の除去は Design 側の引用を dangling にする。ISP REQ-10 の安定契約例外候補。Q1-1 の回答で変わる場合がある。
  - id: AG-008
    content: |-
      REQ-009-053 の「（入力検証 dry-run 相当）」と REQ-009-054 の「（--validate-input）」を除去する（ACT-REQ-015・016）。検証対象 script の範囲と検証方法を導入・検査の Design が定める旨の規定は行自体に残す。
      根拠: 検証方法と CLI フラグは Design（docs/designs/local/install-script-usability.md の導入時整合検査の機械工程 script 前提検査）が所有する（REQ-001-067、ISP REQ-10）。行 ID は不変。
  - id: AG-009
    content: |-
      REQ-004-053 から作業履歴の括弧書き「case-open 実行契約 REQ の該当行は過去の要件分割で本 REQ 系から移管された行に由来する」と、移行文脈を指す「SPLIT 後は 」を除去する（ACT-REQ-017）。投影契約の参照（case-open 実行契約 REQ の該当行、REQ-017-002）は残す。
      根拠: REQ-001-014（本文は過去前提・移行経緯を含まない）、ISP REQ-11。SPLIT は過去の要件分割を指す移行文脈のため同じ規則で除去する。行 ID は不変。
  - id: AG-010
    content: |-
      REQ-004-065 の「組立検査（expected_old_count 照合）」を「組立検査（旧文一致件数の照合）」へ置き換える（ACT-REQ-018）。
      根拠: expected_old_count は req-define 組立 script の入力フィールド名（agentdev-workflow-req-define の scripts/README.md と references/steps-draft.md の oldText 転記規約）であり、REQ 行には照合の意味のみを残す（REQ-001-067、ISP REQ-20）。Q1-2 の回答で変わる場合がある。RU-0366（INT-06）は本項目に従属する。
      同じ行の不存在ファイル参照「draft-generation.md の決定的組立・検査手順」を「agentdev-workflow-req-define の workflow skill が所有する決定的な局所組立・検査手順」へ修正する（同一 ACT に含む）。draft-generation.md は追跡ツリーに存在せず、転記規約の正は agentdev-workflow-req-define の references/steps-draft.md「決定的な局所組立・検査」節が保持する。ファイル名ではなく所有する skill で表す（REQ-110 の TS 行と同じ形式。classification-boundary.md）。この修正は ISP REQ-20 の対象外の同じ行の欠陥である。取下げの場合は ACT-REQ-018 の当該置換を外して行を再生成する。
  - id: AG-011
    content: |-
      REQ-004-076 の IR 番号による層跨ぎ参照を規則の主題による参照へ置き換える（ACT-REQ-019）: 「IR-044 ルール定義が定めるシグナル語パターン」→「REQ/Design 境界違反検出の整合性ルールが定めるシグナル語パターン」、「IR-044 ルール定義を正とし」→「当該整合性ルールの定義を正とし」、「IR-044 の exemption 条件整備」→「当該ルールの exemption 条件整備」。
      根拠: classification-boundary.md はチェッカー個別ルールの所有先をルールカタログ（整合性ルール定義）とし、REQ 行から個別 IR 番号への参照は層を跨ぐ（REQ-001-067、ISP REQ-12）。IR-044 の title「REQ/Design 境界違反検出」（docs/designs/integrity/rules/IR-044-req-spec-boundary-violation-detection.md）を主題名に用いる。行 ID は不変。
  - id: AG-012
    content: |-
      REQ-021-031 を状態の表現へ縮小する（ACT-REQ-020）: 棚卸し作業の実施指示（コーパス全体の棚卸しを実施し、棚卸しの対象範囲と受け入れ条件を保持すること）と経緯区分（旧要件行中心、旧要件行は…現行規約下の新規行は…）を除去し、「達成義務のない行は根拠記録を伴って policy の optional 側へ区分明示し、達成義務のある行の欠落は解消義務として区別して optional 化しないこと」へ置き換える。optional 明示方針の記録、completeness 2層の判定不変、区分外の達成義務行の後続別要求化は維持する。
      根拠: REQ-004-008/009（要件は状態のみを扱い作業手段は対象外）、REQ-001-014、ISP REQ-16。行 ID は不変（RU-0371・RU-0376、docs/designs/foundations/traceability-model.md の ADF-COVERS(design)、traceability/agentdev-traceability.yaml、traceability/policy.yaml が参照）。Q2 の回答で変わる場合がある。
  - id: AG-013
    content: |-
      REQ-118-001〜009 の行末の作成バッチラベル 9 箇所（（AG-001）、（AG-002、AG-003）、（AG-009）、（AG-003、AG-004）、（AG-005）、（AG-006）、（AG-009）、（AG-007）、（AG-008））を除去する（ACT-REQ-021〜029）。行の本文は変えない。
      根拠: AGENTS.md 最上位制約 9（Working Tree ＝ 現在の姿）、REQ-001-014、ISP REQ-21。REQ-118-001 と -008 の「（REQ-118-011）」は REQ 行 ID 参照であり残す。
  - id: AG-014
    content: |-
      REQ-111 の適用範囲の対象外に残る消費済み Definition の作業単位ラベル「B15／TS-012 の GitHub・Local 両版実経路検証」を「4操作と工程遷移の GitHub・Local 両版実経路検証」へ言い換える（ACT-REQ-030。Q5=5a の場合）。Q5=5b の場合は識別子のみを除去し「GitHub・Local 両版実経路検証」へ縮める。
      根拠: B15 は現行文書群に定義所在がなく、TS-012 は REQ-111 内に対応表を持たない（ISP REQ-24）。5a は対象行の既存表現「4操作と工程遷移の GitHub/Local 両対応」と同じ主題で表すが、B15 と 4 操作の対応は推定のため Q5 で確認する。Q5 の回答で変わる場合がある。
  - id: AG-015
    content: |-
      REQ-110「受け入れ条件対応」の TS-001〜005 からテストファイル名の列挙「恒常検証手段: <skill> の <file>.test.ts。」を除去し、TS-006〜014 と同じ所在ポインタ形式「検証義務は <skill> の skill が所有し、」へ整形する（ACT-REQ-031〜035。<skill> は TS-001 が repo-agentdev-integrity、TS-002〜005 が agentdev-phase-theme-collaboration）。sidecar の verification 宣言へのポインタ（対応関係は traceability/… の verification 宣言が所有する）は維持する。
      根拠: REQ-001-067、req-writing-criteria（硬直的固定記述の回避）、REQ-110 同節冒頭の設計（要件行と恒常検証手段の対応関係の基準は sidecar 宣言であり、本節の対応表はその所在の解決先を提供する）、REQ-103:44-62 形式（ISP REQ-25）。Q1-3 の回答で変わる場合がある。
  - id: AG-016
    content: |-
      REQ-110「適用範囲」の差分形式の追記履歴 5 行（「- 対象へ追記:」3 行、「- 対象外へ追記:」2 行）を本節へ統合して消込む。対象 3 項目を「- **対象**:」行の末尾へ「、」区切りで追記し（ACT-REQ-036）、「…への参照の追記」は「…への参照」へ整形する。対象外 2 項目を「- **対象外**:」行の末尾へ「、」区切りで追記し、追記行 5 行を取り除く（ACT-REQ-037）。
      根拠: AGENTS.md 最上位制約 9、REQ-001-014、ISP REQ-15。項目の文言は追記行の本文を逐語で用いる。ACT-REQ-036 の oldText は「- **対象**:」行末から次行「- **対象外**:」の行頭まで、ACT-REQ-037 の oldText は「- **対象外**:」行末から追記行 5 行までを含み、いずれも newText が oldText を接頭辞として保持しないため case-open の行構造事前確認（行追加の連結形状の拒否）に適合する。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: REQ-034
    target_area: "REQ-034-050"
    source_items: ["AG-001"]
    oldText: |-
      case-auto は先行作業を含む同時実行を5本以内、委譲起動間隔を10秒以上に制御し、観測不能な稼働枠を終了確認まで保持すること。正式実行を先行作業より優先すること。正式担当は基点・変更範囲・コミット・個別試験の証拠を確認し、基点変更または競合を照合してから先行成果を取り込むこと。不採用・失敗の場合も依存充足後の正式実行を継続でき、取り込み後は最終 HEAD に対する既存品質ゲートを実行すること
    newText: |-
      case-auto は先行作業を含む同時実行を Design が定める同時起動数の上限と委譲起動間隔で制御し、観測不能な稼働枠を終了確認まで保持すること。正式実行を先行作業より優先すること。正式担当は基点・変更範囲・コミット・個別試験の証拠を確認し、基点変更または競合を照合してから先行成果を取り込むこと。不採用・失敗の場合も依存充足後の正式実行を継続でき、取り込み後は最終 HEAD に対する既存品質ゲートを実行すること
    content: |-
      | REQ-034-050 | case-auto は先行作業を含む同時実行を Design が定める同時起動数の上限と委譲起動間隔で制御し、観測不能な稼働枠を終了確認まで保持すること。正式実行を先行作業より優先すること。正式担当は基点・変更範囲・コミット・個別試験の証拠を確認し、基点変更または競合を照合してから先行成果を取り込むこと。不採用・失敗の場合も依存充足後の正式実行を継続でき、取り込み後は最終 HEAD に対する既存品質ゲートを実行すること |
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: REQ-034
    target_area: "REQ-034-024"
    source_items: ["AG-002"]
    oldText: |-
      case-auto は委譲工程の結果（Issue/PR 番号、保存済みファイル、pass/warn/fail）のみを受領し工程内部の調査過程や中間ログを親コンテキストに累積しないこと。Subagent への委譲単位は 1 課題または 1 小モジュール（30〜50 ターン規模を目安）に分割し、1 委譲で複数課題・複数モジュールを扱わせないこと
    newText: |-
      case-auto は委譲工程の結果（Issue/PR 番号、保存済みファイル、pass/warn/fail）のみを受領し工程内部の調査過程や中間ログを親コンテキストに累積しないこと。Subagent への委譲単位は 1 課題または 1 小モジュールに分割し、1 委譲で複数課題・複数モジュールを扱わせないこと
    content: |-
      | REQ-034-024 | case-auto は委譲工程の結果（Issue/PR 番号、保存済みファイル、pass/warn/fail）のみを受領し工程内部の調査過程や中間ログを親コンテキストに累積しないこと。Subagent への委譲単位は 1 課題または 1 小モジュールに分割し、1 委譲で複数課題・複数モジュールを扱わせないこと |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: REQ-008
    target_area: "REQ-008-051"
    source_items: ["AG-003"]
    oldText: |-
      session由来RU（source_type: chat, generated_by: session）の frontmatter は、生成主体（generation_actor: req-define-parent または supervisor）、合意成立時刻（agreement_confirmed_at）、生成ステージ（generation_stage: pre-req-define）、論理キー（logical_key）の4フィールドを必須とすること
    newText: |-
      session由来RU の frontmatter は、Design が所有する RU アーティファクト契約（session由来RU）が定める必須フィールド（生成主体、合意成立時刻、生成ステージ、論理キーを含む）を備えること
    content: |-
      | REQ-008-051 | session由来RU の frontmatter は、Design が所有する RU アーティファクト契約（session由来RU）が定める必須フィールド（生成主体、合意成立時刻、生成ステージ、論理キーを含む）を備えること |
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: REQ-008
    target_area: "REQ-008-053"
    source_items: ["AG-003"]
    oldText: |-
      agreement_confirmed_at と generated_at は ISO 8601 形式で generated_at >= agreement_confirmed_at を満たし、保存完了前に req-define を開始しないこと
    newText: |-
      session由来RU の合意成立時刻と生成時刻は、RU アーティファクト契約（session由来RU）が定める時刻形式と整合規則（生成が合意成立以後であることを含む）に従い、RU の保存完了前に req-define を開始しないこと
    content: |-
      | REQ-008-053 | session由来RU の合意成立時刻と生成時刻は、RU アーティファクト契約（session由来RU）が定める時刻形式と整合規則（生成が合意成立以後であることを含む）に従い、RU の保存完了前に req-define を開始しないこと |
  - id: ACT-REQ-005
    artifact: req
    operation: update
    target: REQ-008
    target_area: "REQ-008-054"
    source_items: ["AG-003"]
    oldText: |-
      session由来RU の sources[].type が chat の場合だけ、sources[].path へ session:... を解決しない論理URIとして許可し、type: chat 以外では使用しないこと
    newText: |-
      session由来RU の出所には、解決対象としないセッション論理URI を RU アーティファクト契約（session由来RU）が定める範囲でのみ認め、当該契約が定める以外の種別の出所には使用しないこと
    content: |-
      | REQ-008-054 | session由来RU の出所には、解決対象としないセッション論理URI を RU アーティファクト契約（session由来RU）が定める範囲でのみ認め、当該契約が定める以外の種別の出所には使用しないこと |
  - id: ACT-REQ-006
    artifact: req
    operation: update
    target: REQ-008
    target_area: "REQ-008-055"
    source_items: ["AG-003"]
    oldText: |-
      永続ID は保存時に既存最大番号+1で割り当て、保存後の depends_on は RU-ID で記録すること
    newText: |-
      永続ID は保存時にRU アーティファクト契約（session由来RU）が定める採番規則で割り当て、保存後の depends_on は RU-ID で記録すること
    content: |-
      | REQ-008-055 | 永続ID は保存時にRU アーティファクト契約（session由来RU）が定める採番規則で割り当て、保存後の depends_on は RU-ID で記録すること |
  - id: ACT-REQ-007
    artifact: req
    operation: update
    target: REQ-008
    target_area: "REQ-008-056"
    source_items: ["AG-003"]
    oldText: |-
      tentative_classification は既存7値のいずれかとし、欠落時は RU 生成を停止すること
    newText: |-
      tentative_classification はRU アーティファクト契約（session由来RU）が定める値のいずれかとし、欠落時は RU 生成を停止すること
    content: |-
      | REQ-008-056 | tentative_classification はRU アーティファクト契約（session由来RU）が定める値のいずれかとし、欠落時は RU 生成を停止すること |
  - id: ACT-REQ-008
    artifact: req
    operation: update
    target: REQ-061
    target_area: "REQ-061-051"
    source_items: ["AG-004"]
    oldText: |-
      case-ready は受入検査の要約生成において、engine 報告 JSON の構造化警告結果（condition_a.warnings、detection_unavailable）を実件数どおり要約へ反映すること。要約の構造を報告 JSON 契約に合わせ、報告に存在しないフィールドの参照や unavailable 状態の 0 件誤表示をしないこと
    newText: |-
      case-ready は受入検査の要約生成において、engine 報告の構造化警告結果と検出不能状態を実件数どおり要約へ反映すること。要約の構造を報告 JSON 契約に合わせ、報告に存在しないフィールドの参照や検出不能状態の 0 件誤表示をしないこと
    content: |-
      | REQ-061-051 | case-ready は受入検査の要約生成において、engine 報告の構造化警告結果と検出不能状態を実件数どおり要約へ反映すること。要約の構造を報告 JSON 契約に合わせ、報告に存在しないフィールドの参照や検出不能状態の 0 件誤表示をしないこと |
  - id: ACT-REQ-009
    artifact: req
    operation: update
    target: REQ-061
    target_area: "REQ-061-052"
    source_items: ["AG-004"]
    oldText: |-
      case-ready は STEP-7 の canonical 再取得で fetch または ff-only merge が失敗した場合、ローカル main と origin/main の分岐の有無（ahead/behind の件数とコミット一覧）を検出し、その事実を報告 JSON の該当 step の detail に反映すること。分岐の解消は agentdev-git-worktree の squash merge 後分岐ハンドリング手順に従い、既存手順の処理分岐（完全重複・部分重複・独立変更）を変更しないこと。独立変更に該当する場合は自動 rebase・自動 reset を行わずユーザー判断を要求すること
    newText: |-
      case-ready は draft / RU 削除に先立つ canonical 再取得で fetch または ff-only merge が失敗した場合、ローカル main と origin/main の分岐の有無（ahead/behind の件数とコミット一覧）を検出し、その事実を当該工程の報告へ反映すること。分岐の解消は agentdev-git-worktree の squash merge 後分岐ハンドリング手順に従い、既存手順の処理分岐（完全重複・部分重複・独立変更）を変更しないこと。独立変更に該当する場合は自動 rebase・自動 reset を行わずユーザー判断を要求すること
    content: |-
      | REQ-061-052 | case-ready は draft / RU 削除に先立つ canonical 再取得で fetch または ff-only merge が失敗した場合、ローカル main と origin/main の分岐の有無（ahead/behind の件数とコミット一覧）を検出し、その事実を当該工程の報告へ反映すること。分岐の解消は agentdev-git-worktree の squash merge 後分岐ハンドリング手順に従い、既存手順の処理分岐（完全重複・部分重複・独立変更）を変更しないこと。独立変更に該当する場合は自動 rebase・自動 reset を行わずユーザー判断を要求すること |
  - id: ACT-REQ-010
    artifact: req
    operation: update
    target: REQ-061
    target_area: "REQ-061-053"
    source_items: ["AG-004"]
    oldText: |-
      case-ready の cleanup script は、removalPaths に指定された draft / RU が untracked のため git rm 対象から除外した場合（skippedPaths 記録時）に、その報告へ永続化漏れの可能性（保存時の git 永続化が未実施の疑い）を明示すること。REQ-061-040 の Form Zero 契約と cleanup の fail-closed 動作は変更しないこと
    newText: |-
      case-ready の cleanup script は、削除対象として指定された draft / RU が untracked のため git rm 対象から除外した場合に、その報告へ永続化漏れの可能性（保存時の git 永続化が未実施の疑い）を明示すること。REQ-061-040 の Form Zero 契約と cleanup の fail-closed 動作は変更しないこと
    content: |-
      | REQ-061-053 | case-ready の cleanup script は、削除対象として指定された draft / RU が untracked のため git rm 対象から除外した場合に、その報告へ永続化漏れの可能性（保存時の git 永続化が未実施の疑い）を明示すること。REQ-061-040 の Form Zero 契約と cleanup の fail-closed 動作は変更しないこと |
  - id: ACT-REQ-011
    artifact: req
    operation: update
    target: REQ-061
    target_area: "REQ-061-055"
    source_items: ["AG-004"]
    oldText: |-
      case-ready は、QG-2 の判定に先立って、入力として与えられた Issue 本文を読み取り、未展開の draft 内部 ID（TS-、AG-、RA-、CR- を接頭辞とする連番 ID）が残存する場合に、検出した ID と所在を報告すること
    newText: |-
      case-ready は、QG-2 の判定に先立って、入力として与えられた Issue 本文を読み取り、未展開の draft 内部 ID が残存する場合に、検出した ID と所在を報告すること
    content: |-
      | REQ-061-055 | case-ready は、QG-2 の判定に先立って、入力として与えられた Issue 本文を読み取り、未展開の draft 内部 ID が残存する場合に、検出した ID と所在を報告すること |
  - id: ACT-REQ-012
    artifact: req
    operation: update
    target: REQ-048
    target_area: "実行観測手順（リポジトリ側）"
    source_items: ["AG-005"]
    oldText: |

      ## 実行観測手順（リポジトリ側）

      OpenCode のセッション履歴データベースを、リポジトリ側の読取専用集計スクリプト（`scripts/self/observability/collect-opencode-metrics.ts`）で集計し、同一の期間・母集団定義で前後の集計値を比較できる。データベースへの書込みは行わない。

      集計する六指標の定義（前後比較では同一の定義と母集団を用いる）:

      | 指標 | 定義 |
      |---|---|
      | turns_per_session | セッションあたり user メッセージ数の平均（呼出回数近似。user 0 件のセッションは 0 として母集団に含める） |
      | turn1_input_tokens_avg | セッションの最初の assistant メッセージの入力トークン平均 |
      | context_tokens_avg | assistant メッセージの入力トークン平均（コンテキストサイズ近似） |
      | tool_parts_per_assistant_msg | assistant メッセージあたり tool part 数の平均 |
      | background_output_bytes_avg | background_output ツール出力のバイト数平均 |
      | tool_output_reread_total | 同一セッション内の同一 (tool, 入力) 重複出現の超過件数合計（同一 path 再読込の近似） |

      集計手順:

      ```bash
      bun scripts/self/observability/collect-opencode-metrics.ts \
        --since <ms|ISO> --until <ms|ISO> --population all|roots
      ```

      - 期間（`--since`/`--until`）と母集団（全セッション / root セッションのみ）を比較前後で一致させ、報告 JSON の `population`、`since`、`until`、`sessions` を比較の母集団明示として記録する。
      - 指標は REQ-048-007 の評価項目（input token、tool call、同一 path 再読込 等）の測定可能近似であり、測定を行った変更では本手順の定義と observability gap を REQ-048-016 のとおり記録する。
      - 本観測機構自身も REQ-048-005 のとおり cost / redundancy の評価対象であり、恒久的必須契約としない。
    newText: ""
    content: |-
      「## 実行観測手順（リポジトリ側）」節（見出し行と本文全体。現行 :59〜83、直前の空行 :58 を含む。oldText の範囲と同一）を docs/requirements/REQ-048.md から取り除き、ファイルを「適用範囲」節の対象外箇条書きの最終行で終わらせる。本文の集計の目的・六指標の定義・集計コマンドは scripts/self/observability/collect-opencode-metrics.ts のヘッダーコメントが、観測機構自身の評価は REQ-048-005 が、評価項目は REQ-048-007 が、測定時の記録義務は REQ-048-016 が所有するため Design への移設は行わない。残差（比較の規律と REQ-048-007 との近似関係）の移設先は Q3 で確定する（RA-001）。
  - id: ACT-REQ-013
    artifact: req
    operation: update
    target: REQ-010
    target_area: "REQ-010-087"
    source_items: ["AG-006"]
    oldText: |-
      docs-check の検証エンジンは、差分実行（--changed）および対象指定実行（--files、--rule）において、変更ファイルに対応する規則を漏れなく選択すること。規則の選択はレジストリへの登録順序と規則間の glob 添字に依存せず、ある規則の glob の照合に他の規則の glob の変換結果を使い回さないこと。対象外の規則を選択せず、選択結果の登録順序依存と選択漏れを検出する回帰試験を持つこと（REQ-010-010、REQ-010-068 準拠）
    newText: |-
      docs-check の検証エンジンは、差分実行（--changed）および対象指定実行（--files、--rule）において、変更ファイルに対応する規則を漏れなく選択すること。規則の選択はレジストリへの登録順序と規則間の glob 添字に依存しないこと。対象外の規則を選択せず、選択結果の登録順序依存と選択漏れを検出する回帰試験を持つこと（REQ-010-010、REQ-010-068 準拠）
    content: |-
      | REQ-010-087 | docs-check の検証エンジンは、差分実行（--changed）および対象指定実行（--files、--rule）において、変更ファイルに対応する規則を漏れなく選択すること。規則の選択はレジストリへの登録順序と規則間の glob 添字に依存しないこと。対象外の規則を選択せず、選択結果の登録順序依存と選択漏れを検出する回帰試験を持つこと（REQ-010-010、REQ-010-068 準拠） |
  - id: ACT-REQ-014
    artifact: req
    operation: update
    target: REQ-010
    target_area: "REQ-010-090"
    source_items: ["AG-006"]
    oldText: |-
      docs-check は、配布対象 Markdown から張られた Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による参照について、所有者表現で絞った候補集合の中で実在する文書・節・Skill・ファイルの 1 つに解決することを機械検査する検査クラスを持つこと。節は見出し（分類用のラベルと末尾の括弧書きを除いた節名、または見出し全体）と「第N節」の表現に限定し、解決先が複数ある参照を違反として検出すること。Script の公開操作の実在は検査対象外とすること（REQ-010-068 準拠）
    newText: |-
      docs-check は、配布対象 Markdown から張られた Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による参照について、所有者表現で絞った候補集合の中で実在する文書・節・Skill・ファイルの 1 つに解決することを機械検査する検査クラスを持つこと。解決先が複数ある参照を違反として検出すること。Script の公開操作の実在は検査対象外とすること（REQ-010-068 準拠）
    content: |-
      | REQ-010-090 | docs-check は、配布対象 Markdown から張られた Design 名・節名、Skill 名、Skill 内文書（SKILL.md・references/*.md）の文書名・節名、Script ファイル名による参照について、所有者表現で絞った候補集合の中で実在する文書・節・Skill・ファイルの 1 つに解決することを機械検査する検査クラスを持つこと。解決先が複数ある参照を違反として検出すること。Script の公開操作の実在は検査対象外とすること（REQ-010-068 準拠） |
  - id: ACT-REQ-015
    artifact: req
    operation: update
    target: REQ-009
    target_area: "REQ-009-053"
    source_items: ["AG-008"]
    oldText: |-
      導入時整合検査（check モード）は、静的構成検査に加えて、配布物の主要な機械工程 script の実行時前提の不一致を副作用を生じない検証方法（入力検証 dry-run 相当）によって導入時に検出できること。検証は管理対象ファイルを変更せず（REQ-050-005）、検証対象とする機械工程 script の範囲と検証方法を導入・検査の Design が定めること
    newText: |-
      導入時整合検査（check モード）は、静的構成検査に加えて、配布物の主要な機械工程 script の実行時前提の不一致を副作用を生じない検証方法によって導入時に検出できること。検証は管理対象ファイルを変更せず（REQ-050-005）、検証対象とする機械工程 script の範囲と検証方法を導入・検査の Design が定めること
    content: |-
      | REQ-009-053 | 導入時整合検査（check モード）は、静的構成検査に加えて、配布物の主要な機械工程 script の実行時前提の不一致を副作用を生じない検証方法によって導入時に検出できること。検証は管理対象ファイルを変更せず（REQ-050-005）、検証対象とする機械工程 script の範囲と検証方法を導入・検査の Design が定めること |
  - id: ACT-REQ-016
    artifact: req
    operation: update
    target: REQ-009
    target_area: "REQ-009-054"
    source_items: ["AG-008"]
    oldText: |-
      導入時整合検査（check モード）の機械工程 script 前提検査の検査入力は、検証対象 script の入力検証経路（--validate-input）が必須とする品質ゲート等の必須入力を過不足なく含み、検証対象 script 側の必須入力の追加・変更に追随すること。検査入力の陳腐化に起因する誤 divergence を導入時整合検査の報告に含めないこと
    newText: |-
      導入時整合検査（check モード）の機械工程 script 前提検査の検査入力は、検証対象 script の入力検証経路が必須とする品質ゲート等の必須入力を過不足なく含み、検証対象 script 側の必須入力の追加・変更に追随すること。検査入力の陳腐化に起因する誤 divergence を導入時整合検査の報告に含めないこと
    content: |-
      | REQ-009-054 | 導入時整合検査（check モード）の機械工程 script 前提検査の検査入力は、検証対象 script の入力検証経路が必須とする品質ゲート等の必須入力を過不足なく含み、検証対象 script 側の必須入力の追加・変更に追随すること。検査入力の陳腐化に起因する誤 divergence を導入時整合検査の報告に含めないこと |
  - id: ACT-REQ-017
    artifact: req
    operation: update
    target: REQ-004
    target_area: "REQ-004-053"
    source_items: ["AG-009"]
    oldText: |-
      非機能受け入れ条件の確認は work_type に関わらず常に実行される要件展開工程の一部として実行し、adversarial-review の発動条件に依存しないこと。adversarial-review の動的レビュー戦略における検出観点は第二の網として助言に留め、新規の統制ゲートを構成しないこと。確定した受け入れ条件は既存の投影契約（SPLIT 後は case-open 実行契約 REQ の該当行、REQ-017-002。case-open 実行契約 REQ の該当行は過去の要件分割で本 REQ 系から移管された行に由来する）により下流へ運搬し、draft-data スキーマ、要件docテンプレート、QG、正規成果物種別を本件のために変更しないこと
    newText: |-
      非機能受け入れ条件の確認は work_type に関わらず常に実行される要件展開工程の一部として実行し、adversarial-review の発動条件に依存しないこと。adversarial-review の動的レビュー戦略における検出観点は第二の網として助言に留め、新規の統制ゲートを構成しないこと。確定した受け入れ条件は既存の投影契約（case-open 実行契約 REQ の該当行、REQ-017-002）により下流へ運搬し、draft-data スキーマ、要件docテンプレート、QG、正規成果物種別を本件のために変更しないこと
    content: |-
      | REQ-004-053 | 非機能受け入れ条件の確認は work_type に関わらず常に実行される要件展開工程の一部として実行し、adversarial-review の発動条件に依存しないこと。adversarial-review の動的レビュー戦略における検出観点は第二の網として助言に留め、新規の統制ゲートを構成しないこと。確定した受け入れ条件は既存の投影契約（case-open 実行契約 REQ の該当行、REQ-017-002）により下流へ運搬し、draft-data スキーマ、要件docテンプレート、QG、正規成果物種別を本件のために変更しないこと |
  - id: ACT-REQ-018
    artifact: req
    operation: update
    target: REQ-004
    target_area: "REQ-004-065"
    source_items: ["AG-010"]
    oldText: |-
      artifact_actions の oldText は、行特定のための行頭表記（表の行頭等の装飾）と置換対象の部分文面を区別して記録すること。DefinitionEdit の完全一致契約へ転記される oldText は行特定装飾を含まない部分文面を保持し、組立検査（expected_old_count 照合）と適用前照合（REQ-004-061）の対象が同一の文面になること。転記規約の正は req-define 組立手順（draft-generation.md の決定的組立・検査手順）が保持すること
    newText: |-
      artifact_actions の oldText は、行特定のための行頭表記（表の行頭等の装飾）と置換対象の部分文面を区別して記録すること。DefinitionEdit の完全一致契約へ転記される oldText は行特定装飾を含まない部分文面を保持し、組立検査（旧文一致件数の照合）と適用前照合（REQ-004-061）の対象が同一の文面になること。転記規約の正は req-define 組立手順（agentdev-workflow-req-define の workflow skill が所有する決定的な局所組立・検査手順）が保持すること
    content: |-
      | REQ-004-065 | artifact_actions の oldText は、行特定のための行頭表記（表の行頭等の装飾）と置換対象の部分文面を区別して記録すること。DefinitionEdit の完全一致契約へ転記される oldText は行特定装飾を含まない部分文面を保持し、組立検査（旧文一致件数の照合）と適用前照合（REQ-004-061）の対象が同一の文面になること。転記規約の正は req-define 組立手順（agentdev-workflow-req-define の workflow skill が所有する決定的な局所組立・検査手順）が保持すること |
  - id: ACT-REQ-019
    artifact: req
    operation: update
    target: REQ-004
    target_area: "REQ-004-076"
    source_items: ["AG-011"]
    oldText: |-
      req-define は draft の産出・組立工程で、IR-044 ルール定義が定めるシグナル語パターンによる事前走査を実施し、検出時に表記ガイダンス（段階名・機能名参照への置換）を適用してから draft を確定すること。シグナル語パターンの具体列挙は IR-044 ルール定義を正とし、REQ 行へ複製しないこと。IR-044 の exemption 条件整備とゲート warning 扱いの変更は本行の対象としないこと
    newText: |-
      req-define は draft の産出・組立工程で、REQ/Design 境界違反検出の整合性ルールが定めるシグナル語パターンによる事前走査を実施し、検出時に表記ガイダンス（段階名・機能名参照への置換）を適用してから draft を確定すること。シグナル語パターンの具体列挙は当該整合性ルールの定義を正とし、REQ 行へ複製しないこと。当該ルールの exemption 条件整備とゲート warning 扱いの変更は本行の対象としないこと
    content: |-
      | REQ-004-076 | req-define は draft の産出・組立工程で、REQ/Design 境界違反検出の整合性ルールが定めるシグナル語パターンによる事前走査を実施し、検出時に表記ガイダンス（段階名・機能名参照への置換）を適用してから draft を確定すること。シグナル語パターンの具体列挙は当該整合性ルールの定義を正とし、REQ 行へ複製しないこと。当該ルールの exemption 条件整備とゲート warning 扱いの変更は本行の対象としないこと |
  - id: ACT-REQ-020
    artifact: req
    operation: update
    target: REQ-021
    target_area: "REQ-021-031"
    source_items: ["AG-012"]
    oldText: |-
      corpus completeness の欠落行（missing-design・missing-implementation・missing-verification。旧要件行中心）の処置方針として optional 明示方針を記録すること。コーパス全体の棚卸しを実施し、棚卸しの対象範囲（全現行要件行の欠落行）と受け入れ条件（旧要件行・現行規約下で達成義務のある行・廃止候補行の区分と根拠記録を含むこと。区分結果は policy 側の optional 区分と達成義務行の後続別要求への切り出しとして反映されること）を保持すること。旧要件行は policy optional 側へ区分明示し、現行規約下の新規行の欠落は解消義務として区別して optional 化しないこと。traceability-model completeness 2層（corpus completeness は advisory・fail-open・到達目標、lifecycle gate は対象要件行 scope・fail-closed）の判定は変更しないこと。区分外の達成義務行の個別解消は後続の別要求として扱うこと
    newText: |-
      corpus completeness の欠落行（missing-design・missing-implementation・missing-verification）の処置方針として optional 明示方針を記録すること。達成義務のない行は根拠記録を伴って policy の optional 側へ区分明示し、達成義務のある行の欠落は解消義務として区別して optional 化しないこと。traceability-model completeness 2層（corpus completeness は advisory・fail-open・到達目標、lifecycle gate は対象要件行 scope・fail-closed）の判定は変更しないこと。区分外の達成義務行の個別解消は後続の別要求として扱うこと
    content: |-
      | REQ-021-031 | corpus completeness の欠落行（missing-design・missing-implementation・missing-verification）の処置方針として optional 明示方針を記録すること。達成義務のない行は根拠記録を伴って policy の optional 側へ区分明示し、達成義務のある行の欠落は解消義務として区別して optional 化しないこと。traceability-model completeness 2層（corpus completeness は advisory・fail-open・到達目標、lifecycle gate は対象要件行 scope・fail-closed）の判定は変更しないこと。区分外の達成義務行の個別解消は後続の別要求として扱うこと |
  - id: ACT-REQ-021
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-001"
    source_items: ["AG-013"]
    oldText: |-
      （AG-001）
    newText: ""
    content: |-
      | REQ-118-001 | ADFの管理する作業では、実行担当が許可された範囲で一時的な資材を作成・利用できること。実行担当は、作業に伴って発生させた一時資材を把握し、必要な成果物と検証証拠を保存したうえで、利用終了時に安全に回収すること。継続利用する資材は、適切な管理責任者へ引き継ぐこと。回収または引継ぎが成立していない場合は、未処理事項として報告し、完全完了として扱わないこと。この原則は検証作業を中心に、ADFの管理下で一時的な副作用を伴う作業へ共通して適用する。一時ファイルで削除を試み、削除できなかったものを一覧で報告した場合は、回収または引継ぎが成立していない場合に含めない（REQ-118-011） |
  - id: ACT-REQ-022
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-002"
    source_items: ["AG-013"]
    oldText: |-
      （AG-002、AG-003）
    newText: ""
    content: |-
      | REQ-118-002 | ADFは、作業目的、対象範囲、受け入れ条件、必要な検証水準と環境条件、許可・禁止する副作用の境界、実行担当への作業条件の引渡し、実行結果と必要な証拠に基づく完了評価を所有すること。実行担当AIエージェントは、具体的な検証方法の選択、必要な資材の準備・作成・利用、作業中に判明した追加的な環境条件への対応、一時資材の安全な回収と結果確認、未回収事項・確認不能事項・引継ぎ事項の報告を所有すること。ハーネス固有の内部状態、起動方式、資材管理の実装方法を共通契約へ取り込まないこと |
  - id: ACT-REQ-023
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-003"
    source_items: ["AG-013"]
    oldText: |-
      分類しないこと（AG-009）
    newText: |-
      分類しないこと
    content: |-
      | REQ-118-003 | 正式な成果物（実装、テストコード、必要なテストデータ・期待結果・環境再現スクリプト、正式な手順文書）は対象repoに登録して維持し、テスト実行で生成したデータ、clone、検証用remote、ログ、専用process等は一時資材として回収対象に分類すること。拡張子、testという名前、git追跡済みという事実だけで分類しないこと |
  - id: ACT-REQ-024
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-004"
    source_items: ["AG-013"]
    oldText: |-
      （AG-003、AG-004）
    newText: ""
    content: |-
      | REQ-118-004 | 通常の短命な一時ファイルやディレクトリは、原則として実行環境の標準的な一時領域に作業専用の領域を確保して利用すること。必要な場合は、既存の配置規則と権限に従い、リポジトリ内の作業領域や許可された外部環境を利用できること。具体的なファイル名、作業用ディレクトリ名、削除コマンド、内部的な管理方法を事前に確定することを一律に要求しないこと |
  - id: ACT-REQ-025
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-005"
    source_items: ["AG-013"]
    oldText: |-
      （AG-005）
    newText: ""
    content: |-
      | REQ-118-005 | 利用終了時に不要な資材を回収すること。安全な自動回収は、当該作業が作成した専用資材であることを確認できること、回収対象の範囲を特定できること、正式な成果物、必要な証拠、他の作業や利用者が管理する資材を失わないこと、回収操作が既存の副作用・承認境界に適合することの各条件が成立する範囲に限定すること。回収直前に具体的対象の同一性・範囲を確認し、同名別物、識別子の再利用、共有物、リンク先、正式な成果物と証拠を保護すること。判断できないものは削除しないこと。条件が不明確な既存資材、共有資材、管理者が常備する環境は自動削除しないこと。作業専用一時資材の回収に利用者の都度承認を一律に要求しないこと |
  - id: ACT-REQ-026
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-006"
    source_items: ["AG-013"]
    oldText: |-
      （AG-006）
    newText: ""
    content: |-
      | REQ-118-006 | 管理者が常備する検証環境は個別作業の終了時に環境全体を削除せず、定められた利用終了・状態復旧・返却条件を満たすこと。新しい外部資材の作成・削除は既存の許可境界に従うこと。引継ぎは、受け手、対象、状態、残る処置、権限と、受領または既存の常設受入条件への適合を確認して成立させること。管理者への通知だけを移転成立と扱わず、管理者の後続処置が残ることと実行担当の返却責任が成立することを区別すること。新しい確認フォームや毎回の人間の応答を一律に要求しないこと |
  - id: ACT-REQ-027
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-007"
    source_items: ["AG-013"]
    oldText: |-
      要求しないこと（AG-009）
    newText: |-
      要求しないこと
    content: |-
      | REQ-118-007 | 検証の必要な結果（入力、対象版、操作、実結果、失敗、訂正、判定理由）は本体Issue/PR（GitHub版・Local版の正規記録を含む）へ保存し、回収した一時資材へのアクセスなしで読み戻して理解できること。全生ログ、環境一式、Git bundleを別保管庫へ移して恒久保持する方式を採らないこと。機械判定のためにローカル生ログの永久保持を要求しないこと |
  - id: ACT-REQ-028
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-008"
    source_items: ["AG-013"]
    oldText: |-
      （AG-007）
    newText: ""
    content: |-
      | REQ-118-008 | 実行担当は、検証結果に加え、必要な後片付けの実施結果、確認根拠、未処理事項を既存の作業記録経路へ返すこと。ADFは、既存の受け入れ評価を通じて、検証義務と後片付け義務の成立を確認すること。実行したという申告だけで、要求された後片付けの成立を認めないこと。確認可能な具体的な資材については、提示された証拠が回収または引継ぎを実際に立証しているかを評価すること。一方、ADFが管理・観測していない任意の資材について、機械的に不存在を完全証明することまでは要求しないこと。証拠不足、回収失敗、引継ぎ不成立、確認不能を区別し、必須条件が未達の場合は完全完了としないこと。中止・失敗・異常終了は既存の停止・再開経路で扱い、作業の中止と後片付けを含む全責任の完遂を混同しないこと。子Issueと親Caseの責任範囲は区別し、親が引き受けた横断的な後処理義務だけを理由に、条件を満たした子Issueの完了を禁止しないこと。終了操作後にしか実施できないADF自身の後処理については、終了前の受理判定と区別し、後処理失敗が残る場合はワークフロー全体の完遂を報告しないこと。ただし一時ファイルの削除失敗は、削除を試み、削除できなかったものを一覧で報告した場合は後処理失敗に含めない（REQ-118-011） |
  - id: ACT-REQ-029
    artifact: req
    operation: update
    target: REQ-118
    target_area: "REQ-118-009"
    source_items: ["AG-013"]
    oldText: |-
      （AG-008）
    newText: ""
    content: |-
      | REQ-118-009 | 一時資材の作成・回収を実行担当へ委ねる方針に合わせ、すべての検証用一時資材を対象とした詳細台帳、作成操作を制御しない登録処理による機械的作成保証、OS全域のプロセス・待受ポート等の探索、資材名やプロセス属性等からの案件帰属推測、未登録資材の完全検出を前提とする終了拒否、作業専用一時資材への一律の利用者削除承認、および上記の機構を維持するためだけの除外・補正・重複照合処理を、作成・維持しないこと。ただし、ADF自身が管理する資材の回収、外部副作用の権限制御、受け入れ条件に基づく終了操作の機械的な安全境界は維持すること。既存機構の撤去に伴い不要となる文書、参照、状態、試験、実装を整理すること。削除する実装が別の有効な要件を担っている場合は、その責務を失わせず、必要な部分を維持または既存機構へ統合すること。旧機構が存在しないことを理由に、新たな資材管理基盤やOS全域監視を追加しないこと |
  - id: ACT-REQ-030
    artifact: req
    operation: update
    target: REQ-111
    target_area: "適用範囲"
    source_items: ["AG-014"]
    oldText: |-
      B15／TS-012 の GitHub・Local 両版実経路検証
    newText: |-
      4操作と工程遷移の GitHub・Local 両版実経路検証
    content: |-
      - **対象外**: ADF による工程全体の完了・深度の採点、新しい工程進捗台帳、独立レビューの必須ゲート化、旧 phase-plan 第5操作や遷移直後の自動補助起動、全成果物の再生成・汎用依存グラフ、v4 の公開APIの恒久的互換保証、旧コマンドAPIを再現する無制限な互換開発、要件定義・Definition 整備段階での Local 通し動作・v4→v5 移行実証の実施（当該段階の実施制約であり Case 全体の対象外ではない。4操作と工程遷移の GitHub・Local 両版実経路検証、新4操作への Local 適用義務、既存 REQ-009/109 の証明義務は維持する）
  - id: ACT-REQ-031
    artifact: req
    operation: update
    target: REQ-110
    target_area: "受け入れ条件対応（TS-001 行）"
    source_items: ["AG-015"]
    oldText: |-
      恒常検証手段: repo-agentdev-integrity の phase_domain_state.test.ts。
    newText: |-
      検証義務は repo-agentdev-integrity の skill が所有し、
    content: |-
      | TS-001 | REQ-110-001、REQ-110-004、REQ-110-010、REQ-110-013、REQ-110-014 | phase 保存状態の保存・再構成の検証。検証義務は repo-agentdev-integrity の skill が所有し、対応関係は traceability/agentdev-phase-domain-state.yaml の verification 宣言が所有する |
  - id: ACT-REQ-032
    artifact: req
    operation: update
    target: REQ-110
    target_area: "受け入れ条件対応（TS-002 行）"
    source_items: ["AG-015"]
    oldText: |-
      恒常検証手段: agentdev-phase-theme-collaboration の sections.test.ts。
    newText: |-
      検証義務は agentdev-phase-theme-collaboration の skill が所有し、
    content: |-
      | TS-002 | REQ-110-004、REQ-110-005、REQ-110-014、REQ-110-030、REQ-110-031、REQ-110-032 | テーマ原本の更新・旧新対応・テーマと採用状態の整合の検証。検証義務は agentdev-phase-theme-collaboration の skill が所有し、対応関係は traceability/agentdev-phase-theme-collaboration.yaml の verification 宣言が所有する |
  - id: ACT-REQ-033
    artifact: req
    operation: update
    target: REQ-110
    target_area: "受け入れ条件対応（TS-003 行）"
    source_items: ["AG-015"]
    oldText: |-
      恒常検証手段: agentdev-phase-theme-collaboration の handoff.test.ts。
    newText: |-
      検証義務は agentdev-phase-theme-collaboration の skill が所有し、
    content: |-
      | TS-003 | REQ-110-006 | 検討入力の持出し確認の検証。検証義務は agentdev-phase-theme-collaboration の skill が所有し、対応関係は同 sidecar の verification 宣言が所有する |
  - id: ACT-REQ-034
    artifact: req
    operation: update
    target: REQ-110
    target_area: "受け入れ条件対応（TS-004 行）"
    source_items: ["AG-015"]
    oldText: |-
      恒常検証手段: agentdev-phase-theme-collaboration の receive.test.ts。
    newText: |-
      検証義務は agentdev-phase-theme-collaboration の skill が所有し、
    content: |-
      | TS-004 | REQ-110-007、REQ-110-009、REQ-110-015、REQ-110-026、REQ-110-027 | 戻り入力の受理・部分反映・線形走査（O(n)）・複数受領の区別保存と再投入・内容変更の重複判定の検証。検証義務は agentdev-phase-theme-collaboration の skill が所有し、対応関係は同 sidecar の verification 宣言が所有する |
  - id: ACT-REQ-035
    artifact: req
    operation: update
    target: REQ-110
    target_area: "受け入れ条件対応（TS-005 行）"
    source_items: ["AG-015"]
    oldText: |-
      恒常検証手段: agentdev-phase-theme-collaboration の received.test.ts。
    newText: |-
      検証義務は agentdev-phase-theme-collaboration の skill が所有し、
    content: |-
      | TS-005 | REQ-110-013、REQ-110-028、REQ-110-029 | 受領済み知見の再取得・受領日時の信頼性・由来と採用根拠の区別の検証。検証義務は agentdev-phase-theme-collaboration の skill が所有し、対応関係は同 sidecar の verification 宣言が所有する |
  - id: ACT-REQ-036
    artifact: req
    operation: update
    target: REQ-110
    target_area: "適用範囲（対象）"
    source_items: ["AG-016"]
    oldText: |-
      実装の進行における採用判断の適用
      - **対象外**: 
    newText: |-
      実装の進行における採用判断の適用、工程駆動系ワークフロー操作の完了報告の必須要素（保存先の一覧、機械検査の結果、未完了の内部処理の有無、採用範囲と未決事項の重なり、検討方向の差し替えに伴う旧前提の行き先）と機械検査の合格の位置づけの明示、受領・テーマ・未決を扱う工程系コマンド・ワークフロースキルからの decision 成果物の役割と基準の優先度（source-of-truth priority）への参照、直接採用の採否記録の保存先契約とその領域契約文書からの発見可能性、工程領域の領域契約文書の配布テンプレート実体化
      - **対象外**: 
    content: |-
      - **対象**: 取組・対象版・現在工程の特定と再開、上流不存在時の参考テーマ形成、テーマ原本の独立更新と未決事項の引継ぎ、外部検討の持出し確認と戻り受理・採用、受領記録の識別と信頼性（複数受領の区別、再投入・内容変更の判定、受領日時、由来と採用根拠の区別）、テーマと採用状態の整合、正規成果物への反映（既存成果物への増分更新、正規成果物の初回作成、利用者の直接採用、構造再編〔分割・統合・項目移動〕）と部分反映、工程全体像の再構成、帰納的候補調整、外部AI戻り入力の非機能受け入れ条件、実装対象の確定および実装の進行における採用判断の適用、工程駆動系ワークフロー操作の完了報告の必須要素（保存先の一覧、機械検査の結果、未完了の内部処理の有無、採用範囲と未決事項の重なり、検討方向の差し替えに伴う旧前提の行き先）と機械検査の合格の位置づけの明示、受領・テーマ・未決を扱う工程系コマンド・ワークフロースキルからの decision 成果物の役割と基準の優先度（source-of-truth priority）への参照、直接採用の採否記録の保存先契約とその領域契約文書からの発見可能性、工程領域の領域契約文書の配布テンプレート実体化
  - id: ACT-REQ-037
    artifact: req
    operation: update
    target: REQ-110
    target_area: "適用範囲（対象外と追記残差 5 行）"
    source_items: ["AG-016"]
    oldText: |-
      独立した識別子履歴データベース・受領履歴データベースの新設
      - 対象へ追記: 工程駆動系ワークフロー操作の完了報告の必須要素（保存先の一覧、機械検査の結果、未完了の内部処理の有無、採用範囲と未決事項の重なり、検討方向の差し替えに伴う旧前提の行き先）と機械検査の合格の位置づけの明示
      - 対象外へ追記: 停滞の検知・自動回復の実行基盤側への組み込み（実行基盤側の責務）、検証の権威の序列および監督再検証の要求条件の列挙（監督側の運用知識として ADF の操作契約に入れない）、新しい公開コマンド・恒久的な台帳・報告様式の新設
      - 対象へ追記: 受領・テーマ・未決を扱う工程系コマンド・ワークフロースキルからの decision 成果物の役割と基準の優先度（source-of-truth priority）への参照の追記
      - 対象外へ追記: decision 成果物のライフサイクルの再設計、導入先プロジェクトの AGENTS.md への docs 構造・decision 説明の必須化、source-of-truth priority の順序自体の変更
      - 対象へ追記: 直接採用の採否記録の保存先契約とその領域契約文書からの発見可能性、工程領域の領域契約文書の配布テンプレート実体化
    newText: |-
      独立した識別子履歴データベース・受領履歴データベースの新設、停滞の検知・自動回復の実行基盤側への組み込み（実行基盤側の責務）、検証の権威の序列および監督再検証の要求条件の列挙（監督側の運用知識として ADF の操作契約に入れない）、新しい公開コマンド・恒久的な台帳・報告様式の新設、decision 成果物のライフサイクルの再設計、導入先プロジェクトの AGENTS.md への docs 構造・decision 説明の必須化、source-of-truth priority の順序自体の変更
    content: |-
      - **対象外**: 工程全体の完了認定、検討深度・網羅範囲の自動採点、全未知要求の発見保証、全会話記録・会話URLの保存、外部AIへの自動送信、第二の正規原本、テーマと Issue の一対一必須対応、未知の秘密情報の完全自動発見、独立したテーマ履歴DB・深度採点器・作業分解管理制度の新設、専用の再編コマンド・再編モードの新設、全案件への恒久的な旧新対応表の保存義務、独立した識別子履歴データベース・受領履歴データベースの新設、停滞の検知・自動回復の実行基盤側への組み込み（実行基盤側の責務）、検証の権威の序列および監督再検証の要求条件の列挙（監督側の運用知識として ADF の操作契約に入れない）、新しい公開コマンド・恒久的な台帳・報告様式の新設、decision 成果物のライフサイクルの再設計、導入先プロジェクトの AGENTS.md への docs 構造・decision 説明の必須化、source-of-truth priority の順序自体の変更
  - id: ACT-REQ-038
    artifact: req
    operation: update
    target: REQ-061
    target_area: "REQ-061-043"
    source_items: ["AG-004"]
    oldText: |-
      case-ready は STEP-7 で draft / RU 削除に加え、設計PR merge 完結後の設計側 worktree・ローカル設計系ブランチの削除（agentdev-git-worktree の worktree 削除手順・squash merge 後の条件付き -D 判定を含むローカルブランチ削除手順に従う）を実行し、削除失敗時は警告表示して停止すること
    newText: |-
      case-ready は draft / RU 削除と同期確認の工程で draft / RU 削除に加え、設計PR merge 完結後の設計側 worktree・ローカル設計系ブランチの削除（agentdev-git-worktree の worktree 削除手順・squash merge 後の条件付き -D 判定を含むローカルブランチ削除手順に従う）を実行し、削除失敗時は警告表示して停止すること
    content: |-
      | REQ-061-043 | case-ready は draft / RU 削除と同期確認の工程で draft / RU 削除に加え、設計PR merge 完結後の設計側 worktree・ローカル設計系ブランチの削除（agentdev-git-worktree の worktree 削除手順・squash merge 後の条件付き -D 判定を含むローカルブランチ削除手順に従う）を実行し、削除失敗時は警告表示して停止すること |


conflict_resolutions:
  - id: CR-001
    conflict: |-
      REQ-004-065 の行修正は RU-0362（ISP REQ-20）と RU-0366（INT-06）の両方が対象に挙げる。
    resolution: |-
      RU-0362 が主担当として行修正を行い、RU-0366 は従属する（RU-0362「要件化の方向」の明示）。RU-0366 側の変更は ACT-REQ-018 の確定後に当該行の現行文言へ合わせる。
  - id: CR-002
    conflict: |-
      docs/requirements/REQ-034.md は RU-0376（REQ-034-007）と同一ファイルを編集対象とする。
    resolution: |-
      対象行（-050/-024 と -007）が重ならず、各編集の oldText の一意性は互いに影響しないため、両 RU は同一 Definition 変更にまとめず各自で進める。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0362
    target_req: REQ-034
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0362
    target_req: REQ-008
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0362
    target_req: REQ-061
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0362
    target_req: REQ-048
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
  - ou_id: OU-005
    source_ru: RU-0362
    target_req: REQ-010
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 5
    issue_policy: single
  - ou_id: OU-006
    source_ru: RU-0362
    target_req: REQ-009
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 6
    issue_policy: single
  - ou_id: OU-007
    source_ru: RU-0362
    target_req: REQ-004
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 7
    issue_policy: single
  - ou_id: OU-008
    source_ru: RU-0362
    target_req: REQ-021
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 8
    issue_policy: single
  - ou_id: OU-009
    source_ru: RU-0362
    target_req: REQ-118
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 9
    issue_policy: single
  - ou_id: OU-010
    source_ru: RU-0362
    target_req: REQ-111
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 10
    issue_policy: single
  - ou_id: OU-011
    source_ru: RU-0362
    target_req: REQ-110
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 11
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      docs/requirements/REQ-034.md の REQ-034-050 行を読み、ACT-REQ-001 の content と逐語一致することを確認する。git grep -n -E "5本以内|10秒以上" -- docs/requirements/REQ-034.md を実行する。docs/designs/commands/case-auto/references/parallel-orchestration.md に同時5本以内と10秒以上の規定が残ることを確認する。
    pass_criteria: |-
      REQ-034-050 行が content と逐語一致すること。git grep が 0 件であること。Design の数値規定が残ること。
      反例条件: REQ-034-050 行以外の文言が変わる。Design から数値規定が消える。
  - id: TS-002
    target_item: AG-002
    verification: |-
      REQ-034-024 行を読み、ACT-REQ-002 の content と逐語一致することを確認する。git grep -n -F "30〜50" -- docs/requirements/REQ-034.md を実行する。docs/designs/workflows/references/delegation-types-and-constraints.md に委譲粒度の目安の規定が残ることを確認する。
    pass_criteria: |-
      REQ-034-024 行が content と逐語一致すること。git grep が 0 件であること。Design の規定が残ること。
      反例条件: REQ-034-024 行の残りの文言（1 課題・1 小モジュール、複数課題・複数モジュールを扱わせない）が変わる。
  - id: TS-003
    target_item: AG-003
    verification: |-
      REQ-008-051・053・054・055・056 行を読み、ACT-REQ-003〜007 の content と逐語一致することを確認する。git grep -n -E "generation_actor|agreement_confirmed_at|generation_stage|logical_key|ISO 8601|既存最大番号|既存7値|sources\[\]\.(type|path)|source_type: chat" -- docs/requirements/REQ-008.md を実行する。docs/designs/responsibilities/artifact-contracts.md の「RU アーティファクト契約（session由来RU）」節が識別フィールド・7値・時刻規則・採番・論理URI・必須フィールド表を保持することを確認する。
    pass_criteria: |-
      5 行が各 content と逐語一致すること。git grep が 0 件であること。Design の節が上記の全規定を保持すること。
      反例条件: 行 ID が変わる。Design に同じ規定がないまま REQ から詳細が除かれる。
  - id: TS-004
    target_item: AG-004
    verification: |-
      REQ-061-051・052・053・055・043 行を読み、ACT-REQ-008〜011・038 の content と逐語一致することを確認する。git grep -n -E "condition_a\.warnings|detection_unavailable|STEP-7|removalPaths|skippedPaths|step の detail" -- docs/requirements/REQ-061.md を実行する。
    pass_criteria: |-
      5 行が各 content と逐語一致すること。git grep が 0 件であること（ACT-REQ-038 を取下げた場合は REQ-061-043 行の STEP-7 の 1 件のみ）。
      反例条件: 編集対象 5 行にフィールド名・工程番号が残る。REQ-061-040 や REQ-061-054 など対象外の行が変わる。
  - id: TS-005
    target_item: AG-005
    verification: |-
      docs/requirements/REQ-048.md の H2 見出し一覧（^## ）を確認する。git grep -n -F "実行観測手順" -- docs/requirements/REQ-048.md と git grep -n -F "実行観測手順（リポジトリ側）" -- docs src を実行する。全量整合性チェック（docs-check）と traceability check（bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .）を実行する。Q3=3a の場合、scripts/self/observability/collect-opencode-metrics.ts のヘッダーコメントに比較の規律と REQ-048-007 との近似関係の記述があることを確認する。
    pass_criteria: |-
      H2 見出しが 目的・要件・適用範囲 の 3 つであること。REQ-048.md の git grep が 0 件であること。ファイルが「適用範囲」節の対象外箇条書きの最終行と改行 1 個で終わること。docs・src に当該節への参照が 0 件であること。docs-check と traceability check が REQ-048 起因の fail を報告しないこと。Q3=3a の場合、ヘッダーコメントに追記があること。
      反例条件: 節の一部（指標定義表やコマンド例）が残る。REQ-048 の要件行が変わる。
  - id: TS-006
    target_item: AG-006
    verification: |-
      REQ-010-087・090 行を読み、ACT-REQ-013・014 の content と逐語一致することを確認する。git grep -n -E "使い回さない|第N節" -- docs/requirements/REQ-010.md を実行する。docs/designs/integrity/integrity-engine-plugin-architecture.md の差分実行と対象指定実行の規則選択の規定と、IR-078 named-reference-resolution の定義が残ることを確認する。
    pass_criteria: |-
      2 行が各 content と逐語一致すること。git grep が 0 件であること。Design と IR-078 の規定が残ること。
      反例条件: REQ-010-087 の「登録順序と glob 添字に依存しない」、REQ-010-090 の「解決先が複数ある参照を違反として検出」まで除去される。
  - id: TS-007
    target_item: AG-007
    verification: |-
      Definition 適用 commit における docs/requirements/REQ-009.md の差分（git log -1 -p -- docs/requirements/REQ-009.md）を確認し、変更行が REQ-009-053 と REQ-009-054 の 2 行のみであることを確認する。REQ-009-044 行と docs/designs/local/install-script-usability.md :239 の引用が一致することを確認する。
    pass_criteria: |-
      REQ-009-044 行に差分がないこと。差分行が 053・054 の 2 行のみであること。
      反例条件: REQ-009-044 行が変わる、または Design の引用が REQ-009-044 の文言と一致しなくなる。
  - id: TS-008
    target_item: AG-008
    verification: |-
      REQ-009-053・054 行を読み、ACT-REQ-015・016 の content と逐語一致することを確認する。git grep -n -E "入力検証 dry-run|validate-input" -- docs/requirements/REQ-009.md を実行する。docs/designs/local/install-script-usability.md に --validate-input と入力検証 dry-run 相当の規定が残ることを確認する。
    pass_criteria: |-
      2 行が各 content と逐語一致すること。git grep が 0 件であること（REQ-009-042 の「dry-run/check/apply の3モード」は対象外）。Design の規定が残ること。
      反例条件: REQ-009-053 の「検証方法を Design が定める」の規定が除かれる。
  - id: TS-009
    target_item: AG-009
    verification: |-
      REQ-004-053 行を読み、ACT-REQ-017 の content と逐語一致することを確認する。git grep -n -E "過去の要件分割|SPLIT 後" -- docs/requirements/REQ-004.md を実行する。
    pass_criteria: |-
      行が content と逐語一致すること。git grep が 0 件であること。「（case-open 実行契約 REQ の該当行、REQ-017-002）」が残ること。
      反例条件: REQ-004-053 の他の規定が変わる。
  - id: TS-010
    target_item: AG-010
    verification: |-
      REQ-004-065 行を読み、ACT-REQ-018 の content と逐語一致することを確認する。git grep -n -E "expected_old_count|draft-generation\.md" -- docs/requirements/REQ-004.md を実行する。git ls-files に draft-generation.md が存在しないことと、src/common/skills/agentdev-workflow-req-define/references/steps-draft.md の「決定的な局所組立・検査」節に oldText 転記規約があることを確認する。
    pass_criteria: |-
      行が content と逐語一致すること。git grep が 0 件であること。steps-draft.md の規約が残ること。
      反例条件: 組立検査と適用前照合（REQ-004-061）の同一文面の規定が除かれる。
  - id: TS-011
    target_item: AG-011
    verification: |-
      REQ-004-076 行を読み、ACT-REQ-019 の content と逐語一致することを確認する。git grep -n -F "IR-044" -- docs/requirements/REQ-004.md を実行する。docs/designs/integrity/rules/IR-044-req-spec-boundary-violation-detection.md の title が「REQ/Design 境界違反検出」であることを確認する。
    pass_criteria: |-
      行が content と逐語一致すること。git grep が 0 件であること。
      反例条件: REQ-004-076 の事前走査の実施とガイダンス適用の規定が変わる。
  - id: TS-012
    target_item: AG-012
    verification: |-
      REQ-021-031 行を読み、ACT-REQ-020 の content と逐語一致することを確認する。当該行に「棚卸し」「旧要件行」「現行規約下」が残らないことを確認する。traceability check を実行し、REQ-021-031 の design・verification coverage が変更前と同じであることを確認する。
    pass_criteria: |-
      行が content と逐語一致し、行 ID が REQ-021-031 のままであること。当該行の経緯ラベルと作業指示が 0 件であること。coverage が変わらないこと。
      反例条件: 行 ID が変わる、または completeness 2層の判定不変の規定が除かれる。
  - id: TS-013
    target_item: AG-013
    verification: |-
      REQ-118-001〜009 行を読み、ACT-REQ-021〜029 の content と逐語一致することを確認する。git grep -n -E "（AG-00[1-9]" -- docs/requirements/REQ-118.md を実行する。Definition 適用 commit における docs/requirements/REQ-118.md の差分（git log -1 -p -- docs/requirements/REQ-118.md）を確認する。
    pass_criteria: |-
      9 行が各 content と逐語一致すること。git grep が 0 件であること。差分が 9 行で、各差分は行末のラベル除去のみであること。「（REQ-118-011）」が 2 箇所残ること。
      反例条件: 行の本文が変わる。差分行が 9 行以外である。
  - id: TS-014
    target_item: AG-014
    verification: |-
      docs/requirements/REQ-111.md の適用範囲の対象外行を読み、ACT-REQ-030 の content と逐語一致することを確認する（Q5 の回答で ACT-REQ-030 の文言が変わる場合は更新後の content と照合する）。git grep -n -E "B15|TS-012" -- docs/requirements/REQ-111.md を実行する。
    pass_criteria: |-
      行が content と逐語一致すること。git grep が 0 件であること。
      反例条件: 対象外行の他の規定（新4操作への Local 適用義務、REQ-009/109 の証明義務）が変わる。
  - id: TS-015
    target_item: AG-015
    verification: |-
      REQ-110「受け入れ条件対応」の TS-001〜005 行を読み、ACT-REQ-031〜035 の content と逐語一致することを確認する。git grep -n -E "test\.ts" -- docs/requirements/REQ-110.md を実行する。traceability/agentdev-phase-domain-state.yaml と traceability/agentdev-phase-theme-collaboration.yaml が存在し、verification 宣言を持つことを確認する。
    pass_criteria: |-
      5 行が各 content と逐語一致すること。git grep が 0 件であること。5 行が「対応関係は … の verification 宣言が所有する」を保持すること。sidecar が存在すること。
      反例条件: sidecar へのポインタが除かれる。TS-006〜014 行が変わる。
  - id: TS-016
    target_item: AG-016
    verification: |-
      docs/requirements/REQ-110.md の適用範囲の「- **対象**:」行と「- **対象外**:」行を読み、ACT-REQ-036・037 の content と逐語一致することを確認する。git grep -n -E "対象へ追記|対象外へ追記" -- docs/requirements/REQ-110.md を実行する。Definition 適用 commit における docs/requirements/REQ-110.md の差分（git log -1 -p -- docs/requirements/REQ-110.md）で適用範囲節の差分が 2 行の変更と 5 行の削除であることを確認する。適用前に ACT-REQ-036・037 を含む DefinitionEdit が prepare_definition_pr.ts --validate-input の行構造事前確認に合格することを確認する。
    pass_criteria: |-
      2 行が各 content と逐語一致すること。git grep が 0 件であること。適用範囲節が 対象・対象外 の 2 行で終わること。対象 3 項目と対象外 2 項目の文言が元の追記行の本文と一致すること（「への参照の追記」は「への参照」）。行構造事前確認に合格すること。
      反例条件: 追記行の一部が残る。既存の対象・対象外の項目が変わる。

realization_actions:
  - id: RA-001
    concern: "REQ-048 観測手順節の残差（比較の規律と REQ-048-007 との近似関係）の移設"
    responsibility: "case-run の実行担当が scripts/self/observability/collect-opencode-metrics.ts のヘッダーコメントへ、比較前後で期間と母集団を一致させ報告 JSON の population・since・until・sessions を母集団明示として記録する規律と、六指標が REQ-048-007 の評価項目の測定可能近似であることを追記する（Q3=3a の場合。3b の場合は RA-001 を削除する）。"
    ownership_hints:
      - "scripts/self/observability/collect-opencode-metrics.ts"
      - "docs/requirements/REQ-048.md"
    intent: "REQ-048 の三区分への復帰後も、観測の比較規律を使用方法と指標定義の唯一の所有者（script ヘッダー）から読めるようにする。"
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0362
    source_item: REQ-01
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-034-050 の数値を Design への参照へ置き換え（AG-001）、notes の REQ-034-024 の目安の数値を除去する（AG-002）。Design は既に数値を単一所有するため Design の変更は行わない。
    evidence:
      path: docs/requirements/REQ-034.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0362
    source_item: REQ-02
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-008-051/053/054/055/056 のスキーマ詳細を Design の「RU アーティファクト契約（session由来RU）」への参照へ置き換える（AG-003）。Design は全詳細を既に所有する。
    evidence:
      path: docs/requirements/REQ-008.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0362
    source_item: REQ-03
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-061-051/052/053/055 のフィールド名・工程番号・接頭辞一覧を状態の表現へ置き換え、同一種の所見である REQ-061-043 の工程番号を主題表現へ置き換える（AG-004。043 は ISP REQ-03 の列挙行の外のため取下げ可）。
    evidence:
      path: docs/requirements/REQ-061.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0362
    source_item: REQ-04
    disposition: covered
    reason_code: pending_user_confirmation
    reason: |-
      REQ-048 の非標準節を取り除き三区分へ復帰させる（AG-005）。本文の所有先は script ヘッダーと REQ-048-005/007/016 が既に確定しており、残差の移設先のみ Q3 で確定する。
    evidence:
      path: docs/requirements/REQ-048.md
      section: 実行観測手順（リポジトリ側）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0362
    source_item: REQ-09
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-010-087/090 の検出ロジックを除去する（AG-006）。Design と IR-078 がロジックを所有する。
    evidence:
      path: docs/requirements/REQ-010.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0362
    source_item: REQ-10
    disposition: covered
    reason_code: pending_user_confirmation
    reason: |-
      REQ-009-044 は安定契約（公開入口）として維持し（AG-007、Q1-1）、REQ-009-053/054 の検証方法と CLI フラグを除去する（AG-008）。
    evidence:
      path: docs/requirements/REQ-009.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0362
    source_item: REQ-11
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-004-053 の作業履歴の括弧書きを除去する（AG-009）。
    evidence:
      path: docs/requirements/REQ-004.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0362
    source_item: REQ-12
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-004-076 の IR-044 の層跨ぎ参照を規則の主題による参照へ置き換える（AG-011）。
    evidence:
      path: docs/requirements/REQ-004.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0362
    source_item: REQ-15
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-110 適用範囲の追記残差 5 行を本節へ統合して消込む（AG-016）。
    evidence:
      path: docs/requirements/REQ-110.md
      section: 適用範囲
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0362
    source_item: REQ-16
    disposition: covered
    reason_code: pending_user_confirmation
    reason: |-
      REQ-021-031 を状態の表現へ縮小する（AG-012、Q2）。
    evidence:
      path: docs/requirements/REQ-021.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0362
    source_item: REQ-20
    disposition: covered
    reason_code: pending_user_confirmation
    reason: |-
      REQ-004-065 のフィールド名を照合の意味へ置き換え（AG-010、Q1-2）、同じ行の不存在ファイル参照を修正する。RU-0366 は従属（CR-001）。
    evidence:
      path: docs/requirements/REQ-004.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0362
    source_item: REQ-21
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      REQ-118-001〜009 のバッチラベル 9 箇所を除去する（AG-013）。目的節の歴史叙述は対象外のため Q4 で取扱いを確認する。
    evidence:
      path: docs/requirements/REQ-118.md
      section: 要件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_ru: RU-0362
    source_item: REQ-24
    disposition: covered
    reason_code: pending_user_confirmation
    reason: |-
      REQ-111 の B15／TS-012 を主題記述へ言い換える（AG-014、Q5）。
    evidence:
      path: docs/requirements/REQ-111.md
      section: 適用範囲
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_ru: RU-0362
    source_item: REQ-25
    disposition: covered
    reason_code: pending_user_confirmation
    reason: |-
      REQ-110 TS-001〜005 を所在ポインタ形式へ整形する（AG-015、Q1-3）。
    evidence:
      path: docs/requirements/REQ-110.md
      section: 受け入れ条件対応
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action: "ACT-REQ-001"
    target_file: "docs/requirements/REQ-034.md"
    target_content_sha256: "e264184414ee0c95e9761e81f682ae4a68f731b978cb8d5110a4c0f9da852cb8"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 70
    execution_conditions:
      operation: "replace"
      old_text_sha256: "33ac00f893c44f6e814107f8a8a6e76a066d7cf693816cbdf862aa73cf9bbc98"
      new_text_sha256: "ece54a470b259fc93916ad72424733ead3809ba9064a258490766d83ba12b98b"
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
    executed_at: "2026-12-28T19:09:38.796Z"
  - action: "ACT-REQ-002"
    target_file: "docs/requirements/REQ-034.md"
    target_content_sha256: "e264184414ee0c95e9761e81f682ae4a68f731b978cb8d5110a4c0f9da852cb8"
    check_scope:
      heading: "## 要件"
      start_line: 15
      end_line: 70
    execution_conditions:
      operation: "replace"
      old_text_sha256: "3679b6ee69b17665bd0e7d710ccc186521dcce1b38081d03d4d7f872e2ce67b5"
      new_text_sha256: "78ae7cae3b1ae1818b5227dfec6cd7ca85cde7af7c7b1be403fad7b89177b316"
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
    executed_at: "2026-12-28T19:09:38.884Z"
  - action: "ACT-REQ-003"
    target_file: "docs/requirements/REQ-008.md"
    target_content_sha256: "69cd71f26a6fa3f77e0278b2dd7cc6cc90015626020e41686fdf0b109078a4ca"
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 80
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6e4d99e5d052a246885bfed90a00bfb9ccb15c24b617f50ddd676b777e187a5a"
      new_text_sha256: "baacec76bb09b0554239935f65a2d06701aaeb58578c2f388f4c925dc113f89c"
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
    executed_at: "2026-12-28T19:09:38.976Z"
  - action: "ACT-REQ-004"
    target_file: "docs/requirements/REQ-008.md"
    target_content_sha256: "69cd71f26a6fa3f77e0278b2dd7cc6cc90015626020e41686fdf0b109078a4ca"
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 80
    execution_conditions:
      operation: "replace"
      old_text_sha256: "ade6c6b09d5aff8ebf63e6e9898a23d85fc8185d59795fb53571789b7f7d6c78"
      new_text_sha256: "c683c07d4be3c21b9bd4b3c1385f7cd4893ad799641bab33d2d249fd82aca80c"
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
    executed_at: "2026-12-28T19:09:39.065Z"
  - action: "ACT-REQ-005"
    target_file: "docs/requirements/REQ-008.md"
    target_content_sha256: "69cd71f26a6fa3f77e0278b2dd7cc6cc90015626020e41686fdf0b109078a4ca"
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 80
    execution_conditions:
      operation: "replace"
      old_text_sha256: "dbff6fc47d8d1d21689c6ec6a86bd0c596d667168991eba8e300f4c830d702f3"
      new_text_sha256: "4b1f45e3ac6a36d26ea2ce9246aa0997f3d30f19583f094aa7904fd0bce647fa"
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
    executed_at: "2026-12-28T19:09:39.146Z"
  - action: "ACT-REQ-006"
    target_file: "docs/requirements/REQ-008.md"
    target_content_sha256: "69cd71f26a6fa3f77e0278b2dd7cc6cc90015626020e41686fdf0b109078a4ca"
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 80
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d9ba1cadf4fed44663a616abe5c866e29cfede88f8bb8076b5115e32bc4235ab"
      new_text_sha256: "8c63184776822c4ab4722beca0817f0d4945c3467eb4ce36468780f3c9cfa261"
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
    executed_at: "2026-12-28T19:09:39.239Z"
  - action: "ACT-REQ-007"
    target_file: "docs/requirements/REQ-008.md"
    target_content_sha256: "69cd71f26a6fa3f77e0278b2dd7cc6cc90015626020e41686fdf0b109078a4ca"
    check_scope:
      heading: "## 要件"
      start_line: 14
      end_line: 80
    execution_conditions:
      operation: "replace"
      old_text_sha256: "aff135b69333d620c0cc2e1d77f94965dcd4c70aa977a566debf3174891c1faf"
      new_text_sha256: "9ee476662d7d7dd758b3329a86e90c3862b93d92ab36e63069bd75f459611b01"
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
    executed_at: "2026-12-28T19:09:39.329Z"
  - action: "ACT-REQ-008"
    target_file: "docs/requirements/REQ-061.md"
    target_content_sha256: "2dc1c24fbab5bf0dad22e592ded41a9ba2bd4e436693d59b203ec84fe2139824"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7cd627ec6fe0e7a9e2ee2a0a260cd743eb51a384da16d356f1fe77f0d0cf935d"
      new_text_sha256: "21fec64065365fee6e1967183e6ef6a6dabeb46f2b2f2ba1aa9a4cf8222fb257"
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
    executed_at: "2026-12-28T19:09:39.405Z"
  - action: "ACT-REQ-009"
    target_file: "docs/requirements/REQ-061.md"
    target_content_sha256: "2dc1c24fbab5bf0dad22e592ded41a9ba2bd4e436693d59b203ec84fe2139824"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b6678805aec6a4fe0419d9e73c7d1a24a9d92603ed92d672d7434d5a58147b2e"
      new_text_sha256: "ec94d5577820f39645bfe8ac10d7cea0d3fd79c65a764315470e3e641abe8e6f"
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
    executed_at: "2026-12-28T19:09:39.482Z"
  - action: "ACT-REQ-010"
    target_file: "docs/requirements/REQ-061.md"
    target_content_sha256: "2dc1c24fbab5bf0dad22e592ded41a9ba2bd4e436693d59b203ec84fe2139824"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "016e55ffc7681d07bb136cdafb27f5594bc2f3d7dcd8d91427879b16427073e1"
      new_text_sha256: "6440da9c110bb8953db9c2d5e92e6b73bea585bef19683e41b1e3d6f700eafce"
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
    executed_at: "2026-12-28T19:09:39.558Z"
  - action: "ACT-REQ-011"
    target_file: "docs/requirements/REQ-061.md"
    target_content_sha256: "2dc1c24fbab5bf0dad22e592ded41a9ba2bd4e436693d59b203ec84fe2139824"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a65c78220ebac09a48e7c0e81170da682c72fe8e2beda89933c26b58dc481d6a"
      new_text_sha256: "37129cd3dbd227a6df67dd9769577b3378b62dcd750787ab03a0aaf77da3f59f"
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
    executed_at: "2026-12-28T19:09:39.630Z"
  - action: "ACT-REQ-012"
    target_file: "docs/requirements/REQ-048.md"
    target_content_sha256: "b56f63eac6c5725ca2d947935b57a56e9110d60beedc70863d8cc872fe703afe"
    check_scope:
      heading: "## 実行観測手順（リポジトリ側）"
      start_line: 59
      end_line: 84
    execution_conditions:
      operation: "replace"
      old_text_sha256: "007f2b2aa4e12c5635e2666a573294e77e495008f0ff394de60922e8a14eac2e"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
      changed_lines_count: 24
      added: 0
      removed: 24
    executed_at: "2026-12-28T19:09:39.709Z"
  - action: "ACT-REQ-013"
    target_file: "docs/requirements/REQ-010.md"
    target_content_sha256: "091092e003bff3115f1d06ef1744a929835b8204ae844f37ac552ab2a9fb42a0"
    check_scope:
      heading: "## 要件"
      start_line: 17
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "827006ea4d8661c9039b80ac3ee4cf5c3cc7c9a3838d87786ac6f4d80beec769"
      new_text_sha256: "278d86c5c134922eed1740336dbb2e3efa7cf14a2eae45ee67d7f4121a27218a"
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
    executed_at: "2026-12-28T19:09:39.784Z"
  - action: "ACT-REQ-014"
    target_file: "docs/requirements/REQ-010.md"
    target_content_sha256: "091092e003bff3115f1d06ef1744a929835b8204ae844f37ac552ab2a9fb42a0"
    check_scope:
      heading: "## 要件"
      start_line: 17
      end_line: 55
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d7f14be28a02f3b0b79497e1dbb47ecba614a4dbadd277a45506a3e2fe56c6b2"
      new_text_sha256: "b176549f150454da2db8d17af3162002da0f19e4f3c9a628414113e986157cdc"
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
    executed_at: "2026-12-28T19:09:39.858Z"
  - action: "ACT-REQ-015"
    target_file: "docs/requirements/REQ-009.md"
    target_content_sha256: "c1a715fc6d91432bc3fd68b746a86e4dd7c5433e5913c5d284f54baae8b443d3"
    check_scope:
      heading: "## 要件"
      start_line: 18
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "772f442d9cdb548ab0520ed42a80b64b4e5a14a4626e49595a0a67546b38d860"
      new_text_sha256: "76594abd346f503e3cfd78ccafa78a358a1378968788cc9c8591a322b3dce6a6"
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
    executed_at: "2026-12-28T19:09:39.941Z"
  - action: "ACT-REQ-016"
    target_file: "docs/requirements/REQ-009.md"
    target_content_sha256: "c1a715fc6d91432bc3fd68b746a86e4dd7c5433e5913c5d284f54baae8b443d3"
    check_scope:
      heading: "## 要件"
      start_line: 18
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "8118f45c63734c74df79296450119852fbaf0272a2c73a3ed5064a03435a7242"
      new_text_sha256: "fa010986a256bef6d81264728fd628740d4ada79a105d7a1ceeaa4ff581ca0b1"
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
    executed_at: "2026-12-28T19:09:40.017Z"
  - action: "ACT-REQ-017"
    target_file: "docs/requirements/REQ-004.md"
    target_content_sha256: "2bf1f0561d90d1949df36e974ac3f430ec4d63f9a93ce32dc29212902033481d"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 93
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4dafea301230261973b60ac13f9b917e485574cc30c4d6b8395777d4ce8c3270"
      new_text_sha256: "584ae87e4f8a70ace641927304d6e48acfa4ac5c2bf52bf0f6406c7bbf46fb21"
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
    executed_at: "2026-12-28T19:09:40.094Z"
  - action: "ACT-REQ-018"
    target_file: "docs/requirements/REQ-004.md"
    target_content_sha256: "2bf1f0561d90d1949df36e974ac3f430ec4d63f9a93ce32dc29212902033481d"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 93
    execution_conditions:
      operation: "replace"
      old_text_sha256: "a9be08ab7c5576b76f537b788c1870e0c015e627bd6a21c6c969c90f97c1c7cf"
      new_text_sha256: "f06427586bbf953cbcb81702b3b42ec291b82e98a5252c8037cc1117ad46dccf"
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
    executed_at: "2026-12-28T19:09:40.162Z"
  - action: "ACT-REQ-019"
    target_file: "docs/requirements/REQ-004.md"
    target_content_sha256: "2bf1f0561d90d1949df36e974ac3f430ec4d63f9a93ce32dc29212902033481d"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 93
    execution_conditions:
      operation: "replace"
      old_text_sha256: "e1ae73ba754c91ea2c142f28384d1b1edb7acb6bb6e8466804f79b1bbb470dfb"
      new_text_sha256: "58f1811d3553eaaa2f29bb80b33fb058555a6dd1ed388e68b2852f851ab833e3"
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
    executed_at: "2026-12-28T19:09:40.241Z"
  - action: "ACT-REQ-020"
    target_file: "docs/requirements/REQ-021.md"
    target_content_sha256: "1c5e49ce4d8cc6acbb95dadd65ee27925e7ab3961fa26e76158a6b631d43800a"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 44
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c482fbbdb03899342cf87df3799bf59d142561302cf050e261a8c95f0df4ffb4"
      new_text_sha256: "c3902087d58aac9c2244af192db2fe9eda747bdd9c58be9e6d54d881b61ac13b"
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
    executed_at: "2026-12-28T19:09:40.312Z"
  - action: "ACT-REQ-021"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "71317031d2dd645a65ef6a15e104e3fab87afb6a3549836407d023938a1ce6a9"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:40.384Z"
  - action: "ACT-REQ-022"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "fa39e9ac6bc5dbc58339d5c155fe356a0f400c0a7a800f9dd96eaf68b0223a24"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:40.452Z"
  - action: "ACT-REQ-023"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b15d53e46c87d5f5785c09937785bde4c34e92bc234bf4abe73813c99c2041ce"
      new_text_sha256: "93367131b040196e0fec22b02d42de0fdafffd2d1acd20a2a0d71998b493a9d7"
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
    executed_at: "2026-12-28T19:09:40.529Z"
  - action: "ACT-REQ-024"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "da3f0c2c4f0e41b91956d7412aef811dd77080c783026f8c077b0f54ef7130fa"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:40.605Z"
  - action: "ACT-REQ-025"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "eabe2e91c72aa06c4b8260d889c9dadb34484cb4229692914f965180f2eccdf4"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:40.711Z"
  - action: "ACT-REQ-026"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "e570584a670432691a4812ade81c158e1cb6cc31a6aac01cc2973a75880c0e72"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:40.791Z"
  - action: "ACT-REQ-027"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c5c00deaa660b7eb97e6f81f3b0aa9f889d129f9c158df71307df5ff650eb05b"
      new_text_sha256: "9805a0ba97b1a83efa29ec15f9cb9ff7fdba1f26fc7b51a3c79f5ac18901d590"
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
    executed_at: "2026-12-28T19:09:40.878Z"
  - action: "ACT-REQ-028"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "29a31e23959865e1f02203a1c74879fa27daa621e9fc3b554307ef9dd172b005"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:40.948Z"
  - action: "ACT-REQ-029"
    target_file: "docs/requirements/REQ-118.md"
    target_content_sha256: "f4a6b0be98da7e4b73a3d6086ba6168f25149d83f8dc69cb7f0ccf530ea7a156"
    check_scope:
      heading: "## 要件"
      start_line: 13
      end_line: 28
    execution_conditions:
      operation: "replace"
      old_text_sha256: "041727702df20d48dbf8246c03d63df4a1f4ef53dded44af3f1fa71c085370b0"
      new_text_sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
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
    executed_at: "2026-12-28T19:09:41.061Z"
  - action: "ACT-REQ-030"
    target_file: "docs/requirements/REQ-111.md"
    target_content_sha256: "830e9525c8b36bdcbdcb8d6cec29229b92dee85a1188a77995c185abddb1f1cb"
    check_scope:
      heading: "## 適用範囲"
      start_line: 50
      end_line: 54
    execution_conditions:
      operation: "replace"
      old_text_sha256: "2bd5412342353d1b32e085db754f66ecd5d1d6cb91e012fb95b347c8c5f6c13f"
      new_text_sha256: "b4180385238730e59951835a9170c63efe712682642fd7dc2312d2e860cef125"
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
    executed_at: "2026-12-28T19:09:41.147Z"
  - action: "ACT-REQ-031"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 受け入れ条件対応"
      start_line: 58
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7d80437073ab8474a822343dc10b45499226b907e2f7af147c35734b5eb12bd0"
      new_text_sha256: "91cdd401fa27f6b4670b6d84106285c98fb45015de5a527b3901199d6c25fa2f"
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
    executed_at: "2026-12-28T19:09:41.227Z"
  - action: "ACT-REQ-032"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 受け入れ条件対応"
      start_line: 58
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "d514aba7638ca79a792e66c59976f513866e868334245fceda53a0506fea45ce"
      new_text_sha256: "d059fdaeb8744ebf3fd5318d83731e7001e8e927e37f1b7a0415a5b6729931d4"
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
    executed_at: "2026-12-28T19:09:41.300Z"
  - action: "ACT-REQ-033"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 受け入れ条件対応"
      start_line: 58
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "68f339b3c33e6c4e5fecdbf4259f2ea1d4643216caa3a360884d59be2e0afb2f"
      new_text_sha256: "d059fdaeb8744ebf3fd5318d83731e7001e8e927e37f1b7a0415a5b6729931d4"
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
    executed_at: "2026-12-28T19:09:41.373Z"
  - action: "ACT-REQ-034"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 受け入れ条件対応"
      start_line: 58
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "81b97efeb5ce753dd8c1de96ebe82d758bbd2beb599223fb48e9a03b6935cfc3"
      new_text_sha256: "d059fdaeb8744ebf3fd5318d83731e7001e8e927e37f1b7a0415a5b6729931d4"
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
    executed_at: "2026-12-28T19:09:41.450Z"
  - action: "ACT-REQ-035"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 受け入れ条件対応"
      start_line: 58
      end_line: 78
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4fa885dd5b1b736f753e388ae1cae3ba73c2bdf626250ed4b5720cf0f94cb03e"
      new_text_sha256: "d059fdaeb8744ebf3fd5318d83731e7001e8e927e37f1b7a0415a5b6729931d4"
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
    executed_at: "2026-12-28T19:09:41.520Z"
  - action: "ACT-REQ-036"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 適用範囲"
      start_line: 79
      end_line: 88
    execution_conditions:
      operation: "replace"
      old_text_sha256: "1c02700f905675c234b09e47f7e26bfaf75b2db2a6cdb48c89c4336f498c8051"
      new_text_sha256: "2b575db2f74d2772db20e70c987d4e2961cbcfddee427506bf78520980feceb6"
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
    executed_at: "2026-12-28T19:09:41.600Z"
  - action: "ACT-REQ-037"
    target_file: "docs/requirements/REQ-110.md"
    target_content_sha256: "4af76debf066a790bd839bc05639522d5f45f080cd647023fb3e9a051e2d5e11"
    check_scope:
      heading: "## 適用範囲"
      start_line: 79
      end_line: 88
    execution_conditions:
      operation: "replace"
      old_text_sha256: "3355350f7205c337136d2487c497564642bd29a73e28616cf7327941109ddbbb"
      new_text_sha256: "89847311c823b6d145995104307f1cfef8d7fe26953349872f519e25540757e2"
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
      added: 1
      removed: 6
    executed_at: "2026-12-28T19:09:41.689Z"
  - action: "ACT-REQ-038"
    target_file: "docs/requirements/REQ-061.md"
    target_content_sha256: "2dc1c24fbab5bf0dad22e592ded41a9ba2bd4e436693d59b203ec84fe2139824"
    check_scope:
      heading: "## 要件"
      start_line: 16
      end_line: 75
    execution_conditions:
      operation: "replace"
      old_text_sha256: "1795b50580c1aa19cf0c277246537802c4fde46a2c2605ad59e5a95c61777937"
      new_text_sha256: "678127560e666f5e635bf1d75608b122be1cf525b9fe42b1cc433fbbd83b6f04"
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
    executed_at: "2026-12-28T19:09:41.761Z"


case_open_hints:
  epic_needed: true
  decomposition:
    - |-
      OU-001〜OU-011 は対象 REQ ファイルごとの独立した docs 編集で、変更対象ファイルの重なりはない（OU-007 は REQ-004 の 3 行、OU-009 は REQ-118 の 9 行、OU-011 は REQ-110 の 8 編集を同一 OU に含む）。全 OU が同一 Wave で実行できる。
    - |-
      Definition 編集は ACT-REQ-001〜038 の oldText / newText から DefinitionEdit を組み立てる（全 38 編集が oldText と newText を持つ。ACT-REQ-012 の oldText は直前の空行・見出し行・本文 24 行を含む節全体で newText は空）。oldText は行特定装飾を含まない部分文面で、ファイル内で一意である。同一ファイル内の編集は互いに独立で、適用順に依存しない（ACT-REQ-036 と 037 は「適用範囲」節の隣接行を扱うが、oldText は互いの変更部分を含まない）。
    - |-
      停止理由（Q1〜Q5）が解消されるまで case-open は起動しない。回答で ACT-REQ-018・020・030・031〜035 と RA-001 が変わる場合は当該 ACT・RA のみを更新する。
  wave_hints:
    - |-
      Wave 1: OU-001〜OU-011（依存なし）。
    - |-
      行 ID の増減がないため traceability 宣言と policy.yaml の追随は不要。traceability check の missing-implementation 36・missing-verification 27 は本 Case では変化しない。
```

# summary

## 対象と処分

| 入力項目 | 対象 | 処分 | 合意項目 |
|---|---|---|---|
| REQ-01 | REQ-034-050 | 数値を Design が定める上限・間隔への参照へ置換（ID 不変） | AG-001 |
| REQ-01 notes | REQ-034-024 | 目安のターン数を除去（ID 不変。単独で取り下げ可） | AG-002 |
| REQ-02 | REQ-008-051/053/054/055/056 | スキーマ詳細を Design「RU アーティファクト契約（session由来RU）」への参照へ置換 | AG-003 |
| REQ-03 | REQ-061-051/052/053/055（+ 同種の REQ-061-043） | フィールド名・STEP-7・接頭辞一覧を状態の表現へ置換 | AG-004 |
| REQ-04 | REQ-048 非標準節 | 節を取り除き三区分へ復帰。残差の移設先は Q3 | AG-005 |
| REQ-09 | REQ-010-087/090 | 検出ロジックを除去（Design・IR-078 が所有） | AG-006 |
| REQ-10 | REQ-009-044 | 安定契約（公開入口）として維持（Q1-1） | AG-007 |
| REQ-10 | REQ-009-053/054 | 検証方法・CLI フラグの括弧書きを除去 | AG-008 |
| REQ-11 | REQ-004-053 | 作業履歴の括弧書きと移行文脈（SPLIT 後は）を除去 | AG-009 |
| REQ-20 | REQ-004-065 | フィールド名を照合の意味へ置換（Q1-2）。不存在ファイル参照を所有 skill による参照へ修正 | AG-010 |
| REQ-12 | REQ-004-076 | IR-044 の参照を規則の主題へ置換 | AG-011 |
| REQ-16 | REQ-021-031 | 状態の表現へ縮小（Q2。ID 不変） | AG-012 |
| REQ-21 | REQ-118-001〜009 | バッチラベル 9 箇所を除去 | AG-013 |
| REQ-24 | REQ-111 対象外 | B15／TS-012 を主題記述へ言い換え（Q5） | AG-014 |
| REQ-25 | REQ-110 TS-001〜005 | テストファイル名を skill 所有宣言へ、sidecar ポインタは維持（Q1-3） | AG-015 |
| REQ-15 | REQ-110 適用範囲 | 追記残差 5 行を対象・対象外へ統合して除去 | AG-016 |
| - | REQ-118 目的節・REQ-118-009 | 本 RU の対象外。履歴叙述の取扱いを Q4 で確認 | - |

## 検証の現状（main 5f917562e 時点）

- 組立検査（assemble-draft-section.ts の dry-run）: ACT-REQ-001〜038 の 38 編集は pre 3 検査・post 3 検査すべて ok（assembly_evidence 38 件）。ACT-REQ-012 は draft-data に節全体（直前の空行・見出し行・本文 24 行。コード囲みを含む）の oldText と空の newText を載せるが、組立検査は見出しを保持する契約のため節本文のみを対象とし、見出し行と直前の空行を含む oldText の一意性は case-open の適用前照合で確認する。ACT-REQ-036 の oldText は「- **対象**:」行末から次行の行頭「- **対象外**: 」まで、ACT-REQ-037 の oldText は「- **対象外**:」行末から追記行 5 行までを含む（いずれも行追加系の連結形状を避ける形式）。
- case-open の入力検証専用経路（prepare_definition_pr.ts --validate-input。副作用なし）に ACT-REQ-001〜038 の DefinitionEdit（stagePaths 11 件、traceabilityReqIds 29 件）を通し、入力検証・行構造事前確認・gate 引数契約・ゲート実行体の存在確認に合格した（ok: true、sideEffects: none）。
- Design 所有の事前確認: REQ-034 の数値（parallel-orchestration.md、delegation-types-and-constraints.md）、REQ-008 のスキーマ（artifact-contracts.md「RU アーティファクト契約（session由来RU）」）、REQ-061 の接頭辞一覧（case-ready.md の draft 内部 ID 残存報告の設計）と STEP-7（agentdev-workflow-case-ready の SKILL.md）、REQ-010 の検出ロジック（integrity-engine-plugin-architecture.md、IR-078）、REQ-009 の --validate-input（install-script-usability.md）は Design 側に存在する。draft-generation.md は追跡ツリーに存在しない。
- traceability check（bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root .）は main 5f917562e 時点で pass 10 / fail 2、missing-implementation 36、missing-verification 27、missing-design 0。main の追跡ツリーを一時領域へ展開したコピーに ACT-REQ-001〜038 を適用して再実行し、12 種類の判定と欠落 ID 集合、fail 2 件の内容が適用前と同一であることを確認した（行 ID の増減がないため）。編集対象の行 ID はいずれも欠落集合に含まれない。design coverage は REQ-008-053〜056、REQ-009-044、REQ-004-053 が policy の design.optional 登録で 0 件（本 Case で変更しない）。
- 全量整合性チェック（repo-agentdev-integrity の cli.ts --json の全量実行）を同じコピーの適用前後で実行し、いずれも ok 24・violations 0・warnings 0・errors 0（23 ルール、走査 1,111 ファイル）で結果が同一であることを確認した（タイムスタンプを除く）。コピーは git archive の展開（.git を持たない）のため、未追跡検査が動くように一時的な git index（コミットなし）を付けて実行した。
- 検出事項の存在確認: 14 件すべてが main に存在し、行番号は ISP の記載と一致する。docs・src に REQ-048 当該節への参照はない。

## 後続工程への引き継ぎ

- Q1〜Q5 の回答が得られるまで draft は draft のままとし、回答後に AG-005・007・010・012・014・015 と対応する ACT・RA を更新して saved へ進める。
- RU-0366（INT-06）は ACT-REQ-018 の確定後に REQ-004-065 の現行文言へ合わせる（CR-001）。RU-0371・RU-0376 は REQ-021-031 と REQ-034-007 を参照する（C-01、CR-002）。
- 本 RU での申し送ぎ（対象外の所見）: REQ-118 目的節 :10 の再編の経緯と承認記録、REQ-118-009 の撤去作業の指示文（Q4）。REQ-124-008 も IR-044 を番号で引用する。REQ-021-032 と traceability/policy.yaml:10-11 の「旧要件行」の用語（C-01）。REQ-008-053〜056 の design coverage 0 件（design.optional 登録のまま。covers 宣言の追加は本 RU の対象外）。REQ-110 の「対象へ追記」残差は、過去の Definition 保存で artifact_actions の content が適用範囲へ逐語追記された名残と推察される（未確認）。配布物（case-open / case-ready の適用経路）の改善要否は本 RU では判断しない。
- Decision は新規に必要ない（既存規則の適用であり、新しい規則や構造の決定を含まない）。RU の切り出しは行わない。
