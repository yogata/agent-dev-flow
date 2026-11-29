---
draft_type: req_draft
topic_slug: epic-4244-definition-revision
status: draft
created_at: 2026-11-29T20:30:00+09:00
---

# draft-data

```yaml
work_type: feature
scale: large

summary: |
  Root Case Epic #4244 の Definition 再合意。Wave-2 の 3 Issue (#4251・#4252・#4257) の blocked の原因となった受理済み Design 契約との矛盾と、残り 12 Issue の実現が要する受理済み Design・Decision・REQ の変更を、利用者の Q0〜Q17 への回答 (2026-11-29 17:35) に基づいて 1 つの draft に束ねる。
  変更の内容は、共通スキル配置の保持・除去単位と選択推定材料 (Q1/Q2)、専用 ZIP 廃止と release projection による公開前検査 (Q4)、採番対象集合の履歴範囲 (Q5/Q6)、Command 責務の縮小と業務契約の Workflow Skill 集約 (Q7/Q8)、判定器出力の構造事実への再スコープ (Q10)、SPLIT 予兆定量化の廃止 (Q11)、Decision 直接改訂範囲の拡張と DEC-066 の無効条項整理 (Q12)、import 導出の検証対応の狭義化と免除の行ごと再評価 (Q13)、学び評価の意味評価への統一 (Q14)、対論型レビュー契約の共通 Skill 集約 (Q15)、禁止語「正本」の文脈別置換 (Q16)、部分置換済み Decision の統合整理と旧 Decision の廃止 (Q17) である。
  Issue 階層と実行構成は現状の Epic #4244 を維持し、新しい Issue は起こさない。反映は case-revise → case-ready → case-run の正規経路で行う。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      本 draft は Root Case Epic #4244 の Definition 再合意である。再合意の根拠は、2026-11-29 17:35 に利用者が回答した Q0〜Q17 (監督が伝達) である。
      Wave-2 の 3 Issue (#4251・#4252・#4257) が受理済み Design 契約との矛盾で blocked したこと、および残り 12 Issue の読取専用分析 (Look-ahead A〜E) が検出した受理済み Design・Decision・REQ との矛盾を解消するため、15 Issue 分の Design・Decision・REQ 変更を 1 つの draft に束ねる (Q0(a))。
      反映は case-revise → case-ready → case-run の正規経路で行い、実装の PR の中で Design を更新しない (利用者の明示判断)。
      採用根拠の種別: 利用者の明示判断 (Q0〜Q17 の回答)。
  - id: AG-002
    content: |
      Q1(a) エージェント選択の推定材料。スキルの入口投影を .agents/skills/ へ統一すると .opencode/ や .senpi/ が消える場合があり、現行の推定材料が失われるため、接続投影 (.opencode/、.agents/agentdev/senpi・codex・antigravity) を推定材料とし、.agents/skills は材料外とする。
      記録の基準 (install-state.json の selectedAgents) と fail-closed (記録がなく推定もできない場合は推測せず停止) は最小構造で維持する。
      対象: docs/designs/foundations/multi-host-canonical-model.md「投影モデルと installer 対象選択」節。
      採用根拠の種別: 利用者の明示判断 (Q1(a))。
  - id: AG-003
    content: |
      Q2(a) 共有配置の保持・除去単位。.agents/skills は選択が空でない限り常時配置する (未選択ホストからも見える)。
      接続投影 (.opencode/、.agents/agentdev/senpi・codex・antigravity) は選択したホスト単位で除去する。
      .agents/agentdev/common は Codex か Antigravity が選択に残る限り保持する。
      確定した解釈: Senpi を選択している場合も .agents/agentdev/common は Senpi 接続モジュールの依存先として配置する (受理済みの Senpi 接続契約と install.ps1 の依存関係からの導出。新しい判断ではない)。
      4 エージェントとも .agents/skills/ を読む前提は利用者が確認済み (Q3)。実機確認の範囲は Epic 本文のとおり (Senpi は対象外、Codex は Issue #4245、Antigravity は Issue #4236)。
      対象: multi-host-canonical-model.md、REQ-099-039、REQ-009-021、後継 Decision (DEC-070 の包括後継)。
      採用根拠の種別: 利用者の明示判断 (Q2(a)) と導出済みの解釈。
  - id: AG-004
    content: |
      Q4(b) 専用 ZIP 廃止後の公開前検査。専用リリース ZIP (package-release-archive.ps1 による生成・公開・導入依存) を廃止する (RU-0310)。
      公開前検査の対象を新しい release projection (公開する tag/commit の Git tree を一時領域へ具体化した投影。内容は git archive と等価) とし、Release 草稿 (release_create) の作成後、公開 (release_publish) の前に実行する。不合格と検査エラーのいずれも公開を妨げる (fail-closed)。
      判定条件は信頼済み候補側 (trusted-distribution-gate) と統一する。DEC-014 の決定 4 と 7 は撤回せず、release projection で充足する。RU-0310 の「検証能力を失わずに簡素化する」を満たす。
      GitHub が自動生成する source archive は producer が生成・管理しない成果物であり検査対象外とする。
      確定した解釈: 公開側の検査は tree 検査であり選択軸を持たない。選択ごとの検証 (欠落・余分な配置・内容不一致の個別検出) は導入側 (installer の check / dry-run / apply) が維持する。
      対象: docs/designs/integrity/distribution-boundary.md、REQ-009-009、REQ-009-045、REQ-009-055、REQ-099-020、REQ-099-042、REQ-050-010、他 Design の追随。
      採用根拠の種別: 利用者の明示判断 (Q4(b)) と導出済みの解釈。
  - id: AG-005
    content: |
      Q5(a) 採番対象集合の履歴範囲。新規採番は、当該種別の現行の実定義と、到達可能な履歴 (git log --all 相当) 上の使用済み番号とを合わせた集合の最大番号に 1 を加えた値とする。reflog や tombstone ファイルは使わない。結果は決定的で再現可能であること。
      履歴が取得できない (shallow clone 等) 場合は推測した番号を発行せず停止する (RU-0315)。
      対象: docs/designs/foundations/numbering-policy.md「新規採番」節。
      採用根拠の種別: 利用者の明示判断 (Q5(a))。
  - id: AG-006
    content: |
      Q6(b) 採番規則の適用範囲。REQ-001-013 (廃止識別子の再利用禁止) から導ける同一の規則を REQ / DEC / IR の 3 種別に一律に適用する。Design は 3 種別を明記して改正し、REQ-001-013 の文言は変更しない。
      採用根拠の種別: 利用者の明示判断 (Q6(b))。
  - id: AG-007
    content: |
      Q7(a) Command に残す責務。OpenCode Command は入口・引数の受渡し・Workflow Skill への委譲宣言のみを正規所有し、入出力契約 (入力契約・最終出力) と利用者から見える重大な副作用・確認境界は対応する公開 Workflow Skill が正規所有する。
      Command 単体では契約の全文を確認できないことは、利用者が承知のトレードオフである。REQ-002-041 (契約重複の禁止) は現行のままとする。
      DEC-010 の Command 正規所有条項が変わるため、DEC-010 を包括置換する後継 Decision を発行する。
      移行期の扱い: 配布物側の 9 公開 command 定義と Workflow Skill の本文が新しい所有関係へ追随するまでの間 (Issue #4253 の実装)、配布物には旧の契約記述が残る。正規成果物 (REQ・Design・Decision) の側は本 Definition 変更で新状態へ移る。
      対象: docs/designs/workflows/workflow-skill-model.md、REQ-002-001、REQ-005-010、公開 command Design の「所有関係と委譲」、agentdev-skill-authoring Design、後継 Decision (DEC-010 の包括後継)。
      採用根拠の種別: 利用者の明示判断 (Q7(a))。
  - id: AG-008
    content: |
      Q8(a) 単独起動防止の soft guard。9 公開 Workflow Skill (req-define、case-auto、phase-tasks-create、phase-tasks-update、phase-artifacts-update、phase-review、phase-transition、backlog-auto、migrate) は soft guard を持たず直接起動できる。内部 lifecycle 5 (case-open、case-ready、case-revise、case-run、case-close) と backlog 駆動 5 (backlog-review、inspect-docs、inspect-promote、intake-promote、learning-promote) は guard を維持する。
      9 公開の集合の正は正規参照表 (src/common/commands/agentdev/README.md) と Design が所有し、REQ は集合条件のみを書く (数値を書かない)。
      対象: workflow-skill-model.md「soft guard の二層様式」節、REQ-002-001、REQ-027-002、agentdev-skill-authoring Design。
      採用根拠の種別: 利用者の明示判断 (Q8(a)) と導出済みの解釈。
  - id: AG-009
    content: |
      Q9(a) supervisor-bridge。scripts/self/supervisor-bridge/ を維持し、実 shim の経路で是正する (Issue #4268 の実装)。REQ-091 の文言は変更しない。現役で使っているため (本日の OpenCode のサーバーも ocenv 経由で起動)。Definition 変更は不要。
      採用根拠の種別: 利用者の明示判断 (Q9(a))。
  - id: AG-010
    content: |
      Q10(a) 判定器 (agentdev-artifact-semantics の finalize) の出力の再スコープ。判定器は構造的成立と証拠一覧の提供だけを行い、確定を表す判定値 (finalized、confirmed) を返さない。確定可否の意味判断は Workflow 側 (case-close の Design 確定フロー、工程駆動の確定権限) が所有する。
      あわせて、採用規約の解決を単一の有効規約解決へ統一し、循環・不正日付・パス脱出を解決を実行せず判断留保として拒否する契約を adopted-conventions Design に定める (RU-0316)。
      対象: operating-model.md、document-type-responsibilities.md、case-close の design-inventory-and-final-eval、adopted-conventions.md、REQ-105-011。
      採用根拠の種別: 利用者の明示判断 (Q10(a))。
  - id: AG-011
    content: |
      Q11(a) SPLIT 予兆の定量化の廃止。要件行数等の定量化は補助情報とし、SPLIT 要否の判断は自律的な意味評価で行う。REQ-001-044 と req-define Design の SPLIT 予兆計測の規定を更新する。Decision 側の「機械的閾値は補助情報」という規定と対称にする。
      採用根拠の種別: 利用者の明示判断 (Q11(a))。
  - id: AG-012
    content: |
      Q12(b) accepted Decision の直接改訂の範囲。意味を変えない 6 カテゴリに加え、「上位の契約と矛盾した無効条項の整理」を直接更新カテゴリに追加する。RU-0317 の「後継 Decision 作成を一律に強制しない」による。
      単一 Decision 内の無効条項の整理は直接改訂で行う。DEC-066 の決定 1 (pre-commit hook 規定) は AGENTS.md の「pre-commit は置かない」と矛盾する無効条項であるため、直接改訂で整理する (pre-push 規定は維持)。DEC-022 の決定 1 の Command 層の列挙も、後継 Decision (DEC-010 の包括後継) と矛盾するため直接改訂で整理する。
      対象: agentdev-decision-guidelines Design、agentdev-decision-file-manager Design、DEC-066、DEC-022。
      採用根拠の種別: 利用者の明示判断 (Q12(b)) と補足。
  - id: AG-013
    content: |
      Q13(a) import による検証対応の導出の狭義化。導出宣言 (traceability/derivations.yaml) は残すが、導出された verification 対応は検証対応必須行 (REQ-012-030) の検証対応の充足根拠にしない。検証対応必須行の検証対応は、宣言された検証手段の対応によって成立させる (REQ-012-061 を更新)。
      免除の扱い (Q13-免除 (a)): traceability/policy.yaml の区分 A (約 740 行) と区分 C (約 90 行) の免除は、行ごとに再評価し、処置と根拠を記録する (RU-0327 受け入れ条件 2)。一括で検証が必須の状態には戻さない。再評価の実施と policy.yaml の書き換えは Issue #4264 の実装であり、Definition は記録規則 (REQ-012-030 への追記) だけを定める。
      評価基準資料 traceability_review.jsonl (646 行、2026-11-27) の実在は利用者が確認済み。
      採用根拠の種別: 利用者の明示判断 (Q13(a)、Q13-免除 (a))。
  - id: AG-014
    content: |
      Q14(a) 学びの評価の意味評価への統一。learning-pipeline Design から固定 8 軸・スコア・旧 5→13 変換の節を削除し、評価は意味記述のみとする (単一の重要観測も評価対象)。REQ-038-002 と REQ-096 の文言は変更しない。自動確定の範囲は狭めない。
      対象: docs/designs/skills/agentdev-learning-pipeline.md、docs/designs/commands/learning-promote.md の評価語彙。
      採用根拠の種別: 利用者の明示判断 (Q14(a))。
  - id: AG-015
    content: |
      Q15(a) 対論型レビュー契約の共通 Skill への集約。対論型レビュー契約の実体 (発動条件、独立初期判断、争点反証、停止伝播、caller integration 共通契約) を共通配布 Skill agentdev-adversarial-review が正規所有し、Design は位置づけの記述に縮小する。REQ-014-003 と REQ-014-011 (および目的・適用範囲・REQ-014-015/016) の正規所有者を共通配布 Skill へ更新する。
      契約文の Skill への移管と、移管時の REQ-ID・docs/ 参照の除去 (配布物ゼロ汚染) は Issue #4266 の実装である。Design の縮小は本 Definition 変更で行うため、移管が完了するまでの間、Skill 側に契約本文がまだ無い状態が生じる (Issue #4266 の完了で解消)。
      「caller 挿入境界の節見出し表記規約」節は docs/designs/commands 配下を grep する機械判定規約であり Design に保持する。
      採用根拠の種別: 利用者の明示判断 (Q15(a)) と導出済みの解釈。
  - id: AG-016
    content: |
      Q16(b) 禁止語「正本」(U+6B63 + U+672C) の置換。文脈ごとに正 / 原本 / 基準へ置き換える。複合語ごとの対応表を作って機械的に当て、0 件の再検索で確認する (Issue #4269 の TS-024)。
      本 Definition 変更は、対応表そのものと、正規成果物 (REQ / Decision / Design) 内の置換を確定する。配布物 (src/)、scripts/、guides、.agentdev、AGENTS.md の置換は Issue #4269 の実装が同じ対応表で行う。
      対応表 (複合語は最長一致):
        テーマ正本→テーマ原本、恒久正本→恒久原本、第二の正本→第二の原本、共通正本→共通原本、マルチホスト正本モデル→マルチホスト原本モデル、単一正本→単一原本、現行正本→現行原本、旧正本→旧原本、消失済み正本→消失済み原本、正本解決→原本解決、正本一致→原本一致、正本参照→原本参照、正本同一参照→原本同一参照、正本テーブル→原本テーブル、正本候補→原本候補、正本パス→原本パス、正本ディレクトリ→原本ディレクトリ、正本ツリー→原本ツリー、正本必須→原本必須、正本レイアウト→原本レイアウト、正本判定→原本判定、正本以外→原本以外、正本ファイル→原本ファイル、正本実体→原本実体、正本側→原本側、正本資産→原本資産、正本意味論→原本意味論、正本共有モジュール→原本共有モジュール、正本集約→原本集約、正本化→原本化、第二正本化→第二原本化、正本定義→原本定義、正本定数→原本定数、正本上→原本上、本正本→本原本、Design 正本→Design 原本、producer 正本→producer 原本、engine 正本→engine 原本、repo-local 正本→repo-local 原本、src 正本→src 原本、業務正本→業務原本、配布除外正本→配布除外原本、正本スキル→原本スキル、正本整合→原本整合、正本所在→原本所在、正本記録→基準記録、正本要件→原本要件、正本文書→原本文書、正本と投影→原本と投影、正本の優先度→基準の優先度、正本節→原本節、修正本文→修正後本文 (跨り語。stub と expect の両側を同一変更)。
      対応表に個別に加える周辺語 (配布物・scripts 側。Issue #4269 の実装が使う): 非正本性→非原本性、正本基準→基準、承継正本→承継原本、正本の選択記録→基準の選択記録。テスト名と本文の文言を突き合わせる試験 (handoff-checkpoint-pins.test.ts 等) は両側を同一変更する。
      裸の「正本」の文脈ルール: 文書・実装・規則の一次参照先・所在 (「〜の正本は X である」「X を正本とする (参照源指定)」「正本から導出」) と履歴・記録の唯一の権威 (「Git ログが唯一の正本である」) は原本、権威・優先・照合の述語 (「記録を正本とし」「…を正本とし、…を置き換えない」) は基準、その他の名詞用法は個別に判定する。
      語彙の根拠: docs/guides/glossary.md の「原本」 (source) と「基準」 (SSoT の「基準となる情報源」)。
      採用根拠の種別: 利用者の明示判断 (Q16(b)) と対応表作成の委任。
  - id: AG-017
    content: |
      Q17(b) 部分置換済み Decision の統合整理。部分置換の注記 (superseded by … の部分置換) を残さず、統合した新規 Decision を発行して旧 Decision を廃止する (物理削除。参照解決は Git 履歴)。AGENTS.md 最上位制約 1 (後方互換性を維持しない、古いものは削除) による。
      使い分け (利用者の補足): 単一 Decision 内の無効条項の整理は直接改訂 (AG-012)、複数 Decision にまたがる部分置換の整理は統合整理・旧 Decision の廃止 (本項)。
      対象 (今回): DEC-036 → DEC-073 (責務分離と adapter 境界の現行内容)、DEC-037 → DEC-074 (トレーサビリティの再中心化の現行内容)、DEC-041 → DEC-075 (Wave 構成純度と実行並列上限の現行内容)、DEC-010 → DEC-076 (Q7(a) を含む 3 層責務の現行内容)、DEC-070 → DEC-077 (Q1(a)/Q2(a) を含む配置対象選択の現行内容)。
      適用手順: 新規 Decision 5 件を DEC-073 → DEC-077 の作成順で保存する。保存後、廃止する 5 ファイル (docs/decisions/DEC-010.md、DEC-036.md、DEC-037.md、DEC-041.md、DEC-070.md) を物理削除する (ファイルが既に存在しない場合は削除済みと扱う)。Draft の artifact_actions の operation には削除がないため、削除は本項の指示による。
      廃止した Decision への関係宣言: 新規 Decision は廃止対象への supersedes を宣言しない (削除対象への懸垂参照を残さない。DEC-064 の物理削除時の前例と同じ)。統合の対応関係は docs/decisions/README.md の欠番注記だけが記録する。DEC-077 の DEC-049 への supersedes は存続ファイルへの部分置換であり残す。
      部分後継である DEC-048・DEC-049・DEC-051・DEC-054 は、supersedes 宣言を relates-to へ変更し、廃止した 5 Decision (DEC-010・036・037・041・070) を対象とする新たな部分置換注記を付けない。DEC-049 の supersede_note は、部分置換の参照先を存続する DEC-069 と DEC-077 へ付け替えて維持する (decision-lifecycle「部分置換の記録様式」どおり。廃止番号を参照しない)。
      採番の前提: 作成順に DEC-073〜DEC-077 とする (2026-11-29 時点の採番スクリプトの結果)。保存時の採番結果が前提と異なる場合は参照付け替えを停止して報告する。
      対象外 (別要件): DEC-006・DEC-021・DEC-022・DEC-049・DEC-069 にも部分置換の注記が残るが、本 draft の対象は上記 5 件とする (Issue #4269 の完了前に別の req-define で整理する)。
      採用根拠の種別: 利用者の明示判断 (Q17(b)) と補足。
  - id: AG-018
    content: |
      定義変更が不要と確認した Issue。#4254 (RU-0312)、#4261 (RU-0319)、#4262 (RU-0320)、#4265 (RU-0328)、#4268 (RU-0331) は受理済み規定の変更を要しない。
      #4260 (RU-0318) は「照合する列挙に対象版を追加」という受理済み文言の改訂のみ (新しい価値判断なし)。
      変更しない規定: REQ-038-002・REQ-096 の文言、REQ-091、DEC-014 (決定 4 と 7 は維持)、REQ-001-013、REQ-012-060、REQ-002-041、REQ-105-010、traceability/policy.yaml と traceability/derivations.yaml (データは Issue #4264 の実装で変更)。
      採用根拠の種別: 導出済み (受理済み規定と Q の回答から導ける)。
  - id: AG-019
    content: |
      Issue 階層と実行構成。本 draft は既存の Epic #4244 とその子 Issue の階層を維持し、新しい Issue を起こさない。operation_units は空、case_open_hints の epic_needed は false とする。
      Definition 変更に追随すべき実現面 (配布物・スクリプト・テスト) は、各 Issue の実装 (case-run) が担う。実行契約の再確定と Case 関連 Issue 本文の更新は case-ready と case-revise が行う。
      採用根拠の種別: 導出済み (Root Case #4244 の継続)。

artifact_actions:
- id: ACT-REQ-001
  artifact: req
  operation: update
  target: docs/requirements/REQ-001.md
  target_area: "## 要件"
  source_items: [AG-011]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-001"
    destination_selection_reason: "REQ-001-044 を定量化は補助情報とする規定へ更新する。"
    observed_evidence: "adt.ts verify OK: w6a-01"
  content: |
    | REQ-001-044 | 要件文書の分割予兆を担当エージェントの自律的意味評価により検知して提案できること。要件行数、関心分類数、成果物種別数の定量化は補助情報とし、機械的閾値だけで分割を判定しないこと |
- id: ACT-REQ-002
  artifact: req
  operation: update
  target: docs/requirements/REQ-002.md
  target_area: "## 要件"
  source_items: [AG-007, AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-002"
    destination_selection_reason: "REQ-002-001 の Command 正規所有範囲と直接起動の規定を更新する。"
    observed_evidence: "adt.ts verify OK: w4-04"
  content: |
    | REQ-002-001 | command は利用者向け入口、引数の受渡し、Workflow Skill への委譲を定義し、入出力契約、利用者から見える重大な副作用・確認境界を正規所有しないこと。当該入出力契約と確認境界は対応する公開操作の Workflow Skill が正規所有する。workflow の工程一覧、STEP、内部順序または公開順序の要約も正規所有しないこと。workflow 実装本体および高水準の実行構造は Workflow Skill の control plane が所有すること。公開操作に対応する公開 Workflow Skill は単独起動防止の soft guard を持たず直接起動できること。内部 lifecycle 段階と backlog 駆動の Workflow Skill は単独起動防止の soft guard を維持すること |
- id: ACT-REQ-003
  artifact: req
  operation: update
  target: docs/requirements/REQ-002.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-002.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-77"
  content: |
    ## 目的

    配布成果物（command、skill、template、script、custom tool、plugin/hook）の種別責務、原本と配置先、正規名前空間と repo-local 名前空間、ドメイン状態ディレクトリ、skill 命名と frontmatter と段階的開示、ガードレール実行層の配置、配布物依存スキルの src 昇格、Project Extensions 機構と読込境界、subagent 委譲プロトコルの配布成果物側正規所有、安定外部契約の Design 委譲、実行定義層の正規所有モデル（9層）、標準継承と差分記述原則、決定的処理の配置基準、third-party Skill の分離管理（第三区分）、技術固有知識の非保持境界（禁止面の原本、所有面の原本は REQ-056）を統括する。
    依存境界、自己完結性、harness 非依存、producer 内部参照禁止、runtime 依存解決は REQ-029 が所有する。
    委譲時の判断、承認、副作用発動の境界は REQ-003 が所有し、本 REQ は配布成果物側の正規所有者として接続点を参照する。
    本 REQ が所有する安定外部契約の詳細実装は Design を正規所有者とし、本 REQ は境界宣言へ縮約する。
    判断方法と確定権限の分類は DEC-048 と responsibility-boundaries Design、実行基盤と拡張の責務境界は DEC-073、共通原本と投影の配置は DEC-049 が定める。
- id: ACT-REQ-004
  artifact: req
  operation: update
  target: docs/requirements/REQ-002.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-002.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-01"
  content: |
    | REQ-002-020 | 配布物が依存しない repo-local 専用 skill は .opencode/skills/ を投影先として管理する。repo-agentdev-integrity（検証エンジン）に限り、原本を src/ 配下に配置し .opencode/ 側を投影として管理することを許容する。いずれも consumer への配布対象外とすること |
- id: ACT-REQ-005
  artifact: req
  operation: update
  target: docs/requirements/REQ-005.md
  target_area: "## 要件"
  source_items: [AG-007]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-005"
    destination_selection_reason: "REQ-005-010 に公開 command の起動限定を追記する。"
    observed_evidence: "adt.ts verify OK: w4-06"
  content: |
    | REQ-005-010 | 全公開 command は要求入口、標準実行コマンド、工程駆動実行、補助フロー、検出フロー、repo-local 検査のいずれかに分類すること。要求入口は req-define（requirements-driven）と backlog-auto（backlog-driven）の2つとし、両経路とも実行は case-auto へ合流すること。工程駆動の公開操作（テーマ初回形成、テーマ更新、正規成果物への反映、独立レビュー）と利用者判断による工程遷移は工程駆動実行に分類し、case-auto の内部 lifecycle と混同しないこと。case-open、case-ready、case-run、case-close、case-revise は公開 command ではなく内部 lifecycle 段階とし、内部状態遷移の手動順次実行を公開 UX の標準としないこと。公開 command は対応する公開 Workflow Skill の起動と引数の受渡しに限定すること |
- id: ACT-REQ-006
  artifact: req
  operation: update
  target: docs/requirements/REQ-009.md
  target_area: "## 要件"
  source_items: [AG-003]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-009"
    destination_selection_reason: "REQ-009-021 の管理対象外の link 先へ .agents/skills/ を加える (入口投影の統一の帰結)。"
    observed_evidence: "adt.ts verify OK: w1-03"
  content: |
    | REQ-009-021 | link により接続された .opencode/commands/、.opencode/skills/、.agents/skills/ をリポジトリ管理対象外とすること |
- id: ACT-REQ-007
  artifact: req
  operation: update
  target: docs/requirements/REQ-009.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-009"
    destination_selection_reason: "REQ-009-009 の release archive を release projection へ更新する。"
    observed_evidence: "adt.ts verify OK: w2-08"
  content: |
    | REQ-009-009 | 通常の consumer 導入は symlink または junction ベースの link mode を推奨し、公開対象版の release projection は別個の配布および検証 projection として REQ-009-045 が別途正規所有すること。任意の手動 copy インストール（.opencode/ 配下へ配布成果物の実体を複製する方式）と npm/package 配布は対象外とし、release projection を通常の copy インストールの延長として説明しないこと |
- id: ACT-REQ-008
  artifact: req
  operation: update
  target: docs/requirements/REQ-009.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-009"
    destination_selection_reason: "REQ-009-045 の release artifact を release projection へ更新する。"
    observed_evidence: "adt.ts verify OK: w2-09"
  content: |
    | REQ-009-045 | AgentDevFlow が生成または管理する installed projection および release projection は REQ-029 の配布依存境界を満たし、境界違反を含む release projection を正常な配布成果物として公開してはならない |
- id: ACT-REQ-009
  artifact: req
  operation: update
  target: docs/requirements/REQ-009.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-009"
    destination_selection_reason: "REQ-009-055 からリリース ZIP 版を除去する。"
    observed_evidence: "adt.ts verify OK: w2-10"
  content: |
    | REQ-009-055 | GitHub 実行経路の切替用スクリプトは、チェックアウト版の導入先で利用できること。切替える経路の設定は導入先リポジトリに保存すること |
- id: ACT-REQ-010
  artifact: req
  operation: update
  target: docs/requirements/REQ-009.md
  target_area: "## 適用範囲"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-009"
    destination_selection_reason: "適用範囲節の release archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-10"
  content: |
    ## 適用範囲

    - **対象**:
      - 同期基盤（原本と配置先の乖離検出、同期、移行手段、3モード分離）、シンボリックリンク健全性検出、リポジトリ種別定義と .opencode/ の意味の切替、プロジェクト固有命名規則、symlink または junction ベースの link mode による導入モデル、具体化された release projection（別個の配布・検証 projection）と link projection の区別、導入先インストール対象と推奨 .gitignore
      - ローカル版導入方式（link mode、共通原本側 Tool engine 領域（agentdev_gh Local 実現）、link target 確認、unlink/relink による更新運用、変換スクリプト不使用、generated_by 非主制御化、runtime-overrides/ 不設置）
      - ローカルIssueの基本構造（共通メタデータ、role 条件付きスキーマ、単一採番空間）、status、labels、必須セクション、ローカル版 case-open/run/close と追跡Issue操作（agentdev-issue-tracking スキル）の動作、マージ結果記録、GitHub 固有参照の違反基準
    - **対象外**:
      - 配布成果物の原本配置、配置先の宣言、正規名前空間、repo-local 名前空間、ドメイン状態ディレクトリ、配布物依存スキルの src 昇格（REQ-002）
      - GitHub I/O を担う Custom Tool（agentdev_gh）の I/O 境界、手続き委譲基盤、外部実行バックエンド連携（REQ-011）
      - link mode の接続手順の技術詳細、ローカルIssueの詳細スキーマ、role ごとの状態値・許可操作、labels 値域、見出し一覧、マージ結果スキーマ（Design）
      - 導入済み環境の既存ローカルCaseファイル実データの新方式への移行（利用者判断）
      - ローカル版と GitHub 版の同一 .opencode/ 内での同居、複数利用者による同時実行排他制御、GitHub 版との双方向同期、link 接続された .opencode/ 配下成果物のリポジトリ管理、バックエンド抽象化、GitHub 互換ローカルサーバ、コピーベースインストール、npm/package 化
- id: ACT-REQ-011
  artifact: req
  operation: update
  target: docs/requirements/REQ-011.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-011.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-78"
  content: |
    ## 目的

    AgentDevFlow の外部システム連携を単一の差し替え可能な境界で集約し、配布物の環境依存を排除する。

    承認境界、許可・禁止副作用、永続状態、完了証拠の各責務を I/O 境界で一貫して担保する。

    GitHub Issue/PR への読み書きと外部実行バックエンドへの委譲を統一された手続きで実現する。

    ローカル版との互換性を境界の差し替え可能性で確保する。

    配布物が外部連携手段を個別に実装することを防止する。

    v4 において外部連携境界は Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）に接続する。
- id: ACT-REQ-012
  artifact: req
  operation: update
  target: docs/requirements/REQ-012.md
  target_area: "## 要件"
  source_items: [AG-013]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-012"
    destination_selection_reason: "REQ-012-061 に導出対応の充足根拠外を追記する。"
    observed_evidence: "adt.ts verify OK: w7-02"
  content: |
    | REQ-012-061 | 導出による対応は、対応関係の存在だけを根拠に要件の実現または検証が成立したものと推定しない原則（REQ-012-032）と、検証対応要否のトレーサビリティポリシー所有（REQ-012-030、REQ-012-051）を維持すること。導出による verification 対応は、検証対応必須の要件行（REQ-012-030）の検証対応の充足根拠とせず、検証対応必須行の検証対応は宣言された検証手段の対応によって成立させること。導出結果と手動宣言の重複・矛盾を決定的に検出できること |
- id: ACT-REQ-013
  artifact: req
  operation: update
  target: docs/requirements/REQ-012.md
  target_area: "## 要件"
  source_items: [AG-013]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-012"
    destination_selection_reason: "REQ-012-030 に免除の記録規則を追記する。"
    observed_evidence: "adt.ts verify OK: w7-03"
  content: |
    | REQ-012-030 | 各現行要件のうち検証対応必須の要件行について、その要件を検証する検証手段が1件以上明示的に対応付けられていること。検証対応要否はトレーサビリティポリシー（リポジトリルート直下の traceability/policy.yaml）が所有し、未指定の要件行は検証対応必須として扱うこと。検証対応を任意とする要件行はポリシーへの明示登録によってのみ宣言できること。任意とする登録には、当該要件行の処分とその根拠を記録すること。任意登録の再評価は要件行ごとに行い、一括で検証対応必須へ戻すことを要求しないこと（検証手段と検証実行結果の分離は REQ-021） |
- id: ACT-REQ-014
  artifact: req
  operation: update
  target: docs/requirements/REQ-012.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-012.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-79"
  content: |
    ## 目的

    AgentDevFlow の Traceability Information Model（TIM）を、汎用成果物グラフではなく、要件を中心とした最小の対応モデルとして定義する。
    各要件について、要件に関わる Design 文書、実装成果物、検証手段、Decision 文書を明示的に対応付け、対応漏れと不整合を決定的に検査できることを目的とする。
    トレーサビリティ標準機能として agentdev-traceability（coverage、impact、check）を提供し、AgentDevFlow を導入するプロジェクトが自プロジェクトの要件管理のために利用できる標準機能とする。AgentDevFlow 自身のトレーサビリティデータも本機能で管理・検査する（自己適用）。
    対応関係の保存は、inline 対応宣言（ADF-COVERS）とリポジトリルート直下の traceability/ 配下の sidecar に分離する。inline 宣言は producer 側成果物のための直列化形式とし、標準実装は正規成果物の直接走査によって対応関係を解決する。
    検証対応要否はトレーサビリティポリシー（traceability/policy.yaml）が所有する。
    外部標準（SysML、OSLC、OpenFastTrace）は概念上の参照元とし、日本語本文の正式用語は「対応関係」「対応付け」を用いる。
    v4 では、トレーサビリティの主目的を Change と Evidence へ再中心化した ADF Traceability モデル（docs/designs/foundations/traceability-model.md、DEC-074）へ接続する。TIM の要求実現関係部分に対応するモデル定義（対応関係、4 役割、completeness 2 層、用語政策）は同 Design が所有する。
- id: ACT-REQ-015
  artifact: req
  operation: update
  target: docs/requirements/REQ-014.md
  target_area: "## 目的"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-014"
    destination_selection_reason: "目的節の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-01"
  content: |
    ## 目的

    adversarial-review caller integration の共通契約（入力コンテキスト、返却契約、呼出失敗時取扱い、
    再review停止条件、正規所有者マトリックス）を所有する。本 REQ は共通契約層を定義し、
    各 command の呼出統合は REQ-015、横断整合の恒常契約も REQ-015 が所有する（横断整合の完了時点検証は廃止済み REQ-016 が記録、2026-09-20 RETIRE）。
    adversarial-review 自身の振る舞い契約（入力スキーマ、Reviewer/Reviewee protocol、収束判定）は
    REQ-082-006〜025 および共通配布 Skill agentdev-adversarial-review が所有する（契約本文の Skill への移管は Issue #4266 の実装）。
- id: ACT-REQ-016
  artifact: req
  operation: update
  target: docs/requirements/REQ-014.md
  target_area: "## 適用範囲"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-014"
    destination_selection_reason: "適用範囲節の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-02"
  content: |
    ## 適用範囲

    - **対象**:
      - 共通 caller integration 契約（原則適用・スキップ可能な助言手段の位置づけ、QG/HITL 非代替、副作用禁止、新規 artifact 非生成）
      - default-on + skip policy（REQ-014-013/014）
      - accepted finding の反映責務、再 review 条件と停止条件4点、同一 finding 再起票禁止
      - unresolved 時の不可逆処理回避（恒久統制ゲート化禁止）
      - 呼出失敗時のサイレントなスキップ禁止と従来フロー維持
      - 正規所有者マトリックスと重複防止制約
      - user-decision-required の停止理由分類としての位置づけ（第5状態ではない）
    - **対象外**:
      - 各 command の呼出統合（発動条件、挿入境界、戻り先）（REQ-015）
      - 横断整合の恒常契約（REQ-015。完了時点検証は廃止済み REQ-016 として記録）
      - adversarial-review 自身の振る舞い契約（入力スキーマ、Reviewer/Reviewee protocol、収束判定）（REQ-082-006〜025、共通配布 Skill agentdev-adversarial-review）
    - 共通契約の詳細パラメータ、入力フィールド構成、enum 値（共通配布 Skill agentdev-adversarial-review、lifecycle-state-machine Design、delegation-contracts Design）
- id: ACT-REQ-017
  artifact: req
  operation: update
  target: docs/requirements/REQ-014.md
  target_area: "## 要件"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-014"
    destination_selection_reason: "REQ-014-015 の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-03"
  content: |
    | REQ-014-015 | 成立条件の導出、指摘の重要性判定、本質的争点への整理、収束判定のロジックは adversarial-review 側（REQ-082、共通配布 Skill agentdev-adversarial-review）が単一所有し、呼出元（req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run、case-auto）へ重複定義しないこと。呼出元は対論型レビューの結果を受領し、既存契約に従って採用済み指摘の反映、未解決事項の伝播、後続処理判断を行うこと |
- id: ACT-REQ-018
  artifact: req
  operation: update
  target: docs/requirements/REQ-014.md
  target_area: "## 要件"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-014"
    destination_selection_reason: "REQ-014-016 の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-04"
  content: |
    | REQ-014-016 | adversarial-review の発動契約非該当でスキップする場合、呼出元は判定理由を対応記録へ記録すること（case-run 委譲では PR 本文、case-close では対応記録コメント）。非発動時は代替としての自己反証（却下案・緩和策・unresolved なしの確認）を実施・記録し、サイレントなスキップを発生させないこと。発動条件の判定正・審議プロトコルの変更は REQ-014-013〜015 と共通配布 Skill agentdev-adversarial-review が所有し、本行は記録様式と義務のみを扱うこと |
- id: ACT-REQ-019
  artifact: req
  operation: update
  target: docs/requirements/REQ-014.md
  target_area: "## 要件"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-014"
    destination_selection_reason: "REQ-014-003 の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-09"
  content: |
    | REQ-014-003 | 共通 caller integration 契約（入力コンテキスト、返却契約）の正規所有者は共通配布 Skill agentdev-adversarial-review であること。caller integration 用の新規永続 schema を作成しないこと |
- id: ACT-REQ-020
  artifact: req
  operation: update
  target: docs/requirements/REQ-014.md
  target_area: "## 要件"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-014"
    destination_selection_reason: "REQ-014-011 の正規所有者マトリックスを更新する。"
    observed_evidence: "adt.ts verify OK: w8-10"
  content: |
    | REQ-014-011 | 正規所有者マトリックス（共通配布 Skill agentdev-adversarial-review / delegation-contracts / 各 command Design / domain skill Design / lifecycle-state-machine + case-auto Design）を採用し、一つの意味を一つの正規所有者だけが規範定義し、重複規範・矛盾を生じないこと |
- id: ACT-REQ-021
  artifact: req
  operation: update
  target: docs/requirements/REQ-021.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-021.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-80"
  content: |
    ## 目的

    AgentDevFlow の各ワークフロー工程が、最小 TIM に基づくトレーサビリティ能力（`agentdev-traceability` の coverage、impact、check）を既存の責務境界の内で利用・作成・検査する割り当てを定める。
    対応関係を作成する工程と検査する工程を分離し、トレーサビリティ情報だけで変更対象、正規所有者、対象範囲を確定しない。
    実装着手前の工程ゲートは Design 対応の確立とトレーサビリティポリシーの有効性を必要条件とし、検証対応要否はポリシーが所有する。
    本 REQ はワークフロー統合の割り当てのみを所有し、トレーサビリティ機能の公開契約は REQ-012 が所有する（DEC-074）。
    v4 では、工程ゲートと対象要件行 scope の判定構造は ADF Traceability モデル（docs/designs/foundations/traceability-model.md、DEC-074）の completeness 2 層（lifecycle gate＝対象要件行 scope、文書群（corpus）＝診断）と整合して運用する。
- id: ACT-REQ-022
  artifact: req
  operation: update
  target: docs/requirements/REQ-027.md
  target_area: "## 要件"
  source_items: [AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-027"
    destination_selection_reason: "REQ-027-002 の soft guard の適用対象を更新する。"
    observed_evidence: "adt.ts verify OK: w4-05"
  content: |
    | REQ-027-002 | 単独起動を防止すべき Workflow Skill（内部 lifecycle 段階、backlog 駆動の Workflow Skill）の意図しない discovery / invocation リスクに対し、OpenCode 1.18.15 で実現可能な soft guard を導入すること。公開操作に対応する公開 Workflow Skill は soft guard を持たず直接起動できること。soft guard の実現方法が OpenCode 機能制約により実現できない場合は、代替手段を Findings に記録し対象外とすること |
- id: ACT-REQ-023
  artifact: req
  operation: update
  target: docs/requirements/REQ-027.md
  target_area: "## 適用範囲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-027.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-81"
  content: |
    ## 適用範囲

    - **対象**:
      - 複数workflow 共通能力の Capability Skill 抽出と過剰共通reference 化の回避
      - Workflow Skill の意図しない discovery / invocation リスクに対する soft guard（OpenCode 1.18.15 実現可能範囲）
      - 代表ケース（case-run / case-auto・req-define・case-open / case-ready・case-revise・intake-promote）での新workflow モデル妥当性検証と検証結果の pass / fail / blocked / not applicable 記録
      - capture-only型・read-only-diagnostic型の STEP model 対象外宣言
    - **対象外**:
      - 配布成果物の責務境界、Command / Workflow Skill / Capability Skill の基本責務分界（REQ-002、DEC-076）
      - ワークフロー protocol、STEP reference 構造、Input Resolution と durable state（REQ-005、DEC-011）
      - Case実行オーケストレーション、case-auto の権威情報源（REQ-006）
      - Capability Skill model 詳細（配置・参照契約・1:N分割基準・依存方向）（Design `docs/designs/workflows/workflow-skill-model.md`）
      - harness 固有の ToDo 使用・compaction 検出・current STEP 選択の実処理（DEC-001 context管理harness委譲、REQ-029-001..008 harness固有詳細禁止）
- id: ACT-REQ-024
  artifact: req
  operation: update
  target: docs/requirements/REQ-029.md
  target_area: "## 目的"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-029"
    destination_selection_reason: "目的節の release archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-11"
  content: |
    ## 目的

    配布成果物と producer 内部成果物の間の意味依存境界を統括する。
    AgentDevFlow が適用先プロジェクトへ配布する成果物は、producer 内部の構成体、内部文書、harness 実行制御の詳細に依存して成立してはならない。
    本 REQ は従来 REQ-002 に分散していた自己完結性、harness 非依存、producer 内部参照禁止、runtime 依存解決を一本化し、観察可能な意味境界不変条件として定式化する。
    検出モデルと分類値は docs/designs/integrity/distribution-boundary.md が正規所有し、検出器、アダプター、公開前検査の実装詳細は Epic が所有する。
    本 REQ は状態要件を宣言し、実装手法を規定しない。
- id: ACT-REQ-025
  artifact: req
  operation: update
  target: docs/requirements/REQ-029.md
  target_area: "## 適用範囲"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-029"
    destination_selection_reason: "適用範囲節の release archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-12"
  content: |
    ## 適用範囲

    - **対象**: 配布成果物（command、skill、template、script、custom tool、plugin/hook の配布種別。Tool/Plugin の実行時成果物を含む）と producer 内部成果物の間の意味依存境界、producer 内部依存と consumer 解決可能依存の区別、意味境界不変条件の宣言、generic/template 許容、runtime 依存解決、harness 非依存、workflow 契約保持
    - **対象外**: 配布成果物の種別責務、原本と配置先、名前空間、Project Extensions 機構、skill 構造、subagent 委譲プロトコル（REQ-002）、配布基盤と導入モデル（REQ-009）、検出器・アダプター・公開前検査の実装詳細（Epic）、検出シグナル、分類値、誤検出抑制、projection 判定、gate 実行経路の詳細（docs/designs/integrity/distribution-boundary.md）
- id: ACT-REQ-026
  artifact: req
  operation: update
  target: docs/requirements/REQ-035.md
  target_area: "## 適用範囲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-035.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-82"
  content: |
    ## 適用範囲

    - 対象: Epic と Wave モデル（Epic の実行構成（子 Issue、Wave、意味的依存、子状態を一つの表で所有する実行順序 SSoT）、子 Issue 実行状態ライフサイクル（pending/completed/blocked/failed の4値、再試行、起動判断）、Wave 状態の Issue 状態導出、execution_unit 定義、単一書き手排他制御、別 Epic 分割許容、コンフリクト解消モデル、子 Issue 確定後の変更対象重複検出モデル（実行構成の生成手順は case-ready 実行契約 REQ が所有））
    - 対象外: 実行構成の生成（case-ready 実行契約 REQ）、Epic 実行構成更新手続き（agentdev-epic-tracker、Design）、execution_unit 並列モデルの内部パラメータとコンフリクト解消レベルの詳細手順（Design）、処理単位の一級概念定義（DEC-073、REQ-011）
- id: ACT-REQ-027
  artifact: req
  operation: update
  target: docs/requirements/REQ-047.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-047.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-83"
  content: |
    ## 目的

    同一規則を Design、検査用定義、checker、Skill 説明、test が独立して所有すると、変更時に一部だけ
    更新されて不整合が生じる。本 REQ は、正規契約から機械検査までの情報流を一方向とし、対象規則ごとに
    正規所有者を一意に定め、派生検査の陳腐化を検出できる状態を所有する。すべての規則を自動生成する
    ことを目的とせず、意味上の正規所有者の一意化と陳腐化検出に限る。

    規則所有権の semantic/deterministic 区分は integrity/rule-ownership Design の分類注記と DEC-048 が正典である（判定基準・運用規則の意味契約は semantic 側、checker 実体・機械検査は deterministic 側が所有する）。
- id: ACT-REQ-028
  artifact: req
  operation: update
  target: docs/requirements/REQ-050.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-050"
    destination_selection_reason: "REQ-050-010 を installer の一元化へ更新する。"
    observed_evidence: "adt.ts verify OK: w2-13"
  content: |
    | REQ-050-010 | consumer 向け installer は checkout 版の scripts/install.ps1 に一元し、配布アーカイブ専用の installer は保持しないこと |
- id: ACT-REQ-029
  artifact: req
  operation: update
  target: docs/requirements/REQ-050.md
  target_area: "## 目的"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-050"
    destination_selection_reason: "目的節の archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-13"
  content: |
    ## 目的

    AgentDevFlow の scripts/ 公開入口の境界モデルを所有する。
    consumer と self-hosting の2系統の安定した公開入口、そのモード構成と能力継承、誤実行防止、
    旧入口の廃止、内部配置の境界、
    配布 manifest・trust root の追従、公開入口の実行依存集合の配布完全性を定義する。
    配布・導入の一般モデルは REQ-009 が所有し、本 REQ は公開入口の境界契約を所有する。
    配布依存境界の意味モデルは REQ-029 が所有し、本 REQ はその追従を要求する。
- id: ACT-REQ-030
  artifact: req
  operation: update
  target: docs/requirements/REQ-050.md
  target_area: "## 適用範囲"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-050"
    destination_selection_reason: "適用範囲節の archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-14"
  content: |
    ## 適用範囲

    - **対象**: scripts/ 直下の公開入口境界と4本の公開入口（モード構成、能力継承、非破壊保証、誤実行防止、命名方針）、旧入口の廃止と互換ラッパー不設置、内部配置の境界（要約レベル）、配布 manifest・trust root / protected path の追従、実行依存集合の配布完全性、現役参照の更新
    - **対象外**: モード別の動作詳細、検査項目カタログ、環境判定の判定材料・手順、案内メッセージ（Design: runtime-package-boundary、install-script-usability）。配布依存境界の意味モデル自体（REQ-029）。配布・導入の一般モデル、provisioning と install の責務分離、リポジトリ種別、対話ウィザード、cwd 安全化、ヘルプ仕様、ZIP 許容、更新責務（REQ-009）。導入系スクリプトの副作用ゼロ原則（DEC-016、REQ-009-046）。.opencode/ の実行時パッケージ構造の再設計、リポジトリ種別体系の変更、npm/package 配布方式の新設、AgentDevFlow の command / skill 自体の公開インターフェース変更、本変更と無関係な scripts 内部実装のリファクタリング、歴史資料に記録された旧スクリプト名の機械的削除
- id: ACT-REQ-031
  artifact: req
  operation: update
  target: docs/requirements/REQ-052.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-052.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-84"
  content: |
    ## 目的

    Custom Tool と Plugin / Hook を配布種別として確立し、構造化された副作用操作と実行時強制の正規配置、
    操作契約と実装詳細の分離、強制機能の失敗時動作（fail-closed）、ADF 汎用機能と自己開発固有機能の
    配布境界を所有する。GitHub/Git I/O の Custom Tool 移管は REQ-011 が、種別の正規所有モデルの全体は
    REQ-002 が所有し、本 REQ は Tool / Plugin / Hook 種別の契約を所有する。

    Tool / Plugin 種別の harness 接続は v4 において Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）が所有する。
- id: ACT-REQ-032
  artifact: req
  operation: update
  target: docs/requirements/REQ-058.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-058"
    destination_selection_reason: "要件行の archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-17"
  content: |
    | REQ-058-012 | 本契約の同期・検出・適用の収束契約は、consumer 向けと self-hosting 向けの両公開入口に同一構成で適用すること |
- id: ACT-REQ-033
  artifact: req
  operation: update
  target: docs/requirements/REQ-058.md
  target_area: "## 適用範囲"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-058"
    destination_selection_reason: "適用範囲の対象外から archive installer の項目を除去する。"
    observed_evidence: "adt.ts verify OK: w2b-21"
  content: |
    ## 適用範囲

    - **対象**:
      - 原本と配置先の ADF 管理対象投影物の同期状態分類（追加・修復・削除）と、検出、変更予測、適用、完了検証の4段階の収束契約
      - 原本から削除された管理対象投影物、配布・投影対象から明示的に除外された管理対象投影物、原本側の対象消滅により不要となる ADF 生成物（Plugin loader shim 等）の廃止時処理
      - ADF 管理対象外の成果物の非破壊境界と、管理物判定不能な成果物の扱い
      - 適用モードの完全性（全対象処理）、冪等性（再実行で不要変更なし）、失敗報告
    - **対象外**:
      - 配布基盤と導入モデルそのもの（REQ-009）、scripts 公開入口の境界・モード構成・命名（REQ-050）
      - ADF 管理範囲そのものの新たな拡大、利用者が独自に作成した成果物の管理化
      - repo-local 成果物の削除、複数利用者の同時実行排他制御
- id: ACT-REQ-034
  artifact: req
  operation: update
  target: docs/requirements/REQ-091.md
  target_area: "### 対象外"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-091"
    destination_selection_reason: "対象外節の release archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-09"
  content: |
    ### 対象外
    - Hermes 側コード・scrub 設計の変更（セキュリティ境界として正しいため）
    - opencode.json の provider 設定の整理
    - env_passthrough による再許可（設計的に拒否されるため）
    - 配布 manifest 反映・consumer リポジトリへの配布・適用（必要になった時点で別件）
- id: ACT-REQ-035
  artifact: req
  operation: update
  target: docs/requirements/REQ-096.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-096.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-85"
  content: |
    ## 目的

    ADF全体の判断を、判断方法（決定的処理・閉じた意味評価・開いた推論の3分類）と判断確定権限（正規契約からの導出・委譲された裁量・人間に留保された判断の3分類）を独立軸とする統一モデルとして定義し、判断の局所所有、判断確定と副作用実行権限の分離、失敗・停止理由の原因別処理、閉じた意味評価の製品非依存化を所有する。旧判断モデル（決定的処理／semantic Skill の二分法、一意性中心の自律確定規則、状態だけに基づく人間判断規則）を置き換え、各ワークフローが個別に保持していた判断規則を少数の共通原則へ統合してADF全体の判断契約を単純化する。

    後継Decision（DEC-048）が本要件の判断モデルを採用する。詳細な判別基準、確定権限判定表、原因別処理対応表、閉じた意味評価の閉包条件の詳細は foundations/responsibility-boundaries Design が集約所有する。
- id: ACT-REQ-036
  artifact: req
  operation: update
  target: docs/requirements/REQ-097.md
  target_area: "## 適用範囲"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-097"
    destination_selection_reason: "適用範囲節の archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-15"
  content: |
    ## 適用範囲

    - **対象**: third-party 成果物の包括定義と文書化（glossary、third-party Skill 管理 Design、README-INSTALL）、取得機構の一括実行面（共通原本側 Tool engine 領域内の agentdev-third-party CLI）、宣言ファイルの2候補解決、導入系2経路（scripts/install.ps1、scripts/self-sync.ps1）の drift 検知
    - **対象外**: 環境ツール（bun、git、gh、OpenCode）の検知・宣言・インストール支援、宣言の自動生成・自動取得（REQ-009-050 維持）、Provenance 履歴の拡張、package 形式の新たな検知（既存 textlint vendor 検知のまま）、複数 third-party Skill 運用への拡張（1エントリで機構を固める。2つ目以降は後続要件）
    - **制約**: REQ-009-046（導入系 network access 禁止）、REQ-009-050（導入系の取得不実施）、REQ-002-042〜044（third-party Skill の宣言・取得・配布契約）を維持する。Design「third-party-skill-management.md」の既存節は不変とする。Windows UTF-8 編集規律（per-line string replace、PowerShell リダイレクト禁止）を遵守する。ADF-COVERS 宣言行を編集時に保持する
- id: ACT-REQ-037
  artifact: req
  operation: update
  target: docs/requirements/REQ-097.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-097"
    destination_selection_reason: "要件行 (package-release-archive.ps1 への収録要否検証) を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-16"
  content: |
    | REQ-097-002 | 宣言された third-party Skill は consumer を含む全環境で導入済みであることを前提とすること。導入系スクリプト（install.ps1、self-sync.ps1 の2経路）は network access 禁止（REQ-009-046）と取得不実施（REQ-009-050）を維持したまま、宣言ファイルが解決できた環境において宣言と配置の drift（宣言済みで配置欠落）を検知した場合に ERROR 停止し取得手段を案内すること。宣言ファイルが解決できない環境は検査対象外として正常に扱うこと。drift 検知は2経路で同期して追加・維持すること |
- id: ACT-REQ-038
  artifact: req
  operation: update
  target: docs/requirements/REQ-099.md
  target_area: "## 要件"
  source_items: [AG-002, AG-003]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-099"
    destination_selection_reason: "REQ-099-039 の配置・除去単位の規定を Q1(a)/Q2(a) へ更新する。"
    observed_evidence: "adt.ts verify OK: w1-02"
  content: |
    | REQ-099-039 | スキルの入口投影 .agents/skills/ は、選択が空でない限り配置する共通配置とし、選択外のホストからも参照できることを許容すること。接続投影（.opencode/、.agents/agentdev/senpi、.agents/agentdev/codex、.agents/agentdev/antigravity）は選択されたホストごとに配置し、選択から外れたホストの接続投影を除去すること。.agents/agentdev/common は Senpi、Codex、Antigravity のいずれかが選択に残る限り保持し、Senpi を選択している場合は Senpi 接続モジュールの依存先として配置すること |
- id: ACT-REQ-039
  artifact: req
  operation: update
  target: docs/requirements/REQ-099.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-099"
    destination_selection_reason: "REQ-099-020 から archive 生成系を除去する。"
    observed_evidence: "adt.ts verify OK: w2-11"
  content: |
    | REQ-099-020 | installer・trusted-distribution-gate は共通原本構成（src/common/ とホスト接続領域）を前提として動作すること。配置・検査は、導入先で選択された OpenCode、Senpi、Codex、Antigravity の空でない組み合わせに応じて、同じ選択の意味で行うこと。旧 src/opencode 単一前提の収集定義・境界検査・投影対象を残さないこと |
- id: ACT-REQ-040
  artifact: req
  operation: update
  target: docs/requirements/REQ-099.md
  target_area: "## 要件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-099"
    destination_selection_reason: "REQ-099-042 を release projection と導入側の選択ごとの検証へ更新する。"
    observed_evidence: "adt.ts verify OK: w2-12"
  content: |
    | REQ-099-042 | release projection は OpenCode、Senpi、Codex、Antigravity の全エージェントの配布対象と接続モジュールを含むこと。Codex と Antigravity の配布対象には、command 本文、Skill 探索の共通 lib、agentdev_gh の engine と gh 用 runner、ホスト接続領域の adapter を含め、展開元と OpenCode の配置先に依存せず導入先で読み込めること。導入先では、選択したエージェントの集合ごとに、欠落、余分な配置、内容不一致を個別に検出すること |
- id: ACT-REQ-041
  artifact: req
  operation: update
  target: docs/requirements/REQ-099.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-099.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-02"
  content: |
    | REQ-099-040 | 選択の記録のない既存導入では、所有を確認できる配置から判定し、確定できない場合は明示選択を案内すること。記録に選択がある場合は記録を基準とし、配置からの推定で選択を置き換えないこと。記録が読めないまたは値が不正な場合は推定で上書きせず明示選択を求めて停止すること。所有を確認できない資産との衝突では当該資産を保持し、処理結果に衝突を示し、apply を正常終了させず、選択の記録を更新しないこと |
- id: ACT-REQ-042
  artifact: req
  operation: update
  target: docs/requirements/REQ-105.md
  target_area: "## 要件"
  source_items: [AG-010]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-105"
    destination_selection_reason: "REQ-105-011 を判定器の構造的事実の提供へ更新する。"
    observed_evidence: "adt.ts verify OK: w5-05"
  content: |
    | REQ-105-011 | 判定器は、対応宣言・検証資料の実在と対応の成立という構造的成立とその証拠一覧の提供だけを行い、確定を表す判定値（finalized、confirmed）を返さないこと。正式確定可否の意味判断はWorkflow側が所有し、確定状態の反映は各成果物種別の既存状態規則が定める正規の確定経路で実行すること。構造事実だけを根拠に確定済みと反映せず、権限外の状態変更を行わず、既存の一覧・索引との整合を維持すること |
- id: ACT-REQ-043
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-03"
  content: |
    | REQ-110-003 | 検討テーマの追加・具体化・分割・統合・廃止を、テーマ原本の初回形成の前後を問わず独立して実行できること。更新操作が初回形成に先行した後の初回形成は、既存のテーマ識別・手修正・未決事項を保存し、必要な参考候補だけを追加できること。テーマ原本・変更理由・旧新対応は別セッションから確認可能な形で再構成し、実質的な変更がない同一入力の再実行で不当な再編や変更報告を増やさないこと |
- id: ACT-REQ-044
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-04"
  content: |
    | REQ-110-010 | その時点で有効な工程全体の正規成果物群から、採用済み事項・必要な上流前提・未決事項を区別した一貫した閲覧像を再構成できること。閲覧用出力を第二の原本として管理しないこと |
- id: ACT-REQ-045
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-05"
  content: |
    | REQ-110-014 | テーマ一覧は現在有効なテーマ原本から導出し、別の更新可能な恒久原本を作らないこと。テーマと Issue・成果物の一対一対応を強制しないこと |
- id: ACT-REQ-046
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-06"
  content: |
    | REQ-110-038 | 受領・テーマ・未決を扱う工程系コマンドおよびワークフロースキルから、decision 成果物の役割（工程をまたぐ意思決定・未解決課題の管理・方式選択を記録する成果物であること）と基準の優先度（source-of-truth priority）への参照を辿れること |
- id: ACT-REQ-047
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-07"
  content: |
    | REQ-110-039 | decision の役割と基準の優先度への参照の参照先は実在確認できる原本に限定し、decision の定義本文を参照を追記する各所へ複製しないこと（原本の一元的維持）。「Decision を直接更新しない」規律と Decision の既存状態規則を変更せず、source-of-truth priority の順序自体を変更しないこと。新しい公開コマンド、文書、管理機構を追加しないこと |
- id: ACT-REQ-048
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 受け入れ条件対応"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-13"
  content: |
    ## 受け入れ条件対応

    本節が REQ-110 の検証義務番号（TS-001〜TS-014）の定義所在を所有し、要件ドラフトの消費後も番号、条件の定義所在、検証義務を一意に再構成できる（中央台帳・checker は新設しない）。完了済み Case 検証の実行記録は本節の対象外であり、本節は恒常的な検証手段との対応のみを保持する。要件行と恒常検証手段の対応関係の基準はリポジトリ top-level traceability/ 配下の sidecar 宣言であり、本節の対応表はその所在の解決先を提供する。

    | TS | 対象要件行 | 検証義務の所在（恒常検証手段と対応関係宣言先） |
    |---|---|---|
    | TS-001 | REQ-110-001、REQ-110-004、REQ-110-010、REQ-110-013、REQ-110-014 | phase 保存状態の保存・再構成の検証。恒常検証手段: repo-agentdev-integrity の phase_domain_state.test.ts。対応関係は traceability/agentdev-phase-domain-state.yaml の verification 宣言が所有する |
    | TS-002 | REQ-110-004、REQ-110-005、REQ-110-014、REQ-110-030、REQ-110-031、REQ-110-032 | テーマ原本の更新・旧新対応・テーマと採用状態の整合の検証。恒常検証手段: agentdev-phase-theme-collaboration の sections.test.ts。対応関係は traceability/agentdev-phase-theme-collaboration.yaml の verification 宣言が所有する |
    | TS-003 | REQ-110-006 | 検討入力の持出し確認の検証。恒常検証手段: agentdev-phase-theme-collaboration の handoff.test.ts。対応関係は同 sidecar の verification 宣言が所有する |
    | TS-004 | REQ-110-007、REQ-110-009、REQ-110-015、REQ-110-026、REQ-110-027 | 戻り入力の受理・部分反映・線形走査（O(n)）・複数受領の区別保存と再投入・内容変更の重複判定の検証。恒常検証手段: agentdev-phase-theme-collaboration の receive.test.ts。対応関係は同 sidecar の verification 宣言が所有する |
    | TS-005 | REQ-110-013、REQ-110-028、REQ-110-029 | 受領済み知見の再取得・受領日時の信頼性・由来と採用根拠の区別の検証。恒常検証手段: agentdev-phase-theme-collaboration の received.test.ts。対応関係は同 sidecar の verification 宣言が所有する |
    | TS-006 | REQ-110-002、REQ-110-011、REQ-110-012 | 初回テーマ形成・参考候補調整の検証。検証義務は phase-tasks-create の workflow skill と command の手順契約が所有し、対応関係は traceability/agentdev-workflow-phase-tasks-create.yaml の verification 宣言が所有する |
    | TS-007 | REQ-110-003 | テーマ更新操作の検証。検証義務は phase-tasks-create／phase-tasks-update の workflow skill と command の手順契約が所有し、対応関係は traceability/agentdev-workflow-phase-tasks-update.yaml の verification 宣言が所有する |
    | TS-008 | REQ-110-008、REQ-110-016、REQ-110-017、REQ-110-018、REQ-110-019、REQ-110-020、REQ-110-021 | 採用済み内容の増分反映・初回作成・直接採用・保存規則・再実行の検証。検証義務は phase-artifacts-update の workflow skill と command の手順契約が所有し、対応関係は traceability/agentdev-workflow-phase-artifacts-update.yaml の verification 宣言が所有する |
    | TS-009 | REQ-110-022、REQ-110-023、REQ-110-024、REQ-110-025 | 正規成果物の構造再編（分割・統合・項目移動）の検証。検証義務は phase-artifacts-update の workflow skill と command の手順契約が所有し、対応関係は traceability/agentdev-workflow-phase-artifacts-update.yaml の verification 宣言が所有する |
    | TS-010 | REQ-110-033 | 実装対象の確定における採用判断適用の検証。恒常検証手段: agentdev-workflow-case-run の adoption-basis-verification-anchors.test.ts（採用根拠照合の実行境界適用 anchor 型構造照合）。対応関係は traceability/agentdev-workflow-case-run.yaml の verification 宣言が所有する |
    | TS-011 | REQ-110-034、REQ-110-035、REQ-110-036、REQ-110-037 | 工程駆動系ワークフロー操作の完了報告の必須要素の検証。検証義務は完了報告の必須要素規則の単一の原本（工程駆動系の共通参照文書）が所有し、各 phase 系ワークフロースキル（agentdev-workflow-phase-artifacts-update、agentdev-workflow-phase-tasks-create、agentdev-workflow-phase-tasks-update、agentdev-workflow-phase-review、agentdev-workflow-phase-transition）と agentdev-phase-theme-collaboration、および対応する command 契約（src/common/commands/agentdev/phase-*.md）は対象範囲と呼出条件を保持して当該原本を参照することで本義務を満たす。対応関係は traceability/agentdev-workflow-phase-*.yaml 各ファイルおよび traceability/agentdev-phase-theme-collaboration.yaml の verification 宣言が所有する |
    | TS-012 | REQ-110-038、REQ-110-039 | decision の役割と基準の優先度への参照の検証。検証義務は decision の役割と基準の優先度への参照規則の単一の原本（工程駆動系の共通参照文書）が所有し、各工程系コマンドおよびワークフロースキル（対象ファイル群の正は traceability/agentdev-workflow-phase-*.yaml 各ファイルおよび traceability/agentdev-phase-theme-collaboration.yaml の対象宣言）は対象範囲と呼出条件を保持して当該原本を参照することで本義務を満たす。対応関係は traceability/agentdev-workflow-phase-*.yaml 各ファイルおよび traceability/agentdev-phase-theme-collaboration.yaml の verification 宣言が所有する |
    | TS-013 | REQ-110-040 | 直接採用の採否記録の保存先・証跡規律・領域契約文書からの発見可能性の検証。検証義務は agentdev-workflow-phase-artifacts-update の workflow skill と command の手順契約が所有し、対応関係は traceability/agentdev-workflow-phase-artifacts-update.yaml の verification 宣言が所有する |
    | TS-014 | REQ-110-041 | 領域契約文書の配布テンプレート実体化・非破壊・工程駆動未使用リポジトリの扱いの検証。検証義務は工程系ワークフロースキル（agentdev-workflow-phase-tasks-create、agentdev-workflow-phase-tasks-update、agentdev-workflow-phase-artifacts-update）と対応する command 契約（src/common/commands/agentdev/phase-*.md）の手順契約が所有し、対応関係は traceability/agentdev-workflow-phase-*.yaml 各ファイルの verification 宣言が所有する |
- id: ACT-REQ-049
  artifact: req
  operation: update
  target: docs/requirements/REQ-110.md
  target_area: "## 適用範囲"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-110.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-14"
  content: |
    ## 適用範囲

    - **対象**: 取組・対象版・現在工程の特定と再開、上流不存在時の参考テーマ形成、テーマ原本の独立更新と未決事項の引継ぎ、外部検討の持出し確認と戻り受理・採用、受領記録の識別と信頼性（複数受領の区別、再投入・内容変更の判定、受領日時、由来と採用根拠の区別）、テーマと採用状態の整合、正規成果物への反映（既存成果物への増分更新、正規成果物の初回作成、利用者の直接採用、構造再編〔分割・統合・項目移動〕）と部分反映、工程全体像の再構成、帰納的候補調整、外部AI戻り入力の非機能受け入れ条件、実装対象の確定および実装の進行における採用判断の適用
    - **対象外**: 工程全体の完了認定、検討深度・網羅範囲の自動採点、全未知要求の発見保証、全会話記録・会話URLの保存、外部AIへの自動送信、第二の正規原本、テーマと Issue の一対一必須対応、未知の秘密情報の完全自動発見、独立したテーマ履歴DB・深度採点器・作業分解管理制度の新設、専用の再編コマンド・再編モードの新設、全案件への恒久的な旧新対応表の保存義務、独立した識別子履歴データベース・受領履歴データベースの新設
    - 対象へ追記: 工程駆動系ワークフロー操作の完了報告の必須要素（保存先の一覧、機械検査の結果、未完了の内部処理の有無、採用範囲と未決事項の重なり、検討方向の差し替えに伴う旧前提の行き先）と機械検査の合格の位置づけの明示
    - 対象外へ追記: 停滞の検知・自動回復の実行基盤側への組み込み（実行基盤側の責務）、検証の権威の序列および監督再検証の要求条件の列挙（監督側の運用知識として ADF の操作契約に入れない）、新しい公開コマンド・恒久的な台帳・報告様式の新設
    - 対象へ追記: 受領・テーマ・未決を扱う工程系コマンド・ワークフロースキルからの decision 成果物の役割と基準の優先度（source-of-truth priority）への参照の追記
    - 対象外へ追記: decision 成果物のライフサイクルの再設計、導入先プロジェクトの AGENTS.md への docs 構造・decision 説明の必須化、source-of-truth priority の順序自体の変更
    - 対象へ追記: 直接採用の採否記録の保存先契約とその領域契約文書からの発見可能性、工程領域の領域契約文書の配布テンプレート実体化
- id: ACT-REQ-050
  artifact: req
  operation: update
  target: docs/requirements/REQ-111.md
  target_area: "## 要件"
  source_items: [AG-018]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-111"
    destination_selection_reason: "REQ-111-021 へ対象取組・対象版の識別と照合列挙の絞り込みを追記する。"
    observed_evidence: "adt.ts verify OK: w10-02"
  content: |
    | REQ-111-021 | 遷移記録は対象取組と対象版を必須で識別すること。同一識別キーで対象範囲・遷移元・遷移先が一致する要求の再実行は、成立済み遷移の復元として一度だけ扱うこと。復元の照合で列挙する既存記録は対象版を含めて絞り込み、対象版が異なる記録を復元対象に混入させないこと。同一識別キーで対象範囲・遷移元・遷移先のいずれかが異なる要求は、既存の成立済み遷移として復元せず、成立済み遷移の記録を上書き・置換せず、不一致を報告して当該要求の記録を保存しないこと |
- id: ACT-REQ-051
  artifact: req
  operation: update
  target: docs/requirements/REQ-111.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-111.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-08"
  content: |
    | REQ-111-020 | 終端の遷移後、当該工程の工程駆動の保存状態（テーマ原本、識別状態、遷移記録）は参照専用として保持されること。参照専用の保持は、完了済み過去工程の正規改訂（REQ-111-008）と変更駆動経路による作業を妨げないこと |
- id: ACT-REQ-052
  artifact: req
  operation: update
  target: docs/requirements/REQ-111.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-111.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-09"
  content: |
    | REQ-111-032 | 双方向の再利用の検証は、工程駆動で形成した正規成果物の変更駆動による改訂と再利用、および逆方向の代表事例を正規利用経路で実行し、正規成果物・操作結果・Git 履歴で確認すること。採用判断の原本と保存・確定経路の所有境界が維持されていることを照合すること |
- id: ACT-REQ-053
  artifact: req
  operation: update
  target: docs/requirements/REQ-123.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-123.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-10"
  content: |
    | REQ-123-003 | 50KBを超える巨大設計書3件をスリム化すること（ハブ化と重複排除）。docs/designs/foundations/system.md（目標15〜20KB）は operating-model・responsibility-boundaries・runtime-execution-model・durable-state-and-recovery の各 Design に既述の詳細仕様を重複排除して明示的な相対リンクへ置換し、システム全体像・主要コンポーネント境界・不変条件サマリー・基礎設計書へのナビゲーション表を残すこと。docs/designs/foundations/document-model.md（目標15〜20KB）は document-type-responsibilities・artifact-contracts との重複を洗い出し、種別ごとの個別仕様を responsibilities/ 側へ片寄せ（欠けている必須仕様があれば移管してから削除）し、全ドキュメント共通のフロントマター規約・ライフサイクル状態遷移・ディレクトリ配置原則・原本と投影の原則を残すこと。docs/designs/local/runtime-package-boundary.md（目標15KB前後）は 第1フェーズで簡素化した実態に合わせて廃止したパーサ詳細と敵対的回避のエッジケース記述を削除し、docs/designs/integrity/distribution-boundary.md との責務重複を解消し（帰属は DEC-014 と同 Design の帰属節による）、配布パッケージの物理構造・同梱許可/禁止パス規則・インストール境界契約のみを残すこと。文書契約（IR-070/067/044/062/064）を遵守し、見出し削除・統合に伴う節参照・リンク切れを grep と検査器で確認・修正すること。移管が必要な必須仕様は移管完了後に削除すること | system.md・document-model.md が各15〜20KB、runtime-package-boundary.md が15KB前後であること。check_knowledge_docs.ts と cli.ts が PASS し、IR-070/067/044/062/064 遵守と参照リンク切れなし（grep・検査器確認）が成立すること | TS-003 |
- id: ACT-REQ-054
  artifact: req
  operation: update
  target: docs/requirements/REQ-123.md
  target_area: "## 目的"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-123.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-15"
  content: |
    ## 目的

    単一の領域・単一ファイルへの肥大化——配布境界ゲート70ファイル、traceability 試験14ファイル、50KB超の設計書3件、60KB超のスクリプト——を解消し、AIエージェントと人間の認知負荷（コンテキスト消費）を最小化する。準拠原則は DEC-067（仮説に基づく既存統制変更原則）・IR-075（単一ファイルの肥大化防止）。仮説: 撤去対象の敵対的バイパス検知・過剰な試験・重複記述は構造的冗長であり、外部契約（IR-058/IR-059 の実行契約・CLI 引数・配布境界検査の基本機能）を維持したまま削減しても実運用の不変条件は保たれる。問題が判明した場合は Git 履歴から旧実装を復元してロールバックする。削減の事実は結果として確認できるが、処理時間・品質・自律性への効果は未測定のため立証済みと扱わない（DEC-067 決定3）。Phase 1・4 の領域は削除済み REQ-122（Git 履歴参照）、Phase 2・3 の検査体系は REQ-117 を正規アンカーとする。検証資産の原本は src/common/skills/repo-agentdev-integrity/（.opencode/ 側は投影）。開始条件は git status がクリーンであり基準コミット（a0c0384）時点で既存試験が PASS することであり、開始時 HEAD が基準コミットから進んでいる場合は差分と対象ファイルの重なりを確認し、重なる場合は実行を開始せず監督へ停止報告する。
- id: ACT-REQ-055
  artifact: req
  operation: update
  target: docs/requirements/REQ-124.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-124.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-11"
  content: |
    | REQ-124-004 | 文書種別・配置モデル系基盤 Design を現行原本へ現行化すること（原本配置・Custom Tool 原本パス・scripts 名の現行化・幽霊所有者 textlint-quality-runtime の付け替え・完了済み移行の現在時制化・空見出しと計画残骸と固定件数記述の除去） | 旧パス・旧スクリプト名・幽霊所有者が修正対象集合で 0 件となること | TS-004 |
- id: ACT-REQ-056
  artifact: req
  operation: update
  target: docs/requirements/REQ-124.md
  target_area: "## 要件"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "REQ-124.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-12"
  content: |
    | REQ-124-007 | docs 入口・guides 層を現行化すること（docs/README.md 索引5行補完と authoring 所有者記述の原本整合・guides の無リンク再述へのリンク付与または縮約・履歴叙述の正規記録箇所への参照導線置換・PR セクション名のテンプレート実見出しへの統合・guides の権限語表記修正） | 索引欠落5行が補完され原本との乖離記述が 0 件となること | TS-007 |
- id: ACT-DECISION-001
  artifact: decision
  operation: update
  target: docs/decisions/DEC-012.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-012.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-006
        reason: 本 Decision 本文が宣言する関連（file-kind から workflow/capability responsibility への再編における前提）であり、frontmatter 上の関係宣言が欠けていた既存不整合の解消
      - type: relates-to
        target: DEC-073
        reason: Project Extensions を標準プロセス置換ではなく semantic extension point とする決定(2) をもって本 Decision の再編方針が v4 で拡張されたことを示す関連
- id: ACT-DECISION-002
  artifact: decision
  operation: update
  target: docs/decisions/DEC-019.md
  target_area: "## 関連する決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-019.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-01"
  content: |
    ## 関連する決定

    - DEC-073: 実行基盤との責務境界を定める。標準 API への委譲は、ADF 固有処理か一般処理かで判定する。
- id: ACT-DECISION-003
  artifact: decision
  operation: update
  target: docs/decisions/DEC-022.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-022.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-02"
  content: |
    ## 決定

    1. 実行定義層の正規所有モデルを9層として確立する。Command（利用者向け入口、引数の受理、
       Workflow Skill への委譲宣言）、Workflow Skill（入出力契約、確認境界、工程、分岐、状態遷移、
       再開、停止、Capability Skill の組合せ、副作用の実行順序）、Capability Skill（再利用可能な意味規則、判断、
       分類、方針）、Reference（説明、背景、例。正規契約は非所有）、Script（決定的な解析、変換、検証、生成）、
       Custom Tool（Git / GitHub 等への構造化された副作用操作）、Plugin / Hook（実行前禁止・強制）、
       Template（固定的な成果物形状）、REQ / Design（規範および設計契約）。
       Command は workflow の工程一覧、STEP、内部順序、公開順序の要約を正規所有しない。全18組を同一モデルで正規化する。
    2. 型から継承可能な標準契約を個別成果物へ再掲せず、個別成果物は固有の契約、差分、例外、正規所有者への
       名レベル参照のみを記述する。同一規範の複数正規所有を禁止し、独立利用上不可欠な場合のみ4条件を満たす
       非規範的最小表現を許容する。
    3. 決定的処理は性質に応じた正規配置（Script / Custom Tool / Plugin・Hook / Skill / Template）へ移管し、
       実装手順を配布物 Markdown に残存させない。
    4. GitHub/Git I/O を Custom Tool へ完全移管する。agentdev-gh-cli スキルは I/O 正規経路としての役割を終える。
       操作契約は Design が所有し、VERIFY は Tool 内実装、環境依存の実装詳細は Tool 内部に隠蔽する。
       ローカル版は同一操作契約で実装を差し替える（DEC-004 の差替原則を維持し、境界成果物の種別を
       スキルから Custom Tool へ変更する）。
    5. Plugin / Hook は実行前の拒否・強制を担う強制軸であり（DEC-014 系）、正規経路の迂回防止に使用する。
       Tool / Hook は実行機構であり、副作用の実行権限の所有者（REQ-003）を変更しない。
    6. 強制境界を担う Tool / Hook は、安全性を確認できない場合（設定解釈不能、パス解決不能、強制処理の異常終了、
       必須検証未了）に対象副作用を実行せず成功扱いとしない（fail-closed）。副作用操作を担う Tool は検証成功のみ
       成功を返す。補助能力はその契約で代替手段と継続可否を定義できる。
    7. Gxx 連番制度（G01 起点・欠番なし・変換対照表）を廃止する。既存 Gxx は性質ごとの正規所有先へ移管し、
       横断参照・検査・強制される共通ポリシーのみ意味に基づく安定識別子を持つ。Command 固有の利用者向け境界には
       ID を付与しない。既存 Gxx との一対一変換は行わず、後方互換層を設けない。
    8. 構造化された副作用操作は Custom Tool に接続する。
       Plugin / Hook は決定論的処理の接続点ではなく実行前強制の軸として本 Decision が位置付ける。
       3層配布モデル（DEC-076）と実行機構層（Script、Custom Tool、Plugin/Hook）と正規文書層（REQ/Design）は
       軸が異なり、DEC-076 の3層分化・1:N 分割は維持される。
    9. 配布種別に custom tool、plugin/hook を加え、ADF 汎用機能を配布対象、自己開発固有の検査・強制を repo-local
       とする。scripts/ 直下の公開入口は従来どおり2本に固定する（DEC-021、REQ-050 維持）。
- id: ACT-DECISION-004
  artifact: decision
  operation: update
  target: docs/decisions/DEC-022.md
  target_area: "## 関連する決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-022.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-03"
  content: |
    ## 関連する決定

    - DEC-001: relates-to（決定4 の7条件立証を本 Decision が満たす。hard governance の追加は fail-closed 強制と
      意味識別子検査で、Gxx 制度の削除と相殺される）
    - DEC-004: relates-to（差替可能な I/O 境界の原則を維持したまま、境界成果物の種別をスキルから Custom Tool へ変更）
    - DEC-076: relates-to（3層分化・1:N 分割を維持したまま、実行機構層と正規文書層を加えて9層モデルへ拡張。supersede しない）
    - DEC-014: relates-to（Plugin / Hook による実行時強制は多層 enforcement の適用対象拡張）
    - DEC-016: relates-to（導入系スクリプトの副作用ゼロ原則と同型の安全原理として fail-closed を位置付ける）
    - DEC-021: relates-to（scripts 公開入口2本固定を維持したまま Tool/Plugin を配布種別に加える）
- id: ACT-DECISION-005
  artifact: decision
  operation: update
  target: docs/decisions/DEC-032.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-032.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-04"
  content: |
    ## 決定

    ADF の責務を (1) ADF Runtime（durable state、resume/recovery、authority/side-effect control、idempotency/concurrency、deterministic execution、adapter execution）、(2) ADF Standard Operating Model（requirements-driven lifecycle、文書意味、work_type/scale/Epic/Wave、Case lifecycle、Quality/Verification/Evidence/Gate、Intake/Learning/Backlog loop、協業境界、bootstrap/migration/self-hosting の標準境界）、(3) Project Model（当該 Project の REQ、accepted Decision、current Design、policy、Knowledge、Backlog、extension、operating state）の三層に分離する。

    Project Contract を単一巨大文書ではなく、AI が新規 session から現在契約を再構成できる論理的情報集合とし、各要素に canonical owner・更新契機・寿命を定義する。再構成要素は少なくとも purpose/goals/non-goals、REQ、accepted Decision、accepted/current Design、architecture invariants、project policy、quality/evidence policy、reusable Knowledge、current development direction、active work とする。

    情報寿命を 8 種（ADF lifetime、Project lifetime、Architecture lifetime、Requirement lifetime、Change/Case lifetime、Runtime lifetime、reusable Knowledge、未評価 Observation）で区別し、各寿命について適切な artifact 種別、canonical owner、昇格条件を定義する。Learning/Observation が無条件に REQ へ昇格しない昇格条件を定義する。

    実行境界は DEC-073、永続状態は DEC-038、副作用権限は DEC-039 が定める。
- id: ACT-DECISION-006
  artifact: decision
  operation: update
  target: docs/decisions/DEC-032.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-032.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-073
        reason: 決定論的実行中核の責務分界の三層モデルへの一般化
- id: ACT-DECISION-007
  artifact: decision
  operation: update
  target: docs/decisions/DEC-039.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-039.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-05"
  content: |
    ## 決定

    既存 Decision との差分として次を決定する。

    (1) 副作用を 4 分類（repo 内ファイル / GitHub Issue・PR・comment / remote branch・tag / repo 外）し、各分類の実行権限を分類単位ではなく「対象 × 操作 × 寿命」の格子で決める。tag は lifecycle role 別（baseline anchor / release / rc）に権威を定め、remote branch 削除は自 Case が作成した branch に限定し、既存 release tag は移動しない。repo 外操作（DB migration 実行、deploy/apply、クラウドリソース操作、外部SaaS 設定変更、課金、権限、認証情報、repo 外実データ操作、通知送信）は自走対象外とする。

    (2) 競合する共有書き込みの直列化単位を 5 種とする。merge/push: リポジトリ単位。Epic Issue 本文: per-Epic 単一書き手。採番割当: グローバル（AUTOGEN とは別単位）。AUTOGEN 索引再生成: グローバル。worktree/git index: worktree 単位の隔離または直列化。局所直列化原則（当該競合と無関係な対象の並列を妨げない）を維持する。直列化の実行機構の所有は Tool 契約・実装段階が担い、本 Decision は単位の定義と原則を所有する。

    (3) 成果物作成操作は並行安全な冪等経路を要件とする。安定キー付き作列または作成経路の直列化のいずれかにより、検出→作成の競合（TOCTOU）による二重作成を防止する。verify-only closure の SSoT コメントヘッダ規約（DEL-{N}-{n} 形式）は現行の事実上の冪等キーとして位置づける。

    (4) 直列化違反・競合書き込みの検出時は、権威優先での解消または停止とし、意味的な自動マージを行わない。

    (5) 状態遷移 predicate 評価・冪等キー照合・依存解決・Wave scheduling の決定的所有は DEC-048 の決定的処理分類に従い、本 Decision は再列挙しない。意味判断（閉じた意味評価・開いた推論。要件解釈、block 判定等）は Skill が所有する。

    (6) 書き込み経路の統制点（Custom Tool、書込み guard）は fail-closed とし、助言的統合（検査・診断系）のみ fail-open を許す。

    (7) adapter execution の境界は DEC-073（Harness/Backend adapter 境界）が所有し、本 Decision は副作用分類経由で接続する。

    差し替え可能な I/O 境界は DEC-004 に従う。
- id: ACT-DECISION-008
  artifact: decision
  operation: update
  target: docs/decisions/DEC-039.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-039.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-032
        reason: 三層責務モデルの Runtime 層における authority・副作用統制
      - type: relates-to
        target: DEC-004
        reason: I/O 境界操作の副作用 4 分類への整理
      - type: relates-to
        target: DEC-073
        reason: adapter execution の境界（決定(7)。Harness/Backend adapter 境界）の所有先。責務境界と副作用分類の接続
      - type: relates-to
        target: DEC-048
        reason: 決定(5) の参照先（判断方法3分類の正典は DEC-048）の再指定。判断確定権限と副作用実行権限の分離（DEC-048 決定(4)、本 Decision が副作用統制を維持）
      - type: relates-to
        target: DEC-020
        reason: Issue 共通管理単位の直列化単位への整理
- id: ACT-DECISION-009
  artifact: decision
  operation: update
  target: docs/decisions/DEC-042.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-042.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-06"
  content: |
    ## 決定

    1. **並列必須と逐次完了禁止**: 各 orchestration stage は stage 内最大並列を維持する。実行環境由来の障害を理由とする同時1件の同期逐次実行（順次フォールバック）への切替を禁止する。並列起動が1件も成立しない場合は停止理由「並列起動不能」（原因断定を含まない）と再開可能性を報告して停止する。
    2. **停止と staggered 反復再開モデル**: 再開時は durable state 照合により未完了対象のみを特定し、起動間隔契約に従う staggered background fan-out で並列再委譲する。反復に回数上限を設けない（設計意図）。停止報告には起動試行履歴（試行回数、起動成立数、最終成功起動時刻）を含め、操作者の再試行判断を支援する。
    3. **弁別基準**: 並列起動不能（orchestration レベル）は当該 stage の起動可能対象集合に背景起動が1件も成立しない場合に限る。個別対象の起動失敗は delegation-unavailable として集約し、二重分類しない。一部起動成立時は部分継続原則（REQ-034-014、REQ-034-025）に従い稼働中対象と起動可能残対象の継続を妨げない。
    4. **再委譲の確定条件**: background 再委譲の起動失敗継続時は Design の再試行計上契約に基づき delegation-unavailable へ確定する（fixed bound を要件へ固定しない）。
    5. **適用対象外**: 必須依存・Wave 間・共有書き込み・単一書き手・実行安全上限による局所直列化、共有 active Issue task 枠の空き状況による可変並列度、コンフリクト解消 Level 2 再委譲（REQ-034-030）、bg task 破棄回復の親ループ代行（REQ-034-029）、親判断解決による下位 command の resume（REQ-034-032）。
    6. **手段非固定**: staggered background fan-out は方針の規定であり、起動 API・実行基盤固有の並列化手段の固定ではない（REQ-034-036、DEC-075 決定3 と整合）。
- id: ACT-DECISION-010
  artifact: decision
  operation: update
  target: docs/decisions/DEC-042.md
  target_area: "## 関連する決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-042.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-07"
  content: |
    ## 関連する決定

    - DEC-075（Wave 構成純度と実行並列上限の単一所有）: relates-to
    - DEC-039（ADF v4 authority・副作用統制と冪等・並行性モデル）: relates-to
- id: ACT-DECISION-011
  artifact: decision
  operation: update
  target: docs/decisions/DEC-042.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-042.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-075
        reason: Wave 構成純度と実行並列上限の単一所有（共有 active Issue task 枠・起動間隔契約の単一所有。本 Decision はその下での並列必須・フォールバック禁止の運用モデル）
      - type: relates-to
        target: DEC-039
        reason: ADF v4 authority・副作用統制と冪等・並行性モデル（本 Decision はその下で適用される具体の並列性運用決定）
- id: ACT-DECISION-012
  artifact: decision
  operation: update
  target: docs/decisions/DEC-047.md
  target_area: "## 決定"
  source_items: [AG-004]
  classification:
    change_nature: "direct_revision"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-047.md"
    destination_selection_reason: "専用 ZIP 廃止に伴う用語の追従 (release archive → 公開対象版)。決定内容は不変。"
    observed_evidence: "adt.ts verify OK: w6c-01"
  content: |
    ## 決定

    1. agentdev-textlint-guard plugin の third-party 依存実体（vendor/textlint-engine.bundle.json、vendor/kuromoji-dict/）を git 管理と全配布経路から除外し、版固定情報（package.json + bun.lock）のみ配布する。
    2. 依存実体は利用者による導入時再生成（bun install と bun run build:engine）で構築する。導入系スクリプトは欠落検知と fail-closed 案内のみを行い、生成もネットワーク取得も行わない。DEC-016 の禁止対象は導入系スクリプトであり、利用者実行の依存解決手順（導入時のネットワーク取得を含む）はその適用対象外であることを明示する。
    3. Plugin の書込み前検査と単独実行できる最終検査は、同じ textlint 基盤と規則を使う。ADF は標準規則・実行・配布の接続、プロジェクトは固有用語を所有する。意味品質と成果物整合性は表層検査から独立させる。ADF 本体リポジトリでは表層品質の自動検査に接続せず、整合性検査には DEC-065 を適用する。
    4. 再配布ライセンス是正（バンドル内ライセンス文書不在の解消）と、依存とライセンス種別を宣言する THIRD-PARTY-NOTICES による通知保持を配布モデルの一部とする。公開対象版（release projection）は依存実体を含まず、通知文書を同梱する。
    5. 現行文書と配布物の対象 Markdown では、誤検出を確認した決定的な拒否規則に限り、書込み前と完了前に違反を拒否する。助言や意味診断は停止条件にしない。拒否規則には DEC-001 の追加条件を適用し、裏付けがなければ昇格させない。誤検出の増加、API の変化、同等保証への統合が可能になった場合は再評価する。正式初期判定後の緩和で既知違反を合格扱いしない。監査・実行の記録は対象外とする。
- id: ACT-DECISION-013
  artifact: decision
  operation: update
  target: docs/decisions/DEC-048.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-048.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-08"
  content: |
    ## 決定

    既存 Decision との差分として次を決定する。

    (1) ADFの判断方法を3分類（決定的処理: 入力と確定済み規則から一意に導出できる処理／
    閉じた意味評価: 必要な事実、判断基準、結果空間を評価前に限定でき、その入力だけで判断
    可能な意味判断で、評価入力の構成に別の未解決意味判断を隠さない／開いた推論: 結果空間を
    事前に完全には限定できない推論）として採用する。3分類を難易度順の段階構造としない。
    これにより判断方法の分類は「deterministic 処理／semantic 判断」の二分法に代えて判断方法3分類による。

    (2) 判断結果を確定してよい主体の区分を判断方法から独立した軸として採用する（正規契約
    からの導出／委譲された裁量／人間に留保された判断）。判断の難易度、モデルの自己申告に
    よる確信度、評価器間の不一致、fail・partial・blocked 等の結果状態、意味判断であること、
    一意解でないことを人間判断の根拠としない。人間に留保する判断は、新しい目的、価値、
    優先順位、対象範囲、外部契約、受け入れ条件、恒久規範、または既存正規契約だけでは解決
    不能な規範間の優先関係を確定する必要がある場合に限定する。

    (3) 具体的な正規判断の所有は各ワークフローが局所的に維持する。判断ごとに正規所有者、
    証拠提供主体、補助評価・助言主体、最終確定主体を必要に応じて区別する。横断判断ルーター、
    共通判断台帳、評価器の動的振り分け等の中央判断機構を新設しない。adversarial-review 等
    の補助推論は最終確定権限を自動的に取得しない。

    (4) 判断内容を自律確定できることと、確定結果に基づく副作用を自動実行できることを別
    契約として扱う。判断の自律化によって既存の明示的な破壊操作承認や安全境界を迂回しない。
    副作用実行権限・並行性・冪等性の所有は DEC-039 が維持する。

    (5) 失敗・停止理由を結果状態だけではなく8原因（実装不具合、証拠不足、外部依存障害、
    運用上の前提不足、上流成果物の投影・整合不備、正規情報源間の解決可能な不一致、正規情報源
    間の未解決規範矛盾、人間に留保された新しい判断）で区別し、原因に応じた処理（自動回復、
    再試行、証拠再取得、正規所有工程への差し戻し、手動による運用上の介入、人間の権限判断）
    を使い分ける。既存の結果状態を追加しない。

    (6) 閉じた意味評価を ADF の判断能力として定義し、特定評価器固有の質問型、確信度、確率
    形式、評価器名を ADF の恒久契約に必要以上に含めない。複数評価器
    の同時使用、動的切替、自動代替、合議を先行導入しない。個別評価器の実力・安定性・実観測を
    根拠とする最終確定主体の変更は別途実測（T2）を経て判断する。

    (7) Harness/Backend adapter 境界および Project Extensions の semantic extension point
    としての位置づけは DEC-073 が維持する。本 Decision の
    置換対象は決定(1) の判断二分法に限る。
- id: ACT-DECISION-014
  artifact: decision
  operation: update
  target: docs/decisions/DEC-048.md
  target_area: "## 結果、影響"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-048.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-09"
  content: |
    ## 結果、影響

    各ワークフローが個別に保持する判断規則（個別 HITL 規則、一意性中心の自律確定規則、状態
    だけに基づく人間判断規則、評価器固有語彙の上位露出、重複判断層）が少数の共通原則へ統合
    され、ADF全体の判断契約が単純化される。判断方法の分類を引用する正典は本 Decision の
    分類へ参照を更新する。詳細な判別基準・判定表は foundations/responsibility-boundaries
    Design が集約所有し、要件水準の原則は REQ-096 が所有する。
- id: ACT-DECISION-015
  artifact: decision
  operation: update
  target: docs/decisions/DEC-048.md
  target_area: "## 関連する決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-048.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-10"
  content: |
    ## 関連する決定

    関係は frontmatter relations フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。
    本 Decision は判断方法の分類を所有し、責務境界（semantic contract と実行機構の分離）と
    adapter 追加契機は DEC-073 が所有する（relates-to）。
- id: ACT-DECISION-016
  artifact: decision
  operation: update
  target: docs/decisions/DEC-048.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-048.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-073
        reason: "判断方法3分類は本 Decision が、責務境界（semantic contract と実行機構の分離）と adapter 追加契機は DEC-073 が所有する"
      - type: relates-to
        target: DEC-039
        reason: "判断確定権限と副作用実行権限の分離（決定(4)）。副作用統制の所有は DEC-039 が維持"
      - type: relates-to
        target: DEC-008
        reason: "限定的な親判断解決の境界と新モデルの確定権限分類の整合"
- id: ACT-DECISION-017
  artifact: decision
  operation: update
  target: docs/decisions/DEC-049.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-049.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-11"
  content: |
    ## 決定

    既存 Decision との差分として次を決定する。

    (1) 業務・安全・品質契約の原本を host 非依存の共通原本領域 src/common/ へ集約し、src/opencode/ と src/senpi/ をホスト別接続領域（公開入口、Tool 登録、plugin/hook または extension、引数・結果・実行 context の変換）とする。ホスト別コピーの業務手順を独立編集する構造を持たない。

    (2) OpenCode を first-class reference harness として維持する。Senpi 接続の追加は DEC-073 の「別 Harness/Backend が必要になった時点で adapter を追加」の適用である。OmOのバージョンだけでホストを推測しない。

    (3) installer は単一公開入口と check/dry-run/apply を維持し、配置対象（OpenCodeのみ、Senpiのみ、両方）を選択可能にする。新規導入は両方を推奨し、既存導入の更新は現在の配置対象を維持する。scripts 公開入口の2本固定（DEC-021）と導入系スクリプトの副作用ゼロ原則（DEC-016）は維持する。

    (4) バックエンド選択（GitHub、ローカルIssue）とホスト選択を独立した軸とする。操作契約の接続境界は Custom Tool 操作契約（GhRunner 型）に限定し、バックエンド抽象層と GitHub 互換ローカルサーバを導入しない（REQ-009-035 維持、差し替え可能な I/O 境界は DEC-004 維持）。

    (5) クロスホスト排他機構、実行中台帳、起動拒否機構を新設しない。同一 Case を両ホストで同時処理しないこと、切替前の旧実行停止と永続状態確認はユーザーの運用責任とする。生きた session や task の別ホストへの移送は行わない。
- id: ACT-DECISION-018
  artifact: decision
  operation: update
  target: docs/decisions/DEC-049.md
  target_area: "## 関連する決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-049.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-12"
  content: |
    ## 関連する決定

    関係は frontmatter relations フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。本 Decision は Harness/Backend adapter 境界（DEC-073）のうち配備形態（原本配置・投影モデル）を所有する。責務境界・adapter 追加契機・Project Extensions の位置づけは DEC-073 が所有する。
- id: ACT-DECISION-019
  artifact: decision
  operation: update
  target: docs/decisions/DEC-049.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-049.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    supersede_note を次の内容へ付け替える: 決定(3) の配置選択肢の範囲と、新規導入・更新時の選択の既定は DEC-069 と DEC-077 が部分置換する。決定(3) の installer の単一公開入口と実行モード、ならびに決定(1)(2)(4)(5) は維持する。決定(3) が引用する scripts 公開入口の本数は DEC-021 の後継 Decision が定める。
    relations:
      - type: relates-to
        target: DEC-073
        reason: 配備形態（共通原本とホスト接続領域の配置・投影モデル）は本 Decision が所有する。責務境界（semantic contract と実行機構の分離）、adapter 追加契機、Project Extensions の位置づけは DEC-073 が所有する
      - type: relates-to
        target: DEC-077
        reason: 決定(3) の配置選択肢の範囲と、新規導入・更新時の選択の既定は DEC-077 が所有する。決定(3) の installer の単一公開入口と実行モード、ならびに決定(1)(2)(4)(5) は本 Decision が維持する
      - type: relates-to
        target: DEC-021
        reason: scripts 公開入口の2本固定（決定(3)）は維持し、本 Decision は変更しない
      - type: relates-to
        target: DEC-016
        reason: 導入系スクリプトの副作用ゼロ原則（決定(3)）は維持し、本 Decision は変更しない
      - type: relates-to
        target: DEC-004
        reason: 差し替え可能な I/O 境界（決定(4)）は維持し、本 Decision は変更しない
      - type: relates-to
        target: DEC-048
        reason: 判断方法3分類の正典は DEC-048 が所有し、本 Decision が所有する配備形態は DEC-048 の所有範囲と重ならない
- id: ACT-DECISION-020
  artifact: decision
  operation: update
  target: docs/decisions/DEC-051.md
  target_area: "## 背景"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-051.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-13"
  content: |
    ## 背景

    過去 72 時間（2026-10-02〜05）の OpenCode 実測（268 セッション、19,428 ツール呼び出し）で、case-open（平均 29 分・31 実施）、case-ready（平均 21 分・20 実施）、case-close（平均 27 分・30 実施）の所要の大半が LLM 推論ターンであり、機械的に確定した手順を LLM が bash コマンド 1 個ずつとして生成・実行している構造が主因である（RU-0162 の合意、2026-10-05）。加えて stage 3 の Wave 障壁により、依存充足済みの子 Issue が前 Wave の収束待ちで遊休する。当時の Wave 収束前提は次 Wave 開始に Wave 収束と依存充足の両方を要求しており、この収束前提が遊休の直接原因である。
- id: ACT-DECISION-021
  artifact: decision
  operation: update
  target: docs/decisions/DEC-051.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-051.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-14"
  content: |
    ## 決定

    1. **依存充足ゲート単独条件化**: 子 Issue の開始条件は当該子 Issue に必要な全ての意味的依存条件の充足（必要な統合・マージの完了を含む）のみとし、Wave 収束（全子 Issue の実行結果確定）を後続の子 Issue 開始の前提としない（完了即次投入のスロット型キュー）。
    2. **Wave 構成の記録単位化**: Wave 構成は意味的依存 DAG から決定的に導出される実行構成の記録単位として維持する（DEC-075 決定1 の構成純度は維持）。依存充足の判定は wave-gate の依存充足ゲート純関数を再利用し、判定ロジックを新規作成しない。
    3. **実行上限・排他の維持**: 共有 active Issue task 枠（上限の数値は case-auto Design が所有）と依存関係のある Definition merge の排他は維持する（DEC-075 決定2/3、DEC-042 と整合）。
    4. **依存充足判定の区別の維持**: blocked、failed、delegation-unavailable は依存充足とはみなさない。
- id: ACT-DECISION-022
  artifact: decision
  operation: update
  target: docs/decisions/DEC-051.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-051.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-075
        reason: 子 Issue の開始条件（依存充足ゲート）と stage 3 の投入制御は本 Decision が、Wave 構成純度と実行並列上限の単一所有は DEC-075 が所有する
      - type: relates-to
        target: DEC-042
        reason: スロット型キューは stage 3 の最大並列維持（並列必須・順次フォールバック禁止）を支援する進行モデル
- id: ACT-DECISION-023
  artifact: decision
  operation: update
  target: docs/decisions/DEC-053.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-053.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-001
        reason: 共通の工程責務と実装方式を分離する
      - type: relates-to
        target: DEC-032
        reason: 三層モデルと Project Contract 論理ビューは維持する。プロジェクトの採用する工程・成果物規約は Project Contract の再構成要素の一部として扱う
      - type: relates-to
        target: DEC-074
        reason: 設計役割の充填成果物の拡張（独立 Design 文書の一律必須化の撤廃）。標準関係構造は DEC-054 が所有する
- id: ACT-DECISION-024
  artifact: decision
  operation: update
  target: docs/decisions/DEC-054.md
  target_area: "## 結果、影響"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-054.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-15"
  content: |
    ## 結果、影響

    REQ-012-046 および REQ-021-011 は変更影響要件（REQ-106）の Definition 変更で再定義され、
    REQ-012-027、REQ-012-032、REQ-012-047、REQ-021-018、REQ-021-025 は本 Decision と同一の
    Definition 変更で再定義される。標準関係構造（covers と採用された隣接工程間対応）は本 Decision が所有し、追跡の主目的と運用能力は DEC-074 が所有する。
    実装面（impact 拡張、check の検査項目、差分候補抽出）の変更方針は要件doc の realization_actions が
    ハンドオフする。
- id: ACT-DECISION-025
  artifact: decision
  operation: update
  target: docs/decisions/DEC-054.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-054.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-074
        reason: 標準関係構造（covers と採用された隣接工程間対応）は本 Decision が、追跡の主目的・直接走査・標準能力・用語政策は DEC-074 が所有する
      - type: relates-to
        target: DEC-035
        reason: 品質概念の5分解は維持する。ゲートが参照する対応の意味（設計根拠対応の条件付き化）のみ変更する
- id: ACT-DECISION-026
  artifact: decision
  operation: update
  target: docs/decisions/DEC-055.md
  target_area: "## 決定"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-055.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-16"
  content: |
    ## 決定

    有限作業の実行範囲・入力・権限・検証条件を実行中に確認できることを実行契約の基礎とし、要件確定、
    設計確定、実装・構築、検証、Issue 協調、後処理の責務を分ける。小規模案件では必要な処理を連続実行し
    （Epic・Issue の生成を必須としない）、段階案件では工程単独で確定・終了できる。Issue は追跡・委譲・
    分割・再開等の価値がある場合に利用し、実行境界は要求・設計の正規情報を再所有しない。Wave は意味的な
    依存関係のまとまりであり（DEC-075/DEC-051 の定義を継承）、並列実行の共有上限は Wave や親子 Issue の
    個数から独立した実行制御とする。完了は PR マージや Issue 終了などの作業状態ではなく、権限と証拠に
    よって確定する。外部副作用は成果物の作成と区別して確認済みの権限・安全条件に限定する。Intake・
    Learning・Backlog の改善循環は維持し、旧コマンド名・内部状態の固定を要求しない。

    現行の中心経路は `req-define → case-auto` と `backlog-auto → req-define → case-auto` とする。自然言語の要求、障害、外部課題、RU、設計・調査メモ、診断所見を req-define で受け付ける。個別の Case 工程を手動で順に実行することを標準にしない。状態遷移の詳細は standard-lifecycle Design が所有する。

    作業種別で実行経路や規模を決めず、Decision が必要なだけで作業種別を変えない。Epic は協調管理を担う。Intake は未処理の需要を受け付け、Learning は実行経験を評価する。学びは内容と寿命に応じて Knowledge・Decision・Project Policy・Design・REQ・Backlog へ振り分けるか、記録を終える。観測や学びを無条件に REQ へ昇格させない。
- id: ACT-DECISION-027
  artifact: decision
  operation: update
  target: docs/decisions/DEC-055.md
  target_area: "frontmatter relations"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-055.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う relations の付け替え (supersedes を relates-to へ変更)。"
    observed_evidence: "frontmatter 編集 (節の対象外)。content を frontmatter の当該フィールドの新しい値として適用する。"
  content: |
    relations:
      - type: relates-to
        target: DEC-053
        reason: 概念と実装の分離原則は維持する
      - type: relates-to
        target: DEC-075
        reason: Wave 構成純度の単一所有は維持する。並列上限の Wave からの独立性を引き継ぐ
      - type: relates-to
        target: DEC-051
        reason: Wave の記録単位化（意味的依存 DAG からの決定的導出）と共有 active 枠による並列制御を継承し、第3の Wave 定義を作らない
- id: ACT-DECISION-028
  artifact: decision
  operation: update
  target: docs/decisions/DEC-057.md
  target_area: "## 決定"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-057.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-17"
  content: |
    ## 決定

    検討テーマの原本と導出一覧の単一原本原則、外部AI検討の仲介モデル（持出しは利用者確認・無断送信禁止・既知機微情報の無断混入禁止、戻りは貼付・ファイル両受理で採用根拠は利用者明示判断または有効な正規決定のみ）、正規成果物への増分形成と閲覧像の第二原本化禁止、外部AI戻り入力の非機能受け入れ条件（線形走査 O(n)・採用件数比例の証跡量・fail-closed）を採用する。工程テーマ作成・外部検討を変更駆動の必須前処理としない。
- id: ACT-DECISION-029
  artifact: decision
  operation: update
  target: docs/decisions/DEC-065.md
  target_area: "## 決定"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-065.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-18"
  content: |
    ## 決定

    1. IR ルール体系を56個から24個のコア整合性ルールへ削減する。廃止32ルールの処分理由はカテゴリ分類
       （A: 旧世代監視、B: 記述スタイルへの過剰介入、C: 禁止用語・散文品質・鮮度・残骸監視）をもって
       決済記録とする。
    2. IR-072（req-updated-freshness）を廃止する。IR-073
       （untracked-residue）はルール登録を終了するが、未追跡ファイル検出の能力は検証エンジンの検査として
       REQ-010-084 の規定どおり維持する。IR-055・IR-059 は残存24が維持する。
    3. 検証エンジンをプラグイン型アーキテクチャ（IntegrityRule/IntegrityContext 型定義、1ルール1ファイル、
       単一走査の共有コンテキストキャッシュ、差分実行、warning 自動起票）へ再構築する。原本を src/ 配下に
       配置し .opencode/ 側を投影とする（repo-local・配布対象外は維持。REQ-002-020 の例外を定める）。
       ルールカタログは rules レジストリから自動生成し単一ソース化する。
    4. textlint プロジェクト側設定・runtime Design・センチネル検査・決定的破損検査クラスを廃止し、本体
       リポジトリにおける文章表層品質の自動検査運用を終了する。agentdev-textlint-guard Plugin 本体は配布
       資産として維持し、DEC-047 の Plugin 製品としての決定（textlint 採用・版固定情報解決）は
       維持する。AGENTS.md の正規参照点記述を現行化する。
    5. IR-075（ir-file-size、250行上限）を新設する。新規恒久統制として DEC-001 決定4 の7条件立証は次のとおり:
       再現する問題は巨大コマンド・スキルによるコンテキスト圧迫と指示遵守率低下（Lost in the Middle）、
       強制に値する被害は検証忘れ・投影忘れの定着、削除・統合・縮小では防げない理由は認知的制約は文書構造で
       しか制御できないこと、実行可能性は行数判定という決定的検査で担保されること、単一の所有者は IR-075
       ルール定義、削減される旧機構はなし（既存行数ガイドの集約）、再評価条件は分割後の運用実測と
       references/ 利用状況の観察とする。
- id: ACT-DECISION-030
  artifact: decision
  operation: update
  target: docs/decisions/DEC-065.md
  target_area: "## 関係"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-065.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-19"
  content: |
    ## 関係

    DEC-067（統制変更）、DEC-013（IR 登録）、DEC-014（IR-059）、DEC-049（原本と投影）、DEC-047（配布 Plugin）。

    REQ-122（整合性検証体制の刷新・RETIRE 判定済みの完了済み作業パッケージ）は本決定の実行 REQ であった。削除後の参照解決は Git 履歴で行う。
- id: ACT-DECISION-031
  artifact: decision
  operation: update
  target: docs/decisions/DEC-065.md
  target_area: "frontmatter title と本文見出し"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-065.md"
    destination_selection_reason: "AG-016 の対応表によるタイトルの用語置換 (src 正本化 → src 原本化)。索引は再生成で追随する。"
    observed_evidence: "frontmatter title と H1 の編集 (節の対象外)。content を新しいタイトルとして適用する。"
  content: |
    整合性検証体制の中核化（IR 24+IR-075 体系・プラグイン型検証エンジン・src 原本化）
- id: ACT-DECISION-032
  artifact: decision
  operation: update
  target: docs/decisions/DEC-066.md
  target_area: "## 決定"
  source_items: [AG-012]
  classification:
    change_nature: "direct_revision"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-066.md"
    destination_selection_reason: "AGENTS.md と矛盾する pre-commit 規定を直接改訂で整理する (Q12(b))。"
    observed_evidence: "adt.ts verify OK: w6a-07"
  note: "直接改訂 (上位の契約と矛盾した無効条項の整理)。履歴の記述は残さない。"
  content: |
    ## 決定

    1. scripts/git-hooks/pre-push を全量ゲートとして採用する（全ルール検証、トレーサビリティ検証、
       検証エンジンのテストスイート実行、目標10秒）。bun test 実行形態は REQ-060 に従う。
    2. scripts/setup-hooks.ts を scripts/ 直下の公開入口に追加する。DEC-021（scripts 公開入口の2本固定）
       を3本へ拡張する限定変更とし、REQ-050-001 を更新する。セットアップは worktree 環境で冪等に動作する。
    3. 新規恒久統制として DEC-001 決定4 の7条件立証は次のとおり: 再現する問題は投影忘れによる IR-016 違反
       と検査省略、強制に値する被害は配布物破損の main 反映、削除・統合では防げない理由は人手・自己申告の
       忘却は物理ブロックでしか防止できないこと、実行可能性は git hooks 標準機構と決定的チェッカーで担保
       されること、単一の所有者は pre-push スクリプト、削減される旧機構はなし、再評価条件は
       実行時間の実測（目標10秒の超過）とバイパス運用の発生状況とする。
- id: ACT-DECISION-033
  artifact: decision
  operation: update
  target: docs/decisions/DEC-066.md
  target_area: "## 代替案"
  source_items: [AG-012]
  classification:
    change_nature: "direct_revision"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-066.md"
    destination_selection_reason: "代替案の pre-commit 記述を整理する。"
    observed_evidence: "adt.ts verify OK: w6a-08"
  content: |
    ## 代替案

    GitHub Actions の再導入は対象外（ローカル Git Hook への移行が方針）。
- id: ACT-DECISION-034
  artifact: decision
  operation: update
  target: docs/decisions/DEC-066.md
  target_area: "## 結果と影響"
  source_items: [AG-012]
  classification:
    change_nature: "direct_revision"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/DEC-066.md"
    destination_selection_reason: "結果と影響の pre-commit 記述を整理する。"
    observed_evidence: "adt.ts verify OK: w6a-09"
  content: |
    ## 結果と影響

    新規収容REQの作業単位行（pre-push/setup-hooks）が要件を所有する。新規 Design
    （local-verification-gates）が実行契約を所有する。REQ-050-001 の3本化、.gitattributes の eol=lf 追加、
    README-INSTALL.md の手順追記を伴う。
- id: ACT-DECISION-035
  artifact: decision
  operation: update
  target: docs/decisions/DEC-067.md
  target_area: "## 決定"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "DEC-067.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-20"
  content: |
    ## 決定

    1. 既存統制の変更・統合・降格・削除に事前実測は必須としない。原本から一意に導出できる情報の重複と、品質や自律性に便益があり得る機構の重複は区別する。固有の成果・所見、自律性、復旧・安全への寄与を、時間、トークン、ツール呼出し、重複した読み書き、調整・保守の費用と対で評価する。
    2. 目的と仮説、対象範囲、維持条件、問題発生時の処置を明示し、確認した事実と期待する効果を区別する。測定結果がないだけで変更を禁止も削除もせず、測定待ちで無期限に保留しない。仮説に基づいて導入するか、理由を明記して削除する。学習の保留と作業の停止の機構は維持する。
    3. 変更後は、影響を受ける要件・受入条件と DEC-001 の安全上の不変条件への適合を検証する。不変条件を満たすなら重複機構の縮小を評価できる。未測定の時間・品質・自律性への効果は実証済みと扱わない。実測を伴う実験では、基準測定、仮説、変更、保護条件、観測、判断を区別し、一つの実験に複数の独立した主要構造変更を混ぜない。
    4. 仮説・根拠・検証結果・撤回条件は既存の Case、Issue、PR または Git 履歴で確認できるようにする。復元には Git 履歴を使い、恒久台帳、状態、検査器、停止点、必須様式を新設しない。評価軸は REQ-048、測定手続きは Design が所有する。
    5. 維持するのは現行の表記・参照・契約とする。変更時は利用箇所を直接修正し、移行補助の資産を恒久化しない。移行中は DEC-056 と REQ-109 の意味保存と検証を優先する。存続する検査の違反は免除台帳に登録せず、対象を直接修正する。
- id: ACT-DECISION-036
  artifact: decision
  operation: update
  target: docs/decisions/README.md
  target_area: "### 憲章・基本原則"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "README.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-19"
  content: |
    ### 憲章・基本原則

    - [DEC-001](DEC-001.md)（AgentDevFlow 憲章、hard governance の限定、新規統制追加原則）
    - [DEC-009](DEC-009.md)（ADR から Decision への正規成果物モデル移行）
    - [DEC-076](DEC-076.md)（Command / Workflow Skill / Capability Skill 責務3層分化と1:N分割原則）
    - [DEC-032](DEC-032.md)（ADF 責務の三層モデルと Project Contract の論理ビュー・情報寿命モデル）
- id: ACT-DECISION-037
  artifact: decision
  operation: update
  target: docs/decisions/README.md
  target_area: "### 配布基盤・ソースモデル"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "README.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-20"
  content: |
    ### 配布基盤・ソースモデル

    - [DEC-004](DEC-004.md)（差し替え可能な I/O 境界）
    - [DEC-006](DEC-006.md)（inspect 3-command 構成への正規化、extension 検査の3層責務分離）
    - [DEC-012](DEC-012.md)（Extension を file-kind から workflow/capability responsibility へ再編）
    - [DEC-014](DEC-014.md)（配布依存境界の多層 enforcement、IR-059 範囲と enforcement 経路の変更）
    - [DEC-016](DEC-016.md)（導入系スクリプトの副作用ゼロ原則、provisioning 責務の利用者移転）
    - [DEC-021](DEC-021.md)（scripts 公開入口の2本固定と安定契約、公開入口の構造境界と入口名の安定性）
    - [DEC-023](DEC-023.md)（third-party Skill の分離管理と取得機構の導入、第三区分所有境界と参照点集約）
    - [DEC-073](DEC-073.md)（意味判断・決定的実装・実行基盤の責務境界）
    - [DEC-047](DEC-047.md)（textlint の共通実行基盤と依存の版固定）
- id: ACT-DECISION-038
  artifact: decision
  operation: update
  target: docs/decisions/README.md
  target_area: "### ワークフロー・委譲契約"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "README.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-21"
  content: |
    ### ワークフロー・委譲契約

    - [DEC-003](DEC-003.md)（req_draft ソフトコントラクト原則）
    - [DEC-008](DEC-008.md)（case-auto の限定的親判断解決、bounded parent decision resolution）
    - [DEC-011](DEC-011.md)（STEP resume point と会話記憶非依存）
    - [DEC-019](DEC-019.md)（一般処理の標準API委譲とADF固有意味論の所有境界、YAML 構文解析・再帰ファイル探索・CLI 引数解析の標準 API 委譲）
    - [DEC-020](DEC-020.md)（GitHub Issue 共通管理単位の採用、追跡Issueと Case Issue の役割分離と論理スキーマ一元管理）
    - [DEC-024](DEC-024.md)（変更誘発境界リスク分析の導入と検証契約への投影、case-specific risk を品質プロセスの第一級入力とする原則）
    - [DEC-035](DEC-035.md)（v4 Quality / Verification / Evidence / Gate モデルへの分解、検査と証跡の品質境界）
    - [DEC-038](DEC-038.md)（永続状態の配置と再構成）
    - [DEC-039](DEC-039.md)（副作用の権限、冪等性、並行性）
    - [DEC-075](DEC-075.md)（Wave 構成純度と実行並列上限の単一所有）
    - [DEC-042](DEC-042.md)（case-auto 最大並列維持と同期逐次フォールバック禁止）
    - [DEC-050](DEC-050.md)（マージ済みリモートブランチの削除と操作安全性）
    - [DEC-053](DEC-053.md)（工程・成果物モデル）
    - [DEC-055](DEC-055.md)（公開経路、内部工程、有限実行）
    - [DEC-056](DEC-056.md)（移行時の意味保存と検証）
    - [DEC-061](DEC-061.md)（パッチリリースと公開承認）
- id: ACT-DECISION-039
  artifact: decision
  operation: update
  target: docs/decisions/README.md
  target_area: "### 整合性・IR 体系"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "README.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-22"
  content: |
    ### 整合性・IR 体系

    - [DEC-013](DEC-013.md)（IR 登録モデルの簡素化、tombstone 廃止 + lifecycle/enforcement/baseline_status 除去）
    - [DEC-074](DEC-074.md)（変更・証拠・影響範囲の対応付け）
    - [DEC-067](DEC-067.md)（仮説に基づく既存統制変更原則）

    Decision Map（現行 Decision と過去版 ADR の履歴上の関連）。

    | Decision | 関係 | 対象 | 説明 |
    |-----|------|------|------|
    | DEC-003 | relates-to | v2:ADR-0124 | req_draft ソフトコントラクトに関する過去版の決定 |
    | DEC-004 | relates-to | v2:ADR-0130 | 差し替え可能な I/O 境界に関する過去版の決定 |
    | DEC-006 | relates-to | v2:ADR-0135 | Project Extensions Architecture に関する過去版の決定（inspect-extensions 廃止後の責務移管先） |
    | DEC-008 | relates-to | DEC-001 | case-auto 自走境界（決定4）の適用範囲内で bounded parent decision resolution を確定 |
    | DEC-008 | relates-to | v2:ADR-0112, v2:ADR-0138 | case-auto 判断委譲に関する過去版合意履歴 |
    | DEC-009 | relates-to | v2:ADR-* | ADR から Decision への正規成果物モデル移行。過去版参照は v2:ADR-* のまま維持（AG-010） |
    | DEC-012 | relates-to | DEC-006 | 本 Decision 本文が宣言する関連（file-kind から workflow/capability responsibility への再編における前提）であり、frontmatter 上の関係宣言が欠けていた既存不整合の解消 |
    | DEC-012 | relates-to | DEC-073 | Project Extensions を標準プロセス置換ではなく semantic extension point とする決定(2) をもって本 Decision の再編方針が v4 で拡張されたことを示す関連 |
    | DEC-013 | relates-to | DEC-001 | 新規統制追加原則（決定4）との整合。本 Decision は lifecycle/enforcement の削除と新規存在条件の導入を伴う |
    | DEC-013 | relates-to | DEC-006 | 意味検査移管（RU-IR-007）は DEC-006 の適用範囲拡張ではなく REQ-010-003/004、REQ-036-006〜016 の一般原則の適用 |
    | DEC-013 | relates-to | DEC-009 | 旧 IR 状態モデル行群の RETIRE（詳細は DEC-013 本文・再配置記録参照）は DEC-009 CR-001（ADR→Decision 移行の ID 変更例外）の適用外、欠番維持 |
    | DEC-014 | relates-to | DEC-001 決定4 | 配布依存境界の多層 enforcement に対する新規統制追加原則の7条件立証 |
    | DEC-014 | relates-to | DEC-006 | DEC-006 の inspect 3-command 正規化と IR-056 の Project Extensions 検査分離を維持しつつ、IR-059 の範囲と経路を変更する後続決定。DEC-006 全体を置換しない |
    | DEC-014 | relates-to | DEC-013 | IR 存在条件モデルに従い、IR-059 の範囲変更を本 Decision で確定 |
    | DEC-051 | relates-to | DEC-075 | 子 Issue の開始条件（依存充足ゲート）と stage 3 の投入制御は DEC-051 が、Wave 構成純度と実行並列上限の単一所有は DEC-075 が所有する |
    | DEC-062 | relates-to | DEC-001, DEC-009 | 現行 corpus の ID 形式記述（意味的不変）を参照する受理上限撤廃の新規決定。既存 ID・参照の改番は行わない |
    | DEC-068 | relates-to | DEC-016 | 導入系スクリプトのプロビジョニングとネットワークアクセスを行わない決定を維持し、構成移行との責務を分ける |
    | DEC-068 | relates-to | DEC-056 | 意味保存と検証の原則と整合する、将来の構成変更に対する移行手段の選択を定める |
- id: ACT-DECISION-040
  artifact: decision
  operation: update
  target: docs/decisions/README.md
  target_area: "## 現行 Decision"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions/README.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う欠番注記の更新。"
    observed_evidence: "節の前文だけを content で置き換える。AUTOGEN ブロック (decision-baseline-count、decision-baseline-table) は触れず generate_indexes.ts の再生成で更新する。"
  content: |
    ## 現行 Decision

    基本原則、管理方式、リリース条件は DEC-001 を基準とする。
    個別 REQ/Design は憲章の原則へ照らして位置づく。
    DEC-010、DEC-018、DEC-036、DEC-037、DEC-041、DEC-064、DEC-070 は欠番であり、対応する Decision ファイルは存在しない。DEC-010 は DEC-076 が、DEC-036 は DEC-073 が、DEC-037 は DEC-074 が、DEC-041 は DEC-075 が、DEC-070 は DEC-077 が、それぞれ現行内容として統合した後継 Decision を保持する。DEC-064 は実験前提に基づく既存統制変更原則の採用に関する判断であったが、現行の判断実体は DEC-067（仮説に基づく既存統制変更原則）が部分置換・継承しており、ファイルはスリム化整理で削除された。削除後の参照解決は Git 履歴で行う。
- id: ACT-DECISION-041
  artifact: decision
  operation: create
  target: new:responsibility-boundary-adapter
  source_items: [AG-017]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions"
    destination_selection_reason: "AG-017 の統合整理による新規 Decision (旧 Decision の包括後継)。"
    observed_evidence: "採番は保存時の採番スクリプトによる (前提: DEC-073〜077)。作成順は配列順 DEC-073 → DEC-077。"
  content: |
    ---
    id: DEC-073
    title: "semantic contract と実行機構の責務分離および Harness/Backend adapter 追加契機"
    status: proposed
    related_reqs: [REQ-002, REQ-011, REQ-052]
    created: "2026-11-29"
    updated: "2026-11-29"
    relations:
      - type: relates-to
        target: DEC-048
        reason: 判断方法の分類（決定的処理・閉じた意味評価・開いた推論）は DEC-048 が所有し、本 Decision は責務境界を所有する
      - type: relates-to
        target: DEC-049
        reason: 配備形態（共通原本とホスト別接続領域の配置・投影モデル）は DEC-049 が所有し、本 Decision は責務境界と adapter 追加契機を所有する
      - type: relates-to
        target: DEC-019
        reason: 標準API委譲の所有境界と責務分類への接続
      - type: relates-to
        target: DEC-004
        reason: 差し替え可能な I/O 境界と adapter 境界の関係
    ---

    # DEC-073: semantic contract と実行機構の責務分離および Harness/Backend adapter 追加契機

    ## 背景

    採番、整合検査、依存解決などの確定的な処理は機械に委ね、意味判断と区別する。実行基盤への依存はアダプター境界に置く。判断方法の分類基準は判断アーキテクチャ（DEC-048）が、配備形態はマルチホスト原本モデル（DEC-049）がそれぞれ所有し、本 Decision は責務境界と adapter の追加契機を単一所有する。

    ## 決定

    (1) OpenCode を first-class reference harness と位置づけ、ADF は requirement/lifecycle/authority/evidence 等の semantic contract を、Harness は agent 起動・context・background execution・tool invocation 等の実行機構をそれぞれ所有する。別 Harness/Backend が必要になった時点で adapter を追加し、未使用 adapter を先回りして実装しない。

    (2) Project Extensions を標準プロセス置換ではなく、標準プロセスへの追加情報・制約・検証・capability を与える semantic extension point とし、現行 Skill 名への直接結合を安定 API としない。Project Extensions は、project context、rules、quality/evidence policy、project-specific verifier/check、tool/config integration、semantic guidance を標準プロセスへ追加する仕組みとする。

    ## 結果、影響

    現行 Skill の再分類と Harness 依存の切り替え可能性の判断基準となる。決定的処理・閉じた意味評価・開いた推論の判別基準と語彙は foundations/responsibility-boundaries Design が所有し、判断方法3分類の正典は DEC-048 である。配備形態（共通原本・投影モデル）は DEC-049 が所有する。

    ## 関連する決定

    関係は frontmatter `relations` フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。
- id: ACT-DECISION-042
  artifact: decision
  operation: create
  target: new:traceability-change-evidence
  source_items: [AG-017]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions"
    destination_selection_reason: "AG-017 の統合整理による新規 Decision (旧 Decision の包括後継)。"
    observed_evidence: "採番は保存時の採番スクリプトによる (前提: DEC-073〜077)。作成順は配列順 DEC-073 → DEC-077。"
  content: |
    ---
    id: DEC-074
    title: "Traceability の Change / Evidence 中心への再中心化"
    status: proposed
    related_reqs: [REQ-012, REQ-021]
    created: "2026-11-29"
    updated: "2026-11-29"
    relations:
      - type: relates-to
        target: DEC-054
        reason: 標準関係構造（covers および採用された隣接工程間対応）の所有は DEC-054 が維持する
    ---

    # DEC-074: Traceability の Change / Evidence 中心への再中心化

    ## 背景

    対応付けの目的は、変更の影響、受入条件を満たす証拠、再検証すべき範囲を特定することである。標準関係構造は ADF v5 追跡・品質検証モデル（DEC-054）が所有し、本 Decision は追跡の主目的と運用能力を単一所有する。

    ## 決定

    Traceability の主目的を Change と Evidence へ再中心化する。「この要求は何によって設計・実装されているか」「今回の Change はどの要求・判断・設計へ影響したか」「acceptance/requirement を何の Evidence で満たしたか」「変更時に再検証すべき関連範囲は何か」の 4 問いに答えることを主目的とし、global completeness は診断・影響分析の必要性から再設計する。

    正規成果物を直接走査し、導出できる関係を恒久索引に保存しない。対応を宣言する側と利用する側を分離し、導出できず保持が必要な関係を sidecar と policy で表す。

    標準能力（coverage: 要件充足の対応確認、impact: 変更影響の逆探索、check: 対応関係の整合検査）とトレーサビリティ関係の用語政策を維持する。詳細は traceability-model Design が所有する。

    ## 結果、影響

    Traceability 実装は完全グラフ維持ではなく 4 問いへの回答能力を第一の設計基準とする。標準関係構造の現行定義（covers＋採用された隣接工程間対応）は DEC-054 が所有する。

    ## 関連する決定

    関係は frontmatter `relations` フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。
- id: ACT-DECISION-043
  artifact: decision
  operation: create
  target: new:wave-purity-parallel-cap
  source_items: [AG-017]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions"
    destination_selection_reason: "AG-017 の統合整理による新規 Decision (旧 Decision の包括後継)。"
    observed_evidence: "採番は保存時の採番スクリプトによる (前提: DEC-073〜077)。作成順は配列順 DEC-073 → DEC-077。"
  content: |
    ---
    id: DEC-075
    title: "Wave 構成純度と実行並列上限の単一所有"
    status: proposed
    related_reqs: [REQ-031, REQ-034, REQ-035, REQ-061]
    created: "2026-11-29"
    updated: "2026-11-29"
    relations:
      - type: relates-to
        target: DEC-051
        reason: 子 Issue の開始条件（依存充足ゲート）と stage 3 の投入制御は DEC-051 が所有する
      - type: relates-to
        target: DEC-053
        reason: ADF 工程・成果物モデル（プロセス・実装の責務分離。Wave 構成と runtime scheduling の責務連鎖分離の基盤）
      - type: relates-to
        target: DEC-039
        reason: authority 格子・直列化単位・冪等・並行性の一般モデル（本 Decision はその下で適用される具体の責務境界決定）
      - type: relates-to
        target: DEC-073
        reason: semantic contract と実行機構の責務分離（runtime 制御の実行機構側への接続）
    ---

    # DEC-075: Wave 構成純度と実行並列上限の単一所有

    ## 背景

    Wave 構成（意味的依存構造）と実行並列制御を別々の所有枠で管理すると、同一の意味的依存 DAG に対する Wave 構成が実行上限やファイル競合リスクによって変化する契約上の不整合（二重並列制御）が生じる。構成不変性（同一の意味的依存 DAG に対する Wave 構成が実行上限の数値に依存しないこと）を保証するため、構成・実行・統合の契約と検証を横断して責務を分離する。

    ## 決定

    1. **Wave 構成純度**: Wave は Epic 内の子 Issue 間の意味的依存 DAG のみから導出する。実行時並列数、同時実行上限、ファイル重複、統合制約を Wave 構成判断に混入しない。ランタイム上のバッチや一時直列化を Wave 分割として永続化しない。
    2. **実行並列上限の単一所有**: 1 回の case-auto orchestration の stage 3 全体で active Issue task 数（1 active task = 1 Issue への実装実行委譲）の上限を共有する（現行 5、数値は case-auto Design が所有）。Epic、Wave、Standard Issue、case-run 呼出しごとの独立実行枠を設けない。case-run は与えられた単一 Issue の実行に専念し、独立実行枠を持たない。Wave 構成の読み取り、fan-out/fan-in、子 Issue 並列起動の制御は case-auto が単一所有する。
    3. **論理上限と harness 制限の切り離し**: active Issue task 数の論理上限は ADF 契約として所有する。harness の同時起動制限（bg task API 上限等）は adapter・実装制約（キューイング・バンドリング等）であり、論理上限の値の根拠としない。
    4. **重複検出の用途転換**: 変更対象ファイル重複の検出は実行・統合時の競合リスク検出・調停（一時直列化、変更対象の調整、merge 順序、rebase、衝突解消担当）に用い、意味的依存の推定根拠・Wave 分離の理由としない。成果の成立順序への依存が確認された場合は意味的依存として Wave 構成へ反映する。

    ## 代替案

    - 本責務境界を DEC-039（authority 格子・直列化単位・冪等・並行性の一般モデル）へ統合する案: DEC-039 は一般モデルを所有し、本 Decision の具体の責務境界（Wave 構成純度・共有 active 枠）を一般モデルへ埋め込むと一般モデルの粒度が損なわれる。本 Decision は DEC-039 の一般モデルの下で適用される具体決定として分離して記録する。
    - 実行上限を Wave サイズへ反映する案: 構成不変性が破れ、実行上限の変化や harness 制限が意味的依存構造に影響するため採用しない。

    ## 結果、影響

    - 正: 同一の意味的依存 DAG に対する Wave 構成が実行上限の数値に依存せず決定的になる（静的 DAG 比較で検証可能）。並列上限の単一所有により二重並列制御が解消され、空き枠補充・状態と復元が runtime 制御の正規契約になる。
    - 負: 投入制御・状態復元の決定的回帰検証（構成不変性、共有上限、空き枠補充、再開、重複検出用途）が要求される。
    - 子 Issue の開始条件（依存充足ゲート）と stage 3 の投入制御は DEC-051 が、依存充足判定の区別（blocked、failed、delegation-unavailable は依存充足とみなさない）は DEC-051 が所有する。

    ## 関連する決定

    関係は frontmatter `relations` フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。
- id: ACT-DECISION-044
  artifact: decision
  operation: create
  target: new:command-skill-3layer
  source_items: [AG-017, AG-007, AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions"
    destination_selection_reason: "AG-017 の統合整理による新規 Decision (旧 Decision の包括後継)。"
    observed_evidence: "採番は保存時の採番スクリプトによる (前提: DEC-073〜077)。作成順は配列順 DEC-073 → DEC-077。"
  content: |
    ---
    id: DEC-076
    title: "Command / Workflow Skill / Capability Skill 責務3層分化と1:N分割原則"
    status: proposed
    related_reqs: [REQ-002, REQ-027]
    created: "2026-11-29"
    updated: "2026-11-29"
    relations:
      - type: relates-to
        target: DEC-001
        reason: 憲章の command / skill / script 責務分界の拡張・精製
      - type: relates-to
        target: DEC-022
        reason: 実行定義層の正規所有モデルにおける Command 層の責務範囲の整合
      - type: relates-to
        target: DEC-049
        reason: 共通原本（src/common/skills/）とホスト接続領域の配置契約
    ---

    # DEC-076: Command / Workflow Skill / Capability Skill 責務3層分化と1:N分割原則

    ## 背景

    Command が公開インターフェース（入出力契約・確認境界）を所有し Workflow Skill が workflow 実装本体を所有する構造では、同一の業務契約を Command と Workflow Skill の双方へ反映する重複が生じ、Workflow Skill を直接起動した場合に Command 経由と異なる契約適用となる。Command を入口・引数・委譲宣言に限定し、業務契約を Workflow Skill 側へ集約する。

    ## 決定

    Command / Workflow Skill / Capability Skill の3層責務を分化する。

    1. **Command**: ユーザー向け入口、引数の受理、Workflow Skill への委譲宣言のみを所有する。入出力契約、確認境界（ガードレール）、workflow 実装本体、workflow の工程一覧・STEP・内部順序・公開順序の要約を所有しない。
    2. **Workflow Skill**: workflow 実装本体に加えて入出力契約と確認境界を所有する。SKILL.md = 制御プレーン、STEP = resume point 単位。1 つの Command に対して1:1 または 1:N で Workflow Skill を配置する。制御構造に実質差異がある場合は分割を評価し、operation 差だけの不必要分割を回避する。
    3. **Capability Skill**: 複数 workflow で共通する能力。workflow 固有 STEP から横断抽出する。
    4. **参照契約**: Command は Workflow Skill 名レベルで参照し、異なる Skill の STEP 内部パスへ直接依存しない（REQ-002-017 維持）。
    5. **公開 Workflow Skill の直接起動**: 公開入口に対応する Workflow Skill（req-define、backlog-auto、case-auto、migrate、phase-tasks-create、phase-tasks-update、phase-artifacts-update、phase-review、phase-transition）は単独起動を許容し、単独起動防止の soft guard を付けない。内部 lifecycle 段階の Workflow Skill（case-open、case-ready、case-run、case-close、case-revise）と backlog 駆動の内部 workflow の Workflow Skill（backlog-review、inspect-docs、inspect-promote、intake-promote、learning-promote）は単独起動防止の soft guard を維持する。公開入口と Workflow Skill の対応の正はコマンド正規参照表が所有する。

    ## 結果、影響

    - REQ-002-001 の Command 正規所有範囲を入口・引数・委譲宣言へ縮小し、入出力契約と確認境界の所有を Workflow Skill へ移す（文脈明確化ではなく正規所有者変更）。
    - REQ-027-002 の soft guard 対象から公開 Workflow Skill を除外し、内部 Workflow Skill の guard を維持する。
    - DEC-001（憲章）の command / skill / script 責務分界を拡張・精製する。
    - 配備形態（共通原本とホスト接続領域の配置）は DEC-049 が所有し、本 Decision は配布種別の責務だけを所有する。

    ## Inventory による裏付け

    1:N 分割原則と Capability Skill 横断抽出の妥当性は Workflow Architecture Inventory が裏付ける。Capability Skill 横断抽出候補と Workflow / Capability 機械分類表の現行の一覧は Workflow Skill Model Design（`docs/designs/workflows/workflow-skill-model.md`）が所有し、本 Decision は原則のみを所有する。

    ## 関連する決定

    関係は frontmatter `relations` フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。
- id: ACT-DECISION-045
  artifact: decision
  operation: create
  target: new:four-agent-placement-selection
  source_items: [AG-017, AG-002, AG-003, AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/decisions"
    destination_selection_reason: "AG-017 の統合整理による新規 Decision (旧 Decision の包括後継)。"
    observed_evidence: "採番は保存時の採番スクリプトによる (前提: DEC-073〜077)。作成順は配列順 DEC-073 → DEC-077。"
  content: |
    ---
    id: DEC-077
    title: "利用先リポジトリの4エージェント配置対象選択"
    status: proposed
    related_reqs: [REQ-099, REQ-009]
    created: "2026-11-29"
    updated: "2026-11-29"
    relations:
      - type: supersedes
        target: DEC-049
        reason: 決定(3) の配置選択肢の範囲と、新規導入・更新時の選択の既定を部分置換する（決定(3) の配置選択肢の範囲は DEC-069 が既に部分置換している）。決定(3) の installer の単一公開入口と実行モード、ならびに決定(1)(2)(4)(5) は維持する。決定(3) が引用する scripts 公開入口の本数は DEC-021 の後継 Decision が定める。
      - type: relates-to
        target: DEC-069
        reason: 導入先リポジトリ単位の配置選択と、ホーム全域・本体リポジトリへ導入しない境界を維持する。
      - type: relates-to
        target: DEC-016
        reason: 導入系スクリプトの副作用ゼロ原則を維持する。
    ---

    # DEC-077: 利用先リポジトリの4エージェント配置対象選択

    ## 背景

    導入先リポジトリには OpenCode、Senpi、Codex、Antigravity の各単独と空でない全組み合わせを選んで導入できる。スキルの入口投影は4エージェントの共通配置 `.agents/skills/` に統一されており、エージェントごとの接続投影は選択したホストだけを導入先に置く。利用者は、選択を引き継ぎ、あとから切り替えられることと、切り替えても残すエージェントの資産と所有を確認できない資産が壊れないことを求める。

    ## 決定

    - 導入先リポジトリには、OpenCode、Senpi、Codex、Antigravity の各単独と空でない全組み合わせを選んで導入できる。全てを外した空の選択は導入の選択肢に含めない。ホーム全域および本体リポジトリは導入先にしない。エージェント本体や CLI のインストールは導入に含めない。
    - 選択の単位は4エージェントとし、利用者に見える選択を1項目にまとめない。スキルの入口投影 `.agents/skills/` は4エージェントの共通配置とし、選択が空でない限り配置する。選択外のホストから同じリポジトリを開いた場合も共通スキルが見えることを許容する。エージェントが `.agents/skills/` を読めることは配置の前提であり、エージェント別の実機確認の範囲はホスト接続の要件が定める。
    - 接続投影（`.opencode/`、`.agents/agentdev/senpi`、`.agents/agentdev/codex`、`.agents/agentdev/antigravity`）は選択されたホストごとに配置し、選択から外れたホストの接続投影を除去する。`.agents/agentdev/common` は Codex または Antigravity が選択に残る限り保持する共有配置であり、Senpi を選択している場合も Senpi 接続モジュールの依存先として配置する。Senpi・Codex・Antigravity のすべてを選択から外したときは `.agents/agentdev/common` を除去する。
    - 新規導入では対話ウィザードで配置するエージェントを選択させる。非対話で起動して選択が省略された場合は指定方法を案内し、更新で省略された場合は前回の選択を維持する。更新でどちらかの引数だけを指定した場合は省略された側の前回の選択を維持し、指定された側だけを置き換える。新規導入でどちらかの引数だけを指定した場合はもう片方の引数の指定方法を案内する。
    - 成功した適用で選択を導入先に記録し、省略時に再現する。選択の記録がない既存の導入では、所有を確認できる接続投影と、既存の記録に残っている Codex・Antigravity の選択から判定し、確定できない場合は明示選択を案内する。入口投影 `.agents/skills/` は4エージェントの共通配置であるため、選択判定の材料に含めない。記録に選択がある場合は記録を基準とし、配置からの推定で選択を置き換えない。記録が読めないまたは値が不正な場合は選択を推定せず、明示選択を求めて停止する。
    - 切替は管理対象の配置だけを変更する。利用者の設定とスキルを保護し、所有を確認できない資産との衝突は当該資産を保持して処理結果に示し、apply を正常終了させず、選択の記録を更新しない。
    - エージェント別の依存は選択に連動させる。OpenCode を選択しない導入は OpenCode 用の依存を要求しない。公開前検証 (release projection の tree 検査) は選択軸を持たない。選択ごとの検証 (欠落、余分な配置、内容不一致の検出) は導入側 (installer の check / dry-run / apply) が行う。

    ## 結果、影響

    OpenCode のみ、Senpi のみ、両方の既存の選択と、installer の check／dry-run／apply、既存導入の選択維持は保たれる。各選択について期待される配置の集合は、入口投影・接続投影・`.agents/agentdev/common` の3単位の存在条件から一意に導かれる。単独のエージェントで導入した後の業務の動作確認は利用者が担当し、導入側は配置と読み込みを検証してエージェント別の起動方法を示す。導入の完了条件は、導入先のエージェントが対象スキルを読み込めるところまでとする。

    ## 関連する決定

    関係は frontmatter `relations` フィールドが正であり、本文では再掲しない（decision-lifecycle.md）。
- id: ACT-DESIGN-001
  artifact: design
  operation: update
  target: docs/designs/commands/backlog-auto.md
  target_area: "## 目的"
  source_items: [AG-007]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/backlog-auto.md"
    destination_selection_reason: "目的節の Command 正規所有の記述を Q7(a) へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-14"
  content: |
    ## 目的

    `/agentdev/backlog-auto` 公開コマンド。backlog 整理サイクル（inspect-docs → 昇格3系統 → backlog-review）を1 回起動で実行する薄いオーケストレータの利用者向け入口、引数の受渡し、Workflow Skill への委譲宣言を定義する。入出力契約と確認境界は対応する公開 Workflow Skill（`agentdev-workflow-backlog-auto`）が正規所有する。workflow 実装本体は `agentdev-workflow-backlog-auto` Workflow Skill が所有する。対象は、backlog 整理サイクルに加えて RU 一式の要件定義・実行・検証・統合・全体完了判定・パッチリリース作成への接続（一気通貫実行）まで拡張する。一気通貫実行の実行契約は REQ-114 が所有する。

    既存5処理（内部 workflow: inspect-docs、learning-promote、intake-promote、inspect-promote、backlog-review）は置換しない。backlog-auto は backlog-driven の要求入口であり、整理結果（RU）は req-define → case-auto へ接続する。
- id: ACT-DESIGN-002
  artifact: design
  operation: update
  target: docs/designs/commands/backlog-auto.md
  target_area: "## 工程境界チェックポイント"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/backlog-auto.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-22"
  content: |
    ## 工程境界チェックポイント

    inspect/promote 収束後、backlog-review/RU 生成後、req-define 完了後、case-auto バッチ投入の各境界で、成立した永続状態に対応するハンドオフを出力できる。入力集合または一式識別子、成立を裏付ける既存ファイルと `set-state`（作成済みの場合）、git の参照、関連 Issue/PR 番号、既存の再開入口を含める。子の詳細は [委譲結果サマリ](../workflows/delegation-contracts.md#親セッション向け委譲結果サマリ) から必要な範囲だけ参照する。

    新規セッションでは既存の証拠と正規状態を突合し、未完了部分のみを冪等に継続する。昇格の合流、承認、一式完了判定、リリース条件を保ち、通常の一回起動に手動コマンド入力を追加しない。チェックポイントは終了済みの証拠でも、新しい工程状態の原本でもない。
- id: ACT-DESIGN-003
  artifact: design
  operation: update
  target: docs/designs/commands/backlog-review.md
  target_area: "## adversarial-review 挿入境界（backlog-review）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/backlog-review.md"
    destination_selection_reason: "adversarial-review 挿入境界節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-11"
  content: |
    ## adversarial-review 挿入境界（backlog-review）

    本節は backlog-review における adversarial-review caller integration（REQ-015-008）の挿入境界を正典として所有する（REQ-014-011）。
    共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` であり（REQ-014-003）、本節は backlog-review 固有の挿入位置、発動条件、順序、矛盾取扱いのみを所有する。
    adversarial-review 自身の振る舞い契約、再 review 条件、停止条件は共通配布 Skill `agentdev-adversarial-review` を正とし、本節で再定義しない。
    候補判断基準、内部手続き（候補確定位置、呼出タイミング、矛盾検出への引き渡し）の正規所有者は agentdev-backlog-integration Design とし、本節は参照する。

    ### 挿入境界と Step 構造（REQ-015-001）

    backlog-review の処理段階へ review 挿入境界を次のとおり一意に特定する。
    発動条件判定と review 呼出を分離する（REQ-015-001）。
    本節は挿入境界の正典であり、Workflow Skill（`agentdev-workflow-backlog-review`）内の発動条件判定手順が実行時実装先となる。

    | 段階 | 対応処理 | 役割 |
    |---|---|---|
    | 構成 | 分析 + 暫定分類付与、統合・分割判定 + depends_on 依存解決 | review 対象となる RU 構成案を確定する |
    | 発動条件判定 | 構成完了直後、矛盾検出開始前 | default-on 原則と skip 条件を判定する |
    | review 呼出 | 発動条件該当時、矛盾検出開始前 | adversarial-review を起動し、RU 構成案を審議対象へ渡す |
    | 承認 | 構成承認（矛盾なし時の単一承認）、矛盾検出時の追加判断 | review 結果を踏まえユーザー承認を確定する |

    ### 構成、review、承認の順序（REQ-015-008）

    backlog-review の統合は構成、review、承認の順で進む（REQ-015-008）。
    review は構成（分析、統合・分割判定）の完了後、承認（構成承認、矛盾検出時追加判断）の前に挿入する。
    review を構成前に、または承認後に挿入しない。

    ### 発動条件（REQ-015-002、REQ-015-003）

    backlog-review は adversarial-review を原則実行する（default-on、REQ-015-002）。
    ユーザー明示指定は通常発動の必須条件ではなく、RU 構成案（統合・分割判定、depends_on 依存解決）に意味的決定が存在する場合に発動する。

    - **skip 条件**: 次のいずれかに該当する場合、adversarial-review を省略して従来フロー（矛盾検出以降）を継続できる（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。
      - RU 構成要素が1件のみ（統合・分割判定不要、depends_on 解決不要）で矛盾検出対象が存在しない場合

    ### 従来フロー維持（REQ-015-003）

    skip 条件該当時、呼出失敗時（REQ-014-010）のいずれの場合も、従来フロー（実行前同期から完了報告まで）を維持する（REQ-015-003）。
    review 挿入境界は既存処理段階を追加、削除、並べ替えせず、発動条件判定と review 呼出を分離した形で挿入する。

    ### 矛盾の扱い（REQ-015-008）

    adversarial-review 審議で採用済み成果物間の矛盾が指摘された場合、当該矛盾は backlog-review の既存矛盾検出（agentdev-backlog-integration 矛盾検出ロジック）へ渡す。
    adversarial-review 自身は矛盾を自動解決せず（REQ-015-008）、矛盾の解決、採用、却下、partial success 扱いは既存矛盾検出と HITL（REQ-003-009）へ委ねる。
    review 内で矛盾が発生したことを理由に対象 RU を自動除外、自動承認しない。

    ### 戻り先と反映責務

    accepted finding の RU 構成案への反映は backlog-review 呼出元の責務である（REQ-014-006）。
    adversarial-review は finding を提示し、合意候補を形成するが、RU 本文、frontmatter、統合判定への反映を自身では行わない。
    反映後に RU 構成案の意味内容が変更された場合、必要な既存検証（depends_on 再解決、矛盾検出の再実行）を行い、意味内容変更から新たな本質的争点が生じ得る場合のみ再 review を発動できる（REQ-014-007）。
    unresolved な本質的争点またはユーザー判断事項が残る場合、RU 生成、採用済み成果物削除、Git 永続化等の後続不可逆処理へ進まない（REQ-014-009）。

    ### 正規所有者マトリックス参照

    本節と共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014-011）、delegation-contracts Design「adversarial-review との委譲契約接続」節、agentdev-backlog-integration Design「adversarial-review 候補判断と内部挿入」節との間で意味の重複、矛盾を生じない。
    backlog-review command 固有の挿入境界（発動条件、挿入構造、順序、矛盾取扱い）のみを本節が所有し、候補判断基準、内部手続きの詳細は agentdev-backlog-integration Design を正とする。
- id: ACT-DESIGN-004
  artifact: design
  operation: update
  target: docs/designs/commands/backlog-review.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/backlog-review.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-26"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076）。Phase B で公開コマンド定義は廃止され、本 workflow は backlog-auto stage 3 が駆動する内部 workflow となった。
    - workflow 実装本体（工程構成、内部手順、reference 構成）は Workflow Skill（`agentdev-workflow-backlog-review`）が所有し、本 Design はこれらを複製しない。
    - Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する（command 定義本文に soft guard 宣言節を持たない構成である）。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-005
  artifact: design
  operation: update
  target: docs/designs/commands/case-auto.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-007, AG-016]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-auto.md"
    destination_selection_reason: "「所有関係と委譲」節の Q7(a) に沿う修正と用語置換。"
    observed_evidence: "adt.ts verify OK: m-04"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design であり、入出力契約と確認境界の実行時契約は Workflow Skill（`agentdev-workflow-case-auto`）が所有する。command 定義（`src/common/commands/agentdev/case-auto.md`）は入口・引数・委譲宣言の実行時投影である（DEC-076）。
    - workflow 実装本体（orchestration stage モデル、Wave 反復制御、停止理由の検出・分類適用・報告手順、reference 構成）は Workflow Skill（`agentdev-workflow-case-auto`）が所有し、本 Design はこれらを複製しない。停止理由分類の値域・定義・対応（実行結果状態、利用者判断の要否、再開入口）は本 Design「停止理由分類」節が単一原本として所有する。各工程の output_contract（工程別契約表）も Workflow Skill が所有する。
    - case-run（インライン実行）の workflow 実装本体は case-run の Workflow Skill（`agentdev-workflow-case-run`）が所有する（case-run は常に単一 Issue 実行。Wave 実行制御は case-auto stage 3 が所有するため epic-wave 実行契約は本 Design 側へ集約される）。
    - case-auto の Workflow Skill は公開 Workflow Skill であり、単独起動防止の soft guard を持たず直接起動できる。case-auto がインライン実行する case-run の Workflow Skill は単独起動防止の soft guard を維持し、Workflow Skill description の DO NOT USE FOR トリガーにより実効する。case-auto が case-run をインライン実行する場合も同一の Workflow Skill を正規情報源として読み込む。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-006
  artifact: design
  operation: update
  target: docs/designs/commands/case-auto.md
  target_area: "## 現在の動作"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-auto.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-27"
  content: |
    ## 現在の動作

    処理段階（外部から意味のある順序）。
    各段階の詳細手順は Workflow Skill（`agentdev-workflow-case-auto`）が正規情報源である。
    複数対象を処理する場合、各 orchestration stage は stage 内最大並列・stage 間全対象収束（fan-in）で進行する（REQ-034-025。対象ごとの縦切り pipeline として実行しない）。

    - 入力解決
      - 実行開始時刻の記録（REQ-034-023）（JST、人間が読みやすい形式で case_auto_started_at 変数に保持）
      - Issue番号/URL入力モード（^\d+$ または GitHub Issue URL の場合、Root Case の durable state に基づく継続工程へ分岐）
      - 要件doc入力モード（引数なし時は `.agentdev/drafts/req-draft-*.md` 全件処理がデフォルト / 明示パス指定時は当該draft / セッション指定キーワード時はセッション内要件doc参照、暗黙判断は行わない）
    - work_type 読取（draft-data から取得する参考情報。パイプライン分岐には使用しない）
    - 工程分岐（work_type 固定分岐ではなく入力状態と artifact_actions による動的判定）
      - 要件doc入力: stage 1 case-open（例外経路時は case-revise）→ stage 2 case-ready → クリーンアップ検証ゲート（stage 2 対象群収束後・stage 3 開始前）→ stage 3 case-run（インライン）→ stage 4 case-close。stage 1 の収束条件には全対象確立後の横断依存検査の実施を含める（並列 case-open によって兄弟対象をタイミング依存で欠落させない。実現手順は Workflow Skill references）（REQ-034-025、RU 方向4の Design 受け皿）
      - 再合意済み Definition 変更: stage 1（case-revise → stage 2 case-ready）→ クリーンアップ検証ゲート → stage 3 case-run（インライン）→ stage 4 case-close
      - Issue番号/URL入力: Root Case の正規状態、Epic 実行構成、既存成果物から現在 stage を最も早い未収束 stage として再構成する（REQ-034-025、REQ-006-114）。再合意済み変更がある場合は case-revise から開始する
      - artifact_actions は case-ready の Definition action 入力へ渡し、work_type 固定分岐には使用しない
      - auto_gate preflight（auto_gate.auto_ready が false または未解決項目が残る場合は停止）
    - 各工程の実行
      - 委譲工程（case-open / case-ready / case-revise / case-close）: 各コマンド委譲契約に従い実行担当サブエージェントとして起動。委譲起動不能時に delegation-unavailable 報告（REQ-002-003/004）
      - case-run（インライン実行）: case-auto が case-run の Workflow Skill（`agentdev-workflow-case-run`）を正規情報源として読み込み、準備/クリーンアップフェーズを自ら実行。実行担当サブエージェント委譲フェーズでは case-auto から直接実行担当サブエージェントへ委譲（委譲起点の折りたたみ/002）。adapter skill（agentdev-case-run-execution-adapter）を case-auto が読み込む
      - 結果状態の4次元集約（REQ-034-031）: 各工程の output_contract から (1) 工程結果 pass/warn/fail、(2) artifact_action 適用結果 applied/skipped/failed/no-op、(3) 定義適用工程完了状態、(4) OU ライフサイクル完了状態を収集し混同なく保持する。集約規則の詳細は後述「結果状態の4次元集約（REQ-034-031）」セクション
    - Wave 反復制御（Epic Issue 指定時）
      - case-auto が Epic Issue 番号を記録。Epic Issue 本文の実行構成から Wave 構成、各子Issue 状態を読み取る（読み取りのみ。Epic Issue 本文の書き込みは case-close 相当の統合処理の責務）
      - case-auto が現在 Wave の未着手（pending）子Issue を認識し、Epic・Wave・Standard Issue を横断する共有 active Issue task 枠（REQ-034-027。上限・空き枠補充・起動間隔 10 秒は後述「runtime 制御契約」節と runtime-execution-model「runtime 制御ループ」節参照）で各子Issue へインライン case-run を実行。各子Issue の実行担当サブエージェントへ case-auto から直接委譲
      - case-run は単一 Issue 実行に専念し（REQ-031-015）、Wave 内子Issue の並列起動・fan-out/fan-in の制御は case-auto の orchestration が単一所有する（DEC-075）。case-run に独立実行枠は存在しない
      - completed-pr の子Issue がある場合、case-close(#epic) 相当の統合処理を Wave 反復を進行させる stage 3 内部処理として実施（統合処理は active Issue task の実行枠を消費しないが共有書き込みの直列化点として扱う。REQ-034-042）
      - 子 Issue の開始条件は必要な意味的依存条件の充足のみとする（依存充足ゲート・スロット型キュー。DEC-051）。Wave 収束（全子 Issue の実行結果確定）を後続の子 Issue 開始の前提としない。Wave 構成は意味的依存 DAG から導出される実行構成の記録単位として維持する（REQ-035-016）
      - 実装本体・手順の詳細は Workflow Skill（`agentdev-workflow-case-auto`）が単一所有し本 Design は複製しない。Wave 実行制御の単一所有は case-auto orchestration stage 3（「runtime 制御契約」節・DEC-075）が担う
    - 工程間の状態引き継ぎ（Issue番号、PR番号、RU ファイルパス、capture 対象情報を最終工程まで保持）
    - 複数REQ対応（case-ready の確定結果から複数 REQ doc または scale:large 検出時、確定済みの Issue 構造に従う）
    - 停止条件の検出（停止時タイミング情報の追記。11項目の停止条件いずれかを検出時、実行停止。人間に留保された判断（REQ-096-005）の新規確定では Root Case へ req-define 再合意を要旨とする報告をコメントへ記録する）
    - 完了報告（タイミング情報追記。インライン実行の適用を記録。結果状態の4次元報告（REQ-034-031）を含める）

    ### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）

    詳細は references/delegation-fallback.md を参照（遅延読み込み）。
    ### 環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）

    詳細は references/delegation-fallback.md を参照（遅延読み込み）。
- id: ACT-DESIGN-007
  artifact: design
  operation: update
  target: docs/designs/commands/case-auto.md
  target_area: "## v3 epic-wave-model Design からの吸収"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-auto.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-30"
  content: |
    ## v3 epic-wave-model Design からの吸収

    v3 epic-wave-model Design が所有していた orchestration stage モデル、ドラフト間並列実行モデル（REQ-034-025〜029）、execution_unit 並列 orchestration、case-auto 停止条件と停止理由分類のうち case-auto 実行側の運用契約は本 Design の規定へ吸収された。旧 Design は削除済みであり、対応関係の記録は Git 履歴で担保する（REQ-103-020）。

    - orchestration stage: case-auto 内部工程を stage として構成し、ドラフト間並列実行は stage 3 で共有 active Issue task 枠（REQ-034-027、起動間隔 10 秒。Epic・Wave・Standard を横断する単一所有枠、DEC-075）とする
    - ドラフト間並列実行モデル: 複数 draft（OU 群）を依存グラフから解析し、並列実行可能性に基づいて同時起動する。直列化の単位は runtime-execution-model「直列化単位表」に従う
    - 停止理由分類: 停止条件の発生時に停止理由を分類して報告する。user-decision-required は result enum の状態ではなく停止理由分類として維持する（lifecycle-state-machine 異常・例外状態と回復経路）
- id: ACT-DESIGN-008
  artifact: design
  operation: update
  target: docs/designs/commands/case-auto.md
  target_area: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-036（DEC-038/039 が補完））"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-auto.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替えと見出し改名。"
    observed_evidence: "見出し改名 (組立スクリプトの検証対象外)。"
  content: |
    ## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））

    詳細は references/parallel-orchestration.md を参照（遅延読み込み）。
- id: ACT-DESIGN-009
  artifact: design
  operation: update
  target: docs/designs/commands/case-auto/references/parallel-orchestration.md
  target_area: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-036（DEC-038/039 が補完））"
  source_items: [AG-017, AG-016]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-auto/references/parallel-orchestration.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (節全体。下位節を含む) と見出し改名、AG-016 の用語置換。"
    observed_evidence: "見出し改名 (組立スクリプトの検証対象外)。下位節 (処理単位の一級概念化、並列実行の判定、runtime 制御契約、execution_unit 群反復制御への一般化、停止理由分類) の変更を含む。"
  content: |
    ## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））

    case-auto は case-open が生成した execution_unit 群（standard | epic の混在）を orchestration 対象とする（REQ-034-018）。
    従来の「単一 Epic の Wave 反復制御」を「複数 execution_unit 群反復制御」へ一般化する。
    case-auto は case-open の判定結果に従い、Standard Issue と Epic 子 Issue を単一 Issue の case-run で実行する（Epic 子 Issue は stage 3 のインライン case-run。case-run(#epic) 独立経路は廃止済み。薄いオーケストレーター原則、Issue 階層決定・子 Issue 選択・Epic 化判定の委譲を維持）。
    Issue 階層決定、子 Issue 選択、Epic 化判定の判断ロジックは持たない。

    ### 処理単位の一級概念化（現行の責務体制は DEC-073（DEC-038/039 が補完））

    case-auto は処理単位を一級概念として扱う（REQ-034-035）。
    処理単位は少なくとも次の意味を持つ。

    - 安定した識別子
    - 入力
    - 出力
    - 依存関係
    - 所有対象
    - 現在状態
    - 完了条件
    - 検証結果
    - 必要な場合の worktree との対応

    処理単位の具体的な格納形式、スキーマは本 Design の対象外とし、Design 側（orchestration 層の詳細仕様）で確定する。
    Git 上の変更を伴う並列処理では処理単位を worktree で隔離する（REQ-035-011）。

    依存関係上独立した処理単位は並列実行可能と判定する。
    実行可能な処理単位、並列可能性、合流条件、一部失敗時の全体状態遷移は ADF 側の判断として所有し、実際に起動するエージェント数、起動 API、実行基盤固有の並列化手段は正規契約へ固定しない（REQ-034-036）。
    並列処理の一部が失敗・中断した場合、完了済み処理を未完了へ戻さず、全体の次状態を規則に従って判定し、必須処理単位が揃っていない状態で後続処理へ進まない（REQ-035-011）。

    ### 並列実行の判定

    並列可否は連結成分（必須依存のみをエッジとする）で判定する（REQ-034-013）:

    - 必須依存がない複数 execution_unit 間（Epic 間、Standard 間、混在）は並列実行
    - 同一 Epic 内の子 Issue 間は意味的依存で順序づけ、依存充足済みの子 Issue からスロット型キューで投入する（REQ-034-012）
    - 技術的依存レベル（L0-L3）は並列判定軸から外す。ファイル衝突（L2）があっても並列を許容し、PR マージコンフリクトは後続 PR の rebase で解決する（REQ-034-013, REQ-031-003）

    グローバル並列上限は設定しない（REQ-034-013）。
    実行並列上限は 1 回の orchestration の stage 3 全体で共有される active Issue task 数の上限（REQ-034-027、数値 5）として case-auto が単一所有する（DEC-075）。
    Epic、Wave、Standard Issue、case-run 呼出しごとの独立した実行枠は設けない。N 個の execution_unit が並列実行された場合も、stage 3 全体で共有される active Issue task 数のみが制御対象となる。論理上限と harness の同時起動制限（bg task API 上限等）は切り離し、harness 制限は adapter・実装制約（キューイング・バンドリング等）として扱い、論理上限の値の根拠としない（DEC-075）。

    ### runtime 制御契約

    stage 3 の runtime 制御ループは case-auto が所有し、次の契約に従う（REQ-034-040〜045、REQ-035-016、REQ-035-017、DEC-075、DEC-042。詳細は runtime-execution-model「runtime 制御ループ」節）:

    - 共有 active 枠: 1 active task は 1 Issue への実装実行委譲であり、Epic・Wave・Standard Issue を横断して active Issue task 数が上限（現行 5）を超えない
    - 空き枠補充: 各 Epic の依存充足済みの子 Issue（Wave の前後を前提としない）と Standard Issue から開始条件を満たす Issue を候補として認識し、active 数が上限未満で実行上の安全条件を満たす候補がある限り補充する（横断補充は best-effort でなく必須）。最初に起動した全 task の完了を待つ固定 batch 方式を取らず、起動間隔（10 秒）と局所的な競合回避の運用は維持する（REQ-034-040）
    - 状態管理: Issue 実行の状態を pending、ready、active、実行結果確定で区別して管理する（REQ-034-041）
    - 再開: 再開時は既存の active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない（REQ-034-041）
    - 統合処理: 統合処理（マージ・クローズ相当）は active Issue task の実行枠を消費しないが、共有書き込みの直列化点として扱う（REQ-034-042）
    - 依存充足ゲートとスロット型キュー: 子 Issue の開始は当該子 Issue に必要な全ての意味的依存条件の充足（必要な統合・マージの完了を含む）のみを条件とし、Wave 収束（全子 Issue の実行結果確定、未処理・実行中・状態不明なし）を後続の子 Issue 開始の前提としない（完了即次投入のスロット型キュー）。Wave 構成は意味的依存 DAG から決定的に導出される実行構成の記録単位として維持し（REQ-061-038）、依存充足の判定には wave-gate の依存充足ゲート純関数を再利用する。blocked、failed、delegation-unavailable は依存充足とはみなさない（REQ-034-012、REQ-035-016、REQ-035-017）。依存関係のある Definition merge は排他維持する
    - 重複の実行時検出: stage 3 の委譲前に同一 Wave 内の子 Issue 間で変更対象ファイル集合の重複を検出し、一時直列化・変更対象の調整・merge 順序・衝突解消担当の判断に用いる。変更対象集合が取得不能な子 Issue を含む場合は比較を省略せず検出不能として報告する（REQ-034-043、REQ-035-012）
    - Wave 表現: Wave 表現は子 Issue 数の上限を持たない（Epic サイズ上限のみ適用）。runtime 上の batch や一時直列化を Wave 分割として永続化しない（DEC-075）
    - 並列維持（REQ-034-028、REQ-034-044、DEC-042）: 並列実行は必須であり、実行環境由来の障害（background task の消失、親 run の中断、プロバイダー障害等）を理由とする同期逐次実行（順次フォールバック）への切替を行わない。並列起動が当該 stage の起動可能対象集合に対して1件も成立しない場合は、直列化で完了を装わず停止理由「並列起動不能」（原因の断定を含まない）と再開可能性を報告して停止する。再開時は REQ-034-025 の再開契約および REQ-034-041（再開時の active task 計上、同一 Issue の二重起動防止）に従うことを条件に、durable state（Issue、PR、RU、draft、bg task 状態、worktree の git 状態）を照合して未完了かつ再試行可能な対象のみを特定し、起動間隔契約（最初の委譲は直ちに開始、以降の委譲起動ごとに間隔を置く、同一ツール呼び出し一括ブロックでの複数起動を行わない、前 task の完了待ちを起動の条件にしない）に従う staggered background fan-out で並列再委譲し、並列性の回復を resume の反復で追求する（反復に回数上限を設けない）。REQ-034-029 の状態別回復（親ループによる代行回復を含む）および REQ-034-030 のコンフリクト解消再委譲は本条の対象外とし各既存契約に従う

    ### 委譲指示の構築規律（case-ready・case-close の並列委譲起動）

    stage 2（case-ready 委譲起動）と stage 4（case-close 委譲起動）の委譲指示は、本書の並列実行契約（「並列実行の判定」「execution_unit 群反復制御への一般化」）を実行文言に反映して構築する。本節は既存契約の変更ではなく、委譲指示の構築規律を明示する。

    - 委譲指示は独立した対象全体の逐次実行を命じない。独立対象は並列起動し、必須依存で結合された対象群のみを局所的に順序づける。stage 間の順序（stage 間 fan-in）と stage 内の対象間順序を混同しない
    - 競合する共有書込み（main への merge、push、採番、AUTOGEN 索引更新、同一 Epic Issue 本文更新）は競合対象を特定した上で当該部分のみ直列化し、競合の存在を隠さない
    - 並列起動が1件も成立しない場合は「並列起動不能」停止に従い、逐次実行による成功偽装をしない
    - 委譲指示の静的検査（指示文言の確認）、局所排他の検証、実 workflow の並列実行確認（対象別の起動・処理・終了証跡）を区別する。静的検査だけを実行時の並列性の証明として扱わない
    - stage 4（case-close 委譲起動）の委譲指示の MUST DO には、Design 状態評価（対象 REQ に関係する draft Design の棚卸し制）と Design README（docs/designs/README.md）status 列更新を必須項目として含める。委譲指示は、委譲先 workflow skill が契約する STEP 表と MUST DO 義務を網羅確認してから構築し、指示から落ちた工程が委譲先で実行されないことを前提に項目漏れを作らない。本項目は case-close の Design 状態評価契約（REQ-032-024〜026）の実行を委譲指示構築側で確実にする規律であり、case-close 側の棚卸し評価手順は変更しない

    ### blocked 部分停止、ready 継続判定フロー

    各 execution_unit の状態（closed/blocked/failed/running/ready）を読み取り、以下の判定フローで orchestration する（REQ-034-035, REQ-034-015）:

    | execution_unit 状態 | case-auto アクション |
    |---|---|
    | ready | 起動（共有 active Issue task 枠でインライン case-run を起動。case-run は常に単一 Issue 実行） |
    | running | 完了待機 |
    | completed | case-close 相当処理へ進行 |
    | blocked | 当該 execution_unit のみ停止。他の ready 対象は継続 |
    | failed | 当該 execution_unit のみ case-close 対象外。他の completed-pr は case-close 対象 |

    **終了条件**: 全 execution_unit が closed/blocked/failed になったら終了する。
    一部 blocked が残存する場合は partial blocked として報告する（REQ-034-015）。

    ### execution_unit 群反復制御への一般化

    従来の「単一 Epic の Wave 反復制御」は execution_unit 群反復制御の特殊ケース（execution_unit = 1 件の Epic）となる。
    execution_unit 群の実行は orchestration stage を stage 内最大並列・stage 間全対象収束で制御し、execution_unit 単位の縦切り pipeline（各 unit が case-run → case-close を先行完結する実行）として制御しない（REQ-034-025）。

    - execution_unit が standard issue の場合: stage 3 で case-run(standard) を実行し、stage 3 の対象群収束後に stage 4 で case-close を実行
    - execution_unit が epic issue の場合: stage 3 で Wave 反復制御を完遂する（子 Issue へのインライン case-run 実行と case-close(#epic) 相当の統合処理の反復。制御は case-auto stage 3 が単一所有し、case-run は単一 Issue 実行として呼び出される。DEC-075、REQ-031-015）。Wave 間および最終 Wave の case-close(#epic) 相当の統合処理は Wave 反復を進行・完遂させる stage 3 内部処理であり、stage 4 の開始とはみなさない。stage 4 では追加の case-close を行わない

    OU 逐次処理（REQ-034-011）は、必須依存で結合した execution_unit 群に適用される。
    必須依存のない execution_unit 群は順序を問わず並列実行できる（REQ-034-011 例外条項）。

    共有書き込みの局所直列化（REQ-034-026）の対象範囲と単位は、共有資源カテゴリごとに次のとおりである。

    - main への merge / push はリポジトリ単位で直列化する
    - 同一 Epic Issue 本文への更新は Epic 単位で直列化する（per-Epic 単一書き手。無関係な Epic 間は並列可）
    - 採番・AUTOGEN 索引更新はグローバルに直列化する
    - 対象固有ファイルは対象単位で並列実行可

    lock、queue、scheduler 方式は本 Design の範囲外とする（REQ-034-036）。

    #### 段階派遣の single-flight 保護（REQ-034-047）

    stage 3 の段階的派遣（case-ready 起動、子 Issue 起票を含む）は、同一 orchestration 対象（Epic / Wave 単位）ごとに single-flight とする。進行中の派遣が存在する場合、後行の派遣要求は新規派遣を行わず既存派遣の再利用（待機・合流）へ切り替える。

    - 進行中派遣の検出は、当該 orchestration 対象に紐付く Issue 状態・実行記録から判定する。lock / queue / scheduler 方式は範囲外（REQ-034-036）と同様に、本節は共有状態への書き込み順序と再利用の判断のみを規定し、新規の同期機構を導入しない
    - 子 Issue の新規作成は、作成前に既存オープン Issue の検索（重複検知）を前置し、既存 Issue の再利用を優先する（冪等性。Epic #3457 の二重派遣・子 Issue 重複事例の再発防止）
    - 二重派遣を検知した場合は、後行インスタンスが先行インスタンスの最終状態を確認してから是正（重複子 Issue の無力化・クローズ）し、先行結果の自動破棄を行わない

    ### 結果集約

    各 execution_unit の結果（completed-pr / blocked / failed / delegation-unavailable）を case-auto が集約し最終判定に反映する（REQ-034-031）。
    親コンテキスト非累積原則に従い、実装詳細は保持せず Issue / PR 状態から再読込する。

    ### 停止理由分類（REQ-034-015/108 拡張）

    case-auto は停止時に停止理由を以下の分類で報告する。本節が停止理由分類（10分類）の値域・定義・対応（実行結果状態、利用者判断の要否、再開入口）の単一原本であり、Workflow Skill（`agentdev-workflow-case-auto`）の実行参照文書・停止報告・再開指示は本節の分類値を列挙し本節を名前で参照する（配布物本文に REQ/Decision 識別子の新規参照を追加しない）。分類は再開コマンド選択とユーザー通知の精度向上が目的であり、HITL 境界の変更ではない。本節は分類の新設・廃止を行わず、現行10分類の値域を維持する。

    本節は次の概念を区別する。停止条件（いつ停止するか。全量は REQ-034-015）、停止理由分類（なぜ停止したかの報告分類。本節の10分類）、原因別処理（失敗・停止理由の原因分類。8原因分類は REQ-096-012）、停止種別（Case 失敗 blocked / failed と区別される報告種別。infra-transient）、停止伝播に付随する報告分類（user-decision-required。分類一覧の値ではない）。検出・分類適用・報告の手順は Workflow Skill が所有し、本節はこれらを複製しない。

    | 分類 | 定義 | 対応停止条件 | 実行結果状態 | 利用者判断の要否 | 再開入口 |
    |---|---|---|---|---|---|
    | req-define 合意要件からの逸脱 | case-open または後続工程が合意済み要件、対象外、受け入れ条件を変更した場合、合意されていない機能要件または制約を追加した場合、合意済み OU を欠落・統合・分割して要件の意味を変更した場合 | (1) | blocked（要件再合意が必要） | 要 | req-define での再合意後に case-auto を再開（Root Case 指定） |
    | command 契約・実装不整合 | execution_unit へ分割可能であるにもかかわらず case-open が単一 Epic 子 Issue 上限により停止した場合、case-open または後続工程の実装が契約へ整合していない場合、構成生成事前検証（REQ-032-015）が実装されていない場合 | (11) | fail（実装・契約側の欠陥） | 原則不要（実装の修正） | 実装修正後に case-auto を再開 |
    | 要件未合意のスコープ拡大 | 合意されていないスコープが実行中に追加された場合 | (2) | blocked（要件再合意が必要） | 要 | req-define での再合意後に case-auto を再開 |
    | repo 外実体変更 | DB マイグレーション実行、デプロイ/apply、クラウドリソース操作、外部SaaS設定変更、課金、権限、認証情報変更が必要な場合 | (3)(4)(5)(6) | blocked（repo 外操作の実行待ち） | 要（repo 外操作の実行判断） | 利用者による repo 外操作の実行・承認後に case-auto を再開 |
    | CI/test/lint 失敗 | コンフリクト解消モデル（v2:ADR-0132）の Level 2 まで試行しても自己修復不能な場合 | (7)(8) | fail | 原則不要（実装・検証の修正） | 修正後に case-auto を再開 |
    | branch 削除検出 | 作成元不明 branch / user-owned branch / 他作業 branch の削除を検出した場合 | (9) | blocked（削除判断待ち） | 要（削除の判断） | 利用者の削除判断後に case-auto を再開 |
    | 未コミット変更の帰属不明 | 変更の由来が不明で安全に続行できない場合 | (10) | blocked（帰属確認待ち） | 要（帰属の確認） | 帰属確認後に case-auto を再開 |
    | 上位合意矛盾 | bounded parent decision resolution で decision_context が現行正規情報源間の矛盾に起因し、既存正規契約から導出できない場合に限る。解決可能な不一致は権威優先で解消して自走停止にせず、未解決規範矛盾に該当する場合のみ本分類で報告する（REQ-034-034、DEC-008 決定3） | —（STEP-6 経由） | blocked（矛盾解消待ち） | 要（矛盾の解消判断） | 矛盾解消（finding 経路を含む）後に case-auto を再開 |
    | 新規ユーザー判断事項 | 同 decision_context が、新しいユーザー価値判断、対象範囲変更、外部契約変更を必要とし、正規契約から導出できず case-auto に委譲された裁量（REQ-096-015）の範囲外である場合、すなわち人間に留保された判断（REQ-096-005）の新規確定を要する場合（REQ-034-034、DEC-008 決定4） | —（STEP-6 経由） | blocked（新規判断の確定待ち） | 要（人間に留保された判断の新規確定） | req-define での再合意後に case-auto を再開 |
    | 並列起動不能（実行環境由来） | 停止条件11項目に対応しない独立停止事由。当該 stage の起動可能対象集合に対して背景起動が1件も成立しない場合。原因の断定を含まない。delegation-unavailable との弁別基準は「委譲起動不能時の扱い」節を参照（REQ-034-028、REQ-034-044、DEC-042）。停止報告には起動試行履歴（試行回数、起動成立数、最終成功起動時刻）を含める（REQ-034-045） | —（独立停止事由） | 停止（並列性の回復待ち） | 要（実行環境の回復運用） | 実行環境の回復後に durable state からの冪等再開（REQ-034-044） |
    infra-transient（ツール基盤故障）は停止種別であり、本表の分類軸ではない。Case 失敗（blocked / failed）と区別して報告し、判定条件（単一ツール恒常失敗・プロセス生存・再試行無効・他経路正常の4条件同時成立）と回復経路は「infra-transient（ツール基盤故障）停止分類」節が所有する。

    user-decision-required（adversarial-review 由来）は停止伝播に付随する報告分類であり、本表の分類軸ではない（case-run result enum の第5状態でもない）。受領した decision_context はまず bounded parent decision resolution へ入力し、上位合意矛盾・新規ユーザー判断事項のいずれかに帰着した場合に限り自走停止してユーザー判断を待機し、正規契約から導出可能なもの・委譲された裁量の範囲内のものは回答して当該下位の resume point から再開する（位置づけは「user-decision-required の位置づけ（REQ-014-012）」節）。

    execution_unit 分割可能性があるにもかかわらず case-open が停止した場合、「req-define 合意要件からの逸脱」ではなく「command 契約・実装不整合」として報告する。
    これは case-open の契約・実装不整合であり、要件doc側の問題ではない。

    「上位合意矛盾」「新規ユーザー判断事項」は bounded parent decision resolution（REQ-034-032〜034、DEC-008）で case-auto が decision_context を自律解決できない場合の停止理由分類である。
    case-auto は正規契約から導出できる（REQ-096-003）、または case-auto の工程進行・実行調整に委譲された裁量（REQ-096-015）の範囲内にある decision_context を自律解決するが、それらの範囲外のものは本2分類のいずれかへ分類してユーザーへ返す。
    本分類は REQ-096-012 の失敗・停止理由の原因別処理（8原因分類: 実装不具合、証拠不足、外部依存障害、運用前提不足、上流投影不備、解決可能な不一致、未解決規範矛盾、人間留保判断）と対応し、各原因に対する回復責務の判定は REQ-096-012 を正とする。
    詳細は後述「bounded parent decision resolution（REQ-034-032〜034、DEC-008）」節を参照。

    詳細な停止条件の全量は REQ-034-015（本拡張で11項目）を参照。

    ### infra-transient（ツール基盤故障）停止分類

    infra-transient はツール基盤（harness・Custom Tool 実行環境）の故障に起因する停止種別であり、
    Case 失敗（blocked / failed）と区別して報告する。判定条件は次の4条件の同時成立とする:

    1. 単一ツールの恒常失敗（再試行でも成功しない、決定的な失敗）
    2. プロセス生存（長寿命実行プロセス自体は生存し、HTTP API 等は応答する）
    3. 再試行無効（同一プロセス内での再試行が成功しない）
    4. 他経路正常（git・DB・ローカル FS 等の他の実行経路は正常に動作する）

    infra-transient と分類した場合、停止報告に回復経路を記載する: supervisor 等による harness 再起動で
    回復可能であること、および durable state（Issue、PR、RU、draft、git 状態）からの冪等再開が成立する
    こと。停止理由の分類は case-ready / case-run / case-close の停止報告を case-auto が集約する既存構造に
    のせ、各 workflow の停止報告形式に infra-transient の分類と回復経路の記載欄を反映する。
    harness 側の修正（fresh process 分離・自動再初期化）は本リポジトリの対象外とする。

    ### コンフリクト解消モデル（3レベルエスカレーション）（REQ-003, v2:ADR-0132）

    PR マージコンフリクト発生時は、以下3レベルのエスカレーションで解消を図る。
    各レベルを試行しても解消できない場合のみ次のレベルへ進む。
    機械的競合（rebase で自動解決可能）は停止条件に含まず、Level 1 で case-close が解消する。

    | Level | 実行主体 | 解消手法 | 失敗時 |
    |---|---|---|---|
    | Level 1 | case-close | `git rebase` による機械的解消。自動解決時は再マージ（REQ-003-001） | case-auto へエスカレーション（REQ-003-002） |
    | Level 2 | case-auto | 両PRのdiffを読み取りコンフリクト箇所を特定し、コンフリクト文脈を付けて case-run へ再委譲。最大2回（元の並列実行を含む計3回の case-run 実行）（REQ-003-003/004） | Level 3 へ |
    | Level 3 | case-auto | マージ順序変更、blocked 単位の隔離（REQ-034-035 拡張） | 停止 |

    **停止条件の段階化**: case-auto はコンフリクト解消に対して常に全力で解消を図る。
    発生元（同一 case-auto 内、別 case-auto 跨ぎ）に関わらずアクセス可能な文脈を総動員する（REQ-003-005）。
    停止条件は Level 2 の再委譲を上限回数（2回）試行しても解消しない場合とする（REQ-003-006）。
    Level 1 で解消できる機械的競合は case-auto の停止条件から除外する。

    Level 1 の rebase 実行、エスカレーション判定は case-close の責務（`docs/designs/commands/case-close.md` コンフリクト解消 rebase パス参照）。
    case-auto は Level 2/3 のオーケストレーション級判断を担う。

    **Level 2 解消レシピ（AUTOGEN ブロックの競合）**: AUTOGEN ブロック（README 索引、件数キャプション、メトリクス表等）の競合は、手動での競合解決を行わず「新 base 上での再生成」で解消する。先にマージ済み PR を取り込んだ新 base（main）上で `generate_indexes.ts` を再実行し、再生成結果で当該 AUTOGEN ブロックを解消する。この経路を Level 2 の正道とし、AUTOGEN ブロックに対する手動マージを試行しない。
- id: ACT-DESIGN-010
  artifact: design
  operation: update
  target: docs/designs/commands/case-auto/references/stop-propagation.md
  target_area: "## adversarial-review 由来の停止伝播（case-auto の停止伝播受領）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-auto/references/stop-propagation.md"
    destination_selection_reason: "停止伝播節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-12"
  content: |
    ## adversarial-review 由来の停止伝播（case-auto の停止伝播受領）

    本節は case-auto が下位 command（case-run インライン実行、工程委譲）から adversarial-review 由来の停止信号を受領した際の停止伝播挙動を所有する（REQ-015-012）。
    共通契約（REQ-014）の正規定義は重複せず、各正規所有者を参照する（REQ-014-011）。

    - user-decision-required の位置づけ: 共通配布 Skill `agentdev-adversarial-review`（REQ-014-012。停止信号の状態遷移一般化は lifecycle-state-machine）
    - parent_decision_required / decision_context 適用: [delegation-contracts.md](../workflows/delegation-contracts.md)「review 経路での parent_decision_required / decision_context 適用」節
    - 再 review 条件、再 review 停止条件: 共通配布 Skill `agentdev-adversarial-review`（REQ-014-007）

    ### user-decision-required の位置づけ（REQ-014-012）

    user-decision-required は case-run result enum（completed-pr / blocked / failed / delegation-unavailable）の第5状態ではなく、既存結果に付随する停止理由分類である（REQ-014-012、lifecycle-state-machine Design が正）。
    case-auto は user-decision-required を新規 result 状態として扱わず、result 4状態のいずれかに付随する分類として受領する。

    | 起源 | 受領形式 |
    |---|---|
    | case-run 起源 | result enum `blocked` に付随する停止理由として user-decision-required 分類を受領する |
    | 工程委譲起源（req-define、case-open、case-close 等） | 既存 status（pass/warn/fail/partial）+ `parent_decision_required` を通じて受領する |

    本節の停止理由分類は「停止理由分類（REQ-034-015/108 拡張）」節の分類軸とは独立する。
    同節は case-auto 自身の HITL 境界停止条件（11項目）の分類であり、user-decision-required は下位 command の adversarial-review 由来の停止信号の分類である。
    両者を混同しない。

    ### 停止伝播契約（REQ-015-012）

    case-auto は下位 command から user-decision-required + decision_context を受領した場合、まず bounded parent decision resolution（次節。REQ-034-032〜034、DEC-008）へ入力し、以下の優先関係で処理する。

    1. **限定的親判断解決の先行**: 正規契約から導出可能なもの・委譲された裁量の範囲内のものは、回答して当該下位の再開点（resume point）から再開する（REQ-034-032/033）
    2. **自走停止（上位合意矛盾・新規ユーザー判断等のみ）**: 上位合意矛盾、または新規ユーザー価値判断・対象範囲変更・外部契約変更等（REQ-034-034。人間に留保された判断〔REQ-096-005〕の新規確定を要する場合）に限り、対象 execution_unit（Issue）の処理を停止し、ユーザー判断を待機する。他の ready 対象の execution_unit がある場合は継続する（部分停止、REQ-034-035/016 準拠）
    3. **ユーザー提示**: decision_context（対象案、合意候補、未解決争点、推奨案と根拠、ユーザーに確定してほしい判断）をユーザーへ提示する（decision_context 構成は delegation-contracts Design が正）
    4. **resume point の記録**: 停止時の resume point を記録する。resume point は lifecycle-state-machine Design に従い、case-run 起源の場合は当該 Issue の case-run 再開ポイント（準備フェーズ、実装フェーズ、提出フェーズのいずれか）、工程委譲起源の場合は当該工程の委譲起点とする
    5. **resume point から再開**: ユーザー判断の解決後、resume point から処理を再開する。
    adversarial-review の再発動要否は共通配布 Skill `agentdev-adversarial-review` の `references/adversarial-review-protocol.md`「再 review の発動と停止」節に従い（REQ-014-007）、case-auto は独自に判断しない。
    adversarial-review 自体を恒久的な統制ゲートとしない（REQ-014-009）

    ### case-auto が行わないこと（REQ-015-012）

    case-auto は停止伝播において以下を行わない。
    これらは下位 command（case-run の場合は adapter 委譲内、工程委譲の場合は当該工程）の責務であり、case-auto は伝播と再開のみを担う。

    - **review 直接起動**: adversarial-review を直接起動しない（review 挿入境界は各 command Design が所有、REQ-015-001）
    - **finding 解釈**: adversarial-review の finding を意味解釈しない（finding の意味解釈は review 呼出元である下位 command の責務）
    - **採否**: finding の採用・不採用を決定しない（accepted finding の反映は review 呼出元の責務、REQ-014-006）
    - **再評価**: review 対象の再評価を行わない（再 review 条件の判定は共通配布 Skill `agentdev-adversarial-review`、REQ-014-007）

    case-auto は停止伝播受領において純粋な伝播経路として機能し、adversarial-review の意味的処理には関与しない。
- id: ACT-DESIGN-011
  artifact: design
  operation: update
  target: docs/designs/commands/case-close.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-close.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-36"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design であり、case-auto の orchestration による Workflow Skill load 時に本 Design が読み込まれる。入出力契約と確認境界の実行時契約は Workflow Skill が所有する（DEC-076。第4段以降は直接読込）。
    - workflow 実装本体（単一 Issue クローズと Epic Wave クローズの STEP 構成、内部手順、reference 構成）は Workflow Skill（`agentdev-workflow-case-close`）が所有し、本 Design はこれらを複製しない。
    - Workflow Skill の単独起動防止（soft guard）は、case-auto orchestration の委譲制御と Workflow Skill description の DO NOT USE FOR トリガーにより実効する。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-012
  artifact: design
  operation: update
  target: docs/designs/commands/case-close/references/design-inventory-and-final-eval.md
  target_area: "### 評価と記録"
  source_items: [AG-010]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-close/references/design-inventory-and-final-eval.md"
    destination_selection_reason: "棚卸し制の評価箇条書きを構造事実の提供へ更新する。"
    observed_evidence: "adt.ts verify OK: w5-03"
  content: |
    ### 評価と記録

    - 各候補について、当該 Case の実装・検証結果と Design の現在構造との整合を確認し、
      昇格（draft → accepted、designs/README.md status 列の同時更新）または見送りを確定する。
      整合確認の証拠は STEP-3-1（docs 検証・局所確認）の「Design 本文と実装の最終矛盾確認」
      結果に基づき、根拠を対応記録コメントへ残す（adversarial-review F3）
    - 判定器（agentdev-artifact-semantics finalize）は、対応宣言・検証資料の実在と対応の成立という
      構造的成立とその証拠一覧の提供だけを行い、確定を表す判定値（finalized、confirmed）を返さない。
      昇格判断（正式確定可否の意味判断）は本棚卸し制の評価手順（実装・検証結果と Design の現在構造との
      整合確認）で行い、判定器の構造事実だけを根拠に accepted へ昇格しない。構造的成立と、上流との
      内容整合および必要な検証が実際に成立していること（検証実態）を区別して評価する。Design の
      確定状態の反映は本確定フロー（正規の確定経路）でのみ行い、権限外の状態変更を行わない
    - 見送り時は見送り理由と再評価契機を当該 Case の Issue への対応記録コメント（検証差分節）へ記録し、現在 Design 本文へ作業履歴として新規保存しない（REQ-032-025、REQ-001-003、REQ-001-015）。新規の一時成果物種別・新規ドメイン状態は作らない。再評価契機を持つ未解決の見送り事項は追跡Issue として育成できる。再実行時の冪等認定（REQ-032-026）の参照先は対応記録コメントの既存見送り記録であり、契約切替前に Design 本体へ保存済みの見送り記録は純化除去時に対応記録コメントへ移設し、冪等認定の参照対象が消失しないようにする
    - 見送り（評価実施・確定不可）と未評価（評価未実施）を区別して記録する
- id: ACT-DESIGN-013
  artifact: design
  operation: update
  target: docs/designs/commands/case-open.md
  target_area: "## 承認・HITL 境界"
  source_items: [AG-015]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-open.md"
    destination_selection_reason: "承認・HITL 境界節の caller integration 共通契約の参照を共通配布 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: m-09"
  content: |
    ## 承認・HITL 境界

    - case-open 自身の承認点を持たない（req-define で壁打ち合意済みの要件 doc を入力とし、Root Case 確立を自動実行する）。
    - 要件が曖昧で Root Case を確立できない場合は停止する（REQ-030-006）。
    - adversarial-review 審議で unresolved なユーザー判断事項が残る場合は、Root Case 作成（最初の GitHub Issue 作成）へ進まない（REQ-014-009、共通配布 Skill `agentdev-adversarial-review` の caller integration 共通契約）。
- id: ACT-DESIGN-014
  artifact: design
  operation: update
  target: docs/designs/commands/case-open.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-open.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-37"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design であり、case-auto の orchestration による Workflow Skill load 時に本 Design が読み込まれる。入出力契約と確認境界の実行時契約は Workflow Skill が所有する（DEC-076。第4段以降は直接読込）。
    - workflow 実装本体（STEP 構成、内部手順、reference 構成）は Workflow Skill（`agentdev-workflow-case-open`）が所有し、本 Design はこれらを複製しない。
    - Workflow Skill の単独起動防止（soft guard）は、case-auto orchestration の委譲制御と Workflow Skill description の DO NOT USE FOR トリガーにより実効する。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-015
  artifact: design
  operation: update
  target: docs/designs/commands/case-open/references/adversarial-review-insertion.md
  target_area: "## adversarial-review 挿入境界（case-open）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-open/references/adversarial-review-insertion.md"
    destination_selection_reason: "共通 caller integration 契約の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "H1 と H2 が同題のため組立スクリプトの target_unique を通らない。適用時は 12 行目の H2 節を対象とする (差分 3 行)。"
  content: |
    ## adversarial-review 挿入境界（case-open）

    本節は case-open への adversarial-review caller integration（REQ-015-009）の挿入境界を case-open 固有の側面で所有する。
    共通 caller integration 契約（任意性、QG/HITL 非代替、副作用禁止、accepted finding 反映責務、再 review 条件と停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節が正であり、本節は case-open 固有の挿入位置、発動条件、変更影響別再実行ルール、最初の副作用との順序のみを規定する（REQ-014-011）。

    ### 挿入位置（REQ-015-009）

    review 挿入位置は「Root Case 本文候補と Definition Package 構成案確定後・最初の GitHub Issue 作成（Root Case 作成）前」である。
    REQ-030 への縮小に伴い、かつて case-open が構成していた execution structure（Epic / Wave / Issue 構成）と完了条件（QG-2 検証）の配置は case-ready に確定している（QG-2 の配置の正は quality-gate-model Design と agentdev-quality-gates の QG-2 reference の配置の表。2026-11-17 の利用者判断）。そのため review 対象は case-open が現に構成する2者である。

    ### 発動条件判定 Step（REQ-015-001、REQ-015-002、REQ-015-003）

    発動条件判定と review 呼出を分離する（REQ-015-001）。
    発動条件判定 Step は default-on 原則（REQ-015-002、REQ-014-013）と skip 条件（REQ-015-003）を評価する。

    - **default-on（原則実行）**: case-open は adversarial-review を原則実行する。Root Case 本文候補、Definition Package 構成案のいずれかに意味的決定が存在する場合に発動する。
    - **skip 条件**: Root Case 本文候補が合意済み入力（draft-data）の機械的投影のみで新しい意味的決定を含まない場合、adversarial-review を省略して Root Case 作成へ進める（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。
    - **明示指定時の取扱い**: ユーザーが review の実施を明示的に指示した場合は、通常のユーザー指示としてその場で実行する。専用の検出、専用フラグ、Issue 本文への専用保存、後工程への専用伝播、skip 条件の専用上書き処理を持たない（REQ-015-002）。

    ### review 呼出 Step（REQ-015-001）

    発動条件判定 Step で発動と判定された場合、review 呼出 Step で adversarial-review を呼び出す（REQ-015-001）。

    - **委譲契約**: adversarial-review は `semantic_review`（書き込み禁止型）として適用する（[delegation-contracts Design](../workflows/delegation-contracts.md)「adversarial-review との委譲契約接続」節）。adversarial-review 自身は対象ファイル、Issue、PR、git 操作を行わない（REQ-014-004）。
    - **review 対象**: Root Case 本文候補、Definition Package 構成案の2者。
    - **採用後戻り先**: Root Case 本文候補に関わる finding は本文候補生成へ戻し再評価する。Definition Package 構成案に関わる finding は構成案評価へ戻す。accepted finding の対象候補への反映は case-open（呼出元）の責務である（REQ-014-006）。
    - **unresolved 時の取扱い**: 未解決のユーザー判断事項が残る場合、Root Case 作成へ進まない（REQ-014-009）。工程委譲起源であるため、既存 status（pass/warn/fail/partial）に unresolved 判断事項を付加し、case-auto 経由時は user-decision-required 停止理由分類として伝播する（REQ-014-012、[lifecycle-state-machine Design](../workflows/lifecycle-state-machine.md)「adversarial-review 由来の停止信号」節）。
    - **呼出失敗時**: adversarial-review の呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し、利用不能を報告した上で従来フローと既存 QG/HITL を維持する（REQ-014-010）。

    ### 変更影響別の再実行ルール（REQ-014-007）

    review の結果反映で review 対象の意味内容が変更された場合（REQ-014-007）、変更影響範囲に応じて次の4パターンのいずれかを実行する。

    | 変更影響 | 再実行対象 | 根拠 |
    |---|---|---|
    | Root Case 本文候補のみ変更 | 本文候補の再生成 | 本文候補の意味内容を最新化する |
    | Definition Package 構成案のみ変更 | 構成案の再評価 | 構成案の意味内容を最新化する |
    | 両方が変更 | 本文候補の再生成と構成案の再評価 | 両方を再実行する |
    | 意味内容変更なし | 再実行不要 | review 対象の意味内容に変更がないため、Root Case 作成へ進む |

    4パターンのいずれかを完了した後、意味内容変更から新たな本質的争点が生じ得る場合のみ再 review を発動できる（REQ-014-007）。
    同一 finding を新証拠・新前提・異なる failure condition・未評価範囲なしに再起票しない。
    再 review の停止条件（REQ-014-008）を満たした場合、Root Case 作成へ進む。

    ### 最初の副作用（Root Case 作成）との順序

    review は最初の GitHub Issue 作成呼び出し（Root Case 作成）より前に実行する。
    Root Case 作成が case-open の最初の副作用（GitHub API 呼び出しによる Issue レコード生成）であるため、review は最初の副作用の前に挿入される。
    review の結果、Root Case 本文候補、Definition Package 構成案のいずれかが変更された場合は、変更影響別の再実行ルールに従い、Root Case 作成前に反映を完了する。

    ### 正規所有者マトリックス参照

    本節と共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014-011）、delegation-contracts Design「adversarial-review との委譲契約接続」節、lifecycle-state-machine Design との間で意味の重複、矛盾を生じない。
    case-open command 固有の挿入境界（発動条件、挿入構造、変更影響別再実行ルール、順序）のみを本節が所有し、共通 caller integration 契約、adversarial-review 自身の振る舞い契約、再 review 条件と停止条件の詳細は各正規所有者を正とする。
- id: ACT-DESIGN-016
  artifact: design
  operation: update
  target: docs/designs/commands/case-ready.md
  target_area: "## 内部構成"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-ready.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-38"
  content: |
    ## 内部構成

    - Definition 受入: 設計PRの忠実性確認（req-define 合意内容との投影検査）、整合性検査、品質検査、merge 前の Draft 状態確認（pr_read の isDraft、REQ-061-032）。人間に留保された判断（REQ-096-005）の新規確定が不要で、既存の正規契約から導出できる解消と委譲された裁量の範囲内の判断（作業仮定の明示を含む）である場合は追加承認なしで自動確定・merge。人間に留保された判断（REQ-096-005）を新規に確定する必要がある場合、または既存の安全境界が要求する操作承認を要する場合は停止し HITL とする（REQ-061-003）。人間判断への移送の判定は語の使用（新しい Decision、意味変更、対象範囲の確定、意味的な不整合の解消）だけで行わず、当該判断が REQ-096-005 の留保事項に該当するか否かで行う。判断の難易度、確信度、評価器間の不一致、結果状態、唯一解でないことだけを理由として人間判断へ移送しない（REQ-096-003、REQ-096-004、REQ-096-006）。停止理由は REQ-096-012 の原因分類へ対応させる。proposed Decision の受理評価は REQ-061-021 の導出ベース判定を維持する
    - overlap 突合（REQ-061-039）: 設計PR受入は、draft の宣言変更ファイル集合（artifact_actions の target 集合）と pr_changed_files 実報告の差分検査（overlap 突合）を含む。スタック構造（PR が兄弟 Case の commit を含む）や宣言・実報告の乖離を検出した場合は警告し、隔離 worktree での差分再構成手順に従って救済する。実効 squash diff が自 Case 分に収まった場合もスタック検出の警告は省略しない（スタック底が最後 merge の場合に空 diff / 同一領域競合となるリスクのため）
    - 保存実体: REQ / Decision / Design の保存は req-file-manager、decision-file-manager、design-file-manager、artifact-validation へ委譲する。case-ready 自身は保存手続きを実装しない。REQ の保存では設計根拠対応が未成立の要件行が残っても保存を失敗させない（REQ-012-031。設計根拠対応の成立判定は ready 遷移ゲートの責務）
    - canonical 再取得: merge 後に canonical Definition を再取得し、traceability check を機械実行する（REQ-061-023）。check は inline declaration と top-level `traceability/` 配下の sidecar を同じ論理的な対応関係へ正規化した対応関係全体を検査対象とする。プロジェクトの採用した工程・成果物規約が要求する設計根拠対応の欠落（missing-design）を検出した場合は case-open への差し戻し経路を扱う
    - Design 対応ゲート: 対象 Definition の要件行ごとに、プロジェクトの採用した工程・成果物規約が要求する設計根拠対応（独立 Design 文書を必須とする採用の場合は Design 対応 1 件以上）が存在することを ready 遷移の必要条件とする（REQ-021-024、REQ-061-023。欠落残存時は ready へ遷移させない）。判定条件の前提となる工程・成果物規約は、採用済み規約から解決する（`../foundations/adopted-conventions.md`）。採用宣言が存在しない間は移行期デフォルト（REQ-105-008）として当該プロジェクトの現に実効している運用を用い、採用機構の実装前でも判定経路は一意に解決する。verification policy（`traceability/policy.yaml`）との整合も同一の check で検証し、verification policy の不正を検出した場合は ready へ遷移させない
    - 検証対応の作成責務: required 行の verification 対応の作成・更新は case-run が担い、missing-verification を含む対応完全性の最終検査は case-close の QG-4 が担う（REQ-021-015、REQ-021-018）。case-ready の ready 遷移条件に verification 対応の完全性を含めない。policy の既定値は required であり、optional は policy の明示指定のみで成立する。新規要件行を含む Definition は、その行の verification 対応が case-run で作成される前の状態で ready を通過できる
    - 実行契約の確定: canonical Definition の確定後に、対象範囲（対象要件、主な変更対象、対象外）、関連 REQ/Decision/Design への必要な参照、実現方針（再判断してはならない合意がある場合のみ）、完了条件（条件、検証方法、合格条件、達成状態のチェックボックス形式と必要な品質検証の統合）を Issue 本文の対応する章へ確定する（REQ-017-001〜005）。work_type、scale、ユーザー明示 review 発動契約、Issue 構成の分類を Issue 本文の正規契約として確定しない
    - 実行構造確定: 連結成分、3軸判断、単独根の Standard 化、構成検証（Epic サイズ上限、意味的依存の維持〔DAG 整合〕、全 operation_unit の Wave 割当）、子 Issue 確定後の変更対象重複検出（詳細は本 Design「v3 epic-wave-model Design からの吸収」節）。Epic の実行構成（子 Issue、Wave、意味的依存、子状態）は一つの表（`| Wave | Issue | 前提 | 状態 |`）として確定する。Wave は意味的依存 DAG のみから構成され、Wave サイズに実行時並列数・同時実行上限を適用しない（DEC-075、REQ-061-010、REQ-061-038）
    - 横断依存検査: canonical Definition と未クローズ Case 群の同一パス重複・共有領域（トレーサビリティポリシー、sidecar 等）への登録重複需要の検出（警告+HITL 3選択肢、警告は ready 遷移判定を変更しない。REQ-061-029〜031）
    - クリーンアップ: 成功後に draft / RU を削除する（blocked / failed / 中断時は保持）。設計PR を merge した Case では、merge 完結後に agentdev-git-worktree の手順に従い設計側 worktree（`.worktrees/{N}-definition`）を削除し、ローカル設計系ブランチ（`definition/issue-{N}`）を squash merge 後の条件付き -D 判定を経て削除する。実変更なし（設計PR 不在）の Case ではこの削除をスキップする。削除失敗時は警告表示して停止する
- id: ACT-DESIGN-017
  artifact: design
  operation: update
  target: docs/designs/commands/case-ready.md
  target_area: "## v3 epic-wave-model Design からの吸収"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-ready.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-39"
  content: |
    ## v3 epic-wave-model Design からの吸収

    本 Design は case-ready 構成判断基準、Wave 構成ルール、execution_unit 構成の依存ヒントと子 Issue 確定後の変更対象重複検出契約（REQ-061-019、REQ-031-027、REQ-035-012）を所有する。

    - Wave 構成ルール: 必須依存（意味的依存）で結合した連結成分を Epic 候補とし、技術的依存（L0-L3）は Wave 構成のための情報として連結成分計算から外す。Wave は Epic 内の子 Issue 間の意味的依存 DAG からのみ構成される Epic Issue の実行構成から読み取る内部構造であり、Epic サイズ上限のみを上限とし子 Issue 数の Wave 上限を持たない（REQ-035-006、REQ-061-010、REQ-061-038、REQ-061-047）。Wave 構成は同一の意味的依存関係入力から決定的に導出され、実行上限の数値に依存しない（DEC-075）。Wave 割当は子 Issue 間意味的依存 DAG のトポロジカルレベル割当（各子 Issue の Wave 番号 = 前提列 DAG における最長経路深さ）と一致することを前提とし、依存エッジが存在しない子 Issue 集合はすべて同一 Wave に割り当てる（単一 Wave 前提。依存 0 件なら Wave 数 1 が機械的に導出される）。主題的近さ、ファイル重複、マージ順序の望ましさを Wave 分割の理由として採用せず、これらを理由とする構成は構成検証の最小性検査（REQ-061-048）で拒否する。最小性検査の回帰条件は scripts/self/release/wave-composition-purity.test.ts が機械検査として保持する。機械的判定手順は workflows/references/execution-unit-construction.md
    - 子 Issue 確定後の変更対象重複検出契約: 同一 Wave 内の子 Issue 間の主な変更対象（子 Issue が実行単位として所有する宣言）の重複検出を子 Issue 確定時に実施し、検出結果を実行・統合時の競合リスク情報として Epic の実行構成・Wave 記録へ記録・引き渡す（REQ-061-019、REQ-035-012）。処置は変更対象分割・重複許容（衝突解消の担当とマージ順序の事前記録を含む）とし、Wave 分離を処置に含めない。ファイル重複のみを理由とした Wave 分離を行わず、検出不能の報告義務は維持する（取得不能を無変更・無重複と扱わない）。依存ヒント（同一ファイル衝突の抑制ヒント）は競合リスク信号であり Wave 分離の判断材料としない。実行側の正規所有者表明は case-run Design 吸収節（REQ-031-027）
- id: ACT-DESIGN-018
  artifact: design
  operation: update
  target: docs/designs/commands/case-run.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-40"
  content: |
    ## 目的

    与えられた単一 Issue を実行担当サブエージェントへ委譲し、result を処理する。case-run は常に単一 Issue を処理し、Epic や Wave を処理対象とする実行契約は case-auto の orchestration が単一所有する（REQ-031-006、REQ-031-015、DEC-075）。
    worktree前提、委譲、結果処理を責務とする。
    3フェーズ構成でべき等性、再開ポイントを提供する。
    case-run 本体は orchestration に専念し、実装実行そのものは行わない（REQ-011、v2:ADR-0128）。
    execution contract に投影された実現面の変更方針（realization_actions 由来。REQ-017）は既確定契約として消費し、実現責務・変更意図・検証方針を再決定せず、その範囲内の内部実装方針（関数配置、命名、データ構造、実装順序、具体的 diff）だけを決定する。実現責務の変更が必要と判断した場合は既存の blocked 境界に従う。
- id: ACT-DESIGN-019
  artifact: design
  operation: update
  target: docs/designs/commands/case-run.md
  target_area: "## 入力"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-41"
  content: |
    ## 入力

    - Issue番号またはURL（要件doc埋め込み済み）（単一 Issue 実行モード。case-run が受理するのは常に単一 Issue 入力であり、Epic Issue 入力経由の Wave 実行制御は case-auto の orchestration stage 3 へ移転済み（REQ-031-015、DEC-075）。Epic Issue 入力の扱いは現行実装に沿って case-auto 経由の正規呼出へ限定し、case-run 自身の Wave 構成読み取り・fan-out を行わない）
    - ブランチ名（自動生成または指定）
- id: ACT-DESIGN-020
  artifact: design
  operation: update
  target: docs/designs/commands/case-run.md
  target_area: "## 現在の動作"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-42"
  content: |
    ## 現在の動作

    処理段階（外部から意味のある順序）。
    各段階の詳細手順は Workflow Skill（`agentdev-workflow-case-run`）が正規情報源である。
    Workflow Skill は常に単一 Issue 実行（single workflow）として動作する。Wave 実行制御は case-auto の orchestration stage 3 が単一所有する（REQ-031-015、DEC-075）。

    ### フェーズ判定（再開ポイント検出、実行モード分岐）

    `agentdev-workflow-orchestration` に従い再開フェーズを判定。実行モード分岐:
    - 単一 Issue 実行モード: case-run は常に単一 Issue を処理し、当該1 Issue を実行担当サブエージェントに委譲する。Epic Issue 入力経由での Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動は行わない（REQ-031-015）。Epic 再指定時の次 Wave 処理も引き受けない（Epic 全体の進行管理は case-auto が所有。REQ-031-016）

    前工程からの引き継ぎ停止判定: `agentdev_handoff: true` 含まれる場合は実装開始せず停止

    ### 準備フェーズ

    べき等性: worktreeとブランチが既に存在する場合、worktree作成をスキップして委譲フェーズへ移行

    - Issue本文から要件docと受け入れ基準を抽出 → `agentdev-req-analysis` チェックボックス品質基準で検証
    - 関連Decision特定、実装がDecision決定事項に矛盾しないことを確認
    - work_type 判定（`agentdev-workflow-lifecycle`）
    - Worktree作成、ブランチ準備（`agentdev-git-worktree`）（`origin/main` ベース明示指定、べき等チェック）
      - 親Epicステータス更新（`agentdev-epic-tracker`）
      - worktree precondition gate（worktree+ブランチ作成済みを検証（`git worktree list` + `git rev-parse --show-toplevel`））。未作成時、メインリポジトリにいる場合は実行担当サブエージェント起動禁止

    ### 実行担当サブエージェント委譲フェーズ

    - 実行担当サブエージェント起動（adapter protocol: `agentdev-case-run-execution-adapter`）（v2:ADR-0128, REQ-034-015/017）。委譲契約の詳細は前述「委譲契約」セクション参照。起動手段は AGENTS.md および references/<harness>.md 参照（REQ-002-002）
     - 委譲プロンプト: 実行 command を prompt 内で指定（command の具体名は AGENTS.md 参照）
     - 実行担当サブエージェント責務: 委譲 prompt 内で指定された command による目標分解、observable evidence 要求、品質ゲート（code review + QA review + gate review）、test strategy 項目の test-fix ループ（各項目ごとの検証、不合格時処置（fix-and-reverify / record-in-findings）、全項目処理までの反復、REQ-031-009）
     - 委譲起動失敗、異常終了時の扱い: 即 `failed` とせず**実装完了、検証未完了**として扱う（REQ-031-004）。委譲起動不能の場合は `delegation-unavailable` として報告する（REQ-002-003/004）
     - 委譲起動手段が制限された harness での起動不能時経路（REQ-031-033）: 実行担当の接合を起動できない場合、直ちに delegation-unavailable と判断せず、能力検出→接合形態の決定（委譲実行者によるプロセス内直接実装と、result 4状態・3点ゲート・PR 本文 SSoT の契約 self-apply）→記録の経路に従う。本経路は起動前の事前判定であり、上記の起動後の事後処理規定と排他的でなく接続する。接合形態決定の実行詳細は adapter skill reference（harness-delegation.md）が所有し、配布 SKILL（`agentdev-case-run-execution-adapter` SKILL.md）の委譲契約自体は変更しない（REQ-031-007、起動手段は harness 責務）
     - case-run が直接行わない（実行担当サブエージェント責務）: work plan生成、実装実行、TDD、乖離検出（QG-3）、specs更新、関連ドキュメント整合性確認、ローカル検証、PR本文作成、PR作成、デプロイ検証
     - PR URL 受領: 実行担当サブエージェントが直接 PR 作成し PR URL を委譲 result として返却
     - Findings / Capture 候補: 実行担当サブエージェントが PR 本文の `## Findings / Capture候補` に記録
     - Design確定候補: 実行担当サブエージェントが PR 本文の `## Design確定候補` セクションに記録（v2:ADR-0123 Decision #4, REQ-001-015）
    - 実行担当サブエージェント result 処理（`agentdev-case-run-execution-adapter` result 契約の4状態のいずれかを処理）
     - completed-pr: 実装完了、PR作成済み。PR番号を受け取りクリーンアップフェーズへ
     - blocked: 回答可能な blocker。詳細本文は Issue コメントに SSoT として記録済み
     - failed: repository context で回答不能な blocker。詳細本文は Issue コメントに構造化して記録済み
      - delegation-unavailable: 実行インフラが委譲を起動できなかった状態。実行未試行のため `pending` に戻す（REQ-002-004）

    ### case-run gate 意味論（前置 gate と最終 gate）

    詳細は references/gate-semantics.md を参照（遅延読み込み）。
    ### Epic Wave 実行モードの廃止（Wave 実行制御の case-auto 移転）

    詳細は references/gate-semantics.md を参照（遅延読み込み）。
    ### クリーンアップフェーズ

    詳細は references/gate-semantics.md を参照（遅延読み込み）。
- id: ACT-DESIGN-021
  artifact: design
  operation: update
  target: docs/designs/commands/case-run/references/adversarial-review-insertion.md
  target_area: "## adversarial-review 挿入境界（case-run: adapter 委譲内）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run/references/adversarial-review-insertion.md"
    destination_selection_reason: "共通 caller integration 契約の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "H1 と H2 が同題のため組立スクリプトの target_unique を通らない。適用時は 12 行目の H2 節を対象とする (差分 3 行)。"
  content: |
    ## adversarial-review 挿入境界（case-run: adapter 委譲内）

    本節は case-run における adversarial-review caller integration（REQ-015-010、adapter 委譲内）の挿入境界を正典として所有する（REQ-014-011）。
    共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` であり（REQ-014-003）、本節は case-run の adapter 委譲内固有の挿入位置、発動条件、実装方針限定、blocked 遷移のみを所有する。
    adversarial-review 自身の振る舞い契約、再 review 条件、停止条件は共通配布 Skill `agentdev-adversarial-review` を正とし、本節で再定義しない。
    実装方針形成、review 呼出、結果反映の内部手続きの正規所有者は `agentdev-case-run-execution-adapter` Design「adversarial-review 統合（実装方針→review→結果反映）」節とし、本節は参照する。

    ### 挿入境界と構造（REQ-015-001）

    case-run の adapter 委譲内統合は他の6呼出元（req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open）と異なり、review 挿入境界を case-run 本体の処理段階へ直接挿入しない。
    代わりに、実行担当サブエージェント起動における adapter 委譲の内部に review 挿入境界を設ける。
    発動条件判定と review 呼出の分離（REQ-015-001）は adapter 委譲内で達成され、case-run 本体は review 発動の有無を判定しない。
    本節は委譲境界を case-run 呼出の正典として一意に特定し、Workflow Skill（`agentdev-workflow-case-run`）の委譲起動手順が実行時実装先となる。

    | 段階 | 対応処理 | 役割 |
    |---|---|---|
    | 委譲 | case-run 実行担当サブエージェント起動 | adapter skill 経由で委譲を起動し、委譲 prompt 内で実行 command を指定する。実装方針の生成、review、結果反映は委譲内へ委ねる |
    | 発動条件判定 | adapter 委譲内（実装方針形成完了後、最初の実装変更前） | skip 条件の該当を実行担当サブエージェントが判定する |
    | review 呼出 | adapter 委譲内（発動条件該当時、最初の実装変更前） | 実行担当サブエージェントが adversarial-review を起動し、実装方針を審議対象へ渡す |
    | 結果反映 | adapter 委譲内（review 完了後、最初の実装変更前） | accepted finding を実装方針へ反映する。反映後、意味内容変更時は必要な既存検証を再実行する |
    | result 返却 | case-run 実行担当サブエージェント result 処理 | result 契約（completed-pr / blocked / failed / delegation-unavailable）で case-run 本体へ返却 |

    ### case-run 本体は実装方針を生成・審査しない（REQ-015-010）

    case-run 本体（全フェーズの orchestration）は実装方針の生成、審査、review を行わない（REQ-015-010）。
    実装方針の形成、adversarial-review 呼出、結果反映は委譲内で agentdev-case-run-execution-adapter の委譲契約に従い、最初の実装変更前に実施する。
    case-run 本体が実装方針を生成、保持、審査するステップを新設しない。
    委譲 result（4状態）のみで adapter 委譲内の結果を受領する。

    ### 実装方針限定（REQ-015-010）

    adapter 委譲内で形成する実装方針は、既確定 Issue 本文、REQ、Decision、Design を実現する内部選択（関数配置、命名、データ構造の選択、実装の並び順等）に限定する（REQ-015-010）。
    実装方針は既確定文書へ矛盾しない内部選択の範囲内で review 審議対象となる。
    実装方針が既確定 Issue/REQ/Decision/Design の変更、追加、撤回を必要とする場合、実行担当サブエージェントは実装を開始せず blocked へ遷移する。

    ### blocked 遷移（REQ-015-010、REQ-015-011）

    adapter 委譲内で次のいずれかに該当する場合、実行担当サブエージェントは result を `blocked` として case-run へ返却する（REQ-015-010、REQ-015-011）。

    - 実装方針が既確定 Issue/REQ/Decision/Design の変更、追加、撤回を必要とする（REQ-015-010）
    - 要件、仕様に問題（欠落、矛盾、曖昧さ、実現不可能な条件等）を検出した（REQ-015-011）
    - adversarial-review 審議で unresolved な本質的争点またはユーザー判断事項が残り、実装の最初の変更（不可逆処理）へ進めない（REQ-014-009）

    blocked 詳細本文は Issue コメントに SSoT として記録され、case-run の result 処理で扱われる。
    実行担当サブエージェントは要件、仕様問題を検出した場合、勝手に仕様変更、REQ 黙示変更、Decision 再解釈を行わず、必ず blocked 経路へ入る（REQ-015-011、REQ 黙示変更禁止制約）。

    ### 発動条件（REQ-015-002、REQ-015-003）

    case-run は adversarial-review を原則実行する（default-on、REQ-015-002）。
    発動条件判定は adapter 委譲内で実行担当サブエージェントが行う。
    ユーザー明示指定は通常発動の必須条件ではなく、実装方針の意味的決定が存在する場合に発動する。
    case-run 本体は発動条件の有無を判定、伝達しない。

    - **skip 条件**: adapter 委譲内で実装方針が自明（既確定 Design の機械的反映、単一ファイル編集等）で、実装方針の意味的決定（関数配置、命名、データ構造選択）が存在しない場合、adversarial-review を省略して従来フローを継続できる（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。

    ### 従来フロー維持（REQ-015-003）

    skip 条件該当時、呼出失敗時（REQ-014-010）のいずれの場合も、case-run の従来フロー（全フェーズ）を維持する（REQ-015-003）。
    review 挿入境界は case-run 本体の既存処理段階を追加、削除、並べ替えせず、委譲内での発動条件判定と review 呼出の分離のみを追加する。
    委譲 result が `completed-pr` の場合、従来どおり result 処理で PR 番号を受領しクリーンアップフェーズへ進む。

    ### 戻り先と反映責務

    accepted finding の実装方針への反映は adapter 委譲内の実行担当サブエージェント責務である（REQ-014-006）。
    adversarial-review は finding を提示し、合意候補を形成するが、実装方針、実装ファイル、PR 本文への反映を自身では行わない。
    反映後に実装方針の意味内容が変更された場合、adapter 委譲内で必要な既存検証（REQ/Decision/Design 整合性再確認、targeted docs guard、QG-3 等）を行い、意味内容変更から新たな本質的争点が生じ得る場合のみ adapter 委譲内で再 review を発動できる（REQ-014-007）。
    unresolved な本質的争点またはユーザー判断事項が残る場合、実装の最初の変更（不可逆処理）へ進まず blocked へ遷移する（REQ-014-009、前述「blocked 遷移」節）。

    ### 正規所有者マトリックス参照

    本節と共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014-011）、delegation-contracts Design「adversarial-review との委譲契約接続」節、`agentdev-case-run-execution-adapter` Design「adversarial-review 統合（実装方針→review→結果反映）」節との間で意味の重複、矛盾を生じない。
    case-run command 固有の挿入境界（委譲内実施、委譲起動位置、実装方針限定、blocked 遷移）のみを本節が所有し、実装方針形成、review 呼出、結果反映の内部手続きの詳細は `agentdev-case-run-execution-adapter` Design を正とする。
- id: ACT-DESIGN-022
  artifact: design
  operation: update
  target: docs/designs/commands/case-run/references/gate-semantics.md
  target_area: "### Epic Wave 実行モードの廃止（Wave 実行制御の case-auto 移転）"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run/references/gate-semantics.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-43"
  content: |
    ### Epic Wave 実行モードの廃止（Wave 実行制御の case-auto 移転）

    Epic Wave 実行モード（case-run #epic）は実行契約から廃止された（REQ-031-015、DEC-075）。
    Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動の制御は case-auto の orchestration stage 3 が単一所有する。case-run は与えられた単一 Issue の実装を単一委譲で実行し、case-run 経由で case-auto の管理外の実行枠（独立実行枠）を生成できない。
    同一 Wave 内の子 Issue 間の変更対象ファイル重複の実行時検出は case-auto の stage 3 実行制御が所有する（REQ-034-043）。case-run は委譲された単一 Issue の実行において、当該 Issue に関連する重複解消方針（変更対象分割・重複許容時の担当とマージ順序）を参照して実行し、変更対象集合が取得不能な場合は比較を省略せず検出不能として報告する責務を維持する（REQ-031-027）。
- id: ACT-DESIGN-023
  artifact: design
  operation: update
  target: docs/designs/commands/case-run/references/parallel-and-observability.md
  target_area: "## case-auto 並列委譲モデル（REQ-034-027、REQ-031-015）"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run/references/parallel-and-observability.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-44"
  content: |
    ## case-auto 並列委譲モデル（REQ-034-027、REQ-031-015）

    case-run は与えられた単一 Issue を実行担当サブエージェントへ委譲1件で実行し（並列委譲なし）、同一 Wave 内子Issue の並列委譲制御は case-auto の orchestration stage 3 が単一所有する（REQ-031-015、REQ-034-027、DEC-075）。
    本節の旧記述（case-run による最大 5 件並列委譲）は廃止され、並列起動の共有 active Issue task 枠の制御は case-auto Design「複数 execution_unit 並列 orchestration」節が所有する。
    case-run は入力として与えられた単一 Issue を実行し、case-run 経由で case-auto の管理外の実行枠を生成できない（REQ-031-015）。
- id: ACT-DESIGN-024
  artifact: design
  operation: update
  target: docs/designs/commands/case-run/references/supporting-sections.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/case-run/references/supporting-sections.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-45"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design であり、case-auto の orchestration による Workflow Skill load 時に本 Design が読み込まれる。入出力契約と確認境界の実行時契約は Workflow Skill が所有する（DEC-076。第4段以降は直接読込）。
    - workflow 実装本体は Workflow Skill（`agentdev-workflow-case-run`）が所有し、本 Design は内部手順、STEP 構成、reference 構成を複製しない。
    - case-run の Workflow Skill は、単一 Issue 実行（single workflow）のみを所有する（REQ-031-015、DEC-075）。Wave 実行制御（Wave 構成の読み取り、fan-out・fan-in、子 Issue 並列起動）は [case-auto orchestration stage 3](../../case-auto/references/parallel-orchestration.md) が単一所有する。Wave 状態は永続化せず、[lifecycle-state-machine の階層合成](../../../workflows/lifecycle-state-machine.md) に従い子 Issue の状態から導出する（REQ-035-005）。Epic と scale の区別は [standard-lifecycle](../../../workflows/standard-lifecycle.md) を参照する。
    - Workflow Skill の単独起動防止（soft guard）は、case-auto orchestration の委譲制御と Workflow Skill description の DO NOT USE FOR トリガーにより実効する。case-auto が case-run をインライン実行する場合も同一の Workflow Skill を正規情報源として読み込む。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-025
  artifact: design
  operation: update
  target: docs/designs/commands/inspect-docs.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/inspect-docs.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-46"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076）。Phase B で公開コマンド定義は廃止され、本 workflow は backlog-auto stage 1 が駆動する内部 workflow となった。
    - workflow 実装本体（工程構成、各診断観点の実行手順、reference 構成）は Workflow Skill（`agentdev-workflow-inspect-docs`）が所有し、本 Design はこれらを複製しない。本 workflow は read-only-diagnostic 型であり、STEP model の対象外である（REQ-027-003）。resume point、export、import を持たず、工程一覧のラベルは順序ラベルである。中断時は先頭から再実行する。
    - Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する（Phase B で公開コマンド定義は廃止済み。soft guard 宣言節の二層構成は解消）。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-026
  artifact: design
  operation: update
  target: docs/designs/commands/inspect-promote.md
  target_area: "## adversarial-review 挿入境界（inspect-promote）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/inspect-promote.md"
    destination_selection_reason: "adversarial-review 挿入境界節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-16"
  content: |
    ## adversarial-review 挿入境界（inspect-promote）

    本節は inspect-promote からの adversarial-review 呼出統合（REQ-015-005）を正典として所有する。
    共通契約（任意性、副作用禁止、QG/HITL 非代替、呼出失敗時取扱い、再 review 条件、停止条件4点、accepted finding 反映責務、正規所有者マトリックス）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節を正とし、本節は再定義しない（REQ-014-011）。
    本節は inspect-promote 固有の挿入位置、発動条件判定 Step、review 呼出 Step、--auto fast path を所有する。

    ### review 挿入位置（REQ-015-005）

    review 挿入位置は「暫定分類後・HITL 前」へ一意に特定する。
    自動 promote（`--auto` opt-in 時のみ）の完了時点から HITL 確定（手動分類対象）の開始前までを指す。

    | 境界 | 直前処理 | 直後処理 |
    |---|---|---|
    | 暫定分類後・HITL 前 | 自動 promote（`--auto` opt-in 時のみ） | HITL 確定 |

    - 「暫定分類後」: 検出事項分類の暫定分類結果を前提とし、`--auto` による自動 promote 対象の抽出、投入が完了した時点
    - 「HITL 前」: HITL 確定によるユーザー承認を得る前の時点
    - review 対象: 自動 promote 対象外で HITL 確定へ進む手動分類対象の検出事項。当該検出事項の暫定分類結果（promote/ defer/ reject 判定と根拠）を入力コンテキストとする

    ### --auto 経路の review 挿入迂回（fast path）（REQ-015-005）

    `--auto` opt-in により自動 promote された検出事項は HITL を経由しない fast path となり、review 挿入境界を迂回する。
    当該検出事項は `.agentdev/backlog/intake/promoted/inspect-auto-*.md` へ直接投入され、adversarial-review の対象外となる。

    - fast path 対象: 自動 promote された検出事項（高確信度、自動 promote 対象カテゴリ合致）
    - review 対象（fast path 外）: 自動 promote 対象外で手動分類へ回された検出事項

    `--auto` opt-in の有無と review 挿入境界の発動関係は次のとおり。

    | `--auto` opt-in | 自動 promote 対象 | 手動分類対象 | review 挿入境界 |
    |---|---|---|---|
    | あり | あり | あり | 手動分類対象について default-on で発動（fast path 対象は迂回） |
    | あり | あり | なし | skip（review 対象なし、全件 fast path 完了） |
    | あり | なし | あり | 手動分類対象について default-on で発動 |
    | なし | - | あり | 手動分類対象について default-on で発動 |
    | なし | - | なし | skip（inbox 空、inbox スキャンで終了） |

    ### 発動条件判定 Step（REQ-015-001、REQ-015-002、REQ-015-003）

    発動条件判定 Step と review 呼出 Step は分離する（REQ-015-001）。
    inspect-promote は adversarial-review を原則実行する（default-on、REQ-015-002）。
    発動条件判定は review 挿入位置（暫定分類後・HITL 前）で review 対象の存在を確認し、skip 条件を評価する。

    - **default-on（原則実行）**: 手動分類対象の検出事項（review 対象）が1件以上存在する場合、発動する（REQ-015-002）。ユーザー明示指定は通常発動の必須条件ではない。
    - **skip 条件**: 次のいずれかに該当する場合、adversarial-review を省略して従来フロー（HITL 確定）を継続できる（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。
      - `--auto` 経路（fast path、REQ-015-005 既存の迂回条件）の場合
      - 手動分類対象の検出事項が0件（inbox 空、全件 fast path 完了）の場合

    ### review 呼出 Step（REQ-015-001）

    review 呼出 Step は review 対象（手動分類対象の検出事項、暫定分類結果）を入力コンテキストとして adversarial-review を呼び出す。
    入力コンテキスト、返却契約、呼出失敗時取扱い、再 review 停止条件は共通配布 Skill `agentdev-adversarial-review` を正とする。

    呼出結果の取扱い:

    - accepted finding は本コマンドの責務で暫定分類結果へ反映する（REQ-014-006）。adversarial-review 自身は反映を行わない（REQ-014-004）
    - finding 反映で暫定分類の意味内容が変更された場合、検出事項分類へ戻し再分類する。再 review 条件と停止条件4点は共通配布 Skill `agentdev-adversarial-review` に従う（REQ-014-007/008）
    - unresolved な本質的争点が残る場合、HITL 確定へ進まず、ユーザー判断事項として停止する（REQ-014-009）。ただし adversarial-review 自体を恒久的な統制ゲートとしない
    - 呼出失敗時は silent skip を禁止し、利用不能を報告した上で HITL 確定の従来フローを維持する（REQ-014-010）

    ### 条件非該当時の従来フロー維持（REQ-015-003）

    skip 条件該当時、呼出失敗時（REQ-014-010）のいずれの場合も、review 呼出を実行せず HITL 確定へ従来フローを維持する（REQ-015-003）。
    従来フロー（HITL 確定以降の promote / reject / defer 処理と commit/push）は変更せず、adversarial-review 由来の新規統制ゲートを作らない（REQ-014-009）。

    ### 正規所有者宣言

    review 挿入境界（inspect-promote の発動条件、挿入位置、戻り先、--auto fast path）は本 Design が正規所有する（REQ-014-011、REQ-015-005）。
    共通 caller integration 契約は共通配布 Skill `agentdev-adversarial-review` を正とし、本節は再定義しない。
    user-decision-required の停止理由分類は lifecycle-state-machine Design、review 経路での parent_decision_required / decision_context 適用は delegation-contracts Design をそれぞれ正とする。
- id: ACT-DESIGN-027
  artifact: design
  operation: update
  target: docs/designs/commands/inspect-promote.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/inspect-promote.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-47"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076、配備形態は DEC-049）。Phase B で公開コマンド定義は廃止され、本 workflow は backlog-auto stage 2 が駆動する内部 workflow となった。
    - workflow 実装本体（STEP 構成、resume protocol、reference 構成）は Workflow Skill（`agentdev-workflow-inspect-promote`）が所有し、本 Design はこれらを複製しない。検出事項ごとの分類確定状態の再構成規則（durable state からの復元）は本 Design が正規所有する（v3 backlog-artifact-lifecycle Design からの移管。帰属の記録は collaboration-loop Design「v3 backlog-artifact-lifecycle Design からの吸収」節）。
    - Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する（Phase B で公開コマンド定義は廃止済み。soft guard 宣言節の二層構成は解消）。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-028
  artifact: design
  operation: update
  target: docs/designs/commands/intake-promote.md
  target_area: "## adversarial-review 挿入境界（intake-promote）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/intake-promote.md"
    destination_selection_reason: "adversarial-review 挿入境界節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-17"
  content: |
    ## adversarial-review 挿入境界（intake-promote）

    本節は intake-promote における review 挿入境界を正典として所有する（REQ-015-006）。
    共通契約（任意性、副作用禁止、accepted finding 反映責務、再 review 条件、停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014）が正規所有し、本節は intake-promote 固有の挿入位置、発動条件、戻り先のみを所有する。

    ### 挿入位置（REQ-015-006）

    review 挿入位置は「暫定分類の生成完了後・ユーザー確認の開始前」へ一意に特定可能である。
    生成された暫定分類を review 対象とし、ユーザーへ提示する前に review を経た分類を提示する。
    候補判断基準と内部手続きの詳細は `agentdev-intake-pipeline` Design「adversarial-review 候補判断と内部挿入」節を参照する。

    ### 発動条件判定 Step と review 呼出 Step の分離（REQ-015-001）

    intake-promote の review 挿入境界は次の2 Step を分離して構成する。

    | Step | 役割 |
    |---|---|
    | 発動条件判定 Step | default-on 原則、暫定分類の意味的完成度、review 対象の存在、skip 条件を判定する |
    | review 呼出 Step | 発動条件を満たす場合に限り adversarial-review を呼び出す |

    発動条件判定を満たさない場合は review 呼出を実行しない。
    Workflow Skill は発動条件判定と review 呼出を独立した手順として保持する。

    ### default-on と skip 条件（REQ-015-002、REQ-015-003）

    intake-promote は adversarial-review を原則実行する（default-on、REQ-015-002）。
    ユーザー明示指定は通常発動の必須条件ではなく、暫定分類の意味的決定が存在する場合に発動する。

    - **skip 条件**: 次のいずれかに該当する場合、adversarial-review を省略して従来フローを継続できる（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。
      - inbox 項目が1件のみで暫定分類が自明（単一区分確定、意味的決定なし）の場合
      - inbox 空（inbox スキャンで終了）の場合

    ### 条件非該当時の従来フロー維持（REQ-015-003）

    skip 条件該当時、呼出失敗時（REQ-014-010）のいずれの場合も、review 呼出をスキップし、生成済みの暫定分類をそのままユーザー確認へ渡す従来フローを維持する（REQ-015-003）。
    既存の HITL（採用済み成果物生成の承認、分類結果の提示、分類未確定時の自動進行禁止）、自動実行ルール（REQ-003-008）、破壊的変更の明示承認（`POL-destructive-change-explicit-approval`）は変更しない。

    ### accepted finding の反映と戻り先

    review 呼出で accepted finding が得られた場合、呼出元（intake-promote 本体）が暫定分類へ finding を反映し、反映後の分類をユーザー確認へ渡す（REQ-014-006）。
    adversarial-review 自身は反映を行わない。
    unresolved な本質的争点が残る場合、ユーザー確認の既存 HITL 経由で扱い、後続の保存、inbox 削除等の不可逆処理へは進まない（REQ-014-009）。
    呼出失敗時は silent skip を禁止し、利用不能を報告した上で従来フローを維持する（REQ-014-010）。
- id: ACT-DESIGN-029
  artifact: design
  operation: update
  target: docs/designs/commands/intake-promote.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/intake-promote.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-48"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076、配備形態は DEC-049）。Phase B で公開コマンド定義は廃止され、本 workflow は backlog-auto stage 2 が駆動する内部 workflow となった。
    - workflow 実装本体（フェーズ構成、内部手順、reference 構成）は Workflow Skill（`agentdev-workflow-intake-promote`）が所有し、本 Design はこれらを複製しない。
    - Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する（command 定義本文に soft guard 宣言節を持たない構成である）。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-030
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## 目的"
  source_items: [AG-014, AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "目的節の評価語彙と契約の所有者を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-05"
  content: |
    ## 目的

    inbox/ から正規化、分類、多軸評価、廃棄判定、既存対策確認、HITL 承認を経て採用済み成果物を生成する。
    `.opencode/` 直接反映は禁止。
    backlog-review 経由で RU 化する。

    **昇華可能性評価、無条件の自動 REQ 化禁止（学習昇格契約は REQ-038 系）**: 各問題クラスについて恒久契約（REQ/Decision/Design）への昇華可能性を評価し、昇華可能な知見のみ `promoted/` へ出力する。
    無条件の自動REQ化は禁止し、学びは backlog-review → req-define → case-auto（内部 lifecycle の case-open / case-ready 段階）の昇華経路を経て初めて REQ 化される。
    昇華不能な知見は `deferred/` の living pool で維持する。
    `deferred/` は deferred カテゴリ（11廃棄判定カテゴリの1つ）のエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の living pool である。
- id: ACT-DESIGN-031
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## 出力"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "出力節の評価語彙を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-06"
  content: |
    ## 出力

    - `.agentdev/backlog/learning/evaluation-report.md`（評価レポート）
    - `.agentdev/backlog/learning/promoted/{category}-{name}.md`（採用済み成果物、フラット構造）
    - `.agentdev/backlog/learning/deferred/`（inbox 移動分追記）
    - `.agentdev/backlog/learning/inbox/`（処理済みエントリファイルの削除）
- id: ACT-DESIGN-032
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## 現在の動作"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "現在の動作節の評価語彙を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-07"
  content: |
    ## 現在の動作

    6 フェーズ構成。
    各フェーズの詳細手順は Workflow Skill（`agentdev-workflow-learning-promote`）が正規情報源である。

    - フェーズ1 inbox スキャン: inbox/ 読込。deferred/ はインデックススキャン → 候補エントリ本文読込の2フェーズで読み込む。候補0件・候補に上がらないエントリ・判定曖昧時は deferred/ 全面読みへフォールバックする。突合スコープは deferred プールサイズに依存しない
    - フェーズ2-5 Normalize→Classify→Evaluate→Dispose→HITL:
      - 正規化（inbox は全面、deferred は候補本文のみ）
      - 問題クラス分類
      - 多軸評価
      - evaluation-report 生成
      - 廃棄判定（11カテゴリ + duplicate）+ 昇華可能性評価（現行は REQ-038 系）。無条件の自動 REQ 化を禁止し、昇華不能な知見は `deferred/` の living pool で維持する
      - 既存対策確認（既存対策優先、新規 X 化より既存 X へ反映）
      - 結果提示
      - ユーザー承認（判定、prune にユーザー承認必須）
    - フェーズ6 実行 git 操作:
      - git pull
      - 採用済み成果物生成
      - deferred 移動（原子的）
      - 昇華時 prune
      - commit/push
      - 完了報告
- id: ACT-DESIGN-033
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## 自律確定の判定位置とHITLフォールバック"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "自律確定の判定位置節の評価語彙を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-08"
  content: |
    ## 自律確定の判定位置とHITLフォールバック

    本節は learning-promote における自律確定の判定位置とHITLフォールバックの実行詳細を所有する。判断確定の境界は REQ-096（ADF判断アーキテクチャ）の共通原則に従い、詳細判定表は responsibility-boundaries Design（ADF判断アーキテクチャ詳細基準節）が集約所有する（本 Design と Workflow Skill は同一内容を重複保持しない）。

    ### 多軸評価・廃棄判定・昇華可能性・既存対策確認後の自律確定判定の挿入位置

    問題クラス分類、多軸評価、廃棄判定、昇華可能性、既存対策との関係の評価を経て、取得可能な根拠で処置を正規契約からの導出または委譲された裁量の範囲で確定できる学習項目はユーザー承認なしで確定する（REQ-038-002）。最終確定は、ユーザー判断が必要な項目についてのみユーザーの判断を挟む確定ステップを経る（REQ-038-002）。

    ### 部分自律確定の実行手順

    同一実行内に自律確定可能項目とユーザー判断必要項目が混在する場合、未決項目に依存しない項目を先行確定し、ユーザー判断必要項目のみ HITL 対象とする（REQ-096-005/006）。

    ### deferred・未処理自動削除禁止の安全境界維持

    deferred・未処理項目を自動削除しない既存の安全境界は維持する（REQ-003-024）。自律確定は当該安全境界を迂回しない。

    ### 自律確定項目の報告形式

    判定結果、主要根拠、HITL不要と判断した理由は evaluation-report 等の既存成果物を優先利用して報告し、新規永続成果物を必須としない。
- id: ACT-DESIGN-034
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## adversarial-review 挿入境界（learning-promote）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "adversarial-review 挿入境界節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-09"
  content: |
    ## adversarial-review 挿入境界（learning-promote）

    本節は learning-promote の review 挿入境界を正典として所有する（REQ-015-007）。
    共通 caller integration 契約（任意性、副作用禁止、accepted finding 反映、再 review 条件と停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review` が正規所有し、本節は再定義しない。
    本節は learning-promote 固有の発動条件、挿入位置、戻り先、evaluation-report 更新戻しループのみを所有する。

    ### 発動条件判定 Step と review 呼出 Step の分離（REQ-015-001/002/003）

    learning-promote の統合は発動条件判定と review 呼出を分離する。
    分離することで、skip 条件該当時は review 呼出を迂回して従来フロー（既存対策確認 → 判定結果提示）を維持する（REQ-015-003）。

    #### 発動条件判定 Step

    発動条件は既存対策確認の完了直後、ユーザーへの判定結果提示の前に判定する（REQ-015-007）。
    この位置は deferred 移動、prune、commit/push 等の不可逆処理に先立つ。

    learning-promote は adversarial-review を原則実行する（default-on、REQ-015-002）。
    発動条件は次のいずれも満たすこととする。

    - 判定対象（正規化済エントリ、問題クラス分類、多軸評価、廃棄判定、既存対策照合結果）が evaluation-report.md へ反映済みであること
    - skip 条件（後述）に該当しないこと

    #### skip 条件（REQ-015-002、REQ-015-003）

    - **skip 条件**: 次のいずれかに該当する場合、adversarial-review を省略して従来フローを継続できる（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。
      - inbox/ エントリが1件のみで既存対策との重複が確実（新規性なし、廃棄判定確定）の場合
      - inbox/ 空（処理対象なし、inbox スキャンで終了）の場合

    adversarial-review を新規必須工程、QG、承認ゲートとして扱わない。
    skip 条件該当時は従来フローを維持する（REQ-015-003）。

    #### review 呼出 Step

    発動条件が成立した場合のみ、既存対策確認と判定結果提示の間に review 呼出を実行する。
    review 呼出は evaluation-report.md の判定結果（正規化、問題クラス分類、多軸評価、廃棄判定、既存対策照合）を review 対象として渡す。
    呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し、利用不能を報告した上で従来フローと既存 QG/HITL を維持する（REQ-014-010）。

    ### review 反映時の evaluation-report 更新戻しと関連 Step 再実行（REQ-015-007）

    review で accepted finding が提示され、呼出元が判定対象へ反映した場合、意味内容が変更されたときは evaluation-report.md の更新へ戻し、関連 Step を再実行する。
    手続きは次のとおり。

    1. accepted finding を判定対象（正規化結果、問題クラス分類、多軸評価、廃棄判定、既存対策照合）へ反映する（REQ-014-006）。反映は呼出元の責務であり、adversarial-review 自身は行わない
    2. 反映結果で evaluation-report.md を更新するため evaluation-report 生成へ戻る
    3. evaluation-report 生成（更新）→ 廃棄判定 → 既存対策確認 → 発動条件判定 → review 呼出の順に再実行する

    再 review の発動は、反映により review 対象の意味内容が変更され、新たな本質的争点が生じ得る場合にのみ許容する（REQ-014-007）。
    新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票を禁止する。
    再 review の停止条件（REQ-014-008）を満たした時点でループを離脱し、判定結果提示へ進む。

    unresolved な本質的争点またはユーザー判断事項が残る場合、判定結果提示、ユーザー承認、deferred 移動、prune、commit/push 等の不可逆処理へ進まない（REQ-014-009）。
    ただし adversarial-review 自体を恒久的な統制ゲートとしない。
    unresolved は既存の HITL（ユーザー承認）または blocker 扱いへ振り向ける。

    ### 挿入位置の一意特定（REQ-015-007）

    learning-promote の review 挿入位置は既存対策確認完了直後、ユーザーへの判定結果提示前である。
    最初の不可逆副作用は git pull 以降（deferred 移動、prune、commit/push）であり、review 挿入位置は全不可逆処理に先立つ。
    handoff.md、promoted/ 等の成果物は review より後の工程で生成されるため、review 時点では存在せず、review 対象は evaluation-report.md のみとなる。

    ### 正規所有者と参照関係

    | 意味 | 正規所有者 |
    |---|---|
    | learning-promote の発動条件、挿入位置、戻り先、evaluation-report 更新戻しループ | 本 Design（learning-promote command Design） |
    | 候補判断基準、内部手続き（候補確定位置、呼出タイミング、evaluation-report 反映、evaluation-report 更新戻しループの実装詳細） | `agentdev-learning-pipeline` domain skill Design（ACT-SPEC-013） |
    | 共通 caller integration 契約（任意性、副作用禁止、accepted finding 反映、再 review 条件、停止条件、呼出失敗時取扱い） | 共通配布 Skill `agentdev-adversarial-review` |
- id: ACT-DESIGN-035
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## See Also"
  source_items: [AG-015]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "See Also の参照を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-10"
  content: |
    ## See Also

    - [backlog-review.md](backlog-review.md)（後続コマンド（RU 生成））
    - `agentdev-workflow-learning-promote` skill（workflow 実装本体）
    - `agentdev-learning-pipeline` skill（全判定基準、意味評価の方針、提示形式、承認フロー）
    - `agentdev-learning-capture` skill（capture 層（独立スキル））
    - REQ-038（学習パイプライン（learning））
- id: ACT-DESIGN-036
  artifact: design
  operation: update
  target: docs/designs/commands/learning-promote.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/learning-promote.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-49"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design である（DEC-076、配備形態は DEC-049）。Phase B で公開コマンド定義は廃止され、本 workflow は backlog-auto stage 2 が駆動する内部 workflow となった。
    - workflow 実装本体（フェーズ構成、内部手順、reference 構成）は Workflow Skill（`agentdev-workflow-learning-promote`）が所有し、本 Design はこれらを複製しない。
    - Workflow Skill の単独起動防止（soft guard）は Workflow Skill description の DO NOT USE FOR トリガーにより実効する（command 定義本文に soft guard 宣言節を持たない構成である）。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-037
  artifact: design
  operation: update
  target: docs/designs/commands/req-define.md
  target_area: "## 現在の動作"
  source_items: [AG-011]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/req-define.md"
    destination_selection_reason: "SPLIT 予兆計測の規定を意味評価へ更新する。"
    observed_evidence: "adt.ts verify OK: w6a-02"
  content: |
    ## 現在の動作

    処理段階（外部から意味のある順序）。
    各段階の詳細手順は Workflow Skill（`agentdev-workflow-req-define`）が正規情報源である。

    - セッションコンテキスト検知（引数なし単体実行時のみ）（当該セッション履歴、現在コンテキストを Requirement Source 候補として評価）
    - 明示入力ファイル読込（指定時）（RU 自動検出を含む）
    - 壁打ち対話（`agentdev-req-analysis` に従い深掘り）
      - 前工程からの引き継ぎ判定（`agentdev_handoff: true` フラグ処理）
    - 既存REQ照合（`agentdev-req-file-manager` 照合方法論）
      - 定量的データ検証（`glob docs/requirements/REQ-*.md` で AGENTS.md 記載レンジと照合）
      - SPLIT 予兆計測（既存REQの健全性メトリクス計測。定量化は補助情報とし、分割の判断は自律的意味評価で行う）
    - 要件展開（`agentdev-req-analysis` 分析観点）
      - 変更影響候補抽出
        - キーワード抽出と glob/grep 前処理による調査スコープの絞り込み。前処理と複数の読込や検索を伴う調査は読取専用の探索サブエージェントが実行する（「探索委譲と構造化サマリ受領」節）。絞り込みは調査優先対象リストのみに適用（ヒントでありハードフィルタではない）し、実ファイル列挙（REQ-004-002）の完全性は維持する
      - 非機能受け入れ条件の条件付き確認（work_type に関わらず常に実行。REQ-004-050〜053）
        - 適用対象判定: 対象が、信頼できない入力の構文解析、検証、解釈（パーサ、レクサ、デシリアライザ等）、権限、配布、trust 境界の enforcement、外部ネットワーク経路、アーカイブ展開等の外部攻撃面を持つ処理のいずれかに該当するか否かを判定する（判定基準は `agentdev-req-analysis` Design の分析観点を正とする）
        - 適用対象の場合、処理量の上限（時間計算量、処理ステップ数、または走査量の上限）、出力の上限（出力件数、証跡量の上限）、不正または曖昧な入力時の失敗挙動（fail-open か fail-closed か）の3確認事項への回答が確定するまで壁打ちを継続する
        - 回答は検証可能な形式（上限は数値または計算量の形、失敗挙動は fail-open / fail-closed のいずれか）を要求し、形式不定の回答や形式的な記述を許容しない。数値上限は既存の test strategy 数値閾値ガイドおよび pass_criteria 記述ガイドの規範に従う
        - 適用対象とした場合はその前提を要件docに記録する（適用外の場合の記録は強制しない）
        - 確定した受け入れ条件は既存の投影契約により test strategy（TS-NNN）へ直列化し、draft-data スキーマ、要件docテンプレート、QG、正規成果物種別を本件のために変更しない
      - 分類ゲート（暫定分類契約は REQ-008。文書7分類モデルは document-model Design）の最終分類確定ステップ（変更後仕様 or 反映作業、REQ/Design 境界判定）。RU 入力の暫定分類（backlog-review が `tentative_classification` に付与）が存在する場合、`docs/designs/foundations/document-model.md` の文書7分類モデルに照らして最終分類を確定し暫定分類を上書きする。確定時のバリデーション（暫定分類の7値チェック、フィールド欠落時の停止、最終分類上書き値の7値チェック）は後述「tentative_classification 最終確定のバリデーション（現行は REQ-008）」に定める
      - 文書分類妥当性検証（Design 分離基準違反残留検出）
        - Decision要否確認ゲート（`agentdev-architecture-advisory` 経由でアーキテクチャ助言サブエージェントへ委譲）
        - アーキテクチャ助言サブエージェントへの入力標準テンプレート使用 + 出力 4 ラベル構造要求（REQ-004-042）。ラベル構造は soft-contract（DEC-003）とし、分類権限は親が保持する
      - 実行主体分類表（REQ-003-007）（委譲契約を定義する場合、実行主体分類表（adapter skill / command / subagent / harness）を必須とする（`docs/designs/workflows/delegation-contracts.md` 参照））。委譲を含まない要件では省略可
      - Test strategy 定義（要件展開内）
        - 各 test strategy 項目を verification（検証手順）、pass_criteria（合格基準）、on_failure（不合格時の処置）の3要素構造として定義
        - on_failure（不合格時の処置）を持たない検証項目は test strategy に含めない
        - 項目識別子: TS-NNN 形式（NNNは3桁ゼロ埋め連番）
        - 各項目属性: id（TS-NNN）、target_item（AG-* への参照）、verification、pass_criteria、on_failure
        - on_failure アクション種別: fix-and-reverify（実装を修正して再検証）/ record-in-findings（Findings に out-of-scope として記録）の2値
    - Decision判断（`agentdev-decision-guidelines`）
      - 既存Decision重複確認
      - Decision禁止ゲート
      - Decision判断根拠記録
      - 作業手段Decision拒否ゲート
      - Decision 番号指定形式（`new:{topic-slug}` 形式）
    - 要件doc生成（テンプレート: `templates/req-define/req-draft.md`）
      - 定義完全性ゲート（QG-1）
      - operation_units 生成
      - artifact_actions 生成
      - draft-data test_strategy 生成（各項目の5属性をYAML形式で格納）
    - work_type 判定（bugfix/feature/maintenance/docs_chore）
    - Scale判断（featureのみ、`agentdev-workflow-lifecycle`）
      - 実装スコープシグナル確認
    - ドラフト保存（`.agentdev/drafts/req-draft-{topic-slug}.md`）
      - 実装詳細の分離
      - auto_gate完了ゲート（auto_gate.auto_ready:false または未解決項目の残存時、stop_reasons を提示し解消方策を壁打ちで合意）。解消時は auto_ready:true に更新。ユーザーが明示的に false 選択時は conflict_resolutions に記録し継続。未解決のままの場合は壁打ちへ差し戻し
    - 要件doc確認（ユーザー提示のみ、承認は求めない）
      - 複数RU受付、統合/分離判定、出力生成、Epic規模検出、Wave候補記録、OU 構造検証
    - 完了報告（work_type 別テンプレート選択）

    req-define は Workflow Skill と手順番号を複製せず、公開目的、入力、成果物、許可される副作用、安全境界、承認境界、停止状態、必須順序、利用 skill 責務によって対応付ける（v2:REQ-0143-005）。
    詳細は `agentdev-command-authoring` Design「command Design と command 定義の対応付け」参照。

    ### tentative_classification 最終確定のバリデーション（現行は REQ-008）

    詳細は references/current-behavior-details.md を参照（遅延読み込み）。
    ### 判断根拠の維持・採用範囲の維持・両経路共通原則（RU-0255）

    壁打ちからドラフト保存、Definition 保存までの各段階で、所有先判断（CREATE、APPEND、UPDATE、REQ操作なし、保留）とその根拠を draft-data（agreed_items、artifact_actions の source_items、conflict_resolutions）を通じて追跡可能に維持する。初期判断と異なる所有先へ保存する場合は再判断の根拠を記録する。判断不能な部分は未解決質問・保留として扱い、無断で解決済みにしない。

    採用済み・未採用・採否不明が混在する入力では、採用根拠照合（STEP-2）の結果に基づき採用された対象・内容・範囲だけを保存対象とする。保存先ファイルへの書込み権限や編集範囲の存在だけを根拠に、採用されていない意味的変更を確定しない。重要変更の反映前通知と結果説明は既存の通知契約（REQ-108）に従う。

    req-define 系経路の所有先判断、採用範囲の維持、保存結果の確認、中断後の再実行は、工程駆動系経路（phase-artifacts-update、REQ-110）に適用されるのと同じ基本原則に基づいて成立させる。両経路の成立は、公開入口から正規保存と保存結果確認までの実経路（GitHub版・Local版の対象経路を含む）で確認し、部品試験だけの成功をもって完了としない。
- id: ACT-DESIGN-038
  artifact: design
  operation: update
  target: docs/designs/commands/req-define/references/adversarial-review-insertion.md
  target_area: "## adversarial-review 挿入境界（req-define）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/req-define/references/adversarial-review-insertion.md"
    destination_selection_reason: "共通 caller integration 契約の正規所有者を共通配布 Skill へ更新する。"
    observed_evidence: "H1 と H2 が同題のため組立スクリプトの target_unique を通らない。適用時は 12 行目の H2 節を対象とする (差分 1 行)。"
  content: |
    ## adversarial-review 挿入境界（req-define）

    本節は req-define への adversarial-review caller integration（REQ-015-004）の挿入境界を正典として所有する。
    共通 caller integration 契約（任意性、QG/HITL 非代替、副作用禁止、accepted finding 反映責務、再 review 条件と停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節が正であり、本節は req-define 固有の発動条件、review 対象確定位置、採用後戻り先、最初の副作用との順序のみを規定する（REQ-014-011）。

    ### 挿入位置（REQ-015-004）

    review 挿入位置は「Scale 判断後・Decision判断前・要件doc生成前」と一意に特定可能である。
    処理段階への対応付けを次に示す。

    | 条件 | 全 work_type 共通 |
    |---|---|
    | Scale 判断後 | `agentdev-workflow-lifecycle` の判定基準に従い、Scale 判断が完了した後 |
    | Decision判断前 | Decision判断の判断結果がドラフト保存で永続化される前 |
    | 要件doc生成前 | 要件doc生成の成果物がドラフト保存で永続化される前 |

    review は全 work_type で Scale 判断完了後、ドラフト保存の前に挿入する。
    Decision判断および要件doc生成は当該時点で実行済みであるが、その成果物はドラフト保存で永続化されるまで確定扱いとならない。
    review の finding は Decision判断、要件doc生成の成果物へ反映可能であり、Decision finding は Decision判断へ戻す。

    ### 発動条件判定 Step（REQ-015-001、REQ-015-002、REQ-015-003）

    発動条件判定と review 呼出を分離する（REQ-015-001）。
    発動条件判定 Step は default-on 原則（REQ-015-002、REQ-014-013）と skip 条件（REQ-015-003）を評価する。

    - **default-on（原則実行）**: req-define は adversarial-review を原則実行する。要件候補に意味的決定（Scale 判断、Decision 判断、要件doc の意味内容確定）が存在する場合に発動する。
    - **skip 条件**: Scale が L0 で Decision 対象がなく、意味的決定を含まない場合、adversarial-review を省略してドラフト保存へ進める（REQ-015-003）。skip 判断のためだけの新規 HITL、承認点は追加しない。
    - **明示指定時の取扱い**: ユーザーが review の実施を明示的に指示した場合は、通常のユーザー指示としてその場で実行する。専用の検出、専用フラグ、draft・Issue 本文への専用保存、後工程への専用伝播、skip 条件の専用上書き処理を持たない（REQ-015-002）。

    ### review 呼出 Step（REQ-015-001）

    発動条件判定 Step で発動と判定された場合、review 呼出 Step で adversarial-review を呼び出す（REQ-015-001）。

    - **委譲契約**: adversarial-review は `semantic_review`（書き込み禁止型）として適用する（[delegation-contracts Design](../workflows/delegation-contracts.md)「adversarial-review との委譲契約接続」節）。adversarial-review 自身は対象ファイル、Issue、PR、git 操作を行わない（REQ-014-004）。
    - **review 対象**: 当該 req-define で生成した要件候補（draft-data、`agreed_items`、`artifact_actions`、Decision判断結果、Scale判断結果）。
    - **採用後戻り先**: accepted finding のうち Decision 関連の finding は Decision判断へ戻し再評価する。要件展開に関わる finding は該当段階（要件展開以降）へ戻す。accepted finding の対象候補への反映は req-define（呼出元）の責務である（REQ-014-006）。
    - **unresolved 時の取扱い**: 未解決のユーザー判断事項が残る場合、ドラフト保存へ進まない（REQ-014-009）。工程委譲起源であるため、既存 status（pass/warn/fail/partial）に unresolved 判断事項を付加し、case-auto 経由時は user-decision-required 停止理由分類として伝播する（REQ-014-012、[lifecycle-state-machine Design](../workflows/lifecycle-state-machine.md)「adversarial-review 由来の停止信号」節）。
    - **呼出失敗時**: adversarial-review の呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し、利用不能を報告した上で従来フローと既存 QG/HITL を維持する（REQ-014-010）。

    ### 最初の副作用（要件doc保存）との順序

    review はドラフト保存より前に実行する。
    ドラフト保存が req-define の最初の副作用（`.agentdev/drafts/req-draft-{topic-slug}.md` のファイル作成）であるため、review は最初の副作用の前に挿入される。
    review の結果、要件候補が変更された場合は、ドラフト保存で保存されるドラフトへ反映する。
- id: ACT-DESIGN-039
  artifact: design
  operation: update
  target: docs/designs/commands/req-define/references/ownership-and-crossrefs.md
  target_area: "## 所有関係と委譲"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "commands/req-define/references/ownership-and-crossrefs.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-50"
  content: |
    ## 所有関係と委譲

    - public contract（公開目的、入力、出力、副作用、安全境界、承認・HITL 境界、停止状態、外部から意味のある順序）の正規文書は本 Design であり、入出力契約と確認境界の実行時契約は Workflow Skill（`agentdev-workflow-req-define`）が所有する。command 定義（共通原本 `src/common/commands/agentdev/req-define.md`。実行時投影先は `.opencode/commands/agentdev/`）は入口・引数・委譲宣言の実行時投影である（DEC-076、配備形態は DEC-049）。
    - workflow 実装本体（STEP 構成、resume protocol、reference 構成）は Workflow Skill（`agentdev-workflow-req-define`）が所有し、本 Design はこれらを複製しない。
    - Workflow Skill の単独起動防止（soft guard）は、command 定義本文の soft guard 宣言節と Workflow Skill description の DO NOT USE FOR トリガーの二層により実効する。
    - Capability Skill は See Also 記載のとおり名レベルで参照し、その内部構造へ依存しない。
- id: ACT-DESIGN-040
  artifact: design
  operation: update
  target: docs/designs/foundations/adopted-conventions.md
  target_area: "## 解決手順"
  source_items: [AG-010]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/adopted-conventions.md"
    destination_selection_reason: "単一の有効規約解決と拒否条件を追加する。"
    observed_evidence: "adt.ts verify OK: w5-04"
  content: |
    ## 解決手順

    解決とは、対象作業が基準となる採用済み工程・必須成果物を確認する手続きである。手順は次のとおりである。

    1. **採用宣言の確認**: プロジェクトの採用宣言が存在するかを確認する
       - 採用宣言が存在する場合: その宣言を正規の採用規約として解決する
       - 採用宣言が存在しない場合: 移行期デフォルト（次節）へ接続する
    2. **基準の特定**: 採用規約から、対象作業に適用される採用済み工程・工程間関係・必須成果物を特定する。参照モデル（未採用の例示）は基準の特定の入力にしない
    3. **判定**: 特定した必須成果物を判定基準として、対象作業の成果物の有無と成立根拠を判定する

    解決が実行不能な場合（採用規約の読取不能、基準の特定不能）は、判定を下さず判断留保として扱う。実行不能な解決を、全要件の不存在や全工程の省略として解釈しない。

    採用規約の解決は単一の有効規約解決である。解決の構造（採用宣言の確認、基準の特定、移行期デフォルト接続、判断留保）は本 Design が正規所有し、成果物の意味判定を行う判定器（agentdev-artifact-semantics）は独自の規約解決経路を所有しない。判定器は本 Design の解決手順に従う単一の有効規約解決を消費し、判定器ごとの別解決・別フォールバックを作らず、解決結果の解釈を判定器ごとに分岐させない。

    有効規約解決は、次の事例を受理しない（fail-closed）。いずれも解決を実行せず判断留保として扱い、移行期デフォルトへ自動降格しない。

    1. **循環の拒否**: 採用宣言の参照関係（宣言が別の宣言を参照する関係）に循環を検出した場合、解決を実行しない
    2. **不正日付の拒否**: 採用宣言の適用開始点等の日付が ISO 8601 形式で解釈できない、または実在しない日付である場合、受理しない
    3. **パス脱出の拒否**: 採用宣言が参照するパスが対象リポジトリのルート外を指す場合、受理しない
    「解決手順」節への追記（target_area: 解決手順）。採用規約の解決を対象作業の実行経路へ接続する構造:
    (1) 接続点 — 解決器の公開操作契約（resolve/evaluate）を、工程構成に基づいて成果物の有無・成立を
    判定する各実行経路（phase 系操作、case 系 workflow、品質ゲート）が呼び出す接続点を定める。
    接続点は解決結果（採用済み工程・工程間関係・必須成果物と、欠落（missing）と根拠ある除外（--exclude）の
    判定結果）を判定の入力として投影する。判定結果の表現は現行 resolver（resolve/evaluate）の出力契約に
    合わせ、新規の状態値を追加しない。(2) 読取不能時の留保 — 読取不能事例は判断留保
    （unresolvable）を返し、宣言なし事例の移行期デフォルト接続（transition-default）とは別の状態として
    返す。留保をデフォルト接続へ自動降格しない。(3) 再構成宣言の受理検査 — 工程の分割・統合・省略の
    再構成宣言は元の要求・制約・受け入れ条件・検証義務の継承宣言を必須とし、
    継承宣言なし・空宣言を schema 検証で拒否する（fail-closed）。(4) 解決だけでの成立判定禁止 —
    解決の成功は判定の入力が揃ったことのみを意味し、対象作業の成立判定は実際の実行と証拠とともに行う。
    既存の解決手順・移行期デフォルト接続・未採用参照例の判定規則の節は変更しない。

    ### 移行期デフォルトとの接続

    REQ-105「ADF v5 成果物の意味と工程別正式確定」の移行期デフォルト要件に従い、プロジェクトが v5 の工程・成果物規約の採用宣言を行うまでの間は、当該プロジェクトの現に実効している工程・成果物の運用を採用済み規約として扱う。

    - 接続方式: 移行期デフォルトは、解決手順の第 1 段階で採用宣言不在時に接続される第 2 の基準源である。解決手順そのものは単一経路であり、デフォルト専用の別手順を作らない
    - 現に実効している運用の確認: 現行の正規成果物（REQ・Decision・Design・配布物の workflow 定義等）が実効している工程構成・成果物運用を、移行期デフォルトとして解決する。実効していない参照例の工程を、現行運用に読み込んで解決しない
    - 接続の終了: 採用宣言が行われた後は、採用宣言を正規基準として解決し、移行期デフォルトを判定に使用しない。移行時に既存の有効な正規情報の意味と関係を保つ方式は ADF v5 移行と互換性の境界 Decision（REQ-109「ADF v5 移行と互換性の境界」）に従う

    ### 未採用参照例を欠落と誤判定しない判定規則

    参照例と採用済みを区別する。ADF が示す詳細工程の参照例（基本設計・詳細設計・環境定義等）は、プロジェクトが採用した場合に限り判定基準になる。

    判定規則は次の 2 条である。

    1. **誤判定禁止**: 採用されていない参照例の工程・成果物が存在しないことを、欠落と判定しない。参照例は基準に含まれず、基準に含まれない成果物の不在は正である
    2. **省略合格禁止**: 採用済みで必須の成果物が存在しない場合、ファイル不在だけを根拠に工程省略として合格させない。工程省略は、採用規約上の採用外・省略の明示、または対象作業の実行契約における根拠ある除外宣言によってのみ成立する。ファイル不在は欠落として検出した上で根拠確認（作成・採用外・省略のいずれかに分類する確認）を経て解消し、根拠確認を経ない不在は欠落のままとする

    判定の入力は採用規約（または移行期デフォルト）であり、参照モデルの工程一覧を入力にしない。この入力限定により、採用していない参照例の不在が欠落として計上される誤判定を構造的に防ぐ。
- id: ACT-DESIGN-041
  artifact: design
  operation: update
  target: docs/designs/foundations/decision-lifecycle.md
  target_area: "#### 部分置換の記録様式"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/decision-lifecycle.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-51"
  content: |
    #### 部分置換の記録様式

    部分置換（後継 Decision が前任の一部決定のみを置換する場合）の記録様式を次の4点で定める。

    1. **status 付与基準**: 部分置換では前任の `status: superseded` への遷移を行わず status を維持する。status 遷移は全決定の置換に限る。
    2. **superseded_by は主後継のみ**: `superseded_by` frontmatter は主後継（置換の中核となる Decision）のみを指す。部分後継は `supersede_note` に記録する。
    3. **supersede_note の必須内容**: `supersede_note` には置換対象（どの決定を誰が置換するか）と維持対象（どの決定が維持されるか）を明記する。
    4. **本文冒頭注記**: `status: superseded` に遷移した Decision は本文冒頭に置換注記（blockquote 形式）を付すことを標準とする。ただし frontmatter（`superseded_by`・`supersede_note`）で置換構造が機械判別できる場合、本文冒頭注記の欠落は違反としない。部分置換で status を維持する場合は本文冒頭注記を必須としない。

    記載例: DEC-049（DEC-069・DEC-077 による部分置換、accepted 維持）。
- id: ACT-DESIGN-042
  artifact: design
  operation: update
  target: docs/designs/foundations/harness-separation-model.md
  target_area: "### harness 側（実行制御）"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/harness-separation-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-52"
  content: |
    ### harness 側（実行制御）

    実行エージェント選定、起動方法、実行制御パラメータは harness の責務として配置する。

    - プロジェクトルート `AGENTS.md`: harness 選定、エージェント型指定
    - 各 skill の `references/<topic>.md`: skill 固有の実行制御具体（エージェント型名、起動方法、timeout、並列度、再試行等）

    上記 harness 側の実行制御は、「harness execution mechanism」（agent 起動、background task、並列実行、context 管理）として ADF 規範所有対象外である（REQ-011-018）。
    本 Design は harness execution mechanism の境界宣言のみを所有し、起動 API、並列数、timeout 等の具体は各 skill の `references/` へ集約する。
    external execution boundary（外部バックエンド接続）は REQ-011 が正規所有する（REQ-011-017）。

    並列可否、処理単位間の依存関係、合流条件は ADF が判定し、並列起動は実行基盤が担う（DEC-073、DEC-039）。
    REQ-011-018 の「並列実行」は並列起動機構を指し、並列の可否・依存・合流の判定は ADF 側実行判断（REQ-011-019）が所有する。
    実際に起動するエージェント数、起動 API、実行基盤固有の並列化手段を ADF の正規契約へ固定しない。
- id: ACT-DESIGN-043
  artifact: design
  operation: update
  target: docs/designs/foundations/harness-separation-model.md
  target_area: "## v4 Harness/Backend adapter 境界への接続"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/harness-separation-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-53"
  content: |
    ## v4 Harness/Backend adapter 境界への接続

    本 Design が定める配布物の harness 非依存性と実行結果契約は、v4 において Harness/Backend adapter 境界（ADF v4 実装責務境界 Design「Harness / Backend adapter 境界」節・DEC-073）の下で維持される。

    OpenCode を first-class reference harness と位置づける。他 harness へのアダプターは必要になった時点で追加し、未使用の Harness/Backend adapter を先回りして実装しない。Senpi（OmO Native v5）接続はこの契機に従って追加された最初の追加ホスト接続であり、共通原本とホスト別接続領域の分離（src/common/、src/opencode/、src/senpi/）として具現化する。配備形態（原本配置・投影モデル）の原本は Decision「ADF 共通原本とホスト接続領域の分離」およびマルチホスト原本モデル Design が所有し、責務境界（semantic contract と実行機構の分離）と adapter 追加契機は DEC-073 が所有する。

    Custom Tool（`agentdev-gh`、`agentdev-third-party`）とガードはこの境界の OpenCode 側実装例である。共通処理は共通原本に、OpenCode への登録・配線は `src/opencode/` に置く。Senpi 側の接続も配布物の harness 非依存原則に従う。

    定義の所有は responsibility-boundaries と DEC-073 にあり、本節は参照にとどまる。既存節は不変とする。
- id: ACT-DESIGN-044
  artifact: design
  operation: update
  target: docs/designs/foundations/multi-host-canonical-model.md
  target_area: "## 投影モデルと installer 対象選択"
  source_items: [AG-002, AG-003, AG-004, AG-016]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/multi-host-canonical-model.md"
    destination_selection_reason: "Q1(a)/Q2(a) の契約変更、リリース ZIP 版の規定の除去 (AG-004)、用語置換を同一節へ反映する。"
    observed_evidence: "adt.ts verify OK: m-07"
  content: |
    ## 投影モデルと installer 対象選択

    投影の形態は junction 投影（`src/common/skills/agentdev-*` → `.agents/skills/agentdev-*`）と copy 投影（repo-local 原本の実ファイルコピー）の2系統がある。スキルの入口投影は4エージェント（OpenCode、Senpi、Codex、Antigravity）の共通配置 `.agents/skills/` へ統一し、ホスト別の複製入口投影（`.opencode/skills/agentdev-*`、`.senpi/skills/agentdev-*`）は配置しない。4エージェントはいずれも `.agents/skills/` を読めることを前提とする。この前提の実機確認の範囲は「新ホスト対応の検証」節と REQ-099-024 の保証範囲に従い、本節の記述はこの前提を超える保証をしない。copy 投影は repo-local・配布対象外の原本（repo-agentdev-integrity 等、`repo-*` carve-out 対象）に適用し、原本と投影の両方を git 管理する。copy 投影の整合は IR-016（ファイル集合・内容一致）と IR-068（skill-projection-manifest.yaml の copy_projections 登録突合）が検査する（DEC-065 決定3、REQ-002-020 の限定例外）。

    - installer（scripts/install.ps1、scripts/self-sync.ps1）は単一公開入口と check/dry-run/apply を維持する。対象リポジトリへ導入・同期する場合は、配置対象を OpenCode、Senpi、Codex、Antigravity の4エージェントから選び、各エージェントの単独と空でない全組み合わせを指定できる。全てを外した空の選択は選択肢に含めない。OpenCode のみ、Senpi のみ、両方の既存選択と明示指定による変更は同じ意味で保つ。Codex・Antigravity は、利用者が選んだリポジトリに選択したホストのみ投影する。ホーム全域への投影は行わない。新ホスト間および既存ホストとの管理境界を分離する。
    - 選択の入力と解決は scripts/install.ps1 および scripts/self-sync.ps1 が担う。OpenCode と Senpi は `-Hosts`（`none`、`opencode`、`senpi`、`both`）、Codex と Antigravity は `-AgentHosts`（`none`、`codex`、`antigravity`、`both`）で受け付け、両者を1つの選択集合へ解決する。`-Hosts none` は OpenCode・Senpi を選ばない指定であり、Codex・Antigravity だけを選ぶ指定を可能にする。両方とも `none` の空の選択は拒否する。scripts/install.ps1 の新規導入では対話ウィザードで4エージェントを個別に問う。非対話で起動して選択が省略された場合は指定方法を案内し、更新や self-sync で省略された場合は記録された選択（または配置検出、未配置の本体リポジトリは OpenCode のみ）を維持する。更新でどちらかの引数だけを指定した場合は、省略された引数のエージェント群は記録された選択を維持し、指定された引数のエージェント群だけを置き換える。新規導入でどちらかの引数だけを指定した場合は、もう片方の引数の指定方法を案内する。
    - 選択の集合は成功した適用の後に導入先の .agentdev/install-state.json へ記録し、check、dry-run、apply で共有する。記録は4エージェントの選択集合1つ（空でない `selectedAgents`）を基準とし、Codex と Antigravity の選択を個別に含む。check と dry-run は記録を変更しない。同じ選択の再実行で配置に差を出さない。記録が読めないまたは値が不正な場合は選択を推定せず、明示選択を求めて停止する。
    - 選択の記録がない既存導入では、接続投影（OpenCode の `.opencode/`、Senpi の `.agents/agentdev/senpi`、Codex の `.agents/agentdev/codex`、Antigravity の `.agents/agentdev/antigravity`）と、既存の記録に残っている Codex・Antigravity の選択（`agentHosts`）から選択を補助的に判定し、確定できる選択は保持する。入口投影 `.agents/skills/` は4エージェントの共通配置であり、どのホストが選択されているか確定できないため、選択判定の材料に含めない。確定できない場合は選択を推定せず、明示選択を案内して停止する。記録に選択がある場合は記録を基準とし、配置からの推定で選択を置き換えない。
    - エージェントの切替は管理対象の配置だけを変更する。切替の dry-run が示した内容を apply が反映し、その後の check に合格する。原本、利用者の設定とスキル、残すエージェントの資産を保持する。チェックアウト版で除去するのは管理リンクと installer が生成した補助ファイルに限る。記録にない配布コピー、記録から変わっている配布コピー、所有を確認できない資産は保持して処理結果に衝突を示し、apply を正常終了させず、選択の記録を更新しない。
    - 入口投影 `.agents/skills/` は4エージェント（OpenCode、Senpi、Codex、Antigravity）の共通配置であり、選択が空でない限り配置する。同じリポジトリを開いた選択外のホストからも共通スキルが見えることを許容する。接続投影（`.opencode/`、`.agents/agentdev/senpi`、`.agents/agentdev/codex`、`.agents/agentdev/antigravity`）は選択されたホストごとに配置し、選択から外れたホストの接続投影を除去する。`.agents/agentdev/common` は Codex または Antigravity が選択に残る限り保持する共有配置であり、Senpi を選択している場合も Senpi 接続モジュールの依存先として配置する。Senpi・Codex・Antigravity のすべてを選択から外して切り替えたときは、依存するホストがなくなった `.agents/agentdev/common` を除去する。
    - 選んだエージェントの配置に必要な資産と依存を検査する。OpenCode を選ばない導入は、OpenCode 用 textlint の依存実体や OpenCode 用 third-party Skill の配置を要求しない。OpenCode を選択した場合は既存の必要な検査が働く。配置検査と各エージェントでの実行確認は区別する。
    - Codex・Antigravity を選択した導入では、command 本文、Skill 探索の共通 lib、agentdev_gh の engine と gh 用 runner、ホスト接続領域の adapter も、導入先リポジトリの .agents/agentdev/（AgentDevFlow が所有する配置先。共有スキルの配置先 .agents/skills/ とは別の領域）配下へ原本の src/ と同じ相対構造（common/ と codex/・antigravity/ を兄弟とする構成）で配置する。ホスト接続領域のモジュールはこの配下で相対 import を解決し、展開元のリポジトリと OpenCode の配置先に依存しない。Skill 探索の adapter は command 本文の root を展開元リポジトリの src/common/commands/agentdev に固定せず、導入先の .agents/agentdev/common/commands/agentdev から解決する。チェックアウト版では管理リンクで配置する。
    - 共通原本への投影は同一 ADF 版に整合させる。ホスト別の管理範囲を分離し、片方の更新・除去は他方を壊さない。repo-local 資産（third-party Skill 配置、.agentdev/extensions/**）とユーザー設定（AGENTS.md の harness 選定記述等）を書込み対象から保護する。再実行は冪等とし、不要な登録を増やさない。
    - CLI 未導入でも配置可能とし、配置検査と実行環境の診断を区別する。OmO 版は診断・互換確認にのみ使用する。
- id: ACT-DESIGN-045
  artifact: design
  operation: update
  target: docs/designs/foundations/multi-host-canonical-model.md
  target_area: "### Codex・Antigravity の配布接続"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/multi-host-canonical-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-25"
  content: |
    ### Codex・Antigravity の配布接続

    - Codex・Antigravity のホスト接続領域は文書管理、コマンド、スキルの公開接続を所有する。ホスト非依存の業務・安全・品質の原本は src/common/ に保ち、両ホストの業務原本を複製しない。
    - Senpi と同様にスキル名を入口とし、呼出し対応表で業務名と引数を共通コマンド契約に写す。対応スキルに重複していない入力契約、編集範囲等も入口で適用する。
    - 配布実行面の .opencode/ 参照を用途・適用ホスト別に記録する。ホスト固有の参照は接続に閉じ、共通実行に必要な参照は共通原本または選択ホストの接続先へ解決する。既存 OpenCode 専用参照は必要な範囲に限って維持する。
    - 既存能力と要求される契約の対応をホスト別に記録する。ADF から取り込んだ機能は対応根拠を明示し、ホストに同等機能がある場合は不足と判断した理由を添える。
- id: ACT-DESIGN-046
  artifact: design
  operation: update
  target: docs/designs/foundations/multi-host-canonical-model.md
  target_area: "## バックエンド×ホスト接続構成"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/multi-host-canonical-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-27"
  content: |
    ## バックエンド×ホスト接続構成

    - 接続境界（seam）は Custom Tool 操作契約（GhRunner 型、operation-catalog.ts の20操作）に限定する。GitHub 実装と Local 実現の差し替えモデル（DEC-004、REQ-009-015/020）を両ホストへ適用し、新たなバックエンド抽象層と GitHub 互換ローカルサーバを導入しない（REQ-009-035）。
    - Custom Tool を登録できないホストでは、ホスト接続領域の adapter が、engine が消費する既存の runner 契約（gh CLI の GitHub 実装と Local 実装が同じ境界で差し替わる契約）を各ホストの GitHub プラグインで実装してつなぐ。第2の backend 抽象層は追加しない。ワークフローは共通の操作契約のみを参照し、adapter には Tool と同じ VERIFY ならびに失敗時の意味を等しく適用する。agentdev_gh を参照する配布スキルを新ホストの動作保証から除外しない（REQ-099-023、REQ-011-001、REQ-011-005、REQ-011-008）。
    - ローカルIssueの採番・状態写像・読み書きは共通の操作契約と検証 engine に接続し、ホスト別重複を実装しない。
    - 選択したバックエンドに接続し、同じ Tool 名で両バックエンドを同時有効化しない（REQ-009-037 の同居対象外と、Custom Tool の Local 実現への差し替えは同居に非ずの既存解釈を維持）。

    - agentdev-gh、agentdev-third-party の2系統のホスト間接続について、共通処理（Tool engine への変換、入力検査、契約解釈）とホスト固有処理（OpenCode・Senpi 各自の登録、権限、実行文脈、失敗処理）を区別する（B3-5e）。共通処理は共通原本領域が所有し、ホスト固有処理は各ホスト接続領域が所有する
    - 同等試験の共通判定部分は共通側へ移設し、接続差の試験は各ホストが保持する。公開契約が両ホストで同一に保たれること（現行の主要接続試験の水準を下げないこと）、共通契約の検証とホスト固有の検証の区別、共通エンジンの試験と接続試験の目的の区別の文書化、重複していた管理箇所の削減を確認する。実ホストでの実測は要求しない（実施計画の前提条件1）
    - 試験の目的区別（共通エンジン試験と接続試験）: 共通エンジンの試験（`src/common/` 配下。Tool 操作契約・fail-closed ゲート・VERIFY・バックエンド実装、および両ホストの登録 surface 経由で同一となる共通判定〔読み戻し検証、物理ラベル写像、終了経路、能力欠落の fail-closed。移設先は `src/common/tools/agentdev-gh/tests/four-combination-shared.ts`、`src/common/tools/agentdev-gh/tests/missing-capability-shared.ts`〕）と接続試験（`src/opencode/`・`src/senpi/` 配下。登録 surface の構築、実行 context 形の変換、ホスト向け投影パスの解決）を区別する。共通判定の本体は共通側 helper へ一元化し、各ホスト試験は接続差の検証のみを保持する
    - 両ホストのツール説明（description）は共通原本の定数（`AGENTDEV_GH_TOOL_DESCRIPTION`、`AGENTDEV_THIRD_PARTY_TOOL_DESCRIPTION`）を単一参照とし、公開スキーマ（各 `REQUEST_PROPERTY_SCHEMA`）と併せて各ホストの契約テストが原本同一参照を固定する（J-001 型のツール説明・試験条件の二重保守による更新漏れの再発防止構造）

    ### Codex・Antigravity の GitHub 接続と保証範囲

    - OpenCode・Senpi 向けの Tool 契約、バックエンド構成、既存 guard と検証水準を維持する。新ホストの GitHub 操作は、既存の Tool 契約と共通 engine を再利用して共通の agentdev_gh 操作契約に接続する。既定ではホスト接続領域の adapter が、engine が消費する既存の runner 契約を各ホストの GitHub プラグインで実装してつなぐ。利用者の明示判断で切り替えた gh 経由では、既存の gh 用 runner を使う。
    - 新ホストでは既定で各ホストの GitHub プラグインを共通の操作契約に接続して使う。プラグインが無効または必要な操作を提供しない場合は GitHub 操作を利用者の判断まで停止する。一時的な場合は現在の設定を保持して復旧を待ち、復旧後に再開する。停止中は GitHub 操作も実行経路の設定変更も行わない。恒久的な場合は利用者の明示判断を受けて scripts/switch-github-route.ps1 で gh CLI 経由へ切り替える。切替の承認と個別の GitHub 操作の承認は独立とし、専用スクリプトで設定した gh 経路は再起動後も使う。
    - gh 経路では対象リポジトリへの認証と必要な権限を操作前に確認する。プラグイン経路と gh 経路のいずれでも、結果が不明な操作をまたいで再開する場合は再開前に GitHub の状態を照合し、Issue、PR、コメント等の重複作成を防ぐ。照合で操作対象が一意に確定できた場合はその対象で処理を継続し、行われていないと確定できた場合は実行し、複数の候補が見つかる場合や照合できない場合は書き込まず停止して利用者の判断を求める。ホストごとの GitHub 操作手順を Markdown へ再実装せず、新たなバックエンド抽象層、GitHub 互換ローカルサーバ、agentdev_gh の MCP サーバー化、ADF 独自の MCP 接続を導入しない。
    - 新ホストへ textlint の書込み前 hook、gh 書込み禁止 guard、ADF の配布領域 guard、agentdev_third_party を移さない。worktree を閉じるときに、OpenCode を選択した導入では既存の src/opencode/plugins/agentdev-textlint-guard/gate.ts を対象 worktree に対して使う。OpenCode を選択していない導入でも、OpenCode 用 plugin に依存する検査だけを終了時の品質ゲートの対象外とし、結果にその旨を記録する。plugin に依存しない終了時の必須検査は実施し、失敗を成功として扱わない。ワークフローの開始と GitHub 操作の接続は、OpenCode の併用と展開元を前提としない。未確認の能力は実証済みとせず、Antigravity の仕様検討は公開情報に限定する。
- id: ACT-DESIGN-047
  artifact: design
  operation: update
  target: docs/designs/foundations/numbering-policy.md
  target_area: "### 新規採番"
  source_items: [AG-005, AG-006]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/numbering-policy.md"
    destination_selection_reason: "採番対象集合を現行の実定義と到達可能な履歴へ更新する。"
    observed_evidence: "adt.ts verify OK: w3-01"
  content: |
    ### 新規採番

    新規識別子は、採番対象集合の最大番号に 1 を加えた値とする。採番対象集合は、当該種別（REQ、Decision、IR。三種別に同一の規則を適用する）の現行実定義が持つ番号と、到達可能な Git 履歴（`git log --all` 相当）で使用されたことのある番号の和集合とする。reflog は採番対象集合の構築に用いない。採番対象集合の確定と最大番号の計算は決定的であり、同一のリポジトリ状態からは常に同一の採番結果を得る。到達可能な Git 履歴を取得できない環境（shallow clone 等）では、履歴上の使用済み番号が確定できないため、採番を確定せずに停止する。推測による番号の発行を行わない。

    採番の判断は人間または LLM が行わず、`agentdev-req-file-manager/scripts/`（REQ、複合 ID）と `agentdev-decision-file-manager/scripts/`（Decision）が提供する決定的スクリプト（`alloc-req-number.ts`、`alloc-decision-number.ts`、`alloc-composite-id.ts`）が機械的に確定する（design-principles.md 第5節）。
    Definition 系保存工程（case-open の Definition Package 編成時における proposed Decision の採番・作成、case-ready / case-revise における Definition 保存・Design 保存）は当該スクリプトを bash 経由で呼び出す。case-ready の Decision 受理評価（accepted 遷移）は採番・作成と区別される。

    分割・付け替えに伴う採番のみの付け替えでは、ユーザー裁定による番号指定を例外として許容する。例外採番は REQ 本文の該当行にユーザー裁定の記録を伴う。決定的採番スクリプトによる新規採番は既定経路であり続ける。
- id: ACT-DESIGN-048
  artifact: design
  operation: update
  target: docs/designs/foundations/numbering-policy.md
  target_area: "### 廃止時の扱い"
  source_items: [AG-005, AG-016]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/numbering-policy.md"
    destination_selection_reason: "履歴が取得できない場合の停止規定を追加し、用語を置換する。"
    observed_evidence: "adt.ts verify OK: m-02"
  content: |
    ### 廃止時の扱い

    REQ、Decision、IR を廃止した場合、当該識別子は再利用しない。
    廃止済みファイルは物理削除する（履歴参照は Git ログが原本である）。

    再利用しない不変条件は、「新規採番」の採番対象集合が到達可能な Git 履歴で使用されたことのある番号を含むことにより担保する。廃止識別子の保持のための tombstone ファイル等、現行実定義以外の保持体は用いない。
- id: ACT-DESIGN-049
  artifact: design
  operation: update
  target: docs/designs/foundations/operating-model.md
  target_area: "### 意味境界の正規所有と工程別正式確定の区別（REQ-088-006、REQ-105）"
  source_items: [AG-010]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/operating-model.md"
    destination_selection_reason: "判定器の出力を構造的事実へ再スコープする。"
    observed_evidence: "adt.ts verify OK: w5-01"
  content: |
    ### 意味境界の正規所有と工程別正式確定の区別（REQ-088-006、REQ-105）

    上記 5 要素の意味境界は、本節が ADF の基盤モデル定義として正規所有する（REQ-088-006）。運用面（文書種別ごとの責務、配置基準、対応関係の表現方法）は responsibilities/document-type-responsibilities.md が所有し、responsibilities/artifact-contracts.md は成果物間の入出力と操作契約を扱う副次参照である。意味境界の判定を成果物間契約の側から再定義せず、基盤モデル定義と運用面から到達する構造を維持する。

    工程別の成果物の正式確定と最終的な要求充足は別判定であり、この区別は本節の所有対象ではなく、REQ-105（ADF v5 成果物の意味と工程別正式確定）が所有する。各工程の成果物は当該工程の要求充足、上流整合、必要な検証の成立をもって後続工程を待たずに正式確定でき（REQ-105-006）、設計成果物の正式確定をもって最終的な要求充足済みと判定しない（REQ-105-007）。最終的な要求充足の判定は case-close の QG-4 最終完了判定が所有する。ゲートが判定条件の前提とする工程・成果物規約は、プロジェクトが採用した採用済み規約から解決し、採用宣言が存在しない間は移行期デフォルト（REQ-105-008）として当該プロジェクトの現に実効している運用を用いる（foundations/adopted-conventions.md「採用規約の構成要素」「移行期デフォルトとの接続」参照）。

    成果物種別ごとの正式確定の独立性（REQ-105-009）。後続実装、Issue、PR の存在または完了を一律の確定条件とせず、要求・設計の各成果物の正式確定を成立させる。実装前の設計確定を設計成果物単独で成立させ、独立設計書を採用しない案件では設計文書の作成を確定条件としない。正式確定の構造判定（agentdev-artifact-semantics の finalize）は後続工程の成果物を要求しない。

    構造事実の提供と正規の確定操作・確定状態の区別（REQ-105-010、REQ-105-011）。agentdev-artifact-semantics の finalize は、対応宣言・検証資料の実在と対応の成立という構造的成立とその証拠一覧の提供だけを行い、確定を表す判定値（finalized、confirmed）を返さない。判定器は副作用を持たず、designValidity は常に not-evaluated-by-this-tool、requirementSatisfaction は常に not-assessed-by-this-tool を返す。構造事実だけを根拠に確定状態を反映・完了扱いとしない。確定可否判断では、構造的成立（対応宣言・検証資料の実在と対応の成立）と、検証が実際に成立していること（機械検査結果、内容評価、検証証拠）を区別して扱い、上流との内容整合の確認を含める。構造的な成立や検証資料の存在だけを根拠に正式確定可能と判定しない。この確定可否判断は閉じた意味判断であり、Workflow 側（case-close の Design 確定フロー、工程駆動の確定権限）が所有し、判定器へ組込まない（REQ-096 の判断方法3分類に従う）。

    確定状態の反映は各成果物種別の既存状態規則が定める正規の確定経路で実行する。変更駆動では case-close の Design 確定フロー（docs/designs/commands/case-close.md「Design 状態評価の棚卸し制」）が draft から accepted への昇格と docs/designs/README.md status 列の同時更新を担い、Design 保存内部責務は accepted を付与しない。工程駆動では v51 工程駆動モデル（docs/designs/workflows/phase-driven-collaboration-model.md「実行主体と責務境界」）のとおり確定（Design の draft から accepted への昇格、Decision の状態遷移）の権限と経路を既存のまま維持し、経路別所有境界は v51 工程遷移・双経路併存モデルと整合させる。確定状態の反映では権限外の状態変更を行わず、既存の一覧・索引との整合を維持する。

    確定記録と版の再構成（REQ-105-012、REQ-105-013）。正式確定では、確定対象、対象範囲、確定根拠を既存の証拠チャネル（当該 Case の Issue 対応記録コメント、PR 本文、正規成果物、Git 履歴）に保持し、確定時点の main 上のコミット（squash merge の場合は squash merge コミット）から確定時の内容を特定できるようにする。別セッションからの再構成は、正規成果物・証拠チャネル・Git 履歴の既存情報から対象取組、工程、確定対象、対象範囲、確定根拠、確定時のGitコミットとその時点の内容を復元する。改訂後の現在の内容を過去に確定した内容として扱わない。再構成が不能な場合（確定根拠の不足、対象版不明、必要な情報の取得失敗）は、不足と確認範囲を区別して報告し、根拠なく確定状態・対象版を推測せず、確定時点を特定できないまま最新コミットを確定版とみなさない。新規の版台帳・確定履歴データベースは一律に新設せず、既存の正規情報と Git を優先利用する。

    正式確定と工程遷移・最終要求充足の区別（REQ-105-007、REQ-105-014）。成果物の正式確定は、工程遷移および工程全体の完了を自動的に認定せず、成果物の確定と工程遷移を別々に判定できる。工程遷移は利用者判断による独立操作として維持され（REQ-111-002）、最終的な要求充足の判定は case-close の QG-4 最終完了判定が所有する。
- id: ACT-DESIGN-050
  artifact: design
  operation: update
  target: docs/designs/foundations/patterns.md
  target_area: "## Decision frontmatter 関連REQ宣言（related_reqs）規約と承認記録形式"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/patterns.md"
    destination_selection_reason: "承認記録形式の昇格実績の列挙から廃止する Decision の言及を除外する。"
    observed_evidence: "adt.ts verify OK: m-10"
  content: |
    ## Decision frontmatter 関連REQ宣言（related_reqs）規約と承認記録形式

    ### related_reqs フィールド

    - Decision frontmatter の標準フィールド related_reqs は REQ 識別子（REQ-{NNNN}）のリストとする
    - 関連 REQ が存在しない Decision は `related_reqs: []`（空宣言）として明示する。
      未宣言（フィールド自体の欠落）は機械検出の対象であり、正規状態とは扱わない
    - 宣言は Decision 成果物のローカルメタデータであり、TIM の ADF-COVERS 宣言・covers 関係とは
      独立に管理される。agentdev-traceability は本フィールドを消費しない
    - Definition 保存内部責務（case-ready / case-revise）が Decision 作成時に要件doc（draft-data）の関連情報から保存し、
      既存 Decision への付与はバックフィル（一括付与）による
    - 本規約は patterns.md が Decision frontmatter 規約を持たない現状の解消を兼ねる
      （共通文書モデル規約の原本としての配置。decision-lifecycle Design は意味境界・関係・粒度・
      健全性に特化し、形式規約の原本とはしない）

    ### 承認記録セクション形式（正規所有）

    - Decision の accepted 遷移には、本文末尾に「## 承認記録」セクションを追記する
    - 形式: 「YYYY-MM-DD に Decision ライフサイクルの確認手続きに従い承認した
      （status: proposed → accepted）。{承認根拠}（REQ-001-021 との矛盾解消）。」
    - 承認根拠には、評価時点で照合した根拠（合意内容と現行 REQ・Design・実装の一致、
      またはユーザー承認の旨）を記載する
    - 本形式は DEC-008 / DEC-019〜027 / DEC-028 の昇格実績で採用された慣行の
      正規化である。遷移の実行主体（case-open、確認手続きによる一括昇格）を問わず同一形式を用いる
    - 形式の原本は本 Design（patterns.md）、テンプレート実体は doc_decision.md、
      存在確認・検証は agentdev-decision-file-manager、「明示承認記録が存在する」存在要件は
      document-model.md（現状維持）が所有する
- id: ACT-DESIGN-051
  artifact: design
  operation: update
  target: docs/designs/foundations/project-extensions.md
  target_area: "## 工程拡張の文章品質・書込み規則の共通参照化（B2-2）"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/project-extensions.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-29"
  content: |
    ## 工程拡張の文章品質・書込み規則の共通参照化（B2-2）

    - 7つの workflow 拡張（agentdev-workflow-case-auto、case-open、case-ready、case-revise、case-run、case-close、workflow-issue）の references に反復した文章品質規則（guard 説明）の本文は、正を1箇所へ集約する。各拡張は呼出条件と原本への参照のみを保持する
    - 障害対応知識（Windows 文字コード破壊、Bun 実行形態差、標準出力消失、Git Bash パス変換、長時間処理起動、Worktree 環境差等）は docs/knowledge/ を参照先とする条件付き参照へ整理する。例外回復の規則も必要なときだけ参照される構造にする
    - guard 拒否後の回復は、worktree 運用指針の迂回禁止（許可された配置先への変更による回復は維持し、別の書込み手段で同じ作業領域外へ書き込む選択肢を案内しない）へ統一する。共通規則と各拡張・worktree 運用指針を照合し、拒否後の回復手順が一致することを確認する
    - 書込み規律の文面は、配布境界ガードと GitHub 書込みガードの実際の検出対象（検出器の実効範囲）と一致する。文書が規定する拒否対象・許可対象と実際の検出器の判定が代表例で一致することを確認する
- id: ACT-DESIGN-052
  artifact: design
  operation: update
  target: docs/designs/foundations/responsibility-boundaries.md
  target_area: "## 意味判断・決定的処理の責務境界"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/responsibility-boundaries.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-55"
  content: |
    ## 意味判断・決定的処理の責務境界

    判断方法の分類基準（判断方法3分類: 決定的処理・閉じた意味評価・開いた推論。正典: DEC-048）と、現行 Skill の再分類判定基準。旧来の semantic 6 項目・deterministic 11 項目列挙の後継と写像は本 Design「v4 責務分類語彙の後継」節が所有する。

    - 意味判断（Skill が所有）: 閉じた意味評価・開いた推論として所有する判断。旧列挙 6 項目の写像は「v4 責務分類語彙の後継」節を参照
    - 決定的処理（code/script/tool が所有）: 入力と確定済み規則から一意に導出できる処理。旧列挙 11 項目の写像は「v4 責務分類語彙の後継」節を参照
    - Skill 数の削減自体を目的としない
- id: ACT-DESIGN-053
  artifact: design
  operation: update
  target: docs/designs/foundations/responsibility-boundaries.md
  target_area: "### REQ-096 と DEC-048 との関係（全面再評価の処遇判定材料）"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/responsibility-boundaries.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-56"
  content: |
    ### REQ-096 と DEC-048 との関係（全面再評価の処遇判定材料）

    REQ-103 の全面再評価（REQ-103-016）における REQ-096 と DEC-048 の処遇判定（keep、redefine、merge、supersede、retire）は Wave 2-5 で実行済みである。本節は処遇判定に必要な対応材料を記録する（処遇の確定自体は本 Design の責務でない）。

    - REQ-096-002（判断方法3分類の定義）、REQ-096-003・005・006（確定権限3分類と人間判断境界）、REQ-096-012（8原因区別）、REQ-096-022（判断の局所所有と中央機構不導入）、REQ-096-029（中央判断機構を必須としない）は、本 Design「ADF判断アーキテクチャ詳細基準」節が詳細基準を集約所有する同一意味内容である。要件行（原則水準）と本節（詳細基準水準）の2層構造として意味上の重複を生じない
    - REQ-096-023（新旧モデルの同時正規契約化の除去）は、本 Wave で確定する障害時契約・人間判断移行条件と矛盾しない残存旧記述の除去を要求する。Wave 2-5 の処遇判定で確認済みである
    - DEC-048 決定(1)（判断方法3分類）は本 Design が詳細基準を集約所有し、REQ-096-002 と同一の独立軸構造である。決定(2)〜(7)（確定権限の独立軸、判断の局所所有、判断確定と副作用実行の分離、8原因、閉じた意味評価の非評価器依存、DEC-073 が所有する責務境界分）は現行契約として維持される意味内容である
- id: ACT-DESIGN-054
  artifact: design
  operation: update
  target: docs/designs/foundations/runtime-execution-model.md
  target_area: "## runtime 制御ループ"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/runtime-execution-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-57"
  content: |
    ## runtime 制御ループ

    状態機械の遷移 predicate に含めない実行制御を runtime 制御ループとして本 Design 側に位置づける。

    - 再試行カウンタ: コンフリクト解消 Level 2/3 の試行回数、委譲の再試行回数。ローカル一時状態として保持し、durable enum に含めない
    - 外部状態ポーリング: mergeable UNKNOWN のポーリング等。外部システムの非同期値を待つループであり、遷移 predicate とは区別する
    - 起動間隔と active 枠: 並列委譲の起動間隔（10 秒）の実行安全境界と、1 回の case-auto orchestration の stage 3 全体で共有される active Issue task 数の上限（現行 5、数値は case-auto Design が所有）を区別して管理する。起動数と active 数は区別し、空き枠補充により起動は実行進行中に継続する（REQ-034-027、REQ-034-040、DEC-075）
    - 空き枠補充: 各 Epic の現在 Wave と Standard Issue を横断した候補認識と、実行上の安全条件を満たす候補への補充（横断補充は best-effort でなく必須）。最初に起動した全 task の完了を待つ固定 batch 方式を取らない（REQ-034-040）
    - 状態管理: Issue 実行の状態を pending、ready、active、実行結果確定で区別して管理する（REQ-034-041）
    - 再開: 既存 active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない（REQ-034-041）
    - 統合処理: 統合処理（マージ・クローズ相当）は active Issue task の実行枠を消費しないが、共有書き込みの直列化点として扱う（REQ-034-042）
    - 論理上限と harness 制限の切り離し: active Issue task 数の論理上限は ADF 契約として所有する。harness の同時起動制限（bg task API 上限等）は adapter・実装制約（キューイング・バンドリング等）であり、論理上限の値の根拠としない。構成不変性の検証に多数の同時実行を要しない（DEC-075）
- id: ACT-DESIGN-055
  artifact: design
  operation: update
  target: docs/designs/foundations/runtime-execution-model.md
  target_area: "## 決定的実行・adapter 実行との接続"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/runtime-execution-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-58"
  content: |
    ## 決定的実行・adapter 実行との接続

    状態遷移 predicate 評価・冪等キー照合・依存解決・Wave scheduling の決定的所有は決定的処理（判断方法3分類の正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）に従う（本 Design は再列挙しない）。意味判断（閉じた意味評価・開いた推論。要件解釈、block 判定、レビュー）は Skill が所有する。adapter execution（agent 起動、context、background execution、tool invocation の実行機構）は Harness/Backend adapter 境界（DEC-073 決定(2)）が所有し、本 Design の副作用分類・直列化単位は adapter 経由の実行にも適用される。
- id: ACT-DESIGN-056
  artifact: design
  operation: update
  target: docs/designs/foundations/system.md
  target_area: "## Workflow Architecture Inventory"
  source_items: [AG-007, AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/system.md"
    destination_selection_reason: "Workflow Architecture Inventory の Command 正規所有の記述を Q7(a) へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-09"
  content: |
    ## Workflow Architecture Inventory

    各コマンドの分析カタログ（公開契約・主要処理段階・分岐・副作用・HITL・並列性・resume・durable state・Harness/Capability 依存・内部 workflow 構成の11分析軸）は、公開操作の入出力契約と確認境界を除き、契約面を各 command Design、実装面を各 Workflow Skill Design が正規所有する。

    - public contract（入出力契約、副作用、HITL 境界、停止状態）→ 公開操作の入出力契約、利用者から見える重大な副作用・確認境界は対応する公開 Workflow Skill が正規文書、その他の public contract は command Design が正規文書、command 定義はその実行時投影。不一致時は各正規文書を正とする
    - workflow implementation（STEP、resume、並列性、durable state contract）→ Workflow Skill（`src/common/skills/agentdev-workflow-*/SKILL.md`。Design 登録は [../README.md](../README.md) の skill Design 一覧を参照）
    - 決定的処理・意味判断・Harness adapter・Project Extensions の責務分類 → [responsibility-boundaries.md](responsibility-boundaries.md)

    | コマンド / 内部 lifecycle 段階 | command Design |
    |---|---|
    | req-define | [commands/req-define.md](../commands/req-define.md) |
    | case-open | [commands/case-open.md](../commands/case-open.md) |
    | case-ready | [commands/case-ready.md](../commands/case-ready.md) |
    | case-revise | [commands/case-revise.md](../commands/case-revise.md) |
    | case-run | [commands/case-run.md](../commands/case-run.md) |
    | case-close | [commands/case-close.md](../commands/case-close.md) |
    | case-auto | [commands/case-auto.md](../commands/case-auto.md) |
    | intake-promote | [commands/intake-promote.md](../commands/intake-promote.md) |
    | learning-promote | [commands/learning-promote.md](../commands/learning-promote.md) |
    | backlog-review | [commands/backlog-review.md](../commands/backlog-review.md) |
    | backlog-auto | [commands/backlog-auto.md](../commands/backlog-auto.md) |
    | inspect-docs | [commands/inspect-docs.md](../commands/inspect-docs.md) |
    | inspect-promote | [commands/inspect-promote.md](../commands/inspect-promote.md) |
- id: ACT-DESIGN-057
  artifact: design
  operation: update
  target: docs/designs/foundations/system.md
  target_area: "## 基礎設計書へのナビゲーション"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/system.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-30"
  content: |
    ## 基礎設計書へのナビゲーション

    | 関心 | 正規 Design |
    |---|---|
    | 目的・三層責務・Project Contract・情報寿命・中核文書モデル | [operating-model.md](operating-model.md) |
    | 実装責務境界（判断方法・確定権限・HITL・Harness adapter・Project Extensions） | [responsibility-boundaries.md](responsibility-boundaries.md) |
    | runtime 実行（authority・直列化・冪等・fail-closed） | [runtime-execution-model.md](runtime-execution-model.md) |
    | durable state と再構成・恢復 | [durable-state-and-recovery.md](durable-state-and-recovery.md) |
    | 文書種別の基準境界・ライフサイクル・ディレクトリ配置規範・原本と投影 | [document-model.md](document-model.md) |
    | 共通フォーマット規約（frontmatter・ID 体系・命名規則・URL 参照形式） | [patterns.md](patterns.md) |
    | 品質モデル（Quality/Verification/Evidence/Gate） | [quality-gate-model.md](../quality/quality-gate-model.md) |
    | 整合性契約・ルールカタログ・checker 実行契約 | [integrity-contracts.md](../integrity/integrity-contracts.md)、[integrity-rule-catalog.md](../integrity/integrity-rule-catalog.md)、[checker-execution-contracts.md](../integrity/checker-execution-contracts.md) |
    | 配布依存境界（検証モデル・projection 分離・gate 契約・安定実装契約） | [distribution-boundary.md](../integrity/distribution-boundary.md) |
    | 実行時パッケージ境界（物理構造・同梱許可/禁止パス規則・インストール境界契約） | [runtime-package-boundary.md](../local/runtime-package-boundary.md) |
    | Traceability モデル | [traceability-model.md](traceability-model.md) |
    | マルチホスト原本モデル・harness 分離・Project Extensions | [multi-host-canonical-model.md](multi-host-canonical-model.md)、[harness-separation-model.md](harness-separation-model.md)、[project-extensions.md](project-extensions.md) |
- id: ACT-DESIGN-058
  artifact: design
  operation: update
  target: docs/designs/foundations/traceability-model.md
  target_area: "# ADF Traceability モデル（Change / Evidence 中心）"
  source_items: [AG-017, AG-013, AG-016]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "foundations/traceability-model.md"
    destination_selection_reason: "文書全体の DEC-037 の参照付け替え (AG-017)、導出された検証対応の狭義化 (AG-013)、用語置換 (AG-016)。導出先のない冒頭の段落の変更を含むため H1 節全体を content とする。"
    observed_evidence: "adt.ts verify OK: tm-01"
  note: "H1 節全体の更新。下位節の変更 (永続情報と導出可能情報の分離、対応機構、関係) を含む。"
  content: |
    # ADF Traceability モデル（Change / Evidence 中心）

    位置づけ: 本 Design は現行 Traceability モデルの定義である。あわせて本 Design は REQ-107（ADF v5 工程間追跡と品質検証の責務分離）と DEC-054（ADF v5 追跡・品質検証モデル）に基づく追跡語義（標準関係、設計根拠対応の条件付き化、構造検査と意味品質検証の分離）を所有する。

    本 Design は DEC-074（Traceability の Change / Evidence 中心への再中心化）の Design 実体である。DEC-074 の標準関係構造（covers 単独の標準コア関係）は DEC-054 が covers と採用された隣接工程間対応へ拡張した。モデル要素、完全性規則、保存方式、直接走査、用語政策の所有対応は吸収節に定める。

    ## 4 問いへの回答能力

    Traceability の主目的は次の 4 問いに答えられることである。

    - この要求は何によって設計・実装されているか
    - 今回の Change はどの要求・判断・設計へ影響したか
    - acceptance・requirement を何の Evidence で満たしたか
    - 変更時に再検証すべき関連範囲は何か

    全 artifact の恒久的完全グラフ維持だけを目的としない。

    ### 4 問い × 能力写像

    4 問いに対して、標準能力（coverage、impact、check）のどの組合せが答えるかを写像する。

    | 問い | 標準能力 | 合成レシピ区分 | 判定性格 |
    |---|---|---|---|
    | Q1: 要求の設計・実装根拠 | coverage（要件起点） | 単一能力 | check の判定項目（fail-closed） |
    | Q2: Change の影響範囲 | coverage（成果物起点逆引き）と impact の合成 | 合成レシピ。成果物と要件と成果物の固定 2 ホップで構成し、それを超えて探索しない（REQ-012-046） | advisory。結果は over-approximation（影響候補の上乗せ列挙）であり、空結果を影響なしの証明として扱わない |
    | Q3: acceptance・requirement の Evidence | coverage（verification 役割）と Evidence ソースの接続 | 単一能力と識別子結合 | 検証手段の対応は本モデル、実行結果は Issue / PR / QG が所有する（Evidence 第一級の位置づけ節） |
    | Q4: 再検証すべき関連範囲 | impact（固定 2 ホップ） | 単一能力 | advisory（fail-open） |

    - Q2 と Q4 の impact は Decision 対応を含む範囲で解決する。Decision 列は decision 対応が存在する範囲で advisory として含める（REQ-012-036。Decision 対応の欠落は不合格としない）
    - Change 起点の単一問い合わせ契約（Change の指定を起点に Q2 から Q4 を一括回答する契約）は現時点で存在しない。後続段階の未解決事項として明記する

    ### 判定性格の定義

    | 判定性格 | 定義 | 実行不能・違反時の扱い |
    |---|---|---|
    | fail-closed | 判定の実行不能を合格として扱わない契約 | 不合格または停止とする（REQ-012-056） |
    | fail-open | 実行不能を処理の妨げにしない契約 | 検出不能の旨を報告して継続する |
    | advisory | 結果に強制力を持たない助言 | 採否は判断者が決める。空結果を証明として扱わない |

    ## 標準関係の構造

    本 Design が扱う標準関係は、covers 対応関係と、プロジェクトの採用した工程に基づく隣接工程間の対応関係である（REQ-012-027、REQ-107-001）。

    - **covers 対応関係**: 成果物が要件へ明示的に対応する対応関係。decision / design / implementation / verification の 4 役割を持つ
    - **採用された隣接工程間対応**: プロジェクトの採用した隣接工程の成果物・追跡単位を明示的に関連付ける対応関係。上流と下流を双方向に追跡できる（REQ-107-001）。宣言と保存は採用規約機構（adopted-conventions Design「宣言と保存」節）が所有し、物理形式は REQ-107 適用範囲の対象外とする。機械解決の実装面は後続の実装 Design が所有する

    標準関係の境界は次の 2 条である。

    - 採用された隣接工程間対応は有界な標準関係である。多数の関係型の持ち込み（REQ-012-039）や汎用の関係拡張機構の新設（REQ-012-040）に該当しない
    - すべての成果物に要件との重複した直接対応を必須とせず、採用された隣接工程間対応で追跡できる（REQ-107-002）。実装・検証の要件側直接対応の義務（実装成果物 1 件以上、検証対応必須行の検証手段 1 件以上）は REQ-012-032 が維持する。存在しない詳細工程への対応を強制しない。未採用の参照例の工程を判定基準に含めない点は、adopted-conventions Design「未採用参照例を欠落と誤判定しない判定規則」節に従う

    ## 永続情報と導出可能情報の分離

    Change の Evidence・影響・要求実現関係のうち保存すべきものを、原本から導出できる関係から分離する。

    - Case/Change の Evidence と impact を第一級とする
    - sidecar と policy は、原本から導出できず継続利用に必要な情報を保持する。
    - traceability sidecar の対応宣言のうち、正規成果物の配置と内容から機械導出できる対応（実装・試験ファイルの対応等）は導出によって宣言でき、手動保守をなくなった分だけ縮小する（B3-6、REQ-012-060/061）。導出対象と手動付与対象（人間が根拠を確認して付与すべき対応）の境界は本分離契約の一部として明記する
    - 対応宣言の存在を受け入れ証明としない原則（T-003、REQ-012-032）は維持する。代表する変更（ファイル新設・改名）で、導入前に手動更新していた sidecar 行が導入後は不要になることと、引き続き手動が必要な行の種類を記録する

    ### 永続・導出分離判定結果

    | 区分 | 対象 | 根拠 |
    |---|---|---|
    | 永続 | covers 対応関係（decision / design / implementation / verification の 4 役割）と採用された隣接工程間の対応関係 | 要件実現関係と採用された隣接工程間の追跡関係は Change をまたいで恒常的に参照される（REQ-012-027、REQ-012-028、REQ-107-001） |
    | 永続 | トレーサビリティポリシー（traceability/policy.yaml の検証対応要否） | 検証対応要否は宣言であるため導出できない（REQ-012-051） |
    | 導出 | 影響範囲（impact の実行結果） | 正規成果物の直接走査からその場で再計算できる（REQ-012-048） |
    | 導出 | Evidence 実行結果（Issue / PR / QG の記録） | Issue / PR / QG が所有し、DEC-038 の durable state 配置に従う（REQ-021-019） |
    | 導出 | corpus 集計値（missing-design、missing-implementation 等の計数） | 宣言からの集計で再現できる診断指標である（completeness の 2 層節） |

    - B3-6 の導出・手動境界の実装列挙（Epic #4026）: 導出対象はテスト本文の import 実測と検証対象モジュールの対応宣言から導出できる verification 対応である。導出された verification 対応は対応関係として存在するに留まり、検証対応必須の要件行（REQ-012-030）の検証対応の充足根拠としない。検証対応必須行の検証対応は、宣言された検証手段の対応によって成立させる（REQ-012-061）。手動不要化の対比証明（新設・改名の模擬テスト、4 sidecar 行〔19 要件行〕と 7 テストの inline 重複宣言の導出移行）は Epic #4026 実装PR の「代表変更の対比記録」が正とする
    - 引き続き手動付与対象は次の6分類である（Epic #4026）。(1) implementation 対応（人間の根拠確認を要する）。(2) design 対応の付与判断（producer 側文書の inline 宣言として運用）。(3) 検証対応要否（policy.yaml。REQ-012-051 により導出禁止）。(4) 検証対応必須行（REQ-012-030）の検証対応（宣言された検証手段の対応。import 解析で検証対象が解決できる場合を含む）。(5) decision 対応。(6) 配布境界対象の src/common 配下テスト（repository-local tests のみ導出対象化）

    ## 対応機構

    この表は DEC-074 に基づく対応機構の設計を示す。

    | 機構 | 位置付け | 本 Design での扱い |
    |---|---|---|
    | sidecar / policy スキーマ（component / package 単位、最小データ構成） | 搬送 | 前提を解除して判定した結果、現行形式を搬送する。スキーマ詳細の正は skills/agentdev-traceability.md（REQ-012-053） |
    | 直接走査 | 標準 | 正規成果物の直接走査で対応関係を解決する（REQ-012-048） |
    | coverage / impact / check の 3 能力 | 搬送 | 標準公開能力は変更しない（REQ-012-044）。4 問い × 能力写像表に従う |
    | fail-closed と fail-open の境界 | 搬送 | check は fail-closed、coverage と impact は advisory・fail-open で運用する（REQ-012-056） |
    | producer / consumer 境界（inline は producer 側のみ、配布閉包純度） | 搬送 | REQ-012-054 と REQ-029 の現行契約を維持する |
    | 対応完全性 | 2 層 | completeness の 2 層節を参照する |

    ## completeness の 2 層

    global completeness の位置づけ（診断・影響分析の必要性から completeness を再設計する方針）を 2 層に分解する。

    | 層 | 対象 scope | 判定性格 | 運用 |
    |---|---|---|---|
    | lifecycle gate completeness | 対象要件行 scope（当該 Case の対象要件行） | fail-closed（case-ready のトレーサビリティ完全性ゲート、case-close の QG-4） | 対象要件行の設計根拠対応（プロジェクトの採用した工程・成果物規約が要求するもの。独立 Design 文書を必須とする採用の場合は Design 対応）、implementation 対応、検証対応（policy が required と判定する行）の欠落を不合格とする（REQ-021-018、REQ-021-024、REQ-021-025） |
    | corpus completeness | corpus 全体（全現行要件行） | advisory・fail-open（診断指標の数値追跡） | 計数を既知債務として追跡し、到達目標状態の診断に使う。lifecycle gate の判定に使用しない |

    ### 解釈 clause

    REQ-012-029（実装対応）、REQ-012-030（検証対応・policy が required と判定する行）、REQ-012-031（設計根拠対応）は corpus の到達目標状態を規定する要件行である。lifecycle gate での判定対象（対象要件行 scope）は REQ-021-018、REQ-021-024、REQ-021-025 が所有する。REQ-012-031 は、プロジェクトの採用した工程・成果物規約が認める適切な成果物から設計内容と根拠を確認できることを規定し、独立した Design 文書の存在を一律の必須条件としない。Design 対応の欠落計上は、採用規約が独立 Design 文書を必須とする採用の場合に限る。現行の移行期デフォルト（REQ-105-008。本リポジトリの現に実効している運用は独立 Design 文書を要求する）では、全現行要件行が計上対象として解決される。REQ 行の文言変更を伴う再定義は REQ-107 定義適用（REQ-012-027/031/032/047、REQ-021-018/024/025 等の行 ID 不変再定義）として完了済みである。

    ### corpus 債務方針

    missing-design 942 件と missing-implementation 111 件（2026-09-19 時点の baseline @54c0fde3）は既知債務である。missing-design の計上は、採用規約が独立 Design 文書を必須とする採用の場合の Design 対応欠落として語義づけられる（解釈 clause 参照）。corpus 値の是正は既存の診断経路（inspect 系）と case-close の検証で評価し、lifecycle gate を阻害しない。corpus 計数の増減は診断指標として追跡する。

    ## Evidence 第一級の位置づけ

    - Evidence の定義は quality-gate-model（Quality 5 概念分解の Evidence）が所有する。本 Design は定義を重複させず、検証手段と Evidence ソース（Issue / PR / QG）の関係と識別子結合のみを記述する
    - 検証手段はトレーサビリティ（verification 役割の対応関係）が扱い、実行結果は Issue / PR / QG が扱う。特定時点の検証結果を対応関係として保存しない（REQ-021-019）
    - Q3 への回答は、verification 役割の coverage と Evidence ソースの識別子結合の合成で行う
    - 識別子結合は、検証手段の対応関係（REQ 行 ID と verification 役割）と実行結果の記録（Issue 番号、PR 番号、Gate 実行記録）を結び付ける。結合の永続化は Issue / PR / QG 側が担う

    ## 構造検査と意味品質検証の分離

    本 Design が扱う構造検査（check、対応関係の存在と参照整合の検査）と、要求内容の充足を確認する意味的品質検証は、別の責務である（REQ-107-004、REQ-107-005、DEC-054）。

    - check の pass は、対応関係の構造整合（関係の存在、参照先の解決、宣言形式の妥当性）に関する判定である。対応関係の存在だけで、要求内容の充足（意味的品質）を合格としない
    - トレーサビリティ機構に恒久的な意味品質検証ゲートを追加しない（DEC-054）。意味的品質検証は各工程の内容確認と最終受入（REQ-107-007）が別責務として所有する
    - 見出しや説明節の存在だけで孤立設計事項として一律に不合格としない（REQ-107-005）。設計根拠対応の判定は採用規約が要求する成果物の成立に基づき、文書内の見出しや説明節の存在を機械的な合格条件・不合格条件にしない
    - 追跡関係の粒度（グループ化、範囲宣言）によって、グループ内の個別に有効な要求・受け入れ条件の検証義務を消さない（REQ-107-006）。check の計上と lifecycle gate の判定は子要件行単位を維持する

    ## 用語

    - TIM（最小トレーサビリティモデル）は、v4 Traceability モデルの要求実現関係部分（covers 対応関係、採用された隣接工程間対応、4 役割、対応完全性規則）の旧設計名称である。単なる旧称ではなく、本 Design の要求実現関係部分を指す包摂型の用語橋である。既存文書の TIM 語は本 Design の当該部分を読むものとして解釈する。TIM の標準コア関係の語義は REQ-107 定義適用に伴い、covers 単独から covers と採用された隣接工程間対応（標準関係の構造節）へ更新済みである
    - 日本語本文では「対応関係」「対応付け」を用いる（REQ-012-042）。coverage / covers は機械識別子または外部標準との対応説明に限る。

    ## traceability-model.md からの吸収節

    本節は次の規定の所有対応を定める。規定の再掲は行わない。

    | 承継対象 | 承継先 |
    |---|---|
    | モデル要素（要件行、covers、4 役割の対応関係） | 本 Design の要求実現関係部分（用語節の TIM 定義）と REQ-012 |
    | 対応関係の完全性規則 | 本 Design の completeness の 2 層節 |
    | 保存方式（sidecar と inline、同一論理対応関係への正規化） | REQ-012-053、REQ-012-054 と skills/agentdev-traceability.md |
    | 直接走査 | 本 Design の対応機構表 |
    | 用語政策（「対応関係」「対応付け」） | 本 Design の用語節 |
    | 工程割当（req-define から case-close までの利用、作成、検査の割当） | REQ-021 と各 command Design が所有する。本 Design は再掲しない |

    ## 関係

    - 本 Design は DEC-074 の Design 実体である。DEC-074 の標準関係構造（covers 単独の標準コア関係）は DEC-054 が covers と採用された隣接工程間対応へ拡張した（部分置換）。拡張後の語義は本 Design の標準関係の構造節が所有する
- id: ACT-DESIGN-059
  artifact: design
  operation: update
  target: docs/designs/integrity/checker-execution-contracts.md
  target_area: "## 再帰ファイル探索と CLI 引数解析の標準API移行"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/checker-execution-contracts.md"
    destination_selection_reason: "--archive オプションの言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-19"
  content: |
    ## 再帰ファイル探索と CLI 引数解析の標準API移行

    checker 群の再帰ファイル探索と CLI 引数解析の標準 API への移行契約を次のとおり定める。

    - 再帰的にディレクトリを列挙する独自実装（listFilesRecursive、listMarkdownRecursive、walkMarkdown 等の再帰関数）は `node:fs` の `glob` / `globSync` へ移行する。移行対象の抽出は影響範囲走査（`src/common/skills/agentdev-*/scripts/**`、`.opencode/skills/repo-agentdev-integrity/scripts/**` の再帰列挙実装）で確定する
    - 単一ディレクトリ直下だけを列挙する単純な `readdirSync`、`Dirent` / `stat` による属性判定は移行対象外とする。標準化だけを理由に glob へ変更しない
    - `.agentdev`、`.opencode` 等の隠しディレクトリを明示的な探索対象から除外しない。既存のパス正規化、列挙結果の決定性、存在しないディレクトリの扱い、symlink/junction の探索範囲を維持する
    - 列挙順は glob の暗黙順序に依存せず、決定性が必要な処理では正規化後のパスを sort して後段へ渡す
    - CLI 引数構文解析（オプション値、真偽値オプション、短縮オプション、位置引数、サブコマンド、未知オプション）は `node:util.parseArgs` を使用する。`cli_utils.ts`（整合性検査共通 CLI 契約）を初期移行対象とする
    - オプション間依存（例: `--profile release` 時の検査対象指定必須）、許容値、必須性等の ADF 固有意味検証は ADF 側の明示的な検証として後段に残す
    - 引数エラー時の終了コード、stdout、stderr は既存契約から変更しない。共通 CLI 契約（`--help`、`--json`、`--dry-run`、exit code 0/1/2、stdout 機械可読出力）は維持する
    - 移行前に各処理の現在の受理・拒否挙動（正常入力、空入力、値欠落、未知オプション、短縮オプション、位置引数、サブコマンド、重複オプション、`--`、`--option=value`、再帰列挙の対象ファイル集合・リンク追跡・隠しディレクトリ・欠落ディレクトリ挙動）をテストデータとして固定する
    - 標準 API が受理できる形式を、その事実だけで新規の公開 CLI 仕様として追加しない。既存仕様で保証していない形式の公開仕様化を行わない
    - 対応する ADF 実行環境で `node:fs` glob または `node:util.parseArgs` が利用不能な場合は代替 API へ無断変更せず blocked として再判断する

    checker 実行契約の補完（RU-0003 + RU-0009 data yaml 追随を同一ファイルへ集約）:

    - CLI 引数解析は bun parseargs 標準APIへの移行を約束し、独自解析の二重経路を残さない（REQ-044-001 準拠）
    - 再帰ファイル探索は node:fs glob（新規 glob 共通ヘルパー限定）へ移行し、エラー伝播方針を明記する
    - 列挙件数突合規約と checker 起動 cwd 前提を契約化する（走査信頼性）
    - data yaml 宣言的データ運用: data yaml 新設時は消費者実装を同時確定する
- id: ACT-DESIGN-060
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## 目的"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "節の改名 (archive 公開前検査 → 公開前検査) に伴う目的節の参照更新。"
    observed_evidence: "adt.ts verify OK: w2-14"
  content: |
    ## 目的

    配布依存境界の検証モデルを確立する。正規所有する内容は、producer 内部依存と consumer 解決可能依存の区別、配布テキスト成果物の対象定義、決定的判定と未分類扱い、generic と template の許容、ベースラインと個別承認例外の区別、誤検出の抑制、検査エラーの意味、各 projection の検査契約、事前書き込み gate と最終 gate の契約、公開前検査、安定実装契約である（REQ-029、REQ-010-060、DEC-014）。
- id: ACT-DESIGN-061
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## 配布テキスト成果物の対象モデル"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "archive projection の廃止に伴う対象モデルの更新。"
    observed_evidence: "adt.ts verify OK: w2-01"
  content: |
    ## 配布テキスト成果物の対象モデル

    境界は Markdown 本文に限定しない（REQ-029-002）。
    配布対象のテキスト成果物（command 定義、skill 定義、template、script ソース、附属するテキスト形式の設定や README）すべてへ適用する。
    テキストと判定可能な成果物とバイナリと判定される成果物を決定的に区別し、判定不能なエントリは unclassified として gate-not-passed 扱いとする。
    検査対象の除外領域: 共通原本側 tests/ 配下（検出刺激用のサンプル文字列を含むテスト。Issue #2480）と、tools/<name>/local/ 配下（通常版の同期・インストールの配布対象から除外された Local 実装領域。REQ-009-016）は配布テキスト成果物の対象外とする。
    この除外は配布依存境界検査の走査対象からの除外（3 projection 共通）であり、manifest の監査期待対象（tests を含み、manifest 側は除外しない）には影響しない。除外判定は候補ツリーの共通原本パス（src/common 基準の path segment 一致）で行い、link 投影では .opencode 写像の前の段階で適用する。
    repo-local plugin 原本（除外基準カノンにより consumer 配布全経路から除外される plugin。現行は agentdev-distribution-boundary-guard）は、source projection の原本検査対象には含めたまま、consumer 配布投影（link）の走査対象と監査期待対象から除外する。この除外リストは監査期待の独立性予約（I-004）どおり検査側が独立に保持し、除外基準カノンから導出しない。
- id: ACT-DESIGN-062
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## projection の分離"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "projection 一覧を source / link / release へ更新し release projection を定義する。"
    observed_evidence: "adt.ts verify OK: w2-02"
  content: |
    ## projection の分離

    次の 3 projection を分離して検査する。

    - source projection: 共通原本 src/common/（commands/skills/tools/guards）とホスト接続領域の plugin 原本 src/opencode/plugins/ など原本領域。
    - link projection: 通常の consumer リンクインストールで展開される配置先。
    - release projection: 公開対象版（公開する tag/commit）の Git tree を一時領域へ具体化した投影。内容は `git archive` と等価であり、producer は ZIP 等の配布アーカイブを生成・管理しない。

    いずれかの projection で違反が残存する場合、全体を通過扱いにしない。

    trust root / manifest の検証は projection スコープで実施し、projection を区別して扱う（REQ-050-012）。

    ### 自己ホスト投影対称性検査の機械検査契約（runtime-package-boundary.md から移管〔REQ-123-003〕）

    repo-local Plugin の自己ホスト投影対称性検査を機械検査契約として所有する。
    - 検査対象: 原本（src/opencode/plugins/agentdev-textlint-guard/ 配下の投影対象構造）と自己ホスト投影（.opencode/plugins/ 配下）の対称性（投影欠落・余剰・shim 内容不一致）
    - 検出扱い: 対称性破れは [DIVERGENCE] 相当の検出として docs-check 系検査結果に報告する
    - 対称性の契約参照: runtime-package-boundary.md の投影契約、plugin README の配布宣言、self-sync.ps1 の動的列挙の 3 点
    - 投影の再同期（self-sync.ps1 再実行）は環境操作であり、検出時の対応は環境操作として完了報告等に実行指示を含める運用とする（検査自体は repo 内で完結する）
- id: ACT-DESIGN-063
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## 事前書き込み gate と最終 gate の契約"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "release 経路の最終保証が release projection 検査で実現することを明記する。"
    observed_evidence: "adt.ts verify OK: w2-03"
  content: |
    ## 事前書き込み gate と最終 gate の契約

    事前書き込み gate は執筆・編集経路で動作する fail-fast adapter であり、書き込み前に検出結果を反映する。
    最終 gate は REQ-010-060 が宣言する ADF 所有の保存・完了・release 経路での最終保証である。
    adapter を利用者または編集経路がバイパスしても、最終 gate で停止する。
    事前 gate を通過しても、最終 gate を省略しない。release 経路の最終保証は、公開前の release projection 検査（「公開前検査」節）で実現する。

    作成時予防と事後検知の両面運用: 配布物の新規作成を委譲する実行系（case-run の委譲 context）は、
    配布物本文の記述規則（concrete-id・ADF-COVERS 宣言の本文直書き禁止、traceability sidecar への対応宣言
    登録）を作成時の予防観点として実行担当サブエージェントへ引き渡す。事前書き込み gate・最終 gate
    （check_distribution_boundary --profile source 等）は事後検知として両立し、予防観点の引き渡しは
    検知機構の代替にも検知機構の変更にもしない（REQ-031-032）。
- id: ACT-DESIGN-064
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## repo-local Plugin の配布除外と自己ホスト投影（runtime-package-boundary.md から移管〔REQ-123-003〕）"
  source_items: [AG-004, AG-016]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "consumer 配布系全経路から archive 系を除去し、用語を置換する。"
    observed_evidence: "adt.ts verify OK: m-06"
  content: |
    ## repo-local Plugin の配布除外と自己ホスト投影（runtime-package-boundary.md から移管〔REQ-123-003〕）

    本節は runtime-package-boundary.md「Tools / Plugins の配布・投影」の repo-local Plugin 契約（REQ-002-045）を引き継ぐ。runtime-package-boundary.md は Custom Tool・Plugin / Hook を正規配布種別として扱う種別宣言（REQ-052）と公開入口を REQ-050-001 の定める4本に限定する規則（REQ-050-001、REQ-052-008）を維持する。

    - 原本配置原則は `src/opencode/plugins/<agentdev-name>/` 配下。consumer 配布系全経路（install）は repo-local 配布除外を実装し、列挙条件を同期する義務を持つ。除外機構は明示的除外リスト等とし、REQ-002-011 の repo-* prefix 方式は plugin に採用しない
    - `scripts/self-sync.ps1` は repo-local Plugin を除外しない（自己ホスト投影を維持）。自己ホスト投影は canonical チェックアウト内部の source → projection 構成であり配布ではないため、配布除外機構の適用対象外である。textlint 検査基盤の保存済み結果（実行時データ）は配布対象外（Plugin 本体実装仕様が所有。DEC-065）
    - 配布除外規則の原本を1箇所に定め、各入口は原本の参照・導出で除外集合を決定し同一の除外集合に単一導出で一致することを検証する。検査側の監査期待値の独立性と検出パイプラインは本 Design「配布テキスト成果物の対象モデル」（監査期待の独立性予約 I-004）正規所有（REQ-029、DEC-014）
- id: ACT-DESIGN-065
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## 関連 Design と実装詳細の帰属"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "安定実装契約の要素ラベルを公開前検査呼び出し点へ更新する。"
    observed_evidence: "adt.ts verify OK: w2-07"
  content: |
    ## 関連 Design と実装詳細の帰属

    - 検出シグナル、正規表現、exemption 条件、severity、gate 実行経路の詳細: IR-059 と integrity-rule-catalog.md、rule-ownership.md、req-impact-map.md の同期更新で整理する。
    - 各 projection の技術詳細（link 構成、install 手順）: runtime-package-boundary.md、integrity-contracts.md の各 UPDATE で反映する。
    - 関数署名、実装コード、内部データ表現: Epic 実装詳細。本 Design は安定実装契約（モジュールパス、plugin パス、フック種別、公開前検査呼び出し点）のみを正規所有する。
- id: ACT-DESIGN-066
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## 安定実装契約"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "公開前検査の呼び出し点を trusted-distribution-gate.ps1 (Git OID 指定) へ更新し、archive-installed 検証の配置を除去する。"
    observed_evidence: "adt.ts verify OK: w2-05"
  content: |
    ## 安定実装契約

    ユーザーが本 Design 候補へ配置を確定した安定実装契約。
    Epic 実装はこれに従う。
    関数署名、実装コード、内部データ表現は実装詳細として本節に含めない。

    - 共有 module: 副作用なし（side-effect-free）の canonical detector module は repo-agentdev-integrity 配下が所有する。想定モジュールパスは `.opencode/skills/repo-agentdev-integrity/scripts/lib/distribution-boundary.ts`。既存の checker はこの共有 module への adapter となる。
    - repo-local plugin: 原本は `src/opencode/plugins/agentdev-distribution-boundary-guard/` 配下（package.json に repo-local 配布除外の判定根拠を含む）。利用側は self-sync 投影（`.opencode/plugins/agentdev-distribution-boundary-guard/` junction + depth-1 loader shim `agentdev-distribution-boundary-guard.ts`）。
    - plugin からの相対 import は、移動後に想定モジュールパス（canonical detector `.opencode/skills/repo-agentdev-integrity/scripts/lib/distribution-boundary.ts`）へ src 配下から .opencode 配下への逆向き参照になる（REQ-018 テスト fallback 観点）。
    - 旧名称・旧パス（distribution-boundary-guard、`.opencode/plugins/distribution-boundary-guard.ts`）の残存は IR-055（runtime-unresolved-reference）の検出対象であり、 旧パス対照表（obsolete-vocabulary-map.yaml、削除済み）への登録運用は撤廃済みである。並存禁止は IR-055 の検出と case-close の最終検証で担保する。
    - 事前書き込み gate: OpenCode の `tool.execute.before` フック（サポート対象は `edit`、`write`、`apply_patch`）で構成する。adapter は prospective content を評価し、違反または検査エラー時に書き込みを block する。
    - 公開前検査の呼び出し点: release 経路が Release 草稿（release_create）作成後、公開操作（release_publish）の前に、公開対象版の Git OID 指定で `scripts/self/release/trusted-distribution-gate.ps1` を実行し、release projection を検証する。検査が失敗した場合は公開に進まない。
    - trust root / protected path と配布 manifest の対象パス: スクリプトパスを契約として保持する検証処理・テストは新構造（scripts/install.ps1、scripts/self-sync.ps1、scripts/consumer/ 配下、scripts/self/ 配下）へ追従させる。trust root / protected path は新しい信頼対象パスを保護し、移動後の旧パスのみを保護する状態にしない。公開入口の実行依存集合（scripts/consumer/common.ps1 等）が配布 manifest 対象に完全に含まれることを検証対象とする。
    - trusted-distribution-gate CLI（`trusted-distribution-gate/cli.ts`）の引数構文解析は `node:util.parseArgs` へ移行する。オプション間依存（`--profile release` 時の検査対象指定必須等）の意味検証は ADF 側に残留し、CLI の終了コード・stdout・stderr 契約は変更しない。移行契約の詳細は checker 共通実行契約 Design「再帰ファイル探索と CLI 引数解析の標準API移行」が定める。
- id: ACT-DESIGN-067
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## 配布物本文の記述規則"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-32"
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

    原本参照の backtick パス運用: 配布 skill 間の原本参照は backtick パス（Markdown リンクなし）で記述する運用を正とする。配布先でのリンク破損を回避するため、配布物本文内の skill 間原本参照は Markdown リンクを使用しない。配布境界 checker の concrete path 検証（hits 0 確認）を併記し、backtick パス記述の運用が concrete path 検出の誤検出源にならないことを確認する（PR #4065 本文の記録にのみ存在した運用の Design 様式への正規化）。

    相互参照パス解決可能性検査（候補設計と採否判断）: 配布物本文内の相互参照パスについて配布レイアウトでの実在解決を検査する汎用 checker の候補設計を次のとおり確定する。検出対象は配布テキスト成果物本文中の backtick 内パス参照（skill・command・reference 間の原本参照）とし、参照元ファイルの配置位置からの相対解決で実在性を判定する。Markdown リンク形式は backtick 運用違反の検出信号として区別して報告する。運用記述の誤検出除外は参照パスの先頭要素で機械区別する: src/、docs/、scripts/ 等の原本領域を指すパス記述は原本位置の案内記述として解決対象外とし、配布レイアウト内に解決される参照のみを検査する。採否判断: 本候補は採用とする（実装は別作業単位）。採用根拠は、backtick パス運用の正規化により参照形式が確定し機械検出の入力が安定したこと、配布先での参照破損は consumer 側でしか顕在化しないため公開前の機械検査が唯一の検出経路となることである。checker 実装単位は本節の区別規則（原本領域パスの案内記述扱い・相対解決）に従う。
- id: ACT-DESIGN-068
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "### 現行の境界"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-33"
  content: |
    ### 現行の境界

    | スキル | 区分 | 備考 |
    |--------|------|------|
    | `agentdev-*` 配下全件 | 配布物依存 | `src/common/skills/` 配下、`agentdev-*` グロブで自動 junction |
    | `repo-agentdev-integrity` | repo-local 専用 | `/repo/docs-check` 実行スキル。REQ-001 の `repo-*` carve-out 対象。cli.ts の原本は `src/common/skills/repo-agentdev-integrity/` 配下、`.opencode/skills/` 側は copy 投影として git 管理（DEC-065 決定3、REQ-002-020 の限定例外。IR-016 copy 投影整合、IR-068 copy_projections 登録突合で検査）。checker を呼び出す command は DEC-006 により repo-local command（`docs-check` 等）へ正規化済み |
- id: ACT-DESIGN-069
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_area: "## archive 公開前検査"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/distribution-boundary.md"
    destination_selection_reason: "検査対象を release projection へ更新し、節を見出しごと「公開前検査」へ改名する。"
    observed_evidence: "見出し改名 (組立スクリプトの検証対象外)。適用時に対象見出しの完全一致と重複見出し検査を行う。"
  content: |
    ## 公開前検査

    公開対象版は公開前に検査する。
    検査対象は release projection とする（「projection の分離」節）。producer は ZIP 等の配布アーカイブを生成・管理しない。GitHub が自動生成する source archive は producer が生成・管理しない成果物であり、検査対象外とする。
    違反が残存する場合は公開に進まず、公開を伴う成功経路を残さない（DEC-014 決定7、REQ-009-045）。

    検査は Release 草稿（release_create）の作成後、公開（release_publish）の前に実行し、検査の不合格と検査エラーのいずれも公開を妨げる（fail-closed）。検査の判定条件は信頼済み候補側（trusted-distribution-gate）と統一し、長行、ADF-COVERS 宣言、blob URL、除外後 0 件の通過拒否、tests/・Local 名による免除なしを共通の判定条件とする。検査対象集合を実配布集合と照合し、欠落、余分な配置、内容不一致を個別に検出する。候補 tree のスクリプトを実行せずに検証する既存の境界を維持する（REQ-099-042）。
- id: ACT-DESIGN-070
  artifact: design
  operation: update
  target: docs/designs/integrity/integrity-contracts.md
  target_area: "## 実行プロファイル分離"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/integrity-contracts.md"
    destination_selection_reason: "archive 展開 install 検査手順と archive 生成・導入コマンドを除去する。"
    observed_evidence: "adt.ts verify OK: w2b-01"
  content: |
    ## 実行プロファイル分離

    検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） は3つの実行 profile（source/installed/release）を取り、原本検査、配置後検査、公開前検査（release projection の検査）を区別する。
    各 profile における配布依存境界検査の契約（source/installed/release projection の分離、検査エラーの gate-not-passed 扱い、release profile の公開前検査における違反残存時の成功経路非保持）は `integrity/distribution-boundary.md` が正規所有する（DEC-014 決定5..7）。

    ### CLI

    ```text
    bun run 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） --profile source
    bun run 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） --profile installed
    bun run 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） --profile release
    ```

    `--profile` 未指定時は `source` とする。
    `release` は検査対象の指定を必須とする。
    各 profile と検査対象の指定は report（JSON / Markdown）へ記録する。

    ### source profile

    原本（`src/common/` と各ホスト接続領域（`src/opencode/`、`src/senpi/`、`src/codex/`、`src/antigravity/`）、docs、repo-local checker/tests）を直接検査する。各ホスト接続領域は選択対象となるエージェントの原本であり、欠落している場合は NG にする。

    - `.opencode/commands/agentdev/`、`.opencode/skills/agentdev-*` が存在しないことを NG にしない（worktree 等）
    - 原本ディレクトリや必須ファイルが欠落している場合は NG
    - source/projection 一致検査、IR-058（distribution-untracked-skill）、broken-junction、junction-scan-coverage は対象外。report へ `ProfileScope` info として明示する
    - runtime 参照検査は原本を直接対象とし、配置先からの fallback によって欠落を隠さない（`resolvePathWithFallback` は source profile 既定の挙動を保つ）

    ### installed profile

    原本（`src/common/` と各ホスト接続領域）と、導入先で選択したエージェントの配置先（`.opencode/`、`.agents/skills/`、`.agents/agentdev/`）を比較し、配置漏れを検出する。Senpi の配置先は接続投影 `.agents/agentdev/senpi` と入口投影 `.agents/skills/` へ集約され、トップレベルの `.senpi/` は比較対象に含めない。比較対象は導入先の .agentdev/install-state.json の選択の記録（`selectedAgents`）に従わせる。選択したエージェントごとに `projection_missing`、`projection_extra`、`content_mismatch` を報告する。選択されていないエージェントの配備物の欠落は NG にしないが、選択されていないエージェントの配置先に ADF の管理資産（`agentdev-*`、`.agents/agentdev/`）が残っている場合は `projection_extra` として報告する。利用者の資産は余分な管理資産に含めない。

    - 選択したエージェントの配置先ごとに原本と配置先を対応づける。`cmdDir` は OpenCode を選択した場合に `.opencode/commands/agentdev` へ、Codex・Antigravity を選択した場合に `.agents/agentdev/common/commands/agentdev` へ直接解決し、原本 fallback を無効化する。選択していない配置先の command ディレクトリは要求しない。
    - 次を NG として報告する: `projection_missing`（原本に有て配置先に無い）、`projection_extra`（配置先に有て原本に無い、`repo-*` repo-local skill は除く）、`content_mismatch`（原本と配置先で内容が異なる）、`broken_junction`（配置先の junction/symlink が解決不能）、`missing_required_dir`（原本必須ディレクトリ欠落）
    - 配置先が存在しない場合は NG とし、原本 fallback だけで成功扱いにしない
    - Windows junction は `realpath` で実体を比較する（健康な junction で `content_mismatch` が発火しないようにする）

    ### release profile

    公開対象版（公開する tag/commit）の Git tree を release projection として検査する。tree の内容は `git archive` と等価であり、ADF は ZIP 等の配布アーカイブを生成・管理しない。本 profile は archive の展開と install を伴わない tree 検査であり、候補 tree のスクリプトを実行せず、checker（`repo-agentdev-integrity`）は host 側のものを使う。
    検査の実行時点は Release 草稿（release_create）の作成後、公開（release_publish）の前であり、違反残存時は公開に進まず、検査エラーも公開を妨げる（fail-closed）。判定条件は信頼済み候補側と統一する。
    本検査に選択の軸は存在せず、release projection は全エージェントの配布対象を含む。選択ごとの欠落・余分な配置・内容不一致の検出は導入先の install / check / dry-run が担う。
    検査契約の原本は `integrity/distribution-boundary.md`「公開前検査」節であり、公開経路の呼び出し点は `scripts/self/release/trusted-distribution-gate.ps1`（Git OID 指定）である。

    ### 検出力回帰マトリクス（§7.7.1）

    profile 分離によって検出力が低下していないことを保証するため、意図的 violation を各 profile へ投入し、期待する NG が必ず発生することを照合する。
    このマトリクスは必須ゲートであり、いずれかのセルで期待 NG が発生しない場合は検出器の変更を完了扱いにしない。
- id: ACT-DESIGN-071
  artifact: design
  operation: update
  target: docs/designs/integrity/integrity-engine-plugin-architecture.md
  target_area: "## モジュール構成（src/ 正本）"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/integrity-engine-plugin-architecture.md"
    destination_selection_reason: "AG-016 の対応表による用語置換と見出し改名。"
    observed_evidence: "見出し改名 (組立スクリプトの検証対象外)。"
  content: |
    ## モジュール構成（src/ 原本）

    原本は src/ 配下（既存 src/ 構造に準拠）とし、.opencode/ 側を投影として管理する（repo-local・配布対象外は
    維持。IR-016/IR-068 の投影マニフェストに copy 投影として登録）。

    - scripts/cli.ts: エントリーポイント（--changed / --emit-intake / --rule <id> / --json）
    - scripts/generate_indexes.ts: 残存ルールから integrity-rule-catalog.md と各種 README を生成
    - scripts/check_autogen_freshness.ts: インデックス鮮度検査
    - engine/types.ts: IntegrityRule、IntegrityContext、RuleViolation の型定義
    - engine/context.ts: 単一走査・AST/YAML/リンクキャッシュ構築エンジン
    - engine/runner.ts: glob フィルタリング・並列実行オーケストレータ
    - engine/reporter.ts: 標準出力フォーマットと --emit-intake 自動起票
    - rules/index.ts: 全ルールのレジストリ
    - rules/ir-001.ts 〜: 1ルール1ファイル（24+IR-075 モジュール）
    - lib/: 共通ユーティリティ（minimal-yaml、glob_walk 等）
    - trusted-distribution-gate/: 配布境界検証モジュール群
    - data/: distribution-targets.yaml、skill-projection-manifest.yaml
- id: ACT-DESIGN-072
  artifact: design
  operation: update
  target: docs/designs/integrity/integrity-rule-catalog.md
  target_area: "### AG-005 規則群（lint_skills.ts、層1〜2記述基準機械検査）"
  source_items: [AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/integrity-rule-catalog.md"
    destination_selection_reason: "lint_skills.ts の guard 検査の記述を Q8(a) へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-13"
  content: |
    ### AG-005 規則群（lint_skills.ts、層1〜2記述基準機械検査）

    AG-005 規則群（`lint_skills.ts`、RU-0018 / Issue #2179、PR #2184 で main 入り）を本カタログへ登録する。規則群は IR 番号を付与せず checker カテゴリ `AG-005` として管理する。

    | 規則 | severity | 検出内容 |
    |---|---|---|
    | description length 1024 | hard | description が OpenCode 仕様上限 1024 文字を超過 |
    | description length 600 | hard | 単体 description が 600 文字を超過 |
    | description marker word / internal ID | hard | description への soft guard 等マーカー語または REQ-/DEC-/IR- 等内部 ID の混入 |
    | USE FOR 重複保持 | hard | description と本文（USE FOR 節）の重複保持 |
    | 後続トリガー語（AG-004） | hard | 単独起動防止の soft guard を維持する Workflow Skill（内部 lifecycle 段階、backlog 駆動）の description における「単独起動」等後続トリガー語の欠落・不適合（guard 維持対象のみ厳密検査） |
    | references 目次欠落 | hard | 300 行超の references ファイルにおける目次（TOC）欠落 |
    | 集約予算 350 | warn | description 平均 350 文字予算超過（N = `src/common/skills` 配下 SKILL.md ファイル数） |

    正規所有者（Design が正、linter は検出ビュー）: `agentdev-skill-authoring` Design「skill 記述基準（層1〜3）」、`agentdev-command-authoring` Design「機械検査対象」。

    登録判断: 新規カテゴリ追加判定フローに従い、(1) 検出が機械的パターンマッチで完結する、(2) 判定基準の正典が既存 Design（skill authoring 層1〜2）に存在し checker は検出ビューに留まる、(3) 既存 IR カテゴリと検出対象が重複しない、の各条件を満たすため checker カテゴリとして登録し IR 番号付与は行わないものと判定した。検出された違反は baseline による免除管理を行わず（REQ-010-082）、対象側の直接修正で 0 件化する運用とする。
- id: ACT-DESIGN-073
  artifact: design
  operation: update
  target: docs/designs/integrity/local-verification-gates.md
  target_area: "# ローカル検証ゲート Design"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/local-verification-gates.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-36"
  content: |
    # ローカル検証ゲート Design

    agent-dev-flow ソースリポジトリ専用のローカル検証ゲートの実行契約を所有する。配布物には
    含めない（配布写像は trusted-distribution-gate/manifest.ts の限定列挙で scripts/git-hooks/ は
    対象外）。pre-commit と minimal-gate は廃止した（2026-11-21。ローカルの実験・途中コミットの
    摩擦ゼロ化と非同期キュー前提との整合。歴史は Git ログが唯一の原本である）。

    ## pre-push（scripts/git-hooks/pre-push）

    シェル本体は既存の正規決定論的チェッカーを呼ぶだけの薄いラッパーとする。フック側に独自の
    しきい値判定・ファイルサイズ計算・非同期キュー（learning/intake/backlog/inspect）の滞留監視
    ロジックは一切持たせない。REPO_ROOT は git rev-parse --show-toplevel を起点とする
    （worktree 環境対応）。

    - Step 1: bun run .opencode/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts
      （インデックス鮮度チェック）。
    - Step 2: bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts（全量整合性チェック）。
    - Step 3: bun test ./src/common/skills/repo-agentdev-integrity/scripts/（検証エンジンのテスト
      スイート。REQ-060 の実行形態に従い、リポジトリルート cwd と ./ 付き相対パスで実行する）。
      git push がフックへ渡す GIT_DIR・GIT_WORK_TREE・GIT_INDEX_FILE 等の環境変数は、テスト
      スイートが生成するネスト git フィクスチャの操作が外側の実リポジトリへ横取りされ、ブランチ・
      設定・リモートを破壊するのを防ぐため、Step 3 の実行時のみ無効化する
      （Step 1・2 は実リポジトリ自身を検査するため無効化しない）。
    - いずれかの失敗は非ゼロ終了で push を物理ブロックする。

    ## セットアップ（scripts/setup-hooks.ts）

    git rev-parse --git-common-dir と --show-toplevel で通常クローンと worktree の双方に対応する。
    git config core.hooksPath scripts/git-hooks を冪等に設定（設定済みはスキップ）、pre-push への
    実行権限（fs.chmodSync 0o755）を付与、.gitattributes へ scripts/git-hooks/* text eol=lf を
    追記する（CRLF 混入による実行エラー防止）。README-INSTALL.md のセットアップ手順に
    bun run scripts/setup-hooks.ts の実行と git config --get core.hooksPath の確認を記載する。
    ルート package.json は存在しないため scripts セクション追記は適用外とする。

    ## 対象外

    検証エンジン自体のアーキテクチャ（integrity-engine-plugin-architecture Design）、GitHub Actions・CI
    （導入しない方針）、トレーサビリティ検証の検出内容（agentdev-traceability Design）。
- id: ACT-DESIGN-074
  artifact: design
  operation: update
  target: docs/designs/integrity/validator-split-criteria.md
  target_area: "## validator の責務境界"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "integrity/validator-split-criteria.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-37"
  content: |
    ## validator の責務境界

    各 validator は単一の検査関心を担う。
    検査関心が異なる場合は別 validator へ分割する。
    検査関心と IR ルールの対応は 1:1 を要求せず、1 validator が複数の IR ルールを包括カバーしてよい（REQ-010-009）。

    - Workflow Skill 構造検査（「単独起動」禁止等）の原本を1箇所に寄せ、check_workflow_preventive.ts と lint_skills.ts が独立保持する同一検査の重複を解消する（B3-5b。解消済み: check_workflow_preventive.ts は Wave-2 の検証エンジン再構築で削除され、Workflow Skill 構造検査は lint_skills.ts が単一保持する）。大規模検査器（旧 check_integrity・現行検証エンジン cli.ts）と専用検査器の責務境界を確定する
    - 統合対象として削除する検査と、判定段階が異なるため意図的に残す検査を名簿として区別し、残す根拠を記録する
    - Workflow Skill 構造検査の原本所在は `.opencode/skills/repo-agentdev-integrity/scripts/lib/workflow_trigger.ts` 冒頭の統合名簿と原本共有モジュールである（B3-5b・Epic #4026）。名簿と実態の一致は `lib/workflow_trigger.test.ts` が機械検証する
- id: ACT-DESIGN-075
  artifact: design
  operation: update
  target: docs/designs/local/install-script-usability.md
  target_area: "### stale 管理投影物の廃止時クリーンアップと同期完了条件"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/install-script-usability.md"
    destination_selection_reason: "stale 管理投影物の節から archive の規定を除去する。"
    observed_evidence: "adt.ts verify OK: w2b-20"
  content: |
    ### stale 管理投影物の廃止時クリーンアップと同期完了条件

    両公開入口の同期は、原本と配置先の ADF 管理対象投影物の対応を次の状態へ分類する（REQ-058）。

    1. 原本に存在し配置先に存在しないものは追加対象とする
    2. 原本と配置先の対応が不正なものは修復対象とする
    3. 配置先に存在するが原本の管理対象から外れたものは削除対象とする。これには、原本から削除された管理対象 junction、配布・投影対象から明示的に除外されたことにより管理対象から外れた管理対象物、原本側の対象消滅により不要となる Plugin loader shim 等の ADF 生成物を含む
    4. ADF 管理対象外の成果物は削除対象にしない。ADF 管理物であることを確定できない成果物は自動削除せず、非破壊的に扱う

    各モードはこの分類に対して次の役割だけを担う。

    - `check` は上記の乖離を検出・報告するだけで変更しない
    - `dry-run` は `apply` が実施する追加・修復・削除を予測表示するだけで変更しない
    - `apply` のみが実際の追加・修復・削除を実行する（REQ-050-015）

    dry-run の WOULD REMOVE 予測対象は stale junction と stale shim の両方とし、表示形式は種別（junction / shim）・パス・判定根拠の 3 要素を 1 行で示す。

    `apply` は削除対象をすべて処理し、一部だけを残した状態で正常終了しない。削除処理に失敗した場合は成功したものとして扱わず、処理失敗が利用者に判別できる終了結果とする。stale 管理物が存在しない状態での `apply` 再実行は不要な変更を発生させない。

    `apply` 完了後、同一条件で `check` を再実行した際に処理対象となった乖離が残存しないことを同期完了条件とする。最終 `check` が正常状態へ収束しない場合は再同期完了とは判定しない。
- id: ACT-DESIGN-076
  artifact: design
  operation: update
  target: docs/designs/local/install-script-usability.md
  target_area: "## v4 adapter 境界への接続"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/install-script-usability.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-62"
  content: |
    ## v4 adapter 境界への接続

    導入スクリプト（install/self-sync）が扱う配備形態（junction・copy・投影構造）は v4 の Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）の配備層に属する。スクリプトの使いやすさ契約（本 Design 既有）は不変である。

    定義の所有は responsibility-boundaries へ参照する。既存節は不変とする。
- id: ACT-DESIGN-077
  artifact: design
  operation: update
  target: docs/designs/local/install-script-usability.md
  target_area: "### ジャンクション状態の判定と自己修復（runtime-package-boundary.md から移管〔REQ-123-003〕）"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/install-script-usability.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-38"
  content: |
    ### ジャンクション状態の判定と自己修復（runtime-package-boundary.md から移管〔REQ-123-003〕）

    両公開入口は、各ジャンクション対象の有無と解決先の一致を同じ原本解決条件で確認する（REQ-050-002/003、REQ-058-012）。判定と挙動は両公開入口・両ホスト・全モードに適用する。

    | 状態 | 判定基準 | 挙動 |
    |------|----------|------|
    | 正常（correct target） | ジャンクションが存在し解決先が現行原本解決（LocalMode 含む）と一致 | apply 維持 / check OK 報告 / dry-run 変更なし報告 |
    | wrong target（管理物） | 解決先が現行原本と不一致（旧原本含む）。Test-ManagedProjectionJunction / Test-ManagedSenpiJunction が管理対象投影物と判定 | apply 削除して現行原本へ再作成（自己修復）/ check NG 報告 / dry-run 予測表示（REQ-058-004） |
    | wrong target（管理物と確認できない） | 解決先が原本候補外など管理対象と判定できない | apply 自動置換せず保持し衝突を報告して非正常終了 / check NG 報告 / dry-run 保持を報告 |
    | ジャンクション以外のパス | パスが存在するがジャンクションでない | 全モードでエラー停止・報告 |

    - 原本解決は `Get-TargetSourcePath`（install・self-sync それぞれの実装）を使い src 配下は LocalMode の有無で切り替わる。修復可否判定は `Test-ManagedProjectionJunction`・`Test-ManagedSenpiJunction` を再用する。旧原本を向くリンクも管理対象投影物として修復可能に含め（REQ-099-012）原本候補外は自動置換しない。修復はジャンクションの削除・再作成に限定し旧原本側の実体を移動・削除せず依存生成・通信を行わない。dry-run は予測表示のみで check・dry-run はリンク先を変更しない（REQ-050-005）。修復予定ありの dry-run 終了コードは 0、check の乖離は 1。apply は検出乖離を解消し同一条件の check 再実行で残存しないことを収束とする（REQ-050-015、REQ-058-006）。衝突・修復失敗の apply を正常終了にしない。自己修復は LocalMode・通常版の両方に適用され種別切り替え後の旧接続先残存は apply 再実行で復元される。管理対象外リンク・実ディレクトリ・repo-local 資産の保護は本 Design「stale 管理投影物の廃止時クリーンアップと同期完了条件」を参照（REQ-058）

    REQ-009-042 が要求するヘルプの3モード説明もこの定義に従い、clone 軸の説明を含まない。
- id: ACT-DESIGN-078
  artifact: design
  operation: update
  target: docs/designs/local/install-script-usability.md
  target_area: "### 機械工程 script の実行時前提の導入時検証（REQ-009-053、REQ-009-054）"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/install-script-usability.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-39"
  content: |
    ### 機械工程 script の実行時前提の導入時検証（REQ-009-053、REQ-009-054）

    check モードは静的構成検査に加えて、配布物の主要な機械工程 script（定義PR準備、定義PR受入検査、クローズ機械工程、横断依存検査）の実行時前提の不一致を導入時に検出する。検証は各 script の副作用のない入力検証 dry-run 入口（入力 JSON の検証のみを行い、worktree 作成・ファイル変更・ゲート実行を行わない入口）または同等の手段によって行い、check モードの非破壊契約（REQ-050-005）を維持する。

    - 検証対象 script の範囲と各 script の dry-run 入口の仕様は配布 skill の script 契約（scripts/README.md 等）が所有し、本節は検出契機と報告形式を定める
    - 検出した前提の不一致（必須ゲートの不在、入力書式の不整合、解決不能なパス形式等）は既存の divergence 報告形式で報告し、check の終了コードに反映する。検証自体の実行失敗（script の不在、入口契約の不整合）は検証不能として報告し、成功扱いとしない
    - dry-run 入口を持たない機械工程 script に対しては、入力検証相当の検証方法（入力 JSON の契約検証、依存ツールの存在確認）を script 契約に定めてから check の検証対象へ組み込む

    - 検査入力は、配布先の実際の consumer 条件のうち書式・存在・パス条件の水準を表現する fixture で構成する: 有効な書式の REQ 行 ID のサンプル（Case 非依存の値）、consumer 配置に実在するゲート実行体の参照、解決可能なパス。Case 固有のフィールド（PR 番号、ブランチ、definitionEdits、unclosed_cases 等）を導入時に要求せず、検査自体をエージェントの事前準備に依存させない（機械的な probe として自己完結する）。空 JSON の受理拒否、bun の起動、script ファイルの存在、対象集合が空の入力の受理を、実行時前提の検証成立の証拠としない。入力書式の契約は script 契約の既定に従い、検査入力は、検証対象 script の入力検証経路（--validate-input）が必須とする品質ゲート等の必須入力を過不足なく含み、検証対象 script 側の必須入力の追加・変更に追随する。検査入力の陳腐化に起因する誤 divergence を導入時整合検査の報告に含めない
    - 検証は前提が揃う正例と前提を欠く負例の対照で成立を確認する。不足条件は隔離複写または fixture で構成し、producer 原本を移動・削除せず、管理対象ファイルを変更しない（REQ-050-005）
    - 機械工程検査節の検出結果は節見出しと検証対象ごとの結果行で判読可能に報告する。終了コードへの反映と divergence の統一集約（本節の既存規定）を維持しつつ、機械工程検査節は installer 全体の他の divergence の有無に依存せず節単独で検出結果を判読できる
    - 検査入力 JSON の一時配置は対象 script 契約の置き場所指針に従う。横断依存検査の検査入力は workspace 外一時領域へ置かず、project root 内の契約に従う位置へ置く
- id: ACT-DESIGN-079
  artifact: design
  operation: update
  target: docs/designs/local/local-case-file.md
  target_area: "## v4 adapter 境界への接続"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/local-case-file.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-63"
  content: |
    ## v4 adapter 境界への接続

    Local backend adapter（同一操作契約の GitHub/Local 差し替え・REQ-011-006/007/024）は v4 の Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）における Backend 側の実例である。

    定義の所有は responsibility-boundaries にあり、本節は参照にとどめる。既存節は不変とする。
- id: ACT-DESIGN-080
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_area: "### 本体リポジトリ（self-hosting）"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/runtime-package-boundary.md"
    destination_selection_reason: "本体リポジトリ (self-hosting) 節の release archive の規定を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-02"
  content: |
    ### 本体リポジトリ（self-hosting）

    ```
    .opencode/                       → real directory (not junction)
      commands/agentdev/             → junction → src/common/commands/agentdev/
      skills/agentdev-*/             → junction → src/common/skills/agentdev-*/ (per skill)
      tools/agentdev-*/              → junction → src/common/tools/agentdev-*/ (per tool)
      plugins/agentdev-*/            → junction → src/opencode/plugins/agentdev-*/ (per plugin)
    src/common/                      → 共通原本（commands、skills、tools engine、guards）
    src/opencode/                    → OpenCode 接続領域（plugin/hook 原本、ホスト固有接続）
    ```

    - 原本編集は `src/common/` と `src/opencode/` で実施。`scripts/self-sync.ps1` が各対象を個別ジャンクション管理（`agentdev-*` グロブ動的列挙）
    - **scripts/ 配下の配布境界**: 配布対象は `*.ts`、`lib/*.ts`、`tests/*.test.ts`、`package.json`、`tsconfig.json`、`bun.lock`、`.gitignore`、`README.md`。除外は `node_modules/`（consumer 側で再生成）。テスト一時フィクスチャ生成先は `os.tmpdir()`
    - **vendored bundle 再生成**: vendored engine bundle（`vendor/textlint-engine.bundle.json`、`vendor/kuromoji-dict/`）は git 管理対象外とし `bun install && bun run build:engine` で再生成（REQ-029-012）。導入系スクリプトは vendor 欠落検知時に fail-closed 停止（DEC-016）。焼き付きパス検出は plugin 本体実装仕様が所有
    - **3rd-party 依存の通知**: third-party 依存とライセンス種別は THIRD-PARTY-NOTICES.md（repo root）が宣言（REQ-029-013）。様式・範囲・更新契機は当該文書を正とする
- id: ACT-DESIGN-081
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_area: "## 導入方式ポリシー（Installation Method Policy）"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/runtime-package-boundary.md"
    destination_selection_reason: "導入方式ポリシーの release archive の規定を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-03"
  content: |
    ## 導入方式ポリシー（Installation Method Policy）

    provisioning（チェックアウトの取得）は利用者の責務であり、git clone とソース ZIP 展開の2形態を正規形とする（REQ-009-010、REQ-009-046、DEC-016）。install スクリプトはチェックアウト済み `.agentdev-plugin/` を前提に junction 設定のみを行い、provisioning と network access を行わない。install 手段は link mode に限定される。

    Symlink 制約: Windows ジャンクション `mklink /J`（管理者権限不要）/ `mklink /D`（開発者モードまたは管理者権限）/ Unix `ln -s`。

    | 方式 | 状態 | 推奨度 |
    |--------|--------|--------|
    | Symlink / ジャンクション | 対応済み | **推奨**（更新自動反映、原本単一管理） |
    | Copy | 対応済み | 非推奨（乖離リスク。docs-check〔IR-016〕が検出） |
    | Git submodule / Plugin / npm / package | 検討可能 / 未対応 | 実験的 / REQ-009-009 参照 |
    | Release projection | 別投影 | REQ-009-045、copy インストールの延長ではない |
- id: ACT-DESIGN-082
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_area: "## scripts 公開入口と内部配置"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/runtime-package-boundary.md"
    destination_selection_reason: "scripts 公開入口と内部配置から archive installer を除去する。"
    observed_evidence: "adt.ts verify OK: w2b-04"
  content: |
    ## scripts 公開入口と内部配置

    - 公開入口4本: consumer 向け `scripts/install.ps1`、self-hosting 向け `scripts/self-sync.ps1`、開発環境セットアップ向け `scripts/setup-hooks.ts`、GitHub 実行経路の切替向け `scripts/switch-github-route.ps1`。入口名は安定契約（REQ-050-001）
    - GitHub 実行経路の切替向け `scripts/switch-github-route.ps1` は consumer および self-hosting の対象リポジトリで GitHub プラグイン経由と gh CLI 経由を切り替える。リポジトリルート外や不正な経路設定ファイルに対しては変更前に停止して案内する（REQ-050-017）。切替える経路の設定は対象リポジトリの `.agentdev/config/github-route.json` に保存し、Codex と Antigravity のそれぞれに `plugin` または `gh` を記録する。切替スクリプトは切替対象のホストを引数で受け付ける。記録のないホストは `plugin` として扱い、記録が読めないまたは値が不正な場合は経路を推定せず GitHub 操作の前に停止する。利用者の明示判断なしに設定を変更しない（REQ-009-055）
    - 内部配置: consumer 専用処理は `scripts/consumer/`、配布・検証処理は `scripts/self/release/`、保守処理は `scripts/self/maintenance/`。release 生成・信頼境界検証・保守処理・単体実行しない内部共通処理を scripts/ 直下に配置しない
    - 旧公開入口3本を現役導線として残さず旧入口名を利用者へ実行させる記述を現行文書群へ残さない（REQ-050-014 が所有）
    - supervisor-bridge の原本は `scripts/self/supervisor-bridge/` 配下（credential 供給ブリッジ。手順と失敗署名は docs/guides/ と docs/knowledge/ が所有）。REQ-050-009 の内部配置列挙に本配置を含む
    - 誤実行防止の環境判定は install-script-usability「誤実行防止（リポジトリ種別判定）の案内メッセージ」正規所有（REQ-050-006・移管 REQ-123-003）
- id: ACT-DESIGN-083
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_area: "### ジャンクション状態の判定と自己修復"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/runtime-package-boundary.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-40"
  content: |
    ### ジャンクション状態の判定と自己修復

    ジャンクション対象の状態分類（正常 / wrong target〔管理物・確認不能〕/ ジャンクション以外）、モード別挙動（apply の自己修復・check 報告・dry-run 予測表示）、原本解決条件（`Get-TargetSourcePath`）、修復可否判定（`Test-ManagedProjectionJunction`・`Test-ManagedSenpiJunction`）、収束条件の契約は [install-script-usability.md](install-script-usability.md)「ジャンクション状態の判定と自己修復」節が正規所有する（移管 REQ-123-003。REQ-050-002/003/005/015、REQ-058-001/004/005/006/008/012）。
- id: ACT-DESIGN-084
  artifact: design
  operation: update
  target: docs/designs/local/third-party-skill-management.md
  target_area: "# third-party Skill 管理 Design"
  source_items: [AG-004, AG-017]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "local/third-party-skill-management.md"
    destination_selection_reason: "release archive 検証節の除去 (AG-004) と DEC-036 の参照付け替え (AG-017)。文書全体を content とする。"
    observed_evidence: "adt.ts verify OK: tp-01"
  note: "H1 節全体の更新。"
  content: |
    # third-party Skill 管理 Design

    ## 目的

    third-party Skill の宣言と取得機構の正規仕様。
    REQ-002-042 から REQ-002-044、REQ-029-009、REQ-052-011 の Design が所有する詳細。

    ## 宣言ファイル（skills.yaml）

    - 配置: src/third-party/skills.yaml。配布成果物種別ではない宣言ファイル
      （case-schema/ 先行例と同様の位置づけ）
    - スキーマ: name（kebab-case、agentdev-・repo- 接頭辞拒否）と source。
      revision 項目なし、取得形式を表す type 項目なし。版固定は source URL で表現する
    - source 形式判定: 末尾が SKILL.md の URL は単一ファイル型、
      GitHub リポジトリ内 Skill ディレクトリ URL はディレクトリ型

    ## 取得プロファイル

    - 単一ファイル型: .opencode/skills/<name>/SKILL.md へ正規化
    - ディレクトリ型: Skill ディレクトリ配下を再帰取得し相対構造を保持。
      Skill ディレクトリ外のファイルは取得しない
    - third-party Skill は src/opencode/skills/ 配下へ昇格配置せず、IR-068 の
      skill-projection-manifest の登録対象外とする（manifest は src/common/skills
      列挙の検出ビューであり、REQ-002-042 の取得機構経由配置に従う）

    ## 非破壊性と上書き保護

    - 取得失敗時に開始前状態を維持する
    - 機構管理外（repo-*、agentdev-、宣言に由来しない同名配置）の無断上書き禁止

    ## 個別特例統合

    - 個別 Skill の利用前提は宣言データと各利用側の責務文書で管理する
    - third-party Skill 固有の参照を ADF 本体へ埋め込まない
    - source URL は宣言データとして運用者が登録する

    ## 参照点集約

    - 各 third-party Skill の参照点を宣言運用として管理する（機械検査対象外、IR-058 は
      宣言済み判定までを担当）

    ## third-party 成果物の包括定義

    third-party 成果物 = ADF が製作していないが、配布成果物が依存し、宣言に基づいて導入時に ADF の管理下で配置・解決するもの。2形態とする:

    | 形態 | 宣言の正 | 解決機構 | 配置先 |
    |---|---|---|---|
    | Skill 形式 | skills.yaml | acquire（取得機構） | .opencode/skills/<name>/ |
    | package 形式 | package.json + bun.lock | 導入時生成（bun install + build） | plugin 配下 node_modules/・vendor/ |

    環境ツール（bun、git、gh、OpenCode 自身）は対象外。利用者マシンのグローバル環境に存在する動作環境であって、ADF は配布先へ届ける責任も配置先も持たないため。

    統一宣言ファイルは作らない。package 形式の正は lockfile であり、skills.yaml への二重管理は乖離（drift）の発生源になる。包括定義の正は本 Design と用語集（glossary）が担い、README-INSTALL は consumer 向け案内としてこれを引用する。通知文書（THIRD-PARTY-NOTICES、REQ-029-013）の通知対象は版固定情報解決する package 形式の依存と解釈する。Skill 形式の本体は配布物へ含めない（REQ-002-043）のため、Skill 形式の依存への通知文書追記を要しない。

    ## 宣言ファイルの配置と解決（2候補）

    - 既存「宣言ファイル（skills.yaml）」節の配置記述（src/third-party/skills.yaml）は第一候補（本体管理）を記すものであり、本節は第二候補と解決順を追加して既存配置を一般化する
    - DEC-023 決定2 の宣言ファイル配置の記述（src/third-party/skills.yaml）は現行実現手段の説明であり、2候補化後も DEC-023 の意味は不変である（機構詳細の所有は REQ/Design）
    - 解決順: worktree/src/third-party/skills.yaml（本体管理・優先）→ worktree/.agentdev/third-party/skills.yaml（consumer 管理・フォールバック）
    - .agentdev/third-party/skills.yaml の位置づけ: consumer が管理する宣言ファイルであり、取得機構の実行前提状態として .agentdev/ へ格納される（REQ-002-012 の .agentdev/ 規定との整合）
    - この2候補解決（候補探索 + 両不在時の fail-closed 案内）が「宣言ファイルが当該 consumer 環境で利用可能であることを取得手段が保証する」（REQ-029-009）の充足方式である。第二候補は consumer 作成の宣言を発見・読取する方式であり、取得手段が宣言の作成を保証するものではない
    - 取得機構の全実行面（Custom Tool〔plugin.ts の resolveDeclarationPath 既定〕と後述の cli.ts）は同一の解決を使用する

    ## 一括実行面（cli.ts）

    - 配置: src/common/tools/agentdev-third-party/cli.ts（tool package の構成物。scripts/ 直下ではない）
    - 実行形式: bun src/common/tools/agentdev-third-party/cli.ts [--dry-run] [name]
    - 中身は引数解き + runAgentdevThirdPartyOperation 呼び出しのみ。engine/acquisition/transport は全部既存再利用する
    - 終了コードは取得成否に連動する。dry-run は計画表示のみで配置しない
    - 入口の位置づけ: cli.ts は scripts 公開入口（REQ-050-001、DEC-021）に該当しない取得機構のバッチ実行面であり、この種の入口は本 CLI 1件に限定する。network access は取得機構の正規能力（Custom Tool と同じ transport）であって導入系スクリプトの network access 禁止（REQ-009-046）の適用対象外（DEC-047 決定2の利用者実行の依存解決手順と同型）
    - DEC-023 決定2の取得経路列挙（third-party-sync コマンド・専用 Custom Tool）は現行実現手段の説明であり、cli.ts 追加後も DEC-023 の意味は不変である（機構詳細の所有は REQ/Design）

    ## drift 検知（導入系2経路）

    - 対象経路: scripts/install.ps1、scripts/self-sync.ps1（2経路は同期して追加・維持する）
    - 検査内容: 宣言ファイルの name 列挙と .opencode/skills/<name>/ の配置（SKILL.md + provenance マーカー）の突合
    - 宣言済みで配置欠落: ERROR 停止（終了コード分離）+ cli.ts の1行案内。textlint vendor 検知・案内（Test-TextlintVendorReady / Show-TextlintVendorGuidance）と同型・同体裁
    - 宣言ファイルが解決できない環境（2候補とも不在）: 検査対象外として正常扱いする（third-party Skill 前提が当該環境にないものとする）
    - 宣言読込: 既存 declaration パーサーの利用を基本とする。PowerShell からの呼び出しが困難な場合は PS 内蔵の最小 yaml 解析でよい——ただし name 列挙の抽出に限定し、構文検証は取得機構のパーサーを原本とする（二重実装の drift を防ぐ）。fail-closed は維持する
    - package 形式側は既存 textlint vendor 検知がそのまま担当する（二重実装しない）

    ### ホスト別の取得先と欠落検査・復旧案内

    外部Skillの取得先はホストごとに解決される。OpenCode は `.opencode/skills/<name>/` に正規化される。
    Senpi は宣言ファイル解決（src/third-party/skills.yaml 優先、.agentdev/third-party/skills.yaml
    フォールバック）とともに Senpi 向け skillsRoot への配置解決が実装される
    （src/senpi/tools/agentdev-third-party-tool/）。drift 検知（導入系2経路）は OpenCode 配置に
    加えて Senpi skillsRoot の存在確認を検査対象に含め、欠落時の復旧案内は third-party-sync
    コマンド（cli.ts の1行案内）をホスト別に案内する。検証済み対応範囲と版の実値・組合せは
    ガイド（consumer-project-setup.md・multi-host-operations.md）が所有する。
    片ホストの実証を両ホストの全工程保証へ拡張しない。

    ## Design で確定する実装判断

    - source URL 形式判定規則: GitHub blob/raw/tree URL 等の変種の扱いを確定する
    - 取得トランスポート: git 依存の有無、REQ-009-048 の ZIP 展開環境を含む
      git-less 環境での動作を確定する
    - 管理対象 Skill の判別方法: skills.yaml 宣言集合と予約接頭辞からの決定論的判定、
      provenance 履歴の要否を確定する

    ## v4 adapter 境界への接続

    外部ソースからの取得操作（REQ-052-011・Custom Tool agentdev_third_party）は v4 の Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）の I/O 側に位置づく。取得プロファイルと非破壊制御（本 Design 既有）は不変である。

    定義の所有は responsibility-boundaries へ参照する。既存節は不変とする。ADF-COVERS 宣言は追加しない。
- id: ACT-DESIGN-085
  artifact: design
  operation: update
  target: docs/designs/quality/quality-gate-model.md
  target_area: "## 統制種別と必要性（REQ-103-018・019）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "quality/quality-gate-model.md"
    destination_selection_reason: "adversarial-review Design への参照を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-22"
  content: |
    ## 統制種別と必要性（REQ-103-018・019）

    REQ-103-018 が列挙する統制種別ごとの正規モデル上の必要性と、詳細契約の正規所有を定める。本節は統制種別の必要性説明の正規節であり、個別適用箇所の列挙を恒久管理しない（適用箇所の列挙は検証時に機械検索で行う。恒久台帳の新設禁止〔REQ-103-019〕に従う）。必要性説明を欠く統制は維持せず、本節へ追加する統制は必要性説明を同一変更で記録する。

    | 統制種別 | 正規モデル上の必要性 | 詳細契約の正規所有 |
    |---|---|---|
    | hard gate | 状態遷移を誤った前提で進行させない機械的拒否。モデルの遵守判断に委ねず、遷移・副作用の前に拒否する | 本 Design「5 概念の定義と責務」（Gate = 状態遷移 predicate）、runtime-execution-model（authority 格子と直列化単位） |
    | fail-closed | 検査不能・異常・設定不備時に成功を偽装せず停止する。静かな成功による品質境界の崩壊を防ぐ | runtime-execution-model「fail-closed 適用範囲」（書込み経路の統制点は fail-closed。助言的統合〔検査・診断系等〕のみ fail-open 許容） |
    | checker | 整合性検査の実行手段と検出基準を契約化し、検証の属人化と誤検出の反復を防止する | checker-execution-contracts（checker 共通実行契約、detector 命名規約）、integrity-contracts（深刻度分類） |
    | MUST NOT / 禁止規則 / must_not | 機械拒否に落とせない前提契約を規範として宣言し、checker・guard 実装の根拠を与える（LLM fallback 禁止、raw gh 書込み禁止、自動ループバック禁止、guard 迂回禁止等） | 各禁止を正規所有する REQ/Decision/Design（LLM fallback 禁止: responsibility-boundaries「開いた推論の適用範囲限定」、raw gh 書込み禁止: custom-tool-contracts「迂回防止」） |
    | adversarial-review | 本質的争点を人間判断へ引き上げる前に、複数視点の相互反証で争点解消を試みる。恒久統制ゲートではなく審議契約であり、skip 条件を契約として持つ | REQ-082、共通配布 Skill agentdev-adversarial-review（3論理役割・動的レビュー戦略・read-only 境界） |
    | HITL | 人間に留保された判断の確定を、判断確定のみに限定して工程へ接続する。作業実行の代行、運用介入の承認と混同しない | responsibility-boundaries「HITL 判断確定原則」「人間判断への引き上げ条件」 |
    | fallback | 障害時に正規の再実行・再開経路へ戻せること自体が要件である場合の代替経路のみを許し、判定方式の代替・無断の品質劣化経路を禁止する（LLM fallback 禁止、publish の copy/rename fallback 不導入） | responsibility-boundaries「開いた推論の適用範囲限定」、durable-state-and-recovery「部分失敗の調整」 |
    | duplicated validation | 同一命題を正規工程として再判定することは禁止する。一方、副作用の成功保証としての入力検証＋読戻し照合、列挙件数と期待件数の突合など、命題の異なる防御的な二重確認は区別して許容する | artifact-contracts（Custom Tool 操作契約の読戻し検証）、checker-execution-contracts「パターンマッチ・網羅検査設計の標準規約」（件数突合） |
    | state | 判断・進行・証跡の durable な保持と、復旧後の正規再開経路を契約化する。導出可能情報を恒久保持しない | durable-state-and-recovery（5 分類と配置表、状態権威、部分失敗調整） |
    | ledger | 判断根拠の到達性を保つ追跡対象を限定して保持する。恒久台帳の新設は必要性が立証された場合に限り、今回限りの記録を恒久台帳化しない（REQ-103-017） | traceability policy と sidecar（agentdev-traceability）、checker-execution-contracts「IR-055 warning 総数 ratchet と baseline provenance の実行契約」（provenance 付き baseline） |
    | routing | artifact 種別から必要な品質能力を決定的に導出し、検査の適用漏れと過剰適用の双方を防ぐ | artifact-quality-control-routing（合成規則、能力キー定義、QG-2 投影契約） |
    | additional schema | 構造化された副作用操作の入出力を検証可能にする。soft contract の決定的に扱える部分（存在確認、型、列挙値、ID、参照関係）の機械処理を許容する（REQ-103-013）。schema 検証の全面禁止を意味しない | artifact-contracts（soft contract 再定義、req_draft 出力構造）、custom-tool-contracts（Custom Tool 操作契約） |

    ### 統制追加の前置規律（REQ-103-018・019）

    統制の追加の前に、責務削減、契約縮小、重複除去、決定的導出、所有者統合、不要経路廃止のいずれかでの解消を優先する。本要件（REQ-103）の実現のためだけの中央 router、ledger、新規状態、新規 gate、新規 schema、新規 checker、恒久台帳を追加しない。統制を追加する場合は、当該統制を正規所有する Design への必要性説明の記録を同一変更で行い、本節の統制種別の必要性と矛盾しない根拠を示す。

    ### 統制種別の検証体制（REQ-103-018・019 の検証方法）

    統制種別ごとの現行適用箇所の列挙は、Wave 実行時および横断検証時に機械検索（guards 配下の統制点、checker 実行入口、plugin/hook 登録、規範文書の禁止規則箇所、Custom Tool の検証処理）で行い、本節の必要性説明と突合する。検証のために恒久 checker、恒久台帳、新規 schema を新設しない（REQ-103-019）。検証の結果記録は当該 Case の検証記録（PR 本文の検証差分セクション）へ置き、恒久管理しない（REQ-103-017）。必要性を説明できない統制を検出した場合は、統制の除去・縮小を契約と実装の両面へ反映してから再突合する。
- id: ACT-DESIGN-086
  artifact: design
  operation: update
  target: docs/designs/quality/quality-gate-model.md
  target_area: "## Verifier 分類"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "quality/quality-gate-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-65"
  content: |
    ## Verifier 分類

    deterministic verifier と semantic verifier の分類、Evidence の保存契約（永続/参照可能）。

    - deterministic verifier は決定的処理として実行される検証であり、semantic verifier は閉じた意味評価または開いた推論を含む検証である。判断方法3分類の正典は DEC-048 と foundations/responsibility-boundaries Design「判断方法3分類の判別基準」節であり、本分類は検証の実行方式の分類として判断方法3分類へ対応づく。本分類（Verifier 分類）の語彙を判断方法の分類として使用しない
- id: ACT-DESIGN-087
  artifact: design
  operation: update
  target: docs/designs/README.md
  target_area: "### skill Design 一覧（`designs/skills/`）"
  source_items: [AG-017, AG-015]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/designs/README.md"
    destination_selection_reason: "skill Design 一覧の DEC-037 の参照付け替えと adversarial-review 行の責務の更新 (Design の縮小に追随)。"
    observed_evidence: "adt.ts verify OK: m-03"
  content: |
    ### skill Design 一覧（`designs/skills/`）

    | Design | status | 分類 | 責務 |
    |------|--------|------|------|
    | [skills/_template.md](skills/_template.md) | accepted | template | skill Design テンプレート |
    | [skills/agentdev-req-analysis.md](skills/agentdev-req-analysis.md) | accepted | 中核 | 要件分析 |
    | [skills/agentdev-req-file-manager.md](skills/agentdev-req-file-manager.md) | accepted | 中核 | REQ ファイル管理 |
    | [skills/agentdev-req-structure-diagnostics.md](skills/agentdev-req-structure-diagnostics.md) | accepted | 中核 | REQ 構造診断 |
    | [skills/agentdev-traceability.md](skills/agentdev-traceability.md) | accepted | 中核 | トレーサビリティ標準配布スキル（coverage、impact、check、対応宣言の解析、正規成果物の直接走査）（REQ-012、DEC-074） |
    | [skills/agentdev-decision-file-manager.md](skills/agentdev-decision-file-manager.md) | accepted | 中核 | Decision ファイル管理 |
    | [skills/agentdev-decision-guidelines.md](skills/agentdev-decision-guidelines.md) | accepted | 中核 | Decision 要否判定 |
    | [skills/agentdev-architecture-advisory.md](skills/agentdev-architecture-advisory.md) | accepted | 中核 | アーキテクチャ助言 |
    | [skills/agentdev-workflow-orchestration.md](skills/agentdev-workflow-orchestration.md) | accepted | 中核 | ワークフロー orchestration |
    | [skills/agentdev-workflow-routing.md](skills/agentdev-workflow-routing.md) | accepted | 中核 | ワークフロー routing |
    | [skills/agentdev-workflow-lifecycle.md](skills/agentdev-workflow-lifecycle.md) | accepted | 中核 | ワークフロー lifecycle |
    | [skills/agentdev-workflow-templates.md](skills/agentdev-workflow-templates.md) | accepted | 中核 | ワークフロー templates |
    | [skills/agentdev-design-file-manager.md](skills/agentdev-design-file-manager.md) | accepted | 中核 | Design ファイル管理（作成、更新、配置判断、target_area、Design 固有整合性、Design 固有 script 呼出契約） |
    | [skills/agentdev-doc-diagnostics.md](skills/agentdev-doc-diagnostics.md) | accepted | 中核 | docs 横断診断カテゴリ、共通証拠構造、finding 出力契約、文書種別別診断へのルーティング。観点レジストリの正規実体は references/perspective-registry.md |
    | [skills/agentdev-artifact-validation.md](skills/agentdev-artifact-validation.md) | accepted | 中核 | 文書種別横断の決定的検証 script と共有 lib の所有、公開検証契約、JSON 結果契約 |
    | [skills/agentdev-case-run-execution-adapter.md](skills/agentdev-case-run-execution-adapter.md) | accepted | 補助 | case-run 外部実行 adapter |
    | [skills/agentdev-issue-management.md](skills/agentdev-issue-management.md) | accepted | 補助 | Issue 管理 |
    | [skills/agentdev-epic-tracker.md](skills/agentdev-epic-tracker.md) | accepted | 補助 | Epic 進捗追跡 |
    | [skills/agentdev-git-worktree.md](skills/agentdev-git-worktree.md) | accepted | 補助 | git worktree 操作 |
    | [skills/agentdev-intake-pipeline.md](skills/agentdev-intake-pipeline.md) | accepted | 補助 | intake pipeline |
    | [skills/agentdev-learning-capture.md](skills/agentdev-learning-capture.md) | accepted | 補助 | learning capture |
    | [skills/agentdev-learning-pipeline.md](skills/agentdev-learning-pipeline.md) | accepted | 補助 | learning pipeline |
    | [skills/agentdev-quality-gates.md](skills/agentdev-quality-gates.md) | accepted | 補助 | quality gates |
    | [skills/agentdev-inspect-skills.md](skills/agentdev-inspect-skills.md) | accepted | 補助 | inspect-skills |
    | [skills/agentdev-command-authoring.md](skills/agentdev-command-authoring.md) | accepted | 補助 | command authoring |
    | [skills/agentdev-conventional-commits.md](skills/agentdev-conventional-commits.md) | accepted | 補助 | conventional commits |
    | [skills/agentdev-skill-authoring.md](skills/agentdev-skill-authoring.md) | accepted | 補助 | skill authoring |
    | [skills/agentdev-backlog-integration.md](skills/agentdev-backlog-integration.md) | accepted | 補助 | backlog integration |
    | [skills/agentdev-project-extensions.md](skills/agentdev-project-extensions.md) | accepted | 補助 | project extensions 読み込み |
    | [skills/agentdev-adversarial-review.md](skills/agentdev-adversarial-review.md) | accepted | 補助 | 対論型レビューの位置づけ（共通配布 Skill の配置、契約所有関係、7呼出元との関係、挿入境界節見出し表記規約）。振る舞い契約・レビュー手続き・caller integration 共通契約の正規所有は共通配布 Skill `agentdev-adversarial-review` |
    | [skills/agentdev-git-worktree-test-fallback.md](skills/agentdev-git-worktree-test-fallback.md) | accepted | 補助 | worktree 構造系テスト fallback 契約（junction 未設定時の src/opencode/ fallback、構造的制約の明示） |
    | [skills/agentdev-workflow-backlog-auto.md](skills/agentdev-workflow-backlog-auto.md) | accepted | 中核 | backlog-auto workflow 実装本体（orchestration stage 構成、直列化契約、fan-in 判定、resume 契約） |
    | [skills/agentdev-issue-tracking.md](skills/agentdev-issue-tracking.md) | accepted | 中核 | 追跡Issue論理スキーマの一元管理（role/kind/状態遷移、物理マッピング表、本文標準構造、反映追跡） |
    | [skills/agentdev-workflow-migrate.md](skills/agentdev-workflow-migrate.md) | draft | 中核 | migrate workflow 実装本体（差分仕様の解決、移行実行、削除判断のユーザー確認、決定論的事後検証への接続） |

    `repo-agentdev-integrity` は repo-local、配布対象外のため対象外。
- id: ACT-DESIGN-088
  artifact: design
  operation: update
  target: docs/designs/README.md
  target_area: "#### integrity/（整合性契約、ルール）"
  source_items: [AG-004]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "docs/designs/README.md"
    destination_selection_reason: "distribution-boundary.md 行の節名ラベルを公開前検査へ更新する。"
    observed_evidence: "adt.ts verify OK: w2b-08"
  content: |
    #### integrity/（整合性契約、ルール）

    主要 Design、`references/` サブディレクトリ（実装固有詳細）、`rules/` サブディレクトリ（IR-NNN 個別ルール）で構成する。

    | Design | status | タイトル | 責務 |
    |------|--------|---------|------|
    | integrity/index-auto-generation.md | accepted | 索引類自動生成 Design | README 群、索引類の件数・一覧を実ファイル frontmatter から再生成する機構 |
    | integrity/integrity-contracts.md | accepted | 整合性契約 | strict/heuristic/observation 分類と検査カテゴリ |
    | integrity/integrity-rule-catalog.md | accepted | 整合性ルールカタログ | スキーマ定義とルールインデックス（詳細は rules/ へ分離） |
    | integrity/rules/ | accepted | 整合性ルール詳細 | IR-NNN 個別ルールの15フィールド詳細（局所物理分離） |
    | integrity/rule-ownership.md | accepted | ルール所有権マトリックス | ルールドメイン → canonical REQ/Design の対応表。`responsibilities/req-impact-map.md`（REQ → 影響するルール/アーティファクト）と逆方向 |
    | integrity/docs-spec-rebuild-integrity.md | accepted | 配布物整合性検査ルール | 配布物 ID 除去後の品質保持 |
    | integrity/distribution-boundary.md | accepted | 配布依存境界 | REQ-029 が宣言する意味境界の検証モデル、分類値、検出パイプライン、projection 契約、事前 gate と最終 gate の契約、公開前検査、安定実装契約（モジュールパス、plugin パス、tool.execute.before フック種別、公開前検査呼び出し点）。DEC-014 多層 enforcement の正規参照先 |
    | integrity/validator-split-criteria.md | accepted | validator 分割基準 | targeted docs guard の validator 分割基準（責務境界、ファイルサイズ上限、関心分離ルール）。内部 validator 構成は `references/validator-internal-config.md` へ分離 |
    | integrity/targeted-docs-guard-implementation.md | accepted | Targeted Docs Guard 実装詳細 | 検証エンジン cli.ts --workflow（targeted docs guard）変更文書限定検査契約（CLI 引数、workflow 別検査項目、判定条件、false-clean 予防）。Phase 1-6 実装計画、report フィールド一覧、完了済み移行作業は `references/targeted-docs-guard-implementation-details.md` へ分離 |
    | integrity/autogen-freshness-gate.md | accepted | AUTOGEN ブロック鮮度検出 gate | AUTOGEN ブロックの鮮度検出、rename/status 変更時の再生成必要性判定、不合格時の処置 |
    | integrity/test-impact-detection-gate.md | accepted | テスト影響範囲検出 gate | リファクタリング PR で Design 変更に連動する周辺テストの陳腐化検出。変更 Design を参照し同一 PR で未更新のテストを陳腐化候補として報告、不合格時の処置契約（REQ-019） |
    | integrity/checker-execution-contracts.md | accepted | checker 実行契約と検出基盤規則 | checker 共通実行契約、検出対象除外規定、宣言的データ YAML の schema 原則、detector 命名規約 |
    | integrity/integrity-engine-plugin-architecture.md | accepted | 検証エンジン プラグインアーキテクチャ | repo-agentdev-integrity 検証エンジンのプラグイン型アーキテクチャ、共有コンテキストキャッシュ、差分実行、自動起票、カタログ自動生成の契約 |
    | integrity/local-verification-gates.md | draft | ローカル検証ゲート | ローカル検証ゲート（pre-push のみ・既存チェッカーの薄いラッパー、setup-hooks）の実行契約 |
- id: ACT-DESIGN-089
  artifact: design
  operation: update
  target: docs/designs/README.md
  target_area: "### 横断 Design 一覧（`designs/workflows/`）"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "README.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-25"
  content: |
    ### 横断 Design 一覧（`designs/workflows/`）

    | Design | status | タイトル | 責務 |
    |------|--------|---------|------|
    | [workflows/workflow-skill-model.md](workflows/workflow-skill-model.md) | accepted | Workflow Skill Model | Command / Workflow Skill / Capability Skill の責務、依存方向、1:N分割基準、配置契約。DEC-076 実装詳細 |
    | [workflows/delegation-contracts.md](workflows/delegation-contracts.md) | accepted | サブエージェント委譲契約 | 委譲時最小契約、委譲種別 8 種、制約、実行主体分類、adversarial-review 接続、構造化文脈直列化契約。result 4 状態と authority は lifecycle-state-machine / runtime-execution-model 参照 |
    | [workflows/capture-boundaries.md](workflows/capture-boundaries.md) | accepted | キャプチャ境界 | intake / learning 境界、Split Rule、PR 本文永続チャネル |
    | [workflows/references/execution-unit-construction.md](workflows/references/execution-unit-construction.md) | accepted | execution_unit 構成アルゴリズム参照 | standard-lifecycle（語彙）と case-ready Design（運用主体）から参照される連結成分アルゴリズム、3軸判断モデルの機械的判定手順 |
    | [workflows/standard-lifecycle.md](workflows/standard-lifecycle.md) | accepted | ADF 標準ライフサイクル | 標準ライフサイクルの定義（work_type/scale/Epic/Wave の語彙直交性、公開 UX 2入口収斂と内部 lifecycle への回収、req-define 入口の入力意味、継続コラボレーションループ） |
    | [workflows/lifecycle-state-machine.md](workflows/lifecycle-state-machine.md) | accepted | ADF ライフサイクル状態機械（二層状態モデル・階層合成・内部 lifecycle 対応） | ライフサイクル状態機械の定義（durable state enum と runtime 実行状態の二層モデル、階層合成〔子=実状態、上位=導出投影〕、決定的処理・意味判断の gate 分離、v3 command と内部状態遷移の対応表、v3 状態関連 Design の planned supersede 記録） |
    | [workflows/collaboration-loop.md](workflows/collaboration-loop.md) | accepted | ADF 継続コラボレーションループ | 循環の各段責務（Observe・Integrate 定義、実現手段対応表）、Learning 評価結果 7 系統、昇格ガード、.agentdev/ 状態領域の整合、v3 backlog-artifact-lifecycle Design からの吸収 |
    | [workflows/issue-title-policy.md](workflows/issue-title-policy.md) | accepted | Issue タイトル記述規則 | ADF が起票する Issue タイトルの具体書式の単一参照点（役割別書式判定表、主題原則、Wave 投影、除外情報、付与と更新の場面、生成例） |
    | [workflows/issue-lifecycle-records.md](workflows/issue-lifecycle-records.md) | accepted | Case Issue 工程記録モデル | Case Issue 本文・コメント・Case Epic の工程記録の物理様式と運用プロトコルの正（本文構成、進行状態写像、記録契機、記録コメント項目、部分成功回復、Epic 反映と per-Epic 排他制御）。REQ-101 の design 対応 |
    | [workflows/phase-driven-collaboration-model.md](workflows/phase-driven-collaboration-model.md) | accepted | ADF 工程駆動コラボレーションモデル | 検討テーマの育成管理、外部AI検討の持出しと戻り受理、正規成果物への段階形成と工程全体像の再構成の利用契約（REQ-110、REQ-104-008 の design 対応） |
    | [workflows/phase-transition-and-coexistence-model.md](workflows/phase-transition-and-coexistence-model.md) | accepted | ADF 工程遷移・独立レビューと双経路併存モデル | 利用者判断による工程遷移、独立レビュー、有限作業からの実装・検証接続、変更駆動経路との併存（REQ-111 の design 対応） |
    | [workflows/verification-resource-lifecycle.md](workflows/verification-resource-lifecycle.md) | accepted | 検証に伴う一時資材の取扱いと後片付け責任 | ADFと実行担当の責務分担、一時資材の作成・利用・回収・引継ぎ、実行結果と完了評価への接続、終了操作の安全境界と終了判定記録（維持機構）、旧機構（詳細台帳・作成時機械登録・close時の全観測照合・帰属推測・一律の利用者削除承認・作成先拒否）の撤去（REQ-118 の design 対応） |
- id: ACT-DESIGN-090
  artifact: design
  operation: update
  target: docs/designs/responsibilities/artifact-contracts.md
  target_area: "### テンプレート種別別参照先"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "responsibilities/artifact-contracts.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-41"
  content: |
    ### テンプレート種別別参照先

    | テンプレート種別 | 参照先（実行時パス） | 参照元 |
    |---|---|---|
    | Issue 説明文 | `.opencode/skills/agentdev-workflow-templates/templates/issue_desc_*.md` | case-open |
    | Issue コメント | `.opencode/skills/agentdev-workflow-templates/templates/issue_comment_*.md` | case-close, case-run, case-ready, case-revise |
    | PR 説明文 | `.opencode/skills/agentdev-workflow-templates/templates/pr_desc.md` | case-run |
    | 完了報告 | `.opencode/commands/agentdev/templates/{command}/{variant}.md` | 各コマンド |

    - 実行時コマンドは上記実行時パス（`.opencode/...`）からテンプレートを参照すること
    - `src/opencode/...` はホスト接続領域の投影配置、self-sync.ps1 入力、執筆コンテキストに限定し、実行時の参照先として使用しない（共通原本の正は src/common/ 原本〔DEC-049〕）
- id: ACT-DESIGN-091
  artifact: design
  operation: update
  target: docs/designs/responsibilities/custom-tool-contracts.md
  target_area: "## v4 adapter 経由の harness 接続"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "responsibilities/custom-tool-contracts.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-66"
  content: |
    ## v4 adapter 経由の harness 接続

    Custom Tool の操作契約（本 Design 既有）は、v4 では Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）を経由して harness へ接続する。現行の plugins/ による tool 登録配線（agentdev-gh-tool・agentdev-third-party-tool）がこの形態の OpenCode 実装例である。

    adapter の追加は必要になった時点で行い、未使用 adapter を先回りして実装しない。種別契約の正は REQ-052、操作契約の正は本 Design、境界定義の正は responsibility-boundaries が所有する。

    既存節（操作契約の構成要素・対象操作の境界・ローカル版実装差し替え・迂回防止・移管記録）は不変とする。

    ### Codex・Antigravity の GitHub 接続

    - Custom Tool を登録できない Codex・Antigravity では、ホスト接続領域の adapter が本 Design の操作契約を各ホストの GitHub プラグインへ接続する。adapter には Tool と同じ VERIFY ならびに失敗時の意味を等しく適用し、操作前の承認と書込み後の読み戻しを維持する。
    - プラグインが無効または必要な操作を提供しない場合は、操作せず失敗を返して利用者の判断まで停止する。adapter が暗黙に gh CLI へ切り替えない。gh 経路への切替は scripts/switch-github-route.ps1 による利用者の明示判断だけで行う。
    - adapter を新たな抽象層にせず、操作契約の正は本 Design、種別契約の正は REQ-052、境界定義の正は responsibility-boundaries とする。agentdev_gh の MCP サーバー化と ADF 独自の MCP 接続は行わない。
- id: ACT-DESIGN-092
  artifact: design
  operation: update
  target: docs/designs/responsibilities/custom-tool-contracts.md
  target_area: "## 対象操作の境界（初期セット）"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "responsibilities/custom-tool-contracts.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-42"
  content: |
    ## 対象操作の境界（初期セット）

    操作カタログを以下の20操作として定義する。

    - 基本操作: issue_create、issue_read、issue_update、issue_close、pr_create、pr_read、pr_merge、pr_changed_files、pr_mergeable、pr_update
    - 追跡Issue操作: issue_list、issue_reopen
    - Release 操作: release_create、release_list、release_read、release_publish。Release 草稿作成（release_create）はタグ名、タイトル、本文、prerelease を入力とする WRITE であり、作成後の読み戻しでタグ対応・draft 状態・prerelease を VERIFY する。Release 一覧読取（release_list）と Release 読み戻し（release_read）は READ であり、タグと Release の対応確認用に正規化して返す。Release 公開（release_publish）はタグ名と公開承認の根拠（承認した HITL 質問 ID・回答の記録参照）を入力とする WRITE であり、対象 Release の draft 解除のみを行い（タイトル・本文・prerelease を変更しない）、作成後の読み戻しで draft=false・published_at を VERIFY する。承認根拠の検証は Tool 境界では構造検査（必須・非空・形式）までとし、参照された承認記録の実在・承認済み確認は呼出元 workflow の責務とする（Tool は実行機構であり、判断・承認の所有者は Workflow／利用者側）。release_create の入力契約には公開モード（draft の解除、publish 相当のフィールド）を含めず、契約外の公開指定フィールドを含む要求は副作用発生前に入力契約違反として拒否する
    - Comment 操作: comment_create、comment_list、comment_update、comment_delete。Comment は Issue と Pull Request の会話コメントを同一の論理リソースとして扱う。comment_list の各要素は commentId、body、createdAt、updatedAt、url を返す。comment_update と comment_delete は commentId を対象識別子として使用する。commentId の公開型は文字列とし、GitHub 実装は数値コメント id を文字列化する
    - 廃止済み操作: issue_comment（body あり＝追加、body なし＝読取の二重モード）は正規操作カタログから除去済みであり、ADF 内部の呼出元は Comment 操作への移行が完了している。GitHub 版・Local 版のいずれの実装にも issue_comment は存在せず、廃止は確定している。外部 consumer 環境が更新前の runner を保持する間に旧 runner 側で issue_comment が動作し得るが、それは本 Design の操作契約の対象外である
    - pr_create の入力契約・対象識別契約: Pull Request 作成の公開入力契約は GitHub Draft PR を生成する入力（draft）を含まない。契約外の draft フィールドを含む要求は副作用発生前に REQ-011-028 の入力契約違反として拒否する（REQ-011-031）。Draft 状態は pr_read による観測対象であり、作成・更新操作での指定・変更の対象としない。作成対象の Case（Issue）は公開入力契約による明示的な対象識別（対象番号の指定）で解決する。Local 実装は対象を最新Caseの推測で解決せず、対象識別を欠く要求は副作用発生前に入力契約違反として拒否する。GitHub 実装は対象識別を受理するが PR 作成の対象解決には使用せず、対象は head branch で特定する（受理条件差は本 Design が宣言する例外であり、pr_merge の commitHash と同一の形式。両版の公開契約の同一性は維持する）
    - pr_create の読戻し照合: 成功確認（VERIFY）は作成時送信値と読戻し値の一致を base・head・body の3項目すべてで必須とし、各項目の不一致は成功確認を拒否する。読戻しに必要な取得情報（base・head・body の取得、head の短縮形式〔branch 名〕と完全形式〔owner:branch〕等の物理表現の正規化を含む）は runner 実装が取得し、比較は正規化後の論理値で行う
    - pr_read の拡張: 成功結果に Pull Request 本文（body）と Pull Request の Draft 状態を表す boolean（isDraft）を含む。GitHub backend は対象 Pull Request の実際の Draft 状態を isDraft に写像し、Local backend は false を返す（REQ-011-032）。本文の論理的な範囲はローカル版の物理写像（ローカルIssue共通スキーマ Design）に従い、読み取りと更新が round-trip 可能な同一の論理範囲（ローカル版ではマージ前確認・Design確定候補・Findings / Capture候補の3セクション群の直列化）とする
    - pr_update: title と body を対象とする項目単位の部分更新操作。指定されていない項目は保持し、更新後は読み戻しによって要求値の反映を確認する。ローカル版では Pull Request タイトルの正をマージ前確認セクション内の PR タイトル行とし、pr_update の title は同行を置換する
    - pr_merge の入力契約: pr_merge はローカル版の取り込み確認情報として commitHash（文字列、任意フィールド）を受理する。ローカル版では必須として検証し（実在確認）、GitHub 版では受理してマージ動作には使用しない
    - issue_update の部分更新不変条件: 変更を要求していない追跡Issue軸（role）を保持する。VERIFY の照合対象は追跡軸の完全一致と要求通常ラベルの包含とし、確認時点での第三者による通常ラベル追加を不変条件違反として失敗扱いにしない
    - issue_reopen の追跡Issue取扱い: 再オープンによって role と通常ラベルを保持する。追跡状態の再オープン遷移（クローズ済み→検討中）は本文の状態保持節の更新として呼出側が行い、Tool は追跡状態遷移を機械適用しない。Case Issue には追跡状態遷移を適用しない。既に open の追跡Issueへの再オープンは要求的状態の確認をもって冪等に成功とする

    VERIFY 適用（READ / WRITE 分離）:
    - WRITE 操作（issue_create、issue_update、issue_close、issue_reopen、comment_create、comment_update、comment_delete、pr_create、pr_update、pr_merge、release_create、release_publish）: 副作用そのものを読み戻し、要求した状態の反映と保持対象不変条件の維持を確認する。Comment WRITE は対象 Comment の存在・本文で判定し、Issue / Pull Request の open / closed 状態を成功証拠として使用しない
    - READ 操作（issue_read、issue_list、comment_list、pr_read、pr_changed_files、pr_mergeable、release_list、release_read）: 取得結果の構造と契約上必要な意味的整合性を確認する。時間変化し得る値（mergeable、isDraft 等）について連続読取の一致を要求せず、取得時点の状態を正規化して返す。pr_mergeable は単一読取の正規化結果を返し、直後の再読取との一致確認を行わない

    一覧完全性:
    - issue_list と comment_list は Tool 内部で必要なページをすべて取得し、完全一覧として返す。上位層は GitHub API のページングを指定しない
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
    - 物理写像に起因する値域差異（ローカル版追跡Issueの通常ラベル非許容。agentdev-issue-tracking Design の値域定義に従う）と、role: case の状態モデルに起因する受理条件差（ローカル版 case の再オープン拒否。ローカルIssue共通スキーマ Design の状態遷移に従う）、および Local 版が GitHub Draft PR に相当する状態を持たないことによる isDraft の値差異（Local 版は常に false。REQ-011-032）は、本 Design が例外として明示する
    - pr_merge の入力契約に起因する受理条件差（ローカル版は commitHash を取り込み確認情報として必須検証〔実在確認〕し、GitHub 版は受理してマージ動作に使用しない。:48 の宣言に対応）は、本 Design が例外として明示する
    - Release 操作（release_create、release_list、release_read、release_publish）は GitHub 接続専用とし、Local 版は構造化失敗（operation-failed。ローカル環境では GitHub Release 相当の状態を持たない旨を詳細に含む）を返す。失敗分類は既存の値域を維持する。この例外は本 Design が明示する

    操作カタログの完全列挙（20操作）は契約テストで固定し、対象外機能の追加を検出する。

    - agentdev-gh の操作一覧と定型入力検査の複数箇所管理（contracts.ts の名称配列と副作用分類、public-schema.ts の説明文列挙、specs-pr.ts・specs-release.ts・specs-issue.ts の定型入力検査）を、単一の原本へ一元化する（B3-5c）。操作の模擬追加で、原本1箇所の更新だけで全利用側へ反映されることを確認する。実装内部の変更箇所の数は合格基準としない
    - 危険な操作が追加されないこと・操作種別・互換性の独立外部契約検査は現行のまま維持する
    - ローカル版 rules yaml（frontmatter・headings・labels・status）は操作用スキーマの記述にとどまらず、実行器が実行時に消費する機械可読定義として運用する（機械可読定義の記述と実行時の強制箇所の分離の解消、G-007）
    - 操作一覧と定型入力検査の原本は `src/common/tools/agentdev-gh/operation-catalog.ts` の `GH_TOOL_OPERATION_DEFINITIONS` 単一テーブルである（B3-5c・Epic #4026）。操作名称・副作用分類・入力フィールド宣言・not-a-record 様式を原本テーブルで所有し、`GH_TOOL_OPERATIONS` / `GH_TOOL_OPERATION_CATALOG` / 公開スキーマの enum と説明文 / specs の共通入力検査を派生させる。specs 登録（buildRequest / parseSuccess / verify の操作固有実装）は自動派生不可能な差分実装として原本テーブルの対象外である。共通入力検査の detail メッセージ文言は原本の定型形式へ正規化するが、機械契約（error code / field 名）は不変とする
    - ローカル版 rules yaml の実行時消費範囲（required フィールド、id パターン、role enum、forbidden フィールド、comment_seq minimum）は前書きの値域・必須・パターンの正である（G-007・Epic #4026）。`LocalIssueFrontmatter` の TS 型はコンパイル時契約として残置する。forbidden フィールド混入と required: true フィールド欠落の読取拒否（fail-closed）を実行時に強制する

    「third-party Skill 取得」操作契約:

    - 入力: third-party 宣言（skills.yaml）の対象 Skill 名（省略時は全件）、dry-run 指定
    - 出力: 取得結果報告（対象一覧、取得成否、配置パス、管理外衝突の検出状況）
    - 保証: 取得結果の検証後に成功を返す。取得開始前に存在した正常な配置を取得失敗時に破壊しない。機構管理外の既存配置を無断で上書きしない
    - 失敗: 失敗を成功扱いとしない。部分取得状態を開始前状態へ解消し、失敗要因を報告する

    取得プロファイル（単一 SKILL.md URL 型・GitHub Skill ディレクトリ型の判定、正規化、再帰取得、相対構造保持、Skill ディレクトリ外非取得）の詳細は Design third-party-skill-management が所有する。

    ### issue_close の終了前提（Case Issue）

    issue_close は、対象が Case Issue（case role の Issue）である場合、終了操作の前提として機械受理の判定記録を検証する。判定記録は case-close 機械工程が生成し、決定的な保存場所（メイン repo root の `.agentdev/close-acceptance/issue-{NNNN}.json`）に置かれる。Tool は呼出元の申告を受け取らず、自ら記録を読み取り、対象 Issue 番号と判定対象版（close 時点の対象を識別する版情報。様式はライフサイクル Design が所有）への束縛と判定内容（変更後の正規完了判定に基づく機械受理の成立）を検証してから副作用を実行する。記録が存在しない、読み取れない、対象 Issue または対象版と一致しない（過去の合格結果の再利用を含む）、判定が不成立のいずれかの場合は副作用を実行せず構造化失敗を返す（fail-closed、REQ-052-004 と同型）。追跡Issue（tracking role）の終了には本前提を適用しない。記録の保存場所はメイン repo root に固定し、Tool は worktree コンテキストから呼び出された場合も main repo root 側の保存場所へ解決する（呼出側の cwd に依存しない単一の決定的解決規則）。判定記録の様式・保存場所・回収は検証に伴う一時資材の取扱いと後片付け責任 Design が所有する。同一マシン上の呼出元による判定記録の偽造防止は本契約の対象外（事故的迂回と規律欠落の抑止を対象とする）とし、生 gh WRITE の迂回検出は REQ-052-002 の既存 Plugin/Hook guard が担う。
- id: ACT-DESIGN-093
  artifact: design
  operation: update
  target: docs/designs/responsibilities/document-type-responsibilities.md
  target_area: "### 成果物の意味境界の運用面と工程別正式確定（REQ-088-006、REQ-105）"
  source_items: [AG-010]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "responsibilities/document-type-responsibilities.md"
    destination_selection_reason: "判定器の確定値の規定を廃止する。"
    observed_evidence: "adt.ts verify OK: w5-02"
  content: |
    ### 成果物の意味境界の運用面と工程別正式確定（REQ-088-006、REQ-105）

    REQ、Decision、Design、Implementation、Evidence の意味境界の基盤モデル定義は `../foundations/operating-model.md`「中核文書モデル」節が正規所有する。本 Design はその運用面（文書種別ごとの責務、配置基準、対応関係の表現方法）を所有し、[artifact-contracts.md](artifact-contracts.md) は成果物間の入出力と操作契約を扱う副次参照である。

    工程別の成果物の正式確定と最終的な要求充足は別判定である（REQ-105）。文書種別のライフサイクル上の確定（Design の accepted 遷移、REQ の現行要件への採用、Decision の accepted 遷移）は当該工程の成果物の正式確定を表し、それをもって最終的な要求充足済みと判定しない。最終的な要求充足の判定は case-close の QG-4 最終完了判定（REQ-021-025、REQ-032）が所有する。ゲートが判定条件の前提とする工程・成果物規約は、プロジェクトが採用した採用済み規約から解決し、採用宣言が存在しない間は移行期デフォルト（REQ-105-008）として当該プロジェクトの現に実効している運用を用いる（`../foundations/adopted-conventions.md`）。

    正規の確定経路と確定状態反映の運用（REQ-105-011）。ライフサイクル上の確定は、正規経路の操作で確定状態を反映する。Design は case-close の Design 確定フロー（変更駆動）または工程駆動の既存確定経路で draft から accepted へ遷移し、docs/designs/README.md の status 列を同時に更新して一覧との整合を維持する。判定器（`agentdev-artifact-semantics` finalize）は構造的成立と証拠一覧の提供だけを行い、確定を表す判定値（finalized、confirmed）を返さない。確定可否の意味判断は Workflow 側（case-close の Design 確定フロー、工程駆動の確定権限）が所有する。権限外の状態変更を行わない。

    確定記録と再構成の運用（REQ-105-012、REQ-105-013）。Design の accepted 昇格では、昇格評価の証跡（評価契機、評価根拠、対象 Case/PR、REQ との整合確認結果）を当該 Case の Issue への対応記録コメントに保存する既存規律を維持し（`../skills/agentdev-design-file-manager.md`「accepted 昇格時の証跡保存」）、確定時点の main 上のコミット（squash merge の場合は squash merge コミット）から確定時の内容を Git 履歴で特定できるようにする。REQ・Decision の確定（現行要件への採用、accepted 遷移）は、既存の保存・状態規則と証拠チャネル（Case Issue、PR、正規成果物、Git 履歴）から同様に再構成できる。別セッションでの再構成では、確定対象、対象範囲、確定根拠、確定時のGitコミットとその時点の内容を既存情報から復元し、再構成不能時（確定根拠の不足、対象版不明、必要な情報の取得失敗）は不足と確認範囲を区別して報告し、推測で補完せず、最新コミットを確定版とみなさない。版台帳・確定履歴データベースは一律に新設しない。
- id: ACT-DESIGN-094
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-adversarial-review.md
  target_area: "# agentdev-adversarial-review Design"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-adversarial-review.md"
    destination_selection_reason: "Design を位置づけの記述へ縮小する (契約の実体は共通 Skill が所有)。"
    observed_evidence: "adt.ts verify OK: w8-08"
  note: "契約本文の Skill への移管は Issue #4266 の実装。"
  content: |
    # agentdev-adversarial-review Design

    本 Design は対論型レビュー（`agentdev-adversarial-review`）の位置づけを記述する。
    対論型レビューの契約の正典は共通配布 Skill が正規所有し、本 Design は契約を再定義しない。

    ## 本 Design の役割

    本 Design は対論型レビューの位置づけ（Skill の配置、契約の所有関係、7呼出元との関係）を記述する案内文書であり、契約本体、審議手続きの詳細、パラメータを所有しない。
    対論型レビューの振る舞い契約、レビュー手続き、発動条件、独立初期判断、争点反証、停止伝播、caller integration 共通契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` である。

    ## Skill の配置

    対論型レビューの実体は共通配布 Skill `agentdev-adversarial-review`（`src/common/skills/agentdev-adversarial-review/`）である。
    審議手続きの詳細プロトコルは Skill の `references/adversarial-review-protocol.md` が所有する。

    ## 7呼出元の位置づけ

    req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run の7呼出元 command は発動条件、挿入境界、戻り先を各自の command Design が所有し、契約本体は共通配布 Skill を参照する。
    case-auto は adversarial-review 由来の停止伝播を受領する側であり、停止理由分類は lifecycle-state-machine Design と case-auto Design が所有する。
    呼出元 command Design の挿入境界節の見出しは「caller 挿入境界の節見出し表記規約」節の表記規約に従う。

    ## caller 挿入境界の節見出し表記規約

    各 command Design が所有する adversarial-review 挿入境界の節見出しは、本節の表記規約に従う。
    個別呼出統合（発動条件、挿入境界、戻り先）の正規所有は各 command Design であり、本節は節見出しの表記のみを正規所有する。

    節見出しは次の形式を使い分ける。見出しレベルは command Design 内の第2レベル（`##`）とする。

    | 形式 | 適用条件 | 現行適用 |
    |---|---|---|
    | `## adversarial-review 挿入境界（<呼出元コマンド名>）` | 挿入位置を command 単位で一意に定める caller の標準形式 | req-define、case-open、backlog-review、inspect-promote、intake-promote、learning-promote |
    | `## adversarial-review 挿入境界（<呼出元コマンド名>: <位置修飾>）` | 同一 command 内で複数の実行形態があり、位置を実行形態で区別する場合 | case-run（`case-run: adapter 委譲内`） |
    | `## adversarial-review 由来の停止伝播（<呼出元コマンド名> の停止伝播受領）` | 呼出側ではなく adversarial-review の停止伝播を受領する側 | case-auto（`case-auto の停止伝播受領`） |

    形式の機械判定は、`docs/designs/commands/` 配下を `adversarial-review 挿入境界（` および `adversarial-review 由来の停止伝播（` で grep し、抽出された見出しが上表の形式のいずれかに一致することで行える。
    形式に一致しない見出しは、本節に例外を追加するか、見出しを規約どおりへ修正する。


    ## v4 責務分類

    ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

    - **意味判断担当**: なし（契約は共通配布 Skill `agentdev-adversarial-review` が所有）
    - **決定的処理委譲先**: なし（審議は非決定的）
    - **知識提供**: 対論型レビューの位置づけ（Skill の配置、契約所有関係、7呼出元との関係）
- id: ACT-DESIGN-095
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-backlog-integration.md
  target_area: "## adversarial-review 候補判断と内部挿入"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-backlog-integration.md"
    destination_selection_reason: "adversarial-review 候補判断と内部挿入節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-18"
  content: |
    ## adversarial-review 候補判断と内部挿入

    本節は backlog-review における adversarial-review の候補判断基準と内部手続き（候補確定位置、呼出タイミング、矛盾検出への引き渡し）を正典として所有する（REQ-014-011、REQ-015）。
    共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` であり（REQ-014-003）、本節は domain skill 固有の判断基準、内部手続きのみを所有する。
    挿入境界（発動条件、Step 構造、順序）の正規所有者は backlog-review command Design であり、本節は再定義せず参照する。

    ### 候補判断基準

    backlog-review の review 対象は構成完了時点の RU 構成案（統合・分割判定結果、depends_on 解決結果、暫定分類付与結果）である。
    adversarial-review 候補は次のいずれかを満たす RU 構成案を対象とする。

    - 複数採用済み成果物を統合する RU（N:1 統合）で、統合理由の妥当性が self-evident でないもの
    - 1成果物を複数 RU へ分割する（1:N 分割）で、分割境界の妥当性が self-evident でないもの
    - depends_on 依存を含み、依存順序、循環性、並べ替え可能性に判断余地があるもの
    - 暫定分類（tentative_classification）が複数候補から迷い得るもの

    候補判断基準は review 対象の意味的型を整理するための補助情報であり、自動発動の根拠ではない。
    各呼出元は default-on（REQ-015-002）と skip 条件（REQ-015-003）で発動を判定し、候補該当の有無を発動条件に含めない。

    ### 内部手続き

    #### 候補確定位置

    review 対象の RU 構成案は backlog-review command Step 4（統合・分割判定 + depends_on 依存解決）の完了時点で確定する。
    候補確定前の暫定分類、未解決依存、未確定統合判定は review 対象としない。

    #### 呼出タイミング

    adversarial-review の呼出は、Step 4 完了後、Step 5（矛盾検出）開始前に挿入する（REQ-015-008 構成→review→承認の順）。
    ユーザー承認（STEP-5 承認 / STEP-6 矛盾検出時追加判断）の前に review を実行し、review 結果を踏まえて承認段階へ進む。
    呼出タイミングの正規所有者は backlog-review command Design であり、本節は参照レベルに留める。

    #### 矛盾検出への引き渡し

    adversarial-review 審議で採用済み成果物間の矛盾が指摘された場合、当該矛盾は本 Design「提供する判断、操作」節の矛盾検出ロジック、reference `integration-judgment.md`「矛盾検出 + ユーザー承認」節（既存矛盾検出）へ引き渡す。
    adversarial-review 自身は矛盾を自動解決せず（REQ-015-008）、矛盾の判定、部分成功（partial success）扱い、ユーザー追加判断への委ね（REQ-003-009）は既存矛盾検出ロジックが正である。

    ### 副作用境界と委譲契約

    adversarial-review は delegation-contracts Design の `semantic_review`（書き込み禁止型）として適用する。
    許可操作は `read_files`、`inspect_content`、`return_summary`、`return_evidence`、`return_artifact_body_when_requested` に限定し、`file_write`、`issue_pr_update`、`commit`、`push`、`user_confirmation` を forbidden とする（REQ-014-004）。
    審議結果は中間成果として呼出元へ返却し、新規正規 artifact を生成しない（REQ-014-005）。

    呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し（REQ-014-010）、利用不能を報告した上で従来フローと既存 QG/HITL を維持する。

    ### 正規所有者マトリックス参照

    本節と共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014-011）、delegation-contracts Design「adversarial-review との委譲契約接続」節、backlog-review command Design「adversarial-review 挿入境界（backlog-review）」節との間で意味の重複、矛盾を生じない。
    挿入境界、発動条件、順序は backlog-review command Design を正とし、本節は domain skill 固有の候補判断基準、内部手続き（候補確定位置、呼出タイミング、矛盾検出への引き渡し）のみを所有する。
- id: ACT-DESIGN-096
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-case-run-execution-adapter.md
  target_area: "## adversarial-review 統合（実装方針→review→結果反映）"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-case-run-execution-adapter.md"
    destination_selection_reason: "adversarial-review 統合節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-19"
  content: |
    ## adversarial-review 統合（実装方針→review→結果反映）

    本節は case-run の adapter 委譲内（REQ-015-010）における adversarial-review 統合の内部手続きを正典として所有する（REQ-014-011）。
    共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` であり（REQ-014-003）、本節は adapter 委譲内固有の実装方針形成、review 呼出、結果反映、blocked 遷移の手続きのみを所有する。
    挿入境界（委譲内実施、STEP-S4 投影、実装方針限定、blocked 遷移）の正規所有者は case-run command Design「adversarial-review 挿入境界（case-run: adapter 委譲内）」節であり、本節は再定義せず参照する。
    adversarial-review 自身の振る舞い契約、再 review 条件、停止条件は共通配布 Skill `agentdev-adversarial-review` を正とし、本節で再定義しない。

    ### 実装方針の形成と限定（REQ-015-010）

    実行担当サブエージェントは委譲 prompt で指定された実行 command に従い、Issue 本文、受け入れ基準、Decision、REQ、Design、docs、repository context を再確認した上で、実装方針を形成する。
    実装方針は既確定 Issue/REQ/Decision/Design を実現する内部選択（関数配置、命名、データ構造の選択、実装の並び順、使用ライブラリ選択等の実現手段）に限定する（REQ-015-010）。
    実装方針は新規要件の創出、既存 REQ/Decision/Design の変更、撤回、再解釈を含まない。

    実装方針は最初の実装変更（ファイル編集、コード生成等の不可逆処理）前に形成、確定する。
    実装方針の生成、審査は case-run 本体（委譲元）ではなく adapter 委譲内の実行担当サブエージェント責務である（REQ-015-010、case-run command Design「case-run 本体は実装方針を生成・審査しない」節参照）。

    ### review 呼出と発動条件（REQ-015-001/002）

    実行担当サブエージェントは実装方針形成完了後、最初の実装変更前に発動条件を判定する。
    発動条件判定と review 呼出は分離する（REQ-015-001）。

    非発動時の記録（REQ-014-016）:
    発動契約非該当で非発動とする場合、実行担当サブエージェントは判定理由を必須記録する（case-run 委譲では PR 本文、case-close では対応記録コメント）。
    非発動時は却下案、緩和策、unresolved なしの確認を代替自己反証として実施・記録し、silent skip を発生させない。
    発動条件と審議プロトコルの正（REQ-014-013〜015、共通配布 Skill `agentdev-adversarial-review`）は本 Design で変更しない。

    発動条件該当時、実行担当サブエージェントは `agentdev-adversarial-review` を起動し、実装方針を審議対象へ渡す。
    呼出契約、返却契約、副作用境界は `agentdev-adversarial-review` と delegation-contracts Design（`semantic_review`、書き込み禁止型）を正とする。
    adversarial-review は実装ファイル、Issue、PR、git 操作を行わず（REQ-014-004）、審議結果は中間成果として呼出元（実行担当サブエージェント）へ返却され、新規正規 artifact を生成しない（REQ-014-005）。

    ### 結果反映（REQ-014-006/007）

    accepted finding の実装方針への反映は実行担当サブエージェント（呼出元）の責務である（REQ-014-006）。
    反映は最初の実装変更前に行う。
    反映後に実装方針の意味内容が変更された場合、adapter 委譲内で必要な既存検証（REQ/Decision/Design 整合性再確認、targeted docs guard、QG-3 等）を再実行する。
    意味内容変更から新たな本質的争点が生じ得る場合のみ adapter 委譲内で再 review を発動でき（REQ-014-007）、新証拠、新前提、異なる failure condition、未評価範囲のいずれも伴わない同一 finding の再起票を禁止する。
    再 review 停止条件4点（REQ-014-008）は共通配布 Skill `agentdev-adversarial-review` を正とする。

    ### 欠陥類型を修正単位とする契約（修正単位・検証）

    実行中に本質的な指摘事項が確認された場合（adversarial-review 由来に限定せず、コードレビュー、QA、品質ゲート、試験等で確認されたものを含む）、報告された個別事例のみを修正単位とせず、利用可能な証拠から根本原因、欠陥類型、同じ原因の影響を受ける範囲、必要な修正範囲、必要な追加検証範囲を整理してから修正する（REQ-031-018）。

    自律修正と blocked の境界: 一般化した修正範囲が既確定 Issue の対象範囲内の内部実装変更だけで完結する場合は自律的に修正してよい。
    Issue の対象範囲、完了条件、受け入れ条件、REQ、Decision、Design、必須品質条件の変更が必要になる場合は現行 Issue 内で勝手に変更せず blocked とする（REQ-031-019。blocked 遷移判定は「blocked 遷移の内部手続き」節を正とする）。

    欠陥類型単位の検証: 修正後は元の再現事例だけの再検証をもって完了とせず、欠陥類型に応じて合理的に必要な検証対象（元の再現事例、同種事例、境界条件、対称となる事例、適用外であるべき事例、既存の回帰試験等の候補）を選定する。
    固定的な全項目必須チェックリストにはしない（REQ-031-020）。
    検証中に新たな失敗事例を発見した場合、既存の指摘事項と根本原因が同一なら既存欠陥類型の適用範囲不足として修正範囲を再設定し修正と検証を再実行し、根本原因が異なる場合のみ新しい指摘事項として扱う（REQ-031-021）。

    結果状態との関係: 本質的な指摘事項は Findings 等への記録だけを理由として未解消のまま completed-pr にせず、Issue の対象範囲内で修正可能な場合は修正および欠陥類型単位の検証が成功した後にのみ completed-pr を許可する。
    非本質的な指摘事項は既存契約に従い Findings 記録による継続を許可する（REQ-031-022）。
    利用可能なリポジトリ情報、実装差分、試験結果、関連する Issue / REQ / Decision / Design / docs を十分に調査しても安全な修正範囲を正当化できる根本原因または欠陥類型を確立できない場合は、局所的な推測修正によって completed-pr へ進まず failed とする（REQ-031-023）。
    result 契約は既存4状態（completed-pr / blocked / failed / delegation-unavailable）を維持し、本契約のために新しい結果状態を追加しない。

    ### blocked 遷移の内部手続き（REQ-015-010/011）

    実行担当サブエージェントは adapter 委譲内で次のいずれかに該当する場合、最初の実装変更を行わず result を `blocked` として case-run へ返却する。
    blocked 遷移の契約は case-run command Design「blocked 遷移」節を正とし、本節は adapter 委譲内での判定手続きを所有する。

    | blocked 要因 | 要件 | 詳細 |
    |---|---|---|
    | 実装方針が既確定文書の変更を必要とする | REQ-015-010 | 実装方針が既確定 Issue/REQ/Decision/Design の変更、追加、撤回を要求する場合、実装を開始せず blocked へ遷移する |
    | 要件、仕様問題の検出 | REQ-015-011 | 要件、仕様に欠落、矛盾、曖昧さ、実現不可能な条件等を検出した場合、勝手に仕様変更、REQ 黙示変更、Decision 再解釈を行わず blocked へ遷移する |
    | unresolved 争点の残存 | REQ-014-009 | adversarial-review 審議で unresolved な本質的争点またはユーザー判断事項が残り、実装の最初の変更（不可逆処理）へ進めない場合、blocked へ遷移する |

    blocked 詳細本文（検出理由、対象 REQ/Decision/Design、想定される修正方向等）は Issue コメントに SSoT として構造化して記録する（result 契約「SSoT」節、case-run STEP-S5（result 処理）参照）。
    実行担当サブエージェントは blocked 遷移時に実装ファイル、PR、commit を残さず、worktree を実装前の状態に保つ。

    ### 従来フロー維持（REQ-015-003）

    発動条件非該当時、呼出失敗時（REQ-014-010）のいずれの場合も、adapter 委譲内の従来フロー（実装方針形成、実装、検証、PR 作成）を維持する（REQ-015-003）。
    review 呼出を行わず、実装方針形成から直接実装、検証、PR 作成へ進む。
    呼出失敗時は silent skip を禁止し（REQ-014-010）、利用不能を PR 本文の `## Findings / Capture候補` セクションに記録した上で従来フローを維持する。

    ### 副作用境界と委譲契約

    adversarial-review は delegation-contracts Design の `semantic_review`（書き込み禁止型）として適用する。
    許可操作は `read_files`、`inspect_content`、`return_summary`、`return_evidence`、`return_artifact_body_when_requested` に限定し、`file_write`、`issue_pr_update`、`commit`、`push`、`user_confirmation` を forbidden とする（REQ-014-004）。
    審議結果は中間成果として実行担当サブエージェントへ返却し、新規正規 artifact を生成しない（REQ-014-005）。
    呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し（REQ-014-010）、従来フローと既存 QG/HITL を維持する。

    ### 正規所有者マトリックス参照

    本節と共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節（REQ-014-011）、delegation-contracts Design「adversarial-review との委譲契約接続」節、case-run command Design「adversarial-review 挿入境界（case-run: adapter 委譲内）」節との間で意味の重複、矛盾を生じない。
    adapter 委譲内の内部手続き（実装方針形成、review 呼出、結果反映、blocked 遷移）のみを本節が所有し、挿入境界（委譲内実施、STEP-S4 投影）、実装方針限定の契約は case-run command Design を正とする。
- id: ACT-DESIGN-097
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-command-authoring.md
  target_area: "## command authoring 基準（層1〜3適用）"
  source_items: [AG-007]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-command-authoring.md"
    destination_selection_reason: "command authoring 基準を Q7(a) の薄い起動定義へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-10"
  content: |
    ## command authoring 基準（層1〜3適用）

    - command 定義は利用者向け入口、引数の受渡し、Workflow Skill への委譲宣言に限定し、Workflow Skill が所有する入出力契約・確認境界と工程詳細を再要約しない
    - 工程の要約は前提条件・出力契約・検証基準の表形式（前得出出力検証表）で記述する。様式の詳細は本 Design（agentdev-command-authoring）が正規所有する
    - 権威情報源宣言はコマンド本文に 1 回までとする。計測単位は dispatch（起動）宣言と soft guard 宣言節を除く明示的な宣言サイト（「〜が正規所有する」「正典は〜」等の記述）の数とし、PR #2186 の運用解釈に基づく
    - ガードレールは硬い境界（否定規則）と肯定形の不変条件へ分類集約し、工程上の選好を G 番号で列挙しない

    ### 文章品質観点（作成時）

    command 作成時に次の文章品質観点を検査し、違反を残さない。文章表層品質の判定基準は textlint 共通基盤の規則構成（標準規則とプロジェクト用語 prh 辞書）、契約は配布物の文章品質契約 REQ（REQ-053）である。

    - メタ指示残留: 実行時に意味を持たない LLM 宛指示文を残さない
    - 文の完結性: 主述が完結しない文を残さない
    - 自然な日本語: 無根拠な英単語混在を行わない。英字は用語政策の許容リストに基づく用語に限る
    - 規範関係明示: 「〜を正とする」「〜が正」は規範原本への参照を伴い、定義元・参照元・所有関係のいずれかを一義的に判断できる場合に限り使用する
    - 名詞連結: 過長な名詞連結列を残さず、読み手の切れ目を示す
    - 条件連結: 1 文に 3 以上の条件節を連結しない
- id: ACT-DESIGN-098
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-command-authoring.md
  target_area: "## 公開IF と dispatch"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-command-authoring.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-67"
  content: |
    ## 公開IF と dispatch

    Command authoring は公開interface と workflow dispatch のみを Command に記述する
    （DEC-076）。
    workflow 実装本体は Workflow Skill が所有する。
    Command は Workflow Skill 名レベルで
    参照し、STEP 内部パスへ直接依存しない（REQ-002-017）。
- id: ACT-DESIGN-099
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-decision-file-manager.md
  target_area: "## 現在の動作"
  source_items: [AG-012]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-decision-file-manager.md"
    destination_selection_reason: "現在の動作に直接更新カテゴリの追加を反映する。"
    observed_evidence: "adt.ts verify OK: w6a-05"
  content: |
    ## 現在の動作

    - DEC-{NNN} 形式で3桁ゼロ埋め採番
    - 初期ステータスは `proposed`（Definition 保存内部責務で作成時）
    - 単なる廃止、削除、移行は新規 Decision ではなく `retire` / `supersede` で処理
    - accepted 後は非セマンティックな軽微修正と明示承認後の無効条項整理のみ許可
    - 確定番号は Definition 保存内部責務が本スキルの採番ルールで確定し、draft 内の全 Decision 参照（`new:{topic-slug}` 形式）を置換
- id: ACT-DESIGN-100
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-decision-file-manager.md
  target_area: "## accepted Decision 直接編集チェックリスト"
  source_items: [AG-012]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-decision-file-manager.md"
    destination_selection_reason: "直接編集チェックリストに無効条項の整理を追加する。"
    observed_evidence: "adt.ts verify OK: w6a-06"
  content: |
    ## accepted Decision 直接編集チェックリスト

    accepted Decision へ直接編集を実施する場合、次のチェックリストを全て満たすことを確認する（REQ-001、agentdev-decision-guidelines「accepted Decision の更新規則」準拠）。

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
- id: ACT-DESIGN-101
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-decision-guidelines.md
  target_area: "## 現在の動作"
  source_items: [AG-012]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-decision-guidelines.md"
    destination_selection_reason: "現在の動作に直接更新カテゴリの追加を反映する。"
    observed_evidence: "adt.ts verify OK: w6a-03"
  content: |
    ## 現在の動作

    - Architecturally Significant な決定に対してのみ Decision を作成
    - accepted 後は意味的に不変、変更時は新規 Decision 作成（明示承認後の無効条項整理を除く）
    - 単なる廃止、削除、移行は新規 Decision ではなく `retire` / `supersede` で処理（REQ-001-022/023）
    - 既存 Decision との意味的重複確認（REQ-001-051、重複時は UPDATE 推奨）
- id: ACT-DESIGN-102
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-decision-guidelines.md
  target_area: "## accepted Decision の更新規則"
  source_items: [AG-012]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-decision-guidelines.md"
    destination_selection_reason: "accepted Decision の更新規則に無効条項の整理を追加する。"
    observed_evidence: "adt.ts verify OK: w6a-04"
  content: |
    ## accepted Decision の更新規則

    accepted Decision を意味的に不変とし、明示承認後の非意味修正と無効条項整理、後継 Decision を必要とする意味変更を分離する（REQ-001）。
    Decision guidelines、Decision file manager、document-model の accepted Decision 更新規則を本契約へ統一する。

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
    - 非意味修正と無効条項整理は Decision file manager のチェックリスト（後述）で確認する
    - 意味変更を表記修正として扱わない
    - Report へ規範要件または必達条件を移さない
    - accepted Decision の過去版を無言で書き換えない

    ### DEC-001 の移行時識別子の扱い

    - DEC-001 の WS-9 は非意味ラベルとして除去できる（決定内容を変更しない）
    - 案B は決定内容を具体文で維持し、案番号だけを除去できる
    - 10シナリオを抽象条件へ変更する場合は後継 Decision を作成する（直接編集しない）
    - 10シナリオの定義は Design、実行結果は Release Report が所有する
    - Release Report に規範表現が存在しない
- id: ACT-DESIGN-103
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-intake-pipeline.md
  target_area: "### 参照契約"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-intake-pipeline.md"
    destination_selection_reason: "caller integration 共通契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-07"
  content: |
    ### 参照契約

    副作用禁止、accepted finding 反映責務、再 review 条件、停止条件、呼出失敗時取扱いは共通配布 Skill `agentdev-adversarial-review` が正規所有する caller integration 共通契約を正とし、本 Design は再定義しない。
    intake-promote 本体は本節に従い候補判断と内部手続きを実行する。
- id: ACT-DESIGN-104
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-learning-pipeline.md
  target_area: "## 目的"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-learning-pipeline.md"
    destination_selection_reason: "評価ディメンションの定義を意味評価へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-01"
  content: |
    ## 目的

    Learning pipeline（capture → promote）の共通知識。
    スキーマ、分類基準、意味評価、prune 方針を定義する。
- id: ACT-DESIGN-105
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-learning-pipeline.md
  target_area: "## 提供する判断、操作"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-learning-pipeline.md"
    destination_selection_reason: "8 軸評価を意味評価の方針へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-02"
  content: |
    ## 提供する判断、操作

    - inbox entry スキーマ（13フィールド。見出しは `## YYYY-MM-DD: タイトル` 形式）。スキーマの詳細実体は `references/inbox-and-evaluation-schema.md` の Inbox Entry Schema が所有する
    - 問題クラス分類基準
    - 意味評価の方針（固定軸・点数採点を設けず、評価根拠を意味記述する。単一の重要観測も評価対象とする）
    - evaluation-report スキーマ
    - prune 方針（昇華時必須）
    - 処分区分（11処分区分 + duplicate）
    - artifact lifecycle（inbox → deferred → promoted）。`deferred/` は deferred カテゴリ（11廃棄判定カテゴリの1つ）のエントリだけでなく、未処理・保留中・再評価対象のエントリも保持する多状態の living pool である
    - 構造改善先分類（学びの反映先評価。REQ-038-005）
- id: ACT-DESIGN-106
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-learning-pipeline.md
  target_area: "## 構造改善先分類"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-learning-pipeline.md"
    destination_selection_reason: "8 軸評価の語を REQ-038 の多軸評価へ整合させる。"
    observed_evidence: "adt.ts verify OK: w8-03"
  content: |
    ## 構造改善先分類

    learning pipeline は学びを保存するだけでなく、learning 固有の評価責務として、学習価値、問題クラス、多軸評価、change_nature、再発条件、知識としての保存適否（docs/knowledge/ 候補判定）、重複・陳腐化、保留要否を判定する（REQ-038-005）。
    既存 command / 既存 skill / 新規 skill / 新規 command を処分区分の先頭に置く分類、knowledge → skill、procedures → command、constraints → command/skill 等の固定的な反映先マッピングは持たない。処分区分は実現物種別を先頭前提にせず、learning 固有の評価結果（保存適否、重複・陳腐化、保留等）と、req-define へ引き渡す問題・根拠・望ましい状態・制約・既存事実の整備状況を中心に構成する。

    learning-promote は反映先を直接変更しない。
    learning-promote → backlog-review → RU → req-define の承認・要件化経路を維持し、採用済み成果物は req-define が再調査なしに変更方針を確定できる自足性で保持する。
    具体的な実現先（既存 REQ / Decision / Design、Skill、Command、script、checker、hook、Custom Tool、通常の Issue 等のどの実現面を変更するか）の選択は req-define の変更影響分析が確定する責務であり、learning-promote が先取りしない。
    プロジェクト知識候補は知識としての保存適否の判定結果を保持し、backlog-review の利用者承認後に docs/knowledge/ へ直接保存される（REQ-056）。
- id: ACT-DESIGN-107
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-learning-pipeline.md
  target_area: "## 検証観点"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-learning-pipeline.md"
    destination_selection_reason: "検証観点を意味評価の妥当性へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-04"
  content: |
    ## 検証観点

    - 分類の整合性
    - 意味評価の妥当性
    - スキーマ遵守
    - prune ポリシーの適用（昇華時必須）
- id: ACT-DESIGN-108
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-learning-pipeline.md
  target_area: "## adversarial-review 候補判断と内部挿入"
  source_items: [AG-014, AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-learning-pipeline.md"
    destination_selection_reason: "8 軸評価スコアの語を更新し、caller integration 契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-05"
  content: |
    ## adversarial-review 候補判断と内部挿入

    本節は learning-promote における review 候補判断基準と内部手続きを正典として所有する（ACT-SPEC-013、REQ-015-007）。
    learning-promote の発動条件、挿入位置、戻り先、Step 6 戻しループは learning-promote command Design「adversarial-review 挿入境界（learning-promote）」節が正規所有し、本節は再定義しない。
    共通 caller integration 契約（任意性、副作用禁止、accepted finding 反映、再 review 条件と停止条件、呼出失敗時取扱い）は共通配布 Skill `agentdev-adversarial-review` が正規所有する。
    本節は learning-promote が参照する本 skill 内部の候補判断、呼出タイミング、evaluation-report 反映、Step 6 戻しループの実装詳細を所有する。

    ### 候補判断基準

    review 候補は learning-promote command Design「発動条件判定 Step」が定める条件を満たす場合に確定する。
    本 skill は候補確定に必要な入力（正規化結果、問題クラス分類、多軸評価、廃棄判定、既存対策照合結果）を evaluation-report.md へ集約し、候補判断が evaluation-report.md のみを参照して完結するよう保証する。
    候補判断基準は次のとおり。

    - ユーザーが review を明示要求していること（REQ-015-002）。明示要求がない場合は候補を確定しない
    - evaluation-report.md が Step 6 で生成・更新済みであり、Step 7（廃棄判定）と Step 8（既存対策確認）の結果が反映されていること
    - review 対象が未確定の判定要素を含まないこと。inbox → deferred 移動、prune、promoted 成果物生成等の不可逆処理が実行されていないこと

    ### 内部手続き

    #### 候補確定位置

    候補は Step 8（既存対策確認）完了直後、Step 9（ユーザーへの判定結果提示）前に確定する。
    候補確定位置は learning-promote command Design「発動条件判定 Step」と同一位置である。
    候補確定後、review 呼出 Step へ進む。

    #### 呼出タイミング

    呼出タイミングは候補確定直後であり、Phase 5 へ進む前である。
    review 対象は evaluation-report.md のみとし、handoff.md、promoted/、deferred/ への反映前とする。
    この順序により、accepted finding の反映結果が evaluation-report.md へ集約され、後続の不可逆処理（Phase 6 deferred 移動、prune、commit/push）へ混入しない。

    呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止する（REQ-014-010）。
    learning-promote は利用不能を報告し、従来フロー（Phase 5 ユーザーへの判定結果提示以降）と既存 HITL（Phase 5 ユーザー承認）を維持する。

    #### evaluation-report 反映

    accepted finding は learning-promote が責任を持って判定対象（正規化結果、問題クラス分類、多軸評価、廃棄判定、既存対策照合結果）へ反映する（REQ-014-006）。
    adversarial-review 自身は反映を行わない。
    反映結果は evaluation-report.md へ集約し、Phase 5 の提示内容、Phase 6 の deferred 移動、Phase 6 の prune、promoted 成果物が反映後の evaluation-report.md と整合するよう維持する。

    #### Step 6 戻しループ

    accepted finding を反映し、review 対象の意味内容が変更された場合は Step 6 へ戻し、関連 Step を再実行する（REQ-015-007）。
    ループの実行手続きは次のとおり。

    1. accepted finding を判定対象へ反映する（REQ-014-006）
    2. Step 6（evaluation-report 生成、更新）へ戻り、反映結果を evaluation-report.md へ集約する
    3. Step 7（廃棄判定、11カテゴリ + duplicate）を再実行する
    4. Step 8（既存対策確認）を再実行する
    5. 発動条件判定 Step を再実行し、review 呼出 Step を再実行する（REQ-014-007）。再 review の発動は反映により review 対象の意味内容が変更され、新たな本質的争点が生じ得る場合にのみ許容する
    6. 再 review 停止条件（REQ-014-008）を満たした時点でループを離脱し、Phase 5 へ進む

    ループ中に unresolved な本質的争点またはユーザー判断事項が残る場合、Phase 5（判定結果提示・ユーザー承認）、Phase 6（deferred 移動、prune、commit/push）等の不可逆処理へ進まない（REQ-014-009）。
    unresolved は既存の HITL（Phase 5 ユーザー承認）または blocker 扱いへ振り向ける。
    adversarial-review 自体を恒久的な統制ゲートとしない。

    ### 正規所有者と参照関係

    | 意味 | 正規所有者 |
    |---|---|
    | learning-promote の発動条件、挿入位置、戻り先、Step 6 戻しループ（command 視点） | learning-promote command Design（ACT-SPEC-009） |
    | 候補判断基準、内部手続き（候補確定位置、呼出タイミング、evaluation-report 反映、Step 6 戻しループの実装詳細） | 本 Design（agentdev-learning-pipeline domain skill Design、ACT-SPEC-013） |
    | 共通 caller integration 契約 | 共通配布 Skill `agentdev-adversarial-review` |
- id: ACT-DESIGN-109
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-learning-pipeline.md
  target_area: "## v4 責務分類"
  source_items: [AG-014]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-learning-pipeline.md"
    destination_selection_reason: "責務分類の 8 軸評価を意味評価へ更新する。"
    observed_evidence: "adt.ts verify OK: w8-06"
  content: |
    ## v4 責務分類

    ADF v4 の責務分類（正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）における本 Design の 3 区分（意味判断担当〔閉じた意味評価・開いた推論を所有〕/ 決定的処理委譲先 / 知識提供）。語彙の原本は foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節であり、本節はその確定値を記録する。

    - **意味判断担当**: learning evaluation（多軸評価の意味記述）
    - **決定的処理委譲先**: なし
    - **知識提供**: evaluation-report スキーマ・prune 方針
- id: ACT-DESIGN-110
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-req-analysis.md
  target_area: "## 信頼境界を扱う対象の非機能受け入れ条件観点"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-req-analysis.md"
    destination_selection_reason: "動的レビュー戦略の参照を更新する。"
    observed_evidence: "adt.ts verify OK: w8b-21"
  content: |
    ## 信頼境界を扱う対象の非機能受け入れ条件観点

    要件展開工程で work_type に関わらず適用する、非機能受け入れ条件の条件付き確認の分析観点（REQ-004-050〜053）。

    - 適用対象トリガー3条件の判定基準: 対象が次のいずれかに該当するか否かを文書上で機械的に判定できる形で判定する。
      1. 信頼できない入力の構文解析、検証、解釈（パーサ、レクサ、デシリアライザ等）
      2. 権限、配布、trust 境界の enforcement
      3. 外部ネットワーク経路、アーカイブ展開等の外部攻撃面を持つ処理
    - 3確認事項の導出観点: 適用対象と判定した場合、処理量の上限（時間計算量、処理ステップ数、または走査量の上限）、出力の上限（出力件数、証跡量の上限）、不正または曖昧な入力時の失敗挙動（fail-open か fail-closed か）を受け入れ条件として確定するまで壁打ちで深掘りする。
    - 回答形式の検証可能性要求: 上限は数値または計算量の形、失敗挙動は fail-open / fail-closed のいずれかを要求し、形式不定の回答や形式的な記述を許容しない。数値上限の記述は既存の test strategy 数値閾値ガイド（`agentdev-workflow-templates` Design「test strategy 記述ガイドライン」）および本 Design「pass_criteria 記述基準」の規範に従う。
    - 適用対象とした場合はその前提を要件docに記録する（適用外の場合の記録は強制しない）。主発動点は要件展開工程であり、adversarial-review の動的レビュー戦略の検出観点は第二の網として助言に留める（共通配布 Skill `agentdev-adversarial-review`「動的レビュー戦略」節参照）。
- id: ACT-DESIGN-111
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-skill-authoring.md
  target_area: "## Workflow Skill Soft Guard（REQ-027-002）"
  source_items: [AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-skill-authoring.md"
    destination_selection_reason: "soft guard の適用対象を Q8(a) へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-07"
  content: |
    ## Workflow Skill Soft Guard（REQ-027-002）

    ### 採用する soft guard

    Workflow Skill の description の DO NOT USE FOR に置く簡潔なトリガー項:

    - 単独起動（対応する /agentdev/* コマンド経由で利用すること）

    description からは soft guard マーカー語、内部 ID 参照、運用規則の散文を除去する。
    Skill 層（description の DO NOT USE FOR トリガー）と Command 層（本文宣言節）の二層様式は workflow-skill-model.md「soft guard の二層様式」が正規所有する。

    ### 適用対象

    単独起動防止の soft guard を維持する 10 Workflow Skill の description（内部 lifecycle 5: case-open、case-ready、case-revise、case-run、case-close。backlog 駆動 5: backlog-review、inspect-docs、inspect-promote、intake-promote、learning-promote）。
    公開操作に対応する 9 公開 Workflow Skill（req-define、case-auto、phase-tasks-create、phase-tasks-update、phase-artifacts-update、phase-review、phase-transition、backlog-auto、migrate）は soft guard を持たず直接起動できるため、適用対象外である。公開操作の集合の正は正規参照表（src/common/commands/agentdev/README.md）である。
    機械検査は、guard 維持対象の 10 Workflow Skill への簡潔トリガー項存在を肯定検証する。
- id: ACT-DESIGN-112
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-skill-authoring.md
  target_area: "## 配布物執筆時の ID 衛生"
  source_items: [AG-004]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-skill-authoring.md"
    destination_selection_reason: "release archive の言及を更新する。"
    observed_evidence: "adt.ts verify OK: w2b-07"
  content: |
    ## 配布物執筆時の ID 衛生

    skill 執筆ガイダンスは、配布物への実行手順・例示を fenced code block とプレースホルダ表記で書き、要件・決定・設計等の具象参照（concrete ID）を本文 inline に記載しないことを不変条件として含む。
    対応宣言（ADF-COVERS implementation / verification）の正規配置先は docs 配下の正規成果物（skill Design・command Design）であり、配布物本体には対応宣言を書かない。
    本節は文書種別責務 Design「配布物の REQ 参照表記（定性参照）と対応宣言配置」（document-type-responsibilities.md）と同一方向であり、当該節を参照点として整合を保つ。

    - 記載例・サンプルは最初からプレースホルダ形式（`REQ-{NNNN}-{NNN}`、`TS-{NNN}` 等、digits を持たないトークン）で執筆する。検出器の ID 分類規則（プレースホルダ形式は concrete ID として検出されない）は変更しない前提の運用規律である
    - 具体 ID の実例が不可欠な場合は、PR 作成前に配布依存境界 gate（check_distribution_boundary.ts の --profile source）を前置実行して新規違反 0 件を確認する
    - 操作廃止系の Case で test strategy に全文検索対象を定義する際は、repo-local 実体（`.opencode/skills/repo-*` 配下の checker・テスト等）を検査対象に含めるか否かを明示的に判断する
    - 公開対象版の release projection に含まれるファイルにも記載例・本文中の concrete ID 制約が適用される。whole-line 形式の対応宣言コメントは配布依存境界 gate の既存 exemption（IR-059）の対象であり、release projection 内のファイルでの宣言配置を制限しない
- id: ACT-DESIGN-113
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-skill-authoring.md
  target_area: "## Workflow Skill と Capability Skill"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-skill-authoring.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-68"
  content: |
    ## Workflow Skill と Capability Skill

    Skill authoring は Workflow Skill と Capability Skill の責務差を区別する（DEC-076）。
    Workflow Skill の SKILL.md は control plane（STEP transition・STEP間参照）を所有する。
    STEP reference は references/ 配下に配置し、resume point として自足する（DEC-011）。
    Capability Skill は複数workflow 共通能力を所有し、workflow 固有STEP と混在させない（REQ-002-018）。
- id: ACT-DESIGN-114
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-traceability.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-traceability.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-69"
  content: |
    ## 目的

    標準配布スキル `agentdev-traceability` は、ADF v4 Traceability モデル（foundations/traceability-model.md。v5 追跡語義を含む）に基づき、要件と成果物の明示的な対応関係について coverage、impact、check の3能力を提供する。
    標準関係は covers 対応関係に加え、プロジェクトの採用した工程に基づく隣接工程間の対応関係を有界な標準関係として含む（REQ-012-027、REQ-107-001）。
    正規成果物を直接走査して対応関係を解決する（REQ-012、DEC-074）。
- id: ACT-DESIGN-115
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-workflow-backlog-auto.md
  target_area: "## 適用対象"
  source_items: [AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-workflow-backlog-auto.md"
    destination_selection_reason: "適用対象の guard の記述を Q8(a) へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-11"
  content: |
    ## 適用対象

    - USE FOR: `/agentdev/backlog-auto` コマンド起動時の workflow 制御（工程間順序制御、昇格3系統の並行実行と競合処理の直列化、fan-in 判定、停止伝播、再開）
    - DO NOT USE FOR: 子ワークフロー内部の分類、評価、昇格、RU 生成ロジックの所有（各子 Workflow Skill が正規の処理主体）
- id: ACT-DESIGN-116
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-workflow-backlog-auto.md
  target_area: "## 一気通貫実行の実行構造（REQ-114）"
  source_items: [AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-workflow-backlog-auto.md"
    destination_selection_reason: "実行構造の guard の記述を Q8(a) へ整合させる。"
    observed_evidence: "adt.ts verify OK: w4-12"
  content: |
    ## 一気通貫実行の実行構造（REQ-114）

    実行構造の拡張（利用者向け入口・引数の受渡し・委譲宣言は commands/backlog-auto.md の所有。入出力契約と確認境界は本 Workflow Skill が正規所有する）:
    - orchestration stage 構成: 既存 stage 1〜3（inspect-docs、昇格3系統、backlog-review）に続く stage 4〜7として、要件定義接続（単一 req-define 実行、入力は一式 RU の明示列挙、単一要件doc 確定）、実行接続（要件doc 明示指定の単一 case-auto 実行）、全体完了判定（set-state 義務スナップショットと要件定義・実行対象・検証結果の突合）、リリース（基準点再確認、版番導出、タグ付与、追加公開物準備、結果記録）を追加する。
    - set-state 永続化形式、単一書き手規則、基準点確認手続、全体完了突合手続、リリース手順シーケンスと再開経路、委譲: 詳細は本 Design 上段の「set-state 永続化形式」「単一書き手規則」「基準点確認手続」「全体完了突合手続」「リリース手順シーケンスと再開経路」「委譲」の各節を参照（REQ-114 実行構造の正規記述は上段個別見出し節群が所有する）。

    ### REQ-114-013 の共通 E2E 挙動確認の設計記録（DS17）

    REQ-114-013（3 採用形態での共通 E2E 挙動確認）の実装・検証実体は、3 採用形態（ADF 本体、GitHub 接続型適用プロジェクト、ローカルIssue適用プロジェクト）の applied-projects manifest（tests/fixtures/applied-projects/{adf-self,github-connected,local-issue}/manifest.json）と tests/end-to-end-contract.test.ts である（配置は src/common/skills/agentdev-workflow-backlog-auto/ 配下）。Design 本文はその構成と位置づけを記述する: manifest は各採用形態の入口・Issue 追跡方式・リリース条件採用・公開経路の前提を宣言する fixture であり、end-to-end-contract.test.ts が manifest 群を読んで共通の E2E 挙動契約を検証する。並列実行・中断再開も各形態の manifest 宣言に従って検証対象とする。必要な環境・権限がなく確認できない条件は合格ではなく未検証として扱う。

    ### 再スコープ・リリース不作成・完遂判定の規律（DS19）

    - 再スコープ（REQ-114-005）: req-define の壁打ちで利用者が一式の複数要件docへの分割を判断した場合、当該判断を一式の構成変更（再スコープ）として set-state に記録し、分割後の各一式はそれぞれ独立した一気通貫ライフサイクル（基準点確定から）で扱う。
    - リリース不作成と報告（REQ-114-012）: RU 0 件またはリリース対象となる実変更がない場合はリリースを作成せず報告する。正式なバージョン基準がない場合は対象プロジェクトの採用済み初期バージョン規則を確認し、確認できない場合は初期バージョン番号を決定せず停止して利用者判断を求める。公開方式・権限・必要な環境が不足する場合も対象と理由を報告し、リリース完了としない。
    - 完遂判定と最終報告の所有（REQ-114-015）: 一気通貫全体の完遂判定と最終報告は REQ-114 が所有する。REQ-041 の完了扱い・全体報告に係る行は backlog 整理サイクル部分に係るものであり、両者を区別する。
- id: ACT-DESIGN-117
  artifact: design
  operation: update
  target: docs/designs/skills/agentdev-workflow-migrate.md
  target_area: "## 確定事項"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "skills/agentdev-workflow-migrate.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-43"
  content: |
    ## 確定事項

    1. **責務分離の単一所有**: 構成移行は本スキルが単独所有する。install.ps1 は版の記録・比較・旧構造痕跡の検知・migrate 案内のみを持ち、移行処理・互換シムを持たない。通常コマンドも移行処理を持たない
    2. **差分仕様の解決方式**: 適用する差分は references/version-deltas.md を原本とし、観測事実（install.ps1 -Mode check の検知結果と .agentdev/ 配下の実在配置）から選択する。差分の選択は版番号に依存しない（観測事実基準）。対応表にない旧構造は移行せず報告する（推測で対応表を作らない）
    3. **正規構造の参照**: 移行先は references/target-structure.md を原本とする。個別プロジェクトの永続・非永続境界の記述は適用先の .agentdev/README.md が担い、両者の役割を混同しない
    4. **引き継ぎの意味保存**: 移動する情報は内容・処理状態を維持する。ファイルの中身を解釈変換しない
    5. **削除のユーザー確認**: 情報損失を伴う削除（blocked 廃止、完了済み一式の実行記録）はユーザー確認後に実行する。削除しない選択の場合は痕跡が残り、決定論的検証は不成立として扱う
    6. **決定論的検証への接続**: 移行完了の判定は install.ps1 -Mode check の再実行による（版一致・旧痕跡不在・検証合格）。検証不成立を成功として報告しない
    7. **対話操作完結型**: STEP model 対象外。resume point を持たず、中断後の同一要求再実行では .agentdev/ 配下の実在配置の再観測から現状を再構成する
- id: ACT-DESIGN-118
  artifact: design
  operation: update
  target: docs/designs/workflows/delegation-contracts.md
  target_area: "## adversarial-review との委譲契約接続"
  source_items: [AG-015]
  classification:
    change_nature: "contract_change"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/delegation-contracts.md"
    destination_selection_reason: "adversarial-review との委譲契約接続節の契約の所有者を共通 Skill へ更新する。"
    observed_evidence: "adt.ts verify OK: w8b-20"
  content: |
    ## adversarial-review との委譲契約接続

    本節は adversarial-review caller integration（REQ-014）が委譲契約へ接続する際の適用を所有する。
    共通 caller integration 契約の正規所有者は共通配布 Skill `agentdev-adversarial-review` であり（REQ-014-003）、本節は重複定義せず、委譲契約側からの接続のみを規定する。
    REQ-003-011/012 の4状態契約（completed-pr/blocked/failed/delegation-unavailable）は維持し、adversarial-review 由来の結果は第5状態を増やさず既存状態へ折り畳む（REQ-014-012、lifecycle-state-machine Design）。

    ### 委譲種別と副作用境界

    adversarial-review は「委譲種別」の `semantic_review`（書き込み禁止型）として適用する。
    許可操作は `read_files`、`inspect_content`、`return_summary`、`return_evidence`、`return_artifact_body_when_requested` に限定し、`file_write`、`issue_pr_update`、`commit`、`push`、`user_confirmation` を forbidden とする（REQ-014-004）。
    レビュー結果保存用の新規正規 artifact 種別を導入せず、審議結果は呼出元へ中間成果として返却する（REQ-014-005、共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節参照）。

    ### review 経路での parent_decision_required / decision_context 適用

    呼出元は adversarial-review の出力（合意候補、未解決争点、残留リスク、未解決事項）を `parent_decision_required` および `decision_context` を通じて受領する。
    未解決のユーザー判断事項は次のように扱う。

    | 起源 | parent_decision_required の扱い |
    |---|---|
    | case-run 起源 | result enum の `blocked` に折り畳み、停止理由として user-decision-required 分類を付与する |
    | 工程委譲起源（req-define、case-open、case-close 等） | 既存 status（pass/warn/fail/partial）を維持し、`parent_decision_required` へ unresolved 判断事項を列挙する |

    `decision_context` には対象案、合意候補、未解決争点、推奨案と根拠、ユーザーに確定してほしい判断を含める。
    呼出元は accepted finding の反映を自身の責務で行い（REQ-014-006）、adversarial-review へ反映を委譲しない。

    ### case-auto による decision_context の限定的親判断解決（REQ-034-032〜034、DEC-008）

    case-auto は下位 command（case-run インライン実行、工程委譲）から受領した decision_context を bounded parent decision resolution で処理する。
    本節は委譲契約側からの接続のみを規定し、解決範囲、作業仮定の明示要件、停止理由分類の詳細は case-auto Design「bounded parent decision resolution（REQ-034-032〜034、DEC-008）」節が正である。

    **decision_context の消費契約**:

    | 受領形式 | case-auto の消費 |
    |---|---|
    | case-run 起源（result `blocked` + user-decision-required 分類） | decision_context を限定的親判断解決へ入力する。自律解決可能な場合は回答を case-run の再開点（Root Case 指定に基づく経路解決）へ返し、解決不能な場合は停止理由分類「上位合意矛盾」または「新規ユーザー判断事項」でユーザー停止する |
    | 工程委譲起源（既存 status + `parent_decision_required`） | decision_context を限定的親判断解決へ入力する。自律解決可能な場合は回答を当該工程の委譲起点へ返し、解決不能な場合は停止理由分類でユーザー停止する |

    **parent_decision_required の解決拡張**: case-auto は `parent_decision_required` へ列挙された unresolved 判断事項について、現行正規成果物（正規契約）から導出可能なものを自律解決する（REQ-034-032）。
    外部仕様・互換性・データ保持・セキュリティ・対象範囲・受け入れ条件を変更しない可逆的内部詳細は、既存契約で許容された範囲に限り作業仮定と根拠を明示して自走継続できる（REQ-034-033）。

    **回答の返却と継続**: case-auto が decision_context を解決した場合、回答または作業仮定を下位 command へ返し、下位 command は Root Case 指定に基づく経路解決（REQ-006-114）から処理を継続する。
    新規の永続結果型を導入せず、既存の再開機構を再利用する（DEC-008 決定5）。
    状態機械の再開入口の仕様は lifecycle-state-machine Design が正である。

    **非対象（REQ-015-012 維持）**: case-auto は decision_context の解決において raw finding を解釈、採否、候補反映しない。
    各 caller command は自身が所有する候補について finding の意味解釈、採否、候補への反映を維持し（REQ-014-006）、raw finding を case-auto へそのまま渡さない（REQ-034-032、AG-006）。

    ### 呼出失敗時の扱い

    adversarial-review の呼出失敗時（スキル不在、起動異常、timeout 等）は silent skip を禁止し（REQ-014-010）、呼出元は利用不能を報告した上で従来フローと既存 QG/HITL を維持する。
    呼出失敗を delegation_type の `delegation-unavailable` とは別個に扱う場合、呼出元は従来フローへのフォールバックを記録する。

    ### 正規所有者マトリックス参照

    本節と REQ-014-011（正規所有者マトリックス）との間で意味の重複、矛盾を生じない。
    委譲契約の一般概念（委譲時最小契約、委譲種別、制約）は本 Design の既存節が正であり、adversarial-review 固有の適用のみを本節が所有する。
- id: ACT-DESIGN-119
  artifact: design
  operation: update
  target: docs/designs/workflows/phase-driven-collaboration-model.md
  target_area: "## 設計原則"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/phase-driven-collaboration-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-44"
  content: |
    ## 設計原則

    - 採用済み規約と既存の有効な実効規約を優先し、参考案を自動で必須化しない。規約の状態は採用宣言あり、宣言なしで実効運用あり、どちらもなし、宣言があるが読取不能の4状態に分ける。既存規約がある場合はそれを適用し、基準がない場合に限り標準案を未採用候補として示す。読取不能時は判断を留保する。
    - 工程全体の完了をADFが認定しない。工程遷移は利用者判断による独立操作とする。
    - テーマは参照用の検討単位であり、テーマとIssue・成果物を一対一に対応付けない。テーマ一覧はテーマ原本から導出する。
    - テーマ、成果物、必要最小限の識別情報、Git履歴から対応と変更結果を再構成する。独立したテーマ履歴DB、深度採点器、作業分解管理制度を要求しない。
    - 閲覧用の工程全体像を導出し、第二の更新可能な原本として保存しない。
- id: ACT-DESIGN-120
  artifact: design
  operation: update
  target: docs/designs/workflows/phase-driven-collaboration-model.md
  target_area: "## 保存構造と識別"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/phase-driven-collaboration-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-45"
  content: |
    ## 保存構造と識別

    テーマ原本と取組・対象版・現在工程の識別状態は `.agentdev/` 配下の domain state とする。配置は REQ-001/002 の文書体系・配布境界および REQ-009 の導入モデルに従う。保存状態は書込対象の解決、再開、受領済み検討知見の継続に必要な最小情報に限り、進行度・完了率・残作業を記録する恒久台帳を設けない。

    各操作は既存の正規情報から対象の取組、対象版、現在工程を解決する。同一取組の再開では確定済み状態を復元する。別取組へ別版の工程や未決テーマを無条件に継承しない。対象を一意に解決できない場合は正規成果物への変更を保留し、候補と不足を報告する。テーマの追加、具体化、分割、統合、廃止はテーマ初回形成の前後を問わず実行できる。意味のある変更では変更理由と旧新対応を必要な範囲で保持し、実質変更のない再実行では変更報告を増やさない。

    直接採用の採否記録は、工程領域の domain state として契約された保存先（`.agentdev/project/decision-log/`、1採用1ファイル）へ、受領記録と同じ証跡規律（由来と正式な採用根拠の区別、fail-closed、bodyDigest による同一性識別）で保存する。採否記録の様式と機械生成は agentdev-phase-theme-collaboration 配下の決定的処理 script が所有する。

    工程領域の領域契約文書（`.agentdev/project/README.md`）は配布テンプレート（共通原本 src/ 配下）を原本とし、工程領域の保存状態を初めて保存する正規経路（初回テーマ形成、テーマ更新の先行、直接採用による成果物作成等）が非破壊に実体化する。実体化は既存の領域契約文書を上書きせず、工程駆動を使用しないリポジトリを検査失敗扱いとしない。installer の check モードは、工程駆動の使用が検出される場合に限り領域契約文書の存在を確認してよい。
- id: ACT-DESIGN-121
  artifact: design
  operation: update
  target: docs/designs/workflows/phase-driven-collaboration-model.md
  target_area: "## 正規成果物への形成と全体像"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/phase-driven-collaboration-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-46"
  content: |
    ## 正規成果物への形成と全体像

    採用済みの内容は、現在の正規成果物との照合により、既存の有効な正規成果物への意味のある増分または正規成果物の新規作成として反映する。入力は外部検討の戻り入力のうち採用された内容と、利用者が直接提示し明示的に採用・反映を指示した内容の双方であり、採用根拠の規律は既存のとおり利用者の明示判断または有効な正規決定に限定する。外部戻り入力が存在しない場合、その受領を必須条件とせず、架空の受領記録も作らない。

    工程全体像は、その時点で有効な工程全体の正規成果物群から採用済み事項、必要な上流前提、未決事項を区別して導出する。閲覧用出力を第二の原本として管理しない。次工程の初回テーマ形成では既知の必須事項を欠落させず、新しい参考候補と区別し、成果物構成や粗い検討作業の参考案も提示できる。候補を要求や工程完了判断へ自動昇格しない。別セッションではADFが受領済みの知見を正規情報から再取得し、未受領の外部検討内容を復元したと主張しない。
- id: ACT-DESIGN-122
  artifact: design
  operation: update
  target: docs/designs/workflows/phase-driven-collaboration-model.md
  target_area: "## テーマと採用状態の整合"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/phase-driven-collaboration-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-47"
  content: |
    ## テーマと採用状態の整合

    検討テーマは参照用の検討単位としての表現力を保持し、正式な要求の第二の原本としない。テーマに実現手段・数値条件・技術候補が記載されていても、有効な採用根拠がない場合は正式な採用済み要求として扱わない。

    テーマ内に正式な採用を示す主張がある場合、その対象内容が有効な利用者判断または正規決定によって裏付けられることを照合してから扱う。参照先が存在することだけを根拠に採用を認定しない。根拠が不足する場合は正式採用の主張を維持せず、確認不足または候補であることを示す。

    テーマと正規成果物で同一の判断対象の採用状態が異なる場合は不整合を検出し、根拠に基づいて是正または未確認として扱う。テーマの記述だけを根拠に正規成果物の採用状態を書き換えない。利用者の採用判断の成立と正規成果物への反映の完了は区別し、反映が未完了の間は正式な成果物反映まで完了したと扱わない。

    語句検出や参照先の存在確認で採用状態の意味的な整合まで証明したと扱わない。形式的な根拠参照の不足だけを理由に、正式採用を主張していない通常の参考テーマを一律に無効にしない。全テーマへの個別の根拠参照の義務付けと合意を示す語句の全面禁止は行わない。
- id: ACT-DESIGN-123
  artifact: design
  operation: update
  target: docs/designs/workflows/phase-driven-collaboration-model.md
  target_area: "## 実行主体と責務境界"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/phase-driven-collaboration-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-48"
  content: |
    ## 実行主体と責務境界

    テーマ形成・更新、成果物反映の公開操作とWorkflow Skill群は個別の責務に分ける。テーマ原本の管理と外部検討の持出し・戻り受理はCapability Skillが所有する。各公開コマンド、Workflow Skill、Capability Skill、adapter、subagent、harness の具体的な分担は各成果物の設計時に定める。

    保存・確定経路の所有境界は変更駆動では case-ready / case-revise が所有する。工程駆動ルートの経路別所有境界とDesignのdraftからacceptedへの昇格は、standard-lifecycle の工程駆動対応行（REQ-111、phase-transition-and-coexistence-model 参照）および phase-transition-and-coexistence-model「双経路併存と移行」節の処遇記録と整合させる。本 Design はその境界を再定義しない。出所: 一時成果物 RU-0002 は case-ready 成功後に削除済みであり、出所記録は DEC-057/058 承認記録に残る。

    工程駆動ルートでは、phase-artifacts-update が採用済み内容の保存（既存成果物への増分更新と正規成果物の初回作成）を統括し、REQ・Decision・Design の作成・更新処理は各成果物の既存管理スキル（agentdev-req-file-manager、agentdev-decision-file-manager、agentdev-design-file-manager）へ委譲する。採番、配置、既存成果物との照合、文書形式、関連参照、インデックス更新、状態管理は各管理スキルの既存規則に従い、成果物の種類ごとに必要性を判断して初回作成を理由に一律に作成しない。初回作成にも部分反映・失敗時報告・再投入の既存規律を適用する。これに対し確定（Design の draft から accepted への昇格、Decision の状態遷移）の権限と経路は変更駆動・工程駆動のいずれでも既存のまま変更しない。前段の保存・確定経路の所有境界は変更駆動側の記述であり、工程駆動側の保存実行はこの境界を再定義しない。
- id: ACT-DESIGN-124
  artifact: design
  operation: update
  target: docs/designs/workflows/phase-transition-and-coexistence-model.md
  target_area: "## 工程遷移"
  source_items: [AG-018, AG-016]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/phase-transition-and-coexistence-model.md"
    destination_selection_reason: "遷移記録に対象取組と対象版の識別を追加し (AG-018)、用語を置換する。"
    observed_evidence: "adt.ts verify OK: m-08"
  content: |
    ## 工程遷移

    工程の完了・遷移は利用者が判断する。遷移操作は確定した工程関係と既知義務を次工程へ渡し、前工程を完了済みの過去工程として一回だけ記録する。利用者が取消した場合は現在工程を維持する。工程の解決不能、永続化失敗、中断後の再実行では成立済みの状態を正規記録から復元し、未成立の技術処理を成功として扱わない。

    採用済み工程関係に後続工程がない場合は終端として扱う。後続が1件なら一意に選び、複数件なら利用者の選択を求める。複数の前置工程がある場合は既知義務と未確認範囲を保持して引き継ぐ。遷移後の初回テーマ形成は遷移成立と独立させる。

    採用済み工程関係に後続工程がない終端の遷移は、架空の後続工程を作らない記録形式で遷移記録へ保存する。終端の記録形式（後続不在を表す toPhase の表現を含む）は phase-transition 配下の決定的処理 script が所有する schema が定め、保存された記録から終端であることを再構成できる。

    終端の遷移後、当該工程の工程駆動の保存状態（テーマ原本、識別状態、遷移記録）は参照専用として保持する。参照専用の保持は、完了済み過去工程の正規改訂（REQ-111-008）と変更駆動経路による作業を妨げない。テーマ原本のテーマ状態（active、merged、deprecated）に完了状態を追加せず、テーマの消化をもって工程の完了を記録・証明しない。

    遷移記録の保存は、記録に対象取組と対象版（targetVersion）を必須で識別させ、同一識別キーで遷移の意味内容（対象取組・対象版を含む対象範囲・遷移元・遷移先）が一致する要求のみを既存の成立済み遷移の復元（duplicate）として扱う。復元の照合で列挙する既存記録は対象版を含めて絞り込み、対象版が異なる記録を同一遷移の復元対象に混入させない。いずれかが異なる要求は同一の成立済み遷移として復元せず、成立済み遷移の記録を上書き・置換せず、不一致を報告して記録を保存しない（fail-closed）。記録ファイル名は識別キーから決定的に生成されるため、同一キーの異内容を別記録として保存すると既存記録の上書き消失を招く。記録時刻（recordedAt）は記録メタデータであり、同一遷移の正当な再実行でも一致しないため内容照合の対象に含めない。内容同一性照合の規律は外部戻り入力の受理（agentdev-phase-theme-collaboration の receive）で実証済みの「同一断定禁止・fail-closed」規律を、固定フィールド構造（key、scope、targetVersion、fromPhase、toPhase、recordedAt）にはフィールド値直接比較として転写して適用する。

    遷移記録領域または既存記録の読取が技術的に失敗する場合（記録領域の列挙・読取が存在確認不能に失敗する場合を含む）は記録不在として扱わず、確認不能（error）として報告し、確認不能な既存状態の上へ遷移記録を保存しない。記録領域自体の不存在のみを記録不在として扱う。既存記録ファイルの読取失敗・JSON 破損・schema 違反を error として扱う既存契約は維持する。

    遷移後の現在工程の特定・再開は、遷移記録と現在工程の識別状態（identity）を照合し、矛盾を検出した場合は遷移記録に依存する操作を保留して矛盾を報告する。次工程の初回テーマ形成が未実施・失敗でも、別セッション再開でも、成立済み遷移と既知義務は遷移記録から再取得する。

    工程遷移の引渡しは、採用済み事項・上流の制約・未決事項・参考候補を区分して引き渡し、遷移先の次工程で各区分を区別して再取得できる。前置工程が複数ある場合は各前置工程の区分を欠落なく統合する。参考候補を正式な採用済み要求へ変換せず、未決事項を自動解消せず、別取組・別版の情報を区分外へ混入させない。
- id: ACT-DESIGN-125
  artifact: design
  operation: update
  target: docs/designs/workflows/references/execution-unit-construction.md
  target_area: "## Wave 構成のトポロジカルレベル割当"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/references/execution-unit-construction.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-70"
  content: |
    ## Wave 構成のトポロジカルレベル割当

    Epic 内の Wave 割当は、子 Issue 間の意味的依存 DAG（必須依存のみを辺とする）からの決定的導出とする（DEC-075、REQ-061-047）。手順は次のとおり。

    1. 各子 Issue の Wave 番号を、前提列 DAG における最長経路深さ（自身を始点とし前提辺を遡る経路の最大辺数）として計算する。必須依存エッジを持たない子 Issue の深さは 0 である
    2. 同一深さの子 Issue を同一 Wave に割り当てる。依存エッジが存在しない子 Issue 集合はすべて Wave 1 に割り当てられる（単一 Wave 前提。依存 0 件なら Wave 数 1）
    3. 依存サイクルを検出した場合は構成不備として停止する（Wave 割当を行わない）

    過剰な Wave 分割の禁止: 辺を保存しながらレベルを超えて分割する構成（同一最長経路深さの子 Issue を別 Wave へ割り当てる構成、主題的近さ・ファイル重複・マージ順序の望ましさを理由とした分割）は最小性違反として構成検証（case-ready Workflow Skill の構成検証。REQ-061-048）で fail-closed 拒否する。Wave 構成判断（並列可否の意味判断）はこの導出結果の確認であり、導入する判断基準に主題的グルーピングを含めない。
- id: ACT-DESIGN-126
  artifact: design
  operation: update
  target: docs/designs/workflows/standard-lifecycle.md
  target_area: "## Wave、意味的依存、実行並列上限、競合情報の一意定義（REQ-103-015）"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/standard-lifecycle.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-71"
  content: |
    ## Wave、意味的依存、実行並列上限、競合情報の一意定義（REQ-103-015）

    4 概念を混同しない。各概念の正規責務と決定方法は次のとおり一意である。

    | 概念 | 定義 | 正規責務の所有 | 決定方法 |
    |---|---|---|---|
    | Wave | Epic 内の依存関係と並列実行可能性を表す実行スケジューリング単位 | Epic の実行構成表（一つの表）が所有 | 意味的依存 DAG からのトポロジカルレベル割当（決定的導出。最小性成立: 同一深さ同一 Wave） |
    | 意味的依存 | 子 Issue 間の成立順序の依存（必須依存のみを辺とする DAG） | Epic の実行構成表が所有 | 意味的依存関係の確定は判断（確定権限に従う）、確定後の依存グラフ・循環検出・Wave 構成導出は決定的処理（REQ-096-016） |
    | 実行並列上限 | 同時に active にできる Issue task 数の論理上限 | ADF 契約（数値の所有は case-auto Design。DEC-075、DEC-051） | 構成判断（確定済み契約からの導出）。harness の同時起動制限は adapter・実装制約であり論理上限の根拠としない |
    | 競合情報 | Wave 割当時の依存ヒント交差の決定的比較結果（重複許容・衝突リスクの情報） | Epic の実行構成確定時に生成し、case-run へ引き渡す | 交差検出は決定的比較。衝突時の解消判断（該当ファイルの最新取得・直列化・rebase）は実行担当の委譲された裁量 |

    Wave 状態は保存せず Wave 内子Issue 状態から導出する（lifecycle-state-machine）。実行並列上限と Wave は別概念であり、並列上限は Wave 内実行と横断補充の両方に適用される実行安全境界である。競合情報は依存ヒント粒度の粗さに由来する実行・統合時のリスク情報であり、Wave 割当や依存関係の定義そのものではない。
- id: ACT-DESIGN-127
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## Workflow Skill 責務"
  source_items: [AG-007, AG-017]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "Workflow Skill が業務契約を正規所有することを規定し、型分類表へ migrate を追加し、DEC-041 の参照付け替えを含む。"
    observed_evidence: "adt.ts verify OK: wsm-02"
  content: |
    ## Workflow Skill 責務

    workflow 実装本体。
    SKILL.md = control plane（STEP transition・STEP間参照）、STEP = resume point 単位。
    1:1 または 1:N で Command に対応する。
    1:N 分割基準: 制御構造に実質差異がある場合に分割評価。
    operation 差だけの不必要分割は回避。

    Workflow Skill は workflow STEP を所有し、特定 Command の制御構造を持つ（REQ-002-002）。
    公開操作に対応する Workflow Skill は、当該公開操作の業務契約（入出力契約、利用者から見える重大な副作用・確認境界）を正規所有する（REQ-002-001）。
    対応する Command からの起動と直接起動のいずれでも同一の業務契約が適用される。

    ### Workflow 型分類と標準構成（STEP model 対象型と対象外型）

    Workflow Skill は STEP model の適用有無により次の4型に分類される（REQ-027-003）。

    | 型 | 対象 | STEP model | resume point / export / import |
    |---|---|---|---|
    | 標準型 | req-define、case-open、case-ready、case-revise、case-run、case-close、case-auto、intake-promote、learning-promote、backlog-review、backlog-auto、inspect-promote | 対象 | 持つ（DEC-011） |
    | capture-only 型 | third-party-sync | 対象外 | 持たない。工程は逐次実行し、中断時は先頭から再実行する。intake capture 前段処理は intake-promote 内部 workflow の入力経路であり、単独 command としては存在しない |
    | read-only-diagnostic 型 | inspect-docs、inspect-skills | 対象外 | 持たない。工程一覧のラベルは順序ラベルであり、中断時は先頭から再実行する |
    | 対話操作完結型 | issue、migrate | 対象外 | 持たない。各操作が1完結単位であり、追跡Issue自体が durable state（管理単位・永続状態）であるため、中断時は同一指示から再実行して現在状態を再構成できる。migrate の移行操作は1完結単位であり、移行の実態（.agentdev/ 配下の配置）が durable state であるため、中断後の同一要求再実行では実在配置の再観測から現状を再構成する |

    read-only-diagnostic 型の SKILL.md は次の標準セクション構成を持つ。

    1. 型判定節（read-only-diagnostic 型である旨と、STEP model 対象外である旨の宣言）
    2. 工程一覧（STEP ラベルは順序ラベルであり resume point ではない旨の宣言を伴う）
    3. 冪等性の根拠（診断が読み取りと検出事項ファイル生成のみの副作用であり、中断時は先頭から再実行できる根拠）
    4. 終了条件（termination）

    capture-only 型も同様に型判定節と工程一覧を持ち、保存専用 workflow であることを宣言する。
    対話操作完結型も同様に型判定節と工程一覧を持ち、対話操作完結型（STEP model 対象外）であることを宣言する。

    ### 1:N 分割基準の適用実例（case-run）

    case-run は単一 Issue 実行へ収斂しており、Wave 実行制御（Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動）は case-auto の orchestration stage 3 が単一所有する（REQ-031-015、DEC-075）。


    1:N 分割基準自体（制御構造の実質差異による分離）は維持され、本節は実例の記述を上記へ差し替えたものである。

    ### workflow skill 本文における内蔵ツール使用規律（RU-0162）

    各 workflow skill の本文と references は、ファイル検索・内容検索・ディレクトリ列挙を bash 内蔵コマンド（grep、ls 等）で実行する指示を標準手順として含めず、実行基盤の内蔵ツール（ファイル検索、内容検索、読み取り）の使用を明記する。bash 実行が本来必要な処理（script 呼び出し、git 操作等）は本規律の対象外とする。機械工程の script 呼び出し契約（各 command Design の RU-0162 節）への移行後も、残余の探索・読取手順に本規律を適用する。
- id: ACT-DESIGN-128
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## Command 責務"
  source_items: [AG-007]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "Command の正規所有を入口・引数の受渡し・委譲宣言へ限定する。"
    observed_evidence: "adt.ts verify OK: w4-01"
  content: |
    ## Command 責務

    Command は利用者向け入口、引数の受渡し、Workflow Skill への委譲宣言を正規所有する。入出力契約（入力契約・最終出力）、
    利用者から見える重大な副作用・確認境界は正規所有せず、対応する公開 Workflow Skill が正規所有する
    （REQ-002-001）。workflow の工程一覧、STEP、内部順序、公開順序の要約を正規所有しない。

    - Command が記述するもの: 入口と引数の受渡し、Workflow Skill への委譲宣言
    - Command が記述しないもの: 入力契約、最終出力、利用者から見える重大な副作用・確認境界（公開 Workflow Skill が
      正規所有する。Command 単体では契約の全文を確認できない）、工程表、STEP 一覧、公開順序の要約、
      Workflow Skill の内部構造（reference パス、STEP 識別子）、型由来の標準契約（継承により省略）、実装手順
    - Command は Workflow Skill 名レベルで委譲し、内部 STEP・reference パスへ依存しない（REQ-002-017 維持）
- id: ACT-DESIGN-129
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## soft guard の二層様式"
  source_items: [AG-008]
  classification:
    change_nature: "contract_change"
    req_impact: "yes"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "soft guard の適用対象を公開性で区分する。"
    observed_evidence: "adt.ts verify OK: w4-03"
  content: |
    ## soft guard の二層様式

    Workflow Skill の単独起動防止（soft guard）は OpenCode 1.18.15 が skill 直接起動を機械的に防止できないため、宣言による様式で担保する。
    guard の適用対象は Workflow Skill の公開性で区分する（REQ-002-001、REQ-027-002）。
    公開操作に対応する 9 公開 Workflow Skill（req-define、case-auto、phase-tasks-create、phase-tasks-update、phase-artifacts-update、phase-review、phase-transition、backlog-auto、migrate）は soft guard を持たず、直接起動できる。公開操作の集合の正は正規参照表（src/common/commands/agentdev/README.md）である。
    内部 lifecycle 5 Workflow Skill（case-open、case-ready、case-revise、case-run、case-close）と backlog 駆動 5 Workflow Skill（backlog-review、intake-promote、learning-promote、inspect-docs、inspect-promote）は単独起動防止の soft guard を維持する。
    guard を維持する Workflow Skill の実効層は次のとおりである。

    | 層 | 実装 | guard 維持 Workflow Skill（10）での実装有無 |
    |---|---|---|
    | Skill 層 | Workflow Skill description の DO NOT USE FOR に置く簡潔なトリガー項（「単独起動（対応する /agentdev/* コマンド経由で利用すること）」） | guard 維持対象の 10 Workflow Skill で実装（実効の主層） |
    | Command 層 | command 定義本文 workflow 節の soft guard 宣言節（grep 可能な `soft guard` マーカー） | guard 維持対象の 10 Workflow Skill は case-auto または backlog-auto が駆動する内部 workflow であり、対応する command 定義本文を持たない。Skill 層のみで実効する |

    マーカー語、内部 ID、運用規則の散文は description に置かない。

    command 定義本文に宣言節を持たない構成でも Skill 層の DO NOT USE FOR トリガーにより soft guard は実効する。
    Command Design の delegated responsibility 記述は、当該 command の実効層構成（二層または Skill 層のみ）を反映する。
- id: ACT-DESIGN-130
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## 目的"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-72"
  content: |
    ## 目的

    Command / Workflow Skill / Capability Skill の責務、依存方向、1:N分割基準、配置契約を定義する。
    DEC-076（責務3層分化と1:N分割原則）の実装詳細を正規所有する。
    本 Design は REQ-027-001 に基づき Capability Skill model（定義・配置・参照契約・1:N分割基準・依存方向）の正規所有者となる。
    REQ-027 は境界宣言のみを持ち、本節が詳細実装を正規所有する。
- id: ACT-DESIGN-131
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## Capability Skill 責務"
  source_items: [AG-017, AG-007]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替え (AG-007 の Q7(a) に沿う内容の修正を含む)。"
    observed_evidence: "adt.ts verify OK: w6d-74"
  content: |
    ## Capability Skill 責務

    複数workflow で共通する能力を一次情報として所有する。
    workflow 固有STEP から横断抽出し、workflow 制御構造を持たない（REQ-002-003、REQ-027-001、DEC-076）。

    Capability Skill は workflow STEP を所有しない。
    各 Workflow Skill が所有する STEP から名レベルで参照される宣言的定義と判断基準を提供する。決定的処理は script / Custom Tool として公開され、参照される（DEC-073）。

    ### Capability Skill の判定基準

    ある skill が以下の3要件を全て満たす場合、Capability Skill として分類する。

    1. **workflow STEP 非所有**: workflow の STEP transition、resume point、control plane を所有しない
    2. **複数 workflow からの参照**: 2つ以上の Workflow Skill から参照される、または参照予定である
    3. **workflow 制御構造からの分離**: workflow 制御（STEP 順序、分岐、停止条件）から独立して記述できる能力である

    要件 1 は Workflow Skill との区別（REQ-002-018）を担保する。
    要件 2 は1Workflow で完結する能力を Workflow Skill 内 `references/` 配下へ配置する基準との区別を担保する。
    要件 3 は workflow 制御と混在しない単一責務境界を担保する。
    要件 3 への照合にあたり、当該能力が閉じた意味評価・開いた推論として所有すべき判断（判断方法3分類の正典: DEC-048、foundations/responsibility-boundaries Design「v4 責務分類語彙の後継」節）のいずれにも該当しない場合、その能力は決定的処理側（script / Custom Tool）または知識提供層（[../foundations/responsibility-boundaries.md](../foundations/responsibility-boundaries.md)）への配置を検討する（新要件は設けない。語彙の正典は DEC-048 と同 Design「v4 責務分類語彙の後継」節が所有する）。

    ### Capability Skill の配置と命名

    - **配置**: `src/common/skills/agentdev-*/` 配下（REQ-002-008、REQ-002-019）
    - **原本と投影**: 原本は `src/common/skills/`、実行時投影先はスキルの入口投影 `.agents/skills/`（OpenCode の接続投影は `.opencode/`。REQ-002-007。配備形態の正は DEC-049）
    - **命名**: `agentdev-{機能領域名}` 形式を推奨する。`agentdev-workflow-*` プレフィックスは Capability Skill にも残存する（後述「workflow-* プレフィックスを持つ Capability Skill 的スキル」）。Workflow/Capability 区別は命名ではなく本節の判定基準に基づく。新規作成は機能領域名（`req-*`、`spec-*`、`intake-*`、`learning-*`、`git-*`、`gh-*`、`quality-gates` 等）を推奨する

    ### Capability Skill の参照契約（過剰共通 reference 化の回避）

    Workflow Skill は Capability Skill を**名レベルで参照**する（REQ-002-017）。
    Capability Skill の内部構造（`references/` 配下のファイル、`scripts/` 配下、protocol 名、Step 名、Section 名、見出し名）へ**直接依存しない**。

    この制約は、workflow 固有STEP が過剰に共通 reference を import することを回避する（REQ-027-001）。
    workflow 側は Capability Skill 名とその用途のみを知り、Capability Skill 内部の再構成は Capability Skill 側へ委ねる。

    許容される参照:

    - Capability Skill 名（`agentdev-req-file-manager` 等）と USE FOR に基づく起動
    - Capability Skill の公開操作契約（入力、出力、停止条件）の参照

    禁止される参照:

    - Capability Skill の `references/*.md` 内部パスへの直接依存
    - Capability Skill 内部の見出し、セクション、テーブル名への直接依存
    - Capability Skill 間の内部構造結合（Capability Skill 間も名レベル参照）

    Workflow Skill は主要 Capability Skill 連携セクション（`## 主要 Capability Skill 連携` 等）を通じて参照先 Capability Skill 名とその用途を公開する。
    このセクションは名レベル参照契約の履行証拠となる。

    ### Capability Skill 間の依存

    Capability Skill 同士の依存も名レベル参照とし、循環依存を禁止する。
    複数 Capability Skill を協調させる workflow は Workflow Skill 側が制御する。
    Capability Skill は他 Capability Skill を直接呼び出さず、呼出元 Workflow Skill が協調順序を決定する。
- id: ACT-DESIGN-132
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## 実行時 SKILL 本文と条件付き参照"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-50"
  content: |
    ## 実行時 SKILL 本文と条件付き参照

    対象の本文は入口判定、必須ステップ順序、禁止事項、ゲート条件、詳細参照の発火条件とリンクを保持する。例外処理、復旧、稀なエッジケース、詳細例とテンプレートは、対応する `references/` に置き、該当時だけ読む。通常経路の一括読込や参照先への規範の置き忘れを生じさせない。

    `lint_skills` は frontmatter と分離した本文の UTF-8 バイト数を検査し、目安の上端 10 KB を超える場合を本文予算の警告として示す。既存の description の個別・集約予算と警告契約を変更せず、この警告を新たな工程停止条件にしない。原本と投影は現在の同期方式を維持する。全配布 `SKILL.md`（本文 10 KB 超および 200 行超の対象）に対し、公開節名（B2-1・B2-2）および必須規範を保持したまま `references/` へ詳細手順・長大表を分離する（REQ-125-013）。
- id: ACT-DESIGN-133
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## 反復規則の共通参照化と参照形式（B2-1・B2-2）"
  source_items: [AG-016]
  classification:
    change_nature: "terminology_alignment"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "AG-016 の対応表による用語置換 (正規成果物内)。"
    observed_evidence: "adt.ts verify OK: w9-51"
  content: |
    ## 反復規則の共通参照化と参照形式（B2-1・B2-2）

    - 同一規則の文言が複数の command・Workflow Skill・Capability Skill に反復して配置される場合、規則本文の原本を1箇所へ集約できる。集約先は既存の公開契約面（対象ファイル群が参照可能な既存 Capability Skill の公開契約、または既存の共通参照文書）とし、新規の公開コマンド・正規成果物・管理機構を新設しない
    - 集約は名レベル参照契約（REQ-002-017、REQ-027-001）と両立する形式で行う。各ファイルは対象範囲と呼出条件と原本への名レベル参照のみを保持し、原本側の skill 内部構造（references 内部パス、見出し、Section 名）へ直接依存しない。原本の配置変更は公開契約の変更として扱う
    - 集約対象は反復実体（同一規則の文言複製）に限定し、各工程固有の対象範囲・呼出条件は各ファイルに残す。集約前後で各工程の報告・出力に含まれる要素が同一であることを対比で証明する
    - 集約後の参照経路は静的に機械確認する（Command→SKILL.md→references の連鎖）。参照形態が異なる場合は形態ごとに代表的な実行経路を展開して適用を検証し、全経路の通し試験は要求しない
    - 配布後の環境で原本が参照先として実際に読み込めること（相対パス解決・配布対象への同梱）を検証する
    - 障害対応知識（文字コード破壊・実行形態差等）は docs/knowledge/ を参照先とする条件付き参照へ整理でき、例外回復の規則は必要なときだけ参照される構造にできる。通常工程の常時手順が縮小しても障害時の回復手順へ到達できることを維持する
    - B2-1 の集約先選定と節構成の確定（Epic #4026）: 共通報告・Decision・自律確定規則の原本を lifecycle skill（agentdev-workflow-lifecycle）SKILL.md の「共通報告・Decision・自律確定規約（反復規則の単一原本）」節へ集約し、小節4種（完了報告の必須要素 / decision 成果物の役割と基準の優先度への参照 / promote 系操作の自律確定と HITL 境界 / inspect-* コマンド選択 routing）の節構成を確定した。節名は名レベル参照の識別子として使用する公開契約面であり、配置変更は公開契約の変更として扱う
    - B2-2 の集約先選定と節構成の確定（Epic #4026）: 文章品質・書込み規則の原本を同一 SKILL.md の「文章品質・書込み規約（反復規則の単一原本）」節へ集約し、小節2種（書込み guard の拒否対象・許可対象と拒否後の回復 / 障害対応知識の条件付き参照）の節構成と集約先選定を確定した。7工程拡張 rules は節名を名レベル参照の識別子として使用する
    - 書込み guard 3種の拒否対象・許可対象は、原本節の表形式で検出器の実効範囲と一致する運用契約として規定する（B2-2）。guard の lib 実装は検出対象と代表例で文面と一致させ、実装詳細の Design 反映を要求しない
- id: ACT-DESIGN-134
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## 決定論的処理との責務接続（DEC-036）"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替えと見出し改名。"
    observed_evidence: "見出し改名 (組立スクリプトの検証対象外)。"
  content: |
    ## 決定論的処理との責務接続（DEC-073）

    Command / Workflow Skill / Capability Skill の3層構造（DEC-076）を維持したまま、決定的処理を次の責務分離で接続する（DEC-073、REQ-002-035）。意味判断 Skill と決定的処理 code の分類基準（判断方法3分類）の語彙正典は DEC-048 と [../foundations/responsibility-boundaries.md](../foundations/responsibility-boundaries.md)「v4 責務分類語彙の後継」節が所有し、本節は再掲しない。

    | 層 | 責務 |
    |---|---|
    | Command | 利用者向け入口、公開契約（入出力、ガードレール）、Workflow Skill への委譲 |
    | Workflow Skill | 処理手順、分岐、停止条件、処理手順上の状態遷移（STEP model） |
    | Capability Skill | 複数の処理手順で共通する判断基準・能力（宣言的ルール、分類基準） |
    | 決定論的処理 | 規則に基づき一意に判定・変換できるテスト可能な処理（採番、整合性検査、見出し検索等） |

    - Capability Skill は決定論的処理の公開操作契約を参照できる（例: `agentdev-artifact-validation` の公開検証契約、`agentdev-req-file-manager` の採番スクリプト）。決定的処理の実体は script / Custom Tool として公開・参照され、workflow の処理順序、分岐、停止条件の移管は行わず、それらは Workflow Skill が所有したまま参照する。
    - 決定論的処理は既存の script 種別（決定的でテスト可能な実行ロジック、`scripts/` 配下の TypeScript、I/O 契約: argv/stdin → stdout JSON）へ接続し、新たな層や成果物種別を導入しない。決定論的に処理できる事項を理由なく LLM の推論だけへ委ねない（REQ-002-035）。
- id: ACT-DESIGN-135
  artifact: design
  operation: update
  target: docs/designs/workflows/workflow-skill-model.md
  target_area: "## Capability Skill 横断抽出（DEC-010 Inventory に基づく）"
  source_items: [AG-017]
  classification:
    change_nature: "link_update"
    req_impact: "no"
    target_stakeholder: "agent-dev-flow developers"
    user_visible_change: "no"
    canonical_owner: "workflows/workflow-skill-model.md"
    destination_selection_reason: "AG-017 の Decision 廃止に伴う参照付け替えと見出し改名。"
    observed_evidence: "見出し改名 (組立スクリプトの検証対象外)。"
  content: |
    ## Capability Skill 横断抽出（DEC-076 Inventory に基づく）

    DEC-076 の Workflow Architecture Inventory が Capability Skill 横断抽出候補を裏付ける（AG-001）。
    本節は候補の分類と既存 Capability Skill との対応を正規所有する。

    ### 共通 Capability 領域と既存 Capability Skill

    複数 workflow 共通能力は既存 Capability Skill として既に集約されている領域が大半である。
    新規 Capability Skill 抽出を検討する前に、既存 Capability Skill の再利用を優先する。

    | 共通領域 | 既存 Capability Skill | 利用 Workflow Skill |
    |---|---|---|
    | git worktree 並列実行安全ステージング | `agentdev-git-worktree` | case-open、case-close、case-auto、case-run |
    | project extension 読込（5セクション、fail-open） | `agentdev-project-extensions` | 全 Workflow Skill |
    | commit message 規約 | `agentdev-conventional-commits` | case-close、case-run を含む全 commit 発行 workflow |
    | REQ/Decision ファイル管理 | `agentdev-req-file-manager`、`agentdev-decision-file-manager` | case-open、case-close（RU 削除、Form Zero）、req-define、case-ready、case-revise（Definition 保存内部責務） |
    | Design ファイル管理 | `agentdev-design-file-manager` | case-close（Design status 昇格）、case-ready、case-revise（Design 保存内部責務） |
    | 決定的検証スクリプト | `agentdev-artifact-validation` | Definition 保存 / Design 保存内部責務、inspect-docs を含む品質検証 workflow |
    | GitHub I/O（Issue/PR 操作） | Custom Tool `agentdev_gh`（Tool 操作契約。Capability Skill ではなく、正規 Design は responsibilities/custom-tool-contracts.md） | 全 GitHub 操作を行う workflow |
    | Issue 操作の安全手続き | `agentdev-issue-management` | case-open、case-ready、case-revise、case-close |
    | Epic 進捗・Wave 構成 | `agentdev-epic-tracker` | case-open、case-close、case-auto |
    | 品質ゲート | `agentdev-quality-gates` | case-open（QG-2）、case-close（QG-4）、req-define |
    | Capture 境界・学び検知 | `agentdev-intake-pipeline`、`agentdev-learning-capture`、`agentdev-learning-pipeline` | case-close、case-auto、intake-from-github、intake-promote |
    | 対論型レビュー | `agentdev-adversarial-review` | req-define、inspect-promote、intake-promote、learning-promote、backlog-review、case-open、case-run adapter 委譲内（7呼出元）。case-auto は停止伝播のみ受領 |
    | case-run 外部実行 adapter | `agentdev-case-run-execution-adapter` | case-run、case-auto |

    ### workflow-* プレフィックスを持つ Capability Skill 的スキル

    以下のスキルは `agentdev-workflow-*` プレフィックスを持つが、実態は Capability Skill の判定基準（workflow STEP 非所有、複数 workflow からの参照、workflow 制御構造からの分離）を満たす。
    各スキルは本文で「本スキル自身は workflow STEP を所有せず、各 command の Workflow Skill が所有する STEP から参照される」と宣言する。
    現行のスキル名を維持し、Capability Skill として運用する。

    | スキル | 提供能力 | 参照元 Workflow Skill |
    |---|---|---|
    | `agentdev-workflow-lifecycle` | work_type/scale 判定、SSoT 遷移、上位引き継ぎ停止判定 | req-define、case-open、case-run、case-close、case-auto |
    | `agentdev-workflow-routing` | review NG 時の次コマンド推論、拒否タイプ分類 | case-run、case-revise |
    | `agentdev-workflow-orchestration` | case-run 状態機械、自律修正ループ、Capture 境界、Subagent 委譲プロトコル | case-run、case-close、case-auto |
    | `agentdev-workflow-templates` | Issue/PR/comment template 選定とセクション規約 | case-open、case-ready、case-revise、case-close |

conflict_resolutions:
  - id: CR-001
    category: spec_ambiguity
    description: |
      .agents/skills/ を全 4 エージェントの共通配置に統一すると、現行の「Codex と Antigravity の両方を外したら共有配置を除去」(multi-host-canonical-model.md:46、REQ-099-039) の適用先が定まらない。
    options:
      - 選択推定の材料を .opencode/ の残留と .agents/agentdev/senpi の存在に求め、.agents/skills は選択が空でない限り残す。
      - .agents/skills を選択されたホスト単位で残し、接続投影は Codex と Antigravity の選択に連動させる。
      - .agents/skills を各ホスト接続領域の下へ移し、選択推定の材料を .agents/skills の存在へ変える。
    agreed_option_index: 1
    user_decision_basis: Q1(a) と Q2(a) (2026-11-29 17:35 の利用者の回答)。
    affected_files:
      - docs/designs/foundations/multi-host-canonical-model.md
      - docs/requirements/REQ-099.md
      - docs/requirements/REQ-009.md
  - id: CR-002
    category: spec_ambiguity
    description: |
      distribution-boundary.md:169 が専用 ZIP (package-release-archive.ps1) を公開前検査の呼び出し点として固定しており、専用 ZIP の廃止 (RU-0310) と矛盾する。
    options:
      - 廃止後の公開前検査は行わず、thin な pre-push ゲートと REQ-114-018 の全試験で保証する。DEC-014 の決定 4 と 7 は撤回する。
      - tag のツリーと等価な release projection を新設し、release_publish の前に検査する。DEC-014 の決定 4 と 7 は撤回しない。
      - GitHub の自動生成アーカイブを検査対象と同一視して解消する。
    agreed_option_index: 2
    user_decision_basis: Q4(b) (DEC-014 の決定 4 と 7、RU-0310 の「検証能力を失わずに簡素化する」による監督の推奨を利用者が選択)。
    affected_files:
      - docs/designs/integrity/distribution-boundary.md
      - docs/requirements/REQ-009.md
      - docs/requirements/REQ-099.md
      - docs/requirements/REQ-050.md
  - id: CR-003
    category: spec_ambiguity
    description: |
      numbering-policy.md:39-43 の「現行ファイル群の最大番号 + 1」と、同 :48-51 と REQ-001-013 の廃止識別子の再利用禁止が矛盾する (最大番号の定義が削除された事例で再利用が起こる)。
    options:
      - 採番対象集合を現行の実定義と、到達可能な履歴上の使用済み番号 (git log --all 相当) とする。reflog や tombstone は使わない。
      - tombstone ファイル (採番台帳) を新設して管理する。
      - reflog を含めて採番する。
    agreed_option_index: 1
    user_decision_basis: Q5(a) と Q6(b) (同一の規則を REQ / DEC / IR の 3 種別に一律適用)。
    affected_files:
      - docs/designs/foundations/numbering-policy.md
  - id: CR-004
    category: scope_interpretation
    description: |
      Command 正規所有の入出力契約・確認境界 (REQ-002-001、DEC-010、workflow-skill-model.md) と、公開 9 操作の業務契約を Workflow Skill へ集約して直接起動を許容する要請 (RU-0311) が矛盾する。
    options:
      - Command には入口・引数・委譲宣言のみを残し、入出力契約と確認境界は Skill へ集約する (Command 単体では契約の全文を確認できなくなるトレードオフを承知する)。
      - Command に業務契約の要約を残し、詳細のみ Skill へ移す (重複は残る)。
      - 現行の Command 正規所有を維持し、Skill は実装本体に限定する (RU-0311 の直接起動許容は見送る)。
    agreed_option_index: 1
    user_decision_basis: Q7(a) (トレードオフの承認を含む)。
    affected_files:
      - docs/designs/workflows/workflow-skill-model.md
      - docs/requirements/REQ-002.md
      - docs/requirements/REQ-005.md
      - docs/decisions/DEC-010.md
  - id: CR-005
    category: spec_ambiguity
    description: |
      単独起動防止の soft guard (workflow-skill-model.md:219-232、REQ-027-002) が全 Workflow Skill に guard を要求し、公開 9 Skill の直接起動 (Q7(a)) と矛盾する。
    options:
      - 9 公開 Skill は直接起動可として guard の適用対象から外し、内部 lifecycle と backlog 駆動の 10 Skill の guard は維持する。
      - 単独起動防止の guard を全面廃止する。
    agreed_option_index: 1
    user_decision_basis: Q8(a)。
    affected_files:
      - docs/designs/workflows/workflow-skill-model.md
      - docs/requirements/REQ-002.md
      - docs/requirements/REQ-027.md
  - id: CR-006
    category: spec_ambiguity
    description: |
      判定器 (agentdev-artifact-semantics の finalize) が構造判定として finalized: true を返すという受理済み Design 3 箇所の規定 (operating-model.md:74、document-type-responsibilities.md:52、design-inventory-and-final-eval.md:44-46) と、判定器は構造的成立と証拠一覧の提供だけを行い確定可否の意味判断は Workflow 側で行う要請 (RU-0316) が矛盾する。
    options:
      - 判定器の出力を構造的事実 (構造的成立・証拠一覧) へ再スコープし、finalized / confirmed の判定値を廃止する。確定可否の意味判断は Workflow 側が行う。
      - 判定器に確定判断も残し、確定権限と確定操作を分離する。
    agreed_option_index: 1
    user_decision_basis: Q10(a)。
    affected_files:
      - docs/designs/foundations/operating-model.md
      - docs/designs/responsibilities/document-type-responsibilities.md
      - docs/designs/commands/case-close/references/design-inventory-and-final-eval.md
      - docs/designs/foundations/adopted-conventions.md
      - docs/requirements/REQ-105.md
  - id: CR-007
    category: spec_ambiguity
    description: |
      SPLIT 予兆計測の定量化 (REQ-001-044、req-define Design :70) が数値による SPLIT 要否の提案を固定しており、Decision 側の「機械的閾値は補助情報」という規定と対称でない。
    options:
      - 定量化は補助情報とし、判断は自律的な意味評価で行う (REQ-001-044 と req-define Design を更新)。
      - SPLIT 予兆計測を廃止する。
    agreed_option_index: 1
    user_decision_basis: Q11(a)。
    affected_files:
      - docs/requirements/REQ-001.md
      - docs/designs/commands/req-define.md
  - id: CR-008
    category: spec_ambiguity
    description: |
      accepted Decision の直接改訂の範囲。RU-0317 の「明示承認後の Decision 直接改訂を許容」と、Design の直接更新カテゴリ (意味を変えない 6 件) が一致せず、DEC-066 の pre-commit 規定のような上位の契約と矛盾する無効条項の処置が定まらない。
    options:
      - Design の直接更新カテゴリ (意味を変えない 6 件) を維持し、それ以外は後継 Decision による部分置換で整理する。RU の「直接改訂」の文言は維持規定の意味に再解釈する。
      - 「上位の契約と矛盾した無効条項の整理」を直接更新できる対象に加える。
    agreed_option_index: 2
    user_decision_basis: Q12(b) (RU-0317 の「後継 Decision 作成を一律に強制しない」による監督の推奨を利用者が選択)。
    affected_files:
      - docs/designs/skills/agentdev-decision-guidelines.md
      - docs/designs/skills/agentdev-decision-file-manager.md
      - docs/decisions/DEC-066.md
      - docs/decisions/DEC-022.md
  - id: CR-009
    category: spec_ambiguity
    description: |
      import による検証対応の導出 (traceability-model.md:86-87) が検証対応必須行の充足根拠になり得る扱いになっており、RU-0327 の「import のみでの検証確定の廃止」と矛盾する。
    options:
      - 導出宣言は残すが、検証必須行の充足根拠にはしない (REQ-012-061 を更新)。
      - 導出機構そのものを廃止する。
    agreed_option_index: 1
    user_decision_basis: Q13(a)。
    affected_files:
      - docs/designs/foundations/traceability-model.md
      - docs/requirements/REQ-012.md
  - id: CR-010
    category: scope_interpretation
    description: |
      policy.yaml の免除 (区分 A 約 740 行、区分 C 約 90 行) の扱い。RU-0327 受け入れ条件 2 が再評価を要求するが、一括で検証必須へ戻すか行ごとに再評価するかは定まっていない。
    options:
      - 行ごとに再評価し、処置と根拠を記録する (一括で検証が必須の状態には戻さない)。
      - 全件を検証必須へ戻し、必要な免除だけを再登録する。
    agreed_option_index: 1
    user_decision_basis: Q13 のうち免除の扱い (a)。
    affected_files:
      - docs/requirements/REQ-012.md
  - id: CR-011
    category: spec_ambiguity
    description: |
      学びの評価の固定 8 軸・スコア・旧 5→13 変換 (learning-pipeline Design、learning-promote Design) と、単一の重要観測も含む意味評価への統一 (RU-0329) が矛盾する。
    options:
      - Design から 8 軸・スコア・変換の節を削除し、評価は意味記述のみとする (自動確定の範囲は狭めない)。
      - 自動確定の範囲も狭めて最小権限で運用する。
    agreed_option_index: 1
    user_decision_basis: Q14(a)。
    affected_files:
      - docs/designs/skills/agentdev-learning-pipeline.md
      - docs/designs/commands/learning-promote.md
  - id: CR-012
    category: scope_interpretation
    description: |
      対論型レビュー契約の実体が Design にあり、配布物 (共通 Skill) から docs/ 参照で接続される構造と、契約を共通 Skill へ集約し REQ-ID と docs/ 参照を除去する要請 (RU-0329、配布物ゼロ汚染) が矛盾する。
    options:
      - 契約の実体を共通 Skill へ移し、Design は位置づけの記述に縮小する (REQ-014-003/011 を更新)。
      - Design を正とし、Skill は Design の参照のみを保持する (現状維持)。
    agreed_option_index: 1
    user_decision_basis: Q15(a)。
    affected_files:
      - docs/designs/skills/agentdev-adversarial-review.md
      - docs/requirements/REQ-014.md
  - id: CR-013
    category: spec_ambiguity
    description: |
      禁止語「正本」(U+6B63 + U+672C) の置換方針。対象は origin/main 実測で 184 ファイル 654 件 (正規成果物 33 ファイル 80 件、配布物とスクリプトが残り) で、REQ-110 の規範用語「テーマ正本」、受理済み Design、DEC-065、AGENTS.md、配布 src/ を含む。
    options:
      - 一律置換 (正本 → 原本 など、複合語も機械的に一括)。REQ-110-014 等は同じ Definition 変更で用語を更新。
      - 文脈別に個別訳 (正 / 原本 / 基準)。複合語ごとの対応表を作って機械的に当て、0 件の再検索で確認する。
    agreed_option_index: 2
    user_decision_basis: Q16(b) (RU-0332 受け入れ条件 5「文脈に合う語で意味を保つ」と、0 件の再検索による監督の推奨を利用者が選択)。
    affected_files:
      - docs/requirements/REQ-110.md
      - docs/decisions/DEC-065.md
      - docs/designs/integrity/integrity-engine-plugin-architecture.md
  - id: CR-014
    category: scope_interpretation
    description: |
      部分置換済み Decision の整理方針 (DEC-036・DEC-037・DEC-041 が superseded by … の部分置換注記を持つ)。
    options:
      - 現行の superseded-by 注記のまま維持する。
      - 統合した新規 Decision を発行し、旧 Decision を廃止する。
    agreed_option_index: 2
    user_decision_basis: Q17(b)。単一 Decision 内の無効条項整理は直接改訂 (Q12(b))、複数 Decision にまたがる部分置換の整理は統合整理・旧 Decision の廃止を使い分ける (利用者の補足)。
    affected_files:
      - docs/decisions/DEC-036.md
      - docs/decisions/DEC-037.md
      - docs/decisions/DEC-041.md
      - docs/decisions/DEC-010.md
      - docs/decisions/DEC-070.md
      - docs/decisions/DEC-048.md
      - docs/decisions/DEC-049.md
      - docs/decisions/DEC-051.md
      - docs/decisions/DEC-054.md

operation_units: []

test_strategy:
  - id: TS-001
    target_item: AG-002
    verification: |
      docs/designs/foundations/multi-host-canonical-model.md の「投影モデルと installer 対象選択」節の保存後、次の 3 つを節の規定から導けることを文書で確認する。(1) 記録がなく .opencode/ がある導入で OpenCode が選択されていると判定できること、(2) .agents/skills/ だけがある導入では選択を推定せず明示選択を求めること、(3) 記録がある場合は配置からの推定で選択を置き換えないこと。
    pass_criteria: |
      3 つすべてが節の規定から一意に導ける。節内に .agents/skills を選択判定の材料とする文がない。
    on_failure: |
      該当する artifact_actions の content を修正して draft を再生成し、本検証をやり直す。
  - id: TS-002
    target_item: AG-003
    verification: |
      multi-host-canonical-model.md と REQ-099-039 の保存後、15 の空でない選択のそれぞれについて、入口投影 (.agents/skills/)、接続投影 4 種、.agents/agentdev/common の 3 単位の期待される配置の集合を規定から導出する。特に Codex 単独 → OpenCode 単独、Codex + Antigravity → Codex 単独、Senpi 単独の 3 つを確認する。
    pass_criteria: |
      15 選択すべてで配置の集合が一意に定まる。.agents/skills/ は選択が空でない限り常に配置され、.agents/agentdev/common は Senpi・Codex・Antigravity のいずれかが残る限り配置される。
    on_failure: |
      規定が一意でない箇所を特定して content を修正し、draft を再生成する。
  - id: TS-003
    target_item: AG-004
    verification: |
      docs/designs/integrity/distribution-boundary.md の保存後、次を確認する。projection の一覧が source / link / release の 3 つであること、release projection の定義 (公開対象版の Git tree、git archive と等価) があること、検査の実行時点 (release_create 後・release_publish 前) と fail-closed があること、呼び出し点が現存する scripts/self/release/trusted-distribution-gate.ps1 であること (Test-Path で実在確認)。配布物と正規成果物に専用 ZIP の生成・公開・導入依存の規定が残っていないことを git grep で確認する。
    pass_criteria: |
      上記すべてが成立し、docs/designs と docs/requirements の中に専用 ZIP (package-release-archive、archive-installed projection、リリース ZIP 版) に依存する規定が 0 件である (GitHub 自動生成アーカイブの対象外宣言と git archive 等価の言及は除く)。
    on_failure: |
      残存した規定を artifact_actions に追加して draft を再生成する。
  - id: TS-004
    target_item: AG-005
    verification: |
      docs/designs/foundations/numbering-policy.md の保存後、次の 3 つを節の規定から導けることを確認する。(1) 最大番号 100 の定義が一度コミットされて削除され 99 が残っている場合の新規番号が 101 であること、(2) 履歴を取得できない shallow clone では推測した番号を発行せず停止すること、(3) 規則が REQ・DEC・IR の 3 種別に適用されること。
    pass_criteria: |
      3 つすべてが規定から一意に導ける。
    on_failure: |
      content を修正して draft を再生成する。
  - id: TS-005
    target_item: AG-007
    verification: |
      docs/designs/workflows/workflow-skill-model.md の「Command 責務」節と「Workflow Skill 責務」節、REQ-002-001、REQ-005-010、公開 command Design の「所有関係と委譲」の保存後、Command の正規所有が入口・引数の受渡し・委譲宣言に限定され、入出力契約と確認境界が公開 Workflow Skill の正規所有であることを各文書で確認する。DEC-076 が DEC-010 を包括置換し、その Command 層の規定が Design と一致することを確認する。
    pass_criteria: |
      上記の文書すべてで所有関係の記述が一致し、矛盾する文がない。
    on_failure: |
      不一致の文書の content を修正して draft を再生成する。
  - id: TS-006
    target_item: AG-008
    verification: |
      workflow-skill-model.md の「soft guard の二層様式」節、agentdev-skill-authoring Design、REQ-002-001、REQ-027-002 の保存後、9 公開 Workflow Skill が guard を持たず直接起動できること、内部 10 Skill が guard を維持すること、機械検査の肯定検証対象が 10 Skill であることを確認する。9 公開の集合が正規参照表 (src/common/commands/agentdev/README.md) の公開 9 コマンドと一致することを突き合わせる。
    pass_criteria: |
      集合が一致し、全 Workflow Skill への guard を要求する文が 0 件である。
    on_failure: |
      残存した規定を修正して draft を再生成する。
  - id: TS-007
    target_item: AG-010
    verification: |
      operating-model.md、document-type-responsibilities.md、design-inventory-and-final-eval.md、adopted-conventions.md、REQ-105-011 の保存後、判定器が確定を表す判定値 (finalized、confirmed) を返すという規定が docs/ に 0 件であることを git grep で確認する (agreement_confirmed_at 等の別概念を除く)。確定可否の意味判断が Workflow 側の所有であることを各文書で確認する。
    pass_criteria: |
      判定器の確定値を固定する規定が 0 件で、意味判断の所有が Workflow 側に一貫している。
    on_failure: |
      残存した規定を修正して draft を再生成する。
  - id: TS-008
    target_item: AG-012
    verification: |
      agentdev-decision-guidelines Design と agentdev-decision-file-manager Design の保存後、直接更新カテゴリに「上位の契約と矛盾した無効条項の整理」があることを確認する。DEC-066 の保存後、pre-commit hook の規定がなく pre-push の規定が維持されていることを AGENTS.md の「pre-commit は置かない」と突き合わせて確認する。DEC-022 の決定 1 の Command 層の列挙が DEC-076 と一致することを確認する。
    pass_criteria: |
      DEC-066 に pre-commit の規定がなく、DEC-022 と DEC-076 の Command 層の記述が一致する。
    on_failure: |
      content を修正して draft を再生成する。
  - id: TS-009
    target_item: AG-013
    verification: |
      traceability-model.md の「永続情報と導出可能情報の分離」節と REQ-012-030、REQ-012-061 の保存後、導出された verification 対応が検証対応必須行の充足根拠にならないこと、任意登録に処分と根拠の記録を要すること、再評価が行ごとであることを確認する。
    pass_criteria: |
      3 つの規定が Design と REQ で一致している。
    on_failure: |
      content を修正して draft を再生成する。
  - id: TS-010
    target_item: AG-014
    verification: |
      learning-pipeline Design と learning-promote Design の保存後、固定 8 軸・スコア・旧 5→13 変換を規定する文が docs/designs に 0 件であることを git grep で確認する (REQ-038 の「多軸評価」の語は残る)。REQ-038-002 と REQ-096 の文言が変わっていないことを確認する。
    pass_criteria: |
      上記の規定が 0 件で、REQ-038-002 と REQ-096 の行が現行のままである。
    on_failure: |
      残存した規定を修正して draft を再生成する。
  - id: TS-011
    target_item: AG-015
    verification: |
      adversarial-review Design の保存後、Design が位置づけの記述と「caller 挿入境界の節見出し表記規約」節と「v4 責務分類」節だけを持つことを確認する。REQ-014-003、REQ-014-011、REQ-014-015、REQ-014-016 と REQ-014 の目的・適用範囲の正規所有者が共通配布 Skill agentdev-adversarial-review であることを確認する。縮小した Design の節名 (「adversarial-review caller integration 共通契約」「正規所有者マトリックス」) を節名として (「」で括って) 参照する文が docs/ に 0 件であることを rg で確認する。「動的レビュー戦略」の語の概念参照 (REQ-004-053、REQ-082) は対象外とする。
    pass_criteria: |
      Design の節が上記のとおりで、節名による dangling 参照が 0 件である (概念参照は除外)。
    on_failure: |
      残存した参照を修正する artifact_actions を追加して draft を再生成する。
  - id: TS-012
    target_item: AG-016
    verification: |
      正規成果物 (docs/requirements、docs/decisions、docs/designs) の本文の保存後、rg で「正本」(U+6B63 + U+672C) を検索して 0 件であることを確認する。検索対象は Markdown 本文とし、ファイル先頭の ADF-COVERS 宣言コメント (HTML コメント) は Design 保存工程の宣言ブロック更新で同一変更において用語を置換する (宣言集合は不変)。保存前は、artifact_actions の各 content に「正本」が 0 件であることを機械的に確認する。
    pass_criteria: |
      正規成果物の本文での検索結果が 0 件。対応表が AG-016 のとおりである。
    on_failure: |
      残存箇所を特定して置換を追加し、draft を再生成する。
  - id: TS-013
    target_item: AG-017
    verification: |
      保存後に、DEC-073〜DEC-077 が存在し、DEC-010・DEC-036・DEC-037・DEC-041・DEC-070 のファイルが存在しないことを確認する。docs/requirements、docs/decisions、docs/designs の本文 (Markdown 本文。ファイル先頭の ADF-COVERS 宣言コメントを除く) に廃止した Decision 番号への参照が 0 件であることを rg で確認する。除外: docs/decisions/README.md の欠番注記、各 Decision の「## 承認記録」節 (受理時点の記録)、docs/reports/ (監査・検証記録)。src/ と .opencode/ の参照は Issue #4269 の実装 (RA-011) が処理する。DEC-048・DEC-049・DEC-051・DEC-054 に、廃止した 5 Decision (DEC-010・036・037・041・070) を参照する部分置換注記がないことを確認する (存続する DEC-069 や DEC-077 を参照する注記は許容する)。新規 Decision 5 件は廃止対象への supersedes を宣言しないことを確認する (DEC-077 の DEC-049 への supersedes は存続ファイルへの部分置換であり例外)。
    pass_criteria: |
      廃止番号への参照が (除外を除き) 0 件で、索引の整合性検査 (整合性エンジン、generate_indexes) が合格する。
    on_failure: |
      残存した参照を修正して draft を再生成する。
  - id: TS-014
    target_item: AG-011
    verification: |
      REQ-001-044 と docs/designs/commands/req-define.md の保存後、要件行数・関心分類数・成果物種別数などの定量化によって SPLIT 要否の提案を確定する文が 0 件であることを rg で確認する (「定量化」「メトリクス計測」等の語で検索し、REQ-001-044 の新しい規定「定量化は補助情報とし、判断は自律的な意味評価で行う」だけが残ることを確認する)。REQ-001-013 の文言が変わっていないことを確認する (AG-006)。
    pass_criteria: |
      定量化による SPLIT 判断の確定規定が 0 件で、REQ-001-044 が補助情報としての定量化を規定している。REQ-001-013 が現行のままである。
    on_failure: |
      残存した規定を修正して draft を再生成する。

realization_actions:
  - id: RA-001
    source_items: [AG-002, AG-003]
    action: |
      installer の投影先を .agents/skills/ へ統一し、ホスト別の重複配置を除去する。選択推定は接続投影を材料とし、.agents/skills/ は選択が空でない限り配置し、接続投影は選択したホスト単位で除去する。docs/designs と docs/guides の .opencode/skills/agentdev-* と .senpi/ 系を投影先とする記述の更新 (runtime-package-boundary.md の consumer-with-agentdev 種別判定基準、consumer-project-setup.md と multi-host-operations.md の Senpi 入口投影の記述を含む) も行う。Issue #4251 の実装 (scripts/install.ps1、scripts/self-sync.ps1、scripts/consumer/ 配下) と各ホストの README。
    destination: 既存 Issue #4251
    verification_refs: [TS-001, TS-002]
  - id: RA-002
    source_items: [AG-004]
    action: |
      package-release-archive.ps1、scripts/consumer/archive/install.ps1、publish-hard-link.ts を削除する。checker CLI の release profile を release projection (Git OID 指定) へ変更し、release_create と release_publish の間で trusted-distribution-gate.ps1 を呼び出す配線を実装する。関連するテスト (package-release-archive.test.ts、archive-installer-selection.test.ts、distribution-exclusion-consistency.test.ts 等) を更新する。Issue #4252 の実装。
    destination: 既存 Issue #4252
    verification_refs: [TS-003]
  - id: RA-003
    source_items: [AG-005, AG-006]
    action: |
      採番スクリプト (alloc-req-number.ts、alloc-composite-id.ts、alloc-decision-number.ts、IR の採番) を、現行の実定義と到達可能な履歴上の使用済み番号との最大値に基づく採番へ変更する。履歴を取得できない場合は発行せず停止する。Issue #4257 の実装。
    destination: 既存 Issue #4257
    verification_refs: [TS-004]
  - id: RA-004
    source_items: [AG-007, AG-008]
    action: |
      9 公開 command 定義を入口・引数・委譲宣言の薄い起動定義へし、入出力契約と確認境界を対応する Workflow Skill へ集約する。9 公開 Skill の description から単独起動防止のトリガー項を除去し、guard を維持する 10 Skill の肯定検証へ checker を変更する。req-draft テンプレートの YAML 構文と adr 残存を是正する。Issue #4253 の実装。
    destination: 既存 Issue #4253
    verification_refs: [TS-005, TS-006]
  - id: RA-005
    source_items: [AG-009]
    action: |
      supervisor-bridge を維持し、実 shim の経路で是正する。Definition 変更なし。Issue #4268 の実装。
    destination: 既存 Issue #4268
    verification_refs: []
  - id: RA-006
    source_items: [AG-010]
    action: |
      agentdev-artifact-semantics の SKILL.md、design-basis.ts、finalization.ts とそのテストを、構造的成立と証拠一覧の提供だけへ変更する (finalized / confirmed の出力を廃止)。agentdev-adopted-conventions の解決器を単一の有効規約解決へ統一し、循環・不正日付・パス脱出を fail-closed で拒否する。Issue #4258 の実装。
    destination: 既存 Issue #4258
    verification_refs: [TS-007]
  - id: RA-007
    source_items: [AG-011, AG-012]
    action: |
      agentdev-req-structure-diagnostics と agentdev-req-analysis の配布物から SPLIT 予兆の定量化を除去する。agentdev-decision-file-manager の配布物 (references/validation-and-consistency.md) に直接更新カテゴリを追加する。Issue #4259 の実装。
    destination: 既存 Issue #4259
    verification_refs: [TS-008, TS-014]
  - id: RA-008
    source_items: [AG-013]
    action: |
      traceability/policy.yaml の区分 A (約 740 行) と区分 C (約 90 行) の免除を行ごとに再評価し、処置と根拠を記録して policy.yaml を書き換える。derivations.ts と check.ts で、検証対応必須行の充足根拠を宣言された検証対応に限定する。評価基準資料は引継ぎ資料の traceability_review.jsonl。Issue #4264 の実装。
    destination: 既存 Issue #4264
    verification_refs: [TS-009]
  - id: RA-009
    source_items: [AG-014, AG-015]
    action: |
      対論型レビュー契約の実体を src/common/skills/agentdev-adversarial-review/ (SKILL.md と references/adversarial-review-protocol.md) へ移管し、REQ-ID と docs/ 参照を除去する。agentdev-learning-pipeline と agentdev-workflow-learning-promote から固定 8 軸・5 段階採点・観測数要件・旧 5→13 変換を除去する。Issue #4266 の実装。
    destination: 既存 Issue #4266
    verification_refs: [TS-010, TS-011]
  - id: RA-010
    source_items: [AG-016]
    action: |
      AG-016 の対応表に従い、配布物 (src/)、scripts/、docs/guides、docs/knowledge、docs/reports、.agentdev、AGENTS.md、README-INSTALL.md の「正本」を機械的に置換し、rg による再検索で 0 件を確認する。正規成果物の置換は本 draft の artifact_actions で行う。テスト名と本文の文言を突き合わせる試験 (handoff-checkpoint-pins.test.ts 等) は両側を同一変更する。Issue #4269 の実装。
    destination: 既存 Issue #4269
    verification_refs: [TS-012]
  - id: RA-011
    source_items: [AG-017]
    action: |
      廃止した Decision 番号 (DEC-010・DEC-036・DEC-037・DEC-041・DEC-070) への配布物 (src/) と .opencode 配下の参照を、後継番号 (DEC-073〜DEC-077) へ付け替える。*.test.ts の合成 fixture とコードコメントの例示は機械置換の対象外とする (実参照のみ付け替える。fixture はテストの期待値として独立に扱う)。正規成果物の参照付け替えは本 draft の artifact_actions で行う。Issue #4269 の実装。
    destination: 既存 Issue #4269
    verification_refs: [TS-013]
  - id: RA-012
    source_items: [AG-018]
    action: |
      #4260 の実装で、工程遷移記録に対象取組と対象版を識別させ、照合する列挙に対象版を含める。Definition 側の文言改訂は本 draft の artifact_actions で行う。Issue #4260 の実装。
    destination: 既存 Issue #4260
    verification_refs: []

review_dispositions:
  - id: RD-001
    source_item: "STEP-8 対論型レビュー (stream A・B の統合 22 finding + convergence audit の新規 2 争点)"
    disposition: accepted
    resolution_note: |
      essential 11 件 (F1〜F11) と non-essential 11 件 (F12〜F22) を受理して draft へ反映した。
      主な反映: 新規 Decision の CREATE 順を DEC-073→077 へ並べ替え、廃止対象への supersedes 宣言を削除 (AG-017・summary)、DEC-077 の公開前検証の文言を AG-004 に一致、TS-014 (AG-011) を追加、REQ-099-039 に Senpi の common 配置を追記、case-auto Design の guard 記述を修正 (m-04)、Capability Skill の投影先を .agents/skills/ へ (w6d-74)、AG-017 に物理削除の手順を追記、TS-013 の対象を正規成果物の本文へ縮小 (承認記録・docs/reports は除外。patterns.md:197 は m-10 で対応)、case-open.md:38 を m-09 で対応、ADF-COVERS コメントの用語置換を保存手順に明記 (summary)、CR-005/008 の affected_files を補完、DEC-039 の relations reason を修正、DEC-076 の AG 番号を除去、AG-016 に周辺語を追加、CR-013 の計数を現行実測へ、CR-001 の表記を修正、RA-001/010/011 の対象を補完、AG-007 に移行期を追記。
      convergence audit の新規争点 2 件も受理して反映した: (1) DEC-049 の supersede_note は削除せず、参照先を存続する DEC-069 と DEC-077 へ付け替えて維持する (decision-lifecycle「部分置換の記録様式」との整合)。AG-017・TS-013・summary を同期した。(2) integrity-contracts の installed profile の比較対象から .senpi/ を除外し (Senpi は .agents/agentdev/senpi と .agents/skills/ へ集約)、RA-001 の docs 更新範囲に .senpi/ 系の記述を追加した。
      判断点として残す: AG-015 の移行窓の明示的受容 (利用者の了承を最終報告で求める)。

assembly_evidence:
  - {"action_id":"ACT-REQ-001","target_file":"docs/requirements/REQ-001.md","target_content_sha256":"7c5ffdb0358a1f2b4ee997a6de6c420c8bf78d459f719d76d4ca7f2190a8888d","check_scope":{"heading":"## 要件","start_line":13,"end_line":83},"execution_conditions":{"operation":"replace","old_text_sha256":"d13f40888fe5acba04f1370dfcde59a10f4caba30354d4ae4bf1a46ce17584a7","new_text_sha256":"e6b23c7e98326ee2f557fbee095c6b4c87d4fdf6488799e3427144cd1a8b8443","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.735Z"}
  - {"action_id":"ACT-REQ-002","target_file":"docs/requirements/REQ-002.md","target_content_sha256":"38f227547689431891e7e5491e496d6307978adf1cac9840076b21a7534a3f85","check_scope":{"heading":"## 要件","start_line":16,"end_line":59},"execution_conditions":{"operation":"replace","old_text_sha256":"e9484ff2675fa2721b3a32f7e74c91b7885f6bba986a7e98d6d6dfa1b81eda7f","new_text_sha256":"e3e3932aced3a05e5c5f3239b805ae1dfa286216b06d807ddfd6bc51b9c1e678","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.562Z"}
  - {"action_id":"ACT-REQ-003","target_file":"docs/requirements/REQ-002.md","target_content_sha256":"38f227547689431891e7e5491e496d6307978adf1cac9840076b21a7534a3f85","check_scope":{"heading":"## 目的","start_line":8,"end_line":15},"execution_conditions":{"operation":"replace","old_text_sha256":"ccee00b6c6ce699c8740dc624021c1a9e0902978ebff93fa9860bff866b86d1a","new_text_sha256":"07c36f654d75e371d2591e107dfcd5094f8752558d07f1452e81b4ee4b7006a7","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.103Z"}
  - {"action_id":"ACT-REQ-004","target_file":"docs/requirements/REQ-002.md","target_content_sha256":"38f227547689431891e7e5491e496d6307978adf1cac9840076b21a7534a3f85","check_scope":{"heading":"## 要件","start_line":16,"end_line":59},"execution_conditions":{"operation":"replace","old_text_sha256":"43eaf0d240d45b1f4fc8e454b3080c2defc6bd49c5005dff45643a5ef11623be","new_text_sha256":"cd5e2a872f86eff9b1e11a1e0da9491d8fc86579f1e51ac16f510fb1d1d07c15","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.221Z"}
  - {"action_id":"ACT-REQ-005","target_file":"docs/requirements/REQ-005.md","target_content_sha256":"f1c58b2196ee81da4edfa22db48d2918c07e74516e35ae2fb4973194e07efcc8","check_scope":{"heading":"## 要件","start_line":13,"end_line":47},"execution_conditions":{"operation":"replace","old_text_sha256":"559ce91ef2298d0375688b4f327715c70e6b45e9905142326ba8ebdaf1272a49","new_text_sha256":"c7872def7fef954e24caab017643bb1449454dd408f72d4308e580c2158f0fac","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.564Z"}
  - {"action_id":"ACT-REQ-006","target_file":"docs/requirements/REQ-009.md","target_content_sha256":"6008e142c71240941451234e32b705449e5e7d9cb9ba0beac164305f94b9572f","check_scope":{"heading":"## 要件","start_line":18,"end_line":77},"execution_conditions":{"operation":"replace","old_text_sha256":"6233be9a7e15c767b279e6f9b55532f4d9f98bb531a942868b760f16f576f060","new_text_sha256":"3ae2f69de6c0f61ba7c5f3e0d58cdc62973e82e7c0bf8b8235136d243ce1a256","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.834Z"}
  - {"action_id":"ACT-REQ-007","target_file":"docs/requirements/REQ-009.md","target_content_sha256":"6008e142c71240941451234e32b705449e5e7d9cb9ba0beac164305f94b9572f","check_scope":{"heading":"## 要件","start_line":18,"end_line":77},"execution_conditions":{"operation":"replace","old_text_sha256":"048bcf8b4db632c429367b58e14a05973e7646d0fca93cc93d67cd536403c405","new_text_sha256":"03169fb55ac893c7529c91981ffca1a76227ddb328bb4387a93dcbd987a6c6e4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.345Z"}
  - {"action_id":"ACT-REQ-008","target_file":"docs/requirements/REQ-009.md","target_content_sha256":"6008e142c71240941451234e32b705449e5e7d9cb9ba0beac164305f94b9572f","check_scope":{"heading":"## 要件","start_line":18,"end_line":77},"execution_conditions":{"operation":"replace","old_text_sha256":"1cc56c6337359c5df5e7b26236171856146d8e772d9122c05567ff53ac50990b","new_text_sha256":"01ec0d499ccf7618e59d16e34579462ae9440093e6eaccd70f36d6f6150b4465","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.347Z"}
  - {"action_id":"ACT-REQ-009","target_file":"docs/requirements/REQ-009.md","target_content_sha256":"6008e142c71240941451234e32b705449e5e7d9cb9ba0beac164305f94b9572f","check_scope":{"heading":"## 要件","start_line":18,"end_line":77},"execution_conditions":{"operation":"replace","old_text_sha256":"83e456e7244c6d5215c9dde8d13ffc355b9fc3cda0049cb52be9d4cbbbe16586","new_text_sha256":"a7399b6aa7755e92d7bdec9de630425c789682df902750871a43222849feb94d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.348Z"}
  - {"action_id":"ACT-REQ-010","target_file":"docs/requirements/REQ-009.md","target_content_sha256":"6008e142c71240941451234e32b705449e5e7d9cb9ba0beac164305f94b9572f","check_scope":{"heading":"## 適用範囲","start_line":78,"end_line":90},"execution_conditions":{"operation":"replace","old_text_sha256":"8873c9a0c8d205272de729cbbfb35a6420539aa4c0418cb299106464da7e5cb0","new_text_sha256":"b2b6c62512637e4dede2301e048d2a34aa4fdcb8c6c55ce27a8a70690a893779","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.744Z"}
  - {"action_id":"ACT-REQ-011","target_file":"docs/requirements/REQ-011.md","target_content_sha256":"8a5ebb14f4eace63d83b8a3c534a7281016b7540b5cf4b4cf50cdbf3564ac382","check_scope":{"heading":"## 目的","start_line":8,"end_line":21},"execution_conditions":{"operation":"replace","old_text_sha256":"1816695be9d742962a7d30f0d615d905510dbf819a7a4e421300ff2d3d76a371","new_text_sha256":"6faaf14935c8513c531c259a75a4c425f6a8ee1d0c6458f76a56e2401ad93f09","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.104Z"}
  - {"action_id":"ACT-REQ-012","target_file":"docs/requirements/REQ-012.md","target_content_sha256":"2fd366fd80e89d68901bbfcdcdf8863c3739d3e2e7f0d1ef4f7af74406e77c74","check_scope":{"heading":"## 要件","start_line":20,"end_line":60},"execution_conditions":{"operation":"replace","old_text_sha256":"8e112cd54bbf58476f68bb447f78cdbd89b57f3ae9bade422d4b0b1aa1470d60","new_text_sha256":"fc73adef2369e50a35626658c9d00aebc225d20fca1cb5b32f686dc8e31901fa","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.921Z"}
  - {"action_id":"ACT-REQ-013","target_file":"docs/requirements/REQ-012.md","target_content_sha256":"2fd366fd80e89d68901bbfcdcdf8863c3739d3e2e7f0d1ef4f7af74406e77c74","check_scope":{"heading":"## 要件","start_line":20,"end_line":60},"execution_conditions":{"operation":"replace","old_text_sha256":"fc20bb5f5e4370bbdf43513ff2c39909a6dce0522947189290bcfbfe34513418","new_text_sha256":"8c98560fe1b2f706d97bb1b8dd0a28cf450326dffda51ac85991d9d99ed80d28","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.923Z"}
  - {"action_id":"ACT-REQ-014","target_file":"docs/requirements/REQ-012.md","target_content_sha256":"2fd366fd80e89d68901bbfcdcdf8863c3739d3e2e7f0d1ef4f7af74406e77c74","check_scope":{"heading":"## 目的","start_line":10,"end_line":19},"execution_conditions":{"operation":"replace","old_text_sha256":"8f74e5000654b0865a833a4d99bdbaf2e5d38cf94978e65c0e5559d8dd550d8b","new_text_sha256":"b6a52e1084ad2bce378ed21dbefa7f36d28b4cc1ed65c4e7095de658adfd9296","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.105Z"}
  - {"action_id":"ACT-REQ-015","target_file":"docs/requirements/REQ-014.md","target_content_sha256":"d435f1566316b823d7bd492499d17c7aab974c15617bad4c814bc1d307e4d00c","check_scope":{"heading":"## 目的","start_line":8,"end_line":15},"execution_conditions":{"operation":"replace","old_text_sha256":"8efda4e16f1963f43292641662e36571c7718f615ac3f67c65dacf8b883f2b1c","new_text_sha256":"ee43183fe37e577eba06293849ded0bca07d30fe1f91854cbae87b226ca874c8","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.003Z"}
  - {"action_id":"ACT-REQ-016","target_file":"docs/requirements/REQ-014.md","target_content_sha256":"d435f1566316b823d7bd492499d17c7aab974c15617bad4c814bc1d307e4d00c","check_scope":{"heading":"## 適用範囲","start_line":37,"end_line":52},"execution_conditions":{"operation":"replace","old_text_sha256":"5636979cbfcf53c0fd3dd18fee89559be5a9bb55cf82408c105c108d5320ac1a","new_text_sha256":"d17842a0d3ce524c937bb8e7635804d149748e865546f762ddf94bad65ef2cfe","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T11:47:13.006Z"}
  - {"action_id":"ACT-REQ-017","target_file":"docs/requirements/REQ-014.md","target_content_sha256":"d435f1566316b823d7bd492499d17c7aab974c15617bad4c814bc1d307e4d00c","check_scope":{"heading":"## 要件","start_line":16,"end_line":36},"execution_conditions":{"operation":"replace","old_text_sha256":"c7df271a5517a16b135d07cd2afe9e79467ca9009ca8392d4cd63deaa45f6463","new_text_sha256":"d83a99bef3018d7d40a5a99dcdc27601eb6a8099bfff58fb9686d6fc030adebe","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.008Z"}
  - {"action_id":"ACT-REQ-018","target_file":"docs/requirements/REQ-014.md","target_content_sha256":"d435f1566316b823d7bd492499d17c7aab974c15617bad4c814bc1d307e4d00c","check_scope":{"heading":"## 要件","start_line":16,"end_line":36},"execution_conditions":{"operation":"replace","old_text_sha256":"aeef34599d03162e3ecb2f76ba4750d47a815c4b8bc20d79b15c567ff2d4bf5d","new_text_sha256":"3eb7e11d2c027544524e115e8a5ae8cb90c891e4daa30a9c039849f0e344a4b1","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.010Z"}
  - {"action_id":"ACT-REQ-019","target_file":"docs/requirements/REQ-014.md","target_content_sha256":"d435f1566316b823d7bd492499d17c7aab974c15617bad4c814bc1d307e4d00c","check_scope":{"heading":"## 要件","start_line":16,"end_line":36},"execution_conditions":{"operation":"replace","old_text_sha256":"0e06e7cfe37db09ef302a2724b21926e7803f6ffa7cd8724f376c5d037df1ef0","new_text_sha256":"e0759440d8863631075d836d291f4897bb2dc7bf005d896fb200cab8e57cf6eb","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.023Z"}
  - {"action_id":"ACT-REQ-020","target_file":"docs/requirements/REQ-014.md","target_content_sha256":"d435f1566316b823d7bd492499d17c7aab974c15617bad4c814bc1d307e4d00c","check_scope":{"heading":"## 要件","start_line":16,"end_line":36},"execution_conditions":{"operation":"replace","old_text_sha256":"5f30648ed211a267981fe4e7e5fbcb2216269800a142f607d0777378cf4c6e2c","new_text_sha256":"e1545ca90b94fab82ce6c00ef23cbb44ad3639fcb5e55722e6e17aceb8ed57cb","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.025Z"}
  - {"action_id":"ACT-REQ-021","target_file":"docs/requirements/REQ-021.md","target_content_sha256":"233ec359cc114e433a608affee3f57094cfa6c54923870ad28fa05d539a3cb19","check_scope":{"heading":"## 目的","start_line":8,"end_line":15},"execution_conditions":{"operation":"replace","old_text_sha256":"4d559409b86e3696cfc393eff55f60288259f57ecb820b9ed16089872c1dc45b","new_text_sha256":"d64c7bb454cc2ffe918101a15f4a05b019a51863657efa8ac8180f94af441ca8","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T11:46:28.106Z"}
  - {"action_id":"ACT-REQ-022","target_file":"docs/requirements/REQ-027.md","target_content_sha256":"ab264b5e370d3f205076cef8ba62254c17600d9992acf46e88b985b298386e7c","check_scope":{"heading":"## 要件","start_line":19,"end_line":26},"execution_conditions":{"operation":"replace","old_text_sha256":"190345ce6700cbeb59447740da3c6438105e8c6884ec2e53cfe9f8039a064fdc","new_text_sha256":"cacde1e639e572f392b66273e5c030edd3fa2cf9f6715cd742d96b77e90433e5","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.563Z"}
  - {"action_id":"ACT-REQ-023","target_file":"docs/requirements/REQ-027.md","target_content_sha256":"ab264b5e370d3f205076cef8ba62254c17600d9992acf46e88b985b298386e7c","check_scope":{"heading":"## 適用範囲","start_line":27,"end_line":40},"execution_conditions":{"operation":"replace","old_text_sha256":"30c2f5396fb60fa94a8b154b72a117bf93f9634ae9a1ac24f441a81a81495feb","new_text_sha256":"ca2eedb93f793b18f9a649cb3574b69c5e8e302be8f44a82069d4b3584de6cc1","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.107Z"}
  - {"action_id":"ACT-REQ-024","target_file":"docs/requirements/REQ-029.md","target_content_sha256":"bc02086d0e310d97cc744fea1c323d370d910d43d60d16d0bc2f53af6cb25fad","check_scope":{"heading":"## 目的","start_line":8,"end_line":15},"execution_conditions":{"operation":"replace","old_text_sha256":"65984da056a3df1cfabd0efed4146ad12bea323eb85c904f9859a531794b77f0","new_text_sha256":"ccde3179ef7ae7f18e0387754eae6d2c8046a4c8a9fec945113215377b67fffb","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.746Z"}
  - {"action_id":"ACT-REQ-025","target_file":"docs/requirements/REQ-029.md","target_content_sha256":"bc02086d0e310d97cc744fea1c323d370d910d43d60d16d0bc2f53af6cb25fad","check_scope":{"heading":"## 適用範囲","start_line":38,"end_line":42},"execution_conditions":{"operation":"replace","old_text_sha256":"a20c4e3773e33f081560ba60d30cbc7359e6af2b0dafc910414b4b5ae82da060","new_text_sha256":"f85857cc057e7fb390de93dc28ed5fa9e487997c187fd385a99db67cef2a2a84","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.747Z"}
  - {"action_id":"ACT-REQ-026","target_file":"docs/requirements/REQ-035.md","target_content_sha256":"ceacfedadc1b5fab4577884a761184bd1a69a3d97b82c43c53afab28f3af01d3","check_scope":{"heading":"## 適用範囲","start_line":40,"end_line":44},"execution_conditions":{"operation":"replace","old_text_sha256":"72ed254c7f94ca5e8467fc3488eefac350d3df6136bdaa257374e5de2b2e1c09","new_text_sha256":"eba2120f66ca3a5df6d8d77b68ed0edc4f0a905c769cf3204e9ecbd0526f8e52","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.108Z"}
  - {"action_id":"ACT-REQ-027","target_file":"docs/requirements/REQ-047.md","target_content_sha256":"a42fd261a4aaced3313a04678984231f8f0a985163b2963e9b6904d20ad76bb0","check_scope":{"heading":"## 目的","start_line":8,"end_line":16},"execution_conditions":{"operation":"replace","old_text_sha256":"017ab325a1a7c751ed447a13757cc86360352a281f25e10e3e09674d98f8f7c8","new_text_sha256":"92057d71f0df6ad51029739a5983a1c64b632b7a2e894bfa24686170f252e9c2","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.109Z"}
  - {"action_id":"ACT-REQ-028","target_file":"docs/requirements/REQ-050.md","target_content_sha256":"69d8a8482221191d39284b18d509250c58e9ba57eaac4930ad1ba4d6d470c4e6","check_scope":{"heading":"## 要件","start_line":17,"end_line":38},"execution_conditions":{"operation":"replace","old_text_sha256":"6727ba9c4e65f4af1e30bf8ce6d4a466b230cdc2614c6b10882f70a6d11e4ec1","new_text_sha256":"eb42dc6ada27135d6f9616ed2377c683d34feabc6de8418d9fda9805eac27129","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.352Z"}
  - {"action_id":"ACT-REQ-029","target_file":"docs/requirements/REQ-050.md","target_content_sha256":"69d8a8482221191d39284b18d509250c58e9ba57eaac4930ad1ba4d6d470c4e6","check_scope":{"heading":"## 目的","start_line":8,"end_line":16},"execution_conditions":{"operation":"replace","old_text_sha256":"d0cac4d49294c64b1864baa34a8639f17e87358898f8c2ba7eb6e60db01bbbbf","new_text_sha256":"1109cd6e2c834aa792911d3da9943dc1de53539d1f60a35009b2b8795ea22497","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.748Z"}
  - {"action_id":"ACT-REQ-030","target_file":"docs/requirements/REQ-050.md","target_content_sha256":"69d8a8482221191d39284b18d509250c58e9ba57eaac4930ad1ba4d6d470c4e6","check_scope":{"heading":"## 適用範囲","start_line":39,"end_line":43},"execution_conditions":{"operation":"replace","old_text_sha256":"b4ba477be0cb5330f67b658a366cd84ed721bd12bbaf87280993c8eee44e920c","new_text_sha256":"ea977ec4c2620552acf3fab6ba9f4c7221942570acd61e01bed3de004924dc44","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T12:19:38.749Z"}
  - {"action_id":"ACT-REQ-031","target_file":"docs/requirements/REQ-052.md","target_content_sha256":"e089763a0762fe99b35294183110a74bc0330a972254ef47dda2252bb033ee7a","check_scope":{"heading":"## 目的","start_line":8,"end_line":16},"execution_conditions":{"operation":"replace","old_text_sha256":"de0e23e529dfc63d47e0fd263ac7e6463e5c5b1b2283d1cb34b8c6893842fc43","new_text_sha256":"10ff6c3b1d00bec5d3130f50a49ad8469805a8d2c66b4ea98690638030dad11b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.110Z"}
  - {"action_id":"ACT-REQ-032","target_file":"docs/requirements/REQ-058.md","target_content_sha256":"d1a6ffd1f213a795acd70ea33882b28468fdb264a459515319e867936b1ad5ad","check_scope":{"heading":"## 要件","start_line":13,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"d2c71ec4ca437894a882c02cc1d796cb3085792b1256592a13de47d18f360a9f","new_text_sha256":"43a1ecb296a34dd2d83f8abd9c9dfcc6342e0451767e70aa11a41ec586a97dc7","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.752Z"}
  - {"action_id":"ACT-REQ-033","target_file":"docs/requirements/REQ-058.md","target_content_sha256":"d1a6ffd1f213a795acd70ea33882b28468fdb264a459515319e867936b1ad5ad","check_scope":{"heading":"## 適用範囲","start_line":30,"end_line":42},"execution_conditions":{"operation":"replace","old_text_sha256":"9d61781a695e7998ef01f2ba207d364ba0f4fcda498f9f112660c089ee9187f3","new_text_sha256":"63b5a2fc0eec02a5b36de043faa5179edf6da06373cdd3601dcaab1fe895a872","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-11-29T12:19:38.759Z"}
  - {"action_id":"ACT-REQ-034","target_file":"docs/requirements/REQ-091.md","target_content_sha256":"dead6e9b8477ee09c5ebcaf22c98c4ff3215c41f54561367b2d79816d412a04a","check_scope":{"heading":"### 対象外","start_line":36,"end_line":41},"execution_conditions":{"operation":"replace","old_text_sha256":"2dbff836fded7046976284b468dfd90b5585dc9f8889c5336c421a7c0cdf995b","new_text_sha256":"2ec7f3b0c324cab372c4c781bee8763a307a71f9456f779706c73da6517a751f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.743Z"}
  - {"action_id":"ACT-REQ-035","target_file":"docs/requirements/REQ-096.md","target_content_sha256":"5c7eb6b6129bb124bf24e9b0f1024ace30ce74403ca52de7e5d06d0510ad6dad","check_scope":{"heading":"## 目的","start_line":10,"end_line":15},"execution_conditions":{"operation":"replace","old_text_sha256":"44d525e16ce82371fd51eb356484a10b50d4e0fd0ce91027341a06d6b7fff63e","new_text_sha256":"cd8c3a8f6897502dae51edc9ba3e7499e5b7cc84733defe727f9573e13357fd4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.111Z"}
  - {"action_id":"ACT-REQ-036","target_file":"docs/requirements/REQ-097.md","target_content_sha256":"0d7c0f5334e68bdef27332dc30e226389f5b697de91ec4dde81264fb98fa32f4","check_scope":{"heading":"## 適用範囲","start_line":22,"end_line":27},"execution_conditions":{"operation":"replace","old_text_sha256":"a073d303d3453b47526e6624b719e7f36afa8d517c15ee0e6f3cc910eca42b36","new_text_sha256":"a4d85f5841b57b802a9d736fce9bd74b7c5b6ab927a2151b5f943dd3dbc5180c","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T12:19:38.750Z"}
  - {"action_id":"ACT-REQ-037","target_file":"docs/requirements/REQ-097.md","target_content_sha256":"0d7c0f5334e68bdef27332dc30e226389f5b697de91ec4dde81264fb98fa32f4","check_scope":{"heading":"## 要件","start_line":13,"end_line":21},"execution_conditions":{"operation":"replace","old_text_sha256":"0e94160bade34cc4475c9717d5d21dae52f16f8b4d68eab0991a0c77fdbc0d83","new_text_sha256":"f2e0762777d5cfc30e9e29f8b6418444f462ea890491ca0e2906dce11abe6401","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.751Z"}
  - {"action_id":"ACT-REQ-038","target_file":"docs/requirements/REQ-099.md","target_content_sha256":"4bf6d44cfa4e374651a11f32a68df6f240eb5262868f33fc759c2cd2fd0889cd","check_scope":{"heading":"## 要件","start_line":14,"end_line":61},"execution_conditions":{"operation":"replace","old_text_sha256":"ad03980620aa35ea7955482edced6c6776a755ad9d9d48bcab3734d0f3d08cdd","new_text_sha256":"69d07dea3fc447b47ad221588c131f29940e37fcfa131fe4d5be7f28d8755d03","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.198Z"}
  - {"action_id":"ACT-REQ-039","target_file":"docs/requirements/REQ-099.md","target_content_sha256":"4bf6d44cfa4e374651a11f32a68df6f240eb5262868f33fc759c2cd2fd0889cd","check_scope":{"heading":"## 要件","start_line":14,"end_line":61},"execution_conditions":{"operation":"replace","old_text_sha256":"ef17308cc3d3b6a9ad263a49fd19c0d38fbade547b39733a2466e82e63074c7f","new_text_sha256":"755b213d8e3f1a84121b537e032c1ef86589adc2c70b95bf36bb214927accab7","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.350Z"}
  - {"action_id":"ACT-REQ-040","target_file":"docs/requirements/REQ-099.md","target_content_sha256":"4bf6d44cfa4e374651a11f32a68df6f240eb5262868f33fc759c2cd2fd0889cd","check_scope":{"heading":"## 要件","start_line":14,"end_line":61},"execution_conditions":{"operation":"replace","old_text_sha256":"079145de1d3b98f4414646fac727bf6915b92f29acd7cb1eea06ae82de7175b5","new_text_sha256":"6283f2ace2dff620160bc1a054d01633af8d75ba77272186f0021525274ee77b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.351Z"}
  - {"action_id":"ACT-REQ-041","target_file":"docs/requirements/REQ-099.md","target_content_sha256":"4bf6d44cfa4e374651a11f32a68df6f240eb5262868f33fc759c2cd2fd0889cd","check_scope":{"heading":"## 要件","start_line":14,"end_line":61},"execution_conditions":{"operation":"replace","old_text_sha256":"1eabc925317bf5201d98188fa5d002b9e0f55fdaeb0509ed7bacd296c7924361","new_text_sha256":"5af5a10ec5950738b75f705ae1f3f6cbdcd33cb0c9dec6302b556d859a22e4c4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.225Z"}
  - {"action_id":"ACT-REQ-042","target_file":"docs/requirements/REQ-105.md","target_content_sha256":"55ae4fd5806340cf69a726ccbc3eb66987e94fdaf77c725066b234e0c6dc5e55","check_scope":{"heading":"## 要件","start_line":13,"end_line":31},"execution_conditions":{"operation":"replace","old_text_sha256":"7f550468dcc1bc63cb02b6d2487b8469572d1fc89a132f17f07dbaba48591cba","new_text_sha256":"faea085ef33146024d1536a3f1c926a0dbec7bb440a2033ee6de4d58f9308112","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.664Z"}
  - {"action_id":"ACT-REQ-043","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 要件","start_line":12,"end_line":57},"execution_conditions":{"operation":"replace","old_text_sha256":"13e2dadce1ea4b69e5a0df69316a4a4319487ec88e66e515429eb656e433746e","new_text_sha256":"972183fd72b8f097f42c0095e09853ab20a01b56753aeeae4ef2c0691863833f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.227Z"}
  - {"action_id":"ACT-REQ-044","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 要件","start_line":12,"end_line":57},"execution_conditions":{"operation":"replace","old_text_sha256":"c10138c2039b79662e49451e4a64c94bcffb36961660717d23a6ef2661049373","new_text_sha256":"e8d1775575d70167c2f7d0ae07b4282cbee44f2637c4004bb934a48057912ce2","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.229Z"}
  - {"action_id":"ACT-REQ-045","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 要件","start_line":12,"end_line":57},"execution_conditions":{"operation":"replace","old_text_sha256":"e6a19bb6a2ac80a259deaa2387cebcd6baf46be32f10cdf3cd60fe03f16dd3f2","new_text_sha256":"90ab0957cfe9aadbd56b2c6c300c44f022d84130206b8170966a078ca068db7d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.231Z"}
  - {"action_id":"ACT-REQ-046","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 要件","start_line":12,"end_line":57},"execution_conditions":{"operation":"replace","old_text_sha256":"649b512562c0707a5e6f790d1cf1cd1d68178f1e55d63d1e7fe23c3afba82831","new_text_sha256":"ded6ad0ef42a9c0a778320d162330093cfae4f894b99b92a76b62e9346455b83","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.232Z"}
  - {"action_id":"ACT-REQ-047","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 要件","start_line":12,"end_line":57},"execution_conditions":{"operation":"replace","old_text_sha256":"c5be31f896fdb117bf9842c879c631292933f7a1e504d6bbcf7b6379a51f1edd","new_text_sha256":"56cb2a53a5e86a96356f2cbec6eeccbc83616b120388499008c1bc0dc2e5ea8e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.234Z"}
  - {"action_id":"ACT-REQ-048","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 受け入れ条件対応","start_line":58,"end_line":78},"execution_conditions":{"operation":"replace","old_text_sha256":"21bebfae8f0f8e4fad4943423883aa73f3ce922bb1c9b37460f2a5313313c30e","new_text_sha256":"5a5c9d400c0cb5f77059b16155c969e2d72767e87c58105f8d107d996eb06f8f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":16,"added":16,"removed":16},"executed_at":"2026-11-29T11:19:25.243Z"}
  - {"action_id":"ACT-REQ-049","target_file":"docs/requirements/REQ-110.md","target_content_sha256":"706f84aa67e8fd6abe6e4400d5a6bb6ab74515fadb093b8edbce03c82ee2c2ef","check_scope":{"heading":"## 適用範囲","start_line":79,"end_line":88},"execution_conditions":{"operation":"replace","old_text_sha256":"1e7760b88f43fb9cd125b29bb4a294381fb566875d2f9d2321e68244cc56fcf5","new_text_sha256":"c579d60b818d5ed19f61db0b2dd9b6a0d018bcfc4ec417d39e681f8d31570190","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":5,"added":5,"removed":5},"executed_at":"2026-11-29T11:19:25.245Z"}
  - {"action_id":"ACT-REQ-050","target_file":"docs/requirements/REQ-111.md","target_content_sha256":"6ab54913b62549a13f54e36c1219efdcfc93f237ea618ffd03ae8a2c2ca80fdb","check_scope":{"heading":"## 要件","start_line":12,"end_line":49},"execution_conditions":{"operation":"replace","old_text_sha256":"ce61e258679018451d18a282e0ae75979009a6934849995177ce2ce3924706fc","new_text_sha256":"3d8edf6da96df9bd9e163d3a0529c70d79f35e31849e219289fe7f494fbe60eb","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.450Z"}
  - {"action_id":"ACT-REQ-051","target_file":"docs/requirements/REQ-111.md","target_content_sha256":"6ab54913b62549a13f54e36c1219efdcfc93f237ea618ffd03ae8a2c2ca80fdb","check_scope":{"heading":"## 要件","start_line":12,"end_line":49},"execution_conditions":{"operation":"replace","old_text_sha256":"efdb9732383e9f2308854a22201fa584455beb3d4be1b48a93f342a162e62b85","new_text_sha256":"17d0fdd75977c9c95757b104570474af75d4a4907dc2e9cf0b534827437147c5","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.236Z"}
  - {"action_id":"ACT-REQ-052","target_file":"docs/requirements/REQ-111.md","target_content_sha256":"6ab54913b62549a13f54e36c1219efdcfc93f237ea618ffd03ae8a2c2ca80fdb","check_scope":{"heading":"## 要件","start_line":12,"end_line":49},"execution_conditions":{"operation":"replace","old_text_sha256":"9af763968406acf180d712fe3d768c22c77fbccbbf302f9427dd5c2db577a079","new_text_sha256":"3e23363e7e86ab99b8a6a8c70153644e4622b7d6aa944a6bc0dcb5a5c176071a","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.238Z"}
  - {"action_id":"ACT-REQ-053","target_file":"docs/requirements/REQ-123.md","target_content_sha256":"15bfc22616beefbaa0d4927c49decea2891e93d12f9502e980f294456354046f","check_scope":{"heading":"## 要件","start_line":14,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"9fc3b78e132b260e09284be8c367108244bb5e8a0bd3c0851bd4a566ba838c8a","new_text_sha256":"3cc37c1141034ed5467e7b7616c649f9a3a7c7dfce9405801ffa4021fa077811","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.239Z"}
  - {"action_id":"ACT-REQ-054","target_file":"docs/requirements/REQ-123.md","target_content_sha256":"15bfc22616beefbaa0d4927c49decea2891e93d12f9502e980f294456354046f","check_scope":{"heading":"## 目的","start_line":10,"end_line":13},"execution_conditions":{"operation":"replace","old_text_sha256":"2f0c094ae535d904152541371dfa35b1852eb3676be317691f88920cc525b95f","new_text_sha256":"b934e0ebf04ef5f434a0f0e48f1c5d15a5e702fb1a131c1a6b3bbec19fa009f0","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.247Z"}
  - {"action_id":"ACT-REQ-055","target_file":"docs/requirements/REQ-124.md","target_content_sha256":"b03ab7fee9648b8a05d74d296650e6566f868251d3588f3eb02af8aa1e4a5183","check_scope":{"heading":"## 要件","start_line":16,"end_line":30},"execution_conditions":{"operation":"replace","old_text_sha256":"4d4e5c76ddc29d8db924a5e06ff618954866726cecad36c6c3c5386dce8461e6","new_text_sha256":"22b12dd136cb11343067fe94a6b1ba73b4626aa67b213ffeeec0f27e75d00115","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.240Z"}
  - {"action_id":"ACT-REQ-056","target_file":"docs/requirements/REQ-124.md","target_content_sha256":"b03ab7fee9648b8a05d74d296650e6566f868251d3588f3eb02af8aa1e4a5183","check_scope":{"heading":"## 要件","start_line":16,"end_line":30},"execution_conditions":{"operation":"replace","old_text_sha256":"be45f0df908e4449ccdc786e6f091caf6689893173c9b8d95ce75091fbee1944","new_text_sha256":"18a3775f59ebce1d854bc1d489be6a821e6474cc050d8b981dee37a2c3cf30a3","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.241Z"}
  - {"action_id":"ACT-DECISION-002","target_file":"docs/decisions/DEC-019.md","target_content_sha256":"6dfa1a92a8069b7be85170ef0ae89853b048c15fbbc7c772e8fefefc374555e6","check_scope":{"heading":"## 関連する決定","start_line":35,"end_line":38},"execution_conditions":{"operation":"replace","old_text_sha256":"47791cb4b699ffd7343db90f6a4cd0d95d64aadc2b065879030593219f56e1d6","new_text_sha256":"44d6d725b405f3d42f3e7ec988b9fce01cbd666b6ad1fec07b67e9f1130b62e0","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.981Z"}
  - {"action_id":"ACT-DECISION-003","target_file":"docs/decisions/DEC-022.md","target_content_sha256":"61d624e26526d2b0a1039f107f29602682d6ece15ccc04c4d3899573f41508af","check_scope":{"heading":"## 決定","start_line":22,"end_line":54},"execution_conditions":{"operation":"replace","old_text_sha256":"e40c9ab09be156edfb5041d7cb56f17573d78bb6d990b723a2f24e8cedf1139f","new_text_sha256":"c48c4fe516a5b64811a00312105ce4dec79d0c61fc7c0fedc1f037cde9ae967b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":28,"added":28,"removed":28},"executed_at":"2026-11-29T11:46:27.985Z"}
  - {"action_id":"ACT-DECISION-004","target_file":"docs/decisions/DEC-022.md","target_content_sha256":"61d624e26526d2b0a1039f107f29602682d6ece15ccc04c4d3899573f41508af","check_scope":{"heading":"## 関連する決定","start_line":79,"end_line":88},"execution_conditions":{"operation":"replace","old_text_sha256":"02655a70c328784e7461ea97628e1e6b098afb326652a4a4e0efa5a3ba3e5c6d","new_text_sha256":"0887093c87d24c1560d8f9ca340f4e1df479bc523372a368dc73f6cc2873fef9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.987Z"}
  - {"action_id":"ACT-DECISION-005","target_file":"docs/decisions/DEC-032.md","target_content_sha256":"2200925240deb90c1609ec3a4f62c85502899cd9e21930c6472fca7e58e6a52f","check_scope":{"heading":"## 決定","start_line":20,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"631e9d210512218c74efd7cf5f647f0465e106f1ee48d1752576717b11611f2f","new_text_sha256":"fd8154b3afa0b33ce81659121089dc25992958cb51d9170cd60fa6917b4429fe","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.989Z"}
  - {"action_id":"ACT-DECISION-007","target_file":"docs/decisions/DEC-039.md","target_content_sha256":"893a683cfaf0fa645496ae4796ad5db27618d9db845361344180857a9702a4d2","check_scope":{"heading":"## 決定","start_line":32,"end_line":51},"execution_conditions":{"operation":"replace","old_text_sha256":"7a811c42f79c71f459710306691fdd71349cd31308709ffefeb0a857419a746c","new_text_sha256":"f1bc4a09f9f6a01803d5fb3aa777cbc6ee30da819173b088d40f9ef5b7b2be31","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.990Z"}
  - {"action_id":"ACT-DECISION-009","target_file":"docs/decisions/DEC-042.md","target_content_sha256":"c958e996e36b82665fc9a8e286ef069a2a09b5a749d9448704549a7533ea569d","check_scope":{"heading":"## 決定","start_line":23,"end_line":31},"execution_conditions":{"operation":"replace","old_text_sha256":"2ff2bd862f9a26b24ae31821876d223a5f556215cb7f800d645415b76a9c0712","new_text_sha256":"4151328df962678707c9033fbe1649ce62a792c2a6909d26102593e2d8072906","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.991Z"}
  - {"action_id":"ACT-DECISION-010","target_file":"docs/decisions/DEC-042.md","target_content_sha256":"c958e996e36b82665fc9a8e286ef069a2a09b5a749d9448704549a7533ea569d","check_scope":{"heading":"## 関連する決定","start_line":43,"end_line":47},"execution_conditions":{"operation":"replace","old_text_sha256":"26143e563dfa85a218c1b1f192cc76ad9c105829efae18337e97cf29e4aaecbf","new_text_sha256":"e7ce6fa1177d56eccd84f68a6129b24bff762e3e5d9ae4b47fb65fc10fc2b46b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.992Z"}
  - {"action_id":"ACT-DECISION-012","target_file":"docs/decisions/DEC-047.md","target_content_sha256":"1da7e96dcca99563effb73fb2e2224a98233fec4d7febe6498974634fd37fd92","check_scope":{"heading":"## 決定","start_line":35,"end_line":42},"execution_conditions":{"operation":"replace","old_text_sha256":"95299b235e5d2826cea8e25df081495f34ab6afe1753d3263bf41c094172cb8f","new_text_sha256":"7c713e428d8a800b8e95efbd4689dab7b843ced037cc85e9e1b8381925dacdea","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.830Z"}
  - {"action_id":"ACT-DECISION-013","target_file":"docs/decisions/DEC-048.md","target_content_sha256":"105bce864b84d1de8ba155e999ab0bf44692402b01b550cb700e16a479bbed45","check_scope":{"heading":"## 決定","start_line":31,"end_line":71},"execution_conditions":{"operation":"replace","old_text_sha256":"9e2d9288106cc6b9c3d0164c73c540b0bcd2aca3081571630fddb0b8c37c3171","new_text_sha256":"85bd028fe90278dd6408f20e2b3dc8e4c20669e4f6ba2968c168b61d44f5b0ea","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":31,"added":31,"removed":31},"executed_at":"2026-11-29T11:46:27.993Z"}
  - {"action_id":"ACT-DECISION-014","target_file":"docs/decisions/DEC-048.md","target_content_sha256":"105bce864b84d1de8ba155e999ab0bf44692402b01b550cb700e16a479bbed45","check_scope":{"heading":"## 結果、影響","start_line":72,"end_line":79},"execution_conditions":{"operation":"replace","old_text_sha256":"b14de7dee9704143d66b8d9589530b80866b1e0de5861fb3dfd04116828ad146","new_text_sha256":"c7697e1e81739a82c9097c77c91b41cd8f9f280931d1bfb504747e51ed1d0f11","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.995Z"}
  - {"action_id":"ACT-DECISION-015","target_file":"docs/decisions/DEC-048.md","target_content_sha256":"105bce864b84d1de8ba155e999ab0bf44692402b01b550cb700e16a479bbed45","check_scope":{"heading":"## 関連する決定","start_line":80,"end_line":86},"execution_conditions":{"operation":"replace","old_text_sha256":"257ac08081df851b9d3e6a37f21bcde6a44802dd2b2b2803e8b75eb212296ae2","new_text_sha256":"0fc46b96db0953d342e6a906207fa3ff0a4f6df44763b658e1d34c7a232fd472","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":2,"removed":3},"executed_at":"2026-11-29T11:46:27.996Z"}
  - {"action_id":"ACT-DECISION-017","target_file":"docs/decisions/DEC-049.md","target_content_sha256":"49bb2d0d6888f4142cd29ad307be61724e0aeff71051ebeb8dd3fa76e6bd47d1","check_scope":{"heading":"## 決定","start_line":33,"end_line":46},"execution_conditions":{"operation":"replace","old_text_sha256":"84dd065eb7c0c5bb6676810a3774dd7bab8b3bdc2cab1facf20da40fd906ebab","new_text_sha256":"363a5f901041e5f04ad3a8f9fbb19e90622273ba314b0816891e16fa8d6d851e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.997Z"}
  - {"action_id":"ACT-DECISION-018","target_file":"docs/decisions/DEC-049.md","target_content_sha256":"49bb2d0d6888f4142cd29ad307be61724e0aeff71051ebeb8dd3fa76e6bd47d1","check_scope":{"heading":"## 関連する決定","start_line":53,"end_line":56},"execution_conditions":{"operation":"replace","old_text_sha256":"73cd8bc9696a531e89559e41bfd9929b1f3b5551ec091bf57e6e94cbe2d86677","new_text_sha256":"db2ef5e647295c40c612adb43519cad145a9e84c85019c55b7fcf1fc43c9d9d8","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.998Z"}
  - {"action_id":"ACT-DECISION-020","target_file":"docs/decisions/DEC-051.md","target_content_sha256":"b6f21d5a413b72c9e1403bd92c6fd3ba78f70428e262e9cf2387e01428e0b1e4","check_scope":{"heading":"## 背景","start_line":19,"end_line":22},"execution_conditions":{"operation":"replace","old_text_sha256":"124523432f79eeb871ecb238dfeaffc0a9d70dee21f2d59fca7b13457d392cbf","new_text_sha256":"1fcf419d0f5fc31f114231ef5f7128824e703babc85482751f24c2feb4018ed9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:27.999Z"}
  - {"action_id":"ACT-DECISION-021","target_file":"docs/decisions/DEC-051.md","target_content_sha256":"b6f21d5a413b72c9e1403bd92c6fd3ba78f70428e262e9cf2387e01428e0b1e4","check_scope":{"heading":"## 決定","start_line":23,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"45c7ed5dadead0ef02376cb0e339890408db7c9ffeae85a5fe621158d422c60f","new_text_sha256":"6774276fc9fc259d1773f9b3d523d35116d9be217b2001af17c7e15824919de4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:46:28.001Z"}
  - {"action_id":"ACT-DECISION-024","target_file":"docs/decisions/DEC-054.md","target_content_sha256":"3580e73af311711e851efb68ea2015836313df05cd9de0fe5a5b9443856c780e","check_scope":{"heading":"## 結果、影響","start_line":36,"end_line":43},"execution_conditions":{"operation":"replace","old_text_sha256":"1374245933b3665899e2a0fd565007e7397c21aec85c8b7666514c430b49d2e3","new_text_sha256":"879249947705fd70086e0958a8695b86aa353947d5b7fb789e29dc58fe4e3c67","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.002Z"}
  - {"action_id":"ACT-DECISION-026","target_file":"docs/decisions/DEC-055.md","target_content_sha256":"e9091ef0d2d01dedb25010e462b09aa8de2aa299e83de99d94e89f1d44a2080d","check_scope":{"heading":"## 決定","start_line":28,"end_line":42},"execution_conditions":{"operation":"replace","old_text_sha256":"92c4018f749eb7edf8dbb78da0017e4cd81a98b1a03b756d32a0662ab85624c2","new_text_sha256":"bcd1df4a06879f563d6f0d8414e8b05078d289ec3927dcf1d8e6b6d644864ef9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.003Z"}
  - {"action_id":"ACT-DECISION-028","target_file":"docs/decisions/DEC-057.md","target_content_sha256":"96b2f40804f130bd0f2c9823111cdfb0f4cc6e250c782c8242bebab3bd9324b8","check_scope":{"heading":"## 決定","start_line":31,"end_line":34},"execution_conditions":{"operation":"replace","old_text_sha256":"d21de56c53d0ace4c5f7c5248b449ed9bc75572a889f1a75dfce101eb249e20a","new_text_sha256":"0c4d65496a8432173bd258bdd66df57a79947b9595fc7bf62cf380220d10c821","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.250Z"}
  - {"action_id":"ACT-DECISION-029","target_file":"docs/decisions/DEC-065.md","target_content_sha256":"dc2f603b4378774ca86dc625950f9769133a871cbbda8cb7d5d930d4135b330a","check_scope":{"heading":"## 決定","start_line":16,"end_line":38},"execution_conditions":{"operation":"replace","old_text_sha256":"f64bcb0fe81971cf177d53ff782d3f02cf0c246cc6cea30cc0bf9980f7c8a7db","new_text_sha256":"e7d74496f6e398bed67f0901526720be5d7b8883ca8ca2196bf63b7f98f78b2d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.251Z"}
  - {"action_id":"ACT-DECISION-030","target_file":"docs/decisions/DEC-065.md","target_content_sha256":"dc2f603b4378774ca86dc625950f9769133a871cbbda8cb7d5d930d4135b330a","check_scope":{"heading":"## 関係","start_line":50,"end_line":55},"execution_conditions":{"operation":"replace","old_text_sha256":"499dcc639faf6cab2fd8404014e033c75e6dbb21979a617c87caa1e97b759d1b","new_text_sha256":"87b61fc27823fc380a508e8e5d4780bcc392beb9a75d1fbebb8a16c3c7626129","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.252Z"}
  - {"action_id":"ACT-DECISION-032","target_file":"docs/decisions/DEC-066.md","target_content_sha256":"744037b17ac7774d6752c88def7089fa011ee09c6ede4bc594210fb78ad19c0c","check_scope":{"heading":"## 決定","start_line":19,"end_line":34},"execution_conditions":{"operation":"replace","old_text_sha256":"42e6bfb11c86a9557ffb2245780f2bc524aa859f18e8d5af9f52d8ad031c633b","new_text_sha256":"ca188d75dfd47d1349c564dd154c463f35223f6335f6a62d4b1660f4e62994e4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":13,"added":9,"removed":13},"executed_at":"2026-11-29T11:19:24.748Z"}
  - {"action_id":"ACT-DECISION-033","target_file":"docs/decisions/DEC-066.md","target_content_sha256":"744037b17ac7774d6752c88def7089fa011ee09c6ede4bc594210fb78ad19c0c","check_scope":{"heading":"## 代替案","start_line":35,"end_line":39},"execution_conditions":{"operation":"replace","old_text_sha256":"b4529195263e60f49ca80e2b2fb6db52a767db5eedf02ce590f78e5ce62363a4","new_text_sha256":"b3e28a9ef21b0f77863d86562b084dbb104dc2124b96834474761e098cf52cdd","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":1,"removed":2},"executed_at":"2026-11-29T11:19:24.749Z"}
  - {"action_id":"ACT-DECISION-034","target_file":"docs/decisions/DEC-066.md","target_content_sha256":"744037b17ac7774d6752c88def7089fa011ee09c6ede4bc594210fb78ad19c0c","check_scope":{"heading":"## 結果と影響","start_line":40,"end_line":45},"execution_conditions":{"operation":"replace","old_text_sha256":"615abbe5f90edf971f9bc42056a1489a0cdab3c38c3f432d34bcfcc14d2b73d8","new_text_sha256":"997a8cc802038125f829df58fbba8686a6699e9264c461c47209b541a4d2935b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.750Z"}
  - {"action_id":"ACT-DECISION-035","target_file":"docs/decisions/DEC-067.md","target_content_sha256":"7a9e8c482a95f137c615683f168d5f6c0c5efeb1329094b12c5f9c3b68a761ad","check_scope":{"heading":"## 決定","start_line":23,"end_line":30},"execution_conditions":{"operation":"replace","old_text_sha256":"8566d3c644ea49badfd010d2f3b9e9498706de559523844d53d961f36c696e30","new_text_sha256":"a61e7322eed4ec893f0af8ec992e2412aa6f2c90b5e65e5c70ead68874bea771","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.254Z"}
  - {"action_id":"ACT-DECISION-036","target_file":"docs/decisions/README.md","target_content_sha256":"f816c8ad1690dcc2b2135182086d93b500cee41cebd6cac195b9854f563e4183","check_scope":{"heading":"### 憲章・基本原則","start_line":153,"end_line":159},"execution_conditions":{"operation":"replace","old_text_sha256":"c1dacbca0732ab2231e50a59803ba25d307bb94deace1110064be41598348fd7","new_text_sha256":"019c556c5dd7fa0fcb2d7865a02ac4fe132154dcb0f984f683fdb25c851d1070","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.004Z"}
  - {"action_id":"ACT-DECISION-037","target_file":"docs/decisions/README.md","target_content_sha256":"f816c8ad1690dcc2b2135182086d93b500cee41cebd6cac195b9854f563e4183","check_scope":{"heading":"### 配布基盤・ソースモデル","start_line":160,"end_line":171},"execution_conditions":{"operation":"replace","old_text_sha256":"e7ba3748c6d4732a21dcac51a1b9ad2fddae704968cd38ea8e51b1779c67a8f5","new_text_sha256":"9e6269b7228a38dbfe72a5b41648b83e59c949895c508b2f5e7d0b0e9c84ddb7","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.007Z"}
  - {"action_id":"ACT-DECISION-038","target_file":"docs/decisions/README.md","target_content_sha256":"f816c8ad1690dcc2b2135182086d93b500cee41cebd6cac195b9854f563e4183","check_scope":{"heading":"### ワークフロー・委譲契約","start_line":172,"end_line":190},"execution_conditions":{"operation":"replace","old_text_sha256":"bd31e62c4662f5fc8e50c06eeedb3b70fc52f9b42090176aa99d19e71dcf70ea","new_text_sha256":"0f2c4dc4d9d08d8dfc44fc14912019138e97ab5fab1a47548d456542e8d089b1","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.009Z"}
  - {"action_id":"ACT-DECISION-039","target_file":"docs/decisions/README.md","target_content_sha256":"f816c8ad1690dcc2b2135182086d93b500cee41cebd6cac195b9854f563e4183","check_scope":{"heading":"### 整合性・IR 体系","start_line":191,"end_line":219},"execution_conditions":{"operation":"replace","old_text_sha256":"a7f617f3f1873519ccea96cc45a4e1d88c018ecb49b1b1375c05f114aed1bcd3","new_text_sha256":"3e6cda4c373cde3e6c0fcdb6044991bf194af11335b0a484e5346a57c41a72dd","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":22,"added":22,"removed":22},"executed_at":"2026-11-29T11:46:28.011Z"}
  - {"action_id":"ACT-DESIGN-001","target_file":"docs/designs/commands/backlog-auto.md","target_content_sha256":"a96228a6b1ec1c509473365676e888adf7377ae90c16bbdf94422d58d14af0a1","check_scope":{"heading":"## 目的","start_line":17,"end_line":22},"execution_conditions":{"operation":"replace","old_text_sha256":"deeee1ff995ef927cfa14dc5608e1b349016926f1e8037d00ac6e50158882256","new_text_sha256":"4ccfa2acb7b6ada2618e8e01f26e31534c676e96e6e5367adecc047b20b08675","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.580Z"}
  - {"action_id":"ACT-DESIGN-002","target_file":"docs/designs/commands/backlog-auto.md","target_content_sha256":"a96228a6b1ec1c509473365676e888adf7377ae90c16bbdf94422d58d14af0a1","check_scope":{"heading":"## 工程境界チェックポイント","start_line":27,"end_line":32},"execution_conditions":{"operation":"replace","old_text_sha256":"2b242468d0cd9d8f35cbc62c50a89b55bb053d7c5ef5e52aef4806c5b51ff76a","new_text_sha256":"0ae900bab1689999e6762ceca2687224946b0a17e2af2e3140835c2f1668619b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.256Z"}
  - {"action_id":"ACT-DESIGN-003","target_file":"docs/designs/commands/backlog-review.md","target_content_sha256":"6cc2cfd824c1f90de14d45534bf303f6fe132c8bebaa7c3b64f150f2da78b7aa","check_scope":{"heading":"## adversarial-review 挿入境界（backlog-review）","start_line":188,"end_line":245},"execution_conditions":{"operation":"replace","old_text_sha256":"773b3a864f04ae35e333ddec1e87df607a52fd87ba9a22c81fbbf28ce2faa9f2","new_text_sha256":"4b97ce6c2d5382793c723d950b3595d6f069b500382415460ca0508f961250c9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":52,"added":52,"removed":52},"executed_at":"2026-11-29T11:47:13.024Z"}
  - {"action_id":"ACT-DESIGN-004","target_file":"docs/designs/commands/backlog-review.md","target_content_sha256":"6cc2cfd824c1f90de14d45534bf303f6fe132c8bebaa7c3b64f150f2da78b7aa","check_scope":{"heading":"## 所有関係と委譲","start_line":73,"end_line":79},"execution_conditions":{"operation":"replace","old_text_sha256":"8bc82f1eb6bededebcf08d6933dff9c1a1d26c2823cbae9fb0e33298468fd505","new_text_sha256":"c1fc080d726927bb59d58e793dc3691497de681d7aababe30697468438874d1e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.020Z"}
  - {"action_id":"ACT-DESIGN-005","target_file":"docs/designs/commands/case-auto.md","target_content_sha256":"c5a4f38c7b3c5847038a90acf72bb766fbce2e0820108f67dfbf94179e4f3733","check_scope":{"heading":"## 所有関係と委譲","start_line":99,"end_line":106},"execution_conditions":{"operation":"replace","old_text_sha256":"655673bacf7239fcfa9e058511982d4a17f15bab03875ad69103726c8f330b42","new_text_sha256":"ddab2fa7d292e11c4f523af9771a3455ee0eefbf4d324fda134b5937dbde5d92","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":4,"added":4,"removed":4},"executed_at":"2026-11-29T11:46:59.776Z"}
  - {"action_id":"ACT-DESIGN-006","target_file":"docs/designs/commands/case-auto.md","target_content_sha256":"c5a4f38c7b3c5847038a90acf72bb766fbce2e0820108f67dfbf94179e4f3733","check_scope":{"heading":"## 現在の動作","start_line":60,"end_line":98},"execution_conditions":{"operation":"replace","old_text_sha256":"7c4eaa79a5302f25e8a7b40396dab897d552eaf70c7d9934f158412c0a55f29c","new_text_sha256":"e4a26e84f5a79f5d84cda64a45a6971adb7a949d377e68d915b8e18bea615a60","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":4,"added":4,"removed":4},"executed_at":"2026-11-29T11:46:28.022Z"}
  - {"action_id":"ACT-DESIGN-007","target_file":"docs/designs/commands/case-auto.md","target_content_sha256":"c5a4f38c7b3c5847038a90acf72bb766fbce2e0820108f67dfbf94179e4f3733","check_scope":{"heading":"## v3 epic-wave-model Design からの吸収","start_line":225,"end_line":232},"execution_conditions":{"operation":"replace","old_text_sha256":"1d3b66879678caec5b31f49e723b7c5f1c08387e3ea3b74528c05e36f99a8876","new_text_sha256":"48475879d968ee70e8fe41b0c59e65b71400b8fde443c75b423c158fd6f174f3","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.026Z"}
  - {"action_id":"ACT-DESIGN-010","target_file":"docs/designs/commands/case-auto/references/stop-propagation.md","target_content_sha256":"39214a28015d244bd83dd1ab4312a26a4de48f6a41c9e5f76f75b8ba770b5397","check_scope":{"heading":"## adversarial-review 由来の停止伝播（case-auto の停止伝播受領）","start_line":12,"end_line":58},"execution_conditions":{"operation":"replace","old_text_sha256":"a7c8395679ae745e2193d222409937acb64ec4481e6c498b5394e9c777676282","new_text_sha256":"8c2c8445238b1f77c06d6648a53606c798545e26b907584b12c422e88453b3a3","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":39,"added":39,"removed":39},"executed_at":"2026-11-29T11:47:13.026Z"}
  - {"action_id":"ACT-DESIGN-011","target_file":"docs/designs/commands/case-close.md","target_content_sha256":"be89be90cf1937e7fc2337c0b5a43be3fbc118e1b4d9273cd7bf702de057c9f9","check_scope":{"heading":"## 所有関係と委譲","start_line":135,"end_line":141},"execution_conditions":{"operation":"replace","old_text_sha256":"8de0ca2dac1645b0f0cede4d307e75471db6438656ab0dc33308b44ecfc32567","new_text_sha256":"22048ba6f60dc855176d2be1254aca46da565c33c370578278d2312795dbc227","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.035Z"}
  - {"action_id":"ACT-DESIGN-012","target_file":"docs/designs/commands/case-close/references/design-inventory-and-final-eval.md","target_content_sha256":"c78779aecaed951c18ec349e24a2f2faf5ec464bc8e7d66735376facd1886e83","check_scope":{"heading":"### 評価と記録","start_line":38,"end_line":52},"execution_conditions":{"operation":"replace","old_text_sha256":"68c3cc15b78f76e41019e05880524db6e6ae4cf2e06197865da0f717810abd05","new_text_sha256":"d197437a39efa4158accf595ff385a2367d5f6fe2953351a5536af88376941b4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":6,"added":6,"removed":6},"executed_at":"2026-11-29T11:19:24.661Z"}
  - {"action_id":"ACT-DESIGN-013","target_file":"docs/designs/commands/case-open.md","target_content_sha256":"4328b899c7a65edb6d9e592e204e340a34a875694fd9b4e522210cce12dddd9a","check_scope":{"heading":"## 承認・HITL 境界","start_line":34,"end_line":39},"execution_conditions":{"operation":"replace","old_text_sha256":"8255443804bb8696414396cf5ccbde5587162faaddc25563536abc5ebf390296","new_text_sha256":"0a2e5b0c96c5330afbdc1d2ee1cbf3fc68cfd8c5f8c0d610a669310bb2a8abfa","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:59.787Z"}
  - {"action_id":"ACT-DESIGN-014","target_file":"docs/designs/commands/case-open.md","target_content_sha256":"4328b899c7a65edb6d9e592e204e340a34a875694fd9b4e522210cce12dddd9a","check_scope":{"heading":"## 所有関係と委譲","start_line":86,"end_line":92},"execution_conditions":{"operation":"replace","old_text_sha256":"8de0ca2dac1645b0f0cede4d307e75471db6438656ab0dc33308b44ecfc32567","new_text_sha256":"22048ba6f60dc855176d2be1254aca46da565c33c370578278d2312795dbc227","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.037Z"}
  - {"action_id":"ACT-DESIGN-016","target_file":"docs/designs/commands/case-ready.md","target_content_sha256":"bb111ac82a5e1787afcae6fcf1a3b4c34027a29add532a4bd66be5c2ca094fb3","check_scope":{"heading":"## 内部構成","start_line":32,"end_line":44},"execution_conditions":{"operation":"replace","old_text_sha256":"2ce0c32b001adf572dcc981717fe14359fe4cc38dc5b5b237005f6cf948aac18","new_text_sha256":"d9ce90fd332d183a3bfcb8d00ef3c7877fc966299cc8b64b76c4f96863187fc5","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.040Z"}
  - {"action_id":"ACT-DESIGN-017","target_file":"docs/designs/commands/case-ready.md","target_content_sha256":"bb111ac82a5e1787afcae6fcf1a3b4c34027a29add532a4bd66be5c2ca094fb3","check_scope":{"heading":"## v3 epic-wave-model Design からの吸収","start_line":59,"end_line":65},"execution_conditions":{"operation":"replace","old_text_sha256":"df45d5249373348d9dd49505ba8c211148194336dda828654363d61e8ccdb1f9","new_text_sha256":"877c0a9800f791aa0d388b478358241b78e653c880123aaba9e77120c699382a","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.041Z"}
  - {"action_id":"ACT-DESIGN-018","target_file":"docs/designs/commands/case-run.md","target_content_sha256":"4c4a3c4278b181001c25b41d7d617be42c27538b04da1988acb1ba185ad55a34","check_scope":{"heading":"## 目的","start_line":27,"end_line":33},"execution_conditions":{"operation":"replace","old_text_sha256":"6bf9273af682104c31982b323f4c1809dd6ee3f9b526b48e692b5cde59409f43","new_text_sha256":"228260fcd9c5cdaedbc45aad8a42d69360b38b2d2f22a8af823a322ac5ad1ea9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.043Z"}
  - {"action_id":"ACT-DESIGN-019","target_file":"docs/designs/commands/case-run.md","target_content_sha256":"4c4a3c4278b181001c25b41d7d617be42c27538b04da1988acb1ba185ad55a34","check_scope":{"heading":"## 入力","start_line":50,"end_line":54},"execution_conditions":{"operation":"replace","old_text_sha256":"f42066e54cae0159504929787ce604928bb98923639324e9f5a19a4d16788f9b","new_text_sha256":"597125caf4fffffa6d272257664e4398d511f127393b0c4991782d289aa3ac2f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.046Z"}
  - {"action_id":"ACT-DESIGN-020","target_file":"docs/designs/commands/case-run.md","target_content_sha256":"4c4a3c4278b181001c25b41d7d617be42c27538b04da1988acb1ba185ad55a34","check_scope":{"heading":"## 現在の動作","start_line":71,"end_line":120},"execution_conditions":{"operation":"replace","old_text_sha256":"2668cc236138eeb080b9bad7bc8e61b8589060f75ce89f3f61fac2c0758f7eb2","new_text_sha256":"c3697df1f181fc93351738faecb73034d91534b7b4e7f7d0f5969044a80df5ee","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.049Z"}
  - {"action_id":"ACT-DESIGN-022","target_file":"docs/designs/commands/case-run/references/gate-semantics.md","target_content_sha256":"7cc6482ccc21ae28d7be7240c2f041de10f0ae670d89d8090bc0cd4723c664ac","check_scope":{"heading":"### Epic Wave 実行モードの廃止（Wave 実行制御の case-auto 移転）","start_line":78,"end_line":83},"execution_conditions":{"operation":"replace","old_text_sha256":"24a5c7e47866800588aa3a04d6d41493b8f950e02a32f6573ad1c063d246c15a","new_text_sha256":"d717dab1bdc563baff2e204cf81353275382b38b7704e1a8b50656cd7cd05d28","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.051Z"}
  - {"action_id":"ACT-DESIGN-023","target_file":"docs/designs/commands/case-run/references/parallel-and-observability.md","target_content_sha256":"aa432a1538174cecc69dc5bd7703bb7a58722a6f75eec94658245a349df66f4b","check_scope":{"heading":"## case-auto 並列委譲モデル（REQ-034-027、REQ-031-015）","start_line":12,"end_line":17},"execution_conditions":{"operation":"replace","old_text_sha256":"4e52cc4b62fadbccd15182f006af7d415ee31526cea404ca1ec4c6ab4978e13e","new_text_sha256":"df2809c8bcd5221cd6bf649c88e9ad3f93b7d20f280c4e25e2db79a955f2b4e6","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.053Z"}
  - {"action_id":"ACT-DESIGN-024","target_file":"docs/designs/commands/case-run/references/supporting-sections.md","target_content_sha256":"cdf8d8155e4a94f5201427e4d8500d7143c9a9065211352ebab7d3a1ca7ad3af","check_scope":{"heading":"## 所有関係と委譲","start_line":12,"end_line":19},"execution_conditions":{"operation":"replace","old_text_sha256":"7c97c3c2531a38a3595f79c37b9fdce88ed80f3b4bce16c775d8506c455d18b1","new_text_sha256":"7c979412e23873018ffe5de74eba22dc68c52937ca9132e8393be8823874660f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:46:28.054Z"}
  - {"action_id":"ACT-DESIGN-025","target_file":"docs/designs/commands/inspect-docs.md","target_content_sha256":"94b34ef3d35ef00195031106d31c55d383a3c0ca3a18438ea6edd49e39257731","check_scope":{"heading":"## 所有関係と委譲","start_line":72,"end_line":78},"execution_conditions":{"operation":"replace","old_text_sha256":"bb77b04b7d8051db9430216fce60199702126f19990d74d291b2b1b6f0284caf","new_text_sha256":"c860a856432f3187b3aa8ace4c4c5b06f4430fa64f4d8427857ac0cf4d1bbe2f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.055Z"}
  - {"action_id":"ACT-DESIGN-026","target_file":"docs/designs/commands/inspect-promote.md","target_content_sha256":"90905118e949f88b4c40b6a8786cb5bd2c4038229b1b0e1ab2f39a68ad61e6e9","check_scope":{"heading":"## adversarial-review 挿入境界（inspect-promote）","start_line":129,"end_line":200},"execution_conditions":{"operation":"replace","old_text_sha256":"52d5cde738908389659e9d0dd613b63895cd335085fcb8643b087f3f0e49a70e","new_text_sha256":"aca991250ea6c37705e120cbb311d33430ef91eff9cbe450a78232b0f24c3bf0","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":66,"added":66,"removed":66},"executed_at":"2026-11-29T11:47:13.028Z"}
  - {"action_id":"ACT-DESIGN-027","target_file":"docs/designs/commands/inspect-promote.md","target_content_sha256":"90905118e949f88b4c40b6a8786cb5bd2c4038229b1b0e1ab2f39a68ad61e6e9","check_scope":{"heading":"## 所有関係と委譲","start_line":62,"end_line":68},"execution_conditions":{"operation":"replace","old_text_sha256":"a642c2011870350eedc5693361fdff52d4cfffa558495e8033bcfd52f8cea5ae","new_text_sha256":"e44595a445cc7161e3a7b266dacb806f779bc9a428d06d72017a721c56840008","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.057Z"}
  - {"action_id":"ACT-DESIGN-028","target_file":"docs/designs/commands/intake-promote.md","target_content_sha256":"76b385990b27f60ffb9e7583030205cb763c8a1f177b3e1b2606d0e3b7d39d8b","check_scope":{"heading":"## adversarial-review 挿入境界（intake-promote）","start_line":161,"end_line":205},"execution_conditions":{"operation":"replace","old_text_sha256":"f0832d94e309142b4ffdc25ed8df80fad124c5e3ef63b635ab381d9608971284","new_text_sha256":"1d2718560e6e0b082051777d885fe6758226241a89a8e14b6fbd6bb8f3040338","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.030Z"}
  - {"action_id":"ACT-DESIGN-029","target_file":"docs/designs/commands/intake-promote.md","target_content_sha256":"76b385990b27f60ffb9e7583030205cb763c8a1f177b3e1b2606d0e3b7d39d8b","check_scope":{"heading":"## 所有関係と委譲","start_line":87,"end_line":93},"execution_conditions":{"operation":"replace","old_text_sha256":"a642c2011870350eedc5693361fdff52d4cfffa558495e8033bcfd52f8cea5ae","new_text_sha256":"e44595a445cc7161e3a7b266dacb806f779bc9a428d06d72017a721c56840008","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.059Z"}
  - {"action_id":"ACT-DESIGN-030","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## 目的","start_line":13,"end_line":23},"execution_conditions":{"operation":"replace","old_text_sha256":"5f2dbda425b2827c5bfe76977e900de9569860fade38a14ee66e610c3286457c","new_text_sha256":"ce9004d75651f517b017bf66153e9a67bc7615795336d229ae51b847dd6f6d5c","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.011Z"}
  - {"action_id":"ACT-DESIGN-031","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## 出力","start_line":65,"end_line":71},"execution_conditions":{"operation":"replace","old_text_sha256":"8e158ddc4a857e8390ca3363669bed44baf80e4a3134a8c1db12b5f02e6b7d97","new_text_sha256":"7d1fa7d975f8f77e62cde9fa7848395ca87585d799714c94e8116ee41bd7aaef","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.013Z"}
  - {"action_id":"ACT-DESIGN-032","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## 現在の動作","start_line":79,"end_line":101},"execution_conditions":{"operation":"replace","old_text_sha256":"ff3cb452e78d6126e542bf60ef61f14ea0e47ed48bb90417e6a55707cb39f309","new_text_sha256":"bac2966d94b5bb43067b0f94e384f1993012d7134037f5062fd9741976308baf","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.015Z"}
  - {"action_id":"ACT-DESIGN-033","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## 自律確定の判定位置とHITLフォールバック","start_line":114,"end_line":133},"execution_conditions":{"operation":"replace","old_text_sha256":"88c43adbafb768047e231468184adc16d464c7397d50ae857c0716e46e351f0e","new_text_sha256":"2810211b0978f7f7228c573702d81d22c6733420a8c24256dc9cd66cadc4fd55","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:47:13.017Z"}
  - {"action_id":"ACT-DESIGN-034","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## adversarial-review 挿入境界（learning-promote）","start_line":161,"end_line":229},"execution_conditions":{"operation":"replace","old_text_sha256":"a5d0cf449bd9182a33e3fb61c5109e4e60db6a3c3c3480e53e07bd1525346d83","new_text_sha256":"b0ee0a04186bfdb66f214ce4d2782fa4b6d385a773a5b8e46d6e0d67ce290023","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":64,"added":64,"removed":64},"executed_at":"2026-11-29T11:47:13.020Z"}
  - {"action_id":"ACT-DESIGN-035","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## See Also","start_line":153,"end_line":160},"execution_conditions":{"operation":"replace","old_text_sha256":"63735e1694a811b9df0a9d0c2cc9a9ad144b72636cbd7ce8cdbac370f6c4289f","new_text_sha256":"38483cb0d93f43f2682677e089dadc6214a10d24e1b28db8d7f5fcab68d996f9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.022Z"}
  - {"action_id":"ACT-DESIGN-036","target_file":"docs/designs/commands/learning-promote.md","target_content_sha256":"5ba7139afaab64cd3e864b45a5d81d4b1648d242ed5e50c8c5784ebcdb3ab7c3","check_scope":{"heading":"## 所有関係と委譲","start_line":102,"end_line":108},"execution_conditions":{"operation":"replace","old_text_sha256":"a642c2011870350eedc5693361fdff52d4cfffa558495e8033bcfd52f8cea5ae","new_text_sha256":"e44595a445cc7161e3a7b266dacb806f779bc9a428d06d72017a721c56840008","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.061Z"}
  - {"action_id":"ACT-DESIGN-037","target_file":"docs/designs/commands/req-define.md","target_content_sha256":"222e4e62f06f8a2351a7341cdf67e64fdf2e42a202fac7e0b1187314fe6e2952","check_scope":{"heading":"## 現在の動作","start_line":59,"end_line":125},"execution_conditions":{"operation":"replace","old_text_sha256":"f4e649796d1b4e3ecac809c4069e6d7dfbd423f8f83f6a666443e497f8b3100d","new_text_sha256":"df468ce955e96d44a9e99b46ad7b0a8cf4541e858e7215878374e32b8eea7f94","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.739Z"}
  - {"action_id":"ACT-DESIGN-039","target_file":"docs/designs/commands/req-define/references/ownership-and-crossrefs.md","target_content_sha256":"2abed368ecf462ad729c277cd6fec942cd6f68d822d6ca39fee96c122dd559cf","check_scope":{"heading":"## 所有関係と委譲","start_line":12,"end_line":18},"execution_conditions":{"operation":"replace","old_text_sha256":"fea74c29133508624f8e2e758cbdca212c3846c48c893dc3d5d9a526d2691008","new_text_sha256":"628826f1f55c2d7c515cd6cc92a74aa6e7466bbdb8e4f2fe62fc8de7ad037706","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.062Z"}
  - {"action_id":"ACT-DESIGN-040","target_file":"docs/designs/foundations/adopted-conventions.md","target_content_sha256":"1e6acb6043d2699162e79ccb8ec0b39b2afcc4c49c1c5720bdd8a19b964c1bd8","check_scope":{"heading":"## 解決手順","start_line":57,"end_line":99},"execution_conditions":{"operation":"replace","old_text_sha256":"691b97ac4109dcb6e1a452778943565633699bfab60d1b2138483382b0cda477","new_text_sha256":"10fccbe299976011047170eb7755172a9d2db8f1091f78700a1ec1121a53d4ac","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":8,"added":8,"removed":0},"executed_at":"2026-11-29T11:19:24.663Z"}
  - {"action_id":"ACT-DESIGN-041","target_file":"docs/designs/foundations/decision-lifecycle.md","target_content_sha256":"41966fbaa0fdccf127e10c1adeafb909406a9472ad6d1e256a3b2af665f6d263","check_scope":{"heading":"#### 部分置換の記録様式","start_line":49,"end_line":59},"execution_conditions":{"operation":"replace","old_text_sha256":"b324f1debde8bdfbf41762715ba8288f6a25c87b1ee5ade594afd856193b734a","new_text_sha256":"45fb58209ef6f92b3ef4064e324198709ced151a1c44eaf12e7f71332bc5c4d2","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.064Z"}
  - {"action_id":"ACT-DESIGN-042","target_file":"docs/designs/foundations/harness-separation-model.md","target_content_sha256":"f1119ba25da3252acfa358b9422398f6fcf6905e678a5ea309d13cbff0509a52","check_scope":{"heading":"### harness 側（実行制御）","start_line":58,"end_line":72},"execution_conditions":{"operation":"replace","old_text_sha256":"903746f623bd20434a7adef737f8c2b11083dec398d8484ecd5f420e81572086","new_text_sha256":"fc97aa0ed725ef971e1cd1cc47530c2ec3de29dd729e40a968c6f1ad22be15fa","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.066Z"}
  - {"action_id":"ACT-DESIGN-043","target_file":"docs/designs/foundations/harness-separation-model.md","target_content_sha256":"f1119ba25da3252acfa358b9422398f6fcf6905e678a5ea309d13cbff0509a52","check_scope":{"heading":"## v4 Harness/Backend adapter 境界への接続","start_line":104,"end_line":113},"execution_conditions":{"operation":"replace","old_text_sha256":"3848669fbcc25a841bc3fb16b483bd5decc427451be3ad0dd128eaa6a0bb2331","new_text_sha256":"98766f274e8132c4f9cca37cdf893e409f45e96f83be87064292b15b93bd0c45","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":7,"added":7,"removed":7},"executed_at":"2026-11-29T11:46:28.067Z"}
  - {"action_id":"ACT-DESIGN-044","target_file":"docs/designs/foundations/multi-host-canonical-model.md","target_content_sha256":"d6d381e880bfe9f4c8591d02dc18d905a2fbdf730b9cd1facc7102d8110f443e","check_scope":{"heading":"## 投影モデルと installer 対象選択","start_line":37,"end_line":51},"execution_conditions":{"operation":"replace","old_text_sha256":"c45dc47eb055fe0e1ed273ac5783c2475e1e13e1499288d3c88c717efad37a0f","new_text_sha256":"b8e94760ac5cf28a44e8f79285588b7519c583c7c55bc195296c8b4009723c38","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":10,"added":10,"removed":10},"executed_at":"2026-11-29T11:46:59.782Z"}
  - {"action_id":"ACT-DESIGN-045","target_file":"docs/designs/foundations/multi-host-canonical-model.md","target_content_sha256":"d6d381e880bfe9f4c8591d02dc18d905a2fbdf730b9cd1facc7102d8110f443e","check_scope":{"heading":"### Codex・Antigravity の配布接続","start_line":30,"end_line":36},"execution_conditions":{"operation":"replace","old_text_sha256":"2e356cc6decdbc5dffa333bc49f5c6d81ad6635e01fcf7f13ea3255f76979bff","new_text_sha256":"fa27b8b88795a2f7d21d26bee8d96815923adaaedd122eda62c3626877c3d348","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.263Z"}
  - {"action_id":"ACT-DESIGN-046","target_file":"docs/designs/foundations/multi-host-canonical-model.md","target_content_sha256":"d6d381e880bfe9f4c8591d02dc18d905a2fbdf730b9cd1facc7102d8110f443e","check_scope":{"heading":"## バックエンド×ホスト接続構成","start_line":52,"end_line":70},"execution_conditions":{"operation":"replace","old_text_sha256":"c78d254f509e207ac3600ddc0e05c160072c9220809a3ce8056e2be000cac5ae","new_text_sha256":"0e5045248560c9496e7329a0346c6181f03bb8013c40f3cc87a2890dcb35e659","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.266Z"}
  - {"action_id":"ACT-DESIGN-047","target_file":"docs/designs/foundations/numbering-policy.md","target_content_sha256":"74dfb9f827834f7b399a308d35221d30df971070786e5562b00e35a52af5e80c","check_scope":{"heading":"### 新規採番","start_line":39,"end_line":47},"execution_conditions":{"operation":"replace","old_text_sha256":"2fc4174a0f6fa7ef4238af18fafbe052359662184a3993d17b3c3e0d43cdc944","new_text_sha256":"03e857a4b732867cf057a4a097a9cd42109cbacfd9662f71f002bec5c934b094","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.434Z"}
  - {"action_id":"ACT-DESIGN-048","target_file":"docs/designs/foundations/numbering-policy.md","target_content_sha256":"74dfb9f827834f7b399a308d35221d30df971070786e5562b00e35a52af5e80c","check_scope":{"heading":"### 廃止時の扱い","start_line":48,"end_line":52},"execution_conditions":{"operation":"replace","old_text_sha256":"8b4b9eb7310fa61ba310bd950dc37360b3c0e312067f59e9ac9d61c589359526","new_text_sha256":"a3a1a0ee5b7cbab09d610d990ea7791d0fe734b0f8d6b777efa044b280c8ce27","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":1},"executed_at":"2026-11-29T11:46:59.770Z"}
  - {"action_id":"ACT-DESIGN-049","target_file":"docs/designs/foundations/operating-model.md","target_content_sha256":"b2365f1d4011da08448986328e8fd859346ddd30c9c47fcb27eec621bb8d9841","check_scope":{"heading":"### 意味境界の正規所有と工程別正式確定の区別（REQ-088-006、REQ-105）","start_line":66,"end_line":81},"execution_conditions":{"operation":"replace","old_text_sha256":"8e7593869951f383be3af07eddc4b9f3b95bd011b8d49007b54ecf0583ed789e","new_text_sha256":"dbecc95e0803bb1bf6dde86d74edffca2905cf71a55fe8ca69e2938607ffa007","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.653Z"}
  - {"action_id":"ACT-DESIGN-050","target_file":"docs/designs/foundations/patterns.md","target_content_sha256":"2d5fc3cde78bf3dd766660e1aeec2015cba8701fa3935b3faa114c764156ceb5","check_scope":{"heading":"## Decision frontmatter 関連REQ宣言（related_reqs）規約と承認記録形式","start_line":175,"end_line":202},"execution_conditions":{"operation":"replace","old_text_sha256":"7b23362c1cc0cbd9f8405c55ab7414d161963d4363a5a85cfd12d384248e5208","new_text_sha256":"9ac347066a090c95d6e360c5adf0257524834275f13ca451401ff3ca2caa0856","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:59.789Z"}
  - {"action_id":"ACT-DESIGN-051","target_file":"docs/designs/foundations/project-extensions.md","target_content_sha256":"6f7b74ef312e4547de3a6e4db1bd14297d719b8b5c6efda61aafe16b45c734f9","check_scope":{"heading":"## 工程拡張の文章品質・書込み規則の共通参照化（B2-2）","start_line":239,"end_line":245},"execution_conditions":{"operation":"replace","old_text_sha256":"85e247ab8c20622eceffce5ff13c262ba74c8b56198ff36fdde5b0688b9b0e56","new_text_sha256":"837d3a895e38c9f933264134ad47618412080a7686594662951152bab4cd1356","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.270Z"}
  - {"action_id":"ACT-DESIGN-052","target_file":"docs/designs/foundations/responsibility-boundaries.md","target_content_sha256":"6f0213e1646bf3058f666b1b4b92ae753de5a9320ef1acc42b71ba4073160483","check_scope":{"heading":"## 意味判断・決定的処理の責務境界","start_line":15,"end_line":22},"execution_conditions":{"operation":"replace","old_text_sha256":"780a6519c1b247216050efb3c7f047ae008518288b46330fb2a3fd2af5e01cff","new_text_sha256":"9c7f49da9b714e5f47e3a4b4549bb30ab93d5f62646603a36081df94e14a8a7d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.069Z"}
  - {"action_id":"ACT-DESIGN-053","target_file":"docs/designs/foundations/responsibility-boundaries.md","target_content_sha256":"6f0213e1646bf3058f666b1b4b92ae753de5a9320ef1acc42b71ba4073160483","check_scope":{"heading":"### REQ-096 と DEC-048 との関係（全面再評価の処遇判定材料）","start_line":110,"end_line":117},"execution_conditions":{"operation":"replace","old_text_sha256":"7b51a862ad89463f4ece2b6f59743a0ba901ae350b23278376e4495e2bbfcda2","new_text_sha256":"d1135f340363b8133105b6609aaa666f17727719f0b69b97cd52cc02005d9172","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.071Z"}
  - {"action_id":"ACT-DESIGN-054","target_file":"docs/designs/foundations/runtime-execution-model.md","target_content_sha256":"035868f540ee1eca78ec863e663af47327b760b88ba7844537fc04b3b940904e","check_scope":{"heading":"## runtime 制御ループ","start_line":61,"end_line":73},"execution_conditions":{"operation":"replace","old_text_sha256":"d2f4fdd1c1668a44bc3a6b4fd8322c7293c438aed660fc585140a5a0162759f5","new_text_sha256":"e4112222c84715b08174328bf69c66fda3dd4f0855f8d9d06ac442d0461d275c","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":6,"added":6,"removed":6},"executed_at":"2026-11-29T11:46:28.073Z"}
  - {"action_id":"ACT-DESIGN-055","target_file":"docs/designs/foundations/runtime-execution-model.md","target_content_sha256":"035868f540ee1eca78ec863e663af47327b760b88ba7844537fc04b3b940904e","check_scope":{"heading":"## 決定的実行・adapter 実行との接続","start_line":78,"end_line":81},"execution_conditions":{"operation":"replace","old_text_sha256":"8aaddcccaf4b147a6b64c44ec3b743e921932879d6537aaf708cc17923e1e9eb","new_text_sha256":"61e0e89f8d9f27ae26cf6ea98d8b537e8c786e1f31eeb2e3df63daaef25729d3","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.074Z"}
  - {"action_id":"ACT-DESIGN-056","target_file":"docs/designs/foundations/system.md","target_content_sha256":"49c16c0b835a0cd027de127e10b16cba0a4169e7fa53cb50d01ea89806cbf1bf","check_scope":{"heading":"## Workflow Architecture Inventory","start_line":82,"end_line":105},"execution_conditions":{"operation":"replace","old_text_sha256":"f0a9d976dd0aa18996252e1e582fc0ac85b1ba9919091287bcfa6067c229928e","new_text_sha256":"082c5d19c1403c20d857f3f76da8d75098a4284c3a08e3a9bc6a4cff9a360838","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:19:24.570Z"}
  - {"action_id":"ACT-DESIGN-057","target_file":"docs/designs/foundations/system.md","target_content_sha256":"49c16c0b835a0cd027de127e10b16cba0a4169e7fa53cb50d01ea89806cbf1bf","check_scope":{"heading":"## 基礎設計書へのナビゲーション","start_line":118,"end_line":134},"execution_conditions":{"operation":"replace","old_text_sha256":"85ccd16c1c65bb1b2448eee04a3757935659ef4e68f8143253e8febbf37af859","new_text_sha256":"de9fe244ace9f8b17d8b486661402cb0f6c766c539af991fe68cb57a07514628","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.272Z"}
  - {"action_id":"ACT-DESIGN-058","target_file":"docs/designs/foundations/traceability-model.md","target_content_sha256":"320a63dac148ff8ec721516b05ed8b40db75b42cc244feadd0db10a581459f30","check_scope":{"heading":"# ADF Traceability モデル（Change / Evidence 中心）","start_line":16,"end_line":156},"execution_conditions":{"operation":"replace","old_text_sha256":"81e6f354f043b9411319a2fe2049044b3d4e843a7dca953a7bd0af57cc330670","new_text_sha256":"75a325956be858ddca78d93fdfeeeb46c50fd243f8e29d852fa68b8f1ac8a78b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":136,"added":136,"removed":136},"executed_at":"2026-11-29T11:19:24.150Z"}
  - {"action_id":"ACT-DESIGN-059","target_file":"docs/designs/integrity/checker-execution-contracts.md","target_content_sha256":"6049ccad5b9a0178748a9971ea4f7472960942dad505ddfd7bb9432a53bc7bb3","check_scope":{"heading":"## 再帰ファイル探索と CLI 引数解析の標準API移行","start_line":128,"end_line":149},"execution_conditions":{"operation":"replace","old_text_sha256":"dd677fc48aa73632b4e4a97c764edd2e7fe4ec09ffb2a6c7cce8c6c643975f67","new_text_sha256":"10f490233cc51a62b4c048e282785db216b0e29514eaf4534398dc061c101b9e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.754Z"}
  - {"action_id":"ACT-DESIGN-060","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## 目的","start_line":20,"end_line":23},"execution_conditions":{"operation":"replace","old_text_sha256":"d3c3fea3fcf28269d539266cdb02c0046d9469c23cbdc45893a7c62e3435c31c","new_text_sha256":"21808c50aab426b376cc4a35bfb5272958ce91de703032f8980b3e8ed0e6e7aa","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.339Z"}
  - {"action_id":"ACT-DESIGN-061","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## 配布テキスト成果物の対象モデル","start_line":37,"end_line":45},"execution_conditions":{"operation":"replace","old_text_sha256":"142053561208b9448abe5d3a3220a7d47da70fbcefd97fc201049f4635bd02fb","new_text_sha256":"8c10af7493f9ca42bc930be8c56009c51bd44710974efa2974bfaf87d0352ab1","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T11:19:24.328Z"}
  - {"action_id":"ACT-DESIGN-062","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## projection の分離","start_line":116,"end_line":137},"execution_conditions":{"operation":"replace","old_text_sha256":"6011e0e53f6197fc72781f8805160eed2b3ce20b6d25975ce5d464d11577cde1","new_text_sha256":"233356302ae45122432c8c91f86b091ee765bbbbf724dd746cbdd88e0a34e25f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":11,"added":9,"removed":11},"executed_at":"2026-11-29T11:19:24.331Z"}
  - {"action_id":"ACT-DESIGN-063","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## 事前書き込み gate と最終 gate の契約","start_line":138,"end_line":150},"execution_conditions":{"operation":"replace","old_text_sha256":"aca9dbbd6955d41863c561a6b1d002345f51259f655b7dfa8f6da971cdb13d3d","new_text_sha256":"618da34a280a8d4856ca59c86630087f20139a79a3ea7e802d6e959fd51264b9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.335Z"}
  - {"action_id":"ACT-DESIGN-064","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## repo-local Plugin の配布除外と自己ホスト投影（runtime-package-boundary.md から移管〔REQ-123-003〕）","start_line":196,"end_line":203},"execution_conditions":{"operation":"replace","old_text_sha256":"734f6a1ec6a0a2f530780944e473a068fd127b2cd9b6ad5d43a2ae81da434c6b","new_text_sha256":"b91433c4daacd05ded5559f7e280ff8555bbf644eb7a99ff3f0238a0631dafdd","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:46:59.780Z"}
  - {"action_id":"ACT-DESIGN-065","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## 関連 Design と実装詳細の帰属","start_line":204,"end_line":209},"execution_conditions":{"operation":"replace","old_text_sha256":"39e473d12a653dd557f20258af70fda824ef0de82260a88b5271fef6844e3d81","new_text_sha256":"d900db1c5e4d41d7aa569cc31bfeecf970013a5e687b9c8bb62ce7a64cbf92cd","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T11:19:24.343Z"}
  - {"action_id":"ACT-DESIGN-066","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## 安定実装契約","start_line":158,"end_line":173},"execution_conditions":{"operation":"replace","old_text_sha256":"ba708d3bc17852a4351573ea64ffc3babb12858056567c218d052f88c408df1d","new_text_sha256":"9bf691543d2930627438758557f2ed3fa449cd52ed79c78cfe8aa69f2643d938","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":4,"added":3,"removed":4},"executed_at":"2026-11-29T11:19:24.337Z"}
  - {"action_id":"ACT-DESIGN-067","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"## 配布物本文の記述規則","start_line":46,"end_line":66},"execution_conditions":{"operation":"replace","old_text_sha256":"7a4dfda02982c536f9174bdcf210f4d263eb9f324b417e55f1120607e2e11f8f","new_text_sha256":"6ac5a0ece228369c23afb98b507687bcc70f134619a2d855aaa8e01de5ddc98e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:19:25.276Z"}
  - {"action_id":"ACT-DESIGN-068","target_file":"docs/designs/integrity/distribution-boundary.md","target_content_sha256":"875f31d8184c9dc007826716b6295fe65c03c97d8078d70c574edb6ea5adf152","check_scope":{"heading":"### 現行の境界","start_line":189,"end_line":195},"execution_conditions":{"operation":"replace","old_text_sha256":"33a65c6194a92cf8e283f9e3d4d95939968decf15100c940ce7b3ba61a90ec4d","new_text_sha256":"cfc4b244d4f839f2bdc22172f0044f6d1bb86d2dcab6d86df597f8fe3aad8905","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.278Z"}
  - {"action_id":"ACT-DESIGN-070","target_file":"docs/designs/integrity/integrity-contracts.md","target_content_sha256":"40e2cc822de25f786e26f0539d7d5dfd177b03aa8953e43b28fd912c25ec14af","check_scope":{"heading":"## 実行プロファイル分離","start_line":418,"end_line":495},"execution_conditions":{"operation":"replace","old_text_sha256":"fbd419c3889dad8c16f7d7dbdf025995bdf3552224fe2f27cd52bd32ba0da7ab","new_text_sha256":"425c6118dcc96d96cb7d3fe047e6d396b871abb43f7c0c71a75608cb952b928d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":70,"added":39,"removed":70},"executed_at":"2026-11-29T12:19:38.724Z"}
  - {"action_id":"ACT-DESIGN-072","target_file":"docs/designs/integrity/integrity-rule-catalog.md","target_content_sha256":"608c436a801c22b102e219e8f3ad3160dc8cb8e5b36396ce7d8f015d983f05a1","check_scope":{"heading":"### AG-005 規則群（lint_skills.ts、層1〜2記述基準機械検査）","start_line":196,"end_line":213},"execution_conditions":{"operation":"replace","old_text_sha256":"1038998a3bb16fd5ef1b9f6915200bd4f373d4743f39274ad8ca58e892bc5efe","new_text_sha256":"0ce4ea409d30cd4a338d1c76084679b3d137ca2abbb54c492035319b519fcfb4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.577Z"}
  - {"action_id":"ACT-DESIGN-073","target_file":"docs/designs/integrity/local-verification-gates.md","target_content_sha256":"5f69be2d082f2fb9810878af3b80cb9b3280cf992eb750f807ff5aa52ee4c347","check_scope":{"heading":"# ローカル検証ゲート Design","start_line":9,"end_line":47},"execution_conditions":{"operation":"replace","old_text_sha256":"f6b2c26602ff8d9591fb1ef3cd72f897419fb4b9d6f51654666036b2f6f51428","new_text_sha256":"2aecf586c98efd370061e0d521a366f18a39c599a24074bcb21af79042509c6f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.284Z"}
  - {"action_id":"ACT-DESIGN-074","target_file":"docs/designs/integrity/validator-split-criteria.md","target_content_sha256":"7ac8184f6d43b8d203f6ddf4f162884a1392b1f9d54af2bc22931520fd85e483","check_scope":{"heading":"## validator の責務境界","start_line":17,"end_line":26},"execution_conditions":{"operation":"replace","old_text_sha256":"9e5b40940db34eb82dd62ce3361e91b224b2bdbb1f964c7a0b24b87df9d85a2d","new_text_sha256":"fdf12638922595b7a131e51c0478f3900be630d7a7c8b0dc09082e5754183914","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:19:25.285Z"}
  - {"action_id":"ACT-DESIGN-075","target_file":"docs/designs/local/install-script-usability.md","target_content_sha256":"5b7eb9162b618dee6ad3179d4ed025ca6abdbd85c06f975c23f6dcb2218a5b73","check_scope":{"heading":"### stale 管理投影物の廃止時クリーンアップと同期完了条件","start_line":86,"end_line":108},"execution_conditions":{"operation":"replace","old_text_sha256":"314aa6ef6421e53267e1a0ddc9fbf451e5bf6032226829d125a41694aa99adf6","new_text_sha256":"bc8a92d5c7a8c24a75cf72fb6002552a022d13ccd5c65a6f0fc3113c6645e349","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":0,"removed":2},"executed_at":"2026-11-29T12:19:38.757Z"}
  - {"action_id":"ACT-DESIGN-076","target_file":"docs/designs/local/install-script-usability.md","target_content_sha256":"5b7eb9162b618dee6ad3179d4ed025ca6abdbd85c06f975c23f6dcb2218a5b73","check_scope":{"heading":"## v4 adapter 境界への接続","start_line":302,"end_line":307},"execution_conditions":{"operation":"replace","old_text_sha256":"099a243ce167f9c546bacf45f4f405f512470ad733e03e881840c0692a58f0d7","new_text_sha256":"aa1da3f0e522c67cca58a635c76ce06543dbf22b0c239a1f8a838db54b17f5ec","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.079Z"}
  - {"action_id":"ACT-DESIGN-077","target_file":"docs/designs/local/install-script-usability.md","target_content_sha256":"5b7eb9162b618dee6ad3179d4ed025ca6abdbd85c06f975c23f6dcb2218a5b73","check_scope":{"heading":"### ジャンクション状態の判定と自己修復（runtime-package-boundary.md から移管〔REQ-123-003〕）","start_line":109,"end_line":123},"execution_conditions":{"operation":"replace","old_text_sha256":"140ada4e512b814fe28d6221f647d95c575244814dd2d83ae15197479d4f9727","new_text_sha256":"e0ecbad6b3acb60e1ab906da0bc481a2569fe7a50c1cdbe6d542bf40edc8d330","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":10,"added":10,"removed":10},"executed_at":"2026-11-29T11:19:25.287Z"}
  - {"action_id":"ACT-DESIGN-078","target_file":"docs/designs/local/install-script-usability.md","target_content_sha256":"5b7eb9162b618dee6ad3179d4ed025ca6abdbd85c06f975c23f6dcb2218a5b73","check_scope":{"heading":"### 機械工程 script の実行時前提の導入時検証（REQ-009-053、REQ-009-054）","start_line":145,"end_line":157},"execution_conditions":{"operation":"replace","old_text_sha256":"13fae9b11cdcbde1016976e9320125efd8ef6ce5440ae313d7c868900d4d8351","new_text_sha256":"24b839d43f727841d269745b5e3546063104a46985de2410fac4cf188ef42a43","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.289Z"}
  - {"action_id":"ACT-DESIGN-079","target_file":"docs/designs/local/local-case-file.md","target_content_sha256":"205d587716348847f7275c8c174e7764d8ccd1632e00475a311520c74def0215","check_scope":{"heading":"## v4 adapter 境界への接続","start_line":207,"end_line":212},"execution_conditions":{"operation":"replace","old_text_sha256":"2910a5cc486db6295c66396249e471bd327720fc0d2cbdbcc5350e9a28d609eb","new_text_sha256":"ccc050134e63d11dfdc7e1faaf492d87de2691020fd544cbf55a525324af3734","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.081Z"}
  - {"action_id":"ACT-DESIGN-080","target_file":"docs/designs/local/runtime-package-boundary.md","target_content_sha256":"d8a585f92faf30fa4184b0a6f9d29f13f2867077de30a829a3443f7bf3961e63","check_scope":{"heading":"### 本体リポジトリ（self-hosting）","start_line":47,"end_line":63},"execution_conditions":{"operation":"replace","old_text_sha256":"b4293f39a19a13be74c858b9c7259a9f3e7aba9992fcb685830c027ed153cebf","new_text_sha256":"4a319eaa9ba962b2626db75844ea7dcb7212deeafd367999addf7390284e78ab","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.728Z"}
  - {"action_id":"ACT-DESIGN-081","target_file":"docs/designs/local/runtime-package-boundary.md","target_content_sha256":"d8a585f92faf30fa4184b0a6f9d29f13f2867077de30a829a3443f7bf3961e63","check_scope":{"heading":"## 導入方式ポリシー（Installation Method Policy）","start_line":82,"end_line":94},"execution_conditions":{"operation":"replace","old_text_sha256":"6f2992d9ded417db46ffaa52dc1b8d4b241fc9908228b5e02fb8b5495ef7a33a","new_text_sha256":"bbfc7cccb250ab8a70a7051e6f470314cfa2f1fd31f9e969190439fa968378f5","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.731Z"}
  - {"action_id":"ACT-DESIGN-082","target_file":"docs/designs/local/runtime-package-boundary.md","target_content_sha256":"d8a585f92faf30fa4184b0a6f9d29f13f2867077de30a829a3443f7bf3961e63","check_scope":{"heading":"## scripts 公開入口と内部配置","start_line":105,"end_line":114},"execution_conditions":{"operation":"replace","old_text_sha256":"456e971754ffc4b61282bb029b3faffa6c72e38dbd8935ca7bf680a2a41e74c9","new_text_sha256":"5dad34f28437e3ee480e2bca2ad6d18183215c44d9e4ac31099ffe1e42305f80","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":1,"removed":2},"executed_at":"2026-11-29T12:19:38.733Z"}
  - {"action_id":"ACT-DESIGN-083","target_file":"docs/designs/local/runtime-package-boundary.md","target_content_sha256":"d8a585f92faf30fa4184b0a6f9d29f13f2867077de30a829a3443f7bf3961e63","check_scope":{"heading":"### ジャンクション状態の判定と自己修復","start_line":130,"end_line":133},"execution_conditions":{"operation":"replace","old_text_sha256":"758e208b6ca749420c1a9180948e9e33d7253be9f3985c416bf932e48917a61b","new_text_sha256":"0b363f0be99cd3e4126bfc84f91a9a505f47de07f1e88220058e60447c321b13","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.291Z"}
  - {"action_id":"ACT-DESIGN-084","target_file":"docs/designs/local/third-party-skill-management.md","target_content_sha256":"b98c58c5273d0e00204744e66d886bdfcdd64499e0fcba3dd1171e199bc389c6","check_scope":{"heading":"# third-party Skill 管理 Design","start_line":10,"end_line":121},"execution_conditions":{"operation":"replace","old_text_sha256":"1cd5d66726ea792323a3b3eb0618dc4c5bf17ef5a7bf2762f23ce5c5589601a6","new_text_sha256":"544a3db98543634de0dda47a98cbd0f7b122cf4185e1fefc3982cd4b45c957fa","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":73,"added":67,"removed":73},"executed_at":"2026-11-29T11:19:24.157Z"}
  - {"action_id":"ACT-DESIGN-085","target_file":"docs/designs/quality/quality-gate-model.md","target_content_sha256":"6b3490db2947c053d185c9bb35f997e290497525316297689517053b2c9ab044","check_scope":{"heading":"## 統制種別と必要性（REQ-103-018・019）","start_line":122,"end_line":148},"execution_conditions":{"operation":"replace","old_text_sha256":"def3a481fb29cb1f7797a30d73b9fee246b022840c40b517a7949cf2f482b8ed","new_text_sha256":"f976fd71a1c4c99ae7219edee7196b0f28477e2843a140afe665677b99540956","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.040Z"}
  - {"action_id":"ACT-DESIGN-086","target_file":"docs/designs/quality/quality-gate-model.md","target_content_sha256":"6b3490db2947c053d185c9bb35f997e290497525316297689517053b2c9ab044","check_scope":{"heading":"## Verifier 分類","start_line":117,"end_line":121},"execution_conditions":{"operation":"replace","old_text_sha256":"d9552d14d87d754215870cd20f1a384c4d800a6ebb1f2d2be7d48f5c65ba26f6","new_text_sha256":"6daef910f2cc0c6a646f60dcb499883bf8e3d67b39ab4a885632dc828f00ecfb","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.084Z"}
  - {"action_id":"ACT-DESIGN-087","target_file":"docs/designs/README.md","target_content_sha256":"205da3013a4326cc9dd8abc5148c5181bb07e2705b501beb7d898b7fbda38048","check_scope":{"heading":"### skill Design 一覧（`designs/skills/`）","start_line":101,"end_line":141},"execution_conditions":{"operation":"replace","old_text_sha256":"e2dcc49a80b31cad3fd7c0bc9e3a80158605e7a30b5f4b3c7969c6e38f420909","new_text_sha256":"15902a6984cc8a85b479477189b24a6ab3f683c6d0d24ccf58777c5588fd93b8","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":26,"added":26,"removed":26},"executed_at":"2026-11-29T11:46:59.773Z"}
  - {"action_id":"ACT-DESIGN-088","target_file":"docs/designs/README.md","target_content_sha256":"205da3013a4326cc9dd8abc5148c5181bb07e2705b501beb7d898b7fbda38048","check_scope":{"heading":"#### integrity/（整合性契約、ルール）","start_line":207,"end_line":227},"execution_conditions":{"operation":"replace","old_text_sha256":"8f4ece508bc9a5594e6388ded24f518f0ffd2af1f82274649d430180029f19b5","new_text_sha256":"2459584690c0742987ed725c642eaa4010ea9059da46e7144b46e19ea6a80c00","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.741Z"}
  - {"action_id":"ACT-DESIGN-089","target_file":"docs/designs/README.md","target_content_sha256":"205da3013a4326cc9dd8abc5148c5181bb07e2705b501beb7d898b7fbda38048","check_scope":{"heading":"### 横断 Design 一覧（`designs/workflows/`）","start_line":142,"end_line":158},"execution_conditions":{"operation":"replace","old_text_sha256":"4a78b16cf9d6eaf36198c92ddc85e49cc7d9f62d0178a6c8d7fd32ad08984c56","new_text_sha256":"81f2bd0ac35a7a6a56040cb6c3c4269d4253306472773024a1c70a20cdb8392f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.017Z"}
  - {"action_id":"ACT-DESIGN-090","target_file":"docs/designs/responsibilities/artifact-contracts.md","target_content_sha256":"0f0cce754463e02725074cebf84d14e9036a2d826cc595810e643d720f37584b","check_scope":{"heading":"### テンプレート種別別参照先","start_line":222,"end_line":233},"execution_conditions":{"operation":"replace","old_text_sha256":"27d23ca756c35e7ddc0bc74fcd0e4f7557234e1c83226962c5c3c8fc2ccd5af5","new_text_sha256":"d1a0e22f1d7dabcb2fd5e1d77bb291875d7486d36289e1cf26ae6212e7e7e06e","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.294Z"}
  - {"action_id":"ACT-DESIGN-091","target_file":"docs/designs/responsibilities/custom-tool-contracts.md","target_content_sha256":"24245eb9981911973ddd29e53d19a55e896a98aa0cb7b42fd80772fdd8c598c4","check_scope":{"heading":"## v4 adapter 経由の harness 接続","start_line":122,"end_line":135},"execution_conditions":{"operation":"replace","old_text_sha256":"ce572399b1cf6940afe6629ccbafdb3d289b30b4912b3c0064045b24748185c7","new_text_sha256":"427f9c3a656dadf320df6c8c7826f71f785b99e72237848f019afea15b2181e6","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.086Z"}
  - {"action_id":"ACT-DESIGN-092","target_file":"docs/designs/responsibilities/custom-tool-contracts.md","target_content_sha256":"24245eb9981911973ddd29e53d19a55e896a98aa0cb7b42fd80772fdd8c598c4","check_scope":{"heading":"## 対象操作の境界（初期セット）","start_line":39,"end_line":100},"execution_conditions":{"operation":"replace","old_text_sha256":"a9620f210dbd23ba22cb97ca20118bca78df8e0d5db772db921674c7813d41e8","new_text_sha256":"0913de441f3c3ed81eeb17dd60ab16383aa7de1f3af31326f1797cbd90faa5d8","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":4,"added":4,"removed":4},"executed_at":"2026-11-29T11:19:25.297Z"}
  - {"action_id":"ACT-DESIGN-093","target_file":"docs/designs/responsibilities/document-type-responsibilities.md","target_content_sha256":"ceda712057c4b05ab44cf39347240a4c0acb693861bbf0e83d6be9bb234f5b1f","check_scope":{"heading":"### 成果物の意味境界の運用面と工程別正式確定（REQ-088-006、REQ-105）","start_line":46,"end_line":55},"execution_conditions":{"operation":"replace","old_text_sha256":"e31556356409f33e36f7c67931ade8185fe0e8e11cb4e53e2ddc1806dac940df","new_text_sha256":"efea8403298ec8c5ffdce2ba91ed486689935827424d9212531e7e1f4db08ce7","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.657Z"}
  - {"action_id":"ACT-DESIGN-094","target_file":"docs/designs/skills/agentdev-adversarial-review.md","target_content_sha256":"fd14470a6818a544a010c2bf09ef429e72dde8aa6ec575b758d8460cac16c236","check_scope":{"heading":"# agentdev-adversarial-review Design","start_line":15,"end_line":376},"execution_conditions":{"operation":"replace","old_text_sha256":"fe41c94abca0511b1ecce1405dff5dbaee976e35c3dcaa55e46dd9c98be81c67","new_text_sha256":"1a387dc59985c85963857778efc67104316c16225a71272fb97c3c59cba9e682","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":359,"added":43,"removed":359},"executed_at":"2026-11-29T11:19:25.021Z"}
  - {"action_id":"ACT-DESIGN-095","target_file":"docs/designs/skills/agentdev-backlog-integration.md","target_content_sha256":"7f5dac4bb503c8ddaf8cc36c8fcf91e286154b0507f76ff8dc65b243e51bff47","check_scope":{"heading":"## adversarial-review 候補判断と内部挿入","start_line":63,"end_line":113},"execution_conditions":{"operation":"replace","old_text_sha256":"8d52f3eaebfdaa85e919248ffa7694ab7bf30c2217cb281149044f05a9a8aa85","new_text_sha256":"39484854aa409927ee804e6099d00137c0d128f39ec7c3db230c78c25a594e99","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":45,"added":45,"removed":45},"executed_at":"2026-11-29T11:47:13.032Z"}
  - {"action_id":"ACT-DESIGN-096","target_file":"docs/designs/skills/agentdev-case-run-execution-adapter.md","target_content_sha256":"9cd3a4399fc277475fa23c5d96da32affec30ea62f67fd62c90451e986b6f83e","check_scope":{"heading":"## adversarial-review 統合（実装方針→review→結果反映）","start_line":69,"end_line":155},"execution_conditions":{"operation":"replace","old_text_sha256":"f4d942e9906ea120a799368030ee597292f9ac6bec80e3194fd0116d285ec981","new_text_sha256":"2a25a6478cf702b9fa4ab26d61f20babdbfae48776b7ea27f976185979fae36d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":81,"added":81,"removed":81},"executed_at":"2026-11-29T11:47:13.033Z"}
  - {"action_id":"ACT-DESIGN-097","target_file":"docs/designs/skills/agentdev-command-authoring.md","target_content_sha256":"c772c0ccc9f775a0ac69e6e64f6ed0b08ac724a4d9974214c39e316b101068ae","check_scope":{"heading":"## command authoring 基準（層1〜3適用）","start_line":68,"end_line":87},"execution_conditions":{"operation":"replace","old_text_sha256":"addd4055732322078bcabe230788699c381423d8a47d64dd19fe5aba78fb7182","new_text_sha256":"7785ad5b48b657a6d4a25e655c84646ac43c80c8ca44f384e97102a83e1d7e2a","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":5,"added":4,"removed":5},"executed_at":"2026-11-29T11:19:24.572Z"}
  - {"action_id":"ACT-DESIGN-098","target_file":"docs/designs/skills/agentdev-command-authoring.md","target_content_sha256":"c772c0ccc9f775a0ac69e6e64f6ed0b08ac724a4d9974214c39e316b101068ae","check_scope":{"heading":"## 公開IF と dispatch","start_line":60,"end_line":67},"execution_conditions":{"operation":"replace","old_text_sha256":"99b1c7d0cb2f03a070a1615d742a97978cf362e5885146d187bf7baa7cc026af","new_text_sha256":"c64fd09373d8fd5405d9b0abbb214c6e2d890785db1c507c2a0566cfb564f065","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.088Z"}
  - {"action_id":"ACT-DESIGN-099","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"f1f47f9834db56152cc3cd9b71e5f436b994876d035c3078ade55595a1071ff8","check_scope":{"heading":"## 現在の動作","start_line":34,"end_line":41},"execution_conditions":{"operation":"replace","old_text_sha256":"b2ee8de73a41274cc7a8d04322414358773d5a5a8a854c980ab274183dda5e11","new_text_sha256":"2d93d0509fc6cc6f5596fed322e6f61b548fd0506187834ca775960b73293ce3","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.745Z"}
  - {"action_id":"ACT-DESIGN-100","target_file":"docs/designs/skills/agentdev-decision-file-manager.md","target_content_sha256":"f1f47f9834db56152cc3cd9b71e5f436b994876d035c3078ade55595a1071ff8","check_scope":{"heading":"## accepted Decision 直接編集チェックリスト","start_line":55,"end_line":83},"execution_conditions":{"operation":"replace","old_text_sha256":"3e74600f00942ccee73f8f69fae712858d4e8222f6c84b10a7cbecb34fbab364","new_text_sha256":"03a528a60466a27c262e1716226eba9695e48c3276b95d1bfe6bea2054530b05","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":8,"added":8,"removed":7},"executed_at":"2026-11-29T11:19:24.747Z"}
  - {"action_id":"ACT-DESIGN-101","target_file":"docs/designs/skills/agentdev-decision-guidelines.md","target_content_sha256":"e5c4609ff73a39c00694f827711bfc62ff4f9992f43e33c3aa8c1cf14c032a77","check_scope":{"heading":"## 現在の動作","start_line":31,"end_line":37},"execution_conditions":{"operation":"replace","old_text_sha256":"e7e24fffd3ae423f13ea3ef27b6ffc7f15e819946e6a8197883734ca49a0fc96","new_text_sha256":"504d3df8372adcbaa35367d5921438462dad80dd8f3da5c78bc1e2c67ac4be59","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.742Z"}
  - {"action_id":"ACT-DESIGN-102","target_file":"docs/designs/skills/agentdev-decision-guidelines.md","target_content_sha256":"e5c4609ff73a39c00694f827711bfc62ff4f9992f43e33c3aa8c1cf14c032a77","check_scope":{"heading":"## accepted Decision の更新規則","start_line":51,"end_line":95},"execution_conditions":{"operation":"replace","old_text_sha256":"dcc54d87f5fbebcbbdedfd33fdf079d7e23d4e5617a0c0ee6628db8b85788253","new_text_sha256":"fc0dca47bedc770f70a4f37d9c01fdcdc94902ed034ab7ec1192530c8b8a0e29","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":37,"added":37,"removed":31},"executed_at":"2026-11-29T11:19:24.744Z"}
  - {"action_id":"ACT-DESIGN-103","target_file":"docs/designs/skills/agentdev-intake-pipeline.md","target_content_sha256":"a14680ca66a3bc9d09000ea6c2aafdd6c90c5ad80c7497d0b15913478e237ff1","check_scope":{"heading":"### 参照契約","start_line":136,"end_line":141},"execution_conditions":{"operation":"replace","old_text_sha256":"baa4771b3b93b89590c09e37c7f88f099b605252156428d7abce79dc122efd26","new_text_sha256":"d6e6588a77ee7803b3edbdbf78646a428e04ac37675ded4734f85afa9e53929b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.019Z"}
  - {"action_id":"ACT-DESIGN-104","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"7255d453997b5f5bc7938532f7adbb70e155802badb8dfc0cf70f974d6019809","check_scope":{"heading":"## 目的","start_line":13,"end_line":17},"execution_conditions":{"operation":"replace","old_text_sha256":"763ee91e305a994786d79acf0ede18192fa59bb62898c9cabbf74b97eacaafca","new_text_sha256":"625c39b9c97e9d5bdf242278c4dada1a2903a32250375172d18e766aea4c2587","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.006Z"}
  - {"action_id":"ACT-DESIGN-105","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"7255d453997b5f5bc7938532f7adbb70e155802badb8dfc0cf70f974d6019809","check_scope":{"heading":"## 提供する判断、操作","start_line":23,"end_line":33},"execution_conditions":{"operation":"replace","old_text_sha256":"90fce28d91262e77916b97fc90abd1878f99af17a197211d7ebb9e600cd30632","new_text_sha256":"7e120672b440b565fc4c5927256e7511bc21376e098aa0e20b862c114a1099df","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.009Z"}
  - {"action_id":"ACT-DESIGN-106","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"7255d453997b5f5bc7938532f7adbb70e155802badb8dfc0cf70f974d6019809","check_scope":{"heading":"## 構造改善先分類","start_line":34,"end_line":42},"execution_conditions":{"operation":"replace","old_text_sha256":"efc494e03a75f9b2fb61efbeec01b35550d1fc755c58bcd84ebcde056287bb78","new_text_sha256":"707dc2ec680f72bd30ec649926ab44581dbd76c307d321f13c0785d163fd7cfd","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.012Z"}
  - {"action_id":"ACT-DESIGN-107","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"7255d453997b5f5bc7938532f7adbb70e155802badb8dfc0cf70f974d6019809","check_scope":{"heading":"## 検証観点","start_line":59,"end_line":65},"execution_conditions":{"operation":"replace","old_text_sha256":"713f1e0a4061a3cbdb5b22b7794741d437e0732f0aa09c037f812b1be399ae7e","new_text_sha256":"db9ab59923c3a87b7610b7cc534a4545abf87079a00a9f666fd04bcaecda0899","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.013Z"}
  - {"action_id":"ACT-DESIGN-108","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"7255d453997b5f5bc7938532f7adbb70e155802badb8dfc0cf70f974d6019809","check_scope":{"heading":"## adversarial-review 候補判断と内部挿入","start_line":73,"end_line":136},"execution_conditions":{"operation":"replace","old_text_sha256":"c433653713c01f4e378cdc468e2c9372b9e8c5a6d9b9f900bf79dc72757e5b34","new_text_sha256":"1b0cfb4f89f9e520aff2e0f6cee397e7478445391d78f341e31493e018980e43","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":59,"added":59,"removed":59},"executed_at":"2026-11-29T11:19:25.015Z"}
  - {"action_id":"ACT-DESIGN-109","target_file":"docs/designs/skills/agentdev-learning-pipeline.md","target_content_sha256":"7255d453997b5f5bc7938532f7adbb70e155802badb8dfc0cf70f974d6019809","check_scope":{"heading":"## v4 責務分類","start_line":137,"end_line":144},"execution_conditions":{"operation":"replace","old_text_sha256":"4393952c80ee27edc69c9c4afb0b9e38c90fb02c1cdb5b712879c8af21662163","new_text_sha256":"dcbab5964d534fa5bcb9be4b6016533e1a4cc94599169529f22fe8b7399c1ef9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.017Z"}
  - {"action_id":"ACT-DESIGN-110","target_file":"docs/designs/skills/agentdev-req-analysis.md","target_content_sha256":"a2f0afc48ba5ee310bd09c007f9d84f9e68d66d5059d9bfe5a70f819e973e174","check_scope":{"heading":"## 信頼境界を扱う対象の非機能受け入れ条件観点","start_line":34,"end_line":45},"execution_conditions":{"operation":"replace","old_text_sha256":"fb1fe46fa32d21d000bfcd64e8654170d70c48173bef3dd450b862499faf5008","new_text_sha256":"aede680fb90624648a5ff42490c8c255949fc98b355beeadc3726f5f3be4eee8","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:47:13.038Z"}
  - {"action_id":"ACT-DESIGN-111","target_file":"docs/designs/skills/agentdev-skill-authoring.md","target_content_sha256":"73f62980879077be8f5a927c3ff14a34256f6f8912cce70e96581e61073b3fc5","check_scope":{"heading":"## Workflow Skill Soft Guard（REQ-027-002）","start_line":101,"end_line":116},"execution_conditions":{"operation":"replace","old_text_sha256":"d021d0ec64d20969053c29a292b9497ce3b0d1a8aad53f543d7e9c7a18bcfebb","new_text_sha256":"3363826366ac9c8233fcbb00d3b107ae30fbdb43018c1fe710adca4d336f585c","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":2},"executed_at":"2026-11-29T11:19:24.566Z"}
  - {"action_id":"ACT-DESIGN-112","target_file":"docs/designs/skills/agentdev-skill-authoring.md","target_content_sha256":"73f62980879077be8f5a927c3ff14a34256f6f8912cce70e96581e61073b3fc5","check_scope":{"heading":"## 配布物執筆時の ID 衛生","start_line":61,"end_line":71},"execution_conditions":{"operation":"replace","old_text_sha256":"37bbe0516d4a595d234c5fc848568a269f23fe665cedeb026cb05bf723e6a4be","new_text_sha256":"d805a65d4182fa59e30be62397176b277d19a513fdb59496015f5f2e687691ff","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T12:19:38.738Z"}
  - {"action_id":"ACT-DESIGN-113","target_file":"docs/designs/skills/agentdev-skill-authoring.md","target_content_sha256":"73f62980879077be8f5a927c3ff14a34256f6f8912cce70e96581e61073b3fc5","check_scope":{"heading":"## Workflow Skill と Capability Skill","start_line":94,"end_line":100},"execution_conditions":{"operation":"replace","old_text_sha256":"8cfddae85a8a6caf89f6c371293a39fdf3566b0af912f4a23e0c50e07a0da03a","new_text_sha256":"0ac15ebf00e283ea0cf1de9668562a21bbae17739d9091c90594d16aee7a7f10","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.089Z"}
  - {"action_id":"ACT-DESIGN-114","target_file":"docs/designs/skills/agentdev-traceability.md","target_content_sha256":"17f80fa572d8727388a77d9b44c52bf0b3f352317698ff5bda304c2971876a66","check_scope":{"heading":"## 目的","start_line":15,"end_line":20},"execution_conditions":{"operation":"replace","old_text_sha256":"b4d9087dfb5367678e05c9d2e5d2fdf897c871a938b77f54e55ca1ff97d7c6d2","new_text_sha256":"5483acfeb9b780c4d17704380cb07d624a54ceef6df6874708f1c99e04025b49","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.092Z"}
  - {"action_id":"ACT-DESIGN-115","target_file":"docs/designs/skills/agentdev-workflow-backlog-auto.md","target_content_sha256":"59c6870b850dd6c1adde11040f456644107e7b8d9f9615cb5b8e9ada77872bad","check_scope":{"heading":"## 適用対象","start_line":19,"end_line":23},"execution_conditions":{"operation":"replace","old_text_sha256":"5fb24f31b046f89aeaaa754a50290eb5f0eb7bfea2257bea5eff4abe3bcfde0b","new_text_sha256":"d851bca05b9ad00d6552adfddc034966aeaeeda2bd7614f460457f8b3318b8ce","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.574Z"}
  - {"action_id":"ACT-DESIGN-116","target_file":"docs/designs/skills/agentdev-workflow-backlog-auto.md","target_content_sha256":"59c6870b850dd6c1adde11040f456644107e7b8d9f9615cb5b8e9ada77872bad","check_scope":{"heading":"## 一気通貫実行の実行構造（REQ-114）","start_line":119,"end_line":135},"execution_conditions":{"operation":"replace","old_text_sha256":"92123b8cdcb2e50a2f94d7ee290e6d8a54ca80d68ef28aecab9cc8f2df46cba3","new_text_sha256":"edefcf1da3b9f7fbe362180445f25d8b7bc6873784609c62d3f4d7584c39fb8c","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:24.575Z"}
  - {"action_id":"ACT-DESIGN-117","target_file":"docs/designs/skills/agentdev-workflow-migrate.md","target_content_sha256":"663274648a24b19a5babc9be2e746fef40ddef819552319c5deff487e29ccdc5","check_scope":{"heading":"## 確定事項","start_line":15,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"42bb1b3f7433e76d4d744354c07ff458cdb665f09104d7592c402f5622f0aa10","new_text_sha256":"50a305f66cd6eb395032e79e3ea8f9e409defce0b579f79879e4f564249216b7","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":2,"removed":2},"executed_at":"2026-11-29T11:19:25.299Z"}
  - {"action_id":"ACT-DESIGN-118","target_file":"docs/designs/workflows/delegation-contracts.md","target_content_sha256":"702ecb081909af4e0bbf9be3037736950f8ccf7452534524f8489bfd23b94a8a","check_scope":{"heading":"## adversarial-review との委譲契約接続","start_line":192,"end_line":248},"execution_conditions":{"operation":"replace","old_text_sha256":"23b118a395173fc3c6b18f350fae560b4a02876e20df2bb2ab52f52ddb84e001","new_text_sha256":"491f6b0fe98dcc6db0ea3b74ad320562b88ca599b39fe66ab280fb5377126982","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":52,"added":52,"removed":52},"executed_at":"2026-11-29T11:47:13.036Z"}
  - {"action_id":"ACT-DESIGN-119","target_file":"docs/designs/workflows/phase-driven-collaboration-model.md","target_content_sha256":"38e827dbf2f0806f5fb9b9fafb360fb63eaa69fe73c1ff1da118040c3ae53c47","check_scope":{"heading":"## 設計原則","start_line":16,"end_line":23},"execution_conditions":{"operation":"replace","old_text_sha256":"ff63f6e45cde4eeb5f3707ac34e865c12940d137dbd9beff5413af82ccc67c3f","new_text_sha256":"baa5563c246565fcba95db4ce801e1d271a1d0e26e81f19481d63d0b24f259e4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:19:25.301Z"}
  - {"action_id":"ACT-DESIGN-120","target_file":"docs/designs/workflows/phase-driven-collaboration-model.md","target_content_sha256":"38e827dbf2f0806f5fb9b9fafb360fb63eaa69fe73c1ff1da118040c3ae53c47","check_scope":{"heading":"## 保存構造と識別","start_line":31,"end_line":40},"execution_conditions":{"operation":"replace","old_text_sha256":"7327c1848e8e086221454cc127369c90dc482b83923981130d8fe6696d3cefec","new_text_sha256":"5b193051eb7a436d6a5a74a873c29169d38031b09cfcc20dea8a764c6e7dca4b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":7,"added":7,"removed":7},"executed_at":"2026-11-29T11:19:25.303Z"}
  - {"action_id":"ACT-DESIGN-121","target_file":"docs/designs/workflows/phase-driven-collaboration-model.md","target_content_sha256":"38e827dbf2f0806f5fb9b9fafb360fb63eaa69fe73c1ff1da118040c3ae53c47","check_scope":{"heading":"## 正規成果物への形成と全体像","start_line":71,"end_line":76},"execution_conditions":{"operation":"replace","old_text_sha256":"3aed27d484ac492f686f672f57efce561911b5e20b26fee2f2ba897ba2c0d88c","new_text_sha256":"7a01c7ca0327a239febd64cbca95771f7dff646b6e752cebea3d1a2638562c61","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.305Z"}
  - {"action_id":"ACT-DESIGN-122","target_file":"docs/designs/workflows/phase-driven-collaboration-model.md","target_content_sha256":"38e827dbf2f0806f5fb9b9fafb360fb63eaa69fe73c1ff1da118040c3ae53c47","check_scope":{"heading":"## テーマと採用状態の整合","start_line":92,"end_line":101},"execution_conditions":{"operation":"replace","old_text_sha256":"5494c14cd6e961337d5b1b4812120b6925b2874703242434e1a431781a2863c4","new_text_sha256":"1c41666676b651e358d17251af2b9e2fceb2a88246a62c37f18a41f2f0bce475","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.307Z"}
  - {"action_id":"ACT-DESIGN-123","target_file":"docs/designs/workflows/phase-driven-collaboration-model.md","target_content_sha256":"38e827dbf2f0806f5fb9b9fafb360fb63eaa69fe73c1ff1da118040c3ae53c47","check_scope":{"heading":"## 実行主体と責務境界","start_line":106,"end_line":113},"execution_conditions":{"operation":"replace","old_text_sha256":"9ad21cb6d7ed3d085947bb17692d40e31f20bb40dec43dbf826116c67c8fde93","new_text_sha256":"ea2c0f1b0f0630f4c3e9a8885a3468b220499b578d2bebafd9ad509c1446a717","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.308Z"}
  - {"action_id":"ACT-DESIGN-124","target_file":"docs/designs/workflows/phase-transition-and-coexistence-model.md","target_content_sha256":"699cc2864d0221322b29c7e16c2c60316a82140e0736a05670cc2255959e2ac3","check_scope":{"heading":"## 工程遷移","start_line":17,"end_line":34},"execution_conditions":{"operation":"replace","old_text_sha256":"33d711af74c499ef834aa87878dbc839a2667dbd6d12b9af93dd600d039931f9","new_text_sha256":"368e48fe06aae343d332c0471f2e00d1cf7f92845d6522e22ae0fb914a7e3790","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":3,"added":3,"removed":3},"executed_at":"2026-11-29T11:46:59.785Z"}
  - {"action_id":"ACT-DESIGN-125","target_file":"docs/designs/workflows/references/execution-unit-construction.md","target_content_sha256":"8de5dfa94ff7f9dcba90dca0ee957f02a3ef58d3e574307d8581fe2ce6143a48","check_scope":{"heading":"## Wave 構成のトポロジカルレベル割当","start_line":44,"end_line":53},"execution_conditions":{"operation":"replace","old_text_sha256":"b9567928fc4f0e537465028880578728884167f646ac2dfc410023598171e19f","new_text_sha256":"2a44188c5ae4ece1f1aad83717b8988bbe4ad0e9be899826d6b6c2da93a2a6f5","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.094Z"}
  - {"action_id":"ACT-DESIGN-126","target_file":"docs/designs/workflows/standard-lifecycle.md","target_content_sha256":"8ad4793e2b8843ce6c67d3720c18a355add8b223cce8396051adc552472c68c7","check_scope":{"heading":"## Wave、意味的依存、実行並列上限、競合情報の一意定義（REQ-103-015）","start_line":73,"end_line":85},"execution_conditions":{"operation":"replace","old_text_sha256":"7b1032998cdef0d74a9a6e96cd170b490cf9fdc8aa8862c5fb8ecac35ef5e05a","new_text_sha256":"fa9857ed1be7686766e55284078ca8a8c9384393cf27a2a5db26df70f3641772","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.095Z"}
  - {"action_id":"ACT-DESIGN-127","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## Workflow Skill 責務","start_line":33,"end_line":74},"execution_conditions":{"operation":"replace","old_text_sha256":"b6bc38af8ef634b2f2079c5782cf9ef6409744cc4526193d10a011303a5c9525","new_text_sha256":"83747d9144d33f9b2980afb546c7f5d732cda308d02b39272b17773c0a0b5354","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":28,"added":28,"removed":26},"executed_at":"2026-11-29T11:19:24.159Z"}
  - {"action_id":"ACT-DESIGN-128","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## Command 責務","start_line":21,"end_line":32},"execution_conditions":{"operation":"replace","old_text_sha256":"df11e393ce60315434b1fdb750baeba5b3137948741b89e216d2b2ee51fc7b28","new_text_sha256":"195829c47751e89460e8d2fd40b120f4cf5783519b017bad93d3351c3cd572c4","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":8,"added":8,"removed":8},"executed_at":"2026-11-29T11:19:24.553Z"}
  - {"action_id":"ACT-DESIGN-129","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## soft guard の二層様式","start_line":219,"end_line":233},"execution_conditions":{"operation":"replace","old_text_sha256":"6705c593d2f820f82f05b1b8f5fe47717da4b5300a2f7cf1828dcfd1ed3d38dd","new_text_sha256":"7b7d117f35675e56764e05ff1d4c67d5de822349c0bf9e4dc4c78a60129f0de9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":9,"added":9,"removed":6},"executed_at":"2026-11-29T11:19:24.560Z"}
  - {"action_id":"ACT-DESIGN-130","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## 目的","start_line":14,"end_line":20},"execution_conditions":{"operation":"replace","old_text_sha256":"bc8e8f3618d57a29aa33c80ee9681d6e30b683dbbf48ba6387e4ba88342123c4","new_text_sha256":"29ceec87167fad1d020796c71f60c9bcc9a7f476bba0fa5aec4bbebbcebb1fcd","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:46:28.096Z"}
  - {"action_id":"ACT-DESIGN-131","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## Capability Skill 責務","start_line":75,"end_line":129},"execution_conditions":{"operation":"replace","old_text_sha256":"a9f89348bedf19a75e13f0fea339fe03d4d0c2b81f869da74a6f11db7b7d0251","new_text_sha256":"7f590d516d5bf9ccf0b9ec97780f58eefcc3ceb6ced5c321e67a6fd34ddff1e9","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":22,"added":22,"removed":22},"executed_at":"2026-11-29T11:46:28.101Z"}
  - {"action_id":"ACT-DESIGN-132","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## 実行時 SKILL 本文と条件付き参照","start_line":234,"end_line":239},"execution_conditions":{"operation":"replace","old_text_sha256":"06593870dbf3c41a266a942d0d9c427bfa453130bcce5721eeff727a8ecfa91c","new_text_sha256":"6efdf334c3f60847a6c0b95d9dc2aa69b44d15afdacae20bc552aa75754d1598","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-11-29T11:19:25.312Z"}
  - {"action_id":"ACT-DESIGN-133","target_file":"docs/designs/workflows/workflow-skill-model.md","target_content_sha256":"53942fee86ebd1f949a11abb8cfdb6dba04c5f9cc9d9b9560c9f4d098584aebe","check_scope":{"heading":"## 反復規則の共通参照化と参照形式（B2-1・B2-2）","start_line":244,"end_line":255},"execution_conditions":{"operation":"replace","old_text_sha256":"475a1624f4a453887b9421db5bf3f8d27ad3c34102942463de970f5f6b24d232","new_text_sha256":"d8fc5c76d0307dcd9aebe613571e8878a8d827c80bf992cd0c2116d44714690b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":9,"added":9,"removed":9},"executed_at":"2026-11-29T11:19:25.314Z"}

case_open_hints:
  epic_needed: false
```

# summary

- Root Case Epic #4244 の Definition 再合意。15 Issue 分の Design・Decision・REQ 変更を 1 つの draft に束ねる (AG-001)。
- 新規 Decision は 5 件。作成順に DEC-073 (責務分離と adapter 境界) → DEC-074 (トレーサビリティ) → DEC-075 (Wave 構成純度) → DEC-076 (3 層責務) → DEC-077 (配置対象選択)。新規 Decision は廃止対象への supersedes を宣言しない (統合の対応関係は docs/decisions/README.md の欠番注記だけが記録する。DEC-077 の DEC-049 への supersedes は存続ファイルへの部分置換であり例外)。
- 保存の手順: artifact_actions の create を配列順 (DEC-073 → DEC-077) で保存し、保存後に廃止する 5 ファイル (docs/decisions/DEC-010.md、DEC-036.md、DEC-037.md、DEC-041.md、DEC-070.md) を物理削除する (AG-017 の指示による。operation に削除がないため)。DEC-049 の supersede_note は、部分置換の参照先を存続する DEC-069 と DEC-077 へ付け替えて維持する (decision-lifecycle「部分置換の記録様式」どおり)。
- 直接改訂は DEC-066 (pre-commit 規定の整理) と DEC-022 (Command 層の列挙の整理)、DEC-047 (用語の追従)、DEC-065 (タイトルの用語) (AG-012、AG-016)。
- 既存 Decision 10 件の frontmatter relations を後継番号へ付け替える (DEC-012・DEC-032・DEC-039・DEC-042・DEC-048・DEC-049・DEC-051・DEC-053・DEC-054・DEC-055)。
- REQ 行の変更は 24 行、節の変更は 130 節を超える (禁止語の置換を含む)。内訳は artifact_actions の id 順 (ACT-REQ、ACT-DECISION、ACT-DESIGN) を参照。
- Design 保存時の ADF-COVERS 宣言ブロックの確認で、次を行う: (1) 意味が変わった要件行の design 対応を登録する (REQ-001-013 → numbering-policy.md、REQ-001-044 → req-define.md、REQ-002-001 と REQ-027-002 → workflow-skill-model.md、REQ-009-009 と REQ-009-045 → distribution-boundary.md、REQ-050-010 → distribution-boundary.md)。(2) ファイル先頭の ADF-COVERS 宣言コメント本文の「正本」を AG-016 の対応表で置換する (宣言集合は不変): docs/designs/local/install-script-usability.md:11、docs/designs/quality/artifact-quality-control-routing.md:8。(3) docs/designs/local/runtime-package-boundary.md:14 の ADF-COVERS 注記の括弧書きから scripts/consumer/archive/install.ps1 を除去する (AG-004)。
- docs/decisions/README.md の AUTOGEN ブロック (decision-baseline-count、decision-baseline-table、関連 REQ) は generate_indexes.ts の再生成で更新する。手動の部分 (前文の欠番注記、トピック別ビュー、Decision Map) は artifact_actions で更新する。
- 見出し改名を含む artifact_actions (組立スクリプトの検証対象外) は、適用時に対象見出しの完全一致と改名後の重複見出し検査を行う: distribution-boundary.md「公開前検査」、integrity-engine-plugin-architecture.md「モジュール構成（src/ 原本）」、case-auto.md と parallel-orchestration.md の「複数 execution_unit 並列 orchestration」、workflow-skill-model.md の 2 節、learning-promote.md「多軸評価・…の自律確定判定の挿入位置」、third-party-skill-management.md「drift 検知（導入系2経路）」。
- H1 と H2 が同題の 3 references (case-open・case-run・req-define の adversarial-review-insertion.md) は target_area の一致が 2 件になるため、適用時は 12 行目の H2 節を対象とする (note に記載)。
- 承認記録 (各 Decision の「## 承認記録」節) と docs/reports/ は受理時点の記録として変更しない (TS-013 の除外)。
- 実装は各 Issue の case-run が担う (RA-001〜RA-012)。Issue 階層と実行構成は現状を維持する (AG-019)。

