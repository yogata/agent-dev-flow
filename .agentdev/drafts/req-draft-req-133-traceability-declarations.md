---
draft_type: req_draft
topic_slug: req-133-traceability-declarations
status: saved
created_at: "2026-12-21T12:38:10+09:00"
---


# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
# workflow_route の派生値は保存せず、Definition 構成（artifact_actions の有無等）から各コマンドが導出する
work_type: maintenance

# scale: standard / large（全 work_type で設定可。未設定の場合は standard 準拠）
scale: standard

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: >-
  Root Case #4480（Epic、実行中）の Definition 再合意。case-close のトレーサビリティ検査が
  REQ-133-003・REQ-133-007・REQ-133-008 の実装対応と検証対応の宣言なしで停止している状態を解消するため、
  (1) traceability/policy.yaml の検証の任意の行へ 3 行を登録し、(2) docs/requirements/REQ-133.md に
  REQ-116 と同じ形の ADF-COVERS(implementation) を追加して 3 行の実装の対応を宣言する。
  子 Issue #4484・#4485 の目的・対象範囲・完了条件、品質ゲート、ワークフロー、公開コマンド体系は変更しない。
  反映は case-revise → case-ready の経路で行い、新規の Case、Issue、実行単位は作らない。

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
    content: >-
      トレーサビリティポリシー traceability/policy.yaml の検証の任意の行（verification.optional）へ、
      REQ-133-003・REQ-133-007・REQ-133-008 の 3 行を登録する。REQ-128〜132 の登録（1356〜1485 行目）と同じ形式で、
      REQ 単位の行範囲と処置（任意維持）と根拠を記録したブロックコメント 1 行に続けて 3 行のエントリを置く。
      挿入位置は verification.optional の末尾（REQ-132 のブロックの最終行「  - REQ-132-003」の 1485 行目の直後、
      「design:」キーの 1486 行目の直前）である。追加する 4 行は次のとおり。

      「  # REQ-133(003、007、008): 任意維持 — 恒続的な検証手段の宣言なし（新設しない）。DEC-080 と DEC-067 決定 4 に従い恒久の検証コードを新設せず、検証は要件ドラフトの test_strategy（TS-003、TS-008、TS-010）の一回限りの実行に依存する（REQ-128、REQ-129、REQ-130、REQ-131、REQ-132 の前例と同じ区分）。資料区分 H: 有限作業・履歴照合の領域で恒続的な検証対象でない」、
      「  - REQ-133-003」、「  - REQ-133-007」、「  - REQ-133-008」。

      design 軸と implementation 軸には登録しない。既存のエントリ、各軸の default 値（required）、他の行の登録状態は変更しない。
      適用は 3 段階の機械置換で行う。旧文は「  - REQ-132-003」の行と「design:」の行の並び（対象ファイルに 1 件）とし、その 2 行の間に
      上の 4 行を挿入する。挿入後に同じ並びが 0 件であることと、3 行の ID を含む行が追加したエントリの 3 行のみであることを確認する。
      本登録は、REQ-133 の要件定義時（REQ-021-029）に欠けていた登録判断を Definition 再合意で補完するものである（AG-006 確かめる点 1）。
      REQ-021-028 に従い、AG-002 の REQ-133.md への対応宣言の追加と同一の Definition 変更として扱い、単独の無関連変更として適用しない。
      artifact_actions は REQ・Decision・Design の保存操作のみを表現するため、本登録は artifact_actions には含めず、
      Definition 保存の作業項目として本項目に全文を記録する（AG-002 と同じ設計修正 PR に含める。
      先行例は PR #4387 の case-revise の設計修正 PR が REQ-018.md と traceability/policy.yaml の 2 ファイルを変更した）。

  - id: AG-002
    content: >-
      docs/requirements/REQ-133.md に、REQ-116.md の 8 行目と同じ形式の ADF-COVERS(implementation) の宣言を追加し、
      REQ-133-003・REQ-133-007・REQ-133-008 の 3 行の実装の対応を宣言する。追加する宣言行は次の 1 行である。

      「<!-- ADF-COVERS(implementation): REQ-133-003, REQ-133-007, REQ-133-008（到達状態 REQ の要件文書自体が実装の実体。3 行はリポジトリに実装成果物を持たず、実行と検証の記録は Root Case と子 Issue の SSoT コメントが保持する） -->」

      宣言の配置は REQ-116.md の 6〜11 行目と同じ行構造にする。frontmatter の終了行（6 行目）の次に空行 1 行、宣言行、空行 1 行、
      既存の最初の見出し「## 目的」の順に置く。現状の 7 行目（空行）は保持し、その後に宣言行と空行を加える。
      適用は 3 段階の機械置換で行う。旧文は frontmatter の終了行から最初の見出しまでの 3 行（「---」、空行、「## 目的」。
      対象ファイルに 1 件）とし、ACT-REQ-001 の content に置き換える。置換後に旧文が 0 件であること、8 要件行と各セクションに差分がないことを確認する。
      frontmatter の updated を適用日（設計修正 PR のコミットの日付）に更新する。
      目的・要件・適用範囲・検証の各セクションと 8 要件行の本文は変更しない。ADF-COVERS(design) の宣言は追加しない
      （design の対応は docs/designs/integrity/docs-spec-rebuild-integrity.md の 8 行目が既に 8 行すべてについて宣言している）。

      本宣言は利用者が選択した形式である（AG-006 確かめる点 2）。REQ 文書自身を実装の対応先とする宣言の前例は
      REQ-012・REQ-112・REQ-115・REQ-116 の 4 件で、同型の到達状態 REQ 行（REQ-131-001、REQ-132-002、REQ-131-005、REQ-132-003）は
      sidecar で実在する成果物へ実装を宣言している。本 REQ の 3 行はリポジトリに実装成果物を持たないため、REQ-133.md 自身を宣言主体とする。
      到達状態 REQ の要件行を要件文書自身で実装宣言する点は前例がなく、REQ-116 型の宣言形式を 3 行へ適用する新規の運用として採用する。

  - id: AG-003
    content: >-
      次の事項は変更しない。
      子 Issue #4484・#4485 の目的・対象範囲・完了条件 1〜3 の文言と対象外の記載。子 Issue #4482・#4483 の完了状態と証拠。
      2 件の case-run（記録の作成と verify-only closure の検証）の成果物と完了判定。本 Definition 変更は case-run の再実行を要件とせず、
      4 Issue の既存の証拠（各 Issue の完了条件 1〜3 の達成証拠と検証証拠コメント）は有効なまま維持する。
      品質ゲート。トレーサビリティポリシーの default（required）、case-ready の ready 遷移の条件、case-close の QG-4 の完了阻止条件、
      pre-push 検証を緩和しない。ワークフローと公開コマンド体系。req-define、case-revise、case-ready、case-auto、case-close の契約と公開 9 コマンドを変更しない。
      恒続的な検証コード。REQ-133-003・REQ-133-007・REQ-133-008 を検証するテスト、checker のルール、script を新設しない。
      変更対象は docs/requirements/REQ-133.md と traceability/policy.yaml の 2 ファイルに限る。

  - id: AG-004
    content: >-
      再合意した差分は Root Case #4480（Epic、実行中、子 Issue #4482〜#4485 の 4 件）の Definition へ、case-auto の例外の経路
      （case-revise → case-ready）で反映する。新規の Case、Issue、実行単位は作らず、反映は case-revise による設計修正 PR 1 件で行う。
      case-revise は AG-002 を REQ-133.md の更新（ACT-REQ-001）として、AG-001 を同一 Definition 変更の作業項目として同じ設計修正 PR に含める。
      実行構成（Epic #4480、子 Issue 4 件、Wave 構成、各 Issue の execution contract）と Root Case #4480 の完了条件 1〜4 の文言は変更しない。
      OU-001 は Definition 保存操作の区分を表し、新規の実行単位を意味しない。

      影響再評価（case-revise STEP-4）の対象は #4482〜#4485 の 4 Issue である。4 Issue とも、execution contract が参照する要件行の本文、
      完了条件、対象範囲は変わらず、既存の証拠は有効として維持する（影響なし）。#4484・#4485 の停止記録（コメント 7899403548・7899419310）が
      示す再開条件（main の HEAD で REQ-133 の該当行のトレーサビリティ検査が終了コード 0）は、設計修正 PR の merge 後に満たされる。
      作業担当への新たな条件の引き渡しと case-run の再実行は生じない。

      test_strategy の各項目の実施場所は次のとおりで、対応先のない義務は残さない。TS-001〜TS-004 は設計修正 PR の作成時と受入時
      （case-revise STEP-3、case-ready の設計PR受入）に実施する。TS-005 は case-revise STEP-5 の Issue 本文更新の前後で実施する。
      TS-006 の前半（policy の default と Root Case の完了条件 2 の文言）は case-ready の受入時に、後半（REQ-133-008 の検証の実行記録）は
      Root Case #4480 の完了条件 2 として case-close の QG-4 で実施する。

      本 Definition 変更が解消するのは、#4484・#4485 の停止記録の再開条件と Root Case #4480 の case-close の QG-4 の不合格原因である。
      反映後の再開は #4484・#4485 と Root Case #4480 の case-close（stage 4）で行い、case-run は再実行しない。

  - id: AG-005
    content: >-
      AG-001 の登録と AG-002 の宣言は品質ゲートの緩和ではない。トレーサビリティポリシーの検証の任意の行への登録は、
      登録した行を missing-verification の計上から除外するのみで、要件行が定める検証義務を免除しない。
      REQ-133-008 の検証（全量整合性検査、検証エンジンのテストスイート、bun test、変更した .ts を持つ package の型検査、配布依存境界 gate、
      push 前検証の終了コード 0）は Root Case #4480 の完了条件 2 が保持し、case-close の QG-4 が実施する。
      REQ-133-003 の一回限りの全件確認と REQ-133-007 のシナリオレビュー・実機検証の記録は子 Issue の完了条件 1〜3 が保持する。
      実装の対応は optional への登録ではなく宣言によって解消するため、policy.yaml の記録規約
      「現行規約下の新規行の欠落は解消義務として optional 化しない」（10〜11 行目、設計・実装軸）に反しない。

  - id: AG-006
    content: >-
      確かめる点 1 と 2 は、Design と前例に照らして実行側（req-define）が判断した。判断を委ねることを利用者が選択しました（監督が伝達。2026-12-21）。
      登録の形式（点 1）と宣言の形式（点 2）は利用者が選択した要求である。以下に、前例との一致点と相違点を記す。

      確かめる点 1（policy.yaml の決まりと REQ-133-003・REQ-133-007・REQ-133-008 の検証の任意の行への登録の関係）: 登録は認められる。
      検証軸の任意登録の条件は traceability/policy.yaml の 5〜8 行目（恒続的な検証手段・対応の宣言を持たない行に限る。宣言が実在する行は登録しない。
      REQ 単位の行範囲と処置と根拠をコメントに記録する）で、3 行はこれを満たす。3 行の検証の宣言は traceability/ 配下と src/ 配下の
      いずれにもなく（2026-12-21 の検索で 0 件。トレーサビリティ検査で missing-verification 3 件）、検証は REQ-133.md の検証列が示す
      test_strategy（TS-003、TS-008、TS-010）の一回限りの実行に依存する。Design の前例（docs/designs/foundations/responsibility-boundaries.md の
      「REQ-096 の検証体制設計判断」節）は、恒続的な検証対象を持たない規範行を verification.optional へ登録し個別の検証スクリプトを新設しない判断を定める。
      決まり「設計・実装軸の optional は旧要件行の区分明示に使用する。現行規約下の新規行の欠落は解消義務として optional 化しない」
      （同ファイルの 10〜11 行目）は設計軸と実装軸に限定した規定で、検証軸の任意登録には適用されない。実装の対応は AG-002 の宣言で解消し、
      実装軸の optional には登録しないため、決まりに整合する。

      前例との相違（点 1）: REQ-128〜132 の登録は REQ 新設と同一コミットで行われた定義時点の登録（REQ-021-029）である。今回は REQ-133 の
      要件定義時に欠けていた登録判断を Definition 再合意で補完する。REQ-021-031 は corpus completeness の欠落行
      （missing-design・missing-implementation・missing-verification）を語り、新規行の欠落を「解消義務として区別して optional 化しない」と記す。
      この新規行句を設計・実装軸に限定する読み方は、policy.yaml の 10〜11 行目と agentdev-traceability の
      policy-and-update-procedures.md の利用規約（区分機構の用途は旧要件行の区分明示。恒続的な検証対象を持たない行のみ verification の optional へ登録）
      による解釈である。3 行については、恒続的な検証コードの新設が REQ-133-003 と DEC-080・DEC-067 決定 4 により設けられず、
      同型の行（REQ-131-001、REQ-132-002、REQ-131-005、REQ-132-003）も定義時点から任意登録であるため、登録は義務の免除ではなく
      定義時点の登録判断の欠落の補完に当たる（CR-001、CR-002）。

      確かめる点 2（実装の成果物が要件の文書そのものである行への REQ-116 型の宣言の適用）: 形式として適用できる。
      docs/designs/integrity/rule-ownership.md の「配布物対応宣言（ADF-COVERS）の配置規則」節（30 行目）は docs 配下の正規成果物が
      inline 宣言を保持できると定め、REQ ファイル冒頭の ADF-COVERS(implementation) の宣言は REQ-012（8 行目）、REQ-112（8 行目）、
      REQ-115（8 行目）、REQ-116（8 行目）に前例がある。検証エンジンは .md の inline 宣言を行単位で走査するため、AG-002 の宣言により
      missing-implementation は解消する。REQ-133.md を artifact とする sidecar は存在しないため、duplicate-inconsistencies は発火しない。

      前例との相違（点 2）: REQ-115 と REQ-116 は「方針決定 REQ の記録自体が判断の実体」を根拠に要件文書自身を実装の対応先としており、
      到達状態 REQ の要件行を要件文書自身で実装宣言する前例はない。同型の到達状態 REQ 行は sidecar で実在する成果物へ実装を宣言している
      （REQ-131-001 は traceability/agentdev-req-file-manager.yaml、REQ-132-002 は agentdev-issue-management.yaml と
      agentdev-workflow-templates.yaml、REQ-131-005 と REQ-132-003 は scripts-git-hooks.yaml）。REQ-133 の 3 行はリポジトリに実装成果物を持たず、
      実行と検証の記録は Root Case と子 Issue の SSoT コメントが保持する。AG-002 は、この 3 行へ REQ-116 型の宣言形式を適用する新規の運用として採用する。
      REQ-133 の design の対応は docs/designs/integrity/docs-spec-rebuild-integrity.md の 8 行目が REQ-116 型の covers 宣言で既に宣言しており、
      同じ REQ で REQ-116 型の宣言形式を採用している。

# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: docs/requirements/REQ-133.md
    target_area: "frontmatter 終了行から最初の見出し「## 目的」まで（6〜8 行目。「---」、空行、「## 目的」）。frontmatter の updated（5 行目）も更新する"
    source_items: ["AG-002"]
    content: |-
      ---

      <!-- ADF-COVERS(implementation): REQ-133-003, REQ-133-007, REQ-133-008（到達状態 REQ の要件文書自体が実装の実体。3 行はリポジトリに実装成果物を持たず、実行と検証の記録は Root Case と子 Issue の SSoT コメントが保持する） -->

      ## 目的

# conflict_resolutions: 壁打ちで解消された衝突の記録
conflict_resolutions:
  - id: CR-001
    conflict: >-
      policy.yaml の記録規則「設計・実装軸の optional は旧要件行の区分明示に使用する。現行規約下の新規行の欠落は解消義務として
      optional 化しない」と、REQ-133 の 3 行（現行規約下の新規行）の任意登録の関係。
    resolution: >-
      規則は設計軸と実装軸に限定され（10〜11 行目）、検証軸の任意登録には 5〜8 行目の条件が適用される。3 行はその条件を満たす。
      実装の対応は optional への登録ではなく AG-002 の宣言で解消するため、規則に整合する。Design と前例に照らして実行側が判断
      （判断を委ねることを利用者が選択しました。監督が伝達）。
  - id: CR-002
    conflict: >-
      REQ-021-031 が corpus completeness の欠落行（missing-verification を含む）の処置方針として「旧要件行は policy optional 側へ区分明示し、
      現行規約下の新規行の欠落は解消義務として区別して optional 化しない」と記すことと、REQ-133 の 3 行（現行規約下の新規行）を QG-4 不合格後に
      検証の任意の行へ登録する今回の登録の関係。前例 REQ-128〜132 の登録は REQ 新設と同一コミットの定義時点の登録であり、今回とは時点が異なる。
    resolution: >-
      REQ-021-031 の新規行句を設計・実装軸に限定する読み方は、policy.yaml の 10〜11 行目と agentdev-traceability の
      policy-and-update-procedures.md の利用規約による解釈である（検証軸を対象外と定める正規文書は確認できていない）。
      検証軸は REQ-021-029 と Design の前例（docs/designs/foundations/responsibility-boundaries.md の「REQ-096 の検証体制設計判断」節）が許容する。
      今回の登録は義務の免除ではなく、REQ-133 の要件定義時に欠けていた登録判断（REQ-021-029）を Definition 再合意で補完するものである。
      3 行の登録は REQ-021-028 の同一 Definition 変更の規律に従い、AG-002 と同じ設計修正 PR で適用する。
      Design と前例に照らして実行側が判断（判断を委ねることを利用者が選択しました。監督が伝達）。
  - id: CR-003
    conflict: >-
      REQ update の置換範囲は見出し行から次の同レベル見出しの直前までであり、REQ-116 型の宣言の挿入位置（frontmatter 直後、最初の見出しの前）は
      どの見出し節にも属さない。agentdev-req-file-manager の UPDATE 条件（既存要件行、frontmatter フィールド、目的・適用範囲）と
      save-procedure.md の UPDATE（目的、要件、適用範囲）も、この領域を対象に挙げていない。
    resolution: >-
      target_area に対象領域（frontmatter 終了行から最初の見出し「## 目的」まで）を明示し、content に変更後の領域全文（5 行）を記録する。
      適用は agentdev-req-file-manager の機械置換手順（3 段階）をこの領域へ適用して行う。旧文は 3 行（「---」、空行、「## 目的」）で、
      対象ファイルに 1 件だけ実在し、置換後に 0 件になる（2026-12-21 に一時 worktree で適用を試行して確認）。
      既存の見出し節の本文と frontmatter の updated 以外のフィールドは変更しない。
      src/common/skills/agentdev-workflow-req-define/scripts/src/assemble-draft-section.ts の操作（見出し節内の置換と見出し節末尾への追記）は
      この位置の挿入を表現しないため、assembly_evidence は記録しない。
  - id: CR-004
    conflict: >-
      artifact_actions の artifact は req・decision・design の 3 値に限定され、traceability/policy.yaml への登録を artifact_actions では表現できない。
    resolution: >-
      REQ-021-028 と req-define Design（artifact-actions.md）に従い、policy.yaml への登録を Definition 保存の作業項目として AG-001 に全文を記録する。
      AG-002 と同じ設計修正 PR に含め、単独の変更として適用しない。
  - id: CR-005
    conflict: >-
      REQ-133-008 を検証の任意の行へ登録することと、REQ-133-008 が定める検証義務（Epic 完了時の全量検証一式）および Root Case #4480 の完了条件 2 の関係。
    resolution: >-
      policy 登録はトレーサビリティ検査上の恒久的な検証対応の宣言を不要とするのみで、検証義務は REQ-133.md の要件行（TS-010）と
      Root Case #4480 の完了条件 2 が保持し、case-close の QG-4 が実施する。品質ゲートの緩和に当たらない（AG-005）。
  - id: CR-006
    conflict: >-
      case-open の定義段階の gate 判定仕様が「missing-implementation と missing-verification は raw report 上で fail のまま保持し、
      対応宣言や verification policy の optional 登録を作成して不足を隠さない」と定めることと、今回の AG-001 の登録と AG-002 の宣言の関係。
      あわせて、agentdev-traceability の inline 宣言と sidecar の集合一致の適用前確認（片側逸脱は適用を中断）と、REQ-133.md への inline 宣言のみの追加の関係。
    resolution: >-
      この規律は、Definition 段階に未完了義務がある状態を gate 合格へ見せかけることを禁じるものである。今回の登録と宣言は、3 行がリポジトリに
      実装成果物と恒続的な検証手段を持たないという性質を示すものであり、検証義務を免除しない（AG-005）。REQ-133-008 の検証は Root Case #4480 の
      完了条件 2 として case-close の QG-4 が実施し、REQ-133-003 と REQ-133-007 の記録は子 Issue の完了条件 1〜3 が保持する。
      集合一致の適用前確認では、REQ-133.md を artifact とする sidecar が存在しないため、宣言の関係は inline のみとして検出される。
      REQ-133.md は docs 配下の producer 側文書で inline 宣言が正規の配置であり（agentdev-traceability の利用規約と inline declaration 優先規則）、
      優先規則の解消方向（inline を保持し sidecar の重複を解消する）と一致する状態である。sidecar は新設しない。
      duplicate-inconsistencies は同一の artifact×role が両側にあり ID 集合が不一致の場合のみ発火するため、今回の宣言では発火しない
      （2026-12-21 の適用試行で pass）。

# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
  - ou_id: OU-001
    target_req: REQ-133
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
    result: {}
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: >-
      main の HEAD（設計修正 PR の merge 後）で、src/common/skills/agentdev-traceability/scripts を cwd として
      「bun src/check.ts --root <リポジトリルート> --req REQ-133-003,REQ-133-007,REQ-133-008」を実行し、checks の missing-verification と
      policy-invalid を読む。あわせて traceability/policy.yaml を検索し、3 行の ID を含む行を読む。
    pass_criteria: >-
      missing-verification の findings が空であること。policy-invalid が pass であること。
      policy.yaml の verification.optional に REQ-133-003・REQ-133-007・REQ-133-008 のエントリがそれぞれ 1 行ずつ存在し、
      3 行の ID を含む行がエントリの 3 行のみであること（design 軸と implementation 軸に登録がないこと）。
      数値の内訳: baseline は main 20570467652aab3904f30dd43beb680a18b9a703 の missing-verification 3 件
      （REQ-133-003・REQ-133-007・REQ-133-008）。新規 REQ 行 0 件。policy 効果は 3 行が検証対応任意化。期待は 0 件。
      2026-12-21 に main 20570467652aab3904f30dd43beb680a18b9a703 を一時 worktree へ取り出して AG-001 と ACT-REQ-001 を適用し、
      同じ検査を実行した結果は missing-verification が findings 0、policy-invalid が pass であった（適用試行）。
      反例条件: 3 行のいずれかが missing-verification の findings に残ること。policy-invalid が fail であること。
      3 行のいずれかが design 軸または implementation 軸に登録されていること。
  - id: TS-002
    target_item: AG-002
    verification: >-
      main の HEAD（設計修正 PR の merge 後）で、src/common/skills/agentdev-traceability/scripts を cwd として
      「bun src/check.ts --root <リポジトリルート> --req REQ-133-003,REQ-133-007,REQ-133-008」を実行し、checks の missing-implementation、
      malformed-declarations、unknown-roles、unknown-req-refs、duplicate-inconsistencies を読む。
      あわせて docs/requirements/REQ-133.md の frontmatter 直後を読む。
    pass_criteria: >-
      missing-implementation の findings が空であること。malformed-declarations、unknown-roles、unknown-req-refs、
      duplicate-inconsistencies がいずれも pass であること。REQ-133.md の frontmatter 終了行と「## 目的」の間に
      「<!-- ADF-COVERS(implementation): REQ-133-003, REQ-133-007, REQ-133-008」で始まる宣言行が 1 行だけ存在すること。
      数値の内訳: baseline は main 20570467652aab3904f30dd43beb680a18b9a703 の missing-implementation 3 件。
      宣言解消数は 3 行。期待は 0 件。
      2026-12-21 の適用試行（TS-001 に同じ）では missing-implementation が findings 0、malformed-declarations、unknown-roles、unknown-req-refs、
      duplicate-inconsistencies はいずれも pass であった。
      反例条件: 3 行のいずれかが missing-implementation の findings に残ること。形式検査系のいずれかが fail であること。
      宣言行が存在しないこと、または 2 行以上存在すること。
  - id: TS-003
    target_item: AG-004
    verification: >-
      main の HEAD（設計修正 PR の merge 後）で、src/common/skills/agentdev-traceability/scripts を cwd として
      「bun src/check.ts --root <リポジトリルート> --req REQ-133-001,REQ-133-002,REQ-133-003,REQ-133-004,REQ-133-005,REQ-133-006,REQ-133-007,REQ-133-008」
      を実行し、終了コードと summary を読む。
    pass_criteria: >-
      終了コードが 0 であること。summary が pass 12 / fail 0 であること。Issue #4484 のコメント 7899403548 と Issue #4485 のコメント 7899419310 が
      記す再開条件（main の HEAD で REQ-133-007 と REQ-133-003 のトレーサビリティ検査が終了コード 0）が満たされていること。
      数値の内訳: baseline は main 20570467652aab3904f30dd43beb680a18b9a703 の pass 10 / fail 2。
      宣言解消 3 行と policy 登録 3 行により missing-implementation と missing-verification の 2 検査が fail から pass になる。期待は pass 12 / fail 0。
      2026-12-21 の適用試行（TS-001 に同じ）では終了コード 0、summary は pass 12 / fail 0 であった。
      反例条件: 終了コードが 2 であること。fail が 1 件以上残ること。停止記録コメントの再開条件が満たされないこと。
  - id: TS-004
    target_item: AG-003
    verification: >-
      設計修正 PR の変更ファイル一覧を pr_changed_files で読む。docs/requirements/REQ-133.md と traceability/policy.yaml の差分を
      merge 先の main との比較で読む。
    pass_criteria: >-
      変更ファイルが docs/requirements/REQ-133.md と traceability/policy.yaml の 2 ファイルであること。
      REQ-133.md の差分が ADF-COVERS(implementation) の宣言行 1 行とその直後の空行 1 行の追加、frontmatter の updated 1 行の変更のみであること
      （8 要件行と目的・要件・適用範囲・検証の各セクションの本文に差分がないこと）。
      policy.yaml の差分がブロックコメント 1 行とエントリ 3 行の追加のみであること（既存行の変更と削除がないこと。design 軸と implementation 軸に差分がないこと）。
      反例条件: 3 ファイル以上の変更があること。要件行の本文に差分があること。policy.yaml の既存行に変更または削除があること。
      テスト、checker のルール、script の追加または変更があること。
  - id: TS-005
    target_item: AG-003
    verification: >-
      case-revise STEP-5 で Case 関連 Issue の本文を更新する場合は、更新直前の issue_read の本文と更新後の読み戻しの本文を比較する
      （Markdown 行構造の byte 単位保持を含む）。差分は case-revise の完了報告と Case Issue の記録コメントで確認する。
      更新対象としない Issue は完了報告の記載で確認する。GitHub の編集履歴以外に変更前の本文の durable な基線は持たない。
    pass_criteria: >-
      #4484・#4485 の本文の目的・対象範囲・完了条件 1〜3 と対象外の記載に追加・削除・変更がないこと。
      反例条件: 完了条件 1〜3 の文言または対象外の記載に差分があること。差分の比較をせずに本文を更新すること。
  - id: TS-006
    target_item: AG-005
    verification: >-
      traceability/policy.yaml の verification の default を読む。agentdev_gh の issue_read で Root Case #4480 の本文の完了条件 2 を読む。
      case-close の再開後に、Root Case #4480 の実行記録コメント 7881230224 を読む。
    pass_criteria: >-
      policy.yaml の verification.default が required であること。Root Case #4480 の完了条件 2（REQ-133-008、統合検証合格）の文言が
      変更されていないこと。case-close の再開後に REQ-133-008 の検証（全量整合性検査、検証エンジンのテストスイート、bun test、
      変更した .ts を持つ package の型検査、配布依存境界 gate、push 前検証）の実行と終了コードの記録が実行記録コメント 7881230224 に残ること。
      反例条件: verification.default が required 以外であること。完了条件 2 の文言が緩和されていること。
      REQ-133-008 の検証の実行記録が残らないまま Root Case #4480 が完了扱いになること。

# realization_actions: 実現面の変更がないため空を返す（policy.yaml への登録は Definition 変更であり AG-001 が保持する）
realization_actions: []

# review_dispositions: 採否判断（covered / rejected 等）の記録。optional soft-contract
review_dispositions: []

# assembly_evidence: 局所修正・追記の組立検査証拠。optional soft-contract
# ACT-REQ-001 の挿入位置（frontmatter 直後）は assemble-draft-section.ts の操作対象外のため記録しない（CR-003）
assembly_evidence: []

# important_change_notices: STEP-9 のドラフト保存より前に実行出力へ通知した重要変更の記録（通知日時、対象の ACT-ID、通知の要旨）。
important_change_notices:
  - notified_at: "2026-12-21T13:35:31+09:00"
    act_ids: ["ACT-REQ-001"]
    summary: >-
      既存の正規成果物への重要変更として、REQ-133.md の frontmatter 直後への ADF-COVERS(implementation) 宣言の追加（ACT-REQ-001）と、
      同一 Definition 変更として traceability/policy.yaml の verification.optional へ REQ-133-003・REQ-133-007・REQ-133-008 を登録すること
      （AG-001）を通知した。変更理由は case-close の QG-4 のトレーサビリティ検査が 3 行の実装対応・検証対応の宣言なしで不合格であること。
      影響は main の HEAD で REQ-133 の 8 行の検査が pass 12 / fail 0 になることで、一時 worktree の適用試行で確認済み。
      確定済み: 変更対象は 2 ファイルで、子 Issue の目的・対象範囲・完了条件、実行構成、品質ゲート、ワークフローは変えない。
      未確認・前提: (1) 到達状態 REQ の要件行を要件文書自身で実装宣言する点は前例がなく、同型の行は sidecar で実在成果物へ宣言している
      （利用者の選択した形式を維持）。(2) 検証の任意登録は REQ-133 の要件定義時に欠けていた登録判断の補完であり、REQ-021-031 の
      新規行句を設計・実装軸に限定する読み方は解釈である。(3) 反映後の case-close の再開は case-auto の stage 3 を経由しない。

# case_open_hints: case-open 構成生成への参考情報（Issue 階層はcase-open が決定する）
# 既存の Root Case #4480（Epic）へ case-revise で反映するため、新規の Case 構成と Issue は生成しない（AG-004）
case_open_hints:
  epic_needed: false
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

Root Case #4480 の case-close が、REQ-133-003・REQ-133-007・REQ-133-008 の実装対応と検証対応の宣言なしで停止している状態を解消する Definition 再合意である。3 行はリポジトリに実装成果物を持たず、記録で完了を示す要件行である。

定義変更は 2 点である。traceability/policy.yaml の検証の任意の行へ 3 行を登録する（REQ-128〜132 と同じ形式。REQ-133 の要件定義時に欠けていた登録判断の補完）。docs/requirements/REQ-133.md に REQ-116 と同じ形式の ADF-COVERS(implementation) を追加して 3 行の実装の対応を宣言する（到達状態 REQ の要件行を要件文書自身で宣言する点は前例のない運用）。

反映後は main の HEAD で REQ-133 の 8 行についてトレーサビリティ検査が pass 12 / fail 0（終了コード 0）になる。2026-12-21 の main 20570467652aab3904f30dd43beb680a18b9a703 の実測は pass 10 / fail 2、同 commit へ 2 点を適用した一時 worktree での実測は pass 12 / fail 0 である。

子 Issue #4482〜#4485 の目的・対象範囲・完了条件、実行構成、品質ゲート、ワークフロー、公開コマンド体系は変更しない。
