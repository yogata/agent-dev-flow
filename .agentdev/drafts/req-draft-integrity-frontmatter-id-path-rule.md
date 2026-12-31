---
draft_type: req_draft
topic_slug: integrity-frontmatter-id-path-rule
status: draft
created_at: 2026-12-31T08:20:00+09:00
source_rus: [RU-0372, RU-0375]
---


# draft-data

```yaml
work_type: feature

scale: large

summary: >-
  REQ-010-063（Skill・Design の frontmatter 識別子と物理 path の不一致検査）を IR ルールとして実現する。
  Design 側は新規ルール IR-080（docs/designs 配下の Design 文書の frontmatter id が存在する場合は docs/designs/ 相対パス・拡張子なしと一致すること、違反は error）として
  src/common/skills/repo-agentdev-integrity/ へ新設し、Skill 側は既存ルール IR-007（src/common/skills/**/SKILL.md の name ↔ ディレクトリ名）の対応宣言で賄う。
  現時点の唯一の不一致 docs/designs/workflows/collaboration-loop.md の frontmatter id 行を削除して解消する（CR-003）。
  新設ルールと IR-079（RU-0366 で実装済み・sidecar 未登録）を traceability sidecar へ登録し、検証の対応宣言は恒常 checker の起動点 scripts/cli.ts の既存エントリへ付与する（rules.test.ts の検証対応は traceability/derivations.yaml の導出に任せる）。
  REQ-001-027（草案状態のまま放置される設計の機械検出）は廃止する。DRIFT 診断は REQ-036-025 が引き継ぎ、経過時間根拠の放置検出は機械検出の要求対象外とする（検出実装は追加しない）。
  builtin-checks は拡張しない。REQ-010-073 の検査実装は RU-0366（IR-079）で成立済みのため新規実装しない。
  規模は large（影響ファイル 22 件が実装スコープシグナルの閾値 10 ファイル超に該当）。Epic 構成は取らず、設計PR → 実装PR の 2 段で適用する（分解計画は CR-004 で確定）。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |-
      REQ-010-063 の Design 側（Design frontmatter id と Design ファイルの物理 path の不一致検査）を、src/common/skills/repo-agentdev-integrity/ の IR ルールとして新設する。
      追加先は IR ルールとし、builtin-checks（lib/builtin-checks.ts）は拡張しない。
      ルールの様式は既存 IR ルールに合わせ、ファイル冒頭にルール詳細文書 docs/designs/integrity/rules/IR-080-*.md への参照コメントを持つ。IR 番号は ACT-DESIGN-001 の Design 保存時（設計PR）に src/common/skills/repo-agentdev-integrity/scripts/alloc-ir-number.ts docs/designs/integrity/rules で確定済み（現時点の最大番号は IR-079、採番結果は IR-080）。実装工程では再採番せず、Design の rule_id に合わせる。
      検出差分: 対象は docs/designs 配下の Design 文書のうち IR-070 と同一の対象集合（rules/ir-070.ts の除外規定〔references/・audits/・baselines/ 配下、README.md・INDEX.md、baseline_for・audit_for のシグナルキーを持つファイルを除く〕適用後）。frontmatter に id が存在する場合、id（引用符除去後）が docs/designs/ からの子パス（拡張子なし）と一致すること。frontmatter の抽出は ir-070.ts の抽出関数を import して共用し、並行パーサーを書かない。本文（frontmatter の外）は走査しない。
      違反は error（ルール severity は strict）として報告する。id キーが存在して値が空文字列の場合も不一致として扱う（IR-001 と同一の fail-closed）。根拠は REQ-010-079（warning 総数の未解決残置を許容しない）、修正後の残存違反が 0 件であること、IR-001・IR-007 の前例。
      frontmatter に id を持たない Design、frontmatter を抽出できない Design は検査対象外とする。Design frontmatter の必須キーは IR-070 が title / status / created / updated の 4 つと定め、id を含まない。
      REQ-010-063 が除外する 2 点（配布 skill ごとに同名の Skill Design の存在を恒常的な不変条件として要求しないこと、skill rename に固有の旧名・新名間の対称性検査は rename を伴う変更に対してのみ実施すること）は新規ルールの対象外とする。
      新規検査クラスとして、正常例・違反例・境界例・許容例・過去に発生した再現例を含む回帰テストを伴うこと（REQ-010-010、REQ-010-068）。
  - id: AG-002
    content: |-
      REQ-010-063 の Skill 側（SKILL.md の frontmatter 識別子と Skill ディレクトリ名・物理 path の不一致検査）は、既存ルール IR-007（rules/ir-007.ts、対象 src/common/skills/**/SKILL.md、frontmatter name ↔ ディレクトリ名、違反 error）が既に実装している。
      SKILL.md の frontmatter 契約は name と description の 2 フィールドで id フィールドは存在しないため、REQ-010-063 の「SKILL.md の frontmatter id」は識別子フィールド name を指すと解釈する。
      新規ルールで同一検出を重複実装せず、IR-007 を REQ-010-063 の Skill 側の実装として対応宣言する: traceability sidecar の implementation へ rules/ir-007.ts: REQ-010-063、IR-007 文書の related_req へ REQ-010-063、rules/ir-007.ts の relatedReqs へ REQ-010-063（engine/types.ts は relatedReqs を IR 文書の related_req と整合させる契約）、rule-ownership.md の IR-007 行へ追記、targeted-docs-guard-implementation.md の Skill 側実装の記述を IR-007 へ向ける。
      IR-007 文書の description は現行実装に合わせて対象を src/common/skills/{dir}/SKILL.md へ修正する（現記述 .opencode/skills/{dir} は実装と乖離。この修正は CR-002 の対象範囲と独立）。
      対応宣言の部分は CR-002 で確定（IR-080 は Design 専用、Skill 側は IR-007 の対応宣言で賄う）。
  - id: AG-003
    content: |-
      Design frontmatter id の比較基準は docs/designs/ からの子パス（拡張子なし、例: workflows/collaboration-loop）とする。根拠は REQ-010-063 の「物理 path」、REQ-001-008「設計の識別子は文書配置パスにより一意に定まり、設計専用の識別子体系を導入しない」、監督実測の「不一致 1 件」が成立する基準（拡張子なしファイル名 slug との比較では不一致 0 件となる）。design-file-manager・INDEX.md・IR-078 の識別索引はいずれも path / stem / title 由来で、Design frontmatter id の読取先は現行に存在しない。
      現時点で唯一の不一致 docs/designs/workflows/collaboration-loop.md（id: collaboration-loop ↔ workflows/collaboration-loop.md）を、frontmatter から id 行を削除して解消する。
      根拠: Design frontmatter の必須キーは title / status / created / updated の 4 つで id は必須キー外（IR-070、agentdev-design-file-manager の CREATE 契約）。docs/designs 配下 187 件中 frontmatter に id を持つのは本ファイルのみ。削除すると IR-080 は現時点で適用対象 0 件の予防規則となる。
      frontmatter の他の 4 フィールド、ADF-COVERS 宣言、本文は変更しない。
      id 行の削除は CR-003 で確定。
  - id: AG-004
    content: |-
      REQ-001-027（草案状態のまま放置される設計を機械的に検出できること）は廃止する。DRIFT 診断（実装・検証との整合を評価できる段階に達したにもかかわらず状態評価されないままの draft Design の区別診断）は REQ-036-025 が引き継ぐ。REQ-036-025 の行テキストは変更しない。
      経過時間のみを根拠とする draft 放置検出は REQ-036-025 の対象外であり、現行実装を持たない（移行期の暫定統制であった検出は削除済み。放置は docs/designs/INDEX.md の status 列追跡と case-close の Design 確定工程で管理）。本廃止は、当該残存領域を機械検出の要求対象としないことを確定方針（2026-12-30）として採用する。検出の実装は増やさない。
      廃止は REQ-001-052 の廃止候補 4 類型のうち「他要件への吸収済み」に該当する（DRIFT 側は実装済みの後継 REQ-036-025 への吸収、経過時間側は移行完了状態に相当）。
      docs/requirements/REQ-001.md の要件テーブルから REQ-001-027 の行を物理削除する。廃止宣言行・代替行は追加せず、欠番 027 として残す。
      欠番は docs/designs/foundations/numbering-policy.md の「要件行の欠番の記録」表へ同一変更で追記する（引き継ぎ先: REQ-036 の行 025）。
      参照残存の処置（文書ルート配下・traceability/・.agentdev/extensions/ の機械的検索で検出した現行参照は 3 件）:
      (1) docs/requirements/REQ-001.md の行本体（削除）、(2) traceability/policy.yaml の design.optional エントリ - REQ-001-027 と直前コメント行（削除。optional 登録行はすべて現行要件行であることが traceability_policy_content.test.ts で強制されるため、行削除と同一の Definition 変更で行う）、(3) docs/designs/skills/agentdev-design-file-manager.md 48 行の「セクション置換ロジック（REQ-001-027/028）」（REQ-001-028 のみへの参照へ短縮）。
      .agentdev/backlog/ 配下の過去の証跡（RU-0372・RU-0375・runs/ 配下の evidence）は編集しない。
  - id: AG-005
    content: |-
      REQ-010-063 と REQ-010-073 の実装・検証の対応宣言を、他の IR ルールと同じ形で付与する。
      traceability/repo-agentdev-integrity.yaml の implementation へ src/common/skills/repo-agentdev-integrity/rules/ir-080.ts: REQ-010-063、rules/ir-007.ts: REQ-010-063、rules/ir-079.ts: REQ-010-073（RU-0366 での実装コミット 1180602b7 が sidecar を触らなかったことによる登録漏れの埋め戻し）を追加する。
      同 sidecar の verification については、既存の src/common/skills/repo-agentdev-integrity/scripts/cli.ts: エントリへ REQ-010-063 と REQ-010-073 を追加する（IR-076〜078 と同一の形。scripts/rules/rules.test.ts の verification 対応は traceability/derivations.yaml の tests-dirs により import 実測から導出されるため手動宣言を置かない。導出と同一論理関係の手動宣言は derived-declaration-conflicts となり〔REQ-012-061〕、導出された対応は missing-verification の解消根拠にされないため、恒常 checker の起動点である cli.ts へ手動宣言する）。
      traceability/policy.yaml の追随: verification.optional の REQ-010(064、065、069、073) ブロックから REQ-010-073 を外し、ブロックコメントを REQ-010(064、065、069) へ更新する（対応宣言が実在する行は optional に登録しない機械不変条件のため。sidecar の verification 宣言より先行して適用する）。
      REQ-010-063 と REQ-010-073 の design 軸の任意登録（design.optional）は、監督指示の範囲が実装・検証の対応宣言に限定されるため変更しない（IR-079 を追加した RU-0366 の前例と同じ扱い）。
  - id: AG-006
    content: |-
      IR-080 の追加に伴い、ルールの登録数と索引を実態（25 ルール）へ整合させる。
      docs/designs/integrity/integrity-rule-catalog.md: ルールインデックスの件数記述「現行24件」を「現行25件」へ、インデックスの IR-079 行の次へ IR-080 行を追加（同カタログは rules/index.ts のレジストリ登録と一致させる規律を持つ）。
      docs/designs/integrity/rule-ownership.md: IR 別関連マッピングへ IR-080 行を追加し（Related Design は IR-080 文書の related_design と同一の 4 件）、IR-007 行の Related REQ へ REQ-010-063 を追加（CR-002）。ルールドメイン一覧は規則追加ごとの同期対象外のため変更しない。
      docs/designs/responsibilities/req-impact-map.md: REQ-010 行の Rule IDs へ IR-080 を追加し、RU-0366 で反映漏れとなっていた IR-079 を併せて追加する。
      src/common/skills/repo-agentdev-integrity/SKILL.md: 件数記述「残存23」2 箇所を「残存25」へ修正し、投影 copy .opencode/skills/repo-agentdev-integrity/SKILL.md を同期する（REQ-129-003 は整合性ルールの登録数の記述が登録実態と一致することを要件とする。現状の 23 は実態 24 に対する既存の乖離で、IR-080 追加後の正は 25）。
      docs/designs/integrity/integrity-engine-plugin-architecture.md: 件数記述「残存23ルール」を「残存25ルール」へ修正する。
  - id: AG-007
    content: |-
      REQ-010-073（docs/designs 配下の Markdown 本文内相対リンクの解決先実在検査）は、RU-0366 が IR-079 として実装済み（rules/ir-079.ts、relatedReqs REQ-010-073、コミット 1180602b7）のため、同じ実装を繰り返さない。
      本 Case で行うのは sidecar への登録（implementation: rules/ir-079.ts）と検証の対応宣言（verification: scripts/cli.ts の既存エントリへ REQ-010-073 を追加）の付与、およびそれに伴う policy.yaml の verification.optional 解除のみとする。

conflict_resolutions:
  - id: CR-001
    conflict: 確定方針と REQ-010-063 の文言「SKILL.md の frontmatter id」に対し、SKILL.md の frontmatter 契約は name と description の 2 フィールド（REQ-002-013/014）で id フィールドが存在しない（全 40 SKILL.md を確認。path を持つフィールドもなく、物理 path の末端要素はディレクトリ名）。
    resolution: 「id」を Skill の識別子フィールド name と解釈する。旧 checker（check_skill_rename_symmetry、2026-11-18 削除）と現行 IR-007 も name ↔ ディレクトリ名を検査しており、監督実測「SKILL.md は 36 件とも一致」も name との比較で成立する。REQ-010-063 の行テキストは変更しない（監督の確定方針が現行文言を採用根拠としている）。解釈は Design（IR-080 文書の分離節）に明記する。
  - id: CR-002
    conflict: |-
      IR-080 の対象範囲（UQ-1）。確定方針（2026-12-30）は Skill 側（SKILL.md の frontmatter 識別子 ↔ ディレクトリ名・物理 path）と Design 側（Design frontmatter id ↔ 物理 path）の両方を新設ルールで検出する旨だった。実測では Skill 側は IR-007（rules/ir-007.ts）が既に実装済みで 36 件すべて一致しており、新設ルールに Skill 側を持たせると同一検出の二重実装となる。
    resolution: |-
      (a) を採用（監督回答 2026-12-31）。IR-080 は Design 専用とし、Skill 側は既存 IR-007 の対応宣言で賄う（sidecar implementation への rules/ir-007.ts 登録、IR-007 文書の related_req へ REQ-010-063、ir-007.ts の relatedReqs へ REQ-010-063、rule-ownership.md の IR-007 行への追記、targeted-docs-guard-implementation.md の Skill 側実装の記述）。根拠は、2026-12-30 の「IR ルールとして新設する」が RU-0372 の「Skill 側の検出ルールが現行 corpus に不在」という記述を前提としていたこと、前提が実測で崩れたため実態に合わせること（AGENTS.md 最上位制約の「いちばん単純な実装」「成熟した既存のものを使う」）。draft は (a) で組んであるため action の変更はない。
  - id: CR-003
    conflict: |-
      docs/designs/workflows/collaboration-loop.md の修正方法（UQ-2）。frontmatter id（collaboration-loop）が比較基準（docs/designs/ からの子パス、拡張子なし）と不一致で、id 行を削除するか id を workflows/collaboration-loop へ書き換えて実例として残すかが未確定だった。
    resolution: |-
      (i) を採用（監督回答 2026-12-31）。id 行を削除する。id のない Design は違反とせず、id があるときの不一致だけを検出する。根拠は、Design frontmatter の id が規約として定着していないこと（AGENTS.md 最上位制約の「古いものはそのまま削除」）。監督実測は `id:` 行を 187 件中 3 件（foundations/decision-lifecycle、foundations/patterns、workflows/collaboration-loop）と数えたが、draft 側の実測では frontmatter に id を持つのは collaboration-loop.md の 1 件のみで、残る 2 件の `id:`（`id: DEC-{NNN}`、`id: REQ-{NNN}`）は本文の yaml コードブロック内の書式例であり IR-080 の走査対象外。いずれの実測でも残る 2 件は変更不要で、決定への影響はない。
  - id: CR-004
    conflict: |-
      large 昇格に伴う分解計画（UQ-3）。影響ファイル 22 件が実装スコープシグナルの閾値（10 ファイル超）に該当するため、Epic 構成の要否が未確定だった。
    resolution: |-
      推奨案を採用（監督回答 2026-12-31）。Epic は作らず単一 Issue、設計 PR → 実装 PR の 2 段。分解計画は case_open_hints.decomposition に残す。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: update
    target: REQ-001
    target_area: 要件
    source_items: ["AG-004"]
    content: |-
      要件テーブルから REQ-001-027 の行を削除する。廃止宣言行・代替行は追加しない（欠番 027 として残す）。
      削除対象行（現行原文・43 行目）: | REQ-001-027 | 草案状態のまま放置される設計を機械的に検出できること |
      削除後のテーブルは REQ-001-026 の次が REQ-001-028 となる（既存の欠番 029 と同じ扱い）。目的・適用範囲の本文は変更しない（「判断記録と設計のライフサイクル」は REQ-001-025・026・028 が引き続き所有）。
      同一 Definition 変更として実施する関連処置の内訳: traceability/policy.yaml の design.optional エントリ削除は RA-004、docs/designs/skills/agentdev-design-file-manager.md 48 行の参照修正は ACT-DESIGN-009、欠番の記録は ACT-DESIGN-010 が担う。
  - id: ACT-DESIGN-001
    artifact: design
    operation: create
    target: docs/designs/integrity/rules/IR-080-design-frontmatter-id-path-match.md
    target_design:
      operation: create
      domain: integrity
      slug: rules/IR-080-design-frontmatter-id-path-match
    source_items: ["AG-001", "AG-003"]
    content: |-
      ---
      title: "IR-080: design-frontmatter-id-path-match"
      status: accepted
      created: "2026-12-31"
      updated: "2026-12-31"
      detection_method_class: machine-check
      implementation_path: [src/common/skills/repo-agentdev-integrity/rules/ir-080.ts]
      verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
      ---

      # IR-080: design-frontmatter-id-path-match

      | Field | Value |
      |-------|-------|
      | rule_id | IR-080 |
      | description | docs/designs 配下の Design 文書（IR-070 の除外規定適用後）の frontmatter に `id` が存在する場合、`id`（引用符除去後）が Design の配置パス（docs/designs/ からの子パス、拡張子なし）と一致することを検証する |
      | severity | strict |
      | category | document-drift |
      | detection_method | `rules/ir-080.ts`。対象は docs/designs/**/*.md のうち IR-070 と同一の Design 文書集合（`rules/ir-070.ts` の `isExcludedDesignFile`・`hasDetectionSignalKey` による除外適用後）。frontmatter の抽出は `rules/ir-070.ts` の `extractFrontmatterLines`・`extractFrontmatterFields` を import して共用し（並行パーサーを書かない）、`id` 値には `stripYamlQuotes` を適用してから、ファイルパスから `docs/designs/` と `.md` を除いた値（例: `workflows/collaboration-loop`）と文字列完全一致で比較する。本文（frontmatter の外）は走査しない。frontmatter に `id` が存在しないファイル、frontmatter を抽出できないファイルは本ルールの比較対象外とする（必須キーの検査は IR-070） |
      | affected_artifacts | [docs/designs/**/*.md] |
      | related_req | [REQ-010-063] |
      | related_design | [../integrity-rule-catalog.md, IR-007-skill-name-dir-match.md, IR-070-design-frontmatter-required-keys.md, ../targeted-docs-guard-implementation.md] |
      | gate_level | full-audit |
      | false_positive_risk | 低。Design frontmatter の必須キーは title / status / created / updated の 4 つで、id は必須キー外（IR-070）。id を持たない Design は比較対象外とし、id を持つ Design だけを照合する。引用符付きの id は引用符除去後に比較する。本文のコードブロック内の `id:` 行は走査しない。比較値は配置パスから機械的に導く |
      | regression_test | `scripts/rules/rules.test.ts` describe `IR-080: design-frontmatter-id-path-match（REQ-010-063）`。正常系（id が配置パスと一致する Design、引用符付き id が引用符除去後に一致する Design）・違反系（id が配置パスと不一致の Design、id が空値の Design）・境界系（サブディレクトリ配下の Design の id にディレクトリ部が含まれない場合は不一致、拡張子付きの id は不一致、frontmatter 内に tab を含むファイルも IR-070 と同一に抽出され id が比較される）・許容系（id 欠落、frontmatter 抽出不能は対象外、本文コードブロック内の `id:` 行〔patterns.md・decision-lifecycle.md 型〕は対象外、IR-070 の除外対象〔references/ 配下など〕は違反とならない）・再現系（`docs/designs/workflows/collaboration-loop.md` の `id: collaboration-loop` 型の不一致）を同一 describe に保持 |
      | finding_route | intake |
      | triage_action | frontmatter id を配置パスと一致させる値へ修正するか、id を除去する（Design frontmatter の必須キーは IR-070） |
      | last_verified | 2026-12-31 |

      ## 検査項目

      | # | 検査項目 | 失敗時 |
      |---|----------|--------|
      | 1 | frontmatter `id`（引用符除去後）が `docs/designs/` からの子パス（拡張子なし）と一致すること | error |
      | 2 | `id` キーが存在し値が空文字列の場合は不一致として扱う（IR-001 と同一の fail-closed） | error |
      | 3 | frontmatter に `id` が存在しない Design、frontmatter を抽出できない Design は比較対象外（Design frontmatter の必須キーは IR-070） | 対象外 |
      | 4 | IR-070 の除外対象（references/・audits/・baselines/ 配下、README.md・INDEX.md、baseline_for・audit_for のシグナルキーを持つファイル）は対象外 | 対象外 |

      ## IR-001・IR-007・IR-070 との分離

      REQ の frontmatter id ↔ ファイル名は IR-001 が、SKILL.md の frontmatter name ↔ Skill ディレクトリ名（src/common/skills/**/SKILL.md）は IR-007 が、Design frontmatter の必須キーは IR-070 が所有する。SKILL.md の frontmatter 契約は name と description の 2 フィールドで id フィールドを持たず、REQ-010-063 の「SKILL.md の frontmatter id」は識別子フィールド name を指す。本ルール（IR-080）は Design frontmatter id ↔ 配置パスの一致のみを所有し、相互に包含しない。

      ## 廃止の再評価条件

      REQ-010-063 が RETIRE された場合、または Design frontmatter 規約（REQ-001-008・IR-070）が変更され frontmatter `id` が禁止された場合に、本ルールの廃止を再評価する。

      ## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）

      1. 既存統制と重複しない: IR-001 は REQ の frontmatter id ↔ ファイル名、IR-007 は SKILL.md の frontmatter name ↔ ディレクトリ名、IR-070 は Design frontmatter の必須キーを検査し、Design frontmatter id ↔ 配置パスの一致はいずれも包含しない
      2. 既存統制を置換しない: 既存 IR の廃止・変更を伴わない新設である
      3. 削除/統合/interface 縮小との関係: IntegrityRule 型と IntegrityContext の既存 interface を使う範囲の追加であり、既存 interface を縮小しない
      4. 実機能上の制約: REQ-010-063 が要求する恒常検査契約であり、REQ-001-008 は識別子の正を配置パスに置く。id は必須キー外で現行読取先を持たないため、不一致は将来の id 付与時の二重管理を予防する契約上の制約である
      5. 機械的検証可能: frontmatter の id 抽出とパス文字列の完全一致照合のみで意味判断を要しない
      6. 運用コスト: 検証エンジンの既存実行経路に乗り、追加の実行基盤を要しない
      7. 例外条件と false positive 抑制方式: 本ファイル「検査項目」の対象外規定（id 欠落・frontmatter 解析不能）と Field-Value 表の false_positive_risk に文書化済み

      ## See Also

      - [integrity-rule-catalog.md](../integrity-rule-catalog.md)
      - [rule-ownership.md](../rule-ownership.md)
      - [IR-001-req-frontmatter-id-filename.md](IR-001-req-frontmatter-id-filename.md)（REQ の id ↔ ファイル名）
      - [IR-007-skill-name-dir-match.md](IR-007-skill-name-dir-match.md)（SKILL.md の name ↔ ディレクトリ名）
      - [IR-070-design-frontmatter-required-keys.md](IR-070-design-frontmatter-required-keys.md)（Design frontmatter の必須キー）
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/integrity/rules/IR-007-skill-name-dir-match.md
    target_design:
      operation: update
      domain: integrity
      slug: rules/IR-007-skill-name-dir-match
    target_area: "IR-007: Skill frontmatter name ↔ dir"
    source_items: ["AG-002"]
    content: |-
      IR-007 を REQ-010-063 の Skill 側の実装として対応宣言するため、Field-Value 表を現行実装（rules/ir-007.ts）に合わせて更新する。置換対象は次の 2 行（対象セクション「IR-007: Skill frontmatter name ↔ dir」内でいずれも一意）。
      - description 行（CR-002 と独立）:
        old: `| description | .opencode/skills/{dir}/SKILL.md の frontmatter name が {dir} と一致すること |`
        new: `| description | src/common/skills/{dir}/SKILL.md の frontmatter name が {dir} と一致すること |`
      - related_req 行（CR-002 で確定。Skill 側は IR-007 の対応宣言で賄う）:
        old: `| related_req | [REQ-010] |`
        new: `| related_req | [REQ-010, REQ-010-063] |`
      frontmatter と他の行は変更しない。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-rule-catalog.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-rule-catalog
    target_area: ルールインデックス
    source_items: ["AG-006"]
    content: |-
      「ルールインデックス」節を IR-080 追加後の実態へ更新する。置換範囲は節内の 85〜110 行（件数文 + 空行 + インデックス 24 行。old_text sha256 2092efd879c78b5db70b9e2e179aa288a434311bd04222f245bc50315fb016fe）を一括で置換し、次の 27 行（new_text sha256 899abf66ef2b91717eb26420c2d146a8d27534e303d5921303437c860b82ef65）とする。相違は 2 点（件数文の「現行24件」→「現行25件」、末尾への IR-080 行追加）のみで、他は現行原文のまま。インデックスの項目は空行を挟まず連結する。
      ルールインデックスは手動管理であり、rules/index.ts のレジストリ登録（現行25件）と一致させる。ルールの追加・削除時は本一覧と rules/index.ts を同一 PR で更新する（DEC-065 決定3）。

      - [IR-001: 現行 REQ frontmatter id ↔ ファイル名](rules/IR-001-req-frontmatter-id-filename.md)
      - [IR-002: 現行 REQ 必須 frontmatter fields](rules/IR-002-req-required-frontmatter.md)
      - [IR-007: Skill frontmatter name ↔ dir](rules/IR-007-skill-name-dir-match.md)
      - [IR-008: Skill references/ 存在](rules/IR-008-skill-references-existence.md)
      - [IR-013: 完了報告種別実在](rules/IR-013-variant-path-existence.md)
      - [IR-016: Source/projection 整合性](rules/IR-016-source-projection-integrity.md)
      - [IR-024: Command README ↔ 実体](rules/IR-024-command-readme-actual.md)
      - [IR-044: REQ/Design 境界違反検出](rules/IR-044-req-spec-boundary-violation-detection.md)
      - [IR-053: gh 直接記述検出](rules/IR-053-gh-direct-invocation-detection.md)
      - [IR-055: runtime-unresolved-reference（配布物内の導入先未解決参照検査）](rules/IR-055-runtime-unresolved-reference.md)
      - [IR-056: project-extensions-integrity](rules/IR-056-project-extensions-integrity.md)
      - [IR-058: distribution-untracked-skill-reference](rules/IR-058-distribution-untracked-skill-reference.md)
      - [IR-059: distribution-reference-boundary](rules/IR-059-distribution-reference-boundary.md)
      - [IR-062: skill/command パス参照実在](rules/IR-062-reference-path-existence.md)
      - [IR-063: common-policy-identifier-invariant](rules/IR-063-common-policy-identifier-invariant.md)
      - [IR-064: unresolved-placeholder](rules/IR-064-unresolved-placeholder.md)
      - [IR-067: referenced-req-row-existence](rules/IR-067-referenced-req-row-existence.md)
      - [IR-068: skill-projection-manifest](rules/IR-068-skill-projection-manifest.md)
      - [IR-070: design-frontmatter-required-keys](rules/IR-070-design-frontmatter-required-keys.md)
      - [IR-071: integrity-rule-related-req-existence](rules/IR-071-integrity-rule-related-req-existence.md)
      - [IR-076: markdown-bracket-quote-pairing](rules/IR-076-markdown-bracket-quote-pairing.md)
      - [IR-077: distributed-markdown-path-reference](rules/IR-077-distributed-markdown-path-reference.md)（投影対応写像に self-host copy 投影 `.opencode/skills/repo-*` → `src/common/skills/repo-*` を含む。旧配置 `.opencode/skills/agentdev-*`・`.senpi/skills/agentdev-*` は写像対象外）
      - [IR-078: named-reference-resolution](rules/IR-078-named-reference-resolution.md)
      - [IR-079: docs-designs-markdown-link-resolution](rules/IR-079-docs-designs-markdown-link-resolution.md)
      - [IR-080: design-frontmatter-id-path-match](rules/IR-080-design-frontmatter-id-path-match.md)
      他の節（スキーマ、regression_test フィールド運用方針、メタ整合性）は変更しない。
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/integrity/rule-ownership.md
    target_design:
      operation: update
      domain: integrity
      slug: rule-ownership
    target_area: IR 別関連マッピング
    source_items: ["AG-002", "AG-006"]
    content: |-
      「IR 別関連マッピング」表を IR-080 追加と IR-007 の対応宣言に合わせて更新する。2 つの置換からなる（いずれも対象セクション内で一意）。
      - IR-007 行（CR-002 で確定）:
        old: `| IR-007 | Skill frontmatter name ↔ dir | REQ-010 | integrity-contracts.md |`
        new: `| IR-007 | Skill frontmatter name ↔ dir | REQ-010, REQ-010-063 | integrity-contracts.md |`
      - IR-080 行の追加（IR-079 行とその後ろの空行を、IR-079 行 + IR-080 行 + 空行へ置換。表の連続性を保つため空行を挟まない。Related Design は IR-080 文書の related_design と同一の 4 件）:
        old: `| IR-079 | docs-designs-markdown-link-resolution | REQ-010-073 | ../integrity-rule-catalog.md, ../references/docs-check-scope.md |` + 改行 + 空行
        new: `| IR-079 | docs-designs-markdown-link-resolution | REQ-010-073 | ../integrity-rule-catalog.md, ../references/docs-check-scope.md |` + 改行 + `| IR-080 | design-frontmatter-id-path-match | REQ-010-063 | ../integrity-rule-catalog.md, IR-007-skill-name-dir-match.md, IR-070-design-frontmatter-required-keys.md, ../targeted-docs-guard-implementation.md |` + 改行 + 空行
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/responsibilities/req-impact-map.md
    target_design:
      operation: update
      domain: responsibilities
      slug: req-impact-map
    target_area: 影響マトリックス（Impact Matrix）
    source_items: ["AG-006"]
    content: |-
      REQ-010 行の Rule IDs 列を、IR 別関連マッピング（rule-ownership.md）と整合する実態へ更新する。RU-0366 で IR-079 の反映漏れがあったため併せて解消する。置換対象は REQ-010 行全体（対象セクション内で一意）。
      - old: `| [REQ-010](../../requirements/REQ-010.md) | 自己監査コマンド（docs-check） | IR-001, IR-002, IR-007, IR-024, IR-044, IR-058, IR-062, IR-063, IR-064, IR-067, IR-068, IR-070, IR-071, IR-076, IR-077, IR-078 |`
      - new: `| [REQ-010](../../requirements/REQ-010.md) | 自己監査コマンド（docs-check） | IR-001, IR-002, IR-007, IR-024, IR-044, IR-058, IR-062, IR-063, IR-064, IR-067, IR-068, IR-070, IR-071, IR-076, IR-077, IR-078, IR-079, IR-080 |`
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-engine-plugin-architecture
    target_area: 保持する検査能力
    source_items: ["AG-006"]
    content: |-
      登録ルール数の記述を IR-080 追加後の実態へ更新する。置換対象は 74 行目の行全体（対象セクション内で一意）。
      - old: `検出（REQ-010-083）、残存23ルールの全検出内容。`
      - new: `検出（REQ-010-083）、残存25ルールの全検出内容。`
  - id: ACT-DESIGN-008
    artifact: design
    operation: update
    target: docs/designs/workflows/collaboration-loop.md
    target_design:
      operation: update
      domain: workflows
      slug: collaboration-loop
    source_items: ["AG-003"]
    content: |-
      frontmatter（2 行目）から `id: collaboration-loop` の行を削除する。frontmatter は title / created / status / updated の 4 フィールドとなる。
      本編集は frontmatter 内であり、見出し節の外側のため target_area を持たない（組立検査スクリプトの対象外。手動の構造確認: 当該行はファイル内に 1 回のみ出現し、frontmatter は 1〜7 行目）。
      ADF-COVERS 宣言と本文は変更しない。
      本 action は CR-003 で確定（id 行を削除する）。
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-design-file-manager.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-design-file-manager
    target_area: 提供する判断、操作
    source_items: ["AG-004"]
    content: |-
      48 行目の参照を REQ-001-027 の廃止に合わせて更新する。セクション置換ロジックの追跡系参照は REQ-001-028（追跡情報源と実ファイルの状態整合）のみを指す。置換対象は 48 行目の行全体（対象セクション内で一意）。
      - old: `- target_area が指定された `update` 操作におけるセクション置換ロジック（REQ-001-027/028）`
      - new: `- target_area が指定された `update` 操作におけるセクション置換ロジック（REQ-001-028）`
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/foundations/numbering-policy.md
    target_design:
      operation: update
      domain: foundations
      slug: numbering-policy
    target_area: 要件行の欠番の記録
    source_items: ["AG-004"]
    content: |-
      「要件行の欠番の記録」節の表へ欠番 027 の行を追加する。置換対象は表の最終行とその後ろの空行（対象セクション内で一意）。表の連続性を保つため空行を挟まない。新規セクションは追加しない。
      - old: `| 111 | 028 | なし |` + 改行 + 空行
      - new: `| 111 | 028 | なし |` + 改行 + `| 001 | 027 | REQ-036 の行 025 |` + 改行 + 空行
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/integrity/targeted-docs-guard-implementation.md
    target_design:
      operation: update
      domain: integrity
      slug: targeted-docs-guard-implementation
    target_area: skill rename 対称性検査観点
    source_items: ["AG-001", "AG-002"]
    content: |-
      「skill rename 対称性検査観点」節（H2）の本文を、REQ-010-063 の検査契約の現行実態へ書き換える。置換対象は見出し行を除く節本文全体（187〜201 行の 15 行。old_text sha256 c8712ea3bb1109e052a2fcf4f608e738b5de3fe230eff536e02daf12bed43081）で、次の 9 行（new_text sha256 84e0c9c51ce90a89f108a4937e9a75b70650b7173636b249ac503eee76d75950）とする。IR-007 句は CR-002 で確定（Skill 側は IR-007 が実施する記述とする）。ADF-COVERS 宣言は追加しない（design.optional は変更しない）。
      REQ-010-063 が要求する検査契約のうち、恒常検査として実現する範囲と対象外を定める。

      - 恒常検査は frontmatter 識別子と物理 path の整合（SKILL.md frontmatter name ↔ Skill ディレクトリ名、Design frontmatter 識別子 ↔ Design ファイルの物理 path）に限定する。不一致は error として報告する
      - 配布 skill ごとに同名の Skill Design（docs/designs/skills/{skill-name}.md）の存在を恒常的な不変条件として要求しない。Workflow Skill が専用の同名 Skill Design を持たないことは違反としない
      - skill rename に固有の旧名・新名間の対称性検査（Skill の物理 path と同名 Skill Design の物理 path の一致など）は恒常検査の対象外とし、skill rename を伴う変更に対してのみ実施する

      ### 実装

      恒常検査は検証エンジンの rules レジストリで実現する。Design 側は IR-080（docs/designs 配下の Design 文書〔IR-070 の除外規定適用後〕の frontmatter id ↔ 配置パス、rules/ir-080.ts）、Skill 側は IR-007（src/common/skills/{name}/SKILL.md の frontmatter name ↔ ディレクトリ名、rules/ir-007.ts）が所有する。

operation_units:
  - ou_id: OU-001
    source_ru: [RU-0372, RU-0375]
    target_req: REQ-001
    target_design:
      operation: create
      domain: integrity
      slug: rules/IR-080-design-frontmatter-id-path-match
    operation: update
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-004
    verification: |-
      1. `git grep -n -F "REQ-001-027" -- docs traceability src scripts .opencode .agents AGENTS.md .agentdev/extensions` を実行する（網羅範囲は修正対象列挙と一致: docs/requirements/REQ-001.md、traceability/policy.yaml、docs/designs/skills/agentdev-design-file-manager.md、docs/designs/foundations/numbering-policy.md を含む。.agentdev/backlog/ 配下の RU・runs/ の過去証跡と .agentdev/tmp/・.agentdev/integrity/reports/ の gitignore 対象は検索対象外とする）。
      2. `bun test src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_policy_content.test.ts` を実行する。
    pass_criteria: |-
      1. 上記の網羅範囲で `REQ-001-027` のヒットが 0 件であること。反例: docs/designs/skills/agentdev-design-file-manager.md に参照が残る、traceability/policy.yaml に `- REQ-001-027` が残る、場合は不合格。
      2. テストが合格すること（optional 登録行はすべて現行要件行である）。反例: REQ-001-027 行削除後に policy.yaml の design.optional エントリが残ると不合格。
      3. docs/requirements/REQ-001.md の要件テーブルに REQ-001-026 の次が REQ-001-028 として並び、廃止宣言行・代替行が存在しないこと。docs/designs/foundations/numbering-policy.md の欠番表に `| 001 | 027 | REQ-036 の行 025 |` があり、その直前の行が `| 111 | 028 | なし |` であること（表が空行で分断されていないこと）。
  - id: TS-002
    target_item: AG-001
    verification: |-
      1. `bun src/common/skills/repo-agentdev-integrity/scripts/cli.ts --root <検査対象リポジトリルートの絶対パス>` を全量実行し、続けて `--rule IR-080` を付けて対象指定実行する（ルートは `C:/...` 形式の絶対パス。worktree を検査する場合は worktree のルート）。
      2. `git grep -n -E "^id: collaboration-loop$" -- docs/designs/workflows/collaboration-loop.md` を実行する。
      3. src/common/skills/repo-agentdev-integrity/rules/index.ts と .opencode/skills/repo-agentdev-integrity/rules/index.ts に ir080 の import と配列登録があることを確認し、.opencode/skills/repo-agentdev-integrity/rules/ir-080.ts が src 側と同一内容であることを IR-016（全量実行に含まれる）で確認する。
      4. `git grep -n -F "relatedReqs" -- src/common/skills/repo-agentdev-integrity/rules/ir-080.ts src/common/skills/repo-agentdev-integrity/rules/ir-007.ts` を実行する。
    pass_criteria: |-
      1. IR-080 が登録済み規則として実行され、`--rule IR-080` が未知 ID のエラーにならず、docs/designs 配下の Design 文書について IR-080 の違反が 0 件であること。反例: ir-080.ts が rules/index.ts に登録されず全量実行で IR-080 が選択されない、collaboration-loop.md の id 行が残存して違反 1 件となる、id を持たない Design（187 件中 186 件）が違反扱いされる、投影 copy 側に ir-080.ts がない、場合は不合格。
      2. 手順 2 のヒットが 0 件であること（frontmatter は title / created / status / updated の 4 フィールド）。
      3. 手順 4 の結果、rules/ir-080.ts の relatedReqs が [REQ-010-063] であること。rules/ir-080.ts の slug が design-frontmatter-id-path-match、違反 severity が error であること。rules/ir-007.ts の relatedReqs が [REQ-010, REQ-010-063] であること（CR-002）。
  - id: TS-003
    target_item: AG-001
    verification: |-
      `bun test src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts -t "IR-080"` を実行する。
    pass_criteria: |-
      describe `IR-080: design-frontmatter-id-path-match（REQ-010-063）` が正常系・違反系・境界系・許容系・再現系の 5 分類のケースを含み、全ケースが合格すること。反例: 違反系で `id: collaboration-loop`（docs/designs/workflows/collaboration-loop.md 相当）が検出されない、id を持たない Design が違反扱いされる、サブディレクトリ配下の Design の id にディレクトリ部が含まれない場合に検出されない、引用符付き id が不一致扱いされる、frontmatter 内に tab を含むファイルが対象外扱いされる、本文コードブロック内の `id:` 行が検出される、references/ 配下の id を持つファイルが違反となる、id が空値の Design が検出されない、再現系ケースが存在しない、場合は不合格。
  - id: TS-004
    target_item: AG-005
    verification: |-
      1. cwd を src/common/skills/agentdev-traceability/scripts とし、`bun src/check.ts --root <検査対象リポジトリルートの絶対パス> --req REQ-010-063,REQ-010-073` を実行する（`--req` は行 ID の個別カンマ指定。ルートは `C:/...` 形式の絶対パス）。
      2. 同じ cwd で `bun src/derivations.ts --root <検査対象リポジトリルートの絶対パス>` を実行する。
      3. `bun test src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_policy_content.test.ts` を実行する。
      4. traceability/repo-agentdev-integrity.yaml の implementation に ir-080.ts・ir-007.ts・ir-079.ts のエントリ、verification の scripts/cli.ts 行に REQ-010-063 と REQ-010-073 があることを確認する（scripts/rules/rules.test.ts の行にはないこと）。
    pass_criteria: |-
      1. check の missing-implementation と missing-verification のいずれにも REQ-010-063 と REQ-010-073 が含まれないこと（coverage では REQ-010-063 が implementation〔rules/ir-080.ts、rules/ir-007.ts〕と verification〔scripts/cli.ts、scripts/rules/rules.test.ts（導出）〕、REQ-010-073 が implementation〔rules/ir-079.ts〕と verification〔scripts/cli.ts、scripts/rules/rules.test.ts（導出）〕の対応あり）。反例: sidecar に ir-079.ts エントリがない、場合は不合格。
      2. derivations の conflicts が 0 件で終了コード 0 であること。反例: rules.test.ts の導出済み verification と同一論理関係の手動宣言が共存し derived-declaration-conflicts が fail する、場合は不合格。
      3. テストが合格すること。反例: REQ-010-073 が verification.optional に残ったまま verification 宣言が実在する（対応宣言が実在する行は optional に登録しない）、場合は不合格。
      4. 手順 4 のエントリがすべて存在すること。
  - id: TS-005
    target_item: AG-006
    verification: |-
      1. `git grep -n -E "残存23|現行24件" -- src/common/skills/repo-agentdev-integrity docs/designs/integrity docs/designs/responsibilities/req-impact-map.md .opencode/skills/repo-agentdev-integrity` を実行する。
      2. `git grep -n -E "残存 ?2[34]" -- src/common/skills/repo-agentdev-integrity/rules/index.ts .opencode/skills/repo-agentdev-integrity/rules/index.ts` を実行する。
      3. `git grep -n -F "IR-080" -- docs/designs/integrity/integrity-rule-catalog.md docs/designs/integrity/rule-ownership.md docs/designs/responsibilities/req-impact-map.md` を実行する。
      4. `git grep -n -F "IR-079" -- docs/designs/responsibilities/req-impact-map.md` を実行する。
    pass_criteria: |-
      1. ヒットが 0 件であること（SKILL.md は「残存25」、integrity-engine-plugin-architecture.md は「残存25ルール」、integrity-rule-catalog.md は「現行25件」）。反例: いずれかの箇所に旧件数が残る、投影 copy 側の SKILL.md が旧件数のまま、場合は不合格。
      2. ヒットが 0 件であること（src と投影の rules/index.ts の件数コメントは「残存 25 コアルール」）。
      3. integrity-rule-catalog.md のインデックス（IR-079 行の次の行）、rule-ownership.md の IR 別関連マッピング（IR-079 行の次の行）、req-impact-map.md の REQ-010 行にそれぞれ IR-080 があること。
      4. req-impact-map.md の REQ-010 行に IR-079 があること。
  - id: TS-006
    target_item: AG-002
    verification: |-
      1. `git grep -n -F "src/common/skills/{dir}/SKILL.md" -- docs/designs/integrity/rules/IR-007-skill-name-dir-match.md` を実行する。
      2. `git grep -n -F "REQ-010, REQ-010-063" -- docs/designs/integrity/rules/IR-007-skill-name-dir-match.md docs/designs/integrity/rule-ownership.md` を実行する。
      3. `git grep -n -F "REQ-010-063" -- src/common/skills/repo-agentdev-integrity/rules/ir-007.ts .opencode/skills/repo-agentdev-integrity/rules/ir-007.ts` を実行する。
      4. `git grep -n -F "IR-007" -- docs/designs/integrity/targeted-docs-guard-implementation.md` を実行する。
    pass_criteria: |-
      1. ヒットが 1 件（description 行）であること。反例: `.opencode/skills/{dir}` の旧記述が残る、場合は不合格。
      2. ヒットが 2 件（IR-007 文書の related_req 行、rule-ownership.md の IR-007 行）であること（CR-002）。
      3. ヒットが 2 件（src 側と投影 copy の ir-007.ts の relatedReqs）であること（CR-002。投影 copy の同一性は IR-016 も検査する）。
      4. 「skill rename 対称性検査観点」節の実装段落に IR-007 が記載されていること（CR-002）。

realization_actions:
  - id: RA-001
    concern: IR-080 の checker 実装とレジストリ登録、投影 copy への反映
    responsibility: 検証エンジンの rules レジストリ（1 ルール 1 ファイル、I/O は IntegrityContext 経由）。契約所有は docs/designs/integrity/integrity-engine-plugin-architecture.md。ルールの検出仕様は ACT-DESIGN-001 のルール詳細文書が正とする。
    ownership_hints:
      - |-
        src/common/skills/repo-agentdev-integrity/rules/ir-080.ts（新規。export const ir080: IntegrityRule、id は Design 文書の rule_id〔IR-080〕に合わせる、slug design-frontmatter-id-path-match、relatedReqs [REQ-010-063]、targetGlobs [docs/designs/**/*.md]、severity strict、違反 severity error、冒頭にルール詳細文書への参照コメント。雛形は rules/ir-001.ts と rules/ir-007.ts。対象集合と frontmatter 抽出は rules/ir-070.ts の isExcludedDesignFile・hasDetectionSignalKey・extractFrontmatterLines・extractFrontmatterFields を import して共用し、id 値は stripYamlQuotes を適用後に比較する。file.frontmatter と rawContent の本文走査は使わない）
      - |-
        src/common/skills/repo-agentdev-integrity/rules/index.ts（import を ir-079 の後に追加、rules 配列へ ir-079 の次に追加。IR 番号順。2 行目と 30 行目の件数コメント「残存 24 コアルール」→「残存 25 コアルール」）
      - |-
        src/common/skills/repo-agentdev-integrity/rules/ir-007.ts（relatedReqs を ["REQ-010", "REQ-010-063"] へ更新。CR-002）
      - |-
        .opencode/skills/repo-agentdev-integrity/rules/ir-080.ts・ir-007.ts と同 rules/index.ts（src 側と同一内容の copy 投影。IR-016 が src と投影の一致を検査する）
    intent: REQ-010-063 の Design 側の検査を、既存 IR ルールと同じ様式で新設する。builtin-checks は拡張しない。IR 番号は Design 保存時（設計PR）に確定済みで、実装工程では再採番しない。
    verification_refs: ["TS-002", "TS-006"]
    source_items: ["AG-001", "AG-002"]
  - id: RA-002
    concern: IR-080 の回帰テスト
    responsibility: IR ルールの回帰テストは scripts/rules/rules.test.ts に describe 単位で配置する（契約所有は docs/designs/integrity/integrity-engine-plugin-architecture.md のテスト構成節）。新規検査クラスごとに正常例・違反例・境界例・許容例・過去に発生した再現例を含むこと（REQ-010-010、REQ-010-068）。
    ownership_hints:
      - |-
        src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts（import を追加し、`describe("IR-080: design-frontmatter-id-path-match（REQ-010-063）")` を MemoryContext のインメモリファイルで追加。既存の IR-079 describe が雛形。ケース分類は ACT-DESIGN-001 の regression_test 欄に従う）
    intent: 検出仕様の 5 分類を機械的に固定し、配布 checker と同種の規則をテスト側で再実装しない（REQ-010-062）。
    verification_refs: ["TS-003"]
    source_items: ["AG-001"]
  - id: RA-003
    concern: traceability sidecar への実装・検証の対応宣言の付与
    responsibility: component 単位 sidecar（traceability/repo-agentdev-integrity.yaml）は implementation と verification の 2 セクションを持ち、ファイルパス → REQ 行 ID のリスト形式で対応関係を保持する（配置規則の正は docs/designs/integrity/rule-ownership.md の配布物対応宣言の配置規則節）。verification の対応は、traceability/derivations.yaml の tests-dirs 配下のテストファイルについては import 実測からの導出に任せ、恒常 checker の起動点である scripts/cli.ts に手動宣言する（traceability-model Design「永続情報と導出可能情報の分離」、REQ-012-061）。
    ownership_hints:
      - |-
        traceability/repo-agentdev-integrity.yaml の implementation へ `src/common/skills/repo-agentdev-integrity/rules/ir-080.ts: - REQ-010-063`、`rules/ir-007.ts: - REQ-010-063`（CR-002）、`rules/ir-079.ts: - REQ-010-073`（RU-0366 での登録漏れの埋め戻し）を追加
      - |-
        同ファイルの verification について既存の `src/common/skills/repo-agentdev-integrity/scripts/cli.ts:` エントリへ `- REQ-010-063` と `- REQ-010-073` を追加（IR-076〜078 と同一の形。`scripts/rules/rules.test.ts:` の行には追加しない）
    intent: REQ-010-063 と REQ-010-073 を「実装の対応なし」「検証の対応なし」から解消する。
    verification_refs: ["TS-004"]
    source_items: ["AG-002", "AG-005", "AG-007"]
  - id: RA-004
    concern: traceability/policy.yaml の任意登録の削除と解除
    responsibility: policy.yaml は検証・設計・実装の各軸で対応を任意とする要件行を登録する。登録・解除は当該要件行の変更と同一の Definition 変更として扱う（ファイル先頭の記録規約、REQ-021-028 準拠）。適用は設計PR（Definition 変更）の経路で行う。
    ownership_hints:
      - |-
        traceability/policy.yaml の design.optional から REQ-001(027) のコメント行と `- REQ-001-027`（1560〜1561 行）を削除（REQ-001-027 行の削除と同一 Definition 変更。RA-003 より先行）
      - |-
        traceability/policy.yaml の verification.optional について REQ-010(064、065、069、073) ブロックのコメントを `REQ-010(064、065、069)` へ更新し `- REQ-010-073` を削除（RA-003 の verification 宣言より先行して適用する。宣言が実在する行は optional に登録できないため）
    intent: 廃止行の任意登録を解消し、検証宣言の付与に先回りして optional 登録との重複を防ぐ。
    verification_refs: ["TS-001", "TS-004"]
    source_items: ["AG-004", "AG-005"]
  - id: RA-005
    concern: repo-agentdev-integrity SKILL.md の登録ルール数の記述と投影 copy の同期
    responsibility: repo-agentdev-integrity の SKILL.md はルール ID を列挙せず件数のみを記述し、整合性ルールの登録数の記述が登録実態と一致することを REQ-129-003 が要件とする。投影 copy は IR-016 が src 側との一致を検査する。
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/SKILL.md の 12 行目と 36 行目「残存23」→「残存25」
      - .opencode/skills/repo-agentdev-integrity/SKILL.md の同箇所を同期
    intent: IR-080 追加後の登録数 25 を記述どおりに整合させる（現状の 23 は実態 24 に対する既存の乖離）。配布物に REQ-ID や docs/ 参照を混入させない。
    verification_refs: ["TS-005"]
    source_items: ["AG-006"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0372
    source_item: REQ-001-027 実欠落の解消（検出機能の実装と対応宣言の付与）
    disposition: superseded
    reason_code: superseded_by
    reason: |-
      監督の確定方針（2026-12-30 利用者合意）により、検出機能の実装ではなく廃止として処置する。DRIFT 診断は REQ-036-025 が引き継ぎ、経過時間根拠の放置検出は現行実装を持たないまま機械検出の要求対象外とする（確定方針）。対応宣言の付与は行わず、行と任意登録を解消する。
    evidence:
      path: docs/requirements/REQ-036.md
      section: 要件（REQ-036-025）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0372
    source_item: REQ-010-063 実欠落の解消（検出機能の実装と対応宣言の付与）
    disposition: covered
    reason_code: covered_by_draft
    reason: |-
      Design 側は IR-080 として新設し、Skill 側は既存 IR-007 の対応宣言で賄う。sidecar への実装の対応宣言と scripts/cli.ts への検証の対応宣言を RA-003 で付与する。
    evidence:
      path: docs/requirements/REQ-010.md
      section: 要件（REQ-010-063）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0372
    source_item: REQ-010-073 実欠落の解消（検査実装と対応宣言の付与）
    disposition: covered
    reason_code: already_satisfied
    reason: |-
      検査実装は RU-0366 が IR-079 として成立済み（コミット 1180602b7）。同じ実装を繰り返さず、sidecar 登録と検証の対応宣言の付与のみ本 draft で扱う。
    evidence:
      path: docs/designs/integrity/rules/IR-079-docs-designs-markdown-link-resolution.md
      section: Field-Value 表（related_req）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0375
    source_item: REQ-001-027 検証手段の確立（草案放置検出の実装と検証対応宣言の付与）
    disposition: superseded
    reason_code: superseded_by
    reason: |-
      RD-001 と同一の確定方針により、草案放置検出の実装と検証対応宣言の付与は行わず、廃止として処置する（DRIFT 診断は REQ-036-025 が引き継ぐ）。
    evidence:
      path: docs/requirements/REQ-036.md
      section: 要件（REQ-036-025）
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0375
    source_item: REQ-010-063 検証手段の確立（frontmatter id/path 不一致恒常検査の実装と検証対応宣言の付与）
    disposition: covered
    reason_code: covered_by_draft
    reason: |-
      恒常検査（IR-080 と IR-007 の対応宣言）と回帰テスト、sidecar の implementation 宣言と scripts/cli.ts の verification 宣言を RA-001〜RA-003 で付与する。
    evidence:
      path: docs/requirements/REQ-010.md
      section: 要件（REQ-010-063）
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - action_id: ACT-REQ-001
    target_file: docs/requirements/REQ-001.md
    target_content_sha256: d480bf2dd713620851603f0d2ff06c35abb6029f7c37222f772926c544bf0fcf
    check_scope: { heading: "## 要件", start_line: 13, end_line: 83 }
    execution_conditions: { operation: replace, old_text_sha256: b5bdcc6e2eb93b492b4627226490b471a5dd9b4159683dc1c92405287a88b61b, new_text_sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 0, removed: 1 }
    executed_at: 2026-12-30T23:48:30.377Z
  - action_id: ACT-DESIGN-002
    target_file: docs/designs/integrity/rules/IR-007-skill-name-dir-match.md
    target_content_sha256: c6b5aff5bcc90dd73ed4e29d5f46e0d8c361e06be8bca80b262bbc5b364e2fcb
    check_scope: { heading: "# IR-007: Skill frontmatter name ↔ dir", start_line: 11, end_line: 29 }
    execution_conditions: { operation: replace, old_text_sha256: a6b24b5283688deec596c7643019d75c937626fa745f68335b03f6abcc975b81, new_text_sha256: cd51595a6a30f672325a2396e9238f387528997566d556562aa2cffb6d7409a1, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T23:48:30.377Z
  - action_id: ACT-DESIGN-002
    target_file: docs/designs/integrity/rules/IR-007-skill-name-dir-match.md
    target_content_sha256: c6b5aff5bcc90dd73ed4e29d5f46e0d8c361e06be8bca80b262bbc5b364e2fcb
    check_scope: { heading: "# IR-007: Skill frontmatter name ↔ dir", start_line: 11, end_line: 29 }
    execution_conditions: { operation: replace, old_text_sha256: fd68d762d85691dcaf08370f22f2b3b03317ffe01d408b1aba74cd343fe26628, new_text_sha256: 86a1337e3cd2088e24a5db4626075da24b6dff00d88076bf297855005846c3b4, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T23:48:30.378Z
  - action_id: ACT-DESIGN-003
    target_file: docs/designs/integrity/integrity-rule-catalog.md
    target_content_sha256: e15885d6c433a43c2183f2db06382e82e22c1dad319c4a4636d7e0199b10fb7a
    check_scope: { heading: "## ルールインデックス", start_line: 78, end_line: 110 }
    execution_conditions: { operation: replace, old_text_sha256: 2092efd879c78b5db70b9e2e179aa288a434311bd04222f245bc50315fb016fe, new_text_sha256: 899abf66ef2b91717eb26420c2d146a8d27534e303d5921303437c860b82ef65, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 27, added: 27, removed: 26 }
    executed_at: 2026-12-30T23:48:30.378Z
  - action_id: ACT-DESIGN-004
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: 64207abf4a3e1a5750851e739030724e69689d578f612f37f2508a83634aba99
    check_scope: { heading: "## IR 別関連マッピング", start_line: 107, end_line: 141 }
    execution_conditions: { operation: replace, old_text_sha256: e697436e58f08bce3cc79b216abd0da19dbe3ace389a685a861300d800699aeb, new_text_sha256: a007d7730cb473fce7e7472f0738806395ce5ca93ae94b0a1af7306040ccbdcd, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T23:48:30.378Z
  - action_id: ACT-DESIGN-004
    target_file: docs/designs/integrity/rule-ownership.md
    target_content_sha256: 64207abf4a3e1a5750851e739030724e69689d578f612f37f2508a83634aba99
    check_scope: { heading: "## IR 別関連マッピング", start_line: 107, end_line: 141 }
    execution_conditions: { operation: replace, old_text_sha256: 3f6f4518173bb37828e04431f5c15dafc40a99061c7ea1949df17b6f3c5f1dbf, new_text_sha256: 2c64f89d2bcc4159809617649bb303a3e65db17986a07347c3bda52fa2659a63, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 0 }
    executed_at: 2026-12-30T23:48:30.379Z
  - action_id: ACT-DESIGN-006
    target_file: docs/designs/responsibilities/req-impact-map.md
    target_content_sha256: e6122f18d43a9cf09c79d692f5f6fc742e959bfafc77f62af281a30670a963b3
    check_scope: { heading: "## 影響マトリックス（Impact Matrix）", start_line: 23, end_line: 36 }
    execution_conditions: { operation: replace, old_text_sha256: 3d4943c76071fb0e2c1234ea342981e9e41f46a3b500f055968f9851a4c4e174, new_text_sha256: 97edaddd81c775bd13c6bee6c0b301e983201c8f043e26ba9d5aec49ddfe49d3, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T23:48:30.380Z
  - action_id: ACT-DESIGN-007
    target_file: docs/designs/integrity/integrity-engine-plugin-architecture.md
    target_content_sha256: 9ead125c4337faf3690b302adf0c4d4478f28e12844df61aa715853bafe71bd4
    check_scope: { heading: "## 保持する検査能力", start_line: 70, end_line: 75 }
    execution_conditions: { operation: replace, old_text_sha256: f0c7e9eec2baa01a1cbac70b1358c9e19c22c72c23a80eb579f71ae1130fdbf4, new_text_sha256: 069cd2fa195905683d6d62e7175d14db99737c11b5aede6b2c6d866955ce8540, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T23:48:30.381Z
  - action_id: ACT-DESIGN-009
    target_file: docs/designs/skills/agentdev-design-file-manager.md
    target_content_sha256: c823065f81d22aceadfd41a36c95073985b5f212471378062db6a8169dd705a4
    check_scope: { heading: "## 提供する判断、操作", start_line: 41, end_line: 78 }
    execution_conditions: { operation: replace, old_text_sha256: 7330c1934f367e859e14ba8d14d0a0319330fbe62cded0771c194726bc50fe26, new_text_sha256: c4b5ceac96d83ba69b30702b4f9170e47d14f7a40ce79179fa89b4bd69518621, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 1 }
    executed_at: 2026-12-30T23:48:30.381Z
  - action_id: ACT-DESIGN-010
    target_file: docs/designs/foundations/numbering-policy.md
    target_content_sha256: 6a429bb7acdb8fe2f60166f42383e120355f9062c6d3aef0dd12312832e3ff46
    check_scope: { heading: "### 要件行の欠番の記録", start_line: 61, end_line: 97 }
    execution_conditions: { operation: replace, old_text_sha256: a5d54510b4b587f40e5a5a01d4712a4328a35cc80001f75f3b1e932984309022, new_text_sha256: 121403595ea2789f83e3c0eaceefbe080f44e2c39d58cb98742f0d30d98880d4, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 1, added: 1, removed: 0 }
    executed_at: 2026-12-30T23:48:30.382Z
  - action_id: ACT-DESIGN-011
    target_file: docs/designs/integrity/targeted-docs-guard-implementation.md
    target_content_sha256: 16dc1c90dbb620fffc152c4eb35a04dc33f447372810e6e8e8228a44ae1e5cd7
    check_scope: { heading: "## skill rename 対称性検査観点", start_line: 185, end_line: 202 }
    execution_conditions: { operation: replace, old_text_sha256: c8712ea3bb1109e052a2fcf4f608e738b5de3fe230eff536e02daf12bed43081, new_text_sha256: 84e0c9c51ce90a89f108a4937e9a75b70650b7173636b249ac503eee76d75950, expected_old_count: 1 }
    checker: { name: assemble-draft-section, version: 0.3.0, settings: { heading_match: exact-after-normalization, old_text_count_check: true } }
    result_affecting_references: { heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan", scan_scope: "target section only" }
    checks_summary: { pre: { count: 3, all_ok: true }, post: { count: 3, all_ok: true } }
    diff_compact: { changed_lines_count: 15, added: 9, removed: 15 }
    executed_at: 2026-12-30T23:48:30.382Z
  - action_id: ACT-DESIGN-008
    target_file: docs/designs/workflows/collaboration-loop.md
    note: |-
      frontmatter 内の編集のため assemble-draft-section.ts の対象外。手動の構造確認のみ（`id: collaboration-loop` はファイル内に 1 回のみ出現、frontmatter は 1〜7 行目、frontmatter の残り 4 フィールドと ADF-COVERS 宣言は変更しない）。
    check_scope: { heading: null, start_line: 1, end_line: 7 }
    executed_at: 2026-12-30T23:11:32.120Z

case_open_hints:
  epic_needed: false
  decomposition:
    scale_reason: "実装スコープシグナル（agentdev-workflow-lifecycle SKILL.md: 影響ファイル数 10 超）に該当するため large。影響ファイル 22 件 = 設計PR 側 12 件（docs/requirements/REQ-001.md、traceability/policy.yaml、Design 10 件〔IR-080 文書の新規を含む〕）+ 実装側 6 件（rules/ir-080.ts、rules/ir-007.ts、rules/index.ts、scripts/rules/rules.test.ts、SKILL.md、traceability/repo-agentdev-integrity.yaml）+ 投影 copy 4 件（ir-080.ts、ir-007.ts、index.ts、SKILL.md）。個別変更件数は 30 未満。"
    plan: "Epic 構成なし・単一 Issue（operation_units は OU-001 の 1 件、issue_policy: single）。適用順序は case-open → case-ready（設計PR: ACT-REQ-001、ACT-DESIGN-001〜004、006、007、009〜011、RA-004）→ case-run（実装PR: RA-001、RA-002、RA-003、RA-005）の 2 段。実装PR 内では RA-001（実装・登録・投影）→ RA-002（回帰テスト）→ RA-003（sidecar）→ RA-005（SKILL.md 件数）の順に適用する。分解計画は CR-004 で確定。"
    waves: []
  wave_hints:
    - "RA-004（policy.yaml の REQ-010-073 verification.optional 解除）は RA-003（sidecar の verification 宣言）より先行して適用する。逆転すると対応宣言が実在する行が optional に残り traceability_policy_content.test.ts が不合格となる。policy.yaml は設計PR 経由、sidecar は実装PR 経由のため、case-auto の設計PR → 実装PR の順序で自然に成立する。"
    - "IR 番号は ACT-DESIGN-001 の Design 保存時（設計PR）に src/common/skills/repo-agentdev-integrity/scripts/alloc-ir-number.ts docs/designs/integrity/rules で確定済み（IR-080）。実装PR の RA-001 は Design の rule_id に合わせ、再採番しない（実装PR 時点で同スクリプトを実行すると IR-081 を返す）。"
  risk_analysis:
    five_boundary_check:
      dependency_boundary: "新規 ir-080.ts を rules/index.ts が import する。投影 copy（.opencode/skills/repo-agentdev-integrity/rules/）の index.ts と ir-080.ts の同期が依存境界を跨ぐ（IR-016 が検査）。REQ-001-027 の参照は docs 文書ルート配下・traceability/ を跨ぐ（3 件を同一変更で解消）。"
      client_server_boundary: "該当なし（API や I/O 契約の変更がない）。"
      execution_boundary: "docs-check の全量実行と --rule 対象指定実行で IR-080 が選択されるかに依存する。未登録の場合は検査されないまま成功扱いとなる。"
      build_runtime_boundary: "bun test の実行構成に変更なし。IntegrityRule 型に準拠する範囲の追加。"
      environment_propagation_boundary: "src 側と .opencode 側投影 copy の環境差分。pre-push ゲートが投影経由で全量整合性チェックを実行するため、投影への反映漏れはゲートでの検査漏れに至る。"
    case_specific_risks:
      - id: R-1
        boundary: environment propagation boundary, dependency boundary
        risk: 投影 copy への ir-080.ts・index.ts・SKILL.md の反映漏れにより、pre-push ゲートで IR-080 が実行されず、SKILL.md の件数も src 側と乖離する（IR-016 違反）。
        projected_to: ["TS-002", "TS-005"]
      - id: R-2
        boundary: execution boundary
        risk: policy.yaml の REQ-010-073 verification.optional 解除と sidecar の verification 宣言の適用順序の逆転により、対応宣言が実在する行が optional に残り traceability_policy_content.test.ts が不合格となる。
        projected_to: ["TS-004"]
      - id: R-3
        boundary: dependency boundary
        risk: REQ-001-027 行削除後に policy.yaml の design.optional エントリや Design 本文の参照が残存し、optional 登録行の現行要件行条件に違反する。
        projected_to: ["TS-001"]
  significant_change_notice:
    notified_before_save: true
    items:
      - "REQ-001-027 行の削除（要件行の廃止。DRIFT 診断は REQ-036-025 が引き継ぎ、経過時間根拠の放置検出は機械検出の要求対象外とする）と同一 Definition 変更による参照 3 件の解消、欠番表への記録"
      - "新規 IR ルール IR-080 の新設とルール詳細文書の新規作成、カタログ索引・所有権表・影響マップ・SKILL.md 件数の整合、targeted-docs-guard-implementation.md の検査契約節の現行化"
      - "Skill 側を既存 IR-007 の対応宣言で賄う構成（CR-002）と collaboration-loop.md の frontmatter id 行削除（CR-003）"
      - "sidecar への IR-080・IR-007・IR-079 の implementation 登録と scripts/cli.ts への verification 宣言、policy.yaml の REQ-010-073 verification.optional 解除"
      - "scale を large に昇格（影響ファイル 22 件が実装スコープシグナルの閾値超）。分解計画（Epic なし、設計PR → 実装PR の 2 段）は CR-004 で確定"
  design_coverage_precheck:
    "REQ-010-063 は REQ 行テキストを変更しない（既存行の意味変更なし）。design 対応事前確認は不要。design 軸の任意登録（design.optional）は監督指示の範囲（実装・検証の対応宣言）外のため維持する。ACT-DESIGN-011 は ADF-COVERS(design) 宣言を追加しないため design.optional との重複は生じない。"
  decision_judgment:
    "Decision は不要。新規ルールは既存の IR 登録モデル（DEC-013）と既存ルールの様式（IR-001・IR-007）に従う仕様変更で、技術判断の新規性がない。REQ-001-027 の廃止は Decision ではなく REQ 操作（REQ-001-052 の他要件への吸収済み）。Decision 禁止ゲートの 1（仕様変更のみ）に該当し、Decision 候補なし。アーキテクチャ助言サブエージェントの実行条件（Decision 候補、責務境界変更、既存 REQ・Decision・Design との衝突）はいずれも該当しないため未起動。"
```

# summary

RU-0372・RU-0375 を「検査の新設」のまとまりとして 1 つの Case にまとめた（work_type: feature、scale: large）。監督の確定方針（2026-12-30 利用者合意）を採用根拠とし、確定方針が前提としていた実態のうち 2 点（Skill 側は IR-007 が実装済み、Design frontmatter の id は 187 件中 1 件のみ）が確定方針の文言と揃わなかったため、監督の回答により CR-002（IR-080 は Design 専用、Skill 側は IR-007 の対応宣言）・CR-003（collaboration-loop.md の frontmatter id 行を削除）として確定した。large 昇格に伴う分解計画は CR-004 で確定（Epic なし、設計PR → 実装PR の 2 段）。`auto_ready` は true。

- 実装の対応なし・検証の対応なしの解消: REQ-010-063 は IR-080（Design 側、新設）と IR-007（Skill 側、既存）の対応宣言で、REQ-010-073 は IR-079 の sidecar 登録で解消する。検証の対応宣言は scripts/cli.ts の既存エントリへ付与する（rules.test.ts は導出）。
- REQ-001-027 は行削除により廃止し、現行参照 3 件（REQ-001.md 行本体、policy.yaml design.optional、agentdev-design-file-manager Design 48 行）を同一変更で解消し、欠番表へ記録する。DRIFT 診断は REQ-036-025 が引き継ぎ、経過時間根拠の放置検出は要求対象外とする。
- 組立検査: 固定スクリプト assemble-draft-section.ts により 11 操作（ACT-REQ-001、ACT-DESIGN-002〜004、006、007、009〜011）すべて ok（assembly_evidence 参照。表・リストへの行追加は空行を挟まない replace として検証）。collaboration-loop.md の frontmatter 編集はスクリプト対象外のため手動構造確認のみ。
- 対論型レビュー（STEP-8）: 独立 2 stream の finding 24 件（重複 4 件を統合）と再検証で提起された項目を反映済み。主な採用: 検証宣言の配置を cli.ts へ（導出機構との重複回避）、行追加の append を update に修正、IR 番号の確定時点を Design 保存時へ修正、REQ-001-027 廃止根拠の修正、IR-070 の対象集合・抽出関数の共用、targeted-docs-guard-implementation.md の現行化、scale の large 昇格と decomposition の記録。
