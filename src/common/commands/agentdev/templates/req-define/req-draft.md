---
draft_type: req_draft
topic_slug: {topic-slug}
status: draft
created_at: {ISO 8601 timestamp}
source_rus: # optional: RU-* IDs that seeded this draft
---


# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
# workflow_route の派生値は保存せず、Definition 構成（artifact_actions の有無等）から各コマンドが導出する
work_type: feature

# scale: standard / large（全 work_type で設定可。未設定の場合は standard 準拠）
scale: standard

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: {合意内容の1段落要約}

# auto_gate: case-auto 自走可否の判定材料
auto_gate:
  auto_ready: true
  unresolved_questions: []      # 未解決質問が残る場合は停止理由として列挙
  unresolved_conflicts: []      # 未解決衝突が残る場合は停止理由として列挙
  out_of_repo_operations: []    # repo 外操作が必要な場合は停止理由として列挙
  stop_reasons: []              # その他の停止理由（未確定内容抑止時の AG-ID/ACT-ID と理由を含む）

# agreed_items: 合意された個別項目。artifact_actions.source_items から ID 参照される
# 必要十分な長文として保持し、項目数を増やして短い値を多数並べない
agreed_items:
  - id: AG-{NNN}
    content: {合意された要件内容の本文}
  - id: AG-{NNN}
    content: {合意された要件内容の本文}

# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合
artifact_actions:
  - id: ACT-REQ-{NNN}           # ACT-{ARTIFACT}-{NNN}
    artifact: req               # req / decision / design
    operation: create           # req / decision / design とも create / append / update の3値（別名は持たない）
    target: new:{topic-slug}    # REQ/Decision: file path または new:{slug}。Design は target_design 構造化推奨
    target_area: # artifact: design の場合、operation: update では必須（対象セクション見出し）。operation: create、operation: append（anchor 指定時）、req/decision では任意
    source_items: ["AG-{NNN}", "AG-{NNN}"] # 対応する agreed_item ID の list
    content: |                  # 保存対象の full text
      {保存対象の本文}
  - id: ACT-DEC-{NNN}
    artifact: decision
    operation: create
    target: new:{topic-slug}
    source_items: ["AG-{NNN}"]
    content: |
      {保存対象の本文}
  - id: ACT-DESIGN-{NNN}          # Design 保存対象（artifact: design）は case-ready が適用する
    artifact: design
    operation: create           # create / append / update の3値（spec-create 等の旧別名、design-create 等の新別名は出力しない・受理しない）
    target_design:                # Design 操作は target_design 構造化推奨（operation, domain, slug）。target: file path との併用も可
      operation: create         # create / update
      domain: foundations       # docs/designs/{domain}/ の domain（foundations/responsibilities/quality/integrity/local/authoring/commands/skills/workflows）
      slug: {topic-slug}        # ファイル名 slug（docs/designs/{domain}/{slug}.md を作成）
    target_area: # operation: create では任意、operation: update では必須（対象セクション見出し）、operation: append では必須（追加する新規セクションの見出し）。追加位置は placement（tail 既定 / after_anchor / before_anchor）と tail 以外で必須の anchor で指示し、tail の追加位置は anchor 指定時 anchor セクションの末尾（次の同レベルまたは上位レベル見出し行の直前）、anchor 未指定時ファイル末尾
    source_items: ["AG-{NNN}"]
    content: |
      {保存対象の本文}

# conflict_resolutions: 壁打ちで解消された衝突の記録
# 記録済みの衝突について、後続コマンドは同じ内容をユーザーへ再確認しない
conflict_resolutions:
  - id: CR-{NNN}
    conflict: {検出された衝突内容}
    resolution: {解消方針と根拠}

# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
  - ou_id: OU-{NNN}
    source_ru: # optional: 元 RU-ID
    target_req: REQ-{NNNN}      # REQ 操作の対象 REQ
    target_design: # optional: Design 操作の対象 Design パス（例: docs/designs/{domain}/<existing-design>.md、新規は target_design: {operation, domain, slug} 構造化）
    operation: create           # create / append / update の3値（別名は持たない）
    scale: standard             # standard / large（全 work_type で設定可）
    depends_on: []              # 実在する ou_id を参照
    recommended_order: 1
    issue_policy: single        # single / epic
result: {}                  # case-open / case-ready / case-revise が書き戻す。req-define は空を出力

# test_strategy: 各合意項目（AG-*）の検証方法。各項目は3要素（条件（成果状態）・検証方法・合格条件（反例条件を含む））を必須とし、on_failure は任意要素（既定の処置と異なる特別な処置が必要な場合のみ記載）とする
test_strategy:
  - id: TS-{NNN}                 # TS-NNN（3桁ゼロ埋め連番）
    target_item: AG-{NNN}        # agreed_items の id（AG-*）への参照（条件。参照先の合意項目が示す成果状態）
    verification: |            # 検証手順（検証方法）
      {検証手順の本文}
    pass_criteria: |           # 合格基準（反例条件を含む）
      {合格基準の本文}
    on_failure: |              # 不合格時の処置（任意。既定の処置と異なる特別な処置が必要な場合のみ記載。fix-and-reverify / record-in-findings の選択理由を含む）
      {不合格時の処置の本文}

# realization_actions: 実現面の変更方針（正規所有責務、変更すべき実現面、変更意図、検証との対応）を記録する（実現面変更方針の構造化ハンドオフ契約）。optional soft-contract
# artifact_actions とは分離した独立構造であり、REQ / Decision / Design の保存操作は artifact_actions が担い、実現物種別の enum を追加して責務を混在させない
# ADF 固有の成果物種別や適用プロジェクト固有の成果物種別を固定 enum として列挙しないドメイン中立契約とする
# 対象の手掛かり（パス、担当能力、正規所有 Design 等）は ownership_hints に自由形式で記録する
# 欠落時に後続工程は draft を拒否しない（soft contract）
# ただし実現面の変更がある場合は本セクションを出力する
# case-open が本セクションを Issue / Epic の execution contract へ投影する
realization_actions:
  - id: RA-{NNN}                # RA-NNN 形式の識別子（NNNは3桁ゼロ埋め連番）
    concern: {実現面の関心の1行要約}
    responsibility: {変更すべき正規所有責務の本文}
    ownership_hints: []         # 正規所有先・変更対象の手掛かりの自由形式 list（ドメイン中立）
    intent: {変更意図の本文}
    verification_refs: ["TS-{NNN}"] # 対応する test_strategy 項目 ID（TS-*）の list
    source_items: ["AG-{NNN}"]  # 対応する agreed_item ID（AG-*）の list

# review_dispositions: 採否判断（covered / rejected 等）の記録。optional soft-contract
review_dispositions:
  - id: RD-{NNN}                 # RD-NNN 形式の識別子
    source_ru: {RU-ID}         # optional: 単一の元 RU-ID（RU 入力でない場合は省略可）
    source_item: {item-id}     # 単一の元 item 識別子（複数指定不可）
    disposition: covered       # covered / partially_covered / rejected / not_applicable（必要に応じて superseded / stale_target）
    reason_code: {reason-code} # 判断理由のコード（例: already_satisfied、out_of_scope、superseded_by）
    reason: |                  # 人間可読の判断理由本文
      {判断理由の本文}
    evidence:                  # 根拠
      path: {file-path}        # 根拠ファイルパス（該当なし時は null）。promote 済み成果物等の削除可能性があるパスを記録する場合、prune 後も識別可能な代替識別子（RU 番号、learning タイトル、関連 Case 番号）を reason または path の併記として含める（evidence 記録規約: `agentdev-workflow-templates` Design「review_dispositions 証跡セクション」参照）
      section: {section}       # 根拠セクション（該当なし時は null）
      checked_at_commit: null  # req-define 生成時は null。case-open が確認 commit SHA を記録する
    related_removed_items: []  # 本判断により除外された関連項目の識別子リスト（該当なし時は空リスト）

# assembly_evidence: 局所修正・追記の組立検査証拠。optional soft-contract
assembly_evidence: []

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: false            # 単一 Issue で完結する場合は false
  decomposition: # optional: scale large 時、または Epic 構成が必要な場合の分解参考情報
  wave_hints: []                # optional: 技術的依存に基づく Wave 構成の参考
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

{合意内容の人間可読補足。検討経緯、不採用方針は含めない}