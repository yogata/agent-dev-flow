---
draft_type: req_draft
topic_slug: phase3b1-execution-core-slimming
status: draft
created_at: 2026-12-07T23:51:57+09:00
source_rus: [RU-0343]
---

# draft-data

```yaml
work_type: feature

scale: large

summary: |
  Phase 3b-1 として、実行コア 4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree）から、ハーネス・CLI へ委譲すべき実行制御、配布先に存在しない空参照、稀事象パッチ、横断重複、連番機械分割、一般 Git 知識の焼き直しを一掃し、「入力・安全境界（不可逆リスク）・成果物契約（What）」のみの簡潔な構成へ刷新する。実行制御パラメータ（並列数上限・起動間隔・ポーリング間隔・リトライ回数）をプロンプト本文から除去し、実行に必須な決定論的待機（mergeable UNKNOWN ポーリング、一時エラーリトライ）は agentdev-gh または case-close スクリプトのコード内部にテスト付きで閉じ込める。4 スキルの Markdown 合計を現状 606.6 KB（92 ファイル）から 150 KB 以下・25 ファイル以下へ縮小し、Design「…」等の空参照と連番機械分割ファイルを 0 件にする。関連テスト・投影・Design・traceability を同期する。新たな Decision は設けず、REQ-125 へ 2 行を追記し、既存 Design 11 文書 19 箇所を更新する。6 件の未解決判断（UQ-01〜UQ-06）が残るため case-auto は起動しない。

auto_gate:
  auto_ready: false
  unresolved_questions:
    - |
      UQ-01 並列数上限（active Issue task 枠 5）と起動間隔（10 秒）の値の正規所有者。RU は AG-002(1) のとおり「ハーネスへ委譲」と定めるが、DEC-075 決定2・3 は「論理上限は ADF 契約として所有し、数値は case-auto Design が所有」と定め、値は既にコード（slot_queue.ts、preparation.ts）が強制している。どの案でも配布スキルの本文から数値は削除する。A1（推奨）: RU の「ハーネスへ委譲」を「ADF の Design と投入制御の Script へ移譲」と読み替える。DEC-075 を温存し、REQ・Decision の変更はない。A0（RU 原文どおり）: 論理上限を廃止して harness の同時起動制限に委ねる。DEC-075 決定2・3 を置換する新 Decision、REQ-034-027・040・041・050 の UPDATE、上限制御コード（slot_queue）の削除が伴い、active Issue task 数の実行安全境界は失われる。A2: DEC-075 を置換して「値はコードが所有」とする新 Decision と、REQ-034-027・050 の UPDATE が伴う。
    - |
      UQ-02 「一括起動ブロック禁止」「逐次フォールバック禁止」を RU の削除対象どおり完全に削除するか、停止条件・禁止事項の 1 行として残すか。完全削除すると REQ-034-028（並列起動不能時は同期逐次実行へ切替えず停止）、REQ-034-044（同一ツール呼び出し一括ブロックでの複数起動禁止）、DEC-042 決定1 をプロンプトから実装できなくなる。B1（推奨）: 数値と手順を削除し、停止条件・禁止事項の 1 行のみ残す（REQ・Decision 変更なし）。B2: 完全削除する。REQ-034-028・044・045 の UPDATE、DEC-042 の置換、parallel-orchestration.md の停止理由分類「並列起動不能」の処理が伴う。
    - |
      UQ-03 stage 1・2・4（case-open・case-ready・case-close の委譲）の起動間隔。投入制御のコード経路（preparation.ts の plan）は stage 3（case-run の実行委譲）にのみ存在し、stage 1・2・4 の 10 秒間隔はプロンプトのみが担う。プロンプトから数値を除した後の扱いを選ぶ。C1（推奨）: 間隔は stage 3 のコード契約とし、stage 1・2・4 は各委譲を background で起動し、起動が成立したことを受けてから次の委譲を起動する（完了は待たない）。これは stage 1・2・4 から数値による起動間隔を除く挙動変更であり、Design 変更のみで済む。C2: plan を全 stage の委譲に拡張し、10 秒間隔をコードで強制する（実装範囲の拡大、REQ 変更なし）。
    - |
      UQ-04 RU が「過剰なマイクロマネジメント」として削除対象に挙げた「単一ファイル確認の親子線引き」「サマリ 8 項目・1,500 文字目安」「生ログ読戻し抑止」は、REQ-125-009、REQ-125-001、REQ-125-010 の実装本文である。D1（推奨）: 各規則を正規所有 1 箇所に 1 行で残し、他スキルの再述と 8 項目の列挙を削除する（REQ 変更なし）。D2: プロンプトから完全削除する。REQ-125-001・009・010 と REQ-034-024 の UPDATE、delegation-contracts Design「親セッション向け委譲結果サマリ」の UPDATE が伴い、子からの返却サイズと親の読戻しを抑える統制が失われる。
    - |
      UQ-05 adversarial-review の caller 共通実行手続（case-run の references/adversarial-review-integration.md、118 行）の移設先。RU は「所有スキル 1 箇所」を求めるが、対象外の req-define と case-open が当該ファイルをパスで参照している。E1（推奨）: 共通部のみ agentdev-adversarial-review 配下へ移設し、case-run 固有部（実装方針形成、blocked 遷移）は case-run に残す。呼出元の修正は対象外スキルの 5 行（req-define の 3 箇所、case-open の 2 箇所）と traceability sidecar に限る。E2: 当該ファイルは現状維持とし、移設を Phase 3b-2・Phase 4 に委ねる（RU 対象2 の横断重複の削除を一部先送りする。case-run の references は 6 ファイルのまま残る）。
    - |
      UQ-06 到達目標の 150 KB と必須規範の保持が両立しない場合の優先順位。他文書やテストが名前で参照する references ファイル（case-auto 2、case-run 6〔UQ-05 で E1 なら 5〕、case-close 3、git-worktree 2）と SKILL.md 4 件を現寸のまま残すだけでも、レビュー時の試算では 154,022 B（E1 なら 142,835 B）となり、目標の 153,600 B に対する余裕はほぼない（試算は全文未読のため未確定）。G1（推奨）: 150 KB を堅持し、各 Wave の完了時点でスキルごとに測定して最終 Wave の前に残量を報告し、収束に追加の Wave を要する場合はその時点で再相談する。G2: 予備の上限を事前に承認し、残りを Phase 3b-2 に委ねる（完了は確実、削減率は低下。予備の上限の値は利用者が決める）。
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons:
    - |
      UQ-01〜UQ-06 が未解決のため case-auto を起動しない。利用者が各 UQ の案を選択した後に req-define を再実行して本 draft を確定する。
    - |
      AG-002(1) の「ハーネスへ委譲」の解釈は UQ-01 で確定する。ACT-DESIGN-001、003、004、015、016 の content は UQ-01（A1）と UQ-03（C1）の推奨案で記述している。A0、A2 または C2 を選択した場合は AG-002 と該当する content を組み直す。
    - |
      UQ-02 で B2、UQ-04 で D2 を選択した場合は REQ-034、REQ-125、DEC-042、delegation-contracts Design の UPDATE が新たに必要となるため、artifact_actions を組み直す。
    - |
      UQ-05 で E1 を選択した場合は agentdev-adversarial-review、agentdev-workflow-req-define、agentdev-workflow-case-open 配下への変更が realization_actions に加わる。
    - |
      UQ-06 で G2 を選択した場合は ACT-REQ-001 の REQ-125-024 の上限値を組み直す。

agreed_items:
  - id: AG-001
    content: |
      実行コア 4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree。現在 92 ファイル・606.6 KB）から、ハーネス・CLI へ委譲すべき実行制御、配布先に存在しない空参照、稀事象パッチ、横断重複、連番機械分割、一般 Git 知識の焼き直しを一掃し、「入力・安全境界（不可逆リスク）・成果物契約（What）」のみの簡潔な構成へ刷新する。3b-1 で実行ループ自身を大幅に軽量化し、後続の Phase 3b-2（case-open / case-ready / quality-gates）および Phase 4 を実行するセッションのコンテキスト消費と途中停止を大幅に削減する。簡素化の対象は実現手段であり、安全境界と検証義務は簡素化の対象にしない。
  - id: AG-002
    content: |
      プロンプトから削除する制御記述は次のとおり。(1) 並列数上限（例: active Issue 枠上限 5）・起動間隔（10 秒）・スロット管理・一括起動ブロック禁止・逐次フォールバック禁止（ハーネスへ委譲）。(2) 待機秒数・ポーリング間隔・リトライ回数（例: mergeable UNKNOWN の 10 秒ポーリング、5 秒待機 × 5 回リトライ）。(3) モデルへの過剰なマイクロマネジメント（単一ファイル確認の親子線引き、サマリ 8 項目・1,500 文字目安、生ログ読戻し抑止等）。決定論的待機のコード側吸収として、PR マージ時の mergeable UNKNOWN ポーリング・一時エラーリトライ等、実行に必須な決定論的待機は src/common/tools/agentdev-gh/ または src/common/skills/agentdev-workflow-case-close/scripts/ のコード内部に閉じ込め、プロンプトにはツール呼び出しのみを残す。
  - id: AG-003
    content: |
      空参照・メタ参照の全削除: 配布物に存在しない Design「…」節・条項・「正規所有は〜」等の参照文言を 4 スキル全域から削除する（AGENTS.md 制約 10 徹底）。
  - id: AG-004
    content: |
      稀事象パッチの仕分け: 機械検査・スクリプトで防げるものはプロンプトから削除する。確率的・単発エッジケース（baseRefOid 遅延注意、merge 後重複行実検査、tsconfig*.json 書戻し警告等）はプロンプトから削除し、モデル判断とテスト/CI に委譲する。不可逆な安全境界（worktree 外編集禁止、未承認の外部変更/push 禁止、HITL 境界、QG ゲート契約）は短い箇条書き（1 行）として SKILL.md に残す。
  - id: AG-005
    content: |
      横断重複と一般知識焼き直しの削除: adversarial-review 等の横断契約は所有スキル 1 箇所に委ね、呼出元には 1 行の委譲指示のみ残す。agentdev-git-worktree から一般的な git worktree 操作解説を削り、ADF 固有のパス・ブランチ規約と安全境界のみにする。
  - id: AG-006
    content: |
      連番機械分割の廃止と references/ 削減: step3-orchestration-1..4.md 等の連番分割を廃止する。通常経路は SKILL.md 単体で完結させ、references/ は特定条件でのみ読む例外手順・テンプレート・スキーマに限定する（1 スキルあたり最大 2〜4 ファイル目安）。
  - id: AG-007
    content: |
      関連テスト・投影・docs/・traceability/ の同期: 4 スキルの削減に伴い不要になる旧 prose-pin / 内部構造前提テスト（あれば）を整理し、構造・CLI・機能テストは維持・更新する。skill-projection-manifest.yaml、.opencode/skills/ 投影、対応 Design、traceability/ を同期する。
  - id: AG-008
    content: |
      対象外: agentdev-workflow-case-open、agentdev-workflow-case-ready、agentdev-quality-gates のスリム化は Phase 3b-2 で実施する。req-define、backlog-auto、inspect-docs、learning-promote 等その他スキルのスリム化と docs/designs/ 全面簡素化は Phase 4 で実施する。既存の安全境界契約（HITL 承認境界、worktree 分離、QG-1〜QG-4 の合否契約、配布物ゼロ汚染）の撤廃は対象外とする。新たな数値上限ハードゲート（IR-xxx）の新設は行わない（DEC-080 準拠）。
  - id: AG-009
    content: |
      要件化の方向: 後方互換性・移行シム・不要な設定レイヤーは残さない（AGENTS.md 最上位制約 1・2）。配布物（src/）内に REQ-ID・docs/ 参照等のトレーサビリティ情報を混入させない（AGENTS.md 最上位制約 10）。新たな数値上限ハードゲートは設けない（DEC-080 準拠）。正規所有者は 4 スキルのディレクトリ、src/common/tools/agentdev-gh/（PR マージ待機・リトライの吸収先）、docs/designs/、traceability/*.yaml、skill-projection-manifest.yaml とする。前提は Phase 1（Epic #4351）、Phase 2a（Epic #4368）、Phase 2b（Issue #4377）、Phase 3a（Issue #4383）、v5.3.4 の完了、後続は Phase 3b-2 とする。
  - id: AG-010
    content: |
      決定的受け入れ条件は次の 5 件とする。(1) 対象 4 スキル（case-auto、case-run、case-close、git-worktree）の Markdown 合計サイズが、現状 606.6 KB（92 ファイル）から 150 KB 以下（約 75% 以上削減）・25 ファイル以下になっていること。(2) 対象 4 スキルから Design「 / Design『 の空参照および step3-orchestration-1..4.md 等の連番機械分割ファイルが 0 件になっていること。(3) 対象 4 スキルのプロンプト本文から、並列数上限・起動間隔・ポーリング秒数・リトライ回数等の実行制御パラメータ記述が除去され、必要な GitHub API マージ待機・リトライが agentdev-gh または case-close スクリプト側でテスト付きで実装されていること。(4) scripts/self-sync.ps1 -Mode check で差分なし（No divergence detected）であること。(5) scripts/git-hooks/pre-push と同等の 3 検査（① check_autogen_freshness.ts、② repo-agentdev-integrity 全量整合性検査、③ bun test ./src/common/skills/repo-agentdev-integrity/scripts/）がすべてエラー 0 で通過すること。

conflict_resolutions:
  - id: CR-001
    conflict: |
      Design（case-close Design の「副作用」節、「検証観点」節、references/close-procedures.md）は squash merge を「pr_merge リトライ最大5回（5秒待機付き）」、mergeable UNKNOWN ポーリングを「agentdev_gh pr_mergeable で最大60秒・10秒間隔、REQ-031-017」と記す。実装は pr_merge が単発（再試行ループなし）で、mergeable ポーリングは case-close の機械工程 Script が行い（約 10 秒間隔で最大 30 回、上限超過時は警告と要判断）、引用先の REQ-031-017 は mergeable 待機の要件ではない（正しくは REQ-032-012）。
    resolution: |
      実装を正として Design を現行化し、RU 対象1「決定論的待機のコード側吸収」と受入条件 3 に沿って agentdev-gh の pr_merge に上限付きの一時失敗再試行を加える。mergeable ポーリングは case-close の機械工程 Script が実行を維持し、間隔・回数の値（10 秒・最大 30 回）は REQ-032-012 の「待機の詳細は Design」に従って case-close Design が所有する。pr_merge の再試行の上限（最大 5 回・間隔 5 秒）は現行 Design と RU に記された値を踏襲し、再試行する失敗クラスは副作用が発生していないことが確定できるもの（5xx・429・レート制限 403・送信前接続失敗）に限る。プロンプトにはツール呼出しのみを残す。根拠は RU 対象1、受入条件 3、AGENTS.md 最上位制約 9。
  - id: CR-002
    conflict: |
      RU の確認基準は main の 57e461e09（v5.3.4）であるが、現在の main は 01cd074ed である。
    resolution: |
      現在の main で再測し、4 スキルの SKILL.md と references/ 配下の Markdown が 92 ファイル・621,080 B（606.5 KiB）で、RU の 92 ファイル・606.6 KB と算術一致（KB = KiB）することを確認した。基準値はそのまま用い、測定は実行時点の main を対象とする。
  - id: CR-003
    conflict: |
      受入条件 1 の 150 KB 以下・25 ファイル以下という数値は、DEC-080（数値上限の統制を新設しない）と REQ-125-015（行数とサイズの数値上限を検査する統制を新設しない）と抵触し得る。
    resolution: |
      当該数値はこの変更の一回限りの到達目標（受理条件）とし、REQ-125-004（指定基線から本文合計が 50% 以上減るまで縮小）と同じ形式の到達目標行として REQ-125 へ追記する。恒久の数値ゲートと checker は新設しない。測定は実行 Issue の受入時と case-close の受理で行い、証跡を Findings へ残す。
  - id: CR-004
    conflict: |
      受入条件 2 の Design「 / Design『 の 0 件基準は、テストの fixture としての字面や禁止注記そのものを除外すると全域 0 件とならず、禁止注記に字面を引用すると grep 0 件基準が成立しない。
    resolution: |
      0 件基準は 4 スキル配下の全ファイル（Markdown、scripts、tests）に適用し、除外クラスを設けない。テストの fixture として字面を保持するテストは字面への依存を外して書き換える。禁止注記には字面を引用しない。受入条件は case-run と case-close の両工程で grep により実施し、やむを得ない残存は Findings に正当事由を記録する。恒久の検出機構は新設しない（DEC-082）。
  - id: CR-005
    conflict: |
      受入条件 1 の「Markdown 合計サイズ」の測定範囲に scripts/README.md 等のコード付帯文書を含めるか否かが定まっていない。
    resolution: |
      RU の基準値（92 ファイル・606.6 KB）と同じ集合である「SKILL.md と references/ 配下の Markdown」をサイズとファイル数の測定対象とし、コード付帯文書は含めない。空参照 0 件（受入条件 2）の対象はコード付帯文書を含む全ファイルとする。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-125.md
    target_area: 要件
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005", "AG-006", "AG-010"]
    content: |
      | REQ-125-023 | 実行コア 4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree）は、通常経路が SKILL.md 単体で完結する構成とすること。references/ は特定条件でのみ読む例外手順・テンプレート・スキーマに限定し、連番による機械的な本文の分割ファイルを新設しないこと。配布物に存在しない文書への参照文言と、実行制御パラメータ（並列数上限・起動間隔・ポーリング間隔・再試行回数）の数値を本文に置かないこと。決定的な待機・再試行は当該操作を所有する Script または Custom Tool のコードが担い、不可逆な安全境界は SKILL.md の短い箇条書きとして維持すること | TS-002, TS-003, TS-004, TS-006 |
      | REQ-125-024 | 対象 4 スキルの SKILL.md と references/ 配下の Markdown について、指定基線（92 ファイル・606.6 KB）から合計 150 KB 以下（約 75% 以上の削減）・25 ファイル以下になるまで縮小すること。縮小にあたり必須規範、禁止事項、停止条件、ゲートを欠落なく保持すること | TS-001 |
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/foundations/harness-separation-model.md
    target_design:
      operation: update
      domain: foundations
      slug: harness-separation-model
    target_area: harness 側（実行制御）
    source_items: ["AG-002"]
    content: |
      ### harness 側（実行制御）

      実行エージェント選定、起動方法、実行制御パラメータは harness の責務として配置する。エージェント名、モデル名、agent 起動の timeout 値・再試行回数・起動 API 等の harness 固有の実行制御（REQ-029-007）は引き続き配布物が固定しない委譲領域である。配布スキルの本文（SKILL.md・`references/`）には、並列数上限・起動間隔・ポーリング秒数・リトライ回数・timeout 等の実行制御パラメータを数値として記載しない。外部システム（GitHub API 等）への決定的な待機・再試行は ADF 側のコードが担う。ADF が契約として所有する論理的な実行制御（stage 3 の共有 active Issue task 数の上限等、DEC-075）は値を当該 command Design が所有し、投入制御の Script が強制する。

      - プロジェクトルート `AGENTS.md`: harness 選定、エージェント型指定
      - 各 skill の `references/<topic>.md`: skill 固有の起動方法のノート（エージェント型名、起動方法）。実行制御パラメータの数値は置かない
      - 各 skill の `scripts/` と Custom Tool（`agentdev-gh`）のコード: 外部システムへの決定的な待機・再試行（GitHub API の一時的失敗への上限付き再試行、mergeable 状態のポーリング等）。間隔・回数の値は当該操作の Design が所有し、コードの入力または既定値が強制する。配布スキルの本文は呼出しのみを持つ

      上記のうち harness 固有の実行制御は、「harness execution mechanism」（agent 起動、background task、並列実行、context 管理）として ADF 規範所有対象外である（REQ-011-018）。
      本 Design は harness execution mechanism の境界宣言のみを所有し、起動 API、timeout 等の具体は各 skill の `references/` へ集約し、決定的な待機・再試行は各 skill の `scripts/` または Custom Tool のコードへ集約する。
      external execution boundary（外部バックエンド接続）は REQ-011 が正規所有する（REQ-011-017）。

      並列可否、処理単位間の依存関係、合流条件は ADF が判定し、並列起動は実行基盤が担う（DEC-073、DEC-039）。
      REQ-011-018 の「並列実行」は並列起動機構を指し、並列の可否・依存・合流の判定は ADF 側実行判断（REQ-011-019）が所有する。
      実際に起動するエージェント数、起動 API、実行基盤固有の並列化手段を ADF の正規契約へ固定しない。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/foundations/harness-separation-model.md
    target_design:
      operation: update
      domain: foundations
      slug: harness-separation-model
    target_area: 参照実装
    source_items: ["AG-002"]
    content: |
      ## 参照実装

      `agentdev-workflow-case-run` skill が本モデルの参照実装である。

      - `SKILL.md`: 業務ワークフロー契約（result 4状態契約、test-fix ループ、worktree 隔離、Findings 配置等）
      - `references/`: 起動方法など harness 固有のノート（実行制御パラメータの数値は持たない。ファイル構成は SKILL.md の条件分岐表が正）

      `agentdev-workflow-req-define` も同じ分離モデルに従い、アーキテクチャ助言の相談の契約を `SKILL.md` に、起動方法の詳細を `references/architecture-review-delegation.md` に置く。
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/foundations/runtime-execution-model.md
    target_design:
      operation: update
      domain: foundations
      slug: runtime-execution-model
    target_area: runtime 制御ループ
    source_items: ["AG-002"]
    content: |
      ## runtime 制御ループ

      状態機械の遷移 predicate に含めない実行制御を runtime 制御ループとして本 Design 側に位置づける。

      - 再試行カウンタ: コンフリクト解消 Level 2/3 の試行回数、委譲の再試行回数。ローカル一時状態として保持し、durable enum に含めない
      - 外部状態ポーリング: mergeable UNKNOWN のポーリング等。外部システムの非同期値を待つループであり、遷移 predicate とは区別する。間隔・回数の値は当該操作の Design が所有し、当該操作を所有する Script または Custom Tool のコードが強制する
      - 起動間隔と active 枠: stage 3（case-run の実行委譲）の並列委譲の起動間隔（10 秒）の実行安全境界と、1 回の case-auto orchestration の stage 3 全体で共有される active Issue task 数の上限（現行 5、数値は case-auto Design が所有）を区別して管理する。起動数と active 数は区別し、空き枠補充により起動は実行進行中に継続する（REQ-034-027、REQ-034-040、DEC-075）
      - 空き枠補充: 各 Epic の現在 Wave と Standard Issue を横断した候補認識と、実行上の安全条件を満たす候補への補充（横断補充は best-effort でなく必須）。最初に起動した全 task の完了を待つ固定 batch 方式を取らない（REQ-034-040）
      - 状態管理: Issue 実行の状態を pending、ready、active、実行結果確定で区別して管理する（REQ-034-041）
      - 再開: 既存 active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない（REQ-034-041）
      - 統合処理: 統合処理（マージ・クローズ相当）は active Issue task の実行枠を消費しないが、共有書き込みの直列化点として扱う（REQ-034-042）
      - 論理上限と harness 制限の切り離し: active Issue task 数の論理上限は ADF 契約として所有する。harness の同時起動制限（bg task API 上限等）は adapter・実装制約（キューイング・バンドリング等）であり、論理上限の値の根拠としない。構成不変性の検証に多数の同時実行を要しない（DEC-075）

      起動間隔と active 枠の上限の値は本 Design と case-auto Design が所有し、投入制御の Script が強制する。配布スキルの本文にはこれらの数値を記載せず、Script の呼出しと停止条件のみを持つ。stage 1・2・4（case-open・case-ready・case-close の委譲）は各委譲を background で起動し、起動が成立したことを受けてから次の委譲を起動する（1 つの委譲の完了を次の委譲の起動の前提にしない。stage 間の fan-in は変えない）。数値による起動間隔は設けない。
  - id: ACT-DESIGN-004
    artifact: design
    operation: append
    target: docs/designs/commands/case-auto.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target_area: 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））
    source_items: ["AG-002"]
    content: |
      共有 active Issue task 数の上限（現行 5）と stage 3 の委譲起動間隔（10 秒）の値は本 Design と runtime-execution-model の「runtime 制御ループ」節が所有し、投入制御の Script（slot_queue、preparation）が強制する。配布スキルの本文は Script が返す 1 件を起動する指示と停止条件のみを持つ。stage 3 以外の委譲工程（case-open・case-ready・case-close）の各委譲は background で起動し、起動が成立したことを受けてから次の委譲を起動する（1 つの委譲の完了を次の委譲の起動の前提にしない。stage 間の fan-in は変えない）。数値による起動間隔は設けない。
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/commands/case-close.md
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target_area: 副作用
    source_items: ["AG-002", "AG-010"]
    content: |
      ## 副作用

      - GitHub API: squash merge（Custom Tool `agentdev_gh` の pr_merge。一時的失敗への上限付き再試行は Custom Tool のコードが担い、契約は Custom Tool 操作契約 Design が所有）、Issue クローズ（Custom Tool `agentdev_gh` の issue_close、reason: completed）、Issue 本文更新（Custom Tool `agentdev_gh` の issue_update、VERIFY 付き）、mergeable UNKNOWN のポーリング（squash merge 前。間隔 10 秒・最大 30 回。値は本 Design が所有し、機械工程の Script の入力と既定値が強制する。REQ-032-012）
      - git 操作: `git pull --ff-only`、`git fetch origin main:main`（非 main ブランチ占有時の代替同期、REQ-032-013）、`git add` / `git commit` / `git push`（`.agentdev/` 配下、明示パスステージング。並行 Case git 規律は REQ-030-017）
      - worktree / ローカルブランチ削除: `agentdev-git-worktree` 手順に従う。リモートブランチ削除は GitHub の deleteBranchOnMerge 自動削除に委譲し case-close は実行しない（REQ-032-029、REQ-009-052）
      - capture 回収: PR 本文から intake / learning を分離回収し `.agentdev/backlog/intake/inbox/`、`.agentdev/backlog/learning/inbox/` へ保存
      - deviation capture（自工程）: case-close 実行中に実観測した deviation を agentdev-workflow-learning-promote skill または
        agentdev-workflow-intake-promote（自動capture向け item 生成操作）へ委譲して保存。
        保存先は capture-boundaries.md の Split Rule に従う。
      - git 永続化: capture 成果物を case-close 自身の既存 commit/push 処理内で永続化。
      - 完了報告: 保存した capture 成果物のパス・分類・保存結果を `Capture結果` 小節（`結果` 内）に含める。
      - Epic Issue 単一書き手: case-close は Epic Issue への記録を一手に担う（per-Epic 単一書き手制約）。
      - Design status 昇格: `docs/designs/**` の `status: draft` → `accepted` 昇格（docs 検証の Design 確定フロー）
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/commands/case-close.md
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target_area: 検証観点
    source_items: ["AG-002", "AG-010"]
    content: |
      ## 検証観点

      - QG-4（Final Acceptance Gate）: 前提確認で Issue 本文の完了条件チェックボックスを最終評価、更新
      - チェックボックス事後確認: 更新後に Issue 本文を再読込し全 `- [ ]` が `[x]` に反映されたことを確認（最大2回）
      - Squash merge の一時的失敗: Custom Tool `agentdev_gh` の pr_merge が、一時的失敗と判定できた場合に限り上限付きで再試行する（再試行する失敗の範囲と上限は Custom Tool 操作契約 Design が所有）。検証未了のまま成功を返さない
      - mergeable UNKNOWN ポーリング（REQ-032-012）: squash merge 前に機械工程の Script が mergeable・mergeStateStatus 状態を確認し、UNKNOWN の場合は間隔 10 秒・最大 30 回でポーリングする。上限超過時はマージ中止・要判断として停止し（Script は warn と終了コード 2 の報告を返す）、CONFLICTING 遷移時はコンフリクト解消 rebase パスへ分岐する
      - git main 同期リスク事前検出（REQ-032-013）: `git pull --ff-only` 直前に worktree 状態・並列実行 ref lock 競合・非 main ブランチ占有の3リスクを事前検出、検出時に安全な代替同期手順（直列化待機、`git fetch origin main:main`）を選択
      - 出力制約: 成果物本文（PR本文、commit message）は verbatim で返す（別途成果物パス、根拠、親判断事項は圧縮）
      - 結果状態分離報告: GitHub側、`.agentdev` 永続化、ローカルブランチ削除状態を独立して報告。報告次元の定義はローカルブランチ削除状態に確定し、remote ブランチの削除は GitHub 側の deleteBranchOnMerge 自動削除であり ADF の保証対象外
  - id: ACT-DESIGN-007
    artifact: design
    operation: update
    target: docs/designs/commands/case-close/references/close-procedures.md
    target_design:
      operation: update
      domain: commands
      slug: case-close/references/close-procedures
    target_area: 単一 Issue クローズ（従来フロー、後方互換）
    source_items: ["AG-002", "AG-010"]
    content: |
      ### 単一 Issue クローズ（従来フロー、後方互換）

      - 重複ファイルチェック（`git status --short` と PR 変更ファイル一覧取得（Custom Tool `agentdev_gh` の pr_changed_files）で重複検出）
      - 前提確認（達成判定、完了ゲート（QG-4）に従い完了条件チェックボックスを最終評価、更新）。`[x]` 反映事後確認（再読込 VERIFY、最大2回）。未達項目残存時は構造化エラー停止
      - docs/ 検証（機能追加固有検証（REQ作成、インデックス、spec更新、Decision）、関連ドキュメント整合性確認、README 索引整合性）
        - close 時 Design / commands / skills 更新漏れの局所確認
        - Design 確定フロー（v2:ADR-0123 Decision #4, REQ-001-015）（対象 REQ に基づく draft Design 棚卸し列挙と、PR 本文 `## Design確定候補` セクションの申告候補（補助入力）の統合による全件評価、確定判断（(a) 昇格 / (b) case-revise 再起動提案（case-ready の Design 保存内部責務で反映）/ (c) 見送り）。申告の有無に関わらず棚卸し列挙を実行する）
        - AUTOGEN block 索引再生成差分検出（project extension checks 経由）。docs/ 検証の後、generate_indexes.ts --dry-run を実行し AUTOGEN block の再生成差分を検出する。本検証は case-close の手順を直接編集せず、Workflow Skill extension（.agentdev/extensions/skills/agentdev-workflow-case-close.yaml）の checks セクション経由で導入する（project-extensions Design 準拠）。case-close は dry-run/差分検査で停止し、直接編集・commit しない。差分がある場合は case-run へ差戻し、再生成（実 commit）は case-run が行う。複数 PR 跨ぎでの AUTOGEN block 再生成漏れを防止する。Epic Wave クローズ経路では Epic Issue 完了条件チェックボックス最終評価の前段に同等の dry-run/diff による索引健全性検証を適用する（Epic Issue クローズ時の索引検証は case_open_hints 参照）
      - PRマージ（squash merge（Custom Tool `agentdev_gh` の pr_merge。一時的失敗への上限付き再試行は Custom Tool のコードが担う）、対応記録コメント追記）
        - squash merge 前の mergeable UNKNOWN ポーリング（REQ-032-012）（機械工程の Script が mergeable 状態を取得し、UNKNOWN の場合は間隔 10 秒・最大 30 回でポーリング待機。上限超過時はマージ中止・要判断として停止する〔Script は warn と終了コード 2 の報告を返す〕。CONFLICTING 遷移時はコンフリクト解消 rebase パスへ分岐）
        - Squash merge 後のローカル先行 commit 検出、処理（REQ-003-005）（`git log origin/{branch}..HEAD --oneline` で検出、内容重複確認後に `git reset --hard origin/{branch}` で reset（`agentdev-git-worktree` の squash merge 後分岐ハンドリング手順参照））
        - コンフリクト解消 rebase パス（REQ-003-001/002、REQ-031-003/025）（squash merge 失敗時）。squash merge がコンフリクトで失敗した場合、`git rebase` による機械的解消を試みる。rebase が自動解決した場合は再マージ（PR マージへ戻る）。rebase 自体がコンフリクトを発生した場合は実装変更を行わず case-auto へエスカレーションし停止する（コンフリクト解消モデル Level 1、`docs/designs/commands/case-auto.md` コンフリクト解消モデル Level 2/3 参照）
      - Post-merge 完了条件検証項目の反映確認（CI 通過等）
      - Issueクローズ（Custom Tool `agentdev_gh` の issue_close、reason: completed）
      - ローカルブランチ、worktree削除（`agentdev-git-worktree` 手順）。未コミット変更検出、共有作業ツリーでの `git checkout .` 禁止（1-writer 検知規律は REQ-030-017）
      - 親Epic Issue更新（`agentdev-epic-tracker`、Epic 自動クローズ判定）
      - 実行前同期（`git pull --ff-only`、hash 検証）
        - git main 同期リスク事前検出、代替同期手順選択（REQ-032-013）（`git pull --ff-only` 直前に worktree 状態（dirty tree）・並列実行による ref lock 競合・非 main ブランチ占有の3リスクを事前検出。検出時に安全な代替同期手順（直列化待機、`git fetch origin main:main` による非チェックアウト同期）を選択。`agentdev-git-worktree` の git main 同期リスク事前検出プロシージャ参照）
      - 学びの検知、抽出（`agentdev-workflow-learning-promote`、ユーザーに学び有無を問わない（エージェント自律）、Capture 回収（PR 本文から intake/learning を分離））
      - ドメイン状態永続化（`.agentdev/` 配下を commit/push（learning と intake を同一 commit））
      - 完了報告（結果状態の分離報告（GitHub側、`.agentdev`、ローカルブランチ削除））
  - id: ACT-DESIGN-008
    artifact: design
    operation: append
    target: docs/designs/responsibilities/custom-tool-contracts.md
    target_design:
      operation: update
      domain: responsibilities
      slug: custom-tool-contracts
    target_area: 対象操作の境界（初期セット）
    source_items: ["AG-002", "AG-010"]
    content: |
      - pr_merge の一時的失敗の扱い: pr_merge は、gh のエラー出力が HTTP 5xx・429・レート制限による 403・要求送信前の接続失敗のいずれかを示す場合に限り再試行する（副作用が発生していないことが確定した失敗のみ）。409・405・認証失敗・権限不足・対象不在は再試行しない。応答 timeout は副作用の有無が確定しないため再送せず、PR の状態を読んで判定する。再試行は最大 5 回・間隔 5 秒とし、この値は本 Design が所有する。再試行の前には PR の状態を読み、既に merged の場合はマージ要求を再送せず VERIFY へ進む。状態読取に失敗した場合はマージ要求を再送せず構造化エラーを返す。VERIFY の merged 読戻しは伝播遅延を吸収する上限付きの再照合を行う（release_create と同型）。上限超過時は再試行不能の失敗として構造化エラーを返し、検証未了のまま成功を返さない（verification-incomplete）。再マージの禁止は case-close の停止条件として維持する
  - id: ACT-DESIGN-009
    artifact: design
    operation: update
    target: docs/designs/foundations/references/concrete-abstraction.md
    target_design:
      operation: update
      domain: foundations
      slug: references/concrete-abstraction
    target_area: 除去対象パターン
    source_items: ["AG-002"]
    content: |
      ## 除去対象パターン

      | 対象 | パターン例 | 除去方針 |
      |---|---|---|
      | トレーサビリティ注記（HTMLコメント） | `<!-- REQ-002-002 -->` | 削除。本文意に影響しない |
      | トレーサビリティ注記（インライン） | 「REQ-002-002 に基づき」 | 文脈を保持したまま識別子を除去。「本要件に基づき」等へ |
      | docs 内部パス | `docs/designs/foundations/document-model.md` | 削除。または抽象表現「文書粒度 Design」等へ |
      | 実行制御パラメータ | 「最大5件」「120秒タイムアウト」「再試行5回」 | 配布スキルの本文（SKILL.md・`references/`）から除去する。決定的な待機・再試行は当該操作を所有する Script・Custom Tool のコードへ集約し、harness 固有の起動方法のノートは `references/<topic>.md` に置く（数値は置かない）。ADF が契約として所有する論理的な上限の値は当該 command Design が所有する |
  - id: ACT-DESIGN-010
    artifact: design
    operation: update
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: 実行時 SKILL 本文と条件付き参照
    source_items: ["AG-003", "AG-004", "AG-005", "AG-006"]
    content: |
      ## 実行時 SKILL 本文と条件付き参照

      対象の本文は入口判定、必須ステップ順序、禁止事項、停止条件、ゲート条件、詳細参照の発火条件とリンクを保持する。通常経路は SKILL.md 単体で完結させる。例外処理、復旧、詳細例、テンプレート、スキーマは、対応する `references/` に置き、該当時だけ読む。連番による機械的な本文の分割ファイルを新設しない。確率的・単発事象への個別対応はプロンプトに置かない（入口統制、DEC-080）。通常経路の一括読込や参照先への規範の置き忘れを生じさせない。

      配布対象文書の行数とサイズの上限による検出は行わない（REQ-125-015）。`lint_skills` は description の個別・集約予算、構造、投影同期と整合性を検査し、個別ファイルの本文サイズの上限は検査しない。全配布 `SKILL.md` に対し、公開節名（B2-1・B2-2）および必須規範を保持したまま `references/` へ詳細手順・長大表を分離する（REQ-125-013）。本文の膨張は推奨しない。
  - id: ACT-DESIGN-011
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-git-worktree.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-git-worktree
    target_area: 提供する判断、操作
    source_items: ["AG-002", "AG-005"]
    content: |
      ## 提供する判断、操作

      - 命名規則（worktree: `.worktrees/{N}-{type}`、branch: `{type}/issue-{N}`）。type 定義域は実装側 SKILL.md「`{type}` の定義」テーブルを正とし、設計側 worktree・ブランチの type として `definition`（case-open の設計PR 用）と `definition-amend`（case-revise の設計修正PR 用）を含める。作成元は origin/main（既存と同一）。設計系ブランチのリモート削除は行わず、GitHub の deleteBranchOnMerge 自動削除に委譲する既存規定を維持する
      - origin/main 鮮度確認（並列 Wave 実行時、PR merge 後再開時に worktree 作成前に `git fetch origin` を実行）
      - worktree 操作手順（作成、切り替え、削除）。ADF 固有の命名・作成元・安全境界に影響する手順のみを持ち、一般的な git worktree の操作解説は持たない（REQ-002-049）。リトライの待機秒数等の実行制御の数値は本文に置かない
      - 並列実行安全ステージングプロシージャ（明示パス `git add <path>` + `git commit -- <paths>` の --only pathspec 形式、v2:REQ-0137-002/005）
      - worktree 内判定ヘルパー（`git worktree list`、`git rev-parse --show-toplevel`）
      - worktree の構造的制約と一時ファイルの配置規律（REQ-018-002、REQ-018-005、REQ-018-008、REQ-018-009）
  - id: ACT-DESIGN-012
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-git-worktree.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-git-worktree
    target_area: 参照する references
    source_items: ["AG-005", "AG-006"]
    content: |
      ## 参照する references

      配下の `references/` は特定条件でのみ読む例外手順、テンプレート、スキーマに限定し、通常経路は SKILL.md 単体で完結させる。ファイルの一覧は SKILL.md の条件分岐表が正とし、本 Design は重複して列挙しない。REQ-018-002・REQ-018-005・REQ-018-009 が求める worktree の構造的制約と掃除手順の明文化は、SKILL.md の分岐表が示す `references/` 配下のファイルが保持する。
  - id: ACT-DESIGN-013
    artifact: design
    operation: update
    target: docs/designs/foundations/harness-separation-model.md
    target_design:
      operation: update
      domain: foundations
      slug: harness-separation-model
    target_area: 適用基準
    source_items: ["AG-002"]
    content: |
      ## 適用基準

      配布物から harness 固有の記述を分離する基準を次に示す。

      | 配布物側に残す | harness 側へ分離 |
      |---|---|
      | サブエージェントへの委譲ステップ（業務ワークフロー契約） | サブエージェントの具体名、起動方法 |
      | result 契約、ラベル構造、分類権限 | agent 起動の timeout、harness の並列度制限、agent 起動の再試行等の harness 固有の実行制御パラメータ（外部システムへの決定的な待機・再試行と、ADF が契約として所有する論理的な上限は含まない） |
      | 進行条件、停止条件、永続成果物、QG | harness 起動失敗の解析、救済手順 |
  - id: ACT-DESIGN-014
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target_area: 副作用
    source_items: ["AG-002"]
    content: |
      ## 副作用

      - 各工程（case-open / case-ready / case-revise / case-run / case-close）の副作用を集約
      - 委譲起動: case-open、case-ready、case-close を各 Workflow Skill（agentdev-workflow-case-open / case-ready / case-close）の load 指定により実行担当サブエージェントへ委譲する（case-run はインライン実行）。起動方法のノートは AGENTS.md および references/<harness>.md に配置する（REQ-002-002）。agent 起動の timeout・再試行等の harness 固有の実行制御パラメータの数値は配布スキルの本文に置かない
      - git 操作: 各工程の委譲範囲内で実行。case-auto 自体は git 操作を行わない
      - 自走対象: repo にファイルとして残る変更のみ。DB migration実行、deploy/apply、課金、権限変更は対象外
  - id: ACT-DESIGN-015
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto
    target_area: 現在の動作
    source_items: ["AG-002"]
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
        - case-run（インライン実行）: case-auto が case-run の Workflow Skill（`agentdev-workflow-case-run`）を正規情報源として読み込み、準備/クリーンアップフェーズを自ら実行。実行担当サブエージェント委譲フェーズでは case-auto から直接実行担当サブエージェントへ委譲（委譲起点の折りたたみ/002）。adapter 契約（case-run Workflow Skill 内部の委譲契約知識）を case-auto が読み込む
        - 結果状態の4次元集約（REQ-034-031）: 各工程の output_contract から (1) 工程結果 pass/warn/fail、(2) artifact_action 適用結果 applied/skipped/failed/no-op、(3) 定義適用工程完了状態、(4) OU ライフサイクル完了状態を収集し混同なく保持する。集約規則の詳細は後述「結果状態の4次元集約（REQ-034-031）」セクション
      - Wave 反復制御（Epic Issue 指定時）
        - case-auto が Epic Issue 番号を記録。Epic Issue 本文の実行構成から Wave 構成、各子Issue 状態を読み取る（読み取りのみ。Epic Issue 本文の書き込みは case-close 相当の統合処理の責務）
        - case-auto が現在 Wave の未着手（pending）子Issue を認識し、Epic・Wave・Standard Issue を横断する共有 active Issue task 枠（REQ-034-027。上限は active Issue task 数 5 とし stage 3 全体で共有する。空き枠補充・起動間隔 10 秒の値は本 Design の「複数 execution_unit 並列 orchestration」節と runtime-execution-model の「runtime 制御ループ」節が所有し、投入制御の Script が強制する）で各子Issue へインライン case-run を実行。各子Issue の実行担当サブエージェントへ case-auto から直接委譲
        - case-run は単一 Issue 実行に専念し（REQ-031-015）、Wave 内子Issue の並列起動・fan-out/fan-in の制御は case-auto の orchestration が単一所有する（DEC-075）。case-run に独立実行枠は存在しない
        - completed-pr の子Issue がある場合、case-close(#epic) 相当の統合処理を Wave 反復を進行させる stage 3 内部処理として実施（統合処理は active Issue task の実行枠を消費しないが共有書き込みの直列化点として扱う。REQ-034-042）
        - 子 Issue の開始条件は必要な意味的依存条件の充足のみとする（依存充足ゲート・スロット型キュー。DEC-051）。Wave 収束（全子 Issue の実行結果確定）を後続の子 Issue 開始の前提としない。Wave 構成は意味的依存 DAG から導出される実行構成の記録単位として維持する（REQ-035-016）
        - 実装本体・手順の詳細は Workflow Skill（`agentdev-workflow-case-auto`）が単一所有し本 Design は複製しない。Wave 実行制御の単一所有は case-auto orchestration stage 3 が担う（DEC-075）。配布スキルの本文は投入制御の Script の呼出しと停止条件のみを持つ
      - 工程間の状態引き継ぎ（Issue番号、PR番号、RU ファイルパス、capture 対象情報を最終工程まで保持）
      - 複数REQ対応（case-ready の確定結果から複数 REQ doc または scale:large 検出時、確定済みの Issue 構造に従う）
      - 停止条件の検出（停止時タイミング情報の追記。11項目の停止条件いずれかを検出時、実行停止。人間に留保された判断（REQ-096-005）の新規確定では Root Case へ req-define 再合意を要旨とする報告をコメントへ記録する）
      - 完了報告（タイミング情報追記。インライン実行の適用を記録。結果状態の4次元報告（REQ-034-031）を含める）

      ### 委譲起動不能時の扱い（REQ-031-029、REQ-034-028/044）

      詳細は references/delegation-fallback.md を参照（遅延読み込み）。
      ### 環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）

      詳細は references/delegation-fallback.md を参照（遅延読み込み）。
  - id: ACT-DESIGN-016
    artifact: design
    operation: update
    target: docs/designs/commands/case-auto/references/parallel-orchestration.md
    target_design:
      operation: update
      domain: commands
      slug: case-auto/references/parallel-orchestration
    target_area: runtime 制御契約
    source_items: ["AG-002"]
    content: |
      ### runtime 制御契約

      stage 3 の runtime 制御ループは case-auto が所有し、次の契約に従う（REQ-034-040〜045、REQ-035-016、REQ-035-017、DEC-075、DEC-042。詳細は runtime-execution-model「runtime 制御ループ」節）:

      - 共有 active 枠: 1 active task は 1 Issue への実装実行委譲であり、Epic・Wave・Standard Issue を横断して active Issue task 数が上限（現行 5）を超えない
      - 空き枠補充: 各 Epic の依存充足済みの子 Issue（Wave の前後を前提としない）と Standard Issue から開始条件を満たす Issue を候補として認識し、active 数が上限未満で実行上の安全条件を満たす候補がある限り補充する（横断補充は best-effort でなく必須）。最初に起動した全 task の完了を待つ固定 batch 方式を取らず、起動間隔（10 秒）は投入制御の Script が強制し、局所的な競合回避の運用は維持する（REQ-034-040）
      - 状態管理: Issue 実行の状態を pending、ready、active、実行結果確定で区別して管理する（REQ-034-041）
      - 再開: 再開時は既存の active task を計上し、同一 Issue の二重起動と上限超過を防ぐ。状態不明の task は終了確認まで実行枠を解放せず、完了済み Issue を未完了に戻さない（REQ-034-041）
      - 統合処理: 統合処理（マージ・クローズ相当）は active Issue task の実行枠を消費しないが、共有書き込みの直列化点として扱う（REQ-034-042）
      - 依存充足ゲートとスロット型キュー: 子 Issue の開始は当該子 Issue に必要な全ての意味的依存条件の充足（必要な統合・マージの完了を含む）のみを条件とし、Wave 収束（全子 Issue の実行結果確定、未処理・実行中・状態不明なし）を後続の子 Issue 開始の前提としない（完了即次投入のスロット型キュー）。Wave 構成は意味的依存 DAG から決定的に導出される実行構成の記録単位として維持し（REQ-061-038）、依存充足の判定には wave-gate の依存充足ゲート純関数を再利用する。blocked、failed、delegation-unavailable は依存充足とはみなさない（REQ-034-012、REQ-035-016、REQ-035-017）。依存関係のある Definition merge は排他維持する
      - 重複の実行時検出: stage 3 の委譲前に同一 Wave 内の子 Issue 間で変更対象ファイル集合の重複を検出し、一時直列化・変更対象の調整・merge 順序・衝突解消担当の判断に用いる。変更対象集合が取得不能な子 Issue を含む場合は比較を省略せず検出不能として報告する（REQ-034-043、REQ-035-012）
      - Wave 表現: Wave 表現は子 Issue 数の上限を持たない（Epic サイズ上限のみ適用）。runtime 上の batch や一時直列化を Wave 分割として永続化しない（DEC-075）
      - 並列維持（REQ-034-028、REQ-034-044、DEC-042）: 並列実行は必須であり、実行環境由来の障害（background task の消失、親 run の中断、プロバイダー障害等）を理由とする同期逐次実行（順次フォールバック）への切替を行わない。並列起動が当該 stage の起動可能対象集合に対して1件も成立しない場合は、直列化で完了を装わず停止理由「並列起動不能」（原因の断定を含まない）と再開可能性を報告して停止する。再開時は REQ-034-025 の再開契約および REQ-034-041（再開時の active task 計上、同一 Issue の二重起動防止）に従うことを条件に、durable state（Issue、PR、RU、draft、bg task 状態、worktree の git 状態）を照合して未完了かつ再試行可能な対象のみを特定し、起動間隔契約（最初の委譲は直ちに開始、以降の委譲起動ごとに間隔を置く、同一ツール呼び出し一括ブロックでの複数起動を行わない、前 task の完了待ちを起動の条件にしない）に従う staggered background fan-out で並列再委譲し、並列性の回復を resume の反復で追求する（反復に回数上限を設けない）。REQ-034-029 の状態別回復（親ループによる代行回復を含む）および REQ-034-030 のコンフリクト解消再委譲は本条の対象外とし各既存契約に従う
  - id: ACT-DESIGN-017
    artifact: design
    operation: update
    target: docs/designs/commands/case-run.md
    target_design:
      operation: update
      domain: commands
      slug: case-run
    target_area: 委譲契約
    source_items: ["AG-002"]
    content: |
      ## 委譲契約

      case-run から実行担当サブエージェントへの委譲契約を以下に正規化する。

      - **委譲先**: case-run は実行担当サブエージェントへ実装作業を委譲する。起動方法のノートは AGENTS.md および references/<harness>.md に配置する（REQ-002-002）。agent 起動の timeout・再試行等の harness 固有の実行制御パラメータの数値は配布スキルの本文に置かない。
      - **adapter skill**: AgentDevFlow 側の case-run 実行 adapter skill（`agentdev-workflow-case-run`）を指定する。adapter skill は委譲契約、result 契約、worktree 隔離等の case-run 固有知識を提供する。adapter skill 経由で委譲を起動する。
      - **委譲 prompt**: 実行 command を prompt 内に含めて委譲する。実行担当サブエージェントは prompt 内で指定された command を起動する。command の具体名は AGENTS.md および references/<harness>.md 参照。
      - **実行主体分類**: 委譲 prompt 内で実行される command は skill ではなく command である。`load_skills` には command 名を指定せず、adapter skill 名を指定する。
      - **完了条件の検証項目の test-fix ループ（REQ-031-008/030）**: 完了条件に検証項目（3要素構造: verification / pass_criteria / on_failure）が含まれる場合、委譲契約は各項目の検証、不合格時の処置（実装修正して再検証、または Findings 記録）、全項目処理までの反復を実行担当サブエージェントに要求する。詳細な責務は adapter skill（`agentdev-workflow-case-run`）が定義する。
  - id: ACT-DESIGN-018
    artifact: design
    operation: update
    target: docs/designs/commands/case-close.md
    target_design:
      operation: update
      domain: commands
      slug: case-close
    target_area: 停止状態
    source_items: ["AG-002", "AG-010"]
    content: |
      ## 停止状態

      - QG-4 前提確認で完了条件チェックボックスの未完了（`- [ ]` 残存）を検出した場合（評価エラーで停止する。部分的なチェック済み化は行わない）。
      - mergeable UNKNOWN ポーリング上限超過時（マージ中止、要判断として停止する。機械工程 Script は warn と終了コード 2 の報告を返し、マージへ進まない）。
      - squash merge のコンフリクトが rebase で解消不能な場合（実装変更を伴う解消は行わず、case-auto レベル判断へエスカレーションして停止）。
      - 最終 Wave で完了条件が残る場合（Epic クローズせずエラー停止、残 Wave 通知へ整理）。
      - worktree、ローカルブランチ削除のリトライ上限超過時（`prune` と復元を実施し、削除失敗を報告して停止。リトライ上限条項はローカルブランチ・worktree 削除に適用される）。
  - id: ACT-DESIGN-019
    artifact: design
    operation: update
    target: docs/designs/skills/agentdev-git-worktree.md
    target_design:
      operation: update
      domain: skills
      slug: agentdev-git-worktree
    target_area: Git 操作の認証失敗検出と実行環境側認証規律との接続
    source_items: ["AG-007"]
    content: |
      ## Git 操作の認証失敗検出と実行環境側認証規律との接続

      Git 操作（ドメイン状態永続化の push を含む）の認証規律の正規所有者は実行環境側の設定・起動規律（AGENTS.md「ハーネス選定」および docs/knowledge/ の実行環境知識文書）であり、配布 skill と本 Design は具体的な認証コマンドを直書きしない。

      - ドメイン状態永続化プロシージャの push 失敗時の構造化エラーには、認証起因（認証失敗、対話要求、タイムアウト）の分類を含める。認証起因と判定した場合は必要な処置と再開条件を報告し、認証条件を変更しない同一条件での長時間待機を無条件に再試行しない
      - 認証方式は環境側で非対話実行可能な正規の経路から選定する。当環境での採用実績は知識文書に記録し、唯一の方式として固定しない
      - 資格情報の値を解析証拠やログへ出力しない（REQ-091-005 と同じ規律）
operation_units:
  - ou_id: OU-001
    source_ru: RU-0343
    target_req: REQ-125
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0343
    target_design: docs/designs/foundations/harness-separation-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
  - ou_id: OU-003
    source_ru: RU-0343
    target_design: docs/designs/foundations/runtime-execution-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 3
    issue_policy: single
  - ou_id: OU-004
    source_ru: RU-0343
    target_design: docs/designs/commands/case-auto.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 4
    issue_policy: single
  - ou_id: OU-005
    source_ru: RU-0343
    target_design: docs/designs/commands/case-close.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 5
    issue_policy: single
  - ou_id: OU-006
    source_ru: RU-0343
    target_design: docs/designs/commands/case-close/references/close-procedures.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 6
    issue_policy: single
  - ou_id: OU-007
    source_ru: RU-0343
    target_design: docs/designs/responsibilities/custom-tool-contracts.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 7
    issue_policy: single
  - ou_id: OU-008
    source_ru: RU-0343
    target_design: docs/designs/foundations/references/concrete-abstraction.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 8
    issue_policy: single
  - ou_id: OU-009
    source_ru: RU-0343
    target_design: docs/designs/workflows/workflow-skill-model.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 9
    issue_policy: single
  - ou_id: OU-010
    source_ru: RU-0343
    target_design: docs/designs/skills/agentdev-git-worktree.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 10
    issue_policy: single
  - ou_id: OU-011
    source_ru: RU-0343
    target_design: docs/designs/commands/case-auto/references/parallel-orchestration.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 11
    issue_policy: single
  - ou_id: OU-012
    source_ru: RU-0343
    target_design: docs/designs/commands/case-run.md
    operation: update
    scale: standard
    depends_on: []
    recommended_order: 12
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      実装完了後、マージ直前の branch HEAD で、4 スキルの SKILL.md と references/ 配下の Markdown について node の fs でファイル数と合計バイト数を集計する（基準測定と同じ集合。scripts/README.md 等のコード付帯文書は含めない）。加えて各スリム化 Wave（(b) case-run、(c) case-close、(d) git-worktree、(e) case-auto）の完了時に同じ集合を測定し、Wave ごとの測定値を Findings へ残す（UQ-06 の G1）。集計に使ったスクリプトの全文と出力を Findings へ保存する。
    pass_criteria: |
      ファイル数が 25 以下、合計が 153,600 B（150 KB、基準測定と同じ換算）以下であること。必須規範・禁止事項・停止条件・ゲートが欠落していないこと（TS-004、TS-008 で確認）。
    on_failure: |
      fix-and-reverify。到達目標はこの変更の受理条件であり、未達のまま完了扱いにしない。安全境界を削って到達した場合は削除を戻して他の記述を削る。
  - id: TS-002
    target_item: AG-002
    verification: |
      (1) 4 スキル配下の Markdown 全ファイル（SKILL.md、references/、scripts/ 配下を含む）について、実行制御パラメータの数値記述を grep する（正規表現 `秒|回|分|間隔|待機|再試行|リトライ|ポーリング|sleep|retry|timeout|attempt|interval` に一致し、かつアラビア数字を含む行）。hit を全件採取し、不当（配布物の本文が待機・再試行の数値を指定している）と正当（Design が所有する論理的な上限の値、停止条件・成果物契約の 1 行、コードの呼出し説明）に分類した一覧を Findings へ保存する。(2) case-close の mergeable ポーリングと投入制御の Script（slot_queue、preparation）について、待機を注入した関数（clock・wait）で待機の呼出し回数と上限を数える単体テストを実行する。固定 sleep や実時間待機をテストに置かない。(3) agentdev-gh の pr_merge について単体テストを実行する: 5xx・429・レート制限 403・送信前接続失敗の後に再試行して成功すること、409・405・認証失敗・権限不足・対象不在を再試行しないこと、再試行の前に PR 状態を読み merged 済みなら PUT を送らないこと、状態読取失敗で再送しないこと、上限超過で構造化エラーを返すこと、検証未了で成功を返さないこと（verification-incomplete）、mergeable が UNKNOWN から遷移した時点で待機を終えること、上限超過で warn と終了コード 2 を返すこと。待機は注入した clock・wait で制御する。
    pass_criteria: |
      (1) 不当クラスの hit が 0 件であり、正当クラスが全件 Findings に記録されていること。(2) 待機の呼出し回数が契約どおりであること。(3) 上記の全テストが 1 回の実行で通過すること。
    on_failure: |
      fix-and-reverify。実行制御の数値が本文に残存した場合や、再試行が検証を省略して成功を返す場合は実装を修正して再検証する。受入条件 3 の直接の対象であるため record-in-findings は使わない。
  - id: TS-003
    target_item: AG-003
    verification: |
      4 スキル配下の追跡対象ファイル（`git ls-files` に現れる Markdown、scripts、tests）に対し `git grep` で Design[「『] と「正規所有は」と「条項」を検索し、hit 数を case-run と case-close の両工程で数える。コマンド全文と出力を Findings へ保存する。
    pass_criteria: |
      両工程の grep とも 0 件であること。禁止注記に字面を引用して 0 件を成立させている箇所がないことを目視で確認すること。
    on_failure: |
      fix-and-reverify。残存は全件除去する。やむを得ない残存は Findings に正当事由を記録するが、受入条件 2 の対象であるため残存を許容して完了しない。
  - id: TS-004
    target_item: AG-004
    verification: |
      削除対象の記述を「機械検査・スクリプトで防げるもの」「確率的・単発エッジケース」「不可逆な安全境界」の 3 クラスに分類した一覧を作成し Findings へ保存する（分類は読み下しによる人判定であり、判定者と根拠を各項目に付す）。安全境界クラスの各項目について、一覧で挿入先として指定した SKILL.md に 1 行の箇条書きとして残っていることを次の語で grep して確認する: worktree 外編集禁止は「worktree 外」、未承認の外部変更/push 禁止は「push」、HITL 境界は「HITL」または「承認」、QG ゲート契約は「QG-1」〜「QG-4」。確率的・単発クラスに分類した記述（baseRefOid、merge 後の重複行、tsconfig の書戻し等、一覧に列挙した語）が 4 スキルの本文に残っていないことを、一覧の語で grep して確認する。
    pass_criteria: |
      安全境界 4 項目が指定した SKILL.md に 1 行ずつ存在すること（grep の hit 件数で示す）。確率的・単発クラスの残存が 0 件であること（grep の hit 件数で示す）。分類の一覧が全項目に判定者と根拠を伴って Findings に残っていること。
    on_failure: |
      fix-and-reverify。安全境界の欠落は許容しない。機械検査で防げると分類した項目のうち、実際には検査・スクリプトが存在しない項目は分類を誤っているため、検査を先に用意するか安全境界の 1 行として残す。
  - id: TS-005
    target_item: AG-005
    verification: |
      adversarial-review の caller 共通手続について、手続本文が所有スキル 1 箇所にのみ存在することを grep で確認し、呼出元の case-run が名レベル参照の 1 行のみであることを確認する。対象外スキル（req-define、case-open）は UQ-05 で E1 を選択した場合に共通部の参照行の修正のみを許し、行数は制限しない。agentdev-git-worktree の SKILL.md と references/ を読み、一般的な git worktree の操作解説が残っていないこと、ADF 固有のパス・ブランチ規約と安全境界が残っていることを確認する（読み下しによる人判定）。
    pass_criteria: |
      共通手続の重複が 0 件、case-run の委譲指示が 1 行、git-worktree に ADF 固有の規約と安全境界が残存すること。
    on_failure: |
      fix-and-reverify。重複の残存と ADF 固有規約の欠落は修正する。UQ-05 で E2（現状維持）を選択した場合の共通手続の移設見送りは record-in-findings で扱い、その判断を Findings に記録する。
  - id: TS-006
    target_item: AG-006
    verification: |
      4 スキルの references/ のファイル一覧を採取し、連番分割ファイル（ファイル名末尾が -数字.md のもの）が 0 件であることを確認する。各 references ファイルが SKILL.md の条件分岐表から参照されていることを grep で確認する。各 SKILL.md を読み、通常経路（入力解決から停止条件・成果物契約まで）が references/ を読まずに追記できることを確認する（読み下しによる人判定）。references/ から削除した本文を scripts/ 配下の Markdown（scripts/README.md 等）へ移動していないことを、4 スキルの scripts/ 配下の Markdown のファイル一覧と合計バイト数を変更前基線（本 Definition 作成時の main）と比較して確認する。
    pass_criteria: |
      連番分割ファイル 0 件、SKILL.md から参照されない references ファイル 0 件、references/ が例外手順・テンプレート・スキーマのみで構成されていること、scripts/ 配下の Markdown が基線から増加していないこと。
    on_failure: |
      fix-and-reverify。孤立ファイルは削除するか SKILL.md から参照する。通常経路が references/ を必要とする箇所は SKILL.md へ戻す。
  - id: TS-007
    target_item: AG-007
    verification: |
      scripts/self-sync.ps1 -Mode check、check_autogen_freshness.ts、repo-agentdev-integrity の全量整合性検査、bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。4 スキルの scripts と agentdev-gh の bun test を実行する。削除した prose-pin テストと追加・更新したテストの一覧を Findings へ保存する。
    pass_criteria: |
      全てのコマンドが終了コード 0 で通過し、self-sync が差分なし（No divergence detected）であること。削除したテストが文言の固定（prose pin）や廃止した内部構造の前提のみを検査していたテストであること。
    on_failure: |
      fix-and-reverify。失敗の原因が本変更による場合は修正する。本変更に無関係の既存失敗は Findings に分離して記録する。
  - id: TS-008
    target_item: AG-008
    verification: |
      4 スキルの機能テスト（case-auto: wave-gate、resume-safety、real-state、real-git-state、git-state、preparation、slot_queue、hitl_queue、records-report。case-run: record-comments、run-gate。case-close: close_mechanical_steps、close_validate_input、reclamation-readback、final-acceptance、verification-evidence-record。git-worktree は配下にテストを持たないため対象外）が存在し通過することを確認する。HITL 承認境界、worktree 分離、QG-1〜QG-4 の合否契約、配布物ゼロ汚染の各契約について SKILL.md に 1 行以上の残存があることを grep で確認する（語は「HITL」「承認」「worktree」「QG-1」〜「QG-4」とし、hit 件数を Findings へ残す）。残存が契約として意味をなすかどうかの読み下しは人判定とし、判定者を Findings に記す。agentdev-git-worktree の REQ-018-009（Windows のパス長制約により worktree 削除が失敗した場合の掃除手順。`references/worktree-remove-fallbacks.md`）が手順本文ごと残っていること、SKILL.md から参照される references ファイルのファイル名が変わっていないことを確認する。変更差分に数値上限の checker・ゲートの追加がないことを確認する。Phase 3b-2・Phase 4 の対象スキル（case-open、case-ready、quality-gates、req-define 等）に差分がないことを確認する（UQ-05 で E1 を選択した場合の共通部の参照行の修正を除く）。
    pass_criteria: |
      機能テストが全て通過し、4 契約が SKILL.md に残存し、REQ-018-009 の手順と参照ファイル名が保持され、数値上限 checker の追加がなく、対象外スキルへの差分が UQ-05 の判断と整合していること。
    on_failure: |
      fix-and-reverify。安全境界・検証義務の欠落は修正する。
  - id: TS-009
    target_item: AG-009
    verification: |
      変更後の src/ 配下について、追加行に REQ-[0-9]+、DEC-[0-9]+、docs/ へのパス参照、RU-[0-9]+、IR-[0-9]+ が含まれていないことを grep で確認する（ADF-COVERS 宣言コメント位置にある concrete ID を除く）。差分に移行シム、互換レイヤー、alias、新たな設定レイヤーが含まれていないことを確認する。
    pass_criteria: |
      配布物へのトレーサビリティ情報の追加が 0 件、移行シム等の追加が 0 件であること。
    on_failure: |
      fix-and-reverify。混入した参照は除去する。
  - id: TS-010
    target_item: AG-010
    verification: |
      受入条件 1〜5 を順に実行する: (1) TS-001 の測定、(2) TS-003 の grep と連番分割ファイルの存在確認、(3) TS-002 の grep とテスト、(4) scripts/self-sync.ps1 -Mode check、(5) pre-push と同等の 3 検査。測定値、grep 件数、各コマンドの終了コードとテスト件数を Findings へ保存する。
    pass_criteria: |
      5 条件すべてが成立すること。
    on_failure: |
      fix-and-reverify。受入条件のため record-in-findings は使わない。

realization_actions:
  - id: RA-001
    concern: agentdev-gh の pr_merge における一時的失敗への上限付き再試行
    responsibility: |
      src/common/tools/agentdev-gh/（engine、runner-cli、specs-pr）が所有する。Design 側の契約は ACT-DESIGN-008 が反映する。
    ownership_hints:
      - src/common/tools/agentdev-gh/engine.ts（OperationDeps は現在 closeAcceptanceIo と cwd のみ。wait の注入点は新設し、verify が deps を受け取れるようにする。precondition hook、execute と verify の単発実行の枠は既存のものを使う）
      - src/common/tools/agentdev-gh/runner-cli.ts（pr_merge の PUT 1 回。gh の非ゼロ終了は現在 operation-failed に畳み込まれるため、再試行可否の分類に必要な HTTP 状態・レート制限の情報を失わないようにする）
      - src/common/tools/agentdev-gh/specs-release.ts（release_create の verify 再読み取りの既存実装。再照合の形式の参照先。待機は実時間の setTimeout ではなく注入で制御する）
    intent: |
      pr_merge の VERIFY における merged 読戻しを上限付きの再照合にする。gh のエラー出力が 5xx・429・レート制限 403・送信前接続失敗を示す場合に限り、再試行の前に PR 状態を読み、merged 済みなら PUT を再送せず VERIFY へ進む。応答 timeout は再送せず PR 状態を読んで判定し、状態読取に失敗したら再送しない。409・405・認証失敗、対話要求、権限不足、対象不在は再試行しない。検証未了で成功を返さない（verification-incomplete）。再試行の上限（最大 5 回・間隔 5 秒）は ACT-DESIGN-008 の Design 契約が所有し、再照合の回数と間隔はコードの既定値が所有する。待機は OperationDeps へ注入する。
    verification_refs: ["TS-002"]
    source_items: ["AG-002", "AG-010"]
  - id: RA-002
    concern: mergeable UNKNOWN ポーリングの Script 所有とプロンプトからの数値除去
    responsibility: |
      src/common/skills/agentdev-workflow-case-close/scripts/ の機械工程 Script が所有を維持する。配布スキルの本文からは間隔・上限の数値と手順を除去し、Script の呼出しと停止条件のみを残す。
    ownership_hints:
      - src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts:1740（mergeable UNKNOWN ポーリングの既存実装。間隔 10 秒・最大 30 回。上限超過時は warn と終了コード 2 を返し、Script 自体はマージを中断しない）とそのテスト
    intent: |
      既存のポーリング実装を維持する。値（間隔 10 秒・最大 30 回）は case-close Design が所有し（REQ-032-012、ACT-DESIGN-007・018）、Script の既定値が従う。上限超過時はマージ中止・要判断として停止する（この停止判断は配布スキルの本文に停止条件として残す）。CONFLICTING 遷移時はコンフリクト解消 rebase パスへ分岐する既存の挙動を変えない。テストは注入した clock で制御する。
    verification_refs: ["TS-002"]
    source_items: ["AG-002"]
  - id: RA-003
    concern: case-auto の抜本スリム化
    responsibility: |
      src/common/skills/agentdev-workflow-case-auto/ が所有する。
    ownership_hints:
      - references/ 配下の step3-orchestration-1〜4（連番機械分割の廃止）
      - 並列数上限・起動間隔・スロット管理の数値と手順の記述（scripts/src/slot_queue.ts、preparation.ts が値を強制している）
      - scripts/tests/wave-gate.test.ts:1 の ADF-COVERS 宣言コメント（4 スキルの配布物内で唯一の宣言。維持する。4 つの SKILL.md に ADF-COVERS コメントはなく、新設しない）
      - agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts（分割先 reference への参照到達を検証する構造テスト。case-auto の references 構成変更に合わせて更新する。削除しない）
      - agentdev-workflow-case-run/scripts/tests/process-conformance.test.ts（orchestration-stage-model.md と step3-orchestration-1.md を読む文言固定テスト。RA-004 の対象）
      - traceability/agentdev-workflow-case-auto.yaml、traceability/context-budget.yaml の step3 ファイルの対応
      - references/orchestration-stage-model.md から case-run の起動方法ノートへの依存
    intent: |
      通常経路を SKILL.md 単体で完結させ、references/ を例外手順・テンプレート・スキーマに限定する。本文には投入制御の Script が返す 1 件を起動する指示と停止条件のみを残す。並列起動不能時に同期逐次実行へ切替えず停止することと、1 回のツール呼び出しでの複数委譲の一括起動をしないことは、UQ-02 の判断に従う（推奨案 B1 では停止条件・禁止事項の 1 行として残す）。UQ-03 で C2 を選択した場合は plan を全 stage の委譲に拡張する。機能テスト（wave-gate、resume-safety、real-state、real-git-state、git-state、preparation、slot_queue、hitl_queue、records-report）は維持する。
    verification_refs: ["TS-002", "TS-003", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-004", "AG-006", "AG-007"]
  - id: RA-004
    concern: case-run の抜本スリム化
    responsibility: |
      src/common/skills/agentdev-workflow-case-run/ が所有する。
    ownership_hints:
      - references/harness-delegation.md（実行制御パラメータの数値と子向け返却雛形）
      - references/adversarial-review-integration.md（caller 共通実行手続の原本。UQ-05 の判断対象）
      - scripts/src/record-comments.ts の Design 参照
      - scripts/tests/startup-cadence-pins.test.ts（文言固定。削除候補）
      - scripts/tests/split-routing-pins.test.ts（親 SKILL.md から分割先 reference への参照到達を検証する構造テスト。削除せず、references 構成の変更に合わせて更新する）
      - scripts/tests/process-conformance.test.ts（case-run・case-auto・backlog-auto の文言を混在させて固定し、step3-orchestration-1.md を読む。廃止する構造の前提部分のみを削り、backlog-auto など対象外スキルの検証部分は残す）
      - SKILL.md が参照する references/single.md、references/delegation-and-result.md、references/delegation-prompt-construction.md と、SKILL.md の 2 つの公開知識節（「実行担当委譲契約（外部実行アダプター）」「case-run オーケストレーション知識」）は維持する
      - traceability/agentdev-workflow-case-run.yaml
    intent: |
      待機秒数・再試行回数・起動方法の数値を本文から除去し、決定的な待機はコードへ集約する。空参照を全件除去する。UQ-04 の判断に従い、サマリ雛形と返却規律は 1 箇所に集約する（推奨案 D1）。UQ-05 で E1 を選択した場合は adversarial-review の共通手続を agentdev-adversarial-review 配下へ移設し、呼出元を名レベル参照にする。機能テスト（record-comments、run-gate）は維持する。
    verification_refs: ["TS-002", "TS-003", "TS-005", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-004", "AG-005", "AG-006", "AG-007"]
  - id: RA-005
    concern: case-close の抜本スリム化
    responsibility: |
      src/common/skills/agentdev-workflow-case-close/ が所有する。
    ownership_hints:
      - references/merge-mechanics-details.md 等の待機・リトライの数値記述
      - scripts/src/close_mechanical_steps.ts、verification-evidence-record.ts、scripts/lib/gate-execution.ts の Design 参照
      - scripts/README.md の Design 参照
      - references/pr-merge-and-conflict.md:115 と references/epic-wave-close.md:99 の再マージ禁止（維持する）
      - SKILL.md の制御平面（control-plane）表の STEP-3-1・STEP-E4-1 と配布依存境界の detector の行（他スキルのテストが固定しているため維持する）
      - traceability/agentdev-workflow-case-close.yaml
    intent: |
      待機秒数・リトライ回数の記述を本文から除去し、マージ手順には agentdev_gh の pr_merge と機械工程 Script の呼出しのみを残す。空参照をコード・テストを含めて全件除去する。機能テスト（close_mechanical_steps、close_validate_input、reclamation-readback、final-acceptance、verification-evidence-record）は維持する。
    verification_refs: ["TS-002", "TS-003", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-004", "AG-007"]
  - id: RA-006
    concern: git-worktree の抜本スリム化
    responsibility: |
      src/common/skills/agentdev-git-worktree/ が所有する。
    ownership_hints:
      - references/ 配下の一般的な git worktree 操作解説
      - references/worktree-operations.md（ファイル名と SKILL.md の条件分岐表での役割のみを維持する。他文書からの節名参照がある）
      - references/git-common-procedures.md（ファイル名を維持する。case-ready、case-run の single.md、agentdev-issue-management が参照している）
      - references/worktree-remove-fallbacks.md:25-43（Windows のパス長制約により worktree 削除が失敗した場合の掃除手順。REQ-018-009 の実現。手順本文ごと維持する）
      - references/windows-git-procedures.md から case-run の references/single.md への依存
      - traceability/agentdev-git-worktree.yaml
    intent: |
      一般的な git worktree の操作解説を削り、ADF 固有のパス・ブランチ規約と安全境界のみにする。worktree の構造的制約と一時ファイルの配置規律の明文化は維持する。リトライの待機秒数等の実行制御の数値は本文に置かない。SKILL.md から参照される references ファイルのファイル名は変えない。
    verification_refs: ["TS-002", "TS-003", "TS-005", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-005", "AG-007"]
  - id: RA-007
    concern: テスト・投影・Design・traceability の同期
    responsibility: |
      各スキルの変更を行う実装単位が、削除と同じ変更の中で同期する。repo-agentdev-integrity 側の文言固定テストは配布物の構造変更に合わせて更新する。
    ownership_hints:
      - src/common/skills/repo-agentdev-integrity/scripts/tests/ の traceability_workflow.test.ts、stage_gate_verification_classification.test.ts、execution_ident_contract.test.ts:272-283、commands_e2e.test.ts:431-441（4 スキルの構造・識別子の固定。STEP-3-1 見出し等を含む）
      - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts:152、203-221、252-262（配布依存境界のルーティング契約）
      - scripts/self/release/epic-reflect-coordination.test.ts:53-57、435-442（case-close の SKILL.md と epic-wave-close.md、case-auto の SKILL.md を読む）
      - docs/knowledge/ 配下と docs/ 配下で 4 スキルのファイル名・節名を引用している参照（同じ変更で更新する）
      - traceability/*.yaml の各スキル sidecar と distribution-concrete-id-provenance
      - skill-projection-manifest.yaml（スキル単位の投影。.agents/skills は junction）
    intent: |
      削除に伴い不要になる文言固定テストと廃止した内部構造の前提テストを削除し、構造・CLI・機能テストは維持・更新する。参照しなくなった references ファイルの traceability 対応を取り除き、公開節名を維持した箇所の対応は残す。ADF-COVERS 宣言コメントは維持する。投影はスキル単位のためマニフェストの変更を要しない場合は変更しない。
    verification_refs: ["TS-007", "TS-008"]
    source_items: ["AG-007"]
  - id: RA-008
    concern: 受入測定と証跡
    responsibility: |
      実行 Issue の完了判定を行う実行単位が、全スリム化の収束後に測定する。
    ownership_hints:
      - 4 スキルの SKILL.md と references/ 配下の Markdown（サイズ・ファイル数の測定対象）
      - 4 スキル配下の全ファイル（空参照 0 件の測定対象）
    intent: |
      受入条件 1〜5 を順に実行し、測定値、grep 件数、各コマンドの終了コードとテスト件数を Findings へ保存する。恒久の数値ゲートは新設しない。
    verification_refs: ["TS-001", "TS-003", "TS-007", "TS-010"]
    source_items: ["AG-010"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0343
    source_item: 目的
    disposition: covered
    reason_code: agreed
    reason: |
      目的と到達目標を AG-001 として保持した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 目的
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0343
    source_item: 背景・問題
    disposition: covered
    reason_code: baseline_reconfirmed
    reason: |
      現在の main で再測し、4 スキルの Markdown が 92 ファイル・606.5 KiB で RU の基準値と算術一致することを確認した（CR-002）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 背景・問題
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0343
    source_item: 対象 1. ハーネス・CLI への実行制御の全面移譲
    disposition: partially_covered
    reason_code: pending_user_decision
    reason: |
      削除対象とコード側吸収を AG-002 として保持した。上限値の帰属、逐次フォールバック禁止の扱い、stage 1・2・4 の起動間隔、REQ-125 実装本文の扱いの 4 点は UQ-01〜UQ-04 として未解決。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0343
    source_item: 対象 2. 4 スキル本文・references/ の抜本スリム化と構造再編
    disposition: partially_covered
    reason_code: pending_user_decision
    reason: |
      空参照削除、稀事象パッチの仕分け、横断重複の削除、連番機械分割の廃止を AG-003〜AG-006 として保持した。adversarial-review 共通手続の移設先は UQ-05 として未解決。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0343
    source_item: 対象 3. 関連テスト・投影・docs/・traceability/ の同期
    disposition: covered
    reason_code: agreed
    reason: |
      AG-007 として保持し、RA-007 に実現責務を記録した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0343
    source_item: 対象外
    disposition: covered
    reason_code: out_of_scope_recorded
    reason: |
      Phase 3b-2・Phase 4 の対象、安全境界契約の撤廃、数値上限ゲートの新設を AG-008 として対象外に保持した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 対象外
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0343
    source_item: 正規所有者とアンカー
    disposition: covered
    reason_code: agreed
    reason: |
      正規所有者を AG-009 と RA-001〜RA-008 の ownership_hints に保持した。確認基準のコミットは現在の main で再測済み（CR-002）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 正規所有者とアンカー
      checked_at_commit: null
    related_removed_items: []
  - id: RD-008
    source_ru: RU-0343
    source_item: 依存関係
    disposition: covered
    reason_code: agreed
    reason: |
      前提と後続を AG-009 に保持し、case_open_hints に分割の参考情報を記録した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 依存関係
      checked_at_commit: null
    related_removed_items: []
  - id: RD-009
    source_ru: RU-0343
    source_item: 要件化の方向
    disposition: covered
    reason_code: agreed
    reason: |
      後方互換性の非維持、配布物ゼロ汚染、数値上限ゲートの非新設を AG-009 として保持した。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 要件化の方向
      checked_at_commit: null
    related_removed_items: []
  - id: RD-010
    source_ru: RU-0343
    source_item: 決定的受け入れ条件
    disposition: partially_covered
    reason_code: pending_user_decision
    reason: |
      5 条件を AG-010 として保持し、TS-001〜TS-010 で検証方法を定めた。条件 1 の合計 150 KB 以下・25 ファイル以下は基線 606.6 KB に対して余裕がほとんどなく（UQ-06）、上限の値を RU 原文どおりに堅持するか予備を持たせるかは利用者の判断が残る。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-011
    source_ru: RU-0343
    source_item: Source Summary
    disposition: not_applicable
    reason_code: informational
    reason: |
      合意の背景説明であり、追加の合意項目を含まない。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: Source Summary
      checked_at_commit: null
    related_removed_items: []
  - id: RD-012
    source_ru: RU-0343
    source_item: 承認情報
    disposition: not_applicable
    reason_code: metadata
    reason: |
      承認記録のメタデータであり、要件内容ではない。
    evidence:
      path: .agentdev/backlog/req-units/RU-0343.md
      section: 承認情報
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/foundations/harness-separation-model.md
    target_content_sha256: 7be6cd574b7fabe514ba46bac54e2d9b9f3c2b098943bc20bc2da4b85341e708
    check_scope: 
      heading: "### harness 側（実行制御）"
      start_line: 58
      end_line: 72
    execution_conditions: 
      operation: replace
      old_text_sha256: 13404f849533212217589c085d0322fa7d60cd96a80a656b5d91f7fd5e55f518
      new_text_sha256: 72d4e9febc3bae75743fe49da5d2bc74db6a62a3b2556a820ff37662dd5e16f7
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 8
      added: 8
      removed: 7
    executed_at: 2026-12-07T15:52:24.812Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/foundations/harness-separation-model.md
    target_content_sha256: 7be6cd574b7fabe514ba46bac54e2d9b9f3c2b098943bc20bc2da4b85341e708
    check_scope: 
      heading: "## 参照実装"
      start_line: 95
      end_line: 103
    execution_conditions: 
      operation: replace
      old_text_sha256: 26bf927448c7eea9cc94a44aa75c8fb2db54a8f9a52de20806a8778824bd7899
      new_text_sha256: dcf290e4e8ccb59c06cc02f131cbdc17dd0cd648c7b9ac0a9c3314f37e586c1c
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.814Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/foundations/runtime-execution-model.md
    target_content_sha256: 2c64780239a9c99ec4addd8a7f4f3ac2e1b48cf18a29a4d89c9476a0a0e1dee5
    check_scope: 
      heading: "## runtime 制御ループ"
      start_line: 61
      end_line: 73
    execution_conditions: 
      operation: replace
      old_text_sha256: 15ab89be6ee7cb8e677df868cac2690415ce53b0b08f0a4029ee1b3cc1a9b882
      new_text_sha256: d19c019d684ce88b4c28c9caaecb3eedb964f48c356098801283a1541eb121cc
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 9
      added: 9
      removed: 7
    executed_at: 2026-12-07T15:52:24.816Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-auto.md
    target_content_sha256: d9687a414657f2c7d92ee986f93c6579b56fa6be91f3cc60f9a673c436d91bb2
    check_scope: 
      heading: "## 複数 execution_unit 並列 orchestration（REQ-006、現行の責務体制は DEC-073（DEC-038/039 が補完））"
      start_line: 144
      end_line: 146
    execution_conditions: 
      operation: append
      old_text_sha256: null
      new_text_sha256: 0ac52d93270614695ae9930a486cab8311ead33f56ea4fdecd8a53c9949cfbb8
      expected_old_count: null
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 2
        all_ok: true
      post: 
        count: 2
        all_ok: true
    diff_compact: 
      changed_lines_count: 3
      added: 3
      removed: 0
    executed_at: 2026-12-07T15:52:24.816Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-close.md
    target_content_sha256: 86d56120081741f6da2b372d78798637fd757c2654f80f3bd13c5852f2d2084d
    check_scope: 
      heading: "## 副作用"
      start_line: 84
      end_line: 97
    execution_conditions: 
      operation: replace
      old_text_sha256: 4cff68ae9fac714caeb18f49c865f8f39558b0534b3686448b2f566cec953309
      new_text_sha256: 5a7ac875478c94f3eee9eda694e993086e17383ee1370a4eb4e2596575307f45
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 2
      added: 2
      removed: 2
    executed_at: 2026-12-07T15:52:24.818Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-close.md
    target_content_sha256: 86d56120081741f6da2b372d78798637fd757c2654f80f3bd13c5852f2d2084d
    check_scope: 
      heading: "## 検証観点"
      start_line: 186
      end_line: 195
    execution_conditions: 
      operation: replace
      old_text_sha256: 9f8d5412c4c1b0b12daa28e9b5c0d20e9e6c9ff67e0aebb605cc8df9696a7a1e
      new_text_sha256: bee642446f5c7a1eef4eb2ae2db3966b5a1711f581762b79a9e07da8c36d3e4d
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 3
      added: 3
      removed: 3
    executed_at: 2026-12-07T15:52:24.819Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-close/references/close-procedures.md
    target_content_sha256: b2dcf52c8886fd2f030eadd06b273bdd92fb341aac2b3d8e37d9d4a493d5856f
    check_scope: 
      heading: "### 単一 Issue クローズ（従来フロー、後方互換）"
      start_line: 53
      end_line: 74
    execution_conditions: 
      operation: replace
      old_text_sha256: 7cc83adff4994accd5772b58b23d575318ffd84f1dd4b5065ef806e13e1e03fd
      new_text_sha256: 47b9d6592b72e467ee68e3fd6f354672e05afba9b7a1f1151919235cda42582e
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 10
      added: 10
      removed: 10
    executed_at: 2026-12-07T15:52:24.821Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/responsibilities/custom-tool-contracts.md
    target_content_sha256: 717a0421be706e89466d0894d03e307c725facf2ddef70bc86114a73401775a6
    check_scope: 
      heading: "## 対象操作の境界（初期セット）"
      start_line: 39
      end_line: 91
    execution_conditions: 
      operation: append
      old_text_sha256: null
      new_text_sha256: 6e37a2b16caa254a90a92f657ae1c4eb9df63e535eddb4b69cf2393a32cc1275
      expected_old_count: null
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 2
        all_ok: true
      post: 
        count: 2
        all_ok: true
    diff_compact: 
      changed_lines_count: 1
      added: 1
      removed: 0
    executed_at: 2026-12-07T15:52:24.822Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/foundations/references/concrete-abstraction.md
    target_content_sha256: b639dfd05623b26adc9826009dcd11b484f7f0225389bd654f54fa18abac2c95
    check_scope: 
      heading: "## 除去対象パターン"
      start_line: 13
      end_line: 21
    execution_conditions: 
      operation: replace
      old_text_sha256: c4f41c82574fa944f9c6cc4976503bde6ee1f9491568b05d715a7cd1c56315a4
      new_text_sha256: 45c6fdefda106747256accb6b5e700a348a3303108e406436d7cbd7dc33848c2
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.823Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/workflows/workflow-skill-model.md
    target_content_sha256: 3680b0a45bda0981db8672154fa6ef04a340e3e8d6fcff4773a0e3f77132f17d
    check_scope: 
      heading: "## 実行時 SKILL 本文と条件付き参照"
      start_line: 260
      end_line: 265
    execution_conditions: 
      operation: replace
      old_text_sha256: 437127301bc116fec6ad4d96862301383aef1c08a4ab6f1ec69af47b1580cfa2
      new_text_sha256: 1dab56db6fd1326de61c0e8a78a1d04885a07d2da90aa330f22ae7f731ab6470
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.824Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/skills/agentdev-git-worktree.md
    target_content_sha256: 53364e6d5c69aaf0cf80a4c244a7417a47ff1ede3d7e90ff98d3492c4b1f26e9
    check_scope: 
      heading: "## 提供する判断、操作"
      start_line: 25
      end_line: 32
    execution_conditions: 
      operation: replace
      old_text_sha256: af389cf328bcd1a34ee028b863423939ca9ce8c84eb0358ec4529b5d91b74658
      new_text_sha256: 7fb43986bd8eb2ca42d364a6ffb06d9540556533da643a1dcf714187ada7bb97
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 4
      added: 4
      removed: 3
    executed_at: 2026-12-07T15:52:24.825Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/skills/agentdev-git-worktree.md
    target_content_sha256: 53364e6d5c69aaf0cf80a4c244a7417a47ff1ede3d7e90ff98d3492c4b1f26e9
    check_scope: 
      heading: "## 参照する references"
      start_line: 33
      end_line: 37
    execution_conditions: 
      operation: replace
      old_text_sha256: da7e1c1a4939593554c77b3b61e0ac7997593fec317f7543522d9119be5df0e9
      new_text_sha256: 4233c7344443c7eabb6cb0e4455f8454070059898323b2c9f22e7b753dded47f
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 2
      added: 1
      removed: 2
    executed_at: 2026-12-07T15:52:24.826Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/foundations/harness-separation-model.md
    target_content_sha256: 7be6cd574b7fabe514ba46bac54e2d9b9f3c2b098943bc20bc2da4b85341e708
    check_scope: 
      heading: "## 適用基準"
      start_line: 114
      end_line: 123
    execution_conditions: 
      operation: replace
      old_text_sha256: 953b51a49d991daae542649cf445149bbbec56be6b5ad60c58bc709c431939ee
      new_text_sha256: 1c9ed22f838252a9c8bfcda8456da41fd23638ef3674aa53761918931b9a33ba
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.827Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-auto.md
    target_content_sha256: d9687a414657f2c7d92ee986f93c6579b56fa6be91f3cc60f9a673c436d91bb2
    check_scope: 
      heading: "## 副作用"
      start_line: 53
      end_line: 59
    execution_conditions: 
      operation: replace
      old_text_sha256: 97e1e8b034badcabda649f4681af71b4d99ec1c14c5d6d08c92ea3cfde02093c
      new_text_sha256: 5976264af5f700885dc0a0d57d767a7e61055143e60cf25a65e002537c18d2f0
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.828Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-auto.md
    target_content_sha256: d9687a414657f2c7d92ee986f93c6579b56fa6be91f3cc60f9a673c436d91bb2
    check_scope: 
      heading: "## 現在の動作"
      start_line: 60
      end_line: 98
    execution_conditions: 
      operation: replace
      old_text_sha256: 8e9dabe7534684347b77214145cb5f7dd97f77df3829b739c8ca12d22595e5cf
      new_text_sha256: de873f3beb5b0bd19716a50ec758ce38b0faa8d16ba146f6e331ab45c9d6e9ab
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
    checks_summary: 
      pre: 
        count: 3
        all_ok: true
      post: 
        count: 3
        all_ok: true
    diff_compact: 
      changed_lines_count: 5
      added: 5
      removed: 5
    executed_at: 2026-12-07T15:52:24.831Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-auto/references/parallel-orchestration.md
    target_content_sha256: 52ce5b9de898a9133e53459b2888847379d0db212e550c6cbebdf620184ed31f
    check_scope: 
      heading: "### runtime 制御契約"
      start_line: 65
      end_line: 78
    execution_conditions: 
      operation: replace
      old_text_sha256: a1fa45d3e40667dd8d4c512b092f670d4c66dd0312a8b2db0f36a234727af354
      new_text_sha256: 61a7515fbd27c3128b16562d929c9bd67c9b2356323c404920ef6fe3039750f1
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.832Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-run.md
    target_content_sha256: 0bf0cf00418466ccb2b69f982b123837dd3368f977f5df38440df61ece1afe25
    check_scope: 
      heading: "## 委譲契約"
      start_line: 34
      end_line: 43
    execution_conditions: 
      operation: replace
      old_text_sha256: 00a48b7dd40a94e611afc08ef7f9e87ff2bd3048d6f95976cbb217c16ddb8e92
      new_text_sha256: 1b3942019c097dc8ba56328b7b168b2fe1dfcbd492d73ba136cc7d833162e30b
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.834Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/commands/case-close.md
    target_content_sha256: 86d56120081741f6da2b372d78798637fd757c2654f80f3bd13c5852f2d2084d
    check_scope: 
      heading: "## 停止状態"
      start_line: 196
      end_line: 203
    execution_conditions: 
      operation: replace
      old_text_sha256: f0966b36d140592204c371891f684a7da202de689b1d4cdd289569e0ec6298d0
      new_text_sha256: 478e9bb09b69cd4ade615646feff2ab70d7f11963a5ed771e2141a91a4973332
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.835Z
  - target_file: C:/Users/ogatay/work/agent-dev-flow/docs/designs/skills/agentdev-git-worktree.md
    target_content_sha256: 53364e6d5c69aaf0cf80a4c244a7417a47ff1ede3d7e90ff98d3492c4b1f26e9
    check_scope: 
      heading: "## Git 操作の認証失敗検出と実行環境側認証規律との接続"
      start_line: 46
      end_line: 53
    execution_conditions: 
      operation: replace
      old_text_sha256: f0841b7deaaea38477e10d1e9aa6b9485400ce93e5501735137cefd29976a3ca
      new_text_sha256: 5f35912d5c38bf2ea1adba59e9d43ecac06c2d0752658b0e3981dc9a0bb03802
      expected_old_count: 1
    checker: 
      name: assemble-draft-section
      version: 0.3.0
      settings: 
        heading_match: exact-after-normalization
        old_text_count_check: true
    result_affecting_references: 
      heading_match_rule: "search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan"
      scan_scope: target section only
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
    executed_at: 2026-12-07T15:52:24.837Z

case_open_hints:
  epic_needed: true
  decomposition: |
    提案（Issue 階層は case-open が決定する）。Definition（OU-001〜OU-012）は 1 つの設計 PR にまとめる。実装は (a) agentdev-gh の pr_merge 一時失敗再試行、(b) case-run のスリム化、(c) case-close のスリム化、(d) git-worktree のスリム化、(e) case-auto のスリム化、(f) 受入測定と証跡まとめ に分割する。各スリム化には、削除に伴うテスト・traceability sidecar の同期を同じ変更に含める。
  wave_hints:
    - wave: 1
      units: [OU-001 〜 OU-012（Definition）]
      rationale: Design 更新は実装前に確定する。
    - wave: 2
      units: [(a) agentdev-gh pr_merge 再試行, (b) case-run]
      rationale: 2 件は互いに独立して開始できる。(b) は後続の (c)・(e) が共有する detector の固定テストを更新するため、先に確定させる。
    - wave: 3
      units: [(d) git-worktree, (e) case-auto]
      rationale: (d) は他に依存しない。(e) は case-run の委譲契約と起動方法ノートの配置に依存するため case-run の完了後。
    - wave: 4
      units: [(c) case-close]
      rationale: (a) の pr_merge 再試行契約と、(b) が更新した detector の固定テストに依存するため、両者の完了後。
    - wave: 5
      units: [(f) 受入測定]
      rationale: 全 Wave 収束後に合計サイズとファイル数を測定する。
```

# summary

実行コア 4 スキルの抜本スリム化と実行制御のコード・harness への移譲の定義案。REQ-125 へ構造規則（REQ-125-023）と一回限りの到達目標（REQ-125-024）の 2 行を追記し、既存 Design 11 文書 19 箇所を現行化する。REQ-125 の検証列は本 draft の test_strategy の識別子を指す。6 件の未解決判断（UQ-01〜UQ-06）が解けるまで case-auto は起動しない。
