---
draft_type: req_draft
topic_slug: design-ownership-single-source-repair
status: draft
created_at: 2026-12-29T11:56:00+09:00
source_rus: [RU-0363]
---


# draft-data

```yaml
# RU-0363（Design の所有・単一原本・文書構造基準の修復）の要件ドラフト下書き。
# status は draft（利用者判断 Q1・Q2 が未解決のため saved へ進まない）。回答で変わり得る項目は AG-007 の受理基準、
# ACT-DESIGN-015〜019 の受理基準と対象集合、Q2-1 の回答で追加する ACT-DESIGN-020（document-model.md の基準明確化）、
# およびこれらに対応する OU-009〜014・TS-007・TS-008・RD-006・case_open_hints である。stop_reasons に記載する。
# AG-008（分割基準は references/ 分離済みの文書の本体にも適用される）は既存の合意（DEC-072:14・:19、REQ-125-011）から
# 確定した解釈であり、質問ではない。
# それ以外の合意項目（AG-001〜AG-006、ACT-DESIGN-001〜014）は、既存の契約（POL-epic-tracking-single-writer、DEC-039、
# REQ-035、REQ-101、workflow-skill-model の名前参照規定、REQ-125-015、DEC-053、agentdev-adopted-conventions /
# agentdev-traceability の各 SKILL.md と scripts、gate-levels.md、REQ-133-006）と Design・配布物の現行の所有内容から
# 一意に定まる行編集であり、assemble-draft-section による組立検査（assembly_evidence）を全編集で通過している。
# REQ・Decision の新規作成と更新は行わない。src/ の変更は 0 件（RU-0365 と重ならない）。
# 本ドラフトは RU の切り出しを行わず、配布物の振る舞いを変える改善を要件としないため agentdev_handoff は記録しない。
work_type: docs_chore

# 対象 Design 14 ファイル（行編集 8 ファイル 14 編集、分割・簡約化 5 ファイル、基準明確化 1 ファイル〔Q2-1 待ち〕）のため large。
scale: large

summary: >-
  RU-0363 の検出事項 6 件（DESIGN-01/02/03/11/13/18）を既存の契約と実在する実装に照らした Design 修正として処理する。
  DESIGN-01 は case-run.md の準備フェーズに残留する親 Epic ステータス更新の副弾を削除し、Epic Issue 本文の書き込みを
  case-close の per-Epic 単一書き手に限定する契約へ整合させる。DESIGN-02 は停止理由分類の単一原本を
  case-auto/references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節とし、case-auto.md の単一原本宣言を
  参照へ付け替え、配布 Skill が名前で参照する結合見出し節から同節への参照を補う（両見出しは維持）。
  DESIGN-03 は rule-ownership.md の行数上限 2 行を REQ-125-015 の「上限は設けない」へ現行化し、存在しない REQ-002-022〜024 と
  無関係な REQ-002-037 の引用を除去する（行番号は維持）。DESIGN-11 は「後続の実装 Design」への委譲を、実装が稼働中の
  Capability Skill へ言い換える。付け替え先は 2 系統で、採用規約の機械的解決器は agentdev-adopted-conventions、
  隣接工程間対応（links）の機械解決は agentdev-traceability が所有し、後者は「宣言と保存は adopted-conventions Design」という
  adopted-conventions.md:30 と矛盾する所有宣言も同時に修正する。新規 Design・Decision は作らない。
  DESIGN-13 は第 3 層（査読時観点）の担当 doc-writing skill（v2:REQ-0140）を行削除せず gate-levels.md:13 と同一の
  「各リポジトリの textlint 運用＋ inspect 系診断」へ付け替え、節名は 5 箇所の名前参照のため維持する。
  DESIGN-18 は 20 KB 超の 5 ファイル（custom-tool-contracts、distribution-boundary、install-script-usability、
  multi-host-canonical-model、INDEX.md）を references/ 分割または簡約化の対象とし、対応宣言・相対リンク・sidecar パスの
  不変条件を課す。分割基準は references/ 分離済みの文書の本体にも適用されると確定した（AG-008。DEC-072 の丸読み抑制の意図）。
  対象を RU 指名の 5 ファイルに限定するか 20 KB 超の全 16 件に広げるか（Q1）と、20 KB の位置づけ（目安か必須か）・単位・
  INDEX.md への適用（Q2）を利用者判断待ちとして保持する。
  重要変更（Design の所有・担当の付け替え、単一書き手契約への整合、5 ファイルの分割方針）は、ドラフトの確定保存（review 反映後の
  保存と git コミット）より前に利用者へ通知した。

auto_gate:
  auto_ready: false
  unresolved_questions:
    - |-
      Q1 DESIGN-18 の対象範囲。RU は 5 ファイルを指名するが、docs/designs 配下の UTF-8 バイト数が 20 KB を超える Design 文書はほかに 11 ファイルある。
      事実（現行 main f4bd421da の実測）: RU 指名 5 ファイルは custom-tool-contracts.md 41127 B、distribution-boundary.md 38979 B、INDEX.md 29673 B、install-script-usability.md 24486 B、multi-host-canonical-model.md 21754 B。
      20480 B 基準の超過はほかに workflow-skill-model.md 36098 B、case-auto.md 35826 B、case-run.md 33323 B、case-close.md 28127 B、req-define.md 28109 B、case-ready.md 27972 B、case-auto/references/parallel-orchestration.md 27715 B、local-case-file.md 23951 B、rule-ownership.md 20903 B、skills/agentdev-traceability.md 20820 B、case-close/references/close-procedures.md 20573 B の 11 件（計 16 件）。
      20000 B 基準ではさらに integrity/targeted-docs-guard-implementation.md 20218 B が加わる（計 17 件）。なお case-run.md と case-auto.md は 250 行を超え（268 行・276 行）、command Design の総行数 250 行以内の規定（quality-specs.md:28-29）の対象でもある。11 件のうち case-run.md・case-auto.md・rule-ownership.md・agentdev-traceability.md は本 RU が行編集するファイルでもある。
      選択肢:
        1a RU 指名の 5 ファイルのみを本 RU の対象とし、残る 11 ファイルは本ドラフトに含めない【推奨】。RU の統合理由は所有・単一原本の修復と文書構造基準の修復を同一バッチとして扱うことであり、5 ファイルで基準の適用例が揃う。残る 11 件は後続の inspect 診断または別 RU で扱い、Q2 で基準が明確になってから対象を確定できる。ACT-DESIGN-015〜019 はそのまま確定する。
        1b 20 KB 超の全 16 件を本 RU に含める。ACT を 11 ファイル分追加し、OU を 11 件追加する。command Design 5 件は 250 行規則との同時対応になり、本 RU が行編集する 4 ファイルは同一 Definition 変更での編集と分割が重なり、RU-0364 が編集する case-run.md・case-auto.md の別行との同一 Definition 変更が増える。
        1c RU 指名の 5 ファイルで本 RU を進め、残る 11 ファイルを別 RU として切り出す。切り出し先は Design 文書の分割であり配布物の改善ではないため agentdev_handoff は付与しない。
    - |-
      Q2 DESIGN-18 の基準の明確化。document-model.md:245「20 KB を超える大型設計文書は単一トピック単位の references/ サブファイル等へ分割し、探索入口となる索引は軽量な INDEX.md へ統一する」。RU が指摘する「等」の解釈（references 分離済みでも本体が超過する場合の適用）は既存の合意から確定した（AG-008。DEC-072:14 の丸読み抑制の意図と :19 の決定。RU 指名の 5 ファイルはいずれも自身の references/ サブファイルを持たないため、5 ファイルでは解釈の別肢が結果を変えない）。既存の合意から定まらない次の 3 点を利用者判断に委ねる。回答により AG-007 の受理基準、ACT-DESIGN-015〜020、OU-009〜014、TS-007・TS-008、RD-006 を更新する。
      2-1 20 KB の位置づけ。
        2-1a 目安とする【推奨】。Decision の変更は不要。ACT-DESIGN-020 として document-model.md:245 に、20 KB が目安であり、成立条件は単一トピック単位の構成と索引経由の部分参照（REQ-125-011）である旨と、本体（親ファイル）のバイト数で判定し references/ 分離済みでも本体が超える場合はさらに分割する旨（AG-008）を明記する。根拠: REQ-128-003 は統合先として「20 KB を超える統合先」を容認し（REQ-128.md:20）、Design 文書のバイト数・行数の上限の設定とそれを検証する恒久テスト・検査器の追加は REQ-128 の対象外である（REQ-128.md:27、DEC-080 の準用の利用者承認）。
        2-1b 数値基準を廃止する。DEC-072:19 の修正を伴う Decision 変更（ACT-DEC の新設）と document-model.md:245 の書き換えが必要で、承認手続きを要する。
        2-1c 20 KB を上限とする。新規の恒久検査を要し、Design 文書のバイト数・行数の上限設定とそれを検証する恒久テスト・検査器の追加が REQ-128 の対象外であること（REQ-128.md:27、DEC-080 の準用の利用者承認）に抵触する。なお Design 文書には 250 行以内の数値規則（quality-specs.md:28-29）が既に存在し、Design の数値上限が一律に禁じられているわけではない。
      2-2 単位。KB を 1024 B（20 KB = 20480 B）とするか 1000 B（20000 B）とするか。【推奨】1024 B。差分は targeted-docs-guard-implementation.md 20218 B の 1 件。
      2-3 INDEX.md への数値の適用。INDEX.md は索引であり設計文書でないが（DEC-072:18 は「軽量な INDEX.md」のみを規定）、DEC-072:14 は旧索引（30KB 超の README.md）の丸読みも同じ問題として挙げる。
        2-3a INDEX.md にも 20 KB（Q2-2 で確定した単位）を適用する【推奨】。ACT-DESIGN-019 の受理基準は「各 Design 行の登録内容（Design パス、status、タイトル、責務の概要）と :54-57 の規定を保ちつつ 20480 B 以下であること」となる。
        2-3b 数値を適用せず簡約化のみを求める。ACT-DESIGN-019 の受理基準は「各 Design 行が Design パス、status、タイトル、責務の概要と references/ の言及のみを持ち、責務概要と備考欄が :52 の登録内容を超える記述を含まないこと」となる（バイト数の受理基準なし）。
  unresolved_conflicts:
    - |-
      C-02 docs/designs/INDEX.md の軽量化（ACT-DESIGN-019、OU-014）は RU-0364（INDEX 行指定の是正: DESIGN-16 :164、DESIGN-17 :24・:170、DESIGN-22 :221-223）の INDEX.md 変更の完了を待つ外部依存を残す。完了の確認条件と case-open 起動時点で未完了の場合の処理は stop_reasons に記載する。
  out_of_repo_operations: []
  stop_reasons:
    - |-
      Q1（対象範囲）の回答を得るまで ACT-DESIGN-015〜019 の対象集合を確定しない。1a の場合は ACT-DESIGN-015〜019 がそのまま確定し、1b の場合は 11 ファイル分の ACT・OU を追加する。推奨は 1a。
    - |-
      Q2（20 KB の位置づけ・単位・INDEX.md への適用）の回答を得るまで AG-007 の受理基準と ACT-DESIGN-015〜019 の受理基準を確定せず、ACT-DESIGN-020（document-model.md:245 の明記。AG-008 の解釈と Q2-1 の回答から文言を確定する）を作成しない。Q2-1 で 2-1a の場合は ACT-DESIGN-020 を追加して OU-009 を確定する。利用者が document-model.md への明記を不要と判断する場合は ACT-DESIGN-020 を作成せず OU-009 を削除し、OU-010〜014 の depends_on と wave_hints から OU-009 を除く。Q2-1 で 2-1b または 2-1c の場合は Decision または恒久検査の変更を伴うため、AG-008 と ACT-DESIGN-015〜019 の受理基準を回答に沿って再検討する。Q2-3 で 2-3b の場合は ACT-DESIGN-019 から数値基準を除く。回答後に更新する項目は AG-007・ACT-DESIGN-015〜020・RD-006・TS-007・TS-008・OU-009〜014・case_open_hints である。
    - |-
      OU-014（INDEX.md の軽量化）は RU-0364 の INDEX.md 変更の完了後に行う。完了の確認条件は .agentdev/backlog/req-units/RU-0364.md が存在しないことである（RU は case-ready 成功後に削除される）。case-open 起動時点で RU-0364.md が残存する場合は ACT-DESIGN-019 と OU-014 を本 Case から外し、RU-0364 の完了後に監督が別 RU として切り出す。

agreed_items:
  - id: AG-001
    content: |-
      docs/designs/commands/case-run.md「準備フェーズ」節の副弾「親Epicステータス更新（`agentdev-epic-tracker`）」（現行 :94）を削除する。Epic Issue 本文（実行構成表）の書き込みは case-close の per-Epic 単一書き手に限定され、case-run は読み取りのみとする既存の契約へ整合させる。
      根拠: POL-epic-tracking-single-writer の定義（src/common/skills/agentdev-authoring/references/common-policy-identifiers.md:21「親 Epic Issue 本文の実行構成表（子状態列）の書き込みは case-close の単一書き手に限定する。case-run は読み取りのみ」）、直列化単位の定義（DEC-039:38「Epic Issue 本文: per-Epic 単一書き手」）、REQ-035-001、REQ-035-007、REQ-101-014。case-close.md:198 は他コマンドの書き込みを対象外とし、case-auto.md:139 も case-auto を読み取りのみとする。case-run.md 自身も :49「case-run 単独では Issue 本文を書き換えない」、:70「Issue コメント読取のみ」と整合し、配布 Workflow Skill（agentdev-workflow-case-run/SKILL.md）に当該 STEP は存在しない。RU の挙げる REQ-031-015 と DEC-075 は単一書き手を定めないため根拠には用いない（CR-004）。
      削除は副弾 1 行のみで、:93 の親弾（worktree 作成）と :95 の副弾（worktree precondition gate）は変えない。再試行の pending 戻し（repairReady 確認後・再 dispatch 前）は POL の例外規定のまま変更しない。
  - id: AG-002
    content: |-
      停止理由分類の値域・定義・対応（対応停止条件、実行結果状態、利用者判断の要否、再開入口）の単一原本は、分類表を実体として保持する docs/designs/commands/case-auto/references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節（:133-150。:135 が単一原本を宣言）とする。
      case-auto.md「所有関係と委譲」節の「停止理由分類の値域・定義・対応（…）は本 Design「停止理由分類」節が単一原本として所有する。」（現行 :116）を、同 references 節を単一原本とする参照へ付け替える。あわせて case-auto.md:258 の結合見出し「orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類」節の「停止理由分類」弾（現行 :264）へ、単一原本が同 references 節である旨の参照を追記する。両見出し（case-auto.md:258 と references 側 :133）は改名・削除しない。
      根拠: 配布 Workflow Skill（src/common/skills/agentdev-workflow-case-auto/SKILL.md:76・:78）が名前で参照するのは case-auto Design の結合見出し節（本 Design の :258）であり、節名は名レベル参照の識別子であること（docs/designs/workflows/workflow-skill-model.md:288）。結合見出し節の本文は分類表を持たないため、:264 の追記により Skill の名前参照の到達点から分類表（references 節）へ接続する。references 側 :135 は Workflow Skill が本節を名前で参照すると記すが、節名が REQ 識別子を含むため配布物からは名指しできず、SKILL.md:76 は結合見出し節を名指す。この :135 の記述は RU DESIGN-02 の引用行（:116 ⇔ :135 の二重宣言）の範囲外であり変更しない（申し送り）。src/ は変更しない。
      対象外: case-auto.md:198「停止状態」節は停止状態の詳細の所在を列挙する参照文であり、単一原本（references 節）と Skill の実際の参照先（結合見出し節）を挙げていないが、RU DESIGN-02 の二重宣言の範囲外のため変更しない（申し送り）。
      REQ 識別子の変化: 節名の引用により case-auto.md に「REQ-034-015/108」の文字列が 2 箇所増える（節名の引用であり対応宣言ではない。case-auto.md:11-12 の REQ-034-015 の ADF-COVERS 宣言は既存）。対応宣言の集合は変わらない。
  - id: AG-003
    content: |-
      docs/designs/integrity/rule-ownership.md「ルールドメイン一覧」表の行 3（Command 行数上限）と行 4（Skill 行数上限）を、現行の原本である docs/designs/quality/quality-specs.md「文書品質ルール」節（:27「配布コマンド、SKILL.md と references/ の行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する。REQ-125-015）」）へ現行化する。行 3 の Canonical REQ を「REQ-125 (015)」へ、補足を「配布コマンドの行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する）」へ、行 4 の Canonical REQ を「REQ-125 (015)」へ、補足を「SKILL.md と references/ の行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する）」へ置き換える。行番号 3・4、ドメイン名、表の列構造は変えず、他行（RU-0364 が対象とする :21、:49、:68-76 を含む）に触れない。
      根拠: REQ-125-015（docs/requirements/REQ-125.md:29。配布対象の Markdown のコンテキスト予算を数値上限によらず維持し、行数とサイズの数値上限を検査する統制を新設しないこと）、DEC-080 決定 1-2。除去する引用のうち REQ-002-022・023・024 は現行 REQ-002 に存在せず、REQ-002-037 は実在するが 9 層所有モデル（成果物種別の原本所有者。artifact-responsibilities.md:14）の行で行数上限と無関係である。コマンド Design 文書の総行数 250 行以内の規定（quality-specs.md:28-29）は Design 文書を対象とする別規則であり、配布コマンドを対象とする行 3 には含めない。表は既に欠番を残す運用（:59-60 の 20→23、:71-72 の 34→36）で、再採番の先例がない。
      REQ 識別子の変化: 行 3 は「REQ-002 (022-024)」の 3 件を除去し「REQ-125 (015)」の 1 件を追加、行 4 は「REQ-002 (037)」の 1 件を除去し「REQ-125 (015)」の 1 件を追加（前後で 4 件→2 件、REQ-125-015 の引用が 2 件増え、REQ-002 系の引用が 4 件減る）。rule-ownership.md の ADF-COVERS 宣言（:8 REQ-047-013、:9 REQ-010-068 の 2 行）は変更しないため、対応宣言の集合は変わらない。
  - id: AG-004
    content: |-
      「採用規約の機械的解決器の実装面は後続の実装 Design へ委譲する」の委譲先を、実装が稼働中の Capability Skill `agentdev-adopted-conventions` へ付け替える。docs/designs/foundations/adopted-conventions.md の H1 直下の位置づけ文（現行 :11）と「責務境界」表の「採用規約機構の実装面（機械的解決器） | 後続の実装 Design」行（現行 :106）を、同スキルが機械的解決器を所有し resolve / evaluate script CLI を公開操作契約とする旨の参照へ置き換える。新規の実装 Design と Decision は作成しない。
      根拠: 同スキルの SKILL.md「責務境界」節（:81-82。規範は採用規約機構 Design、機械的解決器とその利用知識は本スキルが所有）と「公開操作契約（スクリプト一覧）」節（:57-66）、実装の実在（src/common/skills/agentdev-adopted-conventions/scripts/src/resolve.ts・evaluate.ts）、設計内容と根拠はプロジェクトが認める適切な成果物から確認できればよく独立 Design 文書を一律必須としないこと（DEC-053:35-36）、工程・成果物の意味と責務を実装方式から独立して定めること（DEC-053:30）。解決の 3 経路の構造（採用宣言あり→採用規約、なし→移行期デフォルト、読取不能→判断留保。adopted-conventions.md:61-63、:78）と判定規則 2 条（:90-99）は Design 側が、basis の値列挙（adopted / transition-default / unresolvable）は agentdev-adopted-conventions の SKILL.md:62（resolve.ts の出力契約）が既に所有し、Design が所有する構造と Skill が所有する実装の分担は維持される。CLI を公開操作契約として参照する既存の Design は case-run.md:164、case-auto/references/finite-execution.md:35、req-define/references/req-impact-determination.md:48。
      対象外: adopted-conventions.md:30（対象外節）と「責務境界」表 :109-111 の「ADF v5 … Decision と後続 Design」（隣接工程間対応・追跡、有限実行、移行の境界）は別主題の前方参照であり本項では変更しない。
  - id: AG-005
    content: |-
      採用された隣接工程間対応（links）の機械解決の実装面は標準配布スキル `agentdev-traceability` が所有する。「後続の実装 Design」「採用規約機構」への委譲記述を現実へ言い換える。付け替え先は agentdev-adopted-conventions ではない（同スキルは採用済み工程の工程間関係 processRelations の解決のみを持ち〔agentdev-adopted-conventions の SKILL.md:62〕、隣接工程間対応の実装を持たない）。対象は次の 4 箇所である。
      (1) docs/designs/foundations/traceability-model.md「標準関係の構造」節の「採用された隣接工程間対応」弾（現行 :60）。「宣言と保存は採用規約機構（adopted-conventions Design「宣言と保存」節）が所有し」は、adopted-conventions.md:30 が隣接工程間対応を対象外とする旨と矛盾し、同「宣言と保存」節（:48）は採用規約の宣言・保存を扱う。このため文全体を「宣言と保存は covers 対応関係と同じ sidecar・inline declaration で行い（物理形式は REQ-107 適用範囲の対象外とする）、機械解決の実装面は標準配布スキル `agentdev-traceability` が所有する（SKILL.md「隣接工程間対応（links）」節・「Scripts」節）」へ置き換える。
      (2) docs/designs/skills/agentdev-traceability.md「対応関係データの取得と正規化」節（現行 :28）。参照する節名「標準関係の構造（v5 語義）」を現行の見出し「標準関係の構造」へ合わせ、隣接工程間対応（links）も sidecar の links 宣言と inline 宣言から解決し機械解決の実装面を本 skill が所有する旨へ置き換え、「本 skill の現行解決対象は covers 対応関係である」を除く。
      (3) 同「check」節（現行 :85）。「機械解決の実装面が確定するまで、本項目は covers 対応関係の参照整合として解決する」を、現行実装である「宣言の形式・方向の不正と参照先の不存在を検出し、宣言の不在は不合格に計上しない」へ置き換える。
      (4) 同「対象外」節（現行 :140）。「宣言・保存・機械解決の実装面（採用規約機構と後続の実装 Design が所有する）」を、現行の対象外である「完全性検査（links 宣言の不在は不合格に計上しない）」へ置き換える。
      根拠: agentdev-traceability の SKILL.md（:8 covers と links を対象とする 6 能力、:25-32「隣接工程間対応（links）」節、:53-58「links 宣言」節、:62-66「Scripts」「公開操作契約（スクリプト一覧）」節）、実装の実在（scripts/src/links.ts、scripts/lib/links.ts、scripts/lib/check.ts の malformed-links・dangling-links、scripts/README.md「check の12種検査」節）、語義の原本が traceability-model Design「標準関係の構造」節であること（agentdev-traceability の SKILL.md:32、lib/links.ts:1-5。物理形式は適用範囲の対象外で、宣言形式は機械解決の実装面）、保存方式（sidecar と inline）の所有が skills/agentdev-traceability.md であること（traceability-model.md:148）。(3) は RU の引用行外だが、(2) を修正して残すと同一文書内で矛盾するため同一処分とする。src/ は変更しない。
  - id: AG-006
    content: |-
      整合性検査の第 3 層（査読時観点）の担当は、行の削除ではなく実在する担当への付け替えにより解消する。担当の文言は、配布スキル側の現行規定（src/common/skills/repo-agentdev-integrity/references/gate-levels.md:13「各リポジトリの textlint 運用（文章表層品質）＋ inspect 系診断（文意品質）」）と同一とする。
      docs/designs/integrity/integrity-contracts.md「3層検出構造の責務分担（REQ-010-008, REQ-003-008）」節の「査読時観点」行（現行 :189）の担当「doc-writing skill（v2:REQ-0140）」を付け替え、検出形式を「textlint の検出結果、inspect 系診断の finding、査読コメント」へ更新する。同節末尾の振り分け文（現行 :192）の「文書品質の査読は doc-writing skill へ」を「文書品質の査読は査読時観点の担当（各リポジトリの textlint 運用と inspect 系診断）へ」へ置き換える。同一の死んだ所有者を保持する docs/designs/integrity/docs-spec-rebuild-integrity.md「責務分担（決定論的 vs 意味的診断）」節の「査読時観点」行（現行 :28）も同一の担当へ付け替える。
      節名「3層検出構造の責務分担（REQ-010-008, REQ-003-008）」は 5 箇所から名前で参照されるため維持する（docs-spec-rebuild-integrity.md:22、integrity/references/docs-check-scope.md:85、integrity/references/catalog-rule-notes.md:16、responsibilities/req-impact-map.md:106、gate-levels.md:5）。
      根拠: agentdev-doc-writing skill は実体がなく（src/common/skills/ 配下にディレクトリが存在しない。docs/reports/req-053-textlint-wave5-final-verification.md:128 に退役の記録）、v2:REQ-0140 は旧世代の参照であること。検査の責務分担を定める Design の該当節が機械的検出と意味診断の現行の分担と一致すること（REQ-133-006、REQ-036-008）。docs-spec-rebuild-integrity.md:28 を残すと同要件の受理条件が未充足のまま残るため同一処分とする。
      対象外: 「査読時観点」行の検出対象（文書種別責務、要件性、文意品質、粒度）は inspect 系診断の診断カテゴリが担う文意品質の観点であり（agentdev-workflow-inspect-docs の references/cross-diagnostic-criteria.md:85「REQ・Design 境界違反、REQ 粒度過小」、:26「REQ 粒度過小」、references/req-structure-criteria.md:197 の文書種別 Design の配置基準）、新担当の「inspect 系診断（文意品質）」に含まれるため変えない。第 2 層行（現行 :188「inspect-skills（REQ-036）」）は本項では変更しない。
      REQ 識別子の変化: integrity-contracts.md から旧世代参照「v2:REQ-0140」が 1 件減る（対応宣言ではない）。対応宣言の集合は変わらない。
  - id: AG-007
    content: |-
      docs/designs/foundations/document-model.md「大型設計文書の分割と INDEX.md 探索入口（REQ-125-011）」節（:245）の分割基準に従い、RU が指名する次の 5 ファイルを対象とする（バイト数は現行 main f4bd421da の UTF-8 実測）。RU 指名以外の 20 KB 超ファイルは Q1 の回答まで含めない。
      - docs/designs/responsibilities/custom-tool-contracts.md（41127 B、ADF-COVERS 9 行）
      - docs/designs/integrity/distribution-boundary.md（38979 B、ADF-COVERS 7 行）
      - docs/designs/local/install-script-usability.md（24486 B、ADF-COVERS 5 行）
      - docs/designs/foundations/multi-host-canonical-model.md（21754 B、ADF-COVERS 4 行）
      - docs/designs/INDEX.md（29673 B、ADF-COVERS 4 行）
      いずれも自身の references/ サブファイルを持たない（docs/designs/**/references/ 配下に親をこれらのファイルとする親コメントはない）。
      各 Design 文書（INDEX.md を除く 4 ファイル）は、本文を単一トピック単位の references/ サブファイル（docs/designs/<domain>/references/<topic>.md。基盤ドメインの references/ は document-model.md:68 の規定による。local/references/ は未設置のため新設する）へ分離し、本体を要求・契約の骨格へ縮小する。新設 references/ ファイルは frontmatter（title / status / created / updated。status は分離元の Design と同一の値）と親 Design への親コメントを持つ（docs/designs/commands/case-run/references/traceability-usage.md:1-8 の慣行。references/ 配下は IR-070 の Design frontmatter 検査の対象外〔IR-070-design-frontmatter-required-keys.md:19・:45〕であるため、frontmatter は本変更の要件として課す）。INDEX.md の親 Design 行の備考欄で言及し独立行として登録しない（INDEX.md:57）。INDEX.md は索引であり references/ 分割の対象外とし、各 Design 行の責務概要・備考欄の簡約化によって軽量化する（INDEX.md:52 の登録内容〔Design パス、status、タイトル、責務の概要〕と :54-57 の docs-check 突合・references/ 規定は維持する）。INDEX.md の軽量化は RU-0364 の INDEX.md 変更の完了後に行う（CR-002）。
      不変条件（全 5 ファイル共通）: (a) 分離の前後で、対象 Design とその references/ 配下の文書群が宣言する要件行と役割の対応の集合に減少がないこと（REQ-128-004。統合・削除した文書の宣言はその設計記述の現存先が引き継ぐ）。(b) docs/designs 配下の相対リンクが解決すること（REQ-127-001）。分離で移動した節への参照を現行の所在へ付け替えること（REQ-128-005）。(c) 分離を機に設計記述の意味を変えないこと（REQ-127-003 の準用。本文の削除・要約・書き換えを行わない）。(d) sidecar（traceability/*.yaml）が参照する親 Design のパスを変えないこと。(e) 全量整合性検査（docs-check、トレーサビリティ check）の検出結果に変更起因の増分がないこと。トレーサビリティ check の基準点（main f4bd421da、`bun src/check.ts --root <repo>`）は pass 10 / fail 2、missing-implementation 36 件、missing-verification 27 件である。
      受理基準: 4 ファイルの本体（親ファイル）の UTF-8 バイト数が 20 KB 以下であること（Q2-1 で 20 KB が目安である場合も、目安は分割の発火条件であり本 RU の受理基準は対象ファイルの超過を解消することである。Q2-1 で数値基準を廃止する場合はバイト数の基準を除き、単一トピック単位の構成と索引経由の部分参照〔REQ-125-011〕を判定する。単位は Q2-2 で確定）。INDEX.md は Q2-3=2-3a の場合は同じ数値基準、2-3b の場合は「各 Design 行が Design パス、status、タイトル、責務の概要と references/ の言及のみを持ち、責務概要と備考欄が :52 の登録内容を超える記述を含まないこと」。Q1=1b の場合は対象ファイルを追加する。
  - id: AG-008
    content: |-
      document-model.md:245 の分割基準は、references/ サブファイルを既に持つ Design 文書の本体（親ファイル）が 20 KB を超える場合にも適用される。基準は丸読みの対象となる本体の UTF-8 バイト数について判定し、references/ 配下への分離済みであることは適用の免除にならない。
      根拠: 当該基準を採用した DEC-072 は「20KB 超の大型設計文書や 30KB 超の README.md の丸読み」がトークン消費の支配的要因であることを問題として挙げ（DEC-072:14）、決定 2 で「大型設計文書は単一トピック単位の references/ サブファイル等へ分割し」と定めた（DEC-072:19）。丸読みされるのは本体であるため、references/ 分離済みでも本体が 20 KB を超えるなら同じ問題が残る。REQ-125-011（大型設計文書は単一トピック単位へ分割し、索引経由で必要部分のみ参照できる構造とすること）も同じ構造を要求する。RU 指名の 5 ファイルはいずれも自身の references/ サブファイルを持たないため、5 ファイルではこの解釈の別肢が結果を変えない。
      この解釈を document-model.md:245 に明記する編集（ACT-DESIGN-020）は、20 KB の位置づけ（Q2-1）の回答とともに文言を確定する。利用者が document-model.md への明記を不要と判断する場合は document-model.md を変更しない。

artifact_actions:
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target: docs/designs/commands/case-run.md
    target_area: "### 準備フェーズ"
    source_items: ["AG-001"]
    oldText: "  - 親Epicステータス更新（`agentdev-epic-tracker`）\n"
    newText: ""
    content: |-
      「準備フェーズ」節の副弾「親Epicステータス更新（`agentdev-epic-tracker`）」（現行 :94、行頭に半角空白 2 つ）を削除する。行全体を削除するため、oldText は行頭のインデントと行末の改行を含む行全体であり（行削除であるため oldText 転記規約の行頭装飾の除外を適用しない。先行例 ACT-REQ-012 の節全体削除と同一扱い）、削除により行が 1 行減る（:93 の親弾と :95 の副弾は残る）。配布 Workflow Skill に当該 STEP は存在せず、Epic Issue 本文の書き込みは case-close の per-Epic 単一書き手に限定する契約（POL-epic-tracking-single-writer、DEC-039、REQ-035-001/007、REQ-101-014）へ整合させる。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## 所有関係と委譲"
    source_items: ["AG-002"]
    oldText: |-
      停止理由分類の値域・定義・対応（実行結果状態、利用者判断の要否、再開入口）は本 Design「停止理由分類」節が単一原本として所有する。
    newText: |-
      停止理由分類の値域・定義・対応（実行結果状態、利用者判断の要否、再開入口）の単一原本は references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節であり、本 Design 本文と Workflow Skill は分類表を複製しない。Workflow Skill が名前で参照する本 Design「orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類」節から同節を参照する。
    content: |-
      「所有関係と委譲」節（:113-120）内の単一原本宣言（現行 :116）を、分類表を実体として保持する references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節への参照へ付け替え、Workflow Skill が名前で参照する結合見出し節（:258）から同節へ参照する旨を記す。同文の前段（Workflow Skill が workflow 実装本体を所有する旨）と後段（output_contract の所有）は変えない。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target: docs/designs/commands/case-auto.md
    target_area: "## orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類"
    source_items: ["AG-002"]
    oldText: |-
      停止理由分類: 停止条件の発生時に停止理由を分類して報告する。user-decision-required は result enum の状態ではなく停止理由分類として維持する（lifecycle-state-machine 異常・例外状態と回復経路）
    newText: |-
      停止理由分類: 停止条件の発生時に停止理由を分類して報告する。値域・定義・対応（対応停止条件、実行結果状態、利用者判断の要否、再開入口）の単一原本は references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節であり、Workflow Skill（`agentdev-workflow-case-auto`）は分類値を列挙して本節を名前で参照する。user-decision-required は result enum の状態ではなく停止理由分類として維持する（lifecycle-state-machine 異常・例外状態と回復経路）
    content: |-
      結合見出し節（:258-264）の「停止理由分類」弾（現行 :264）の本文へ、単一原本が references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節である旨と Workflow Skill が分類値を列挙して本節を名前で参照する旨を追記する。oldText と newText は弾頭記号を除く弾本文である。見出し（:258）と節の冒頭文（:260）は変えない。配布 Skill（SKILL.md:76・:78）の名前参照の到達点を分類表へ接続する。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-003"]
    oldText: |-
      REQ-002 (022-024) | quality-specs.md | 100 行目標、150 行上限、200 行以内
    newText: |-
      REQ-125 (015) | quality-specs.md | 配布コマンドの行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する）
    content: |-
      「ルールドメイン一覧」表の行 3 を現行の原本（quality-specs.md「文書品質ルール」節 :27、REQ-125-015）へ現行化し、行全体を「| 3 | Command 行数上限 | REQ-125 (015) | quality-specs.md | 配布コマンドの行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する） |」とする。oldText と newText は行頭の「| 3 | Command 行数上限 | 」と行末の「 |」を除く Canonical REQ 列以降のセル列である。行番号・ドメイン名・列構造は変えない。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target: docs/designs/integrity/rule-ownership.md
    target_area: "## ルールドメイン一覧"
    source_items: ["AG-003"]
    oldText: |-
      REQ-002 (037) | quality-specs.md | 200 行超で分割候補報告
    newText: |-
      REQ-125 (015) | quality-specs.md | SKILL.md と references/ の行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する）
    content: |-
      「ルールドメイン一覧」表の行 4 を現行の原本（quality-specs.md:27、REQ-125-015）へ現行化し、行全体を「| 4 | Skill 行数上限 | REQ-125 (015) | quality-specs.md | SKILL.md と references/ の行数・UTF-8 バイト数の上限は設けない（コンテキスト予算は構造で維持する） |」とする。oldText と newText は行頭の「| 4 | Skill 行数上限 | 」と行末の「 |」を除く Canonical REQ 列以降のセル列である。ACT-DESIGN-004 と同じ表の隣接行だが、oldText は互いの変更部分を含まないため適用順に依存しない。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: adopted-conventions
    target: docs/designs/foundations/adopted-conventions.md
    target_area: "# ADF 採用規約機構（採用済み工程・成果物規約の宣言・保存・解決）"
    source_items: ["AG-004"]
    oldText: |-
      採用規約の機械的解決器の実装面は本 Design の対象外であり、後続の実装 Design へ委譲する。
    newText: |-
      採用規約の機械的解決器の実装面は本 Design の対象外であり、Capability Skill `agentdev-adopted-conventions`（SKILL.md「責務境界」節・「公開操作契約（スクリプト一覧）」節、scripts/）が所有する。同スキルの resolve / evaluate script CLI が公開操作契約であり、本 Design は同契約を名前で参照する。
    content: |-
      H1 直下の位置づけ文（現行 :11）末尾の委譲先「後続の実装 Design」を、機械的解決器を実装として所有する Capability Skill `agentdev-adopted-conventions` へ付け替え、公開操作契約（resolve / evaluate script CLI）を名前で参照する。位置づけ文の前半（本 Design が採用規約の宣言・保存・解決の機構を定める旨、REQ-104 の設計対応の所有）は変えない。
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: adopted-conventions
    target: docs/designs/foundations/adopted-conventions.md
    target_area: "## 責務境界"
    source_items: ["AG-004"]
    oldText: |-
      採用規約機構の実装面（機械的解決器） | 後続の実装 Design
    newText: |-
      採用規約機構の実装面（機械的解決器） | Capability Skill `agentdev-adopted-conventions`（SKILL.md「責務境界」節。公開操作契約は resolve / evaluate script CLI）
    content: |-
      「責務境界」表（:103-111）の「採用規約機構の実装面（機械的解決器）」行（現行 :106）の正規所有を Capability Skill `agentdev-adopted-conventions` へ付け替える。oldText と newText は行頭と行末の「|」を除くセル列である。表の他行（:105、:107-111）と対象外節（:25-30）は変えない。
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: traceability-model
    target: docs/designs/foundations/traceability-model.md
    target_area: "## 標準関係の構造"
    source_items: ["AG-005"]
    oldText: |-
      宣言と保存は採用規約機構（adopted-conventions Design「宣言と保存」節）が所有し、物理形式は REQ-107 適用範囲の対象外とする。機械解決の実装面は後続の実装 Design が所有する
    newText: |-
      宣言と保存は covers 対応関係と同じ sidecar・inline declaration で行い（物理形式は REQ-107 適用範囲の対象外とする）、機械解決の実装面は標準配布スキル `agentdev-traceability` が所有する（SKILL.md「隣接工程間対応（links）」節・「Scripts」節）
    content: |-
      「標準関係の構造」節の「採用された隣接工程間対応」弾（現行 :60）の所有宣言を現実へ合わせる。「宣言と保存は adopted-conventions Design「宣言と保存」節が所有し」は adopted-conventions.md:30（隣接工程間対応は対象外）と矛盾するため、covers と同じ sidecar・inline declaration による宣言と保存（保存方式の所有は skills/agentdev-traceability.md。traceability-model.md:148）へ改め、機械解決の実装面を標準配布スキル `agentdev-traceability` へ付け替える。弾の前半（語義の定義、REQ-107-001）は変えない。
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-traceability
    target: docs/designs/skills/agentdev-traceability.md
    target_area: "## 対応関係データの取得と正規化"
    source_items: ["AG-005"]
    oldText: |-
      （traceability-model Design「標準関係の構造（v5 語義）」節）。covers 対応関係は本節の sidecar・inline declaration から解決する。採用された隣接工程間対応の宣言と保存は採用規約機構（adopted-conventions Design）が所有し、機械解決の実装面は後続の実装 Design が所有するため、本 skill の現行解決対象は covers 対応関係である
    newText: |-
      （traceability-model Design「標準関係の構造」節）。covers 対応関係は本節の sidecar・inline declaration から解決する。採用された隣接工程間対応（links）も sidecar の links 宣言と inline 宣言から解決し、機械解決の実装面は本 skill が所有する（SKILL.md「隣接工程間対応（links）」節・「links 宣言」節、`scripts/src/links.ts`）
    content: |-
      「対応関係データの取得と正規化」節の初弾（現行 :28）を現行実装へ合わせる。参照先の節名を現行の見出し「標準関係の構造」へ合わせ、隣接工程間対応（links）も sidecar の links 宣言と inline 宣言から本 skill が解決する旨へ置き換え、「現行解決対象は covers 対応関係である」を除く。弾の冒頭（本 skill が解決する標準関係の語義が covers と隣接工程間対応である旨）は変えない。
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-traceability
    target: docs/designs/skills/agentdev-traceability.md
    target_area: "### check"
    source_items: ["AG-005"]
    oldText: |-
      （関係の存在と参照整合の検査。採用された隣接工程間対応の機械解決の実装面が確定するまで、本項目は covers 対応関係の参照整合として解決する）
    newText: |-
      （関係の存在と参照整合の検査。採用された隣接工程間対応は宣言の形式・方向の不正と参照先の不存在を検出し、宣言の不在は不合格に計上しない。SKILL.md「links 宣言」節、scripts/README.md「check の12種検査」節）
    content: |-
      「check」節の検査項目「隣接工程間対応を含む対応関係の参照不整合」（現行 :85）の括弧内を、現行実装（malformed-links・dangling-links を検出し、links の完全性検査は行わない）へ置き換える。ACT-DESIGN-009 と同じ文書内で矛盾が残らないよう同一処分とする（RU の引用行外）。
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: skills
      slug: agentdev-traceability
    target: docs/designs/skills/agentdev-traceability.md
    target_area: "## 対象外"
    source_items: ["AG-005"]
    oldText: |-
      採用された隣接工程間対応の宣言・保存・機械解決の実装面（採用規約機構と後続の実装 Design が所有する）
    newText: |-
      採用された隣接工程間対応の完全性検査（links 宣言の不在は不合格に計上しない。SKILL.md「隣接工程間対応（links）」節）
    content: |-
      「対象外」節の「採用された隣接工程間対応の宣言・保存・機械解決の実装面」弾（現行 :140）を、本 skill の現行の対象外である「完全性検査（links 宣言の不在は不合格に計上しない）」へ置き換える。oldText と newText は弾頭記号を除く弾本文である。宣言・保存・機械解決の実装面は本 skill が所有するため対象外ではなくなる（ACT-DESIGN-009 と整合）。
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-contracts
    target: docs/designs/integrity/integrity-contracts.md
    target_area: "## 3層検出構造の責務分担（REQ-010-008, REQ-003-008）"
    source_items: ["AG-006"]
    oldText: |-
      査読時観点 | doc-writing skill（v2:REQ-0140） | 文書種別責務、要件性、文意品質、粒度 | 査読コメント、follow-up 指摘
    newText: |-
      査読時観点 | 各リポジトリの textlint 運用（文章表層品質）＋ inspect 系診断（文意品質） | 文書種別責務、要件性、文意品質、粒度 | textlint の検出結果、inspect 系診断の finding、査読コメント
    content: |-
      3 層構造の表の「査読時観点」行（現行 :189）の担当を gate-levels.md:13 と同一の文言へ付け替え、v2:REQ-0140 への参照を除く。oldText と newText は行頭と行末の「|」を除くセル列である。検出対象（文書種別責務、要件性、文意品質、粒度）は変えず、検出形式を新しい担当の出力へ合わせる。表の他行（機械的検出、意味的診断）と節名は変えない。
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: integrity-contracts
    target: docs/designs/integrity/integrity-contracts.md
    target_area: "## 3層検出構造の責務分担（REQ-010-008, REQ-003-008）"
    source_items: ["AG-006"]
    oldText: |-
      機械的検出で偽陽性となる意味的判断は inspect-skills へ、文書品質の査読は doc-writing skill へ、それぞれ振り分ける。
    newText: |-
      機械的検出で偽陽性となる意味的判断は inspect-skills へ、文書品質の査読は査読時観点の担当（各リポジトリの textlint 運用と inspect 系診断）へ、それぞれ振り分ける。
    content: |-
      節末尾の振り分け文（現行 :192）の振り分け先「doc-writing skill」を ACT-DESIGN-012 で付け替えた担当へ合わせる。前半（意味的判断の inspect-skills への振り分け）と直前の文（各層は他層の担当を重複して実施せず）は変えない。
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: docs-spec-rebuild-integrity
    target: docs/designs/integrity/docs-spec-rebuild-integrity.md
    target_area: "### 責務分担（決定論的 vs 意味的診断）"
    source_items: ["AG-006"]
    oldText: |-
      査読時観点 | doc-writing skill | 文書品質の査読
    newText: |-
      査読時観点 | 各リポジトリの textlint 運用（文章表層品質）＋ inspect 系診断（文意品質） | 文書品質の査読
    content: |-
      「責務分担（決定論的 vs 意味的診断）」節の表の「査読時観点」行（現行 :28）の担当を ACT-DESIGN-012 と同一の文言へ付け替える。oldText と newText は行頭と行末の「|」を除くセル列である。表の他行と、節名「3層検出構造の責務分担」への言及（:22）は変えない。
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: responsibilities
      slug: custom-tool-contracts
    target: docs/designs/responsibilities/custom-tool-contracts.md
    target_area: "# Custom Tool 操作契約"
    source_items: ["AG-007"]
    content: |-
      本体（41127 B）を単一トピック単位の references/ サブファイル（docs/designs/responsibilities/references/<topic>.md）へ分離し、本体を要求・契約の骨格へ縮小する。分離候補の単位は現行の節構成（操作契約の構成要素 / 対象操作の境界（初期セット）と配下の issue_close の終了前提・pr_merge の一時的失敗の扱い・本文のファイル入出力と sha256 照合・Comment 操作の本文ファイル入出力 / ローカル版実装差し替え / 迂回防止 / v4 adapter 経由の harness 接続と配下の Codex・Antigravity の GitHub 接続）から実施者が決める。トピック境界の決定を除き、AG-007 の不変条件 (a)〜(e) と受理基準（本体 20480 B 以下〔Q2-1・Q2-2 で確定〕）に従う。9 行の ADF-COVERS 宣言は、宣言が対応する設計記述の移動先へ移し、文書群全体で対応の集合を保つ。
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: integrity
      slug: distribution-boundary
    target: docs/designs/integrity/distribution-boundary.md
    target_area: "# 配布依存境界 Design"
    source_items: ["AG-007"]
    content: |-
      本体（38979 B）を単一トピック単位の references/ サブファイル（docs/designs/integrity/references/<topic>.md）へ分離し、本体を要求・契約の骨格へ縮小する。分離候補の単位は現行の節構成（producer と distribution の意味モデル / 配布テキスト成果物の対象モデル / 配布物本文の記述規則 / 候補抽出から決定までのパイプライン / generic と template 許容 / baseline 運用の撤廃と residual 参照の処遇区分 / 共有 detector の契約 / 検査エラーの意味 / projection の分離と配下の自己ホスト投影対称性検査 / 最終 gate の契約 / 公開前検査 / 安定実装契約 / 配布物依存スキルの src 昇格と配下の昇格基準・現行の境界 / repo-local Plugin の配布除外と自己ホスト投影 / 関連 Design と実装詳細の帰属）から実施者が決める。トピック境界の決定を除き、AG-007 の不変条件 (a)〜(e) と受理基準（本体 20480 B 以下〔Q2-1・Q2-2 で確定〕）に従う。7 行の ADF-COVERS 宣言は、宣言が対応する設計記述の移動先へ移し、文書群全体で対応の集合を保つ。
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: local
      slug: install-script-usability
    target: docs/designs/local/install-script-usability.md
    target_area: "# 導入スクリプトの使いやすさ詳細"
    source_items: ["AG-007"]
    content: |-
      本体（24486 B）を単一トピック単位の references/ サブファイル（docs/designs/local/references/<topic>.md。local/references/ は未設置のため新設する）へ分離し、本体を要求・契約の骨格へ縮小する。分離候補の単位は現行の節構成（対話ウィザードと配下の scripts/install.ps1・チェックアウト未検出時のエラーメッセージ・scripts/self-sync.ps1・Codex・Antigravity の選択 / dry-run/check/apply の技術的差と配下の stale 管理投影物の廃止時クリーンアップと同期完了条件・ジャンクション状態の判定と自己修復 / install.ps1 -Mode check の検査カタログと配下の機械工程 script の実行時前提の導入時検証 / cwd 安全化と配下の停止条件・停止メッセージ形式・誤実行防止の案内メッセージ / -LocalMode の判断基準 / 上級者向けオプションと配下 / #Requires と comment-based help の両立と配下の課題・両立仕様・根拠・検証方法 / 適用範囲 / v4 adapter 境界への接続）から実施者が決める。トピック境界の決定を除き、AG-007 の不変条件 (a)〜(e) と受理基準（本体 20480 B 以下〔Q2-1・Q2-2 で確定〕）に従う。5 行の ADF-COVERS 宣言は、宣言が対応する設計記述の移動先へ移し、文書群全体で対応の集合を保つ。
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target_design:
      operation: update
      domain: foundations
      slug: multi-host-canonical-model
    target: docs/designs/foundations/multi-host-canonical-model.md
    target_area: "# マルチホスト原本モデル（共通原本とホスト別接続の分離）"
    source_items: ["AG-007"]
    content: |-
      本体（21754 B）を単一トピック単位の references/ サブファイル（docs/designs/foundations/references/<topic>.md）へ分離し、本体を要求・契約の骨格へ縮小する。超過分は 1274 B であるため、ホスト別接続の詳細（Codex・Antigravity の配布接続、バックエンド×ホスト接続構成と配下の Codex・Antigravity の GitHub 接続と保証範囲、Command 対応表）のいずれかを分離すれば足りる見込みであるが、分離単位は実施者が決める。トピック境界の決定を除き、AG-007 の不変条件 (a)〜(e) と受理基準（本体 20480 B 以下〔Q2-1・Q2-2 で確定〕）に従う。4 行の ADF-COVERS 宣言は、宣言が対応する設計記述の移動先へ移し、文書群全体で対応の集合を保つ。
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target: docs/designs/INDEX.md
    target_area: "# Design インデックス"
    source_items: ["AG-007"]
    content: |-
      INDEX.md（29673 B）は索引であり references/ 分割の対象外とする。各 Design 行の責務概要・備考欄を簡約化して軽量化する。Design パス（相対リンク）、status、タイトル、責務の概要の登録内容（:52）、docs-check の Design 突合（:54-56）、references/ の Design を親 Design 行の備考欄で言及する規定（:57）は維持する。ACT-DESIGN-015〜018 で新設する references/ ファイルの言及を親 Design 行の備考欄へ反映してから行う。RU-0364 の INDEX.md 変更（行指定の是正）の完了後に行う（CR-002）。受理基準は AG-007 と同一（Q2-3=2-3a の場合は 20480 B 以下〔Q2-1・Q2-2 で確定〕、2-3b の場合は登録内容のみを持つ簡約化）。

conflict_resolutions:
  - id: CR-001
    conflict: |-
      docs/designs/integrity/rule-ownership.md の編集は RU-0363（DESIGN-03、行 3・4）と RU-0364（DESIGN-04 :71-76、DESIGN-14 :49・:68、DESIGN-21 :21）の両方が対象に挙げる。
    resolution: |-
      対象行が重ならず、各編集の oldText は互いの変更部分を含まないため、両 RU は同一 Definition 変更にまとめず各自で進める。RU-0364 が先に適用されても ACT-DESIGN-004・005 の oldText は一意性を保つ。
  - id: CR-002
    conflict: |-
      docs/designs/INDEX.md の編集は RU-0363（軽量化、全行の簡約化）と RU-0364（INDEX 行指定の是正: DESIGN-16 :164、DESIGN-17 :24・:170、DESIGN-22 :221-223）の両方が対象に挙げる。
    resolution: |-
      本 RU の INDEX.md 軽量化（ACT-DESIGN-019、OU-014）は RU-0364 の INDEX.md 変更の完了後に行う。完了の確認条件は .agentdev/backlog/req-units/RU-0364.md が存在しないことである（RU は case-ready 成功後に削除される）。case-open 起動時点で RU-0364.md が残存する場合は ACT-DESIGN-019 と OU-014 を本 Case から外し、RU-0364 の完了後に監督が別 RU として切り出す。
  - id: CR-003
    conflict: |-
      docs/designs/commands/case-run.md（RU-0363 は :94、RU-0364 は別行）と docs/designs/foundations/document-model.md（RU-0363 は :245〔Q2-1 待ち〕、RU-0364 は :102・:172）は同一ファイルを編集対象とする。
    resolution: |-
      対象行が重ならず、各編集の oldText は互いの変更部分を含まないため、両 RU は各自で進める。
  - id: CR-004
    conflict: |-
      RU 記述の訂正（衝突ではない）。RU の DESIGN-01 の出所表記（REQ-031-015・DEC-075）は、単一書き手契約を定めていない（REQ-031-015 は case-run の単一 Issue 実行と Wave 制御の case-auto orchestration 帰属、DEC-075 は Wave 純度と並列上限）。
    resolution: |-
      単一書き手の根拠は POL-epic-tracking-single-writer の定義（common-policy-identifiers.md:21）、DEC-039:38、REQ-035-001/007、REQ-101-014 とする。削除対象（case-run.md:94）は RU の指摘どおり。
  - id: CR-005
    conflict: |-
      RU 記述の訂正（衝突ではない）。RU の DESIGN-11 は 5 箇所の委譲先を一括して agentdev-adopted-conventions の稼働中 CLI に結び付けるが、traceability 側 3 行の「機械解決」は隣接工程間対応（links）の解決であり、その実装は agentdev-traceability が所有する。agentdev-adopted-conventions は工程間関係 processRelations のみを扱う。
    resolution: |-
      付け替え先を 2 系統に分ける。adopted-conventions.md:11・:106 は agentdev-adopted-conventions（AG-004）、traceability-model.md:60 と agentdev-traceability.md:28・:85・:140 は agentdev-traceability（AG-005）とする。traceability-model.md:60 の「宣言と保存は adopted-conventions Design」という所有宣言は adopted-conventions.md:30 と矛盾するため同時に修正する。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0363
    target_design: docs/designs/commands/case-run.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0363
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0363
    target_design: docs/designs/integrity/rule-ownership.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0363
    target_design: docs/designs/foundations/adopted-conventions.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-005
    source_ru: RU-0363
    target_design: docs/designs/foundations/traceability-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-006
    source_ru: RU-0363
    target_design: docs/designs/skills/agentdev-traceability.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-007
    source_ru: RU-0363
    target_design: docs/designs/integrity/integrity-contracts.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-008
    source_ru: RU-0363
    target_design: docs/designs/integrity/docs-spec-rebuild-integrity.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-009
    source_ru: RU-0363
    target_design: docs/designs/foundations/document-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-010
    source_ru: RU-0363
    target_design: docs/designs/responsibilities/custom-tool-contracts.md
    operation: update
    scale: standard
    depends_on: ["OU-009"]
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-011
    source_ru: RU-0363
    target_design: docs/designs/integrity/distribution-boundary.md
    operation: update
    scale: standard
    depends_on: ["OU-009"]
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-012
    source_ru: RU-0363
    target_design: docs/designs/local/install-script-usability.md
    operation: update
    scale: standard
    depends_on: ["OU-009"]
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-013
    source_ru: RU-0363
    target_design: docs/designs/foundations/multi-host-canonical-model.md
    operation: update
    scale: standard
    depends_on: ["OU-009"]
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-014
    source_ru: RU-0363
    target_design: docs/designs/INDEX.md
    operation: update
    scale: standard
    depends_on: ["OU-009", "OU-010", "OU-011", "OU-012", "OU-013"]
    recommended_order: 4
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |-
      docs/designs/commands/case-run.md を読み、「準備フェーズ」節に ACT-DESIGN-001 の oldText と一致する行が残っていないことを確認する。git grep -n -F "親Epicステータス更新" -- docs/designs/commands/case-run.md を実行する。:93 の親弾と :95 の副弾が残ること、docs/designs/commands/case-close.md:198 と docs/designs/commands/case-auto.md:139 の単一書き手規定、src/common/skills/agentdev-authoring/references/common-policy-identifiers.md:21 の POL 定義が変わっていないことを確認する。
    pass_criteria: |-
      git grep が 0 件であること。準備フェーズの他の弾が変わらないこと。case-close.md・case-auto.md・POL 定義に差分がないこと。
      反例条件: case-run.md の :94 以外の行が変わる。削除によって親弾のインデントや空行構造が崩れる。src/ に差分が生じる。
  - id: TS-002
    target_item: AG-002
    verification: |-
      docs/designs/commands/case-auto.md を読み、「所有関係と委譲」節の一文と結合見出し節の「停止理由分類」弾の本文が ACT-DESIGN-002・003 の newText と逐語一致することを確認する。git grep -n -F "本 Design「停止理由分類」節が単一原本" -- docs/designs/commands/case-auto.md を実行する。case-auto.md:258 の見出しと docs/designs/commands/case-auto/references/parallel-orchestration.md の見出し「### 停止理由分類（REQ-034-015/108 拡張）」（:133）と :135 の単一原本宣言が残ること、src/common/skills/agentdev-workflow-case-auto/SKILL.md:76・:78 に差分がないことを確認する。
    pass_criteria: |-
      2 箇所が逐語一致すること（ACT-DESIGN-003 は弾頭記号を除く弾本文）。git grep が 0 件であること。両見出しと references 側の宣言が残ること。SKILL.md に差分がないこと。
      反例条件: 見出しの改名・削除により SKILL.md の名前参照が解決しなくなる。case-auto.md の他の行が変わる。
  - id: TS-003
    target_item: AG-003
    verification: |-
      docs/designs/integrity/rule-ownership.md の「ルールドメイン一覧」表の行 3・4 を読み、Canonical REQ 列と補足列が ACT-DESIGN-004・005 の newText と逐語一致し、行全体が各 content と一致することを確認する。git grep -n -E "100 行目標|150 行上限|200 行以内|200 行超で分割候補|REQ-002 \(022-024\)|REQ-002 \(037\)" -- docs/designs/integrity/rule-ownership.md を実行する。表の列数が 5 であること、行番号 3・4 が変わらないこと、:8-9 の ADF-COVERS 2 行が変わらないこと、docs/designs/quality/quality-specs.md:27 が変わらないことを確認する。
    pass_criteria: |-
      行 3・4 が逐語一致すること。git grep が 0 件であること。ADF-COVERS 宣言の集合（REQ-047-013、REQ-010-068）の前後で差分がないこと。表の列数と行番号が保たれること。
      反例条件: REQ 識別子の引用が AG-003 の記録（4 件減、REQ-125-015 が 2 件増）と異なる。他行に差分が生じる。
  - id: TS-004
    target_item: AG-004
    verification: |-
      docs/designs/foundations/adopted-conventions.md を読み、位置づけ文と「責務境界」表の 2 箇所が ACT-DESIGN-006・007 の newText と逐語一致することを確認する。git grep -n -F "後続の実装 Design" -- docs/designs/foundations/adopted-conventions.md を実行する。Test-Path で src/common/skills/agentdev-adopted-conventions/SKILL.md、scripts/src/resolve.ts、scripts/src/evaluate.ts が実在すること、SKILL.md に「責務境界」節と「公開操作契約（スクリプト一覧）」節があることを確認する。
    pass_criteria: |-
      2 箇所が逐語一致すること。git grep が 0 件であること（:30、:109-111 の「後続 Design」は別主題の前方参照として残る）。参照先のスキルの節と script が実在すること。
      反例条件: 新規の Design ファイルや Decision が作られる。SKILL.md の節名が実在しない。
  - id: TS-005
    target_item: AG-005
    verification: |-
      docs/designs/foundations/traceability-model.md と docs/designs/skills/agentdev-traceability.md を読み、4 箇所が ACT-DESIGN-008〜011 の newText と逐語一致すること（ACT-DESIGN-011 は弾頭記号を除く弾本文）を確認する。git grep -n -E "後続の実装 Design|実装面が確定するまで|標準関係の構造（v5 語義）" -- docs/designs/foundations/traceability-model.md docs/designs/skills/agentdev-traceability.md を実行する。traceability-model.md の見出し「## 標準関係の構造」が実在すること、src/common/skills/agentdev-traceability/scripts/src/links.ts と scripts/lib/links.ts が実在すること、scripts/lib/check.ts に malformed-links と dangling-links があることを確認する。
    pass_criteria: |-
      4 箇所が逐語一致すること。git grep が 0 件であること。参照先の節・script・検査項目が実在すること。traceability-model.md:60 に adopted-conventions Design への所有宣言が残らないこと。
      反例条件: agentdev-traceability.md 内に「本 skill は covers のみを解決する」という趣旨の残存がある。src/ に差分が生じる。
  - id: TS-006
    target_item: AG-006
    verification: |-
      docs/designs/integrity/integrity-contracts.md と docs/designs/integrity/docs-spec-rebuild-integrity.md を読み、3 箇所が ACT-DESIGN-012〜014 の newText と逐語一致することを確認する。git grep -n -E "doc-writing skill|v2:REQ-0140" -- docs/designs/integrity/integrity-contracts.md docs/designs/integrity/docs-spec-rebuild-integrity.md を実行する。節名「3層検出構造の責務分担（REQ-010-008, REQ-003-008）」が残ること、名前参照 5 箇所（docs-spec-rebuild-integrity.md:22、integrity/references/docs-check-scope.md:85、integrity/references/catalog-rule-notes.md:16、responsibilities/req-impact-map.md:106、src/common/skills/repo-agentdev-integrity/references/gate-levels.md:5）の解決先が変わらないこと、担当の文言が gate-levels.md:13 と同一であることを確認する。
    pass_criteria: |-
      3 箇所が逐語一致すること。git grep が 0 件であること（rule-ownership.md:68 の v2:REQ-0140 は RU-0364 の対象のため対象外）。節名が残り、名前参照が解決すること。表の列数が保たれること。
      反例条件: 節名が改名される。行が削除され表の層が 2 つになる。表の他行に差分が生じる。
  - id: TS-007
    target_item: AG-007
    verification: |-
      各対象ファイルの UTF-8 バイト数を node で実測し、4 ファイルの本体と INDEX.md が受理基準（Q1・Q2 で確定した対象集合・数値・単位。Q1 の回答で対象ファイル数が変わる場合は従う）を満たすこと、INDEX.md が受理基準の簡約化の条件を満たすことを確認する。分離の前後で ADF-COVERS 宣言を収集し（「前」は main f4bd421da から git show で対象 5 ファイルを読み、「後」は作業ツリーの親 Design と references/ 配下の文書群を読む。集計は文書群ごとの要件行 ID と役割の多重集合）、前後で差分がないことを確認する。docs/designs/**/*.md のコード囲み外の Markdown 相対リンクを node 等で列挙し、解決しないリンクが 0 件であることを確認する（REQ-127-001 の検証と同一手法）。分離で移動した節名を git grep し、docs/designs 配下に残存する参照が 0 件であることを確認する。bun でトレーサビリティ check（`bun src/check.ts --root <repo>`、cwd src/common/skills/agentdev-traceability/scripts）と docs-check の全量実行を実行し、検出結果に変更起因の増分がないこと（基準点 pass 10 / fail 2、missing-implementation 36 件、missing-verification 27 件）を確認する。新設 references/ ファイルの frontmatter（title / status / created / updated。status は分離元と同一）と親コメント、INDEX.md の親 Design 行の備考欄での言及を確認する。git diff で traceability/*.yaml に差分がないことを確認する。
    pass_criteria: |-
      4 ファイルの本体と INDEX.md が受理基準を満たすこと。文書群ごとの対応の多重集合に減少がないこと。トレーサビリティ check と docs-check に変更起因の増分がないこと。docs/designs 配下の相対リンクの解決しないものが 0 件であること。移動した節への残存参照が 0 件であること。sidecar に差分がないこと。
      反例条件: 対応宣言が文書群全体で失われる。分離で本文の要約・削除により設計記述の意味が変わる。移動した節への参照が残る。INDEX.md から Design 行が失われ docs-check の突合で未登録が検出される。
  - id: TS-008
    target_item: AG-008
    verification: |-
      ACT-DESIGN-015〜018 の受理基準が本体（親ファイル）の UTF-8 バイト数について判定されていることを TS-007 の実測結果で確認する。Q2-1 で ACT-DESIGN-020 を作成した場合は document-model.md「大型設計文書の分割と INDEX.md 探索入口（REQ-125-011）」節が AG-008 の解釈（本体のバイト数で判定し、references/ 分離済みでも本体が超える場合はさらに分割する）を含み、ACT-DESIGN-020 の content と一致することを確認する。
    pass_criteria: |-
      受理基準の判定対象が本体であること。Q2-1 で変更が不要の場合は document-model.md に差分がないこと。
      反例条件: Q2 の回答と異なる数値・単位で判定される。document-model.md の文言が AG-008 の解釈と矛盾する。

realization_actions: []

review_dispositions:
  - id: RD-001
    source_ru: RU-0363
    source_item: DESIGN-01
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      case-run.md:94 の副弾を削除し、POL-epic-tracking-single-writer の単一書き手契約へ整合させる（AG-001、ACT-DESIGN-001）。RU の挙げる出所（REQ-031-015・DEC-075）は単一書き手を定めないため、根拠を POL 定義・DEC-039・REQ-035・REQ-101 へ訂正した（CR-004）。
    evidence:
      path: docs/designs/commands/case-run.md
      section: 準備フェーズ
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0363
    source_item: DESIGN-02
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      実表を保持する references/parallel-orchestration.md「停止理由分類（REQ-034-015/108 拡張）」節を単一原本とし、case-auto.md の単一原本宣言を参照へ付け替える（AG-002、ACT-DESIGN-002・003）。配布 Skill が名前で参照する結合見出しは維持し、同節から references 節への参照を補う。
    evidence:
      path: docs/designs/commands/case-auto/references/parallel-orchestration.md
      section: 停止理由分類（REQ-034-015/108 拡張）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0363
    source_item: DESIGN-03
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      rule-ownership.md の行 3・4 を REQ-125-015 の「上限は設けない」へ現行化し、存在しない REQ-002-022〜024 と無関係な REQ-002-037 の引用を除去する（AG-003、ACT-DESIGN-004・005）。行番号は維持する。
    evidence:
      path: docs/designs/integrity/rule-ownership.md
      section: ルールドメイン一覧
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0363
    source_item: DESIGN-11
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      委譲先「後続の実装 Design」を実装が稼働中の Capability Skill へ言い換える。新規 Design は作成しない（DEC-053）。付け替え先は採用規約の機械的解決器が agentdev-adopted-conventions（AG-004）、隣接工程間対応の機械解決が agentdev-traceability（AG-005）の 2 系統とし、traceability-model.md:60 の adopted-conventions Design への所有宣言も adopted-conventions.md:30 と整合させた（CR-005）。RU の引用行外の agentdev-traceability.md:85 を同一処分に含めた。
    evidence:
      path: src/common/skills/agentdev-adopted-conventions/SKILL.md
      section: 責務境界
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0363
    source_item: DESIGN-13
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      第 3 層（査読時観点）の担当 doc-writing skill（v2:REQ-0140）を行削除せず gate-levels.md:13 と同一の「各リポジトリの textlint 運用＋ inspect 系診断」へ付け替える（AG-006、ACT-DESIGN-012〜014）。節名は 5 箇所の名前参照のため維持する。docs-spec-rebuild-integrity.md:28 の同一の死んだ所有者も同一処分とした（REQ-133-006）。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/references/gate-levels.md
      section: 3層検出構造の責務分担
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0363
    source_item: DESIGN-18
    disposition: covered
    reason_code: covered_by_agreed_item
    reason: |-
      RU 指名の 5 ファイルを references/ 分割または簡約化の対象とし、不変条件を定めた（AG-007、ACT-DESIGN-015〜019）。「等」の解釈は references/ 分離済みの文書の本体にも適用されると確定した（AG-008）。対象範囲（Q1）と 20 KB の位置づけ・単位・INDEX.md への適用（Q2）は auto_gate の未解決質問として保持し、回答後に AG-007・ACT-DESIGN-015〜020・TS-007・TS-008 を更新する。
    evidence:
      path: docs/designs/foundations/document-model.md
      section: 大型設計文書の分割と INDEX.md 探索入口（REQ-125-011）
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action: "ACT-DESIGN-001"
    target_file: "docs/designs/commands/case-run.md"
    target_content_sha256: "97e0cdaa2ce60fb91160411ac2888089a85feb380b82b4e114999064d40a10fa"
    check_scope:
      heading: "### 準備フェーズ"
      start_line: 86
      end_line: 96
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b12f9599014446b5d868ec0e036ac8fe3a9e9bfb79e9f3e72008df91627185af"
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
      added: 0
      removed: 1
    executed_at: "2026-12-29T03:28:08.761Z"
  - action: "ACT-DESIGN-002"
    target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "3ce17eff4d10fa18d06b2c8c4298c931fb59a23c73836a600ef6bd8d2f75fb41"
    check_scope:
      heading: "## 所有関係と委譲"
      start_line: 113
      end_line: 120
    execution_conditions:
      operation: "replace"
      old_text_sha256: "8bb2110e34d1095f991d397a5ef8e7e61af9cb6444b0e6e6a87801acdeb19e05"
      new_text_sha256: "c57d64ebd54fe19ddfaa150496bd7c6a5e14b0b722a17c6c5c155aab7618780b"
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
    executed_at: "2026-12-29T03:28:08.863Z"
  - action: "ACT-DESIGN-003"
    target_file: "docs/designs/commands/case-auto.md"
    target_content_sha256: "3ce17eff4d10fa18d06b2c8c4298c931fb59a23c73836a600ef6bd8d2f75fb41"
    check_scope:
      heading: "## orchestration stage モデル・ドラフト間並列実行モデル・停止理由分類"
      start_line: 258
      end_line: 265
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7d2d34ce117f455878ea798aebe46d75a825dd94608fc51bf435ad4db33d2699"
      new_text_sha256: "dfcebfdd1a451da272cf584a58dc4d50a6b249c1c417e98ef9ea8e2e60eb83b4"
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
    executed_at: "2026-12-29T03:28:08.941Z"
  - action: "ACT-DESIGN-004"
    target_file: "docs/designs/integrity/rule-ownership.md"
    target_content_sha256: "52c4c6845eb012514842041ce4c67a5d9eeef1b2fee7f29c6264a19de1e05760"
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: "replace"
      old_text_sha256: "2263f5ca1e8f4a8d0565bbf3c27a81eb1e42600a0169e817e1a216794fe1d2ab"
      new_text_sha256: "d3c946c045be025e9c5f2eb5d3fcc35a8b2bed9f64149053e33020e3f162378f"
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
    executed_at: "2026-12-29T03:28:09.018Z"
  - action: "ACT-DESIGN-005"
    target_file: "docs/designs/integrity/rule-ownership.md"
    target_content_sha256: "52c4c6845eb012514842041ce4c67a5d9eeef1b2fee7f29c6264a19de1e05760"
    check_scope:
      heading: "## ルールドメイン一覧"
      start_line: 36
      end_line: 77
    execution_conditions:
      operation: "replace"
      old_text_sha256: "7b6fd26ae5eb5b075560d1e2022f89d3c510c2af190d991043675c43f1b76dc9"
      new_text_sha256: "ded9f1c00fbeaffb8ba24d3ad8d0d2dbc372b823fe82b4ca5323f41a8d783458"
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
    executed_at: "2026-12-29T03:28:09.103Z"
  - action: "ACT-DESIGN-006"
    target_file: "docs/designs/foundations/adopted-conventions.md"
    target_content_sha256: "a6effd73a8c9578cc6e9ca8e5867deb5a38a18c6c102eb8a138b5e6eecb36e08"
    check_scope:
      heading: "# ADF 採用規約機構（採用済み工程・成果物規約の宣言・保存・解決）"
      start_line: 9
      end_line: 120
    execution_conditions:
      operation: "replace"
      old_text_sha256: "700a6a942695c23ac5f8747198a3a3687e90cccba99557a94349364bf52f7de4"
      new_text_sha256: "05525834c257c0da0e2474a5a6d2b94fc4010adfceb456f1d27993f6419d6d3f"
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
    executed_at: "2026-12-29T03:28:09.192Z"
  - action: "ACT-DESIGN-007"
    target_file: "docs/designs/foundations/adopted-conventions.md"
    target_content_sha256: "a6effd73a8c9578cc6e9ca8e5867deb5a38a18c6c102eb8a138b5e6eecb36e08"
    check_scope:
      heading: "## 責務境界"
      start_line: 101
      end_line: 112
    execution_conditions:
      operation: "replace"
      old_text_sha256: "50910496ea8e1604b1f41e1348b37940fb401b2897d16a909c600dd18b69959c"
      new_text_sha256: "1668ed9b3c77c4777c472edae43c84892b14e913446fd4c8180f380414c277ef"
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
    executed_at: "2026-12-29T03:28:09.287Z"
  - action: "ACT-DESIGN-008"
    target_file: "docs/designs/foundations/traceability-model.md"
    target_content_sha256: "df9021851042397ae5bc244f70f5d90735561e7d4032f825bf61a6c9bd8c691f"
    check_scope:
      heading: "## 標準関係の構造"
      start_line: 55
      end_line: 66
    execution_conditions:
      operation: "replace"
      old_text_sha256: "4379d8b69b0f06c862a954118b1d10584384fd2b5d9782832559442da507afd5"
      new_text_sha256: "6d84633a314fe4be38f0623975b381b87e786133998b0ca8d3697c995fa8ddf1"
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
    executed_at: "2026-12-29T03:28:09.367Z"
  - action: "ACT-DESIGN-009"
    target_file: "docs/designs/skills/agentdev-traceability.md"
    target_content_sha256: "20e893b2b787c3012cc18040ca36eb84b89420bb03ec770776c4d108eb321ecd"
    check_scope:
      heading: "## 対応関係データの取得と正規化"
      start_line: 26
      end_line: 39
    execution_conditions:
      operation: "replace"
      old_text_sha256: "e4fcc6f1fa874dc2a9779872bb7452984c4aba61537bc7857c652d26b168d605"
      new_text_sha256: "4fb68cec3c81bbbbac47b7a39e6f495f6b084875d79d1371fc1c6c4ca7f52112"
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
    executed_at: "2026-12-29T03:28:09.456Z"
  - action: "ACT-DESIGN-010"
    target_file: "docs/designs/skills/agentdev-traceability.md"
    target_content_sha256: "20e893b2b787c3012cc18040ca36eb84b89420bb03ec770776c4d108eb321ecd"
    check_scope:
      heading: "### check"
      start_line: 76
      end_line: 99
    execution_conditions:
      operation: "replace"
      old_text_sha256: "b095cb00bbeb4ea4dc5f1390beaf53c6ad993307e81eb2034bd0f8a05f7d87c3"
      new_text_sha256: "e9272791616330c9c3b19ae0cbbb68f7a1d12c42605387035b4d28dd77631b29"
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
    executed_at: "2026-12-29T03:28:09.553Z"
  - action: "ACT-DESIGN-011"
    target_file: "docs/designs/skills/agentdev-traceability.md"
    target_content_sha256: "20e893b2b787c3012cc18040ca36eb84b89420bb03ec770776c4d108eb321ecd"
    check_scope:
      heading: "## 対象外"
      start_line: 135
      end_line: 141
    execution_conditions:
      operation: "replace"
      old_text_sha256: "e65ebf1555a451c93fcd62e621adbd0114693caffcef08908b5595eb999a729d"
      new_text_sha256: "860f8a838b6bab061acbabe05a45111f94d9a0e879df984c7d86e1c31aee56d4"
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
    executed_at: "2026-12-29T03:28:09.660Z"
  - action: "ACT-DESIGN-012"
    target_file: "docs/designs/integrity/integrity-contracts.md"
    target_content_sha256: "42368e73a2c7a905c3b87639e683986480686666f356bb86b8c869e4a2cb4f12"
    check_scope:
      heading: "## 3層検出構造の責務分担（REQ-010-008, REQ-003-008）"
      start_line: 181
      end_line: 193
    execution_conditions:
      operation: "replace"
      old_text_sha256: "913659cf8b393c1be2242b0de2d477875147121bff523bbb6e5675c7d6a9b555"
      new_text_sha256: "5c59cd8b6adfea435d74a838d4c2172f848877dc678411d81ee5e33ebe95798d"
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
    executed_at: "2026-12-29T03:28:09.740Z"
  - action: "ACT-DESIGN-013"
    target_file: "docs/designs/integrity/integrity-contracts.md"
    target_content_sha256: "42368e73a2c7a905c3b87639e683986480686666f356bb86b8c869e4a2cb4f12"
    check_scope:
      heading: "## 3層検出構造の責務分担（REQ-010-008, REQ-003-008）"
      start_line: 181
      end_line: 193
    execution_conditions:
      operation: "replace"
      old_text_sha256: "96ab8fec4a5e44d296e74c968d731fff49bb7a9ed0f151f1e61effe93ecdac66"
      new_text_sha256: "2a76bdc5d6c5c2496e9596531cc3dfc1de7dd389dc3f253aadb98e428f951e55"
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
    executed_at: "2026-12-29T03:28:09.842Z"
  - action: "ACT-DESIGN-014"
    target_file: "docs/designs/integrity/docs-spec-rebuild-integrity.md"
    target_content_sha256: "e00fc629626865c40903f405759fcf88a679b3d9c05ad17b8a06fbdecc74b187"
    check_scope:
      heading: "### 責務分担（決定論的 vs 意味的診断）"
      start_line: 20
      end_line: 29
    execution_conditions:
      operation: "replace"
      old_text_sha256: "c0db5887c6a9ac3e7350a7507f71176c725265fce656ee6156fd24ef6ab6a4c4"
      new_text_sha256: "7d27fd3799ae9057cd548a3073692208041715f89499e192987253639f05af82"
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
    executed_at: "2026-12-29T03:28:09.955Z"

case_open_hints:
  epic_needed: true
  decomposition:
    - |-
      ACT-DESIGN-001〜019 は Design 変更であり、case-ready が Definition PR へ適用する（Design 変更は Definition PR として先行。先行例 55af1c670 の wave_hints と同一）。行編集（ACT-DESIGN-001〜014）は oldText / newText から DefinitionEdit を組み立てる。分割・簡約化（ACT-DESIGN-015〜019）は oldText / newText を持たないため、設計 PR の作成時に content の不変条件と受理基準に従って本文を組み立てる。OU-001〜014 は Definition PR の merge 後に変更結果を test_strategy で検証する verify-only の実行単位とする（carrier commit は Definition PR に集約される。AGENTS.md の verify-only closure 規定に従い全量整合性チェックの実行結果を Issue コメントへ記録する）。
    - |-
      OU-001〜OU-008 は Design 8 ファイルへの独立した行編集（14 編集、ACT-DESIGN-001〜014）で、変更対象ファイルの重なりはない。verify-only で変更対象が重ならないため同一 Wave で実行でき、case-open は 1 Issue に統合できる。oldText は oldText 転記規約（steps-draft.md:98）に従い行頭装飾を含まない部分文面（表行は Canonical REQ 列以降または「層」列以降のセル列、弾は弾頭記号を除く本文）で、各セクション内で一意である（assemble-draft-section の組立検査を全編集で通過。assembly_evidence 参照）。ACT-DESIGN-001 のみ行全体の削除のため行頭のインデントと行末の改行を含み、newText は空である。同一ファイル内の編集（ACT-DESIGN-002・003、004・005、006・007、008 と 009〜011、012・013）は互いに独立で適用順に依存しない。
    - |-
      OU-009（document-model.md の基準明確化）は Q2-1 で 2-1a が選ばれた場合に発生する（ACT-DESIGN-020 として採番）。明記が不要と判断された場合は OU-009 を削除し、OU-010〜014 の depends_on と wave_hints から OU-009 を除く。
    - |-
      OU-010〜OU-013（4 ファイルの references/ 分割）は Q1・Q2 の回答後に受理基準が確定する。各 OU は Definition PR に含まれる新設 references/ ファイルと親 Design の ADF-COVERS 宣言の移動を検証する。Q1=1b の場合は 11 ファイル分の OU を追加する。
    - |-
      OU-014（INDEX.md の軽量化）は OU-010〜013 の完了後（新設 references/ の備考欄への言及を反映した後）かつ RU-0364 の INDEX.md 変更の完了後に行う。完了の確認条件は .agentdev/backlog/req-units/RU-0364.md が存在しないことである。case-open 起動時点で RU-0364.md が残存する場合は ACT-DESIGN-019 と OU-014 を本 Case から外し、RU-0364 の完了後に監督が別 RU として切り出す。
    - |-
      停止理由（Q1・Q2）が解消されるまで case-open は起動しない。回答で ACT-DESIGN-015〜020・AG-007・RD-006・TS-007・TS-008・OU-009〜014 が変わる場合は当該項目のみを更新する。ACT-DESIGN-001〜014 は回答に依存しない。
  wave_hints:
    - |-
      Wave 1: OU-001〜OU-008（依存なし、8 ファイルの行編集の検証）。
    - |-
      Wave 2: OU-009（Q2-1 で変更が発生する場合のみ）。
    - |-
      Wave 3: OU-010〜OU-013（OU-009 が存在する場合は OU-009 に依存。OU-009 が削除された場合は依存なし。Q1・Q2 の回答後に確定）。
    - |-
      Wave 4: OU-014（OU-010〜013 と RU-0364 の INDEX.md 変更の完了に依存）。
```

# summary

RU-0363（Design の所有・単一原本・文書構造基準の修復）の要件定義ドラフト。検出事項 6 件のうち 5 件（DESIGN-01/02/03/11/13）は既存の契約と実在する実装から一意に定まる Design の行編集 14 箇所（8 ファイル）として確定し、全編集が assemble-draft-section の組立検査を通過している。DESIGN-18（20 KB 分割基準）は RU 指名の 5 ファイルを対象とする分割・簡約化の方針と不変条件を定め、基準が references/ 分離済みの文書の本体にも適用されると確定した。対象範囲（Q1）と 20 KB の位置づけ・単位・INDEX.md への適用（Q2）を利用者判断待ちとして保持する。REQ・Decision の変更と src/ の変更はない。
