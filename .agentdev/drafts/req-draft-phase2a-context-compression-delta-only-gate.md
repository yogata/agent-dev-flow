---
draft_type: req_draft
topic_slug: phase2a-context-compression-delta-only-gate
status: draft
created_at: "2026-12-04T12:53:20+09:00"
source_rus: [RU-0340]
---


# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）
work_type: feature

# scale: standard / large（全 work_type で設定可）
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: |
  Phase 1（DEC-080）で確立した削除可能性と入口統制の土台の上に、次の 3 点を合意した。
  (1) learning pipeline と intake pipeline の昇格フィルタ、および learning-capture の入口フィルタに、世の中の一般知識の焼き直しを棄却し ADF 固有の差分のみを採用する Delta-Only 基準を組み込む。
  (2) 一般知識の焼き直しを主とする 5 スキル（agentdev-conventional-commits、agentdev-decision-guidelines、agentdev-architecture-advisory、agentdev-skill-authoring、agentdev-command-authoring）を廃止する。skill-authoring と command-authoring の ADF 固有差分は単一スキル agentdev-authoring へ統合し、残る 3 スキルの ADF 固有の規約は decision-file-manager、req-analysis、workflow-lifecycle へ吸収する。
  (3) 残存する 51 スキルの description を役割とトリガー条件のみへ圧縮し、合計文字数を 18,705 文字から 7,000 文字以下にする。
  既存 REQ への追記は REQ-125（昇格フィルタ）、REQ-038（蓄積対象の除外）、REQ-002（配布物の Delta-Only と description の記述内容）の 4 行である。DEC-080 は変更せず、後継の Decision も作成しない。

# auto_gate: case-auto 自走可否の判定材料
auto_gate:
  auto_ready: true
  # 未解決質問なし。STEP-8 で利用者の判断待ちとなった件の質問と回答は conflict_resolutions（CR-001、CR-009、CR-010）に記録する
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

# agreed_items: 合意された個別項目。artifact_actions.source_items から ID 参照される
agreed_items:
  - id: AG-001
    content: |
      learning pipeline と intake pipeline の取り込み・昇格の判定に、世の中の標準仕様、公式ガイドまたはモデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を棄却し、ADF 固有の契約と境界の差分のみを採用対象とする昇格フィルタ（Delta-Only）を組み込むこと。
      learning pipeline は処分区分の判定基準に、intake pipeline は採用・保留・却下の分類基準に組み込み、注意書きの追加だけを対策とする提案の棄却と同じ入口で適用すること。
  - id: AG-002
    content: |
      learning-capture に、一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目を保存対象から除外する入口フィルタ（Delta-Only）を組み込むこと。
      ADF 固有の契約や境界に起因する構造的欠陥または再現性のある事象のみを蓄積すること。
  - id: AG-003
    content: |
      一般知識の焼き直しを主とする次の 5 スキルを廃止し、5 スキルから 1 スキルへ統合して 4 スキルを純減させること。
      agentdev-conventional-commits、agentdev-decision-guidelines、agentdev-architecture-advisory を廃止する。
      agentdev-skill-authoring と agentdev-command-authoring の一般論と不要な references を全廃し、ADF 固有差分（配布物ゼロ汚染、配置境界、frontmatter 規約、共通ポリシー識別子の定義一覧等）のみの単一スキル agentdev-authoring へ縮退・統合すること。
  - id: AG-004
    content: |
      agentdev-conventional-commits が保持する ADF 固有のコミットメッセージ規約（日本語で記述すること、フッターの Refs: #N と Closes: #N の使い分け、ADF のコマンド名と Issue 番号の近接による意図しない GitHub の auto-close の回避）を、コミットを発行する workflow の共通規約へ吸収し、コミットメッセージ規約の正規所有者を 1 つにすること。
  - id: AG-005
    content: |
      agentdev-command-authoring の common-policy-identifiers.md を直接参照する repo-agentdev-integrity の ir-063.ts と rules.test.ts を移設先のパスへ同一変更で更新すること。
      lint_skills.ts、agentdev-inspect-skills、traceability/、skill-projection-manifest.yaml の参照も同期し、統合により共通ポリシー識別子の検査を含む既存の機械検査が無効化・縮退しないこと。
  - id: AG-006
    content: |
      agentdev-decision-guidelines が保持する ADF 固有の文書種別境界（Decision の作成可否条件、Decision を作成できない 10 条件、False Negative 防止基準）と、正規の原本が同スキルの Design にのみ存在する accepted Decision の更新規則を、agentdev-decision-file-manager へ統合すること。
      参照元（src/ の 15 箇所、traceability/agentdev-decision-guidelines.yaml 等）を整合更新すること。
  - id: AG-007
    content: |
      agentdev-architecture-advisory が保持する ADF 固有の接続要点（助言確認の実行条件、相談入力の 5 要素、出力の 4 ラベルと親エージェントの分類権限、助言の利用不可時のブロッカー報告）を agentdev-req-analysis へ最小吸収すること。
      参照元（src/ の 6 箇所）を整合更新すること。
  - id: AG-008
    content: |
      廃止・統合されたスキルへの dead link と解決されない参照が、src/、docs/、traceability/、skill-projection-manifest.yaml、ir-063.ts に残存しないこと。
  - id: AG-009
    content: |
      後方互換性、エイリアススキル、移行シムは残さないこと。廃止スキルへの参照はすべて同一変更で整理・張り替えること。
  - id: AG-010
    content: |
      配布物（src/）内に REQ-ID や docs/ 参照等のトレーサビリティ情報を混入させないこと。統合先へ移設する記述にも適用すること。
  - id: AG-011
    content: |
      残存する全スキル（統合後の 51 スキル）の SKILL.md frontmatter の description を、役割とトリガー条件のみの 1〜2 文（120 文字以内を目安）へ圧縮すること。
      冗長な USE FOR: / DO NOT USE FOR: の列挙と内部用語の列挙を削除すること。単独起動防止の soft guard を維持する 10 Workflow Skill は、必須の簡潔なトリガー項を保持したまま圧縮すること。
  - id: AG-012
    content: |
      全スキル合計の description 文字数が、現状の 18,705 文字から 7,000 文字以下になること。
  - id: AG-013
    content: |
      description の圧縮に機械的な文字数のハードキャップを新設しないこと。120 文字以内・1〜2 文は編集時の目安として適用すること。
  - id: AG-014
    content: |
      skill-projection-manifest.yaml 等の投影・同期対象を最新化すること。
  - id: AG-015
    content: |
      scripts/git-hooks/pre-push と同等の 3 検査（check_autogen_freshness.ts、repo-agentdev-integrity の全量整合性検査、bun test ./src/common/skills/repo-agentdev-integrity/scripts/）がすべてエラー 0 で通過すること。
  - id: AG-016
    content: |
      本変更に後続 Phase の作業を含めないこと。ワークフロー系・機能系スキルの大規模統合再編（Phase 2b）、agentdev-textlint-guard プラグインの全面廃止と他ガード群の見直し（Phase 3 前半）、コアワークフロー 8 スキルの本文スリム化（Phase 3 後半）、req-analysis / adversarial-review 等の本文からの一般論一掃と docs/designs/ の全面簡素化（Phase 4）は対象外とすること。

# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合する
# 要件行 ID の行番号（022、008、049、050）は現行本文の最大番号に 1 を加えた値であり、採番は Definition 保存内部責務の決定的スクリプトの結果を正とする
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-125.md
    source_items: ["AG-001"]
    content: |
      | REQ-125-022 | learning pipeline と intake pipeline の取り込み・昇格の判定は、世の中の標準仕様、公式ガイドまたはモデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を棄却し、ADF 固有の契約と境界の差分のみを採用対象とすること。この棄却を分類と処分の判定基準に組み込み、注意書きの追加だけを対策とする変更としないこと | TS-001 |
  - id: ACT-REQ-002
    artifact: req
    operation: append
    target: docs/requirements/REQ-038.md
    source_items: ["AG-002"]
    content: |
      | REQ-038-008 | learning-capture は、一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目を蓄積対象としないこと。ADF 固有の契約や境界に起因する構造的欠陥または再現性のある事象のみを蓄積すること |
  - id: ACT-REQ-003
    artifact: req
    operation: append
    target: docs/requirements/REQ-002.md
    source_items: ["AG-003", "AG-006", "AG-007", "AG-010"]
    content: |
      | REQ-002-049 | 配布成果物の本文は、ADF 固有の契約、境界、手順および正規所有者への名レベル参照のみを保持し、世の中の標準仕様や公式ガイドの翻訳・再記述、モデルが既に保持する一般論を保持しないこと。REQ-002-046 は技術固有知識の非保持を定め、本行は一般知識の再記述の非保持を定める |
  - id: ACT-REQ-004
    artifact: req
    operation: append
    target: docs/requirements/REQ-002.md
    source_items: ["AG-011", "AG-013"]
    content: |
      | REQ-002-050 | skill の description は skill の役割と発火条件を伝える最小限の長さとし、他 skill の責務一覧や内部用語の列挙を含まないこと。編集時の目安は 1〜2 文、120 文字以内とし、この目安を新たな機械検査の上限としないこと。REQ-027-002 が必須とする単独起動防止トリガー項は保持すること |
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-pipeline.md
    target_area: "## 提供する判断、操作"
    source_items: ["AG-001"]
    content: |
      ## 提供する判断、操作

      - inbox entry スキーマ（13フィールド。見出しは `## YYYY-MM-DD: タイトル` 形式）。スキーマの詳細実体は `references/inbox-and-evaluation-schema.md` の Inbox Entry Schema が所有する
      - 問題クラス分類基準
      - 意味評価の方針（固定軸・点数採点を設けず、評価根拠を意味記述する）
      - Anti-Bloat Gate（確率的・単発事象のルール化の棄却、Code over Prompt の対策優先順位、最小記述・既存置換。プロンプトを変更する昇格には構造的欠陥または複数回再現の証拠を必須とする。REQ-088-003）。取り込み・昇格の段階ではプロンプトへの注意書きのみを対策とする候補の棄却として適用し、実現先の選択は req-define が行う
      - Delta-Only の昇格フィルタ（世の中の標準仕様、公式ガイド、モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を、採用済み成果物の生成対象から棄却し、ADF 固有の契約と境界の差分のみを採用対象とする）。該当するクラスタは処分区分の rejected として処理し、棄却理由に Delta-Only への該当を記録する。注意書きの追加だけを対策とする提案の棄却と同じ入口フィルタとして適用する
      - evaluation-report スキーマ
      - prune 方針（昇華時必須）
      - 処分区分（7処分区分 + duplicate）
      - artifact lifecycle（inbox → deferred → promoted）。`deferred/` は deferred カテゴリ（7廃棄判定カテゴリの1つ）のエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の living pool である
      - 構造改善先分類（学びの反映先評価。REQ-038-005）
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-intake-pipeline.md
    target_area: "## 提供する判断、操作"
    source_items: ["AG-001"]
    content: |
      ## 提供する判断、操作

      - 期間解釈（「直近1週間」「今月」等）
      - データ取得（gh CLI によるクローズ済み Issue/PR 取得）
      - 構造的検出
      - LLM 全文解析
      - intake item 生成
      - Review 観点、採用/保留/却下判定（確率的・単発事象をプロンプトへのルール追加対象から棄却する Anti-Bloat Gate を含む。REQ-088-003）
      - Delta-Only の昇格フィルタ（世の中の標準仕様、公式ガイド、モデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を、採用・昇格の対象から棄却し、ADF 固有の契約と境界の差分のみを採用対象とする）。該当する item は「却下」に分類し、却下理由に Delta-Only への該当を記録する。注意書きの追加だけを対策とする提案の棄却と同じ入口フィルタとして適用する
      - Split Rule（intake / learning 分離）
      - Git 永続化手順
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_area: "## 提供する判断、操作"
    source_items: ["AG-002"]
    content: |
      ## 提供する判断、操作

      - 自律的検知、抽出
      - 1トピック1ファイル形式での learning item 生成: 保存先は .agentdev/backlog/learning/inbox/YYYY-MM-DD-<slug>.md
        （命名規則と YAML Frontmatter スキーマ〔id: learn-YYYYMMDD-<slug>、created_at: YYYY-MM-DD、source、
        status: inbox〕は .agentdev/backlog/intake/inbox/ と同一構造とする）。ファイル本文は13フィールド形式
        （問題事象、発生局面、検知方法、根本原因、自律対応内容、ユーザー確認有無、Decision/REQ/spec 影響、
        横展開観点、再発条件、予防策候補、想定反映先、関連、タグ）を保持する
      - Split Rule（learning vs intake 分離）
      - 保存対象の絞り込み（構造的欠陥または再現性のある事象のみ。単発の確率的ミスは蓄積しない）
      - Delta-Only の入口フィルタ（一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は蓄積しない。ADF 固有の契約や境界に起因する構造的欠陥または再現性のある事象のみを蓄積する）
      - 閾値チェック（inbox ディレクトリ内の item 15件以上で promote 提案）
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_area: "## 現在の動作"
    source_items: ["AG-002"]
    content: |
      ## 現在の動作

      - ユーザー承認なしで `inbox/` に追記
      - git 永続化は呼出元 command（case-ready / case-revise / case-open / case-close）の責務（後述「呼出元 command 契約」参照）
      - 実観測ベース（実際に検知、回避、修正した問題のみ）

      - 保存対象は構造的欠陥または再現性のある事象に限定する。LLM の確率的な見落とし・手順抜け・単発の環境揺らぎは保存しない（REQ-038-001）
      - 一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は保存しない（Delta-Only の入口フィルタ）
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_area: "## 対象外"
    source_items: ["AG-002"]
    content: |
      ## 対象外

      - 一般的なノートテイク
      - 文書生成
      - 昇格判断（learning-promote 責務）
      - Decision/REQ/spec 作成
      - 一般知識の不足を補う説明や一般的な解説の追記（ADF 固有の契約や境界に起因しない学習項目。Delta-Only の入口フィルタ）
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-learning-capture.md
    target_area: "## 検証観点"
    source_items: ["AG-002"]
    content: |
      ## 検証観点

      - 実観測ベースか（実際に検知、回避、修正した問題のみ）
      - 13フィールドの完備性
      - learning と intake の分離遵守（Split Rule）

      - 保存対象が構造的欠陥または再現性のある事象に限定されているか（単発の確率的ミスを蓄積していないか）
      - 一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目を蓄積していないか（Delta-Only の入口フィルタ）
  - id: ACT-DESIGN-007
    artifact: design
    operation: append
    target: docs/designs/skills/agentdev-decision-file-manager.md
    target_area: "## Decision の文書種別境界と作成可否条件"
    placement: after_anchor
    anchor: "## 検証観点"
    source_items: ["AG-006"]
    content: |
      ## Decision の文書種別境界と作成可否条件

      Decision を作成するか、REQ、Design、guide の更新として扱うかを判定する境界を本 Design が所有する（REQ-001-023、REQ-001-024）。Decision の作成要否を判定する工程（req-define の Decision 判断）は本節を適用する。適用順序は「作成可否条件」、「Decision を作成できない 10 条件」、「False Negative 防止基準」の順である。

      ### 作成可否条件（主題適格の最終境界）

      - 新規 Decision は、旧判断を置き換える新しい「あるべき状態」の意思決定が存在する場合のみ作成する
      - Decision は将来の構造、責務境界、運用原則などの「あるべき状態」を意思決定として記述する
      - 削除、廃止、移行、統合、再構築、完全削除そのものを主題にした Decision は作成しない
      - 過去判断を現行基盤から外すだけの場合は、新規 Decision ではなく `retire` / `supersede` で処理する
      - Decision 作成前に既存 accepted Decision との内容重複を確認し、重複時は新規 Decision 作成ではなく既存 Decision の UPDATE を優先する（REQ-001-051）

      ### Decision を作成できない 10 条件

      次に該当する変更は、アーキテクチャ上の重要性などの評価基準に該当しそうであっても Decision として扱わず、REQ、Design、guide の更新として扱う。

      1. 仕様変更のみ（技術的決定を含まない仕様の変更、追加、整理）
      2. command 動作仕様（コマンドの入力、出力、振る舞いの定義）
      3. workflow 定義（ワークフローの状態遷移、フェーズ定義、パイプライン定義）
      4. 命名規約、ディレクトリ規約
      5. artifact contract 変更（REQ、Decision、Design 等の文書形式、frontmatter 規約の変更）
      6. 運用ルール（運用手順、レビュープロセスの変更）
      7. template 変更（テンプレート形式、セクション構成の変更）
      8. 入出力形式（コマンドの入出力形式の変更）
      9. 非技術的合意（技術的決定を伴わない合意事項、方針の記録）
      10. 既存文書種別への適合（内容が既存の REQ、Design、guide の適用範囲に収まる場合）

      ### False Negative 防止基準

      Decision 要否判定で次の兆候が検出された場合は、10 条件に該当しそうであっても技術判断の有無を再度確認する。

      | 兆候 | 確認内容 |
      |---|---|
      | 文書種別が境界上 | REQ、Design と Decision の境界付近にある場合、技術判断を含むか再確認する |
      | 既存 Decision の内容が Design 相当 | 既存 Decision に振る舞い、schema 記述が含まれる場合、Design への移管を検討する |
      | 新規 Decision の必要性が微妙 | 10 条件に該当するが、将来の設計、運用、文書システムを制約する決定を含む場合は例外として Decision を認める |

      false negative（Decision が必要なのに見逃すこと）を防止する。false positive（不要な Decision の作成）は後で整理できるため、微妙な場合は Decision 側に寄せる。ただし作成可否条件の作成不可条件（作業手段を主題とするもの等）に該当する場合は寄せの対象外とし、`retire` / `supersede` または REQ、Design、guide で処理する。
  - id: ACT-DESIGN-008
    artifact: design
    operation: append
    target: docs/designs/skills/agentdev-decision-file-manager.md
    target_area: "## accepted Decision の更新規則"
    placement: after_anchor
    anchor: "## accepted Decision 直接編集チェックリスト"
    source_items: ["AG-006"]
    content: |
      ## accepted Decision の更新規則

      accepted Decision を意味的に不変とし、明示承認後の非意味修正と無効条項整理、後継 Decision を必要とする意味変更を分離する（REQ-001）。
      Decision file manager、document-model の accepted Decision 更新規則を本契約へ統一する。

      ### 直接更新可能な非意味修正（6件）

      明示承認後に直接更新できる非意味修正は次の6件とする。
      各変更は非意味修正分類へ一意に割り当てる。

      1. 誤字または文字化けの修正
      2. 壊れたリンクまたは誤ったファイルパスの修正
      3. タイトルと本文の不一致修正
      4. 意味を変えない表記統一
      5. 決定内容でも制約でもない移行時ラベルの除去
      6. 履歴注記、関連リンク、日付などの補助情報修正

      ### 上位の契約と矛盾した無効条項の整理

      上位の契約と矛盾して無効となった条項の整理は、明示承認後に単一 Decision 内の直接改訂として実施できる。
      無効条項の除去または現行規範に一致させる書き換えに限定し、整理対象外の決定の意味は変更しない。
      複数 Decision にまたがる部分置換の整理は直接改訂とせず、統合整理（後継 Decision による置換と旧 Decision の廃止）で処理する。

      ### 後継 Decision を必要とする意味変更（6件）

      後継 Decision を作成せずに直接編集できない意味変更は次の6件とする。
      各変更は意味変更分類へ一意に割り当てる。

      1. 決定内容の追加または削除
      2. 適用範囲の変更
      3. 必須条件または制約の変更
      4. 正規所有者の変更
      5. 採用方式の変更
      6. 外部から観測可能な結果の変更

      ### 直接更新の実行条件

      - 直接更新前に明示承認記録が存在すること
      - 非意味修正と無効条項整理は Decision file manager のチェックリスト（本 Design「accepted Decision 直接編集チェックリスト」）で確認する
      - 意味変更を表記修正として扱わない
      - Report へ規範要件または必達条件を移さない
      - accepted Decision の過去版を無言で書き換えない

      ### DEC-001 の移行時識別子の扱い

      - DEC-001 の WS-9 は非意味ラベルとして除去できる（決定内容を変更しない）
      - 案B は決定内容を具体文で維持し、案番号だけを除去できる
      - 10シナリオを抽象条件へ変更する場合は後継 Decision を作成する（直接編集しない）
      - 10シナリオの定義は Design、実行結果は Release Report が所有する
      - Release Report に規範表現が存在しない
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-decision-file-manager.md
    target_area: "## 提供する判断、操作"
    source_items: ["AG-006"]
    content: |
      ## 提供する判断、操作

      - Decision 番号採番（最大番号 +1、欠番再利用禁止）
      - CREATE / APPEND / UPDATE 操作モード選択
      - Decision を作成するか、REQ、Design、guide の更新として扱うかの判定基準（作成可否条件、Decision を作成できない 10 条件、False Negative 防止基準。本 Design「Decision の文書種別境界と作成可否条件」参照）
      - accepted Decision の更新規則（非意味修正、無効条項の整理、後継 Decision を必要とする意味変更の区分。本 Design「accepted Decision の更新規則」参照）
      - ステータス遷移ルール（proposed → accepted → deprecated / superseded）
      - 整合性チェック（frontmatter、ID、日付フォーマット、ステータス遷移）
      - 現行 Decision（`docs/decisions/DEC-{NNN}.md`）と廃止 Decision（物理削除、または各 retired/ ディレクトリへの移動）の区別
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-decision-file-manager.md
    target_area: "## 対象外"
    source_items: ["AG-006"]
    content: |
      ## 対象外

      - 要件分析手法（`agentdev-req-analysis` 担当）
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-decision-file-manager.md
    target_area: "## accepted Decision 直接編集チェックリスト"
    source_items: ["AG-006"]
    content: |
      ## accepted Decision 直接編集チェックリスト

      accepted Decision へ直接編集を実施する場合、次のチェックリストを全て満たすことを確認する（REQ-001、本 Design「accepted Decision の更新規則」準拠）。

      ### 事前確認

      - [ ] 対象 Decision の status が `accepted` である
      - [ ] 当該編集が非意味修正6件のいずれか、または上位の契約と矛盾した無効条項の整理に該当する
      - [ ] 無効条項の整理を除き、当該編集が意味変更6件のいずれにも該当しない
      - [ ] 無効条項の整理の場合、単一 Decision 内の整理であり、複数 Decision にまたがる部分置換の整理でない
      - [ ] 明示承認記録が存在する

      ### 事後確認

      - [ ] 決定内容、適用範囲、必須条件、制約、正規所有者、採用方式、観測可能結果が変更されていない（無効条項の整理の場合は、整理対象条項を除く残存決定について変更されていない）
      - [ ] 意味変更を表記修正として扱っていない
      - [ ] accepted Decision の過去版を無言で書き換えていない
      - [ ] Report（Release Report 等）へ規範要件または必達条件を移していない

      ### 非意味修正6件の確認

      編集内容が次のいずれかに該当することを確認する。

      1. 誤字または文字化けの修正
      2. 壊れたリンクまたは誤ったファイルパスの修正
      3. タイトルと本文の不一致修正
      4. 意味を変えない表記統一
      5. 決定内容でも制約でもない移行時ラベルの除去
      6. 履歴注記、関連リンク、日付などの補助情報修正
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-decision-file-manager.md
    target_area: "## See Also"
    source_items: ["AG-006", "AG-008"]
    content: |
      ## See Also

      - [agentdev-req-file-manager.md](agentdev-req-file-manager.md)
      - REQ-001（Decision ライフサイクル標準化）
  - id: ACT-DESIGN-013
    artifact: design
    operation: append
    target: docs/designs/skills/agentdev-req-analysis.md
    target_area: "## アーキテクチャ助言サブエージェントの委譲契約"
    placement: after_anchor
    anchor: "## プロジェクト知識の参照観点"
    source_items: ["AG-007"]
    content: |
      ## アーキテクチャ助言サブエージェントの委譲契約

      req-define が要件を確定する前にアーキテクチャ上の影響を確認するためにアーキテクチャ助言サブエージェント（harness 側で選定）へ委譲する際の契約を本 Design が所有する（REQ-003-007、REQ-003-008、REQ-003-009、REQ-003-010）。助言は判断材料であり、最終的な分類と確定は親エージェントが行う。委譲時の判断、承認、副作用発動の境界の正規所有は REQ-003、委譲契約の様式の正規所有は delegation-contracts Design であり、本節は ADF 固有の接続要点のみを記述する。一般的なアーキテクチャレビューの方法論は含めない。

      ### 実行条件

      req-define は次のいずれかに該当する場合、ドラフト完了前かつ Decision 判断の確定前にアーキテクチャ助言サブエージェントへ確認する。

      - 既存 REQ、Decision、Design との衝突可能性
      - 新規 Decision 作成または既存 Decision 更新の候補
      - command、skill、workflow、docs の責務境界変更
      - 外部実行手段、OpenCode プラグイン、サブエージェントの責務境界への影響
      - 複数コマンドにまたがるアーキテクチャ判断
      - ユーザー合意だけでは技術的妥当性を確定しづらい場合

      呼出位置は req-define の要件展開の後、Decision 判断の前である。Decision 判断が確定した後の確認は対象外である。

      ### 相談入力の標準テンプレート

      親エージェント（req-define）が次の 5 要素の標準テンプレートで入力を組み立て、欠落要素がないか確認してから渡す。

      | 要素 | 内容 |
      |------|------|
      | 要件候補 | 今回確定しようとする要件行候補、対象範囲 |
      | 衝突候補 | 既存 REQ、Decision、Design との矛盾、責務境界変更候補 |
      | Decision 候補 | 新規 Decision 作成または既存 Decision 更新の候補 |
      | 既存 Decision との関連 | 既存 Decision との意味的重複、適用範囲の重なり、relates-to 関係 |
      | 親エージェントの判断質問 | アーキテクチャ助言サブエージェントに答えてほしい具体的質問、未決分岐 |

      Design 分離候補は要件候補、衝突候補に付随情報として併記し、独立要素とはしない。

      ### 出力の 4 ラベル構造（soft-contract）

      アーキテクチャ助言サブエージェントへの出力を 4 ラベル構造で要求する。ラベル構造は soft-contract とし、厳格なスキーマ検証を導入しない。アーキテクチャ助言サブエージェントは推奨方針、設計リスク、Decision 要否判断、衝突解消方針、根拠ファイル、確信度を助言内容として含め、各助言にラベルを付ける。最終的なラベル分類の権限は親エージェントが保持する。

      | ラベル | 意味 | 親エージェントの扱い |
      |--------|------|---------------------|
      | 確定事項 | 既存文書またはユーザー合意で裏付けられた内容 | ドラフト本文へ反映可能 |
      | 推定事項 | 裏付けがなく推定に留まる内容 | 確定事項としてドラフトへ混入させない |
      | ユーザー確認事項 | ユーザー合意が必要な内容 | ユーザーへ確認する |
      | ブロッカー | 解決不能な未決事項 | ブロッカーとして報告する |

      ### 親エージェントの分類権限と利用不可時の取り扱い

      - 親エージェントはアーキテクチャ助言サブエージェントが付けたラベルを参考にしつつ、最終的な分類を自身で確定する
      - 既存文書またはユーザー合意で裏付けられていない内容を要件本文へ確定事項として混入させない（REQ-003-008）
      - 未決事項が残る場合、req-define は要件doc生成へ進まず壁打ちへ差し戻す（REQ-003-010）
      - 外部助言エージェントが利用できない状態で実行条件に該当する場合、req-define はブロッカーとして報告し、静かにスキップしない（REQ-003-009）
      - アーキテクチャ助言サブエージェントはファイル編集主体ではなく、ドラフト、REQ、Decision、Design、Issue、PR を直接更新しない

      ### 起動方法

      アーキテクチャ助言サブエージェントの具体的な起動方法と実行制御パラメータは AGENTS.md および references/<harness>.md が配置する。配布物は起動手段を固定せず、相談プロトコルの知識のみを提供する。
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-req-analysis.md
    target_area: "## 提供する判断、操作"
    source_items: ["AG-007"]
    content: |
      ## 提供する判断、操作

      - ユーザーストーリー、完了条件、境界条件の展開
      - 要件行の品質観点（要件性チェックリスト、1行1関心、肯定文主文、粒度、配置妥当性。REQ 分析における意味品質の正規所有）
      - 状態要件と反映作業の分類基準（分類ゲート）
      - REQ/Design 境界判定基準（REQ-001-067〜068）
      - 壁打ちメソドロジー（未決分岐解消、回答分類: Confirmed / Inferred / Unknown / User Decision / Out of Scope）
      - Decision 閾値判定ブリッジ
      - アーキテクチャ助言サブエージェントの委譲契約（助言確認の実行条件、相談入力の 5 要素、出力の 4 ラベルと親エージェントの分類権限、利用不可時のブロッカー報告。本 Design「アーキテクチャ助言サブエージェントの委譲契約」参照）
      - 複数 RU 入力受付、統合/分離判定、操作単位ごとの出力生成
      - Epic 規模検出、Wave 候補、依存関係の記録
      - チェックボックス品質基準（測定可能、一意、実装可能）
      - 信頼境界を扱う対象の非機能受け入れ条件観点（REQ-004-050〜053）
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-req-analysis.md
    target_area: "## See Also"
    source_items: ["AG-007", "AG-008"]
    content: |
      ## See Also

      - [agentdev-req-file-manager.md](agentdev-req-file-manager.md)
      - [agentdev-req-structure-diagnostics.md](agentdev-req-structure-diagnostics.md)
      - [commands/req-define.md](../commands/req-define.md)
      - REQ-004（要件定義、保存）
  - id: ACT-DESIGN-016
    artifact: design
    operation: append
    target: docs/designs/skills/agentdev-workflow-lifecycle.md
    target_area: "## コミットメッセージ規約"
    placement: after_anchor
    anchor: "## 検証観点"
    source_items: ["AG-004"]
    content: |
      ## コミットメッセージ規約

      コミットを発行する workflow が共通して従うコミットメッセージ規約の適用境界を本節が示す。規約は、コミットメッセージの記述言語、Issue の参照とクローズの使い分け、コマンド名と Issue 番号の近接による意図しない GitHub の auto-close の回避を扱う。
      規約の本文は agentdev-workflow-lifecycle の SKILL 本体の「コミットメッセージ規約」節が単一原本であり、本 Design、各 Workflow Skill、command は本文を複製せず名レベルで参照する。Conventional Commits の書式など世の中の標準仕様は、この Design と配布物に再記述しない。

      - コミットを発行する Workflow Skill と command は、コミットメッセージを組み立てる Step で SKILL 本体の「コミットメッセージ規約」節への名レベル参照を保持する
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-workflow-lifecycle.md
    target_area: "## 提供する判断、操作"
    source_items: ["AG-004"]
    content: |
      ## 提供する判断、操作

      - 工程対応（マクロ: `req-define` による要求合意と `case-auto` による標準実行。マイクロ: `case-auto` が駆動する内部 lifecycle 段階。Definition 構成ごとの段階の対応は SKILL 本体の「経路一覧」を参照し、各段階内の STEP は各 Workflow Skill が所有する）
      - work_type 分類（4値）
      - スケール判定（全 work_type を対象に、SKILL 本体の「スケール判定基準」に従い要件の複雑さと実装スコープシグナルで判定する）
      - 実装スコープシグナル確認（ドラフト内実装詳細セクション検出時の scale: large 昇格判定、REQ-004-018）
      - 前工程からの引き継ぎ判定、停止条件（`agentdev_handoff: true` 検出時）
      - SSoT 遷移
      - ラベル体系
      - コミットメッセージ規約（コミットを発行する workflow の反復規則。本 Design「コミットメッセージ規約」参照）
  - id: ACT-DESIGN-018
    artifact: design
    operation: create
    target: docs/designs/skills/agentdev-authoring.md
    target_design:
      operation: create
      domain: skills
      slug: agentdev-authoring
    source_items: ["AG-003", "AG-005", "AG-010", "AG-011"]
    content: |
      <!-- ADF-COVERS(implementation): REQ-002-013, REQ-002-014, REQ-002-015 -->
      <!-- ADF-COVERS(verification): REQ-002-004 -->

      # `agentdev-authoring` Design

      ## 目的

      ADF の配布成果物（command、skill、template）を新規作成、変更、分割、統合する際に適用する ADF 固有の契約、境界、様式を提供する知識ベースである。世の中の標準仕様、公式ガイド、モデルが既に保持する一般論の再記述は保持せず、ADF 固有の差分のみを記述する（Delta-Only）。

      ## 適用対象

      - command、Workflow Skill、Capability Skill、template の新規作成、変更、分割、統合
      - 配布成果物の frontmatter、配置、参照、委譲定義、完了報告の様式
      - 共通ポリシー識別子（`POL-` 接頭辞）の定義と参照
      - 配布成果物の記述基準（lint_skills が参照する正典）

      ## 提供する判断、操作

      ### frontmatter と命名の規約

      - skill の frontmatter は `name` と `description` の 2 フィールドのみとする。`name` は YAML スカラーとしてディレクトリ名と同じ値を書き、バッククォートを付与しない（引用符ごと値として解釈され、ディレクトリ名との不一致を生じるため）。`description` は 3 人称で書く
      - command の frontmatter は `description` のみとする。`agent`、`pattern`、`workflow_route`、`branch_type`、`labels` を宣言しない。実行エージェントの固定は harness 側の設定へ委譲する
      - ADF 固有の frontmatter フィールドを追加しない。プレースホルダと frontmatter の拡張は harness の仕様に従う

      ### 配置境界

      - 実行時に配布物として読まれるか、執筆時にだけ参照される資料かで配置を判定する。実行時配布物は skill、script、template へ配置し、執筆時にだけ参照される規範は Design、Decision、guide へ配置する
      - skill の `references/` には実行時配布物のみを含め、執筆時にだけ参照される資料を含めない
      - command 固有の実行手順を skill にせず command に置く。複数 workflow 共通の能力は Capability Skill とし、workflow 固有の工程は Workflow Skill が所有する。両者を同一 skill に混在させない
      - command 本文と skill 本文が参照するパスは実行時パス（`.opencode/` 配下）とする。source ツリー（`src/` 配下）のパスは導入先環境に投影されないため、配布物の本文に書かない
      - command は Workflow Skill を名レベルで参照し、STEP 内部のパスに直接依存しない。command 固有の Step 番号を skill 側に保持しない
      - 参照は実在するパスか概念名で示し、自然言語のラベルだけで参照しない。skill から command を参照するときは Step 番号ではなく概念名を使う

      ### 配布物ゼロ汚染（配布依存境界）

      - 発番済みの識別子（要件行 ID、Decision 番号等）を配布物の本文に書かない。規範を参照する場合は宣言フィールド名または概念名で参照する
      - 記載例とサンプルは fenced code block とプレースホルダ表記で書く。プレースホルダは `REQ-{NNNN}-{NNN}`、`TS-{NNN}` のような digits を持たないトークンとし、具象の識別子を本文の行内に書かない
      - 検証エンジンの識別子分類規則（プレースホルダ形式は具象 ID として検出しない）は変えない前提の運用規律である
      - ADF-COVERS 対応宣言は docs 配下の正規成果物に配置し、配布物の本体には書かない
      - 配布物の本文と references に `docs/designs/**` の内部パスを固定知識として直接記述しない。project docs の参照は skill extension に集約し、その配置と読込契約は project extensions の Design が正規所有する
      - 具象 ID の実例が不可欠な場合は、PR 作成の前に配布依存境界の検査（check_distribution_boundary.ts の --profile source）を実行し、新規違反 0 件を確認する
      - 公開対象版の release projection に含まれるファイルにも同じ制約を適用する。whole-line 形式の対応宣言コメントは配布依存境界の検査の既存の除外（IR-059）の対象であり、release projection 内での宣言配置を制限しない
      - 操作の廃止を伴う Case で test strategy に全文検索の対象を定義する際は、repo-local の実体（`.opencode/skills/` 配下の checker やテスト）を検査対象に含めるか否かを明示的に判断する
      - 配布物を変更する場合は配布依存境界の検査を変更のたびに実行する

      ### 共通ポリシー識別子

      - 複数箇所から参照、検査、強制される共通ポリシーに限り、`POL-` 接頭辞と kebab-case からなる安定した識別子を付ける。意味に基づいて名付け、定義は 1 回だけ行う
      - 識別子の定義一覧は `references/common-policy-identifiers.md` が所有する。配布物からは識別子全体をコードスパンで参照する。定義されていない参照、重複定義、廃止した番号の残存は検証エンジンの規則が検出する
      - command 固有の利用者向け境界には識別子を付けず本文に記述する

      ### Workflow Skill Soft Guard（REQ-027-002）

      - 単独起動を防止すべき Workflow Skill の description の DO NOT USE FOR に置く簡潔なトリガー項: 単独起動（対応する /agentdev/* コマンド経由で利用すること）
      - 適用対象は内部 lifecycle 段階の 5 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動の 5 Workflow Skill（backlog-review、inspect-docs、inspect-promote、intake-promote、learning-promote）である。公開操作に対応する 9 Workflow Skill は soft guard を持たず直接起動できるため適用対象外である。公開操作の集合の正は正規参照表（src/common/commands/agentdev/README.md）である
      - 二層様式の正規所有は workflow-skill-model Design「soft guard の二層様式」である。description には soft guard のマーカー語、内部 ID、運用規則の散文を置かない

      ### skill 記述基準（層1〜3）

      #### 層1: description のコスト抑制

      - description は機能概要とトリガーを伝える最小限の長さとする。編集時の目安は 1〜2 文、120 文字以内とする。単体上限 600 文字（検証不通過）、集約予算は平均 350 文字 × N（N = SKILL.md 実ファイル数、超過時 warn）、OpenCode 仕様上限 1024 文字は検証不通過の安全線とする
      - description に運用規則、内部 ID、soft guard マーカー語（`soft guard`、`直接起動`）を含めない。それらは本文または権威文書へ置く

      #### 層2: 記述の単一所属

      - description は skill の役割を 1 文で述べ、発火条件を必要な最小限の長さで続ける。誤トリガー対策が必要な場合に限り DO NOT USE FOR に少数項目を置く。`USE FOR:` / `DO NOT USE FOR:` の記載を必須としない。他スキルの責務一覧を DO NOT USE FOR として列挙しない。経路案内は README 入口表へ集約する
      - 本文に `## USE FOR` / `## DO NOT USE FOR` セクションを description と二重に保持しない
      - 制約・ガードレールは command か skill のいずれか一方だけが所有する。「詳細は〜参照」の定型はファイル内 1 回まで。機械検査化に必要な例外規則は次のとおり: (1) project extensions 読込の boilerplate 行（5セクション読み込み手順の定型参照行）は消費対象、(2) project-extensions スキル本文の定義言及（extension 機構そのものの説明としての参照）は例外扱いとする
      - references/ の分割は相互排他または稀にしか併用しない文脈に限る。頻用併用の内容は分割しない。300 行超の参照ファイルは目次を付ける
      - 頻用併用信号規則: 参照選択表の同一行に複数の reference が併記されている状態は頻用併用の信号であり、統合候補として審査する。併記が常態化する場合は当該 references の統合を検討する

      #### 層3: 指示のスタイル

      - 工程は前提条件・出力契約・検証基準で記述する。決定論性は検証（QG・validator）で保証する
      - 同一スキル内のルールは少数の不変条件へ集約する（目安: 主要不変条件 10 件以内/スキル、超過時は変換対照表へ例外理由を記録）
      - 否定命令は硬い境界（課金・認証・破壊的操作の禁止等）に限って使う。工程上の選好は肯定形の不変条件で表現する
      - harness や実行基盤の責務・既定動作の再説明を配布物に書かない
      - Markdown 見出し・表などの構造は維持し、削るのは分量と手続き性とする

      ### 機械検査

      検証不通過: 1024 超過、単体 600 超過、USE FOR 二重保持、description 内マーカー語・内部 ID、簡潔トリガー項欠落、300 行超 references の目次欠落。warn: 集約予算（平均 350×N）超過。実装は lint_skills（repo-agentdev-integrity）である。120 文字の目安は機械検査の対象としない。

      ### テスト対象（プロンプト本文の文言を固定しない）

      - テストはコード / CLI の振る舞いと構造不変条件のみを対象とする。SKILL.md や references/ のプロンプト本文の日本語文言を文字列照合で固定する検証を書かない
      - 記述削減・抽象化・機械的リライトに先立つ固定トークンの事前 grep は行わない。変更により構造不変条件が変わった場合は、構造を固定する契約テストの期待値を更新する
      - Workflow Skill の単独起動防止トリガー項など、ハーネスの起動判定が依存する構造要素は構造不変条件として検証できる

      ### 委譲定義の執筆基準

      - command や Workflow Skill がサブエージェントへ委譲する場合、委譲定義は入力、副作用境界、出力契約、capture と引継ぎの 4 必須欄で記述する
      - 許可する操作は具体名列挙とし、包括値を用いない。サブエージェントに保存、Issue や PR の更新、commit、push、ユーザー確認を委譲しない
      - 中間成果は部分採用、修正、却下の別と却下理由を記録する。Design、REQ、Decision、コードは逐語で置換し、Issue、PR、報告は意味を保った書き直しとする
      - command は他 skill の `references/` の内部パスを直接指定せず、skill 名と責務名までで参照する
      - 委譲時の判断、承認、副作用発動の境界の正規所有は REQ-003、委譲契約の様式の正規所有は delegation-contracts Design であり、本 Design は執筆時の適用のみを記述する

      ### command の構成基準

      - 最上位の Step は整数のみとし、細分番号（4-1 等）は skill へ置く。`10.5`、`10a` の表記は使わない。保存、commit、push、ユーザー確認を伴う処理は最上位 Step に置く
      - 工程の要約は前提条件、出力契約、検証基準を表形式（前得出力検証表）で記述する。様式の詳細は本 Design が正規所有する
      - 権威情報源の宣言はコマンド本文に 1 回までとする（dispatch と soft guard の宣言節を除く）
      - ガードレールは硬い境界と肯定形の不変条件へ分類して集約し、工程上の選好を番号付きで列挙しない
      - 要件行には振る舞い、制約、状態のみを書き、Step 番号への参照やコマンド実装の詳細を混入させない
      - 完了報告の種別は本文に直接保持せず、種別のパスと選択条件と置換変数のみを保持する
      - 共通処理は共通の skill または script に集約する。`references/` を正規のパスとし、`reference/` 等の別名を使わない

      ### サブエージェント編集安全性

      - サブエージェントは worktree の root の外を編集しない。編集前にパスの前置確認とファイルの存在確認を行う
      - source path（`src/` 配下）と投影先（`.opencode/` 配下）を区別する

      ### 文章品質観点（作成時）

      skill 作成時に次の文章品質観点を検査し、違反を残さない。文章表層品質の判定基準は textlint 共通基盤の規則構成（標準規則とプロジェクト用語 prh 辞書）、契約は配布物の文章品質契約 REQ（REQ-053）である。

      - メタ指示残留: 実行時に意味を持たない LLM 宛指示文を残さない
      - 文の完結性: 主述が完結しない文を残さない
      - 自然な日本語: 無根拠な英単語混在を行わない。英字は用語政策の許容リストに基づく用語に限る
      - 規範関係明示: 「〜を正とする」「〜が正」は規範原本への参照を伴い、定義元・参照元・所有関係のいずれかを一義的に判断できる場合に限り使用する
      - 名詞連結: 過長な名詞連結列を残さず、読み手の切れ目を示す
      - 条件連結: 1 文に 3 以上の条件節を連結しない

      ## 参照する references

      - `references/common-policy-identifiers.md`（共通ポリシー識別子の定義一覧。検証エンジンの共通ポリシー識別子の規則が参照する）
      - `references/command-authoring-standards.md`（command の構成基準と Step 表記の詳細）
      - `references/delegation-standards.md`（委譲定義の執筆基準の詳細）
      - `references/review-checklist.md`（配布成果物を変更する際の確認観点）
      - `references/placement-and-granularity.md`（配置判断フローと粒度の詳細）
      - `references/design-principles.md`（参照記述規則と See Also 記述規約）
      - `references/review-protocol.md`（frontmatter の name 規約とサブエージェント編集安全性）
      - `references/runtime-path-rules.md`（実行時パスと source path の対応）

      ## 現在の動作

      - ADF 固有の契約、境界、様式のみを記述し、公式ガイドや標準仕様の翻訳・再記述を保持しない
      - lint_skills は本 Design の skill 記述基準（層1〜3）と機械検査を正典として参照する
      - 共通ポリシー識別子の検査は `references/common-policy-identifiers.md` を定義の実体として参照する

      ## 対象外

      - 一般的な skill、command の執筆方法論（公式ガイドや標準仕様に由来する内容）
      - workflow の工程設計、要件分析、Decision 判断（各 Workflow Skill、Capability Skill が担当）
      - 個別の実装手順（文字コード、シェル呼出方法、一時ファイル操作は script またはプロジェクト知識が担当）
      - 検証エンジンの実装（repo-agentdev-integrity が担当。本 Design は lint_skills が参照する記述基準の正典を提供する）

      ## 検証観点

      - frontmatter と命名の規約に従っているか（lint_skills の frontmatter 検査）
      - description が記述基準（層1〜3）に従っているか（単体上限、集約予算、マーカー語、内部 ID、二重保持、簡潔トリガー項）
      - 配布物に発番済み識別子や docs 参照が混入していないか（配布依存境界の検査）
      - `POL-` 識別子の定義と参照が一意か（検証エンジンの規則による検出）
      - references に執筆時にだけ参照される資料が混入していないか

      ## See Also

      - [workflow-skill-model.md](../workflows/workflow-skill-model.md)
      - [project-extensions.md](../foundations/project-extensions.md)
      - [agentdev-inspect-skills.md](agentdev-inspect-skills.md)
      - REQ-002（配布成果物の責務境界）

# conflict_resolutions: 壁打ち・照合で解消された衝突の記録。後続コマンドは同じ内容をユーザーへ再確認しない
conflict_resolutions:
  - id: CR-001
    conflict: REQ-117-008 の末文「他 skill の description への全面的な一括変更は行わない」が、全スキルの description の一括圧縮（AG-011）と対立して見える。
    question: >-
      UQ-1: REQ-117-008 の末文を本 Case で変更するか。(a) REQ-117-008 を変更しない。(b) 本 Case で末文を削除または改訂する。
    answer: >-
      (a) REQ-117-008 を変更しない。
    decision_source: 利用者の判断（2026-12-04。監督が利用者へ照会して得た回答）
    resolution: |
      同項の受け入れ値（当該 skill の lint 違反 0 件、description 集約合計 20,300 文字以下、投影の同期）は圧縮後も満たされる（AG-012 の 7,000 文字以下）。
      本変更は RU-0340 の受け入れ条件 4 として利用者が合意済みであり、REQ-117-008 を変更しなくても実施できる。
      利用者の判断により REQ-117-008 を変更しない。本 Case で REQ-117 への操作は行わず、一括圧縮（AG-011）を実施する。末文の解釈は確定しないため、末文の字面が残る限り、後続の Phase が一括変更を行う際に同じ解釈の問題が再び生じ得る。
  - id: CR-002
    conflict: 単独起動防止の soft guard を維持する 10 Workflow Skill の description は DO NOT USE FOR に簡潔なトリガー項を必須とする（REQ-002-001、REQ-002-014、REQ-027-002、workflow-skill-model Design「soft guard の二層様式」）。一方で AG-011 は冗長な DO NOT USE FOR の列挙の削除を求める。
    resolution: |
      トリガー項 1 件は冗長な列挙ではなく、OpenCode 1.18.15 で利用できる唯一の実効層であるため保持する。
      120 文字の目安はトリガー項を含めた長さへ適用し、収まらない場合はトリガー項の保持を優先する。トリガー項の語形は lint_skills の簡潔トリガー項の検出に通る形を保つ。
  - id: CR-003
    conflict: DEC-080 決定4 は「プロンプトへの注意書きの追加だけを対策とする変更は原則として採用しない」と定めるため、Delta-Only 基準の追加が注意書きの追加と見える。
    resolution: |
      Delta-Only は取り込み・昇格の分類判定（learning は処分区分 rejected、intake は却下）に組み込む棄却基準であり、既存の Anti-Bloat Gate と同じ入口フィルタとして適用する。
      注意書きだけで対処する変更ではなく、既存記述の簡素化（5 スキルの廃止と description の圧縮）を伴うため、決定4 と決定1 の入口統制に適合する。
  - id: CR-004
    conflict: DEC-080 決定2 は行数とサイズの数値上限を検査する統制を新設しないと定めるため、受け入れ条件の「7,000 文字以下」と「120 文字以内」が数値上限の統制に見える。
    resolution: |
      7,000 文字以下は本変更の受け入れ条件として一度だけ実測する値であり、恒常の検査規則ではない。
      120 文字は編集時の目安であり、lint_skills の description 予算の既存規則は変更しない（AG-013）。
  - id: CR-005
    conflict: agentdev-command-authoring の references/compat-and-runtime-path.md が定める後方互換性維持の設計原則（既存 Step を変えず分岐点だけ注入する、ディレクトリのリネームに git mv を使う、新旧パスを明示的に分離する）は ADF 固有の規定だが、AGENTS.md 最上位制約 1（後方互換性は維持しない）および 9（Working Tree に旧構成との比較を書かない）と矛盾する。
    resolution: |
      最上位制約が他の規則に優先するため、後方互換性維持の設計原則は agentdev-authoring へ引き継がない。
      同ファイルの実行時パスの規約（実行時パスと source path の対応）は引き継ぐ。
  - id: CR-006
    conflict: Delta-Only による入口統制の拡張が、accepted Decision である DEC-080 の決定1 の意味変更（後継 Decision が必要な変更）に当たるか。
    resolution: |
      当たらない。決定1 が定める 2 つの構造（削除可能性と入口統制）は変わらず、棄却基準の追加は取り込み・昇格の評価規定であり、Decision を作成できない 10 条件の「仕様変更のみ」「運用ルール」に該当する。
      RU-0340 も DEC-080 または関連 REQ/Design のどちらかでの対応を許容するため、REQ-125 の要件行と Design に反映し、DEC-080 は変更せず後継 Decision も作成しない。
  - id: CR-007
    conflict: 廃止する 2 スキルの行数・トークン数目安（skill 本文 250/400/500 行、command 本文 150/200/250 行、トークン 3,500/5,000）はファイル間で不一致であり、agentdev-command-authoring Design の「配布コマンドは 200 行かつ 10 KiB 以下（ir-file-size）」は DEC-080 決定2 で登録を外れた検査を現行規定として参照している。
    resolution: |
      数値による行数・トークン数の上限は DEC-080 決定1・決定2 の方向（個別ファイルの数値上限によらず構造で維持する）と併存できないため、agentdev-authoring の Design には引き継がない。
      構造基準（REQ-125-013、REQ-125-016）と lint_skills の description 予算のみを維持する。
  - id: CR-008
    conflict: RU-0340 は learning-pipeline の対象として references/disposition-and-artifact-schema.md を挙げるが、処分区分の判定基準表は references/disposition-categories.md に分割されている。
    resolution: |
      実在するファイルへ反映する。昇格の入口フィルタの記述は inbox-and-evaluation-schema.md と disposition-and-artifact-schema.md、処分区分の判定基準は disposition-categories.md、intake は intake-promotion.md、capture は learning-capture の SKILL.md を対象とする。
  - id: CR-009
    conflict: agentdev-conventional-commits の Design「現在の動作」にのみ記載されたコミットメッセージの渡し規則（非 ASCII を含むメッセージは git commit -F で UTF-8 ファイルを渡す）は、配布物の Markdown に実装手順を残さない REQ-002-040 と技術固有知識を保持しない REQ-002-046 に照らすと配布物へ移設できない。また ADF 固有のコミットメッセージ規約の吸収先として「参照元」と「共通規約」の 2 つの選択肢がある。
    question: >-
      UQ-2: コミットメッセージの渡し規則（非 ASCII を含むメッセージは git commit -F で UTF-8 のファイルを渡す）を知識として保持するか完全に廃棄するか。(a) docs/knowledge/windows-powershell-bulk-io-corruption.md へ移設して保持する。(b) 完全に廃棄する。
    answer: >-
      (a) docs/knowledge/windows-powershell-bulk-io-corruption.md へ移設して保持する。
    decision_source: 利用者の判断（2026-12-04。監督が利用者へ照会して得た回答）
    resolution: |
      日本語で記述する規約、Refs と Closes の使い分け、auto-close の回避の 3 規約は agentdev-workflow-lifecycle の共通規約へ移設する。コミットを発行する workflow が複数あり（req-define、case-ready、case-close、backlog-auto 等）、単一原本への名レベル参照によって規範の重複を避ける（REQ-002-039）。
      渡し規則は配布物には置かない。利用者の判断により、docs/knowledge/windows-powershell-bulk-io-corruption.md へ移設して保持する（RA-008）。規範性は持たせず、cp932 環境でコミットメッセージの文字化けが再発したときに参照できる知識として記録する。
  - id: CR-010
    conflict: RU-0340 の受け入れ条件には SKILL.md の frontmatter の YAML 妥当性がない。現状の src/common/skills 配下の SKILL.md の 55 件のうち 27 件は、引用符なしの description にコロンと空白の並びが含まれるため、厳密な YAML パーサで frontmatter を parse すると失敗する。lint_skills は frontmatter を YAML として parse せず、各行を最初のコロンで key と value に分割して読むため、TS-011 の既存の合格基準だけでは圧縮後の frontmatter の YAML 妥当性は検証されない。
    question: >-
      追加候補: SKILL.md の frontmatter の YAML 妥当性を TS-011 の合格基準に加えるか。(a) TS-011 の合格基準に「全 SKILL.md の frontmatter が YAML として parse できること」を加える。
    answer: >-
      (a) TS-011 の合格基準に「全 SKILL.md の frontmatter が YAML として parse できること」を加える。新しい lint 規則や数値の上限は作らない。
    decision_source: 利用者の判断（2026-12-04。監督が利用者へ照会して得た回答。利用者が明示して承認した基準）
    resolution: |
      TS-011 の合格基準に、全 SKILL.md の frontmatter が YAML として parse できることを加える。検証手順に frontmatter を YAML パーサで parse する確認を加える。対象は圧縮後の全 SKILL.md（統合後の 51 スキル）である。
      本基準は本 Case の受け入れ時に確認する合格基準であり、lint_skills の規則や数値の上限は新設しない（AG-013、CR-004、RD-008）。YAML として parse できない frontmatter は、description の圧縮（RA-009）と同じ変更で YAML として妥当な形へ修正する。

# operation_units: 操作単位ごとの出力。target_req は REQ 操作の対象、target_design は Design 操作の対象
operation_units:
  - ou_id: OU-001
    source_ru: RU-0340
    target_req: REQ-125
    target_design:
      - docs/designs/skills/agentdev-learning-pipeline.md
      - docs/designs/skills/agentdev-intake-pipeline.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0340
    target_req: REQ-038
    target_design:
      - docs/designs/skills/agentdev-learning-capture.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  # OU-003 は 5 スキルの廃止・統合と description の一括圧縮を含む。圧縮は全 SKILL.md の description を変更するため、OU-001・OU-002 が変更する本文との競合を避けてから実施する。
  - ou_id: OU-003
    source_ru: RU-0340
    target_req: REQ-002
    target_design:
      - "docs/designs/skills/agentdev-authoring.md（新規。target_design: operation create、domain skills、slug agentdev-authoring）"
      - docs/designs/skills/agentdev-decision-file-manager.md
      - docs/designs/skills/agentdev-req-analysis.md
      - docs/designs/skills/agentdev-workflow-lifecycle.md
    operation: append
    scale: large
    depends_on: ["OU-001", "OU-002"]
    recommended_order: 3
    issue_policy: epic
result: {}

# test_strategy: 各合意項目の検証方法。3要素（verification / pass_criteria / on_failure）を必須とする
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      agentdev-learning-pipeline の SKILL.md と references（inbox-and-evaluation-schema.md、disposition-and-artifact-schema.md、disposition-categories.md）、agentdev-intake-pipeline の references/intake-promotion.md を読む。
      grep で「一般論」を含む節の位置を特定し、既存の Anti-Bloat Gate の節と処分区分・分類基準の表の本文を確認する。
    pass_criteria: |
      learning pipeline の SKILL.md の不変条件「Anti-Bloat Gate（昇格の入口フィルタ）」に Delta-Only の棄却基準の要約が記載されていること。
      learning pipeline の 3 reference と intake pipeline の reference のすべてに、一般論の再記述をプロンプトやスキルへ追加する提案を棄却し ADF 固有の差分のみを採用する基準が記載されていること。
      learning は処分区分 rejected の判定基準に、intake は「却下」の分類基準に組み込まれ、注意書きの追加だけを対策とする提案の棄却と同じ節に配置されていること。
    on_failure: fix-and-reverify。基準を分類・処分の判定基準へ追加して再確認する。配布物の文言を期待値とする恒続テストは文面 pin 禁止の方針により設けない。
  - id: TS-002
    target_item: AG-002
    verification: |
      agentdev-learning-capture の SKILL.md と docs/designs/skills/agentdev-learning-capture.md を読み、「保存対象の絞り込み」と Design の対象外の記載を確認する。
    pass_criteria: |
      SKILL.md の保存対象の絞り込みに、一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目を蓄積しない旨が記載されていること。
      Design の対象外に同じ除外が記載されていること。
    on_failure: fix-and-reverify。絞り込みの規定へ除外を追加して再確認する。
  - id: TS-003
    target_item: AG-003
    verification: |
      src/common/skills/ 配下の SKILL.md を列挙してスキル数を数え、agentdev-conventional-commits、agentdev-decision-guidelines、agentdev-architecture-advisory、agentdev-skill-authoring、agentdev-command-authoring のディレクトリの有無を確認する。
      agentdev-authoring の SKILL.md と references を読み、公式ガイドや標準仕様の説明節、外部記事の参照の有無を確認する。
    pass_criteria: |
      スキル数が 51 であること。廃止した 5 スキルのディレクトリが存在しないこと。
      agentdev-authoring の SKILL.md と references が docs/designs/skills/agentdev-authoring.md の「提供する判断、操作」と「参照する references」に対応する ADF 固有の内容のみからなり、一般論の説明節がないこと。
    on_failure: fix-and-reverify。一般論を除去し、欠けた ADF 固有の規定を補って再確認する。
  - id: TS-004
    target_item: AG-004
    verification: |
      agentdev-workflow-lifecycle の SKILL.md のコミットメッセージ規約の節と、agentdev-workflow-case-close の references/step6-sync-and-capture.md のコミットメッセージに関する指示を確認する。
      src/ 配下で従来のコミットメッセージ規約のスキル名を grep する。
    pass_criteria: |
      lifecycle の SKILL.md に日本語で記述する規約、Refs と Closes の使い分け、コマンド名と Issue 番号を近接させない auto-close の回避の 3 規約があること。
      case-close の該当 Step が agentdev-workflow-lifecycle を名レベルで参照し、auto-close 回避の指示が失われていないこと。
    on_failure: fix-and-reverify。規約または参照を補って再確認する。
  - id: TS-005
    target_item: AG-005
    verification: |
      src/common/skills/repo-agentdev-integrity/rules/ir-063.ts と rules.test.ts を読み、registry のパスと skill ディレクトリの存在判定の記述を確認する。
      pre-push と同等の全量整合性検査を実行し、IR-063 の結果行を確認する。
    pass_criteria: |
      ir-063.ts の registry のパスが src/common/skills/agentdev-authoring/references/common-policy-identifiers.md を指し、ディレクトリの存在判定が src/common/skills/agentdev-authoring を指していること。
      指し先のファイルが実在すること。全量整合性検査の結果に IR-063 の実行結果が含まれ、registry の欠落を示すエラーがないこと。rules.test.ts が通過すること。
    on_failure: fix-and-reverify。パスを修正して検査を再実行する。IR-063 が検査を休止した状態で合格扱いにしない。
  - id: TS-006
    target_item: AG-006
    verification: |
      agentdev-decision-file-manager の SKILL.md と docs/designs/skills/agentdev-decision-file-manager.md を読み、Decision の作成可否条件、作成できない 10 条件、False Negative 防止基準、accepted Decision の更新規則の記載を確認する。
    pass_criteria: |
      4 項目が decision-file-manager の SKILL.md と Design に過不足なく記載されていること。
      Design の更新規則が、廃止元の Design にあった非意味修正 6 件、無効条項の整理、意味変更 6 件、直接更新の実行条件、DEC-001 の移行時識別子の扱いを含むこと。
    on_failure: fix-and-reverify。欠けた規定を移設して再確認する。
  - id: TS-007
    target_item: AG-007
    verification: |
      agentdev-req-analysis の SKILL.md と docs/designs/skills/agentdev-req-analysis.md を読み、アーキテクチャ助言の委譲契約の記載を確認する。
      agentdev-workflow-req-define の references の Decision 要否確認ゲートの委譲先を確認する。
    pass_criteria: |
      実行条件、相談入力の 5 要素、出力の 4 ラベル、親エージェントの分類権限、利用不可時のブロッカー報告が req-analysis に記載されていること。
      req-define の Decision 要否確認ゲートが agentdev-req-analysis を名レベルで参照していること。
    on_failure: fix-and-reverify。接続要点または参照を補って再確認する。
  - id: TS-008
    target_item: AG-008
    verification: |
      廃止した 5 スキル名（agentdev-conventional-commits、agentdev-decision-guidelines、agentdev-architecture-advisory、agentdev-skill-authoring、agentdev-command-authoring）を src/、docs/（docs/reports/ と docs/decisions/ を除く）、traceability/、scripts/ の全域へ grep する。
      docs/designs/ で削除した 5 Design のファイル名へのリンクを grep する。
      traceability/ 配下のファイル名を列挙し、廃止した 5 スキル名を含むファイル名がないことを確認する。
      grep は上記の全域に対して行う。RA-005・RA-006・RA-007 の変更対象の列挙は、検出結果に過不足がないことの確認に使う。
      agentdev-traceability の coverage で、吸収先の Design へ移設した Design 対応（REQ-001-023、REQ-001-024、REQ-003-007、REQ-003-008、REQ-003-009、REQ-003-010、REQ-002-004、REQ-002-013、REQ-002-014、REQ-002-015）を確認する。
    pass_criteria: |
      5 スキル名を含むファイルが 0 件であること。traceability/ に廃止した 5 スキル名を含むファイル名が 0 件であること。削除した Design のファイル名へのリンクが 0 件であること。
      skill-projection-manifest.yaml と ir-063.ts に廃止スキルのパスが残っていないこと。移設した要件行の Design 対応が欠落していないこと。
    on_failure: fix-and-reverify。残存した参照を張り替えて同じ検索を再実行する。docs/reports/ は履歴記録のため、docs/decisions/ は意味的に不変な Decision の記録のため対象外とする。
  - id: TS-009
    target_item: AG-009
    verification: |
      src/ と scripts/ を対象に、旧 5 スキル名をエイリアスとして宣言する skill、旧名を新スキルへ写像する記述、移行を案内する記述を grep する。
    pass_criteria: |
      エイリアスの skill、移行シム、旧名の写像が存在しないこと。agentdev-authoring が旧スキル名への言及を本文に持たないこと。
    on_failure: fix-and-reverify。互換層を除去して再確認する。
  - id: TS-010
    target_item: AG-010
    verification: |
      pre-push と同等の全量整合性検査（配布依存境界の検査を含む）を実行する。
      src/common/skills/agentdev-authoring/ 配下を REQ- で始まる要件行 ID の具象表記と docs/ パスで grep する。
    pass_criteria: |
      配布依存境界の違反が 0 件であること。
      agentdev-authoring の配下に具象の要件行 ID と docs/ パスへの参照が 0 件であること（fenced code block 内のプレースホルダ表記と禁止を述べる文を除く）。
    on_failure: fix-and-reverify。識別子を概念名またはプレースホルダへ置き換えて再検査する。
  - id: TS-011
    target_item: AG-011
    verification: |
      src/common/skills/*/SKILL.md の frontmatter の description を抽出し、USE FOR: と DO NOT USE FOR: を含む description の件数と内容を確認する。
      src/common/skills/*/SKILL.md の全ファイルの frontmatter を YAML パーサで parse し、parse エラーの有無を確認する。
      lint_skills（profile source、全件スキャン）を実行する。
    pass_criteria: |
      USE FOR: を含む description が 0 件であること。
      DO NOT USE FOR: を含む description は単独起動防止の soft guard を維持する 10 Workflow Skill のみであり、それぞれトリガー項のみであること。
      lint_skills の簡潔トリガー項の検出と description の検査の違反が 0 件であること。
      全 SKILL.md の frontmatter が YAML として parse できること。
    on_failure: fix-and-reverify。列挙を除去し、役割とトリガー条件へ書き換えて再検査する。frontmatter が YAML として parse できない skill は、frontmatter を YAML として妥当な形へ修正して再検査する。発火条件の判定は機械検査で保証できないため、lint の合格だけで済ませず本文確認の結果を Case に記録する。
  - id: TS-012
    target_item: AG-012
    verification: |
      src/common/skills/*/SKILL.md の frontmatter の description の文字数の合計を計測する（計測方法は現状値 18,705 文字の計測と同じく description の文字列長の合計とする）。
    pass_criteria: |
      合計が 7,000 文字以下であること。
    on_failure: fix-and-reverify。120 文字の目安を超える description を圧縮して再計測する。
  - id: TS-013
    target_item: AG-013
    verification: |
      lint_skills と検証エンジンの rules の差分を読み、description の文字数を扱う規則を確認する。
    pass_criteria: |
      120 文字または description の合計文字数を上限とする検査規則が追加されていないこと。lint_skills の description 予算の既存規則が変更されていないこと。
    on_failure: fix-and-reverify。追加した上限の検査を除去して再確認する。
  - id: TS-014
    target_item: AG-014
    verification: |
      src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml と .opencode/skills/repo-agentdev-integrity/data/ 配下のコピーを読み、check_autogen_freshness.ts を実行する。
    pass_criteria: |
      manifest に廃止した 5 スキルの記述がなく agentdev-authoring の記述があること。manifest と投影先のコピーが一致すること。check_autogen_freshness.ts が終了コード 0 で完了すること。
    on_failure: fix-and-reverify。索引を再生成して再検査する。
  - id: TS-015
    target_item: AG-015
    verification: |
      scripts/git-hooks/pre-push と同等の 3 検査を順に実行する。すなわち bun run .opencode/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts --root <repo root>、bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --root <repo root>、bun test ./src/common/skills/repo-agentdev-integrity/scripts/ である。
    pass_criteria: |
      3 検査がすべてエラー 0 件、終了コード 0 で完了すること。
    on_failure: fix-and-reverify。失敗した検査の原因を修正して 3 検査を最初から再実行する。
  - id: TS-016
    target_item: AG-016
    verification: |
      本 Case の変更差分のファイル一覧を取得し、Phase 2b・Phase 3・Phase 4 の対象領域との重なりを確認する。
    pass_criteria: |
      src/opencode/plugins/agentdev-textlint-guard/ 配下に差分がないこと。
      src/common/skills/ 配下のディレクトリの削除が廃止した 5 スキルのみであり、他スキルの統合や再編がないこと。
      docs/designs/ の変更が、本 draft の Design 操作の対象、参照の張り替え、削除した 5 Design に限られること。
    on_failure: fix-and-reverify。範囲外の変更を切り離して再確認する。

# realization_actions: 実現面の変更方針（正規所有責務、変更すべき実現面、変更意図、検証との対応）。artifact_actions とは分離した独立構造
realization_actions:
  - id: RA-001
    concern: Delta-Only の昇格フィルタと入口フィルタの 3 スキル本文への組み込み
    responsibility: learning pipeline の入口フィルタは agentdev-learning-pipeline、intake の昇格フィルタは agentdev-intake-pipeline、capture の保存対象の絞り込みは agentdev-learning-capture がそれぞれ正規所有する。
    ownership_hints:
      - src/common/skills/agentdev-learning-pipeline/SKILL.md の不変条件「Anti-Bloat Gate（昇格の入口フィルタ）」の行
      - src/common/skills/agentdev-learning-pipeline/references/inbox-and-evaluation-schema.md「昇格の入口フィルタ（Anti-Bloat Gate）」節
      - src/common/skills/agentdev-learning-pipeline/references/disposition-and-artifact-schema.md 冒頭の入口フィルタの段落
      - src/common/skills/agentdev-learning-pipeline/references/disposition-categories.md の処分区分の表（rejected の判定基準）
      - src/common/skills/agentdev-intake-pipeline/references/intake-promotion.md「昇格の入口フィルタ（Anti-Bloat Gate）」節
      - src/common/skills/agentdev-learning-capture/SKILL.md の不変条件「保存対象の絞り込み」
    intent: |
      既存の Anti-Bloat Gate の節へ Delta-Only の棄却基準を追加する。learning pipeline は処分区分 rejected の判定基準に「一般論の再記述で ADF 固有の差分を含まない提案」を加え、intake pipeline は「却下」の分類基準に加える。
      learning-pipeline の SKILL.md の不変条件「Anti-Bloat Gate（昇格の入口フィルタ）」には Delta-Only の棄却基準の要約を 1 行加え、references との不整合を残さない。
      learning-capture は保存対象の絞り込みへ「一般知識の不足を補う説明や一般的な解説の追記を改善案とする学習項目は蓄積しない」を加える。
      注意書きを追加するだけで済ませず、分類・処分の判定基準の表へ組み込む。追加する記述には既存記述の簡素化を伴わせる（REQ-125-021）。
    verification_refs: ["TS-001", "TS-002"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: 5 スキルの廃止と agentdev-authoring の新設
    responsibility: 配布スキルの原本は src/common/skills/ 配下の各スキルが正規所有する。統合先のスキルの規範は docs/designs/skills/agentdev-authoring.md が正規所有する。
    ownership_hints:
      - 削除対象のディレクトリ（src/common/skills/ 配下）: agentdev-conventional-commits、agentdev-decision-guidelines、agentdev-architecture-advisory、agentdev-skill-authoring、agentdev-command-authoring
      - 新設: src/common/skills/agentdev-authoring/（SKILL.md と references/）
    intent: |
      新設するスキルには ADF 固有の差分のみを移設する。公式ガイドや標準仕様の説明、外部記事への参照、執筆方法論の一般論は移設しない。
      移設する references: common-policy-identifiers.md、delegation-standards.md、review-checklist.md、runtime-path-rules.md、placement-and-granularity.md（配置判断フロー）、design-principles.md（参照記述規則と See Also 記述規約のみ）、review-protocol.md（frontmatter の name 規約とサブエージェント編集安全性のみ）、command-authoring-standards.md（Step 表記規則など ADF 固有の部分のみ）。
      移設しない references: triggers-and-disclosure.md、development-workflow.md、compat-and-runtime-path.md、responsibility-detail.md。
      引き継がない ADF 固有の規定: 後方互換性維持の設計原則（AGENTS.md 最上位制約 1・9 と矛盾、CR-005）、行数・トークン数の数目安と ir-file-size への参照（DEC-080 決定1・2 と矛盾、CR-007）。
      文章品質の 6 観点とサブエージェント編集安全性は現行の複製を 1 箇所へ集約する。skill 記述基準（層1〜3）の重複した 2 版は Design の 1 版へ統合する。
      廃止元の agentdev-skill-authoring Design の「配布物執筆時の ID 衛生」の細則（repo-local の実体を検査対象に含めるかの明示判断、release projection への具象 ID の制約と IR-059 の除外）と、配布物の本文への docs/designs/** 内部パスの直書きの禁止は、agentdev-authoring Design の「配布物ゼロ汚染（配布依存境界）」へ移す。
      common-policy-identifiers.md 冒頭の、存在しない authoring/command-file-format Design への参照は agentdev-authoring Design の該当節への参照へ置き換える。
      移設する記述から REQ-ID と docs/ 参照を除く（AG-010）。description は 120 文字以内の目安で新規に書く。
    verification_refs: ["TS-003", "TS-009", "TS-010"]
    source_items: ["AG-003", "AG-009", "AG-010"]
  - id: RA-003
    concern: IR-063 の registry パスとディレクトリ存在判定の更新
    responsibility: 共通ポリシー識別子の検査は repo-agentdev-integrity の ir-063.ts が正規所有する。検査が参照する定義の実体は agentdev-authoring の common-policy-identifiers.md が正規所有する。
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/rules/ir-063.ts（registry の相対パスを保持する定数、対象 glob、skill ディレクトリの存在判定、修復案の文言）
      - src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts（IR-063 の fixture が参照する registry のパス）
    intent: |
      registry のパスを src/common/skills/agentdev-authoring/references/common-policy-identifiers.md へ、ディレクトリの存在判定を src/common/skills/agentdev-authoring へ変更する。
      ディレクトリの不在によって検査が休止する経路が残らないようにする。検査が休止すると共通ポリシー識別子の未定義参照や重複定義の検出が無効のまま合格するためである。
      rules.test.ts の fixture も同じパスへ更新し、IR-063 が検出を出力することを確かめる。
    verification_refs: ["TS-005"]
    source_items: ["AG-005"]
  - id: RA-004
    concern: lint_skills と整合性ルール資料の正典参照の更新
    responsibility: lint_skills の実装は repo-agentdev-integrity が、skill 記述基準の正典は agentdev-authoring Design が正規所有する。整合性ルールの所有表、ルールカタログの注記、各ルールの Design は docs/designs/integrity/ 配下が正規所有する。
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts（正典を参照するコメント。存在しない docs/designs/authoring/command-file-format.md を引用している箇所を含む）
      - docs/designs/integrity/rule-ownership.md（規則 38 と IR-062・IR-063 の正典の列、registry の所有スキルの記述）
      - docs/designs/integrity/references/catalog-rule-notes.md（AG-005 規則群の正規所有者の注記）
      - docs/designs/integrity/rules/IR-062-reference-path-existence.md と docs/designs/integrity/rules/IR-063-common-policy-identifier-invariant.md（related_design、正典の記述、registry の所有スキルの記述）
    intent: |
      正典の参照を agentdev-authoring Design の「skill 記述基準（層1〜3）」と「機械検査」の見出し名へ揃える。lint_skills の規則そのものを変更しない。
      IR-063 の Design と rule-ownership.md の registry の所有スキルの記述は agentdev-authoring へ更新する。適用対象外の条件（registry の所有スキルを含まない配布ツリー）は変えない。
    verification_refs: ["TS-005", "TS-008"]
    source_items: ["AG-005", "AG-008"]
  - id: RA-005
    concern: 廃止スキルへの参照の名レベルでの張り替え
    responsibility: 各参照元のファイルを正規所有するスキルと Design が、参照先の変更を反映する。索引の生成される行は生成によって追従し、手書きの注記は索引の所有者が更新する。
    ownership_hints:
      - コミットメッセージ規約の参照元（張り替え先は agentdev-workflow-lifecycle）: src/common/skills/agentdev-workflow-case-close/references/step6-sync-and-capture.md（指示本文）と references/cleanup-and-capture.md、agentdev-workflow-inspect-promote/SKILL.md と references/hitl-and-disposition.md、agentdev-workflow-inspect-docs/SKILL.md と references/distribution-check-and-output.md、agentdev-learning-capture/references/example.md（学習項目の例示本文）、docs/designs/skills/agentdev-git-worktree.md
      - Decision の作成可否の判定基準と accepted Decision の更新規則の参照元（張り替え先は agentdev-decision-file-manager）: agentdev-decision-file-manager の SKILL.md と references/validation-and-consistency.md、agentdev-req-file-manager/SKILL.md、agentdev-req-analysis/SKILL.md と references/verification-and-checkbox-quality.md、agentdev-learning-pipeline/SKILL.md と references/inbox-and-evaluation-schema.md、agentdev-workflow-learning-promote/references/analysis-and-review.md、agentdev-quality-gates/references/qg-1-definition-integrity.md、repo-agentdev-integrity/SKILL.md、agentdev-workflow-req-define/references/requirement-development.md と requirement-expansion-gates.md と capability-links.md、docs/designs/foundations/design-principles.md、docs/designs/foundations/document-model.md（意味不変原則の正規所有の宣言）、docs/designs/responsibilities/artifact-quality-control-routing.md（Decision の成立と根拠の品質判断能力の行）、docs/designs/commands/req-define.md
      - アーキテクチャ助言の相談プロトコルの参照元（張り替え先は agentdev-req-analysis）: src/common/skills/agentdev-case-run-execution-adapter/SKILL.md と Design、agentdev-adversarial-review/SKILL.md、agentdev-workflow-req-define/references/requirement-development.md と requirement-expansion-gates.md と capability-links.md、docs/designs/foundations/harness-separation-model.md、docs/designs/commands/req-define.md
      - 執筆基準の参照元（張り替え先は agentdev-authoring）: agentdev-inspect-skills/SKILL.md、agentdev-adversarial-review/SKILL.md、docs/designs/skills/agentdev-inspect-skills.md と agentdev-workflow-templates.md、docs/designs/commands/req-define.md・case-run.md・case-ready.md・case-close.md・_template.md、docs/designs/workflows/delegation-contracts.md、docs/designs/responsibilities/artifact-quality-control-routing.md（Command の作成と Skill の作成の品質能力の行）、docs/designs/responsibilities/references/terminology-policy.md、docs/INDEX.md と docs/designs/INDEX.md の手書きの注記
    intent: |
      Decision の作成可否の判定基準と accepted Decision の更新規則の参照先を agentdev-decision-file-manager へ、アーキテクチャ助言の相談プロトコルの参照先を agentdev-req-analysis へ、コミットメッセージ規約の参照先を agentdev-workflow-lifecycle へ、執筆基準の参照先を agentdev-authoring へ変える。
      他 skill の内部構造への直接依存を増やさず、skill 名と責務名で参照する（REQ-002-017）。名レベルの列挙の行は削除する。
      document-model.md、validation-and-consistency.md、terminology-policy.md の「正」「準拠」の宣言は、吸収先の Design の節（agentdev-decision-file-manager Design「accepted Decision の更新規則」、agentdev-authoring Design「配布物ゼロ汚染（配布依存境界）」など）を指すように書き換え、削除だけで済ませない。
      docs/designs/commands/req-define.md と _template.md にある agentdev-command-authoring Design「command Design と command 定義の対応付け」への参照は、廃止する Design に当該節が存在しない参照である。対応付けの規定は各ファイルの本文が保持するため、参照の文を削除する。
      docs/designs/INDEX.md と docs/INDEX.md の生成される行は再生成で除き、手書きの注記（執筆規約の所有先）は agentdev-authoring Design を指すよう更新する。
    verification_refs: ["TS-006", "TS-007", "TS-008", "TS-009"]
    source_items: ["AG-006", "AG-007", "AG-008", "AG-009"]
  - id: RA-006
    concern: 廃止する 5 Design の削除と Design 対応宣言の移設
    responsibility: Design の配置と索引は docs/designs/ と docs/designs/INDEX.md が正規所有する。Design 対応の宣言は各 Design のヘッダーの ADF-COVERS 宣言が正規所有する。
    ownership_hints:
      - 削除対象: docs/designs/skills/agentdev-conventional-commits.md、agentdev-decision-guidelines.md、agentdev-architecture-advisory.md、agentdev-skill-authoring.md、agentdev-command-authoring.md
      - docs/designs/INDEX.md の該当行
      - docs/designs/workflows/workflow-skill-model.md「共通 Capability 領域と既存 Capability Skill」の commit message 規約の行
      - Design 対応宣言の移設先: docs/designs/skills/agentdev-decision-file-manager.md（REQ-001-023、REQ-001-024）、docs/designs/skills/agentdev-req-analysis.md（REQ-003-007、REQ-003-008、REQ-003-009、REQ-003-010）
    intent: |
      5 Design を削除し、索引（docs/designs/INDEX.md）の生成される行は再生成で除く。削除した Design のヘッダーの Design 対応宣言は、吸収先の Design のヘッダーの宣言ブロックへ移す。重複する宣言は増やさない。
      移設する宣言は次の 3 組である。agentdev-decision-guidelines の実装対応（REQ-001-023、REQ-001-024）は agentdev-decision-file-manager の Design へ、agentdev-architecture-advisory の実装対応（REQ-003-007、REQ-003-008、REQ-003-009、REQ-003-010）は agentdev-req-analysis の Design へ、agentdev-skill-authoring の実装対応（REQ-002-013、REQ-002-014、REQ-002-015）と検証対応（REQ-002-004）は agentdev-authoring の Design へ移す。
      agentdev-conventional-commits の実装対応（REQ-003-001）は delegation-contracts Design が同じ宣言を保持するため移設しない。agentdev-command-authoring の Design は宣言を保持しないため移設するものがない。
      workflow-skill-model の commit message 規約の行は、所有スキルを agentdev-workflow-lifecycle へ、利用 Workflow Skill をコミットを発行する workflow の実情へ更新する。
      Design の削除と索引の更新は、参照の張り替えと同じ変更で行う。
    verification_refs: ["TS-008", "TS-015"]
    source_items: ["AG-006", "AG-007", "AG-008"]
  - id: RA-007
    concern: トレーサビリティの sidecar、投影マニフェスト、投影先の同期
    responsibility: トレーサビリティの sidecar は traceability/ 配下が正規所有する。skill-projection-manifest.yaml は generate_indexes による生成物であり、.opencode/skills/repo-agentdev-integrity/data/ のコピーは投影先である。
    ownership_hints:
      - traceability/agentdev-command-authoring.yaml（references/responsibility-detail.md と references/runtime-path-rules.md の REQ-125-013 の実装対応。削除対象）
      - traceability/agentdev-authoring.yaml（新設。引き継ぐ references の対応の受け入れ先）
      - traceability/agentdev-decision-guidelines.yaml（references/false-negative-criteria.md の REQ-125-013 の実装対応）
      - traceability/agentdev-decision-file-manager.yaml（False Negative 防止基準の表の移設先の対応の受け入れ先）
      - traceability/context-budget.yaml（agentdev-command-authoring と agentdev-skill-authoring の SKILL.md と references の実装対応の記述）
      - traceability/japanese-prose-correction.yaml（agentdev-decision-guidelines の SKILL.md の実装対応の記述）
      - src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml の再生成と .opencode/skills/repo-agentdev-integrity/data/ のコピー
      - 廃止スキルの実行時配置先（.opencode/skills/ 配下）
    intent: |
      廃止するファイルの sidecar の記述は削除するか、吸収先のファイルへ書き換える。
      traceability/agentdev-command-authoring.yaml は削除し、引き継ぐ references の対応は traceability/agentdev-authoring.yaml（新設）へ記録する。廃止スキル名を含むファイル名を traceability/ 配下に残さない。agentdev-decision-guidelines.yaml の false-negative-criteria.md の対応（REQ-125-013）は、表の移設先のファイルを指すように agentdev-decision-file-manager の sidecar へ移し、同ファイルを削除する。
      context-budget.yaml と japanese-prose-correction.yaml の廃止ファイルの記述は、引き継ぐファイルへ振り替えるか削除する。対応関係の宣言集合が inline 宣言と sidecar で一致することを確認してから行う。
      生成される manifest は再生成して最新化し、投影先のコピーと一致させる。廃止スキルの実行時配置先を残さない（REQ-058-002）。
      手で生成物を編集せず、索引の生成と鮮度の検査で確認する。
    verification_refs: ["TS-008", "TS-014", "TS-015"]
    source_items: ["AG-008", "AG-014"]
  - id: RA-008
    concern: コミットメッセージ規約の共通規約への移設と渡し規則の知識文書への移設
    responsibility: コミットメッセージ規約は agentdev-workflow-lifecycle が正規所有する。コミットメッセージを使う手順は各 Workflow Skill が所有する。環境固有の作業知識は docs/knowledge/ が正規所有する（REQ-056）。
    ownership_hints:
      - src/common/skills/agentdev-workflow-lifecycle/SKILL.md（「共通報告・Decision・自律確定規約」に続く節として新設）
      - src/common/skills/agentdev-workflow-case-close/references/step6-sync-and-capture.md（コミットメッセージのフォーマットを指示する箇所）
      - docs/knowledge/windows-powershell-bulk-io-corruption.md
    intent: |
      lifecycle の SKILL.md に「コミットメッセージ規約」の節を新設し、日本語で記述する規約、Refs と Closes の使い分け、コマンド名と Issue 番号を近接させない auto-close の回避を記述する。規約の本文はこの節が単一原本であり、Design は適用境界を示す。Conventional Commits の型と SemVer の対応表などの一般知識は移設しない。
      case-close の該当 Step は lifecycle を名レベルで参照する。auto-close の回避の指示が失われないよう、スキルの削除と同じ変更で張り替える。
      コミットメッセージの渡し規則（非 ASCII を含むメッセージは git commit -F で UTF-8 のファイルを渡す）は配布物には置かず、docs/knowledge/windows-powershell-bulk-io-corruption.md へ移設して保持する（利用者の判断。CR-009）。
      本 Case 自身のコミットメッセージでも、コマンド名と Issue 番号を #N の形で近接させない。
    verification_refs: ["TS-004"]
    source_items: ["AG-004"]
  - id: RA-009
    concern: 51 スキルの description の一括圧縮
    responsibility: 各 SKILL.md の description は各スキルが正規所有する。記述基準は agentdev-authoring Design が正規所有し、検査は lint_skills が正規所有する。
    ownership_hints:
      - src/common/skills/*/SKILL.md の frontmatter の description（全 51 スキル）
      - 単独起動防止の soft guard を維持する 10 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close、backlog-review、inspect-docs、inspect-promote、intake-promote、learning-promote）
      - src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts と lib/workflow_trigger.ts の簡潔トリガー項の検出
    intent: |
      各 description を、skill の役割を 1 文で述べ、発火条件を必要な最小限の長さで続ける形へ書き換える。目安は 1〜2 文、120 文字以内であり、機械検査の上限とはしない。
      他 skill の責務一覧の列挙、内部用語、内部 ID、運用規則の散文を除く。発火条件は、利用者がその skill を選ぶために必要な局面を残す。
      10 Workflow Skill は簡潔なトリガー項を保持し、lint_skills の検出に通る語形を保つ（CR-002）。120 文字に収まらない場合はトリガー項の保持を優先する。
      圧縮後の全 SKILL.md の frontmatter は YAML として parse できることを TS-011 の合格基準として確認する。YAML 妥当性を検査する lint 規則や数値の上限は新設しない（CR-010）。
      本文（frontmatter 以外）は変更しない。変更は description だけに限定し、Phase 3 の本文のスリム化と混ぜない。
      投影先の同期は manifest の再生成で行う。
    verification_refs: ["TS-011", "TS-012", "TS-013"]
    source_items: ["AG-011", "AG-012", "AG-013"]
  - id: RA-010
    concern: req-define のゲートの委譲先の更新
    responsibility: req-define の workflow の参照関係は agentdev-workflow-req-define と req-define command Design が正規所有する。Decision の作成可否の判定基準は agentdev-decision-file-manager が、アーキテクチャ助言の委譲契約は agentdev-req-analysis が正規所有する。
    ownership_hints:
      - src/common/skills/agentdev-workflow-req-define/references/requirement-development.md（Decision 判断の基準参照と関連 Capability Skill の行）
      - src/common/skills/agentdev-workflow-req-define/references/requirement-expansion-gates.md（Decision 要否確認ゲートの委譲先と不変条件の行）
      - src/common/skills/agentdev-workflow-req-define/references/capability-links.md（Capability Skill 連携の行）
      - docs/designs/commands/req-define.md と references の、廃止スキルを名指す箇所
    intent: |
      Decision 判断の基準参照と Decision 要否確認ゲートの委譲先を、agentdev-decision-file-manager と agentdev-req-analysis へ名レベルで張り替える。ゲートの判定内容（4 ラベル、soft-contract、未決時の壁打ちへの差し戻し）は変えない。
      変更の範囲を参照の張り替えに限定し、req-define の本文の一般論の整理は行わない（AG-016）。
    verification_refs: ["TS-006", "TS-007", "TS-008", "TS-016"]
    source_items: ["AG-006", "AG-007", "AG-008", "AG-016"]
  - id: RA-011
    concern: 新規要件行のトレーサビリティポリシーへの登録と Design 対応の確認
    responsibility: トレーサビリティポリシー（traceability/policy.yaml）は REQ-021-028 に従い当該要件行の変更と同一の Definition 変更として扱う。Design 対応の宣言は Design 保存工程が確認し反映する。
    ownership_hints:
      - traceability/policy.yaml（検証対応を任意とする行の登録。REQ-125-020、REQ-125-021 の登録と同じ区分）
      - docs/designs/skills/agentdev-learning-pipeline.md、agentdev-intake-pipeline.md、agentdev-learning-capture.md、agentdev-decision-file-manager.md、agentdev-req-analysis.md、agentdev-workflow-lifecycle.md、agentdev-authoring.md のヘッダーの ADF-COVERS 宣言
    intent: |
      REQ-125 の新規行、REQ-038 の新規行、REQ-002 の新規行のうち配布物の Delta-Only の行は、恒続的な機械検証を伴わない方針の規定であるため、検証対応を任意とする行として登録する（現行 corpus の実測に基む。REQ-125-020、REQ-125-021 と同じ区分）。
      REQ-002 の description の記述内容の行は lint_skills の既存規則による検証に対応する。
      追加した要件行の Design 対応の宣言を、Design 保存工程の ADF-COVERS 宣言ブロックの更新確認で過不足なく反映する（REQ-021-024）。
      登録の要否は case-open が追認し、単独の無関連変更として適用しない。
    verification_refs: ["TS-015"]
    source_items: ["AG-001", "AG-002", "AG-003", "AG-011"]
  - id: RA-012
    concern: 廃止スキルの ADF 固有の規定の、吸収先スキルの配布本文への移設
    responsibility: 配布スキルの本文は各スキルの SKILL.md と references/ が正規所有する。Decision の作成可否の判定基準と accepted Decision の更新規則は agentdev-decision-file-manager が、アーキテクチャ助言の相談プロトコルは agentdev-req-analysis が正規所有する。
    ownership_hints:
      - src/common/skills/agentdev-decision-file-manager/SKILL.md（「Decision要否判定の責務境界」、「主要な判断順序」の 1 番目、reference選択表）
      - src/common/skills/agentdev-decision-file-manager/references/（10 条件と False Negative 防止基準の表の移設先）
      - src/common/skills/agentdev-req-analysis/SKILL.md（「プロジェクト知識の参照観点」に続く節）
      - 移設元: agentdev-decision-guidelines の SKILL.md と references/false-negative-criteria.md、agentdev-architecture-advisory の SKILL.md
    intent: |
      req-define の Decision 要否確認ゲートと Decision 判断は、実行時に配布スキルの本文から判定基準を読む。Design への反映と同じ変更で、判定基準の本文を実行時の所有スキルへ移設する。
      agentdev-decision-file-manager へは、作成可否条件（作成可条件、作成不可条件、既存 Decision の重複確認）、Decision を作成できない 10 条件、False Negative 防止基準、accepted Decision の更新規則の実行入口の要約を移設する。「Decision要否判定の責務境界」は、判定基準を本スキルが所有し、req-define の Decision 判断がこれを適用する趣旨へ書き換える。
      移設する文の中の旧 Design 名指し（agentdev-decision-guidelines Design など）は、agentdev-decision-file-manager Design の対応する節名へ置き換える。
      SKILL.md 本文には判定基準の適用順序と入口を置き、10 条件と False Negative 防止基準の表は references/ へ分離する（REQ-125-013、REQ-125-016）。
      agentdev-req-analysis へは、アーキテクチャ助言の相談プロトコル（実行条件、相談入力の 5 要素、出力の 4 ラベル、親エージェントの分類権限、利用不可時の取り扱い）を移設する。
      Decision が必要な例と不要な例の一般的な例示と、Decision 作成推奨基準の 3 基準の説明は一般論であるため移設しない。10 条件の本文が参照する評価基準（アーキテクチャ上の重要性など）の語は維持する。
      移設によって SKILL.md 本文が長くなる場合は、既存の重複する記述を同じ変更でまとめる（REQ-125-021）。
    verification_refs: ["TS-006", "TS-007", "TS-008"]
    source_items: ["AG-006", "AG-007", "AG-008"]

# review_dispositions: レビュー検出・照合で出た候補の処置。採用した内容は agreed_items / artifact_actions / realization_actions / conflict_resolutions のいずれかに反映済み
review_dispositions:
  - id: RD-001
    source_ru: RU-0340
    source_item: RU-0340.対象-1.DEC-080
    disposition: covered
    reason_code: already_satisfied
    reason: |
      対象 1 の「対応する docs/decisions/DEC-080.md（または関連 REQ/Design）」のうち、DEC-080 を変更する選択肢と新規 Decision を作成する選択肢は採用しない。Delta-Only は取り込み・昇格の棄却基準であり、決定1 の 2 つの構造を変えず、決定4 の入口統制に適合する（CR-003）。7,000 文字以下は一度だけ実測する受け入れ条件であり、恒常の検査規則ではない（CR-004）。後継 Decision は作成しない（CR-006）。DEC-080 の決定は現行のままで充足しており、関連 REQ（REQ-125）と Design への要件行の追加で対応する。
    evidence:
      path: docs/decisions/DEC-080.md
      section: 決定
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0340
    source_item: RU-0340.目的-2.agentdev-architecture-advisory.workflow-req-define-案
    disposition: rejected
    reason_code: alternative_not_selected
    reason: |
      RU-0340 は ADF 固有の接続要点の吸収先として agentdev-req-analysis または agentdev-workflow-req-define の選択を許容している。相談プロトコルの知識は分析工程の能力であり、workflow の工程制御ではない。委譲契約を workflow 側へ移すと、単独の workflow が助言の分類権限まで持つことになり、親エージェントが助言の採用を判断する規定（REQ-003-008）と責務が混ざる。このため req-analysis を選ぶ。現行の capability-links.md の宣言は Decision 要否確認ゲートの助言委譲を廃止スキルへ割り当てており、RA-010 が req-analysis へ張り替える。
    evidence:
      path: src/common/skills/agentdev-workflow-req-define/references/capability-links.md
      section: 主要 Capability Skill 連携
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0340
    source_item: RU-0340.目的-2.agentdev-conventional-commits.参照元-案
    disposition: rejected
    reason_code: single_source_required
    reason: |
      RU-0340 の目的 2 は ADF 固有のコミットメッセージ規約の吸収先として「参照元」または「共通規約」を挙げる。コミットを発行する workflow が複数あり、参照元へインラインに記述すると規範の重複を生む（REQ-002-039）。共通の反復規則は lifecycle の SKILL 本体の「コミットメッセージ規約」節を単一原本とし、Design は適用境界を示し、各 Workflow Skill は名レベルで参照する。lifecycle の既存の共通規約の節と同じ構成に合わせる。
    evidence:
      path: src/common/skills/agentdev-workflow-lifecycle/SKILL.md
      section: 共通報告・Decision・自律確定規約（反復規則の単一原本）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0340
    source_item: RU-0340.対象外-1〜4
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      RU-0340 の対象外は、ワークフロー系・機能系スキルの大規模統合再編（Phase 2b）、agentdev-textlint-guard プラグインの全面廃止と他ガード群の見直し（Phase 3 前半）、コアワークフロー 8 スキルの本文スリム化（Phase 3 後半）、req-analysis や adversarial-review 等の本文からの一般論一掃と docs/designs/ の全面簡素化（Phase 4）を挙げる。5 スキル以外の skill の構造変更と本文の変更は行わず、description の変更だけを全スキルに適用する（AG-016、TS-016）。RU-0340 は採用後に削除されるため、対象外の本文をここに記録する。
    evidence:
      path: .agentdev/backlog/req-units/RU-0340.md（RU-0340。採用後に削除される）
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0340
    source_item: RU-0340.決定的受け入れ条件-1〜4.新規REQ-案
    disposition: rejected
    reason_code: existing_req_matched
    reason: |
      Delta-Only の昇格フィルタと入口フィルタ、配布物の Delta-Only と description の記述内容を、新規の REQ として起票しない。既存 REQ が当該主題を所有するため、要件行の追加で対応する（ACT-REQ-001 は REQ-125、ACT-REQ-002 は REQ-038、ACT-REQ-003 と ACT-REQ-004 は REQ-002）。新規 Decision は作成しない（RD-001）。
    evidence:
      path: docs/requirements/REQ-125.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0340
    source_item: RU-0340.対象-2.検証エンジンの新規規則-案
    disposition: rejected
    reason_code: existing_checks_sufficient
    reason: |
      廃止スキルへの参照の残存を検出する新規の検証規則は追加しない。既存規則が参照するパスの更新（IR-063 の registry と rules.test.ts）だけを行い、既存の機械検査が無効化・縮退しないことを確認する（AG-005）。実在するパスへの参照は既存の整合性検査が対象とし、パスとして解決されない言及の残存は TS-008 の全文検索で本 Case の受け入れ時に一度だけ確認する。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/rules/ir-063.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0340
    source_item: RU-0340.対象-3.本文の文言最適化-案
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      SKILL.md の本文（frontmatter 以外）や command の prompt の文言単位の最適化は行わない。RU-0340 の対象は description の圧縮と 5 スキルの廃止・統合であり、本文のスリム化は Phase 3 後半、一般論の一掃は Phase 4 が扱う。description の圧縮は発火条件の保護を最優先とし、変更は description だけに限定する（AG-011、AG-016、RA-009）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0340.md（RU-0340。採用後に削除される）
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0340
    source_item: RU-0340.対象外-5
    disposition: not_applicable
    reason_code: out_of_scope
    reason: |
      description の文字数やスキル総数の数値上限のハードゲート（IR ルール）は新設しない。RU-0340 の対象外と要件化の方向に明記され、DEC-080 決定2 は数値上限を検査する統制の新設を認めない。120 文字は編集時の目安であり、7,000 文字以下は本変更の受け入れ条件として一度だけ実測する（AG-013、CR-004）。lint_skills の description 予算の既存規則は変更しない。
    evidence:
      path: docs/decisions/DEC-080.md
      section: 決定
      checked_at_commit: null
    related_removed_items: []
  # RD-009 以降は STEP-8 の adversarial-review の finding の処置。根拠は読取専用の review セッションの審議結果。採用した finding は draft の対応箇所へ反映済み。RD-023 は review セッションの finding ではなく、完了報告で追加候補として挙げた観測の処置である
  - id: RD-009
    source_item: STEP-8.F-01
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      ACT-DESIGN-016 の導入段落に、規約の所有者の二重宣言と 3 規約の本文の二重保持があった。採用し、Design は適用境界と SKILL 本体への名レベル参照だけを示す形へ書き換えた。規約の本文は agentdev-workflow-lifecycle の SKILL 本体が単一原本である（RA-008、TS-004）。
    evidence:
      path: session:ses_dc0ae44e8ffeoFEFKSm5Nd2Ddq
      section: 2. 採用した主要 finding（F-01）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_item: STEP-8.F-02
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      RU-0340 の対象 1 が列挙する learning-pipeline の SKILL.md が RA-001 の変更対象から抜けていた。採用し、不変条件「Anti-Bloat Gate（昇格の入口フィルタ）」の行を RA-001 と TS-001 に追加した。
    evidence:
      path: src/common/skills/agentdev-learning-pipeline/SKILL.md
      section: 常に守る不変条件（Anti-Bloat Gate の行）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_item: STEP-8.F-03
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      traceability/agentdev-command-authoring.yaml の行き先が、改名、削除、現名維持のいずれにも読めた。採用し、同ファイルを削除して traceability/agentdev-authoring.yaml を新設する趣旨へ RA-007 を書き換え、TS-008 にファイル名の確認を加えた。
    evidence:
      path: traceability/agentdev-command-authoring.yaml
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_item: STEP-8.F-04
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      廃止元の agentdev-skill-authoring Design の「配布物執筆時の ID 衛生」の細則と「project docs 参照」の規定が引き継がれていなかった。採用し、ACT-DESIGN-018 の「配布物ゼロ汚染（配布依存境界）」へ移した。配布依存境界の検査の既存の除外は検証エンジンの規則が所有するため、Design は規則番号で参照する。
    evidence:
      path: docs/designs/skills/agentdev-skill-authoring.md
      section: 配布物執筆時の ID 衛生
      checked_at_commit: null
    related_removed_items: []
  - id: RD-013
    source_item: STEP-8.F-05
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      RD-002 の根拠が、現行の capability-links.md の宣言と一致していなかった。採用し、処置は変えずに根拠を、RU-0340 が許容する 2 つの選択肢と責務分離の理由へ書き換えた。
    evidence:
      path: src/common/skills/agentdev-workflow-req-define/references/capability-links.md
      section: 主要 Capability Skill 連携
      checked_at_commit: null
    related_removed_items: []
  - id: RD-014
    source_item: STEP-8.F-06
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      artifact-quality-control-routing.md の Command と Skill の品質能力の行が、執筆基準の参照元から漏れていた。採用し、RA-005 に追加し、TS-008 の検索範囲の文言を明確にした。
    evidence:
      path: docs/designs/responsibilities/artifact-quality-control-routing.md
      section: 能力キー定義
      checked_at_commit: null
    related_removed_items: []
  - id: RD-015
    source_item: STEP-8.F-07
    disposition: rejected
    reason_code: verified_no_defect
    reason: |
      新規行（REQ-002-050）が既存行と矛盾するという指摘は成立しない。REQ-002-014 は USE FOR と DO NOT USE FOR を必須とせず、REQ-027-002 がトリガー項を必須とする。新規行は description の内容境界を定め、トリガー項の保持は AG-011 と CR-002 が定める。三者は補完関係にある。
    evidence:
      path: docs/requirements/REQ-002.md
      section: REQ-002-014
      checked_at_commit: null
    related_removed_items: []
  - id: RD-016
    source_item: STEP-8.F-08
    disposition: rejected
    reason_code: verified_no_defect
    reason: |
      ACT-DESIGN-018 の 600、350、1024 は、lint_skills.ts の既存の規則の現行値の正典化であり、DEC-080 決定2 が禁じる数値上限の検査の新設に当たらない。行数目安と ir-file-size への参照は引き継がない（CR-007）。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/scripts/lint_skills.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-017
    source_item: STEP-8.F-09
    disposition: rejected
    reason_code: verified_no_defect
    reason: |
      7,000 文字以下は一度だけ実測する受け入れ条件であり、恒常の検査規則ではない（CR-004、RD-008）。TS-013 が、上限の検査規則が追加されていないことを検証する。
    evidence:
      path: docs/decisions/DEC-080.md
      section: 決定
      checked_at_commit: null
    related_removed_items: []
  - id: RD-018
    source_item: STEP-8.F-10
    disposition: rejected
    reason_code: verified_no_defect
    reason: |
      ACT-DESIGN-013 の起動方法にある references/<harness>.md は、存続するスキルの delegation-launch.md にもある harness 側のノートを指す概念的参照であり、廃止スキル内部のファイルを指さない。
    evidence:
      path: src/common/skills/agentdev-workflow-case-run/references/delegation-launch.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-019
    source_item: STEP-8.F-11
    disposition: rejected
    reason_code: verified_no_defect
    reason: |
      agentdev-conventional-commits の REQ-003-001 の実装対応は、delegation-contracts Design が同じ宣言を保持するため、移設しない（RA-006）。対応の欠落ではない。
    evidence:
      path: docs/designs/workflows/delegation-contracts.md
      section: ADF-COVERS(implementation) 宣言
      checked_at_commit: null
    related_removed_items: []
  - id: RD-020
    source_item: STEP-8.F-12
    disposition: rejected
    reason_code: verified_no_defect
    reason: |
      learning-capture の references/example.md は例示文書であり、AG-008 と TS-008 の対象。履歴の領域は docs/reports/ と docs/decisions/ であり、TS-008 が除外する。歴史の改変ではない。
    evidence:
      path: src/common/skills/agentdev-learning-capture/references/example.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-021
    source_item: STEP-8.F-13
    disposition: rejected
    reason_code: no_functional_impact
    reason: |
      agentdev-decision-file-manager Design の節順は、ACT-DESIGN-007 を「## 検証観点」の後、ACT-DESIGN-008 を「## accepted Decision 直接編集チェックリスト」の後に置き、相互参照するチェックリストと更新規則を隣接させる。参照は各所で節名指定であり機能影響がないため、anchor を変えない。
    evidence:
      path: docs/designs/skills/agentdev-decision-file-manager.md
      section: accepted Decision 直接編集チェックリスト
      checked_at_commit: null
    related_removed_items: []
  - id: RD-022
    source_item: STEP-8.F-14
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      移設する文の中の旧 Design 名指しが移設先に残らないよう、RA-012 の intent に、旧 Design 名指しを agentdev-decision-file-manager Design の節名へ置き換える行を追加した。
    evidence:
      path: src/common/skills/agentdev-decision-guidelines/SKILL.md
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-023
    source_item: STEP-8.追加候補-1
    disposition: covered
    reason_code: reflected_in_draft
    reason: |
      引用符なしの description にコロンと空白の並びが含まれる SKILL.md は、frontmatter を厳密な YAML パーサで parse すると失敗する。この観測を TS-011 の合格基準に加えるかは利用者の判断事項（追加候補）であった。利用者の判断により加えることが確定し（CR-010）、TS-011 の検証手順と合格基準へ反映した。lint 規則や数値の上限は新設しない。
    evidence:
      path: src/common/skills/agentdev-artifact-validation/SKILL.md
      section: frontmatter の description
      checked_at_commit: null
    related_removed_items: []

# assembly_evidence: artifact_actions の append / update 21 件（ACT-DESIGN-018 の create を除く）の組み立て検査の結果。各エントリは assemble-draft-section.ts の evidence に action_id を加えた 1 行 JSON であり、evidence-match.ts が要求する格納フィールドを含む
assembly_evidence:
  - {"action_id":"ACT-REQ-001","target_file":"docs/requirements/REQ-125.md","target_content_sha256":"ea8229fabcfc2566b15a12856ebf006fa8c7874182365c60a04dac7ec48dd6bb","check_scope":{"heading":"## 要件","start_line":12,"end_line":35},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"ee8a618df618bb7d0a1bd7399583563dc05d210b523e70a4019c09cd6cdf027d","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:15.861Z"}
  - {"action_id":"ACT-REQ-002","target_file":"docs/requirements/REQ-038.md","target_content_sha256":"8c2051f459f1e4646c65a4cad39b233a28d7cabfff543c81c2baf8acf13a6295","check_scope":{"heading":"## 要件","start_line":16,"end_line":26},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"f906546560d31bba7d15b01e7cca3782ecdda0fa8666bd945371424d43f8f254","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:15.932Z"}
  - {"action_id":"ACT-REQ-003","target_file":"docs/requirements/REQ-002.md","target_content_sha256":"7640c0159eb8329557bb8f2856430404f9f18eeb68ab283ad2aa4159c71c5826","check_scope":{"heading":"## 要件","start_line":16,"end_line":59},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"ebbc9b666bb41a463ae95695e3a487d846f2c423d378c2ae00e355a193226c46","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:16.002Z"}
  - {"action_id":"ACT-REQ-004","target_file":"docs/requirements/REQ-002.md","target_content_sha256":"7640c0159eb8329557bb8f2856430404f9f18eeb68ab283ad2aa4159c71c5826","check_scope":{"heading":"## 要件","start_line":16,"end_line":59},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"3b05fedc1bf36af11ea958609776446c9c9308058e0f99dec7bd9eff3e13b1f4","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:16.074Z"}
  - {"action_id":"ACT-DESIGN-001","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"d1e20dcde470269895ec34eb58d18d4460f56c3c4694d448e061995182da5a0b","check_scope":{"heading":"## 提供する判断、操作","start_line":23,"end_line":34},"execution_conditions":{"operation":"replace","old_text_sha256":"3104fd4c6449a008af353eed7d927564077b85a2410b023f63fa2b8b4b49d9dc","new_text_sha256":"5d2dbebc16c2cae594b44442c862dfae0b236fe5dd6d1e22710a960cea9e490c","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":0},"executed_at":"2026-12-04T05:11:16.146Z"}
  - {"action_id":"ACT-DESIGN-002","target_file":"docs/designs/skills/agentdev-intake-pipeline.md","target_content_sha256":"a6e035c58993ec21f8b789b3fc826ac3a16d68c1c25138075700fc2ddccdd3d1","check_scope":{"heading":"## 提供する判断、操作","start_line":20,"end_line":30},"execution_conditions":{"operation":"replace","old_text_sha256":"79f3847759528676ce9206c6288b14d67d2815918e2a453f648d915355821cc9","new_text_sha256":"704dbc0e1cfe57b7038414d87cc50300eabc07f4b874e96f1471c9bee8f3c638","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":0},"executed_at":"2026-12-04T05:11:16.216Z"}
  - {"action_id":"ACT-DESIGN-003","target_file":"docs/designs/skills/agentdev-learning-capture.md","target_content_sha256":"420760e442fdcf585715c9b5993ea0e2e87f29e6b60f51009fcd7149080a51e8","check_scope":{"heading":"## 提供する判断、操作","start_line":20,"end_line":32},"execution_conditions":{"operation":"replace","old_text_sha256":"dc4b2bc81e4fd460be8e35e330235e945d64aab61bfe50242de03c6ddb6b79f6","new_text_sha256":"ef4b3fd0c3bfc627deee882bccfd9b8fa595b86a6d90daeb364066b7e2e69c35","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":0},"executed_at":"2026-12-04T05:11:22.406Z"}
  - {"action_id":"ACT-DESIGN-004","target_file":"docs/designs/skills/agentdev-learning-capture.md","target_content_sha256":"420760e442fdcf585715c9b5993ea0e2e87f29e6b60f51009fcd7149080a51e8","check_scope":{"heading":"## 現在の動作","start_line":38,"end_line":45},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"82ec6adb9bb05b6079e108fbfeda1566e04d9f239cb6d68edb1793a40823b107","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:22.482Z"}
  - {"action_id":"ACT-DESIGN-005","target_file":"docs/designs/skills/agentdev-learning-capture.md","target_content_sha256":"420760e442fdcf585715c9b5993ea0e2e87f29e6b60f51009fcd7149080a51e8","check_scope":{"heading":"## 対象外","start_line":73,"end_line":79},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"e6464e4bcd5b9d86af89e04faef3b23221d8cb0db900c210e4f1dd43d8a4f96e","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:22.562Z"}
  - {"action_id":"ACT-DESIGN-006","target_file":"docs/designs/skills/agentdev-learning-capture.md","target_content_sha256":"420760e442fdcf585715c9b5993ea0e2e87f29e6b60f51009fcd7149080a51e8","check_scope":{"heading":"## 検証観点","start_line":80,"end_line":87},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"5d1d7c4fee41bfa39775e79d167e6bfb8b785252627224532df59e4f47753e75","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:22.635Z"}
  - {"action_id":"ACT-DESIGN-007","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"3c2bc5fe48da01989f655670464840b2a07bcad6ce433611f99958eed059a810","check_scope":{"heading":"## 検証観点","start_line":47,"end_line":54},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"7a4bb650426ada2dee4b6868ce20142304104aa90031d491c5c4ecf0a93e0423","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":39,"added":39,"removed":0},"executed_at":"2026-12-04T05:11:22.707Z"}
  - {"action_id":"ACT-DESIGN-008","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"3c2bc5fe48da01989f655670464840b2a07bcad6ce433611f99958eed059a810","check_scope":{"heading":"## accepted Decision 直接編集チェックリスト","start_line":55,"end_line":84},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"417cd05e77f903e634a8994bf1e172b95193e39bf16af03cd347ebb832f787dd","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":51,"added":51,"removed":0},"executed_at":"2026-12-04T05:11:22.781Z"}
  - {"action_id":"ACT-DESIGN-009","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"3c2bc5fe48da01989f655670464840b2a07bcad6ce433611f99958eed059a810","check_scope":{"heading":"## 提供する判断、操作","start_line":22,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"25e314ea1af541ce4e43de10169354be37bbee4c4a9504910914b6cc44e81135","new_text_sha256":"634bfc730be2802776f5804e9b4ecf3050968686ca43c9318532c018403fdf1e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:29.541Z"}
  - {"action_id":"ACT-DESIGN-010","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"3c2bc5fe48da01989f655670464840b2a07bcad6ce433611f99958eed059a810","check_scope":{"heading":"## 対象外","start_line":42,"end_line":46},"execution_conditions":{"operation":"replace","old_text_sha256":"936e9be70c8ee5cd13d71094176d537a90af376aec0e5d359fd99c1be85b0917","new_text_sha256":"4df7365684ee29eb9370e329b15e0467833ea1bc74a193ac638c3ccd63cee8e6","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-04T05:11:29.671Z"}
  - {"action_id":"ACT-DESIGN-011","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"3c2bc5fe48da01989f655670464840b2a07bcad6ce433611f99958eed059a810","check_scope":{"heading":"## accepted Decision 直接編集チェックリスト","start_line":55,"end_line":84},"execution_conditions":{"operation":"replace","old_text_sha256":"9dabacd9bd54f98323127c36f020d8b07909a1dc5b9b4b8d159a55a9ee6b36fc","new_text_sha256":"a54c2acacdc2f5475ffdd41e2578265c819ce57169521a5e550991cc5ca070e3","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-04T05:11:29.743Z"}
  - {"action_id":"ACT-DESIGN-012","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"3c2bc5fe48da01989f655670464840b2a07bcad6ce433611f99958eed059a810","check_scope":{"heading":"## See Also","start_line":97,"end_line":103},"execution_conditions":{"operation":"replace","old_text_sha256":"3abe1387f7d27ffbdb05c6d097968ca20f428caa4796d65e69ce9312353fed0c","new_text_sha256":"33c14003ed830eb81184a1e3cb33f5d4971cc7775a6e62204c87c03913c9ddc0","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-04T05:11:29.815Z"}
  - {"action_id":"ACT-DESIGN-013","target_file":"docs/designs/skills/agentdev-req-analysis.md","target_content_sha256":"62075cc11eff45587af0d40ae998dd5925091db330770b358d3a5f27cf869bd0","check_scope":{"heading":"## プロジェクト知識の参照観点","start_line":46,"end_line":52},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"a6582b46f5f6f7b2f9dc9ebfe3b97967ac8b4bf47193bb03cb309ca38318f172","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":54,"added":54,"removed":0},"executed_at":"2026-12-04T05:11:29.887Z"}
  - {"action_id":"ACT-DESIGN-014","target_file":"docs/designs/skills/agentdev-req-analysis.md","target_content_sha256":"62075cc11eff45587af0d40ae998dd5925091db330770b358d3a5f27cf869bd0","check_scope":{"heading":"## 提供する判断、操作","start_line":21,"end_line":33},"execution_conditions":{"operation":"replace","old_text_sha256":"8fde91eddb760943ca127585156139c0271341f48aec292bcef3b31303a7a632","new_text_sha256":"59836a0a134c6b9f5bfaf6bf053223c1ea7d6aa5225c202939ca641bc5c7a8cf","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":0},"executed_at":"2026-12-04T05:11:29.958Z"}
  - {"action_id":"ACT-DESIGN-015","target_file":"docs/designs/skills/agentdev-req-analysis.md","target_content_sha256":"62075cc11eff45587af0d40ae998dd5925091db330770b358d3a5f27cf869bd0","check_scope":{"heading":"## See Also","start_line":117,"end_line":125},"execution_conditions":{"operation":"replace","old_text_sha256":"b2e7e2c3148f49f0f1e8561a25432c7fa5abc2e35ef91a580a876d450bcf0e3e","new_text_sha256":"105212ff39072ac5223bfb6c255d37283863afdaa1a19f73531d10b0e1d2db88","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":0,"removed":2},"executed_at":"2026-12-04T05:11:37.131Z"}
  - {"action_id":"ACT-DESIGN-016","target_file":"docs/designs/skills/agentdev-workflow-lifecycle.md","target_content_sha256":"911f3fabe396c595b7e8346276973346c67137ec648a740ab2f097a96edf76fa","check_scope":{"heading":"## 検証観点","start_line":53,"end_line":59},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"5c0eaa6c1a5e5f2a27ef133d2f8a5a1a5859e4f03912602463147a6796981c88","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":7,"added":7,"removed":0},"executed_at":"2026-12-04T05:11:37.205Z"}
  - {"action_id":"ACT-DESIGN-017","target_file":"docs/designs/skills/agentdev-workflow-lifecycle.md","target_content_sha256":"911f3fabe396c595b7e8346276973346c67137ec648a740ab2f097a96edf76fa","check_scope":{"heading":"## 提供する判断、操作","start_line":23,"end_line":32},"execution_conditions":{"operation":"append","old_text_sha256":null,"new_text_sha256":"ffb15a3f71add3523da7de9890d661218ced92da380b887b8c25d986fbe7b3a6","expected_old_count":null},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":2,"all_ok":true},"post":{"count":2,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":0},"executed_at":"2026-12-04T05:11:37.277Z"}

# case_open_hints: 後続の case-open が使う補助情報（判断の代理確定ではない）
case_open_hints:
  epic_needed: true
  decomposition: |
    変更対象が配布スキル（5 件の削除、1 件の新設、51 件の description）、検証エンジン（IR-063 のパス）、トレーサビリティ（sidecar、policy.yaml、manifest）、Design（5 件の削除、7 件の新設・更新）、プロジェクト知識文書にまたがり、複数の独立した作業単位として実装できるため。
    OU-001（REQ-125、learning-pipeline と intake-pipeline の Design）と OU-002（REQ-038、learning-capture の Design）は単独 Issue、OU-003（REQ-002、agentdev-authoring の新設と 3 Design の更新）は Epic とする。W1 は OU-001・OU-002 に、W2 と W3 は OU-003 に対応する。
  wave_hints:
    - wave_id: W1
      description: 昇格フィルタと入口フィルタの拡張（Delta-Only の棄却基準の組み込み）。Design の対象は OU-001・OU-002 と同じ 3 スキル。
      depends_on: []
    - wave_id: W2
      description: 5 スキルの廃止と agentdev-authoring の新設、IR-063 の更新、参照の張り替え、5 Design の削除、コミットメッセージ規約と Decision 関連・アーキテクチャ助言の吸収。終了条件は pre-push 相当の 3 検査。
      depends_on: ["W1"]
    - wave_id: W3
      description: 51 スキルの description の一括圧縮（合計 7,000 文字以下）と配布依存境界・参照残存・索引鮮度の 3 検査。
      depends_on: ["W2"]
  caution: |
    description の一括圧縮は全 SKILL.md の frontmatter を変更するため、他の作業と同時進行させない。
    5 スキルの削除は、参照の張り替えと同じ変更で行う。削除だけを先に行うと検証エンジンの整合性検査が参照切れで失敗する。
    同日に取り込まれた未処理の intake・learning の inbox 項目のうち 5 スキルへの言及を含むものは、本 Case の完了後に backlog-review と learning-promote が処理する。

# pre_save_notification: 重要変更の事前通知（notification-discipline 準拠）。最新の draft 書込み前に通知済み
pre_save_notification:
  notified: true
  notified_at: "2026-12-04T21:23:13+09:00"
  summary: |
    変更理由: 利用者の回答（2026-12-04。監督が利用者へ照会して得た回答）により、auto_gate の未解決質問 2 件（UQ-1・UQ-2）と追加候補 1 件（SKILL.md の frontmatter の YAML 妥当性）を要件 draft へ反映する。
    変更内容と方法: .agentdev/drafts/ 配下の既存の要件 draft を更新し、明示パス指定で 1 ファイルのみを新規 commit する（amend をせず、push もしない）。auto_ready を true へ、unresolved_questions を空へ更新し、CR-001・CR-009 に質問と回答を記録し、CR-010・RD-023 を新設し、TS-011 の合格基準へ「全 SKILL.md の frontmatter が YAML として parse できること」を加え、RA-008・RA-009 を更新する。agreed_items と artifact_actions は変更しない。実コード、正規成果物、配布物は変更しない。
    影響範囲: .agentdev/drafts/req-draft-phase2a-context-compression-delta-only-gate.md の 1 ファイルのみ。
    確定済み: UQ-1 は REQ-117-008 を変更しない（CR-001）。UQ-2 はコミットメッセージの渡し規則を docs/knowledge/windows-powershell-bulk-io-corruption.md へ移設して保持する（CR-009、RA-008）。追加候補は TS-011 の合格基準に加え、新しい lint 規則や数値の上限は作らない（CR-010、RA-009）。合意内容は RU-0340 の記載どおり。要件行 ID の採番は draft 保存時の割当に従う。
    未確認（ケースで確認が必要）: lint_skills の description 予算の実測値と 7,000 文字への到達可能性、後続工程での Design の反映、圧縮後の全 SKILL.md の frontmatter の YAML 妥当性。参考実測: 現状 55 スキルの description の合計は 18,705 文字（引用符を除いた文字列長の合計。再計測で一致）、廃止 5 スキル分は 1,609 文字、残存 50 スキル分は 17,096 文字であり、統合後の 51 スキルをすべて 120 文字以内に収めた場合の合計上限は 6,120 文字である。現状 55 スキルのうち 27 スキル（廃止対象の 4 スキルを含む）は、frontmatter を厳密な YAML パーサで parse すると失敗する。
```

# summary

<!-- 【任意】 人間可読サマリー。後続工程の原本としては扱われない。検討経緯や採用しない方針は処理対象として残さない。 -->

Phase 2a の要件定義ドラフトである。合意内容は上部の draft-data YAML ブロックを正とする。
STEP-8 のレビューで利用者の判断待ちとなった 2 件（UQ-1・UQ-2）と追加候補 1 件（SKILL.md の frontmatter の YAML 妥当性）は、2026-12-04 の利用者の回答で確定し、conflict_resolutions（CR-001、CR-009、CR-010）に質問と回答が記録されている。auto_gate に未解決項目は残っていない。
