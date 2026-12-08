---
draft_type: req_draft
topic_slug: phase3b1-reagreement-budget-raise
status: draft
created_at: 2026-12-08T22:09:50+09:00
source_rus: []
---


# draft-data

```yaml
work_type: "feature"

scale: "large"

summary: |
  Root Case #4389 (RU-0343、Phase 3b-1) の再合意として、Wave 3 の 2 本 (#4400 case-auto、#4401 case-close) がスキル別の配分に届かず AG-013 により停止したこと (停止集約報告は Root Case #4389 コメント 7514450782) へ対処する。構成は利用者が 2026-12-08 20:34 に確定した (正規の記録は Root Case #4389 コメント 7515734972)。停止報告が挙げた再相談事項のうち案 1 (スキル別配分の引き上げ・AG-014 の再合意) と案 3 (合計上限の引き上げ・REQ-125-024 の改定) を採用し、案 2 (case-run・git-worktree の再削減) と案 4 (文言固定テストの緩和・QG-4 判断本文の移設) は実施しない (AG-018)。スキル別の配分を case-auto 4 ファイル以下 / 28,000 B 以下、case-close 6 ファイル以下 / 40,000 B 以下、case-run 8 ファイル以下 / 70,000 B 以下 (維持)、git-worktree 7 ファイル以下 / 40,000 B 以下 (維持) へ引き上げ (AG-019)、REQ-125-024 の到達目標を 4 スキル合計 180 KB (184,320 B) 以下 (基線 92 ファイル・621,080 B から約 70% 以上の削減) へ改定する (AG-020、ACT-REQ-001)。ファイル数の上限 25 ファイル以下と、必須規範・禁止事項・停止条件・ゲートを欠落させない条件は維持する。REQ-125-024 の改定を伴うため case-revise で設計修正 PR を作成して反映し、Root Case と #4396・#4400・#4401 の本文を同期する (タイトルを変えるのは #4400・#4401 のみ) (AG-021)。#4401 の未コミット差分は WIP commit 034f985a7 として保全済みであり、#4401 は追加の圧縮をせず未実施の同期と検証へ進み、#4400 は origin/feature/issue-4400 (a5e0013ad) を土台に PR 作成とクローズへ進む (AG-022)。申告事項は、docs/designs の 3 文書の空参照 10 件は対象外のまま (AG-017)、main の case-auto scripts の records-report.test.ts 262 行目の既存の型エラーは #4400 の完了条件 (5) の typecheck の判定から除外して別件で扱い、#4403 の第 1 測定の記録は追処理しない (AG-023)。後続課題 2 件 (文言固定テストの過剰結合の見直し、QG-4 判断本文の配置) を Phase 3b-1 完了後の検討項目として intake に記録する (AG-024)。AG-001〜AG-017、CR-001〜CR-014、OU-001〜OU-012、RA-001〜RA-007・RA-009〜RA-013、TS-002〜TS-011・TS-013〜TS-014・TS-016〜TS-017、RD-001〜RD-012 は前回の再合意の定義案 (commit 37001e6ab) から機械的に再掲載した (意味は変わっていない)。TS-001・TS-012・TS-015・TS-018・RA-008 は今回の改定に合わせて更新した。新規に定めたのは AG-018〜AG-024、CR-015〜CR-020、RA-014〜RA-016、TS-019〜TS-025、OU-013、ACT-REQ-001 である。Decision・Design・traceability は変更しない。本 draft の識別子は Root Case #4389 の Definition 内の連番であり、他の Case や Decision の同番号の識別子とは無関係である。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: "AG-001"
    content: |
      実行コア 4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree。現在 92 ファイル・606.6 KB）から、ハーネス・CLI へ委譲すべき実行制御、配布先に存在しない空参照、稀事象パッチ、横断重複、連番機械分割、一般 Git 知識の焼き直しを一掃し、「入力・安全境界（不可逆リスク）・成果物契約（What）」のみの簡潔な構成へ刷新する。3b-1 で実行ループ自身を大幅に軽量化し、後続の Phase 3b-2（case-open / case-ready / quality-gates）および Phase 4 を実行するセッションのコンテキスト消費と途中停止を大幅に削減する。簡素化の対象は実現手段であり、安全境界と検証義務は簡素化の対象にしない。ハーネス・CLI への委譲の読み替えは AG-002 による。受入条件 1 の到達目標（150 KB 以下・25 ファイル以下）を堅持し、各スリム化 Wave の完了時点でスキルごとに Markdown 合計を測定して最終 Wave の前に残量を報告し、収束に追加の Wave を要する場合はその時点で利用者へ再相談する（利用者判断 2026-12-08）。
  - id: "AG-002"
    content: |
      プロンプトから削除する制御記述は次のとおり。(1) 並列数上限（例: active Issue 枠上限 5）・起動間隔（10 秒）・スロット管理の数値と手順。RU の「ハーネスへ委譲」は「ADF の Design と投入制御の Script へ移譲」と読み替える（利用者判断 2026-12-08）。DEC-075 を温存し、REQ・Decision の変更はない。起動間隔は stage 3（case-run の実行委譲）のコード契約とし、stage 1・2・4（case-open・case-revise・case-ready・case-close の委譲）は各委譲を background で起動し、起動が成立したことを受けて次の委譲を起動する（完了は待たない）。stage 間の fan-in は変えない。REQ-125-003（モデル提供者への瞬間的な起動集中の抑制）との整合は Design の content に説明する。一括起動ブロック禁止・逐次フォールバック禁止は、数値と手順を削除し、停止条件・禁止事項の 1 行のみ残す（利用者判断 2026-12-08）。(2) 待機秒数・ポーリング間隔・リトライ回数（例: mergeable UNKNOWN の 10 秒ポーリング、5 秒待機 × 5 回リトライ）。(3) モデルへの過剰なマイクロマネジメント（単一ファイル確認の親子線引き、サマリ 8 項目・1,500 文字目安、生ログ読戻し抑止等）のうち、各規則は正規所有 1 箇所に 1 行で残し、他スキルの再述と 8 項目の列挙を削除する（利用者判断 2026-12-08。REQ 変更なし）。決定論的待機のコード側吸収として、PR マージ時の mergeable UNKNOWN ポーリング・一時エラーリトライ等、実行に必須な決定論的待機は src/common/tools/agentdev-gh/ または src/common/skills/agentdev-workflow-case-close/scripts/ のコード内部に閉じ込め、プロンプトにはツール呼び出しのみを残す。mergeable UNKNOWN ポーリングは case-close の機械工程 Script が現状どおり行う。pr_merge の一時的失敗の再試行は 2 系とする。5xx と要求送信前の接続失敗は 5 秒間隔で最大 5 回再試行する。レート制限による 403・429 は、応答の retry-after で指定された待ち時間（応答に retry-after がない場合は 60 秒）を 1 回だけ待ってから試し直し、5 秒 × 5 回の再試行には含めない（利用者判断 2026-12-08。根拠は GitHub の公式文書）。
  - id: "AG-003"
    content: |
      空参照・メタ参照の全削除: 配布物に存在しない Design「…」節・条項・「正規所有は〜」等の参照文言を 4 スキル全域から削除する（AGENTS.md 制約 10 徹底）。
  - id: "AG-004"
    content: |
      稀事象パッチの仕分け: 機械検査・スクリプトで防げるものはプロンプトから削除する。確率的・単発エッジケース（baseRefOid 遅延注意、merge 後重複行実検査、tsconfig*.json 書戻し警告等）はプロンプトから削除し、モデル判断とテスト/CI に委譲する。不可逆な安全境界（worktree 外編集禁止、未承認の外部変更/push 禁止、HITL 境界、QG ゲート契約）は短い箇条書き（1 行）として SKILL.md に残す。
  - id: "AG-005"
    content: |
      横断重複と一般知識焼き直しの削除: adversarial-review 等の横断契約は所有スキル 1 箇所に委ね、呼出元には 1 行の委譲指示のみ残す。adversarial-review の caller 共通実行手続は共通部のみ agentdev-adversarial-review 配下へ移設し、case-run 固有部（実装方針形成、blocked 遷移）は case-run に残す。adversarial-review 共通手続の移設に伴う、対象 4 スキルと移設先の agentdev-adversarial-review 以外のスキルへの変更は、呼出元の参照修正（agentdev-workflow-req-define の 3 箇所、agentdev-workflow-case-open の 2 箇所）と traceability sidecar の同期に限る（利用者判断 2026-12-08）。関連テスト・投影の同期は AG-007 のとおり。agentdev-git-worktree から一般的な git worktree 操作解説を削り、ADF 固有のパス・ブランチ規約と安全境界のみにする。
  - id: "AG-006"
    content: |
      連番機械分割の廃止と references/ 削減: step3-orchestration-1..4.md 等の連番分割を廃止する。通常経路は SKILL.md 単体で完結させ、references/ は特定条件でのみ読む例外手順・テンプレート・スキーマに限定する（1 スキルあたり最大 2〜4 ファイル目安）。
  - id: "AG-007"
    content: |
      関連テスト・投影・docs/・traceability/ の同期: 4 スキルの削減に伴い不要になる旧 prose-pin / 内部構造前提テスト（あれば）を整理し、構造・CLI・機能テストは維持・更新する。skill-projection-manifest.yaml、.opencode/skills/ 投影、対応 Design、traceability/ を同期する。
  - id: "AG-008"
    content: |
      対象外: agentdev-workflow-case-open、agentdev-workflow-case-ready、agentdev-quality-gates のスリム化は Phase 3b-2 で実施する。req-define、backlog-auto、inspect-docs、learning-promote 等その他スキルのスリム化と docs/designs/ 全面簡素化は Phase 4 で実施する。既存の安全境界契約（HITL 承認境界、worktree 分離、QG-1〜QG-4 の合否契約、配布物ゼロ汚染）の撤廃は対象外とする。新たな数値上限ハードゲート（IR-xxx）の新設は行わない（DEC-080 準拠）。
  - id: "AG-009"
    content: |
      要件化の方向: 後方互換性・移行シム・不要な設定レイヤーは残さない（AGENTS.md 最上位制約 1・2）。配布物（src/）内に REQ-ID・docs/ 参照等のトレーサビリティ情報を混入させない（AGENTS.md 最上位制約 10）。新たな数値上限ハードゲートは設けない（DEC-080 準拠）。正規所有者は 4 スキルのディレクトリ、src/common/skills/agentdev-adversarial-review/（adversarial-review 共通手続の移設先）、src/common/tools/agentdev-gh/（PR マージ待機・リトライの吸収先）、docs/designs/、traceability/*.yaml、skill-projection-manifest.yaml とする。前提は Phase 1（Epic #4351）、Phase 2a（Epic #4368）、Phase 2b（Issue #4377）、Phase 3a（Issue #4383）、v5.3.4 の完了、後続は Phase 3b-2 とする。
  - id: "AG-010"
    content: |
      決定的受け入れ条件は次の 5 件とする。(1) 対象 4 スキル（case-auto、case-run、case-close、git-worktree）の Markdown 合計サイズが、現状 606.6 KB（92 ファイル）から 150 KB 以下（約 75% 以上削減）・25 ファイル以下になっていること。(2) 対象 4 スキルから Design「 / Design『 の空参照および step3-orchestration-1..4.md 等の連番機械分割ファイルが 0 件になっていること。(3) 対象 4 スキルのプロンプト本文から、並列数上限・起動間隔・ポーリング秒数・リトライ回数等の実行制御パラメータ記述が除去され、必要な GitHub API マージ待機・リトライが agentdev-gh または case-close スクリプト側でテスト付きで実装されていること。(4) scripts/self-sync.ps1 -Mode check で差分なし（No divergence detected）であること。(5) scripts/git-hooks/pre-push と同等の 3 検査（① check_autogen_freshness.ts、② repo-agentdev-integrity 全量整合性検査、③ bun test ./src/common/skills/repo-agentdev-integrity/scripts/）がすべてエラー 0 で通過すること。
  - id: "AG-011"
    content: |
      実現面の変更は 10 単位とする。既存の 6 単位 ((a) agentdev-gh の pr_merge 一時失敗再試行、(b) case-run のスリム化〔adversarial-review caller 共通手続の移設を含む〕、(c) case-close のスリム化、(d) git-worktree のスリム化、(e) case-auto のスリム化、(f) 受入測定と証跡) に、スキルごとの追加単位 4 つを加える。(g) case-auto、(h) case-close、(i) case-run、(j) git-worktree である。各追加単位は「ファイルを統合してから、要点だけの構成へ書き直す」までを 1 つの子 Issue にまとめ、4 本を Root Case #4389 に追加する。子 Issue は計 10 本であり、Epic 構成サイズの上限 10 本 (docs/designs/workflows/references/execution-unit-construction.md「Epic 構成サイズ」) に収まる。
      保たれるものは、REQ-125-024 の目標 (150 KB 以下・25 ファイル以下)、スキルごとに統合してから書き直す順序、REQ の変更をしないこと、守るべき規則 (禁止事項・停止条件・ゲート) を残すことである。
      2026-12-08 07:22 の判断 2 の文言 (統合する Wave 4 本と、書き直す Wave を別々にする) から変わる点は、統合と書き直しが同じ子 Issue に入ることである。統合がすべて済んだ時点で残りを見直す機会はなく、代わりに子 Issue ごとに測定する (AG-013)。
      根拠は利用者判断 2026-12-08 09:41 (Root Case #4389 コメント 7501010834)。利用者の回答の原文は「質問 1 は案 A（監督の補足 2 点も含め推奨どおり）で進めてください。」である。
  - id: "AG-012"
    content: |
      Wave の分け方は、子 Issue 間の依存関係から規則で決める (順序の都合では分けない)。規則は、各子 Issue の Wave 番号を前提列 DAG における最長経路深さと一致させるトポロジカルレベル割当である (REQ-061-047、docs/designs/workflows/references/execution-unit-construction.md「Wave 構成のトポロジカルレベル割当」)。前提列には意味的依存 (一方が作成する成果を他方が利用する依存) のみを記載し、ファイル重複・マージ順序等の競合調整事項を前提に記載しない。
      追加単位の前提は次のとおりとする。(g) case-auto の追加単位の前提は #4395 と (i) case-run とする。#4395 が確定する SKILL.md 単体完結構成 (連番分割の廃止、実行制御パラメータの数値・空参照・再述の除去) を、統合の入力として利用するためである。加えて、(g) が SKILL.md へ統合する agentdev-workflow-case-auto の references/reporting-and-handoff.md が case-run の references/case-auto-recovery.md を参照しており、(g) の成果物である SKILL.md に書き込むこの参照の宛先が (i) の統合の成果で決まるためである (RA-010、RA-012)。(h) case-close の追加単位の前提は #4394 とする (#4394 の完了時点の構成を入力として利用するため)。(h) の前提に (j) git-worktree を含めない。(h) と (j) がともに変更するのは参照 1 行だけであり、(h) の成果物の内容は (j) の成果で変わらないためである (競合リスク情報に記す)。(i) case-run の追加単位の前提は #4392 とする (adversarial-review 共通手続の移設と数値の除去が済んだ構成を入力として利用するため。#4392 は完了済み)。(j) git-worktree の追加単位の前提は #4393 とする (同様。#4393 は完了済み)。(i) の前提に #4395 を含めない。#4395 が廃止するファイルを参照する構造テストは #4395 の中で更新するためである (AG-016)。(f) 受入測定 (#4396) の前提は、既存の 5 本 (#4391・#4392・#4393・#4394・#4395) と追加の 4 本の計 9 本とする。
      この前提から導かれる Wave は、Wave 1 が #4391・#4392・#4393 (完了済み)、Wave 2 が #4394・#4395・(i) case-run・(j) git-worktree、Wave 3 が (g) case-auto・(h) case-close、Wave 4 が #4396 である。導出と構成検証は case-ready が確定する。#4396 の所属する Wave は 3 から 4 へ変わるため、子 Issue タイトルの Wave 番号を case-ready が同期する。
      競合リスク情報 (前提にはしない): agentdev-workflow-case-run 配下の scripts/tests/process-conformance.test.ts と scripts/tests/split-routing-pins.test.ts は、Wave 2 の #4395 と (i) case-run がともに変更する候補であり、時系列分離と rebase 調整で衝突を避ける。同じ候補は、traceability/context-budget.yaml (step3 の対応を #4395 が、統合する case-run のファイルの対応を (i) が変更する) と、agentdev-workflow-case-auto の references/reporting-and-handoff.md (#4395 が同じファイルを変更し、(i) が 10 行目の case-run への参照を更新する。RA-012) にもある。(i) と (g) は前提で直列になる。agentdev-git-worktree の references/worktree-write-guard-cases.md の 25 行目は (j) が統合で worktree-operations.md へ移し、(h) が参照先を更新する。両者は同じ参照行を変更する候補であり (前提にはしない)、時系列分離と rebase 調整で衝突を避ける。(i) の変更では case-run の SKILL.md の公開知識節「実行担当委譲契約（外部実行アダプター）」の節名を維持する (RA-004)。
      根拠は利用者判断 2026-12-08 09:41 (監督の補足 a を案 A とまとめて承認した)。前提の根拠 (どの依存が意味的依存か) は req-define が実態から判定した。
  - id: "AG-013"
    content: |
      追加単位の子 Issue ごとに「統合のあとに測定し、配分に届かない見込みなら削除で到達しないで止めて報告する」を置く (根拠は利用者判断 2026-12-08 09:41。監督の補足 b を案 A とまとめて承認した)。
      追加単位の子 Issue の完了条件は、既存の子 Issue (#4394・#4395) と同じ形式 (条件、検証方法、合格条件を持つチェックボックス) で書き、次の 7 項目を共通の骨格とする。スキルごとのファイル構成・ファイル数の上限・配分は RA-010〜RA-013 が定める。
      (1) 統合: 対象スキルの SKILL.md と references/ 配下が RA-010〜RA-013 のファイル構成どおりであり、ファイル数がスキル別の上限以下であること。連番機械分割ファイルが 0 件、SKILL.md から参照されない references ファイルが 0 件、references/ が例外手順・テンプレート・スキーマに限定されていること。RA-010〜RA-013 がファイル名を維持するものとして挙げたファイルのファイル名が変わっていないこと。
      (2) 第 1 測定 (統合のあと): 対象スキルの SKILL.md と references/ 配下の Markdown のファイル数と合計バイト数を測定し、書き直し後にスキル別の配分へ届く見込みがあるかの判定を Findings に記録すること。届かない見込みの場合は、削除で到達しようとせず、停止して報告すること (停止条件。利用者への再相談は CR-011 に従う)。
      見込みの判定方法: 第 1 測定値から、AG-015 の「落とすもの」に該当する箇所のバイト数の見積りと、維持するファイルを書き直すことによる削減の見積りを差し引き、配分以下になる見込みがあるかで判定する。見積りの内訳を Findings に記録する。判定は実行担当の読み下しによる人判定であり、判定者を Findings に記録する。第 2 測定で配分を超えた場合は完了しない。守るべき規則を削らないで他の記述をさらに削って書き直し、それでも配分を超える場合は停止して報告する。
      (3) 書き直し: 本文を要点だけの構成へ書き直し (基準は AG-015)、対象スキルの合計がスキル別の配分以下であること (第 2 測定)。
      (4) 規則の残存: 必須規範・禁止事項・停止条件・ゲートが欠落なく残っていること。不可逆な安全境界 (HITL 承認境界、worktree 分離、QG-1〜QG-4 の合否契約、配布物ゼロ汚染) が SKILL.md に 1 行以上で残っていること。
      (5) テストと同期: 機能テストが維持され通過すること。構造テスト (文言の固定、分割先への到達) が統合後の構成に合わせて同じ変更で更新され通過すること。traceability sidecar と Design からの参照が現行構造と一致すること。変更対象の TypeScript について bun test と typecheck を併用し、いずれもエラー 0 であること。
      (6) 削除対象の適合: 実行制御パラメータの数値と Design「…」等の空参照が 0 件であること (TS-002・TS-003 と同じ grep)。差分に移行シム・互換レイヤー・配布物へのトレーサビリティ情報の混入がないこと (TS-009 と同じ grep)。
      (7) 記録: 第 1 測定と第 2 測定の測定値 (測定スクリプトの全文と出力を含む) を Findings へ保存し、4 スキル合計の残量を報告すること。
      測定対象の集合は TS-001 と同じである (SKILL.md と references/ 配下の Markdown。scripts/README.md 等のコード付帯文書を含めない)。
      既知リスク (承認済み): 手順の細部が落ちて、実行の質がモデルの判断に依存しやすくなる。2026-12-08 07:22 の判断 2 で「手順の細部が落ちる可能性があること、守るべき規則 (禁止事項・停止条件・ゲート) は残すこと」を条件として承認されている (Root Case #4389 コメント 7498119634)。各追加単位はこのリスクを Findings に記録する。
      完了条件の書き方は、本定義案が未決事項として定めたものである (利用者の明示判断ではない)。
  - id: "AG-014"
    content: |
      書き直しのあとのスキル別の配分 (SKILL.md と references/ 配下の Markdown の合計バイト数の上限) は、case-auto 15,000 B、case-close 25,000 B、case-run 70,000 B、git-worktree 40,000 B とする。合計は 150,000 B であり、受入条件 1 の 153,600 B に対する残りの 3,600 B はどのスキルにも割り当てない。配分はスキルごとの上限であり、他のスキルの未使用分を見込んで配分を超えない。配分に届かない見込みは AG-013 の停止条件に従う。
      統合後 (書き直し前) のファイル数の上限は、case-auto 4、case-close 6、case-run 8、git-worktree 7 (計 25) とする。AG-006 の「1 スキルあたり最大 2〜4 ファイル目安」は目安として変えない (CR-014)。
      ファイル名を維持するファイルの選定規則は次のとおりとする。Design (docs/designs/)、対象 4 スキル以外のスキル、integrity のゲートカタログ、REQ・Decision がファイル名・節名で参照している references ファイルはファイル名を維持し、節名で参照されている節と分岐表の行のラベルは同じ名前で残す。テストが節や構造 (STEP の見出し、制御平面の表の行など) を固定している references ファイルもファイル名を維持する。テストがパスや文言だけを固定している references ファイル、traceability sidecar、docs/knowledge/ が参照している references ファイルは統合し、その参照を同じ変更で更新する (RA-007)。この規則は、スキーマ・テンプレート・例外手順として残すファイルと RA-006 が維持するファイルの選定には適用せず、それらは RA-010〜RA-013 が挙げる (維持するファイルにテストの文言の固定があるときは、書き直しで文言が変わる場合に同じ変更でテストを更新する)。対象 4 スキル相互の参照のうち参照先が統合されるものは、参照されているファイルを統合する単位が同じ変更で更新する。参照先が維持されるファイルの節にあるものは、その節の名前を変えない (RA-013)。
      実態 (main 6aa2f6270 で参照元を調査): この規則でファイル名を維持する references ファイルは、case-auto が 0 件、case-close が 1 件 (docs-and-design-promotion.md)、case-run が 6 件 (capture-boundaries.md、harness-delegation.md、self-healing-and-errors.md、subagent-protocol.md、test-scope-selection.md、delegation-and-result.md)、git-worktree が 2 件 (worktree-operations.md、git-common-procedures.md) である。テストが節や構造を固定するためファイル名を維持するのは case-close の epic-wave-close.md の 1 件である (distribution_boundary_routing_contract.test.ts の 172 行目が E4-1 節の存在を、218・300 行目が SKILL.md 制御平面表の行を固定する)。issue-resolution-and-qg4.md へのテストの固定は文言のみであり、このファイルは例外手順として残す (RA-011)。対象 4 スキル以外の Design、スキル、ゲートカタログ、REQ・Decision から、これ以外の references ファイルへの名前参照はない (Design の言及のうち finite-execution.md、traceability-usage.md、adversarial-review-insertion.md は docs/designs/commands/ 配下の同名の Design サイドカーを指す)。対象 4 スキル相互の参照のうち参照先が統合されるものは 2 件あり (agentdev-workflow-case-auto の references/reporting-and-handoff.md の 10 行目から case-run の references/case-auto-recovery.md、agentdev-git-worktree の references/worktree-write-guard-cases.md の 25 行目から case-close の references/cleanup-and-capture.md)、参照元と参照先をそれぞれ統合する単位が同じ変更で更新する (RA-011、RA-012、RA-013)。参照先が維持されるファイルの節であるものも 2 件あり (case-close の references/step6-sync-and-capture.md の 30 行目から git-worktree の worktree-operations.md の節「remove 前退避ファイル掃除」、RA-012 の修正後に case-run の SKILL.md から git-worktree の windows-git-procedures.md の節「Windows git 出力のエンコーディング処理」)、これらの節名は変えない (RA-013)。git-worktree はこのほかに、SKILL.md が参照しているファイルのうち上記以外の 3 件 (worktree-stash-procedures.md、worktree-bun-test-environment.md、windows-git-procedures.md) と worktree-remove-fallbacks.md のファイル名を維持する (TS-008、RA-006)。スキーマ・テンプレート・例外手順として残すファイルは、case-auto が 3 件 (入出力契約、明示指定時のみ読む契約、完了報告のスキーマ)、case-run が 1 件 (references/delegation-prompt-construction.md。RA-004 の維持対象の委譲 prompt のテンプレート)、case-close が 3 件 (issue-resolution-and-qg4.md、qg4-and-closing-steps.md、close-acceptance-evidence.md) である。ファイル数は上限として扱う。維持するファイルの一覧と統合先は RA-010〜RA-013 が定める。
      現状の測定 (main 6aa2f6270、#4394・#4395 の実施前。4 スキルで 91 ファイル 605,373 B であり、#4392 で 1 ファイルを移設済みのため基線の 92 ファイルより 1 件少ない): 維持するファイルと SKILL.md の合計は、case-auto 16,249 B (SKILL.md・入出力契約・明示指定時のみ読む契約)、case-close 48,258 B、case-run 75,855 B、git-worktree 31,864 B で、計 172,226 B である。この合計は受入条件 1 の 153,600 B を超えており、4 スキルとも維持するファイルの本文を書き直す必要がある。case-close は維持するファイルだけでも配分の約 1.9 倍、case-run と case-auto は配分を超え、git-worktree は配分の 8 割である。統合だけではバイト数はほぼ減らないため、第 1 測定値は配分の 2 倍以上になる見込みである (AG-013 の見込みの判定方法による)。
      書き直しで、統合するファイルが持つ守るべき規則のうち、安全境界の 4 契約と通常経路の停止条件・禁止事項は SKILL.md に、例外手順の中の規則はその例外手順の統合先 (SKILL.md または維持するファイル) に、それぞれ 1 行ずつ移す (AG-015、TS-016)。
      根拠: スキル別のファイル数 (case-auto 18→4、case-close 19→6、case-run 35→8、git-worktree 19→7) は利用者判断 2026-12-08 07:22 の判断 2 (Root Case #4389 コメント 7498119634) で承認された値であり、変えない。本定義案が定めたのは、参照元の調査でファイル名を維持すると判明したファイルを含めてこの数が成立するファイル構成 (RA-010〜RA-013) と選定規則である。バイト数の配分は .agentdev/tmp/phase3b1/case-run/additional-wave-proposal.md の配分例と、前回の req-define の停止報告 (2026-12-08 09:21) の 4 節に共通内容として挙げた値と同じである。バイト数の見込み (統合のみで約 300,000 B、不足約 146,000 B) は実測ではない。配分と選定規則は本定義案が未決事項として定めたものであり (利用者の明示判断ではない)、実測は各追加単位の第 1 測定・第 2 測定による。
  - id: "AG-015"
    content: |
      書き直しで本文に残すものと落とすものの基準は次のとおりとする。
      残すもの: 入口判定と発火条件、必須ステップの順序、成果物契約、禁止事項・停止条件・ゲート (1 項目 1 行)、安全境界の 4 契約 (HITL 承認境界、worktree 分離、QG-1〜QG-4 の合否契約、配布物ゼロ汚染)、正規所有の 3 規則 (サマリ 8 項目・1,500 文字目安、単一ファイル確認の親子線引き、生ログ読戻し抑止) の正規所有 1 箇所の 1 行 (TS-011)、Script と Custom Tool の呼び出し指示。
      落とすもの: 各ステップの詳細手順、例示、雛形の重複、稀事象への個別対応、空参照、横断契約の再述。
      場所の移し替え: Design に移すのは契約値だけであり、既存 Design は設計PR #4390 で現行化済みのため Design への新規の記載はしない。手順の細部は Design に移さず落ちる。Script に移すのは決定的な待機と再試行だけである (AG-002、RA-001)。
      持ち越しの CI 待機表: #4392 の QG-4 から持ち越された「case-run の references/self-healing-and-errors.md のデプロイ検証ポーリング表の CI 数値 (60 秒間隔で再確認、最大 10 分間待機) と REQ-125-023 の広い文言との緊張の再分類」 (Root Case #4389 コメント 7499557020) は、case-run の追加単位で扱う。同ファイルの数値を含む行 (最大試行回数の 3 回、自律修正ループの最大 3 回を含む) を全部抽出し、TS-004 の 3 クラス (機械検査・スクリプトで防げるもの、確率的・単発エッジケース、不可逆な安全境界) に分ける対象とする。分類の結果を Findings に残す。
      根拠: 基準は AG-002〜AG-006、REQ-125-023・REQ-125-024、REQ-125-016、#4394・#4395 の完了条件から導いた。この基準は本定義案が未決事項として定めたものである (利用者の明示判断ではない)。
  - id: "AG-016"
    content: |
      #4395 が廃止するファイルを参照する部分は、廃止と同じ変更 (#4395) の中で更新する (RA-007 の「各スキルの変更を行う実現単位が、削除と同じ変更の中で同期する」原則)。
      実態 (main 6aa2f6270): agentdev-workflow-case-run 配下の scripts/tests/process-conformance.test.ts の 63 行目は case-auto の references/step3-orchestration-1.md を readFileSync で読む (ファイルの先頭で読むため、廃止後にモジュールの読込が ENOENT で失敗する)。145・149・150 行目は同じファイルの本文の文言を固定している。62 行目と 144 行目は references/orchestration-stage-model.md (#4395 は廃止しない) を読み、fan-in の語を固定している。scripts/tests/split-routing-pins.test.ts の 71〜74 行目は step3-orchestration-1〜4.md を分割先として挙げており (68 行目の orchestration-stage-model.md は維持)、廃止後に到達不能として失敗する。agentdev-workflow-case-auto 配下の references/input-resolution-and-orchestration.md の 10〜13 行目と 21 行目は step3-orchestration-1〜4.md へのリンクであり、廃止後にリンク切れになる。traceability/context-budget.yaml の 66〜75 行目に step3-orchestration-1〜4 の対応がある (57 行目の orchestration-stage-model.md の対応は維持)。docs/ 配下にこれらのファイル名への参照はない。#4392 は完了済みであり、これらの参照は更新されていない。
      #4395 の対象に次を含める: process-conformance.test.ts の 63 行目と、step3-orchestration-1.md の本文に依存する 3 つの assertion (145・149・150 行目) を、廃止後の正規所有 (case-auto の SKILL.md に 1 行で残る停止条件) を読む構造確認へ更新すること。split-routing-pins.test.ts の 71〜74 行目の 4 行を取り除くこと。references/input-resolution-and-orchestration.md の 10〜13 行目と 21 行目のリンクを取り除くこと。wave-gate.test.ts の step3-orchestration-3・4 の読取部分 (93〜106 行目) の参照先更新は、#4395 の既存の対象どおりとする。
      #4395 の本文の文言を次のとおり修正する (完了条件の 6 項目は変えない)。「主な変更対象」に、上記の case-run 配下の 2 テストの更新と、2 テストを bun test で実行して通過することの確認と、case-auto の references/input-resolution-and-orchestration.md の step3-orchestration-1〜4.md へのリンクの除去を追加する。対象外の「agentdev-workflow-case-run 配下の変更」に、上記の 2 テストの更新を除く旨を明記する。対象外の「分割先を参照する構造テストのうち case-run 配下のもの（split-routing-pins・process-conformance は #4392 が担当）」を取り除く。「traceability/agentdev-workflow-case-auto.yaml・traceability/context-budget.yaml の step3 対応」は、step3-orchestration の対応が実在するのが traceability/context-budget.yaml であることに合わせて文言を修正する。wave-gate.test.ts の読取部分の行番号は現行の 93〜106 行目に合わせる。
      case-run の追加単位 (i) は、自分の統合に伴う同じ 2 テストの更新を自分の変更に含める。#4395 の後に置かない (AG-012)。orchestration-stage-model.md を SKILL.md へ統合する case-auto の追加単位 (g) は、process-conformance.test.ts の 62・144 行目、split-routing-pins.test.ts の 68 行目、traceability/context-budget.yaml の 57 行目の参照を同じ変更で更新する。
      根拠: 監督の見立て (廃止するファイルを参照する部分は、廃止と同じ変更の中で更新する) を実態から裏付けた。この扱いは本定義案が未決事項として定めたものである (利用者の明示判断ではない)。
  - id: "AG-017"
    content: |
      Root Case #4389 の Definition と完了条件への反映は次のとおりとする。REQ-125-023・REQ-125-024、Decision、Design は変更しない。AG-001〜AG-010、CR-001〜CR-011、RA-001〜RA-009、TS-001〜TS-011 は従来どおりである。
      (1) 対象範囲の「実現面の変更は 6 単位の分割案 (a)〜(f)」を 10 単位 (a)〜(j) に改める (AG-011)。「各スリム化 Wave の完了時にスキルごとに測定し、最終 Wave の前に残量を報告、追加 Wave 要時は利用者へ再相談する (CR-011)」の部分は、再相談が 2026-12-08 に完了したこと (コメント 7495563681・7498119634・7501010834) と、以後は子 Issue ごとに測定すること (AG-013) を記す。
      (2) 実行構成表に追加単位 4 本の行を加え (AG-012)、#4396 の行を除く既存の行の前提と状態を変えない。#4396 の前提に追加単位 4 本を含め、所属する Wave を 4 に更新する。実行構成節の「構成推論の根拠」の記述 (実装 6 単位、(f) を Wave 3) を 10 単位と Wave 4 に合わせて更新する。追加単位の 4 本は #4394・#4395 と対象スキルが同じであるが、既存の 2 本が数値・空参照・再述の除去を行うのに対して、追加単位はファイルの統合と要点化を行う別の作業である。case-ready はこの 4 本を既存 Issue とのスコープ重複としてスキップせず、新しい子 Issue として作成する。
      (3) 受け入れ義務の対応付けに、AG-011〜AG-017 の対応先 (追加単位の子 Issue、#4395、#4396、Root Case) を加える。AG-001・AG-010 は引き続き #4396 に実行割当する。
      (4) 完了条件の第 1 項「配下 6 子 Issue (#4391〜#4396)」を、配下 10 子 Issue (既存の 6 本と追加の 4 本) に改める。第 2 項 (AG-010・REQ-125-024 の最終検証) は変えない。第 3 項 (CR-011 の再相談) は文言を変えず、再相談の記録上の根拠をコメント 7495563681・7498119634・7501010834 とする。追加単位が AG-013 の停止条件で停止した場合も、第 3 項の再相談として扱う。
      既存の子 Issue: #4394 は変えない。#4395 は AG-016 の文言修正のみを行い、完了条件は変えない。#4396 は完了条件を変えず、前提に追加単位を含める。#4396 の目的に挙げる子 Issue の範囲「#4391〜#4395 の実装結果」は、既存の 5 本と追加単位 4 本の実装結果 (#4396 自身を除く 9 本) に合わせる。#4396 の受入条件 1 の「最終 Wave 前の残量報告」は、追加単位の第 2 測定の報告で充足する。完了済みの #4391〜#4393 と #4394 への影響の有無は、case-revise の影響再評価が判定する。
      根拠: 案 A、#4394・#4395 を変えないこと、#4396 は完了条件を変えず前提に追加単位を含めることは、2026-12-08 09:41 の利用者判断と前回の req-define の停止報告の 4 節 (共通内容) による。#4396 の目的の範囲と受入条件 1 の充足の読み方は、本定義案が案 A から機械的に導いたものである (利用者の明示判断ではない)。
  - id: "AG-018"
    content: |
      Wave 3 の停止 (AG-013。#4400 と #4401 がスキル別の配分に届かず停止したこと) への対処として、停止集約報告 (Root Case #4389 コメント 7514450782) が挙げた再相談事項 4 件のうち、案 1 (配分を実測値へ引き上げる。AG-014 の再合意) と案 3 (合計上限 (REQ-125-024 の 150 KB) を実測に合わせて引き上げる。REQ 変更) を採用する。案 2 (case-run・git-worktree にも削減単位を設けて再配分する。Epic 実行構成の変更) と案 4 (文言固定テストの要求文言を緩める、または QG-4 判断本文を agentdev-quality-gates へ正規所有移設する) はこの Case では実施しない。この判断を CR-011 の再相談の記録 (Epic の完了条件の第 3 項) として扱う (AG-013 の停止と前回の再合意の AG-017 (4) が定めた扱いに従う。この扱いは req-define が導いたものである)。
      停止の状況 (Root Case #4389 コメント 7514450782。個別の停止記録は #4400 コメント 7513723166 と #4401 コメント 7514323292): #4400 は統合と書き直しのあと 4 ファイル / 26,701 B であり、配分の 15,000 B を 11,701 B 超過した。#4401 は 6 ファイル / 38,293 B であり、配分の 25,000 B を 13,293 B 超過した。2 本は独立に同じ結論に達し、削除で到達させなかった。残る本文は AG-015 の「残すもの」(停止条件・ゲート・安全境界 4 契約・正規所有 3 規則・Script 呼出し指示) と文言固定テストが要求する文言であり、これらを落とすと完了条件 (4)(5) に違反するためである。Wave 3 の PR は 1 本も作成されていない。
      根拠は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972)。利用者の回答の原文は「**選択**: 案 1（スキル別配分の引き上げ・AG-014 再合意）＋ 案 3（合計上限の引き上げ・REQ-125-024 改定）とする。案 2（case-run / git-worktree の再削減）および案 4（文言固定テストの緩和・QG-4 移設）は本 Case では実施しない。」である。監督の推奨 (1 + 3) と利用者の選択は一致している。
  - id: "AG-019"
    content: |
      書き直しのあとのスキル別の配分 (AG-014。各スキルの SKILL.md と references/ 配下の Markdown の合計バイト数の上限) を、テスト同期等に伴う微増で再び停止しないよう実測値に安全マージンを持たせた次の値へ引き上げる。AG-014 の配分の記述 (case-auto 15,000 B、case-close 25,000 B、case-run 70,000 B、git-worktree 40,000 B、計 150,000 B) はこの内容で置き換わる。
      - agentdev-workflow-case-auto (#4400): 4 ファイル以下 / 28,000 B 以下 (現状の実測 26,701 B)
      - agentdev-workflow-case-close (#4401): 6 ファイル以下 / 40,000 B 以下 (現状の実測 38,293 B)
      - agentdev-workflow-case-run (#4402): 8 ファイル以下 / 70,000 B 以下 (維持。完了済み、69,056 B)
      - agentdev-git-worktree (#4403): 7 ファイル以下 / 40,000 B 以下 (維持。完了済み、39,971 B)
      ファイル数の上限は変えない (計 25 ファイル)。配分の合計は 178,000 B であり、AG-020 の合計上限 184,320 B に対する残りの 6,320 B はどのスキルにも割り当てない。配分はスキルごとの上限であり、他のスキルの未使用分を見込んで配分を超えない (AG-014 の規則を維持)。AG-014 の選定規則と RA-010〜RA-013 のファイル構成は変えない。配分に届かない見込みがある場合は AG-013 の停止条件のとおり停止して報告する。AG-014 の「現状の測定」の記述 (維持するファイルと SKILL.md の合計が受入条件 1 の 153,600 B を超えること、各スキルの配分に対する倍率、第 1 測定値の見込み) は改定前の配分に基づく当時の記述であり、改定後の値で再計算はしない。
      実測値の出典: #4400 は commit a5e0013ad (origin/feature/issue-4400) の測定、#4401 は WIP commit 034f985a7 の測定 (各子 Issue の停止記録)、case-run と git-worktree は main a4e75097b の測定である。4 値をそのまま合計すると 25 ファイル / 174,021 B であり、Wave 3 の取り込み後の 4 スキル合計は AG-020 の合計上限に収まる。
      根拠は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972)。利用者の回答の原文は「**新しいスキル別配分（AG-014）**: テスト同期等に伴う微増で再び停止しないよう、実測値に安全マージンを持たせた以下へ引き上げる。」であり、4 スキルの値は上のとおりである (case-run と git-worktree は「維持・完了済み」)。配分の合計と残りの 6,320 B の取り扱い、実測値の出典のまとめは req-define が確定事項と実測から導いたものであり、利用者の明示判断ではない。
  - id: "AG-020"
    content: |
      REQ-125-024 の一回限りの到達目標を改定する。対象 4 スキルの SKILL.md と references/ 配下の Markdown について、指定基線 (92 ファイル・606.6 KB。01cd074ed の git blob サイズで再測すると 92 ファイル・621,080 B) から、合計 180 KB (184,320 B。1 KB = 1,024 B で換算) 以下 (約 70% 以上の削減)・25 ファイル以下になるまで縮小する。ファイル数の上限 25 ファイル以下と、必須規範・禁止事項・停止条件・ゲートを欠落なく保持する条件は維持する。
      docs/requirements/REQ-125.md の要件テーブルの REQ-125-024 行は ACT-REQ-001 の内容で更新する (「合計 150 KB 以下（約 75% 以上の削減）」を「合計 180 KB 以下（約 70% 以上の削減）」に置き換える。行のそれ以外の部分は変えず、frontmatter の updated を更新する)。REQ-125-023 と他の要件行は変えない。
      今回の再合意での REQ・Decision・Design の変更は REQ-125-024 の 1 行のみである。AG-011 の「REQ の変更をしないこと」と AG-017 の「REQ-125-023・REQ-125-024、Decision、Design は変更しない」のうち REQ-125-024 を変更しない部分は、この内容で置き換わる。Decision は変更しない (DEC-075・DEC-080・DEC-082 を温存し、新しい Decision は設けない)。Design は変更しない (Design は上限と配分の数値を記載せず、REQ-125-015 により数値上限の検査を新設しない)。traceability の policy.yaml の REQ-125-024 の区分 (一回限りの到達目標行・任意の検証) と sidecar の対応は変えない。
      REQ-125-024 は引き続き一回限りの到達目標行であり、恒久の数値上限ゲートと checker は新設しない (DEC-080、CR-003)。測定は #4396 の受入測定と case-close の受理で行う。
      反映は case-revise で正規手順どおり設計修正 PR を作成して行う (OU-013)。
      根拠は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972)。利用者の回答の原文は「**新しい到達目標（REQ-125-024）**: 4 スキル合計上限を **180 KB（184,320 B）以下**（基線 621,080 B から約 70% 以上の削減）へ改定する。ファイル数上限 **25 ファイル以下**、および「必須規範・禁止事項・停止条件・ゲートの欠落なし」の条件は維持する。」と「今回の再合意は REQ-125-024 の変更を伴うため、`case-revise` で正規手順どおり設計修正 PR を作成して反映する（#4396 の受入条件 1 および #4400・#4401 の配分記述も同期する）。」である。
  - id: "AG-021"
    content: |
      Root Case #4389 の Definition と完了条件、および子 Issue #4396・#4400・#4401 の本文への反映は次のとおりとする (タイトルを変えるのは (8) の #4400・#4401 のみである)。反映は case-revise から case-ready の例外経路で行う。AG-001〜AG-017、CR-001〜CR-014 のうち、AG-018〜AG-020 が指定する語句は AG-018〜AG-020 の内容で置き換わる。置き換わるのは、AG-001 の到達目標の 150 KB、AG-010 の受け入れ条件 (1) の 150 KB、AG-011 の「REQ-125-024 の目標」と「REQ の変更をしないこと」、AG-014 の配分 (TS-014・TS-016 などが参照する AG-014 の配分は AG-019 の値を読む)、AG-017 の「REQ-125-023・REQ-125-024、Decision、Design は変更しない」と「第 2 項 (AG-010・REQ-125-024 の最終検証) は変えない」、CR-011 の「150 KB を堅持し」、CR-012 の「到達目標 (150 KB 以下・25 ファイル以下)」と「REQ の変更なし」である。AG-017 の「AG-001〜AG-010、CR-001〜CR-011、RA-001〜RA-009、TS-001〜TS-011 は従来どおりである」のうち TS-001 と RA-008 は改定後の値へ更新し、TS-012・TS-015・TS-018 も今回の改定に合わせて更新した。CR-003 の conflict の本文と RD-010 の reason に残る 150 KB は当時の記述である。それ以外は従来どおりである。
      (1) Root Case の対象要件の REQ-125-024 の記述「REQ-125-024（一回限りの到達目標〔150 KB 以下・25 ファイル以下へ縮小。必須規範・禁止事項・停止条件・ゲートの欠落なし〕）」を「REQ-125-024（一回限りの到達目標〔180 KB 以下・25 ファイル以下へ縮小。必須規範・禁止事項・停止条件・ゲートの欠落なし〕。合計上限は再合意により改定した〔AG-020〕）」へ改める。
      (2) Root Case の主な変更対象の「docs/requirements/REQ-125.md（append）」を「docs/requirements/REQ-125.md（append ×2〔REQ-125-023・REQ-125-024 の 2 行〕、再合意による update ×1〔REQ-125-024 行。AG-020〕）」へ改める。
      (3) Root Case の決定的受け入れ条件 5 条件 (AG-010) の (1)「4 スキル Markdown 合計 150 KB 以下・25 ファイル以下（92 ファイル・606.6 KB から）」を「4 スキル Markdown 合計 180 KB 以下・25 ファイル以下（92 ファイル・606.6 KB から）」へ改める。同項の再相談の記述「再相談は 2026-12-08 に完了した〔記録上の根拠: コメント 7495563681・7498119634・7501010834〕。以後は追加単位の子 Issue ごとに統合のあとに測定し、配分に届かない見込みなら削除で到達せず停止して報告する〔AG-013〕」を「再相談は 2026-12-08 に 2 回完了した〔記録上の根拠: コメント 7495563681・7498119634・7501010834、7514450782・7515734972〕。1 回目は追加単位の子 Issue ごとに統合のあとに測定し、配分に届かない見込みなら削除で到達せず停止して報告する規則を定めた〔AG-013〕。2 回目は AG-013 による Wave 3 の停止を受けて、スキル別の配分と合計上限を改定した〔AG-018〜AG-020〕。以後は改定後の配分で同じ規則を適用する」へ改める。
      (4) Root Case の対象外の「新たな Decision の設置（DEC-075 を温存。REQ・Decision の変更は REQ-125 への 2 行追記のみ）」を「新たな Decision の設置（DEC-075 を温存。REQ・Decision の変更は REQ-125 への 2 行追記と、再合意による REQ-125-024 の到達目標の改定〔AG-020〕のみ）」へ改める。
      (5) Root Case の構成推論の根拠の「Definition 12 OU は設計PR #4390 で適用済み」を「Definition は 13 OU であり、OU-001〜OU-012 は設計PR #4390 で適用済み、OU-013 は再合意の設計修正 PR で反映する〔AG-020〕」へ改める。
      (6) Root Case の受け入れ義務の対応付けに、AG-018〜AG-024 の対応先を加える。AG-018・AG-020・AG-021 の反映内容は Root Case、AG-019 のスキル別の配分は #4400 と #4401 の本文 (#4402・#4403 は配分が維持のため変更不要)、AG-022 の再開時の保全と進め方は #4400 と #4401 ((9) のとおり各子 Issue の目的に 1 行を加える)、AG-023 の除外の文言は #4400 の完了条件 (5)、AG-021 の #4396 の同期は #4396、AG-024 の intake 登録は会話経由の intake capture が行い、記録の存在の確認は Root Case、にそれぞれ対応する。
      (7) Root Case の完了条件の第 2 項の「Markdown 合計が 150 KB 以下・25 ファイル以下であり」を「Markdown 合計が 180 KB 以下・25 ファイル以下であり」へ改める。完了条件の第 1 項と第 3 項は変えない。実行構成 (Wave、前提、状態) は変えない。実行構成表の #4400・#4401 の状態の blocked は、Wave 3 の再投入のときに停止集約報告の再開手順のとおり reflect.ts reset で pending へ戻す (状態の書き込みは agentdev-epic-tracker の単一書き手の規約に従う)。
      (8) #4400 のタイトル「[Epic #4389] Wave-3: case-auto をファイル統合と要点化で 4 ファイル・15,000 B 以下へ刷新する」の「15,000 B」を「28,000 B」に改める。#4401 のタイトル「[Epic #4389] Wave-3: case-close をファイル統合と要点化で 6 ファイル・25,000 B 以下へ刷新する」の「25,000 B」を「40,000 B」に改める。
      (9) #4400 と #4401 の本文の対象要件の REQ-125-024 の記述の「合計 150 KB 以下〔153,600 B〕」を「合計 180 KB 以下〔184,320 B〕」へ改める。スキル別配分 (AG-014) の記述のバイト数を、#4400 は「case-auto は合計 15,000 B 以下・4 ファイル以下」から「case-auto は合計 28,000 B 以下・4 ファイル以下」へ、#4401 は「case-close は合計 25,000 B 以下・6 ファイル以下」から「case-close は合計 40,000 B 以下・6 ファイル以下」へ改める。完了条件 (2) の配分の値 (15,000 B、25,000 B) と完了条件 (3) の「合計が … B 以下であること」と合格条件の「… B 以下」を同じ値へ改める。2 本の対象外の「REQ-125・Decision・Design の変更（AG-017。REQ・Decision・Design は変更しない）」を「REQ-125・Decision・Design の変更（この子 Issue の実行では変更しない。REQ-125-024 の到達目標の改定は再合意により case-revise の設計修正 PR で反映する〔AG-020〕）」へ改める。2 本の目的の末尾に、#4400 は「再開の土台は origin/feature/issue-4400 (a5e0013ad) であり、追加の圧縮は要しない (AG-022)。」を、#4401 は「再開の土台は WIP commit 034f985a7 であり、追加の圧縮は不要とする (AG-022)。」を 1 行ずつ加える。2 本の完了条件の直前の注記の「スキル別のファイル構成・上限・配分は AG-014・RA-010 による」(#4400) と「スキル別のファイル構成・上限・配分は AG-014・RA-011 による」(#4401) を「スキル別のファイル構成・上限は AG-014・RA-010 (配分は AG-019 により改定) による」(#4400) と「スキル別のファイル構成・上限は AG-014・RA-011 (配分は AG-019 により改定) による」(#4401) へ改める。ファイル構成、統合するファイルと統合先、同じ変更で更新する参照、完了条件の (1)(4)(6)(7) は変えない。
      (10) #4396 の本文の目的の「REQ-125-024 の到達目標（150 KB 以下・25 ファイル以下、必須規範の欠落なし）」を「REQ-125-024 の到達目標（180 KB 以下・25 ファイル以下、必須規範の欠落なし）」へ、対象要件の「合計 150 KB 以下〔約 75% 以上の削減〕・25 ファイル以下」を「合計 180 KB 以下〔約 70% 以上の削減〕・25 ファイル以下」へ改める。受入条件 1 の「合計が 150 KB（153,600 B）以下・25 ファイル以下であること」を「合計が 180 KB（184,320 B）以下・25 ファイル以下であること」へ、合格条件の「25 ファイル以下・153,600 B 以下」を「25 ファイル以下・184,320 B 以下」へ改める。受入条件 1 の測定値と残量報告を求める部分の文言、受入条件 2〜5、証跡の保存条件は変えない (「最終 Wave 前の残量報告」は追加単位の第 2 測定の報告で充足するという読みは #4396 の目的と AG-017 に記載済みである)。
      (11) #4402・#4403 は完了済みであり配分が維持のため、#4391〜#4395 とあわせて変えない。#4392〜#4395・#4402・#4403 の本文には REQ-125-024 の引用として到達目標の旧い値 (合計 150 KB 以下〔153,600 B〕) が残るが (#4391 にはない)、完了時点の定義の記録であり、同期の対象は利用者の列挙 (#4396 の受入条件 1、#4400・#4401 の配分の記述) と Root Case とする。
      (12) #4400 の完了条件 (5) のうち「変更対象の TypeScript について bun test と typecheck を併用し、いずれもエラー 0 であること（検証方法: bun test 対象テスト群 1 回実行、typecheck〔tsc --noEmit、scripts/package.json〕1 回実行、sidecar 対応照合。合格条件: テスト全 pass・typecheck エラー 0・sidecar 不一致 0 件）」を「変更対象の TypeScript について bun test と typecheck を併用し、いずれもエラー 0 であること。ただし typecheck の判定では、main の既存の状態に由来する `src/common/skills/agentdev-workflow-case-auto/scripts/tests/records-report.test.ts` 262 行目のエラー（TS2345。`"resume"` が `RecordOccasion` の値域外）を除外する。除外するのはこの 1 件のみとし、ほかのエラーは除外しない（検証方法: bun test 対象テスト群 1 回実行、typecheck〔tsc --noEmit、scripts/package.json〕1 回実行、base の main で同じ typecheck を 1 回実行して、base の main の typecheck のエラーが除外対象の 0 件または 1 件のみであることを確認、sidecar 対応照合。合格条件: テスト全 pass・typecheck のエラーが除外対象の 0 件または 1 件のみであり除外対象以外はエラー 0・sidecar 不一致 0 件）」へ改める (AG-023 の b)。この例外は AG-013 の (5) の #4400 への適用に対するものであり、#4401 には適用しない。#4401 の完了条件 (5) は変えない。
      根拠: 数値の変更と同期の対象は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972。「今回の再合意は REQ-125-024 の変更を伴うため、`case-revise` で正規手順どおり設計修正 PR を作成して反映する（#4396 の受入条件 1 および #4400・#4401 の配分記述も同期する）。」)。各箇所の文言は req-define が確定事項から導いたものであり、利用者の明示判断ではない。
  - id: "AG-022"
    content: |
      再合意の工程に入る前に、#4401 の未コミット差分 (19 件。13 の references ファイルの削除と 6 ファイルの書き直し。6 ファイル / 38,293 B) を WIP commit として .worktrees/4401-feature (branch feature/issue-4401) に保全した。commit は 034f985a7 (19 files changed、+122 / -1048)。push はしていない。この差分は消さない (worktree を削除しない)。
      #4401 の作業方針: 現状の 38,293 B で新しい配分 (40,000 B) を満たすため、追加の圧縮は不要とする。この差分を土台に、未実施の sidecar 更新 (traceability/agentdev-workflow-case-close.yaml)、テスト参照の同期 (close_mechanical_steps.test.ts の 2148 行目)、docs/knowledge の 2 行 (long-running-mechanical-step-background-execution.md の 19・36 行目) と worktree-operations.md の 1 行の参照更新、検証一式へ進める。
      #4400 の作業方針: origin/feature/issue-4400 (a5e0013ad) を土台に、新しい配分を適用したあと PR 作成とクローズへ進める。26,701 B が 28,000 B 以下であるため追加の圧縮は要しない (#4400 についての「追加の圧縮は要しない」は req-define が確定事項と実測値から導いたものであり、#4401 についての「追加の圧縮は不要」は利用者判断である)。
      両子 Issue の再開では、測定は維持する集合 (SKILL.md と references/ 配下の Markdown) で再度行い、第 2 測定の値と測定スクリプトの全文と出力を Findings に記録する (AG-013 の (3)(7)。この指示は req-define が AG-013 から導いた)。
      根拠は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972 の「2. 再開時の保全と進め方」)。保全の commit は監督が 2026-12-08 20:37 に実施した (同コメントの「監督が行ったこと」)。
  - id: "AG-023"
    content: |
      Wave 3 の停止に付随して申告された 3 件の扱いは次のとおりとする。
      a. docs/designs の 3 文書にある、廃止した references への空参照 10 件は、この Case の対象外 (AG-017、Phase 4 送り) として維持し、既存の intake 記録のまま対応しない。再合意の設計修正 PR に Design の変更を含めない。
      b. main の case-auto scripts の tests/records-report.test.ts 262 行目の既存の型エラー (tsc --noEmit で tests/records-report.test.ts(262,24): error TS2345。`"resume"` が `RecordOccasion` の値域外) は、この Case の変更対象外として切り分ける。この型エラーは、監督が 2026-12-08 に、対象ファイルが 01cd074ed と main a4e75097b でバイト単位で同じであることを確認し、この Epic の変更によるものではないと確定した (Root Case #4389 コメント 7515734972)。#4400 の完了条件 (5) の typecheck の判定では、この main 既存起因のエラーを除外する旨を完了条件に明記する。明記の文言は AG-021 の (12) による。修正自体は別件 (intake 登録または別 PR) で扱い、intake の記録が既にある (2026-12-03-records-report-ts2345-resume-not-in-recordoccasion.md と 2026-12-08-records-report-test-262-passes-value-outside-recordoccasion-fails-typecheck-at-base.md)。#4401 の完了条件 (5) は変えない (case-close scripts の typecheck は main a4e75097b でエラー 0 であり、除外を要しない。この結果は req-define が 2026-12-08 に tsc 5.9.3 で実行して確認した)。
      c. #4403 の第 1 測定 (実測値がなく機械連結による事後再構成。7 ファイル / 100,138 B) は、PR #4407 で QG-4 を通過して completed が確定済みのため、現在の記録のまま追処理しない。
      根拠は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972 の「3. 申告事項 3 件の扱い」)。除外の文言は req-define が確定事項から導いたものであり、利用者の明示判断ではない。
  - id: "AG-024"
    content: |
      次の 2 件を、Phase 3b-1 完了後の検討項目として .agentdev/backlog/intake/inbox/ へ正規書式で記録する。この Case の対象外とする。
      (1) スキル Markdown の文言・見出し・構成を縛る文言固定テストの過剰結合の見直し (振る舞いテストへの整理、およびテスト名・コメント中の用語整理)。
      (2) QG-4 判断本文の配置 (agentdev-quality-gates 側への移設要否)。
      記録は intake item の様式 (ファイル名 YYYY-MM-DD-{topic-slug}.md、frontmatter は id / created_at / source / status、本文に課題・期待する変更・出典・実証根拠) で行う。各 item には 2 課題の内容、出典 (Root Case #4389 コメント 7514450782 と 7515734972)、Root Case #4389 (Phase 3b-1) の対象外であること、Phase 3b-1 完了後の検討項目であることを記す。記録は req-define の workflow の手順ではなく、会話経由の intake capture (agentdev-workflow-intake-promote の公開知識節の入口) により、利用者の指示した時点 (今回の再合意の req-define の会話内) で行う。会話経由の intake capture の手順には Git への保存は含まれず、Git への保存 (明示パス指定の commit) は intake capture の呼出元の責務で行う (Root Case #4389 の前回の intake 登録は case-ready の commit fe521b29b で保存された)。「Phase 3b-1 完了後の検討項目」は検討の時期を示す分類であり、記録自体は今回の再合意の中で実施する。
      根拠は利用者判断 2026-12-08 20:34 (Root Case #4389 コメント 7515734972 の「4. 別件として切り出す後続課題（intake 登録）」)。記録の時点の読取りと Git への保存の方法は req-define が利用者の指示と前回の intake 登録の実績から定めたものであり、利用者の明示判断ではない (利用者の記録は inbox への正規書式での記録を指示しており、Git への保存の方法は指定していない)。
artifact_actions:
  - id: "ACT-REQ-001"
    artifact: "req"
    operation: "update"
    target: "docs/requirements/REQ-125.md"
    target_area: "要件"
    source_items: ["AG-020"]
    content: |
      | REQ-125-024 | 対象 4 スキルの SKILL.md と references/ 配下の Markdown について、指定基線（92 ファイル・606.6 KB）から合計 180 KB 以下（約 70% 以上の削減）・25 ファイル以下になるまで縮小すること。縮小にあたり必須規範、禁止事項、停止条件、ゲートを欠落なく保持すること | TS-001 |

conflict_resolutions:
  - id: "CR-001"
    conflict: |
      Design（case-close Design の「副作用」節、「検証観点」節、references/close-procedures.md）は squash merge を「pr_merge リトライ最大5回（5秒待機付き）」、mergeable UNKNOWN ポーリングを「agentdev_gh pr_mergeable で最大60秒・10秒間隔、REQ-031-017」と記す。実装は pr_merge が単発（再試行ループなし）で、mergeable ポーリングは case-close の機械工程 Script が行い（約 10 秒間隔で最大 30 回、上限超過時は警告と要判断）、引用先の REQ-031-017 は mergeable 待機の要件ではない（正しくは REQ-032-012）。
    resolution: |
      実装を正として Design を現行化し、RU 対象1「決定論的待機のコード側吸収」と受入条件 3 に沿って agentdev-gh の pr_merge に上限付きの一時失敗再試行を加える。mergeable ポーリングは case-close の機械工程 Script が実行を維持し、間隔・回数の値（10 秒・最大 30 回）は REQ-032-012 の「待機の詳細は Design」に従って case-close Design が所有する。pr_merge の再試行は 2 系とする。5xx と送信前接続失敗は最大 5 回・間隔 5 秒で再試行し（現行 Design と RU に記された値を踏襲）、レート制限による 403・429 は応答の retry-after で指定された待ち時間（応答に retry-after がない場合は 60 秒）を 1 回だけ待ってから試し直して 5 秒 × 5 回の再試行には含めない（利用者判断 2026-12-08。根拠は GitHub の公式文書）。再試行する失敗クラスは副作用が発生していないことが確定できるものに限る。プロンプトにはツール呼出しのみを残す。根拠は RU 対象1、受入条件 3、AGENTS.md 最上位制約 9。
  - id: "CR-002"
    conflict: |
      RU の確認基準は main の 57e461e09（v5.3.4）であるが、現在の main は 01cd074ed である。
    resolution: |
      現在の main で再測し、4 スキルの SKILL.md と references/ 配下の Markdown が 92 ファイル・621,080 B（606.5 KiB）で、RU の 92 ファイル・606.6 KB と算術一致（KB = KiB）することを確認した。基準値はそのまま用い、測定は実行時点の main を対象とする。
  - id: "CR-003"
    conflict: |
      受入条件 1 の 150 KB 以下・25 ファイル以下という数値は、DEC-080（数値上限の統制を新設しない）と REQ-125-015（行数とサイズの数値上限を検査する統制を新設しない）と抵触し得る。
    resolution: |
      当該数値はこの変更の一回限りの到達目標（受理条件）とし、REQ-125-004（指定基線から本文合計が 50% 以上減るまで縮小）と同じ形式の到達目標行として REQ-125 へ追記する。恒久の数値ゲートと checker は新設しない。測定は実行 Issue の受入時と case-close の受理で行い、証跡を Findings へ残す。
  - id: "CR-004"
    conflict: |
      受入条件 2 の Design「 / Design『 の 0 件基準は、テストの fixture としての字面や禁止注記そのものを除外すると全域 0 件とならず、禁止注記に字面を引用すると grep 0 件基準が成立しない。
    resolution: |
      0 件基準は 4 スキル配下の全ファイル（Markdown、scripts、tests）に適用し、除外クラスを設けない。テストの fixture として字面を保持するテストは字面への依存を外して書き換える。禁止注記には字面を引用しない。受入条件は case-run と case-close の両工程で grep により実施し、やむを得ない残存は Findings に正当事由を記録する。恒久の検出機構は新設しない（DEC-082）。
  - id: "CR-005"
    conflict: |
      受入条件 1 の「Markdown 合計サイズ」の測定範囲に scripts/README.md 等のコード付帯文書を含めるか否かが定まっていない。
    resolution: |
      RU の基準値（92 ファイル・606.6 KB）と同じ集合である「SKILL.md と references/ 配下の Markdown」をサイズとファイル数の測定対象とし、コード付帯文書は含めない。空参照 0 件（受入条件 2）の対象はコード付帯文書を含む全ファイルとする。
  - id: "CR-006"
    conflict: |
      並列数上限（active Issue task 枠 5）と起動間隔（10 秒）の値の正規所有者。RU は「ハーネスへ委譲」と定めるが、DEC-075 決定2・3 は「論理上限は ADF 契約として所有し、数値は case-auto Design が所有」と定め、値は投入制御の Script（slot_queue、preparation）が強制している。
    resolution: |
      利用者判断（2026-12-08）により、RU の「ハーネスへ委譲」を「ADF の Design と投入制御の Script へ移譲」と読み替える。DEC-075 を温存し、REQ・Decision の変更はない。配布スキルの本文から数値は削除する（AG-002、ACT-DESIGN-001、ACT-DESIGN-003、ACT-DESIGN-004、ACT-DESIGN-015、ACT-DESIGN-016）。
  - id: "CR-007"
    conflict: |
      「一括起動ブロック禁止」「逐次フォールバック禁止」を RU の削除対象どおり完全に削除するか、停止条件・禁止事項の 1 行として残すか。完全削除すると REQ-034-028（並列起動不能時は同期逐次実行へ切替えず停止）、REQ-034-044（同一ツール呼び出し一括ブロックでの複数起動禁止）、DEC-042 決定1 をプロンプトから実装できなくなる。
    resolution: |
      利用者判断（2026-12-08）により、数値と手順を削除し、停止条件・禁止事項の 1 行のみ残す。REQ・Decision の変更はない（AG-002、RA-003）。
  - id: "CR-008"
    conflict: |
      stage 1・2・4（case-open・case-revise・case-ready・case-close の委譲）の起動間隔。投入制御のコード経路（preparation の plan）は stage 3（case-run の実行委譲）にのみ存在し、stage 1・2・4 の 10 秒間隔はプロンプトのみが担う。プロンプトから数値を除した後の扱いが定まっていない。
    resolution: |
      利用者判断（2026-12-08）により、間隔は stage 3 のコード契約とし、stage 1・2・4 は各委譲を background で起動し、起動が成立したことを受けて次の委譲を起動する（完了は待たない）。stage 間の fan-in は変えない。REQ-125-003 との整合の説明を Design の content に記す（ACT-DESIGN-003、ACT-DESIGN-004）。stage 1・2・4 の起動間隔を現行のまま維持する旨の Design 記述は ACT-DESIGN-020 で更新する。Design 変更のみで済み、plan を全 stage の委譲に拡張しない。
  - id: "CR-009"
    conflict: |
      RU が「過剰なマイクロマネジメント」として削除対象に挙げた「単一ファイル確認の親子線引き」「サマリ 8 項目・1,500 文字目安」「生ログ読戻し抑止」は、REQ-125-009、REQ-125-001、REQ-125-010 の実装本文である。
    resolution: |
      利用者判断（2026-12-08）により、各規則を正規所有 1 箇所に 1 行で残し、他スキルの再述と 8 項目の列挙を削除する。REQ 変更なし（AG-002、RA-003〜RA-005、TS-011）。
  - id: "CR-010"
    conflict: |
      adversarial-review の caller 共通実行手続（case-run の references/adversarial-review-integration.md）の移設先。RU は「所有スキル 1 箇所」を求めるが、対象外の agentdev-workflow-req-define と agentdev-workflow-case-open が当該手続の提供元を参照している。
    resolution: |
      利用者判断（2026-12-08）により、共通部のみ agentdev-adversarial-review 配下へ移設し、case-run 固有部（実装方針形成、blocked 遷移）は case-run に残す。呼出元の修正は agentdev-workflow-req-define の 3 箇所、agentdev-workflow-case-open の 2 箇所と traceability sidecar に限る（AG-005、RA-009、TS-005、TS-008）。
  - id: "CR-011"
    conflict: |
      到達目標の 150 KB と必須規範の保持が両立しない場合の優先順位。他文書やテストが名前で参照する references ファイルと SKILL.md 4 件を現寸のまま残すだけでも、レビュー時の試算は目標の 153,600 B にほぼ達し、余裕はほぼない。
    resolution: |
      利用者判断（2026-12-08）により、150 KB を堅持し、各 Wave の完了時点でスキルごとに測定して最終 Wave の前に残量を報告し、収束に追加の Wave を要する場合はその時点で利用者に再相談する。予備の上限を事前に承認する扱いは取らない（AG-001、TS-001、RA-008）。
  - id: "CR-012"
    conflict: |
      2026-12-08 07:22 の判断 2 で承認された構成 (統合する Wave 4 本と、書き直す Wave を #4389 に追加する) は、既存の 6 本に統合 4 本と書き直しを足すと子 Issue 14 本となり (書き直しを 1 本にまとめても 11 本)、Epic 構成サイズの上限 10 本 (docs/designs/workflows/references/execution-unit-construction.md「Epic 構成サイズ」、REQ-061-010) を超える。case-ready は GitHub Issue の作成前に構成検証を行い、上限超過を検出すると Issue を作らず停止する。
    resolution: |
      利用者判断 (2026-12-08 09:41、Root Case #4389 コメント 7501010834) により案 A を採用する。スキルごとに「統合してから書き直す」までを 1 つの子 Issue にまとめ、4 本を追加して子 Issue を計 10 本とする。到達目標 (150 KB 以下・25 ファイル以下)、統合してから書き直す順序、REQ の変更なし、守るべき規則を残すことは保たれる。変わる点 (統合がすべて済んだ時点で残りを見直す機会がないこと) は、子 Issue ごとの測定で補う (AG-013)。完了済みの #4391〜#4393 も子 Issue 数に数える (規定に「完了済みを除く」明文がなく、実行構成表の全行で数えるため)。
  - id: "CR-013"
    conflict: |
      #4395 は case-auto の references/step3-orchestration-1〜4 を廃止するが、case-run 配下の構造テスト 2 つ (agentdev-workflow-case-run/scripts/tests/process-conformance.test.ts の 63・145・149・150 行目と、scripts/tests/split-routing-pins.test.ts の 71〜74 行目) がこれらのファイルを読むか、分割先として挙げている。#4395 の本文は当該テストを「#4392 が担当」として対象外に置くが、#4392 は自分が削除した分しか更新せずに完了している。参照の更新を #4395 の外 (case-run の追加単位) に置くと、#4395 の merge 時点で当該テストが失敗し、#4395 単体で検査を通らない。
    resolution: |
      廃止するファイルを参照する部分は、廃止と同じ変更 (#4395) の中で更新する (AG-016)。根拠は RA-007 の「削除と同じ変更の中で同期する」原則と、RA-003 が split-routing-pins.test.ts を case-auto の references 構成変更に合わせて更新する対象として挙げていることである。監督の見立てを実態から裏付けたものであり、利用者の明示判断ではない。#4395 の完了条件は変えず、対象と対象外の文言を修正する。case-run の追加単位は #4395 の後に置かず、前提を #4392 に限る (AG-012)。
  - id: "CR-014"
    conflict: |
      AG-006 は references/ を「1 スキルあたり最大 2〜4 ファイル目安」に限定すると記すが、Design・対象 4 スキル以外のスキル・ゲートカタログ・REQ から名前で参照されているファイルと、テストが節や構造を固定するファイルの名前を維持し、スキーマ・テンプレート・例外手順として残すファイルを加えて統合した場合のファイル数は case-auto 4、case-close 6、case-run 8、git-worktree 7 となり、3 スキルが目安を超える。
    resolution: |
      AG-006 の文言は変えない。目安は参考値であり、拘束力のある上限は REQ-125-024 の合計 25 ファイル以下である。統合後のファイル数は、AG-014 の選定規則でファイル名を維持するファイルと SKILL.md と、スキーマ・テンプレート・例外手順として残すファイルを合わせた結果の上限として扱う (AG-014、RA-010〜RA-013)。この読みは本定義案が実態から定めたものであり、利用者の明示判断ではない。
  - id: "CR-015"
    conflict: |
      到達目標の 150 KB と必須規範の保持が両立しない (CR-011 の再相談)。Wave 3 の 2 本 (#4400・#4401) は、AG-015 の「残すもの」と文言固定テストが要求する文言を守るとスキル別の配分 (15,000 B・25,000 B) に届かず、AG-013 により停止した。Wave 3 を実測値のまま取り込むと 4 スキル合計は 25 ファイル / 174,021 B であり、合計上限の 153,600 B を超える。
    resolution: |
      利用者判断 (2026-12-08 20:34、Root Case #4389 コメント 7515734972) により、案 1 (スキル別配分の引き上げ) と案 3 (合計上限の引き上げ) を採用する。スキル別の配分を AG-019 の値へ引き上げ、REQ-125-024 の合計上限を 180 KB (184,320 B) へ改定する (AG-018〜AG-020)。案 2 (case-run・git-worktree の再削減) と案 4 (文言固定テストの緩和・QG-4 判断本文の移設) は実施しない。ファイル数の上限 25 ファイル以下と、必須規範・禁止事項・停止条件・ゲートを欠落させない条件は維持する。CR-011 の「150 KB を堅持し」と CR-012 の「到達目標 (150 KB 以下・25 ファイル以下)」「REQ の変更なし」はこの解決で置き換わる。
  - id: "CR-016"
    conflict: |
      AG-011 の「保たれるものは … REQ の変更をしないこと」と AG-017 の「REQ-125-023・REQ-125-024、Decision、Design は変更しない」は、今回の REQ-125-024 の改定と矛盾する。子 Issue #4400・#4401 の対象外にも「REQ-125・Decision・Design の変更（AG-017。REQ・Decision・Design は変更しない）」とある。
    resolution: |
      利用者判断 (2026-12-08 20:34) により REQ-125-024 の到達目標を改定するため、AG-011 と AG-017 のうち REQ-125-024 を変更しない部分は AG-020 で置き換わる。REQ-125-023、Decision、Design は変更しない。子 Issue #4400・#4401 の実行では REQ・Decision・Design を変更しないまま (REQ-125-024 の改定は case-revise の設計修正 PR で反映する) とし、2 本の対象外の文言をその旨へ改める (AG-021 の (9))。この文言の読み替えは req-define が確定事項から導いたものであり、利用者の明示判断は「case-revise で正規手順どおり設計修正 PR を作成して反映する」ことである。
  - id: "CR-017"
    conflict: |
      追加単位の子 Issue の共通の完了条件 (5)「typecheck はエラー 0」(AG-013) と、main の case-auto scripts に既存する型エラー 1 件 (tests/records-report.test.ts 262 行目) が衝突する。この型エラーはこの Case の変更によるものではなく、#4400 の変更対象外である。
    resolution: |
      利用者判断 (2026-12-08 20:34) により、この型エラーをこの Case の変更対象外として切り分け、#4400 の完了条件 (5) の typecheck の判定から除外する旨を明記する (AG-023 の b、AG-021 の (12))。修正は別件で扱い、intake の記録が既にある。除外するのはこの 1 件のみとする文言は req-define が導いた。#4401 の完了条件 (5) は変えない (case-close scripts の typecheck は main a4e75097b でエラー 0)。
  - id: "CR-018"
    conflict: |
      上限と配分の数値 (150 KB、153,600 B、15,000 B、25,000 B、約 75% 以上の削減) を書いている正規文書を洗い出し、同じ値を揃える必要がある。どの文書が同じ値を持つかが定まっていない。
    resolution: |
      req-define が洗い出した結果 (2026-12-08、main a4e75097b の作業ツリーを検索): リポジトリ内の正規文書で旧い値を持つのは docs/requirements/REQ-125.md の REQ-125-024 行 (150 KB 以下・約 75% 以上の削減) の 1 行のみである。Decision (docs/decisions/) と Design (docs/designs/) は上限と配分の数値を記載しない。traceability の policy.yaml は REQ-125-024 の区分 (一回限りの到達目標行・任意の検証) のみを持ち、sidecar は REQ-125-024 の対応 (数値なし) のみを持つ。REQ-125-024 に対応する恒続的な試験項目は存在しない (一回限りの測定は #4396 の受入条件と各追加単位の完了条件が担う)。上限と配分の数値は GitHub の Issue にのみある。今回同期するのは Root Case #4389 と #4396・#4400・#4401 の本文 (#4400・#4401 はタイトルも) であり、完了済みの Issue (#4392〜#4395、#4402、#4403) の本文には REQ-125-024 の引用として旧い値が残るが完了時点の定義の記録であり変えない (AG-021 の (11))。同期の方法: REQ-125.md の 1 行はこの再合意の設計修正 PR (case-revise、ACT-REQ-001) で変更する。Issue は case-revise と case-ready が AG-021 のとおりに更新する。Decision・Design・traceability は変更しない。docs/designs の空参照 10 件の修正と、案 2・案 4 は行わない。この洗い出しと同期の方法は req-define が実態から定めたものであり、利用者の明示判断ではない。
  - id: "CR-019"
    conflict: |
      前回の再合意 (AG-017) は「#4396 は完了条件を変えず前提に追加単位を含める」とした。今回は #4396 の受入条件 1 の上限の値を変える必要があり、受入条件 1 のどの範囲を変えるかが定まっていない。
    resolution: |
      利用者判断 (2026-12-08 20:34) により #4396 の受入条件 1 を同期する。変えるのは上限の値 (150 KB・153,600 B・約 75% 以上から、180 KB・184,320 B・約 70% 以上へ) のみとし、測定値と残量報告を求める部分の文言は変えない。「最終 Wave 前の残量報告」が追加単位の第 2 測定の報告で充足するという読みは #4396 の目的と AG-017 に記載済みである (AG-021 の (10))。受入条件 2〜5 と証跡の保存条件は変えない。
  - id: "CR-020"
    conflict: |
      今回の再合意で記録する合意項目と競合解決の番号。リポジトリ内には他の Case や Decision 由来の同じ形式の識別子 (DEC-009 の AG-013〜AG-017、DEC-080 の CR-012・CR-017 など) があり、番号が重なる。
    resolution: |
      本 draft の AG・CR・RA・TS・OU・RD は Root Case #4389 の Definition 内の識別子であり、他の Case や Decision の同番号の識別子とは無関係である。前回の再合意の定義案 (commit 37001e6ab) の連番を引き継ぎ、AG-018、CR-015、RA-014、TS-019、OU-013 から採番する。採番は req-define が定めたものであり、利用者の明示判断ではない。

operation_units:
  - ou_id: "OU-001"
    source_ru: "RU-0343"
    target_req: "REQ-125"
    operation: "append"
    scale: "standard"
    depends_on: []
    recommended_order: 1
    issue_policy: "single"
  - ou_id: "OU-002"
    source_ru: "RU-0343"
    target_design: "docs/designs/foundations/harness-separation-model.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 2
    issue_policy: "single"
  - ou_id: "OU-003"
    source_ru: "RU-0343"
    target_design: "docs/designs/foundations/runtime-execution-model.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 3
    issue_policy: "single"
  - ou_id: "OU-004"
    source_ru: "RU-0343"
    target_design: "docs/designs/commands/case-auto.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 4
    issue_policy: "single"
  - ou_id: "OU-005"
    source_ru: "RU-0343"
    target_design: "docs/designs/commands/case-close.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 5
    issue_policy: "single"
  - ou_id: "OU-006"
    source_ru: "RU-0343"
    target_design: "docs/designs/commands/case-close/references/close-procedures.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 6
    issue_policy: "single"
  - ou_id: "OU-007"
    source_ru: "RU-0343"
    target_design: "docs/designs/responsibilities/custom-tool-contracts.md"
    operation: "append"
    scale: "standard"
    depends_on: []
    recommended_order: 7
    issue_policy: "single"
  - ou_id: "OU-008"
    source_ru: "RU-0343"
    target_design: "docs/designs/foundations/references/concrete-abstraction.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 8
    issue_policy: "single"
  - ou_id: "OU-009"
    source_ru: "RU-0343"
    target_design: "docs/designs/workflows/workflow-skill-model.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 9
    issue_policy: "single"
  - ou_id: "OU-010"
    source_ru: "RU-0343"
    target_design: "docs/designs/skills/agentdev-git-worktree.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 10
    issue_policy: "single"
  - ou_id: "OU-011"
    source_ru: "RU-0343"
    target_design: "docs/designs/commands/case-auto/references/parallel-orchestration.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 11
    issue_policy: "single"
  - ou_id: "OU-012"
    source_ru: "RU-0343"
    target_design: "docs/designs/commands/case-run.md"
    operation: "update"
    scale: "standard"
    depends_on: []
    recommended_order: 12
    issue_policy: "single"
  - ou_id: "OU-013"
    target_req: "REQ-125"
    operation: "update"
    scale: "standard"
    depends_on: ["OU-001"]
    recommended_order: 13
    issue_policy: "single"

result: {}

test_strategy:
  - id: "TS-001"
    target_item: "AG-001"
    verification: |
      実装完了後、マージ直前の branch HEAD で、4 スキルの SKILL.md と references/ 配下の Markdown について node の fs でファイル数と合計バイト数を集計する（基準測定と同じ集合。scripts/README.md 等のコード付帯文書は含めない）。加えて各スリム化 Wave（(b) case-run、(c) case-close、(d) git-worktree、(e) case-auto）の完了時と、追加単位 ((g) case-auto、(h) case-close、(i) case-run、(j) git-worktree) の第 1 測定・第 2 測定で同じ集合をスキルごとに測定し、測定値を Findings へ残す。最終 Wave（(f) 受入測定）の前に、スキルごとの測定値と 184,320 B・25 ファイルに対する残量を報告する。集計に使ったスクリプトの全文と出力を Findings へ保存する。
      本項の合計上限は 2026-12-08 20:34 の再合意 (AG-020) により 180 KB (184,320 B) へ改定した。改定前の 153,600 B は使わない。
    pass_criteria: |
      ファイル数が 25 以下、合計が 184,320 B（180 KB、基準測定と同じ換算。1 KB = 1,024 B）以下であること。必須規範・禁止事項・停止条件・ゲートが欠落していないこと（TS-004、TS-008 で確認）。
    on_failure: |
      fix-and-reverify。到達目標はこの変更の受理条件であり、未達のまま完了扱いにしない。安全境界を削って到達した場合は削除を戻して他の記述を削る。残量の報告で到達目標に収束しない見込みが判明した場合は、親（case-auto）が追加の Wave を開始せず、残量と追加 Wave の内容を既存の停止理由分類のユーザー判断待ちとして利用者へ再相談する。
  - id: "TS-002"
    target_item: "AG-002"
    verification: |
      (1) 4 スキル配下の Markdown 全ファイル（SKILL.md、references/、scripts/ 配下を含む）について、実行制御パラメータの数値記述を grep する（正規表現 `秒|回|分|間隔|待機|再試行|リトライ|ポーリング|上限|並列|枠|同時|sleep|retry|timeout|attempt|interval` に一致し、かつアラビア数字を含む行）。hit を全件採取し、不当（配布物の本文が並列数上限・起動間隔・ポーリング間隔・再試行回数の数値を指定している）と正当（停止条件・成果物契約の 1 行、コードの呼出し説明、REQ-ID・ファイル名・行番号など実行制御パラメータでない数値を含む語）に分類した一覧を Findings へ保存する。(2) case-close の mergeable ポーリング（UNKNOWN から遷移した時点で待機を終えること、上限超過で warn と終了コード 2 を返すこと）と投入制御の Script（slot_queue、preparation。clock を注入した plan であり、間隔経過まで wait を返し、経過後に 1 件を返す）について、待機を注入した関数（clock・wait）で待機の回数と上限を数える単体テストを実行する。固定 sleep や実時間待機をテストに置かない。(3) agentdev-gh の pr_merge について単体テストを実行する: HTTP 5xx と要求送信前の接続失敗の後に 5 秒間隔で再試行して成功すること（最大 5 回）、レート制限による 403・429 の後に応答の retry-after で指定された待ち時間を 1 回だけ待ってから再試行して成功すること、応答に retry-after がない場合は 60 秒待つこと、レート制限の再試行が 5 秒 × 5 回の回数と間隔に含まれないこと（5xx とレート制限が交互に出た場合も同じ）、レート制限による 403・429 と権限不足の 403 を応答ヘッダで判別すること（gh の出力形式〔終了コード・stderr・応答ヘッダ〕を記録した fixture を使う）、409・405・認証失敗・権限不足・対象不在を再試行しないこと、再試行の前に PR 状態を読み merged 済みなら PUT を送らないこと、状態読取失敗で再送しないこと、上限超過で構造化エラーを返すこと、検証未了で成功を返さないこと（verification-incomplete）、接続エラー（HTTP 応答を伴わない失敗）の後に再試行の前の PR 状態読取を経て再試行すること、応答 timeout では再送せず PR 状態読取で判定すること（接続エラーと timeout のそれぞれの出力を記録した fixture を使う）。待機は注入した clock・wait で制御する。(4) case-auto の SKILL.md に、並列起動不能時に同期逐次実行へ切替えず停止する停止条件、1 回のツール呼び出しでの複数委譲の一括起動をしない禁止事項、stage 1・2・4 の委譲の起動指示が各 1 行で残っていることを grep で確認する。
    pass_criteria: |
      (1) 不当クラスの hit が 0 件であり、正当クラスが全件 Findings に記録されていること。(2) 待機の回数と上限が契約どおりであること。(3) 上記の全テストが 1 回の実行で通過すること。(4) 停止条件・禁止事項・起動指示が各 1 行で残っていること（数値と手順を含まない）。
    on_failure: |
      fix-and-reverify。実行制御の数値が本文に残存した場合や、再試行が検証を省略して成功を返す場合は実装を修正して再検証する。受入条件 3 の直接の対象であるため record-in-findings は使わない。
  - id: "TS-003"
    target_item: "AG-003"
    verification: |
      4 スキル配下の追跡対象ファイル（`git ls-files` に現れる Markdown、scripts、tests）に対し `git grep` で Design[「『] と「正規所有は」と「条項」を検索し、hit 数を case-run と case-close の両工程で数える。コマンド全文と出力を Findings へ保存する。
    pass_criteria: |
      両工程の grep とも 0 件であること。禁止注記に字面を引用して 0 件を成立させている箇所がないことを目視で確認すること。
    on_failure: |
      fix-and-reverify。残存は全件除去する。やむを得ない残存は Findings に正当事由を記録するが、受入条件 2 の対象であるため残存を許容して完了しない。
  - id: "TS-004"
    target_item: "AG-004"
    verification: |
      削除対象の記述を「機械検査・スクリプトで防げるもの」「確率的・単発エッジケース」「不可逆な安全境界」の 3 クラスに分類した一覧を作成し Findings へ保存する（分類は読み下しによる人判定であり、判定者と根拠を各項目に付す）。安全境界クラスの各項目について、一覧で挿入先として指定した SKILL.md に 1 行の箇条書きとして残っていることを次の語で grep して確認する: worktree 外編集禁止は「worktree 外」、未承認の外部変更/push 禁止は「push」、HITL 境界は「HITL」または「承認」、QG ゲート契約は「QG-1」〜「QG-4」。確率的・単発クラスに分類した記述（baseRefOid、merge 後の重複行、tsconfig の書戻し等、一覧に列挙した語）が 4 スキルの本文に残っていないことを、一覧の語で grep して確認する。
    pass_criteria: |
      安全境界 4 項目が指定した SKILL.md に 1 行ずつ存在すること（grep の hit 件数で示す）。確率的・単発クラスの残存が 0 件であること（grep の hit 件数で示す）。分類の一覧が全項目に判定者と根拠を伴って Findings に残っていること。
    on_failure: |
      fix-and-reverify。安全境界の欠落は許容しない。機械検査で防げると分類した項目のうち、実際には検査・スクリプトが存在しない項目は分類を誤っているため、検査を先に用意するか安全境界の 1 行として残す。
  - id: "TS-005"
    target_item: "AG-005"
    verification: |
      adversarial-review の caller 共通手続について、手続本文（従来フローの詳細実装を含む）が agentdev-adversarial-review 配下にのみ存在することを grep で確認し、呼出元の case-run が case-run 固有部と名レベル参照のみであることを確認する。agentdev-workflow-req-define の references/adversarial-review-integration.md（3 箇所）と agentdev-workflow-case-open の references/adversarial-review-integration.md（2 箇所）の参照行が移設先を指していることを grep で確認し、両スキルの差分がこれらの参照行のみであることを差分の一覧で確認する。case-run の scripts/tests/split-routing-pins.test.ts が通過すること（移設した conventional-flow.md の分割先の対応が削除されていること）を確認する。agentdev-git-worktree の SKILL.md と references/ を読み、一般的な git worktree の操作解説が残っていないこと、ADF 固有のパス・ブランチ規約と安全境界が残っていることを確認する（読み下しによる人判定）。
    pass_criteria: |
      共通手続の重複が 0 件、case-run の委譲指示が 1 行、req-define と case-open の差分が参照行（3 箇所、2 箇所）のみであること、split-routing-pins.test.ts が通過すること、git-worktree に ADF 固有の規約と安全境界が残存すること。
    on_failure: |
      fix-and-reverify。重複の残存と ADF 固有規約の欠落は修正する。参照行以外の差分が対象外スキルに生じた場合はその差分を戻す。
  - id: "TS-006"
    target_item: "AG-006"
    verification: |
      4 スキルの references/ のファイル一覧を採取し、連番分割ファイル（ファイル名末尾が -数字.md のもの）が 0 件であることを確認する。各 references ファイルが SKILL.md の条件分岐表から参照されていることを grep で確認する。各 SKILL.md を読み、通常経路（入力解決から停止条件・成果物契約まで）が references/ を読まずに追記できることを確認する（読み下しによる人判定）。references/ から削除した本文を scripts/ 配下の Markdown（scripts/README.md 等）へ移動していないことを、4 スキルの scripts/ 配下の Markdown のファイル一覧と合計バイト数を変更前基線（本 Definition 作成時の main）と比較して確認する。
    pass_criteria: |
      連番分割ファイル 0 件、SKILL.md から参照されない references ファイル 0 件、references/ が例外手順・テンプレート・スキーマのみで構成されていること、scripts/ 配下の Markdown が基線から増加していないこと。
    on_failure: |
      fix-and-reverify。孤立ファイルは削除するか SKILL.md から参照する。通常経路が references/ を必要とする箇所は SKILL.md へ戻す。
  - id: "TS-007"
    target_item: "AG-007"
    verification: |
      scripts/self-sync.ps1 -Mode check、check_autogen_freshness.ts、repo-agentdev-integrity の全量整合性検査、bun test ./src/common/skills/repo-agentdev-integrity/scripts/ を実行する。4 スキルの scripts と agentdev-gh の bun test を実行する。削除した prose-pin テストと追加・更新したテストの一覧を Findings へ保存する。agentdev-traceability の check を `--req REQ-125-003,REQ-125-012,REQ-125-023,REQ-125-024` で実行し、missing-design・missing-implementation・missing-verification の finding が 0 件（終了コード 0）であることを確認する。
    pass_criteria: |
      全てのコマンドが終了コード 0 で通過し、self-sync が差分なし（No divergence detected）であること。当該 4 行の traceability 完全性検査が pass すること。削除したテストが文言の固定（prose pin）や廃止した内部構造の前提のみを検査していたテストであること。
    on_failure: |
      fix-and-reverify。失敗の原因が本変更による場合は修正する。本変更に無関係の既存失敗は Findings に分離して記録する。
  - id: "TS-008"
    target_item: "AG-008"
    verification: |
      4 スキルの機能テスト（case-auto: wave-gate、resume-safety、real-state、real-git-state、git-state、preparation、slot_queue、hitl_queue、records-report。case-run: record-comments、run-gate。case-close: close_mechanical_steps、close-validate-input、reclamation-readback、final-acceptance、verification-evidence-record。git-worktree は配下にテストを持たないため対象外）が存在し通過することを確認する。HITL 承認境界、worktree 分離、QG-1〜QG-4 の合否契約、配布物ゼロ汚染の各契約について SKILL.md に 1 行以上の残存があることを grep で確認する（語は「HITL」「承認」「worktree」「QG-1」〜「QG-4」とし、hit 件数を Findings へ残す）。残存が契約として意味をなすかどうかの読み下しは人判定とし、判定者を Findings に記す。agentdev-git-worktree の REQ-018-009（Windows のパス長制約により worktree 削除が失敗した場合の掃除手順。`references/worktree-remove-fallbacks.md`）が手順本文ごと残っていること、SKILL.md から参照される references ファイルのファイル名が変わっていないことを確認する。変更差分に数値上限の checker・ゲートの追加がないことを確認する。Phase 3b-2・Phase 4 の対象スキル（case-open、case-ready、quality-gates、req-define、backlog-auto 等）の差分が、req-define 3 箇所・case-open 2 箇所の共通手続の参照行の修正のみであることを確認する。移設先の agentdev-adversarial-review 配下の差分が共通部の移設のみであることを確認する。
    pass_criteria: |
      機能テストが全て通過し、4 契約が SKILL.md に残存し、REQ-018-009 の手順と参照ファイル名が保持され、数値上限 checker の追加がなく、対象外スキルへの差分が共通手続の参照行の修正（req-define 3 箇所、case-open 2 箇所）のみであること。agentdev-adversarial-review 配下の差分が共通部の移設のみであること。
    on_failure: |
      fix-and-reverify。安全境界・検証義務の欠落は修正する。
  - id: "TS-009"
    target_item: "AG-009"
    verification: |
      変更後の src/ 配下について、追加行に REQ-[0-9]+、DEC-[0-9]+、docs/ へのパス参照、RU-[0-9]+、IR-[0-9]+ が含まれていないことを grep で確認する（ADF-COVERS 宣言コメント位置にある concrete ID を除く）。差分に移行シム、互換レイヤー、alias、新たな設定レイヤーが含まれていないことを確認する。
    pass_criteria: |
      配布物へのトレーサビリティ情報の追加が 0 件、移行シム等の追加が 0 件であること。
    on_failure: |
      fix-and-reverify。混入した参照は除去する。
  - id: "TS-010"
    target_item: "AG-010"
    verification: |
      受入条件 1〜5 を順に実行する: (1) TS-001 の測定、(2) TS-003 の grep と連番分割ファイルの存在確認、(3) TS-002 の grep とテスト、(4) scripts/self-sync.ps1 -Mode check、(5) pre-push と同等の 3 検査。測定値、grep 件数、各コマンドの終了コードとテスト件数を Findings へ保存する。
    pass_criteria: |
      5 条件すべてが成立すること。
    on_failure: |
      fix-and-reverify。受入条件のため record-in-findings は使わない。
  - id: "TS-011"
    target_item: "AG-002"
    verification: |
      (1) 単一ファイル確認の親子線引き、サマリ 8 項目・1,500 文字目安、生ログ読戻し抑止の 3 規則について、4 スキルの SKILL.md と references/ 配下の Markdown を「八項目」「8 項目」「1,500」「単一ファイル」「生ログ」「読戻し」の語で grep し、hit を全件採取した一覧を Findings へ保存する。一覧から、各規則が次の正規所有 1 箇所に 1 行で残っていること、正規所有の 1 行以外の全箇所（同一スキルの references を含む）で再述と 8 項目の列挙（返却雛形の 8 フィールドを含む）が 0 件であることを確認する。正規所有の 1 行は八項目の名を挙げてよく、grep の hit から除いて数える。正規所有は次のとおり: サマリ規則は agentdev-workflow-case-run の SKILL.md 公開知識節「最終返却本文のサマリ上限」、単一ファイル確認の親子線引きと生ログ読戻し抑止は agentdev-workflow-case-auto の SKILL.md（親オーケストレータの規則）。他のスキルには名レベルの参照 1 行のみを許す。(2) 現行の再述箇所（case-run の SKILL.md と references/harness-delegation.md、references/delegation-prompt-construction.md、references/result-contract-details.md、case-auto の SKILL.md と references/reporting-and-handoff.md、case-close の SKILL.md と references/qg4-and-closing-steps.md）に列挙と再述が残っていないことを grep で確認する（case-close の SKILL.md の QG-4 の証拠規則の文は残る）。case-run の SKILL.md に references/harness-delegation.md「返却サマリ雛形」への参照が残っていないことを grep で確認する。
    pass_criteria: |
      3 規則とも正規所有 1 箇所に 1 行ずつ存在し、正規所有の 1 行以外の再述と 8 項目の列挙が 0 件であること（grep の hit 件数と、正規所有の 1 行として扱った行を示す）。一覧が Findings に残っていること。
    on_failure: |
      fix-and-reverify。正規所有 1 行の欠落は許容しない。再述と列挙の残存は削除する。
  - id: "TS-012"
    target_item: "AG-011"
    verification: |
      case-ready の構成検証の結果と Root Case #4389 本文の実行構成表を読み、子 Issue の一覧を採取する (完了済みを含めて全行)。追加単位の子 Issue 4 本の本文を読み、統合と書き直しの両方が対象に含まれることを確認する。#4394・#4396 の本文を読み、完了条件のチェックボックスの文言が AG-021 の (10)(11) のとおりであることを確認する (2026-12-08 20:34 の再合意により、#4396 は受入条件 1 の上限の値と合格条件のバイト数のみが変わり、#4394 は変わらない)。
    pass_criteria: |
      子 Issue が計 10 本であり、上限 10 を超えないこと。追加の 4 本が case-auto、case-close、case-run、git-worktree の各 1 本で、それぞれ統合と書き直しを同じ子 Issue の対象に含むこと。#4394 の完了条件に変更がないこと。#4396 の完了条件は受入条件 1 の上限の値 (150 KB (153,600 B) から 180 KB (184,320 B) へ) と合格条件のバイト数 (153,600 B から 184,320 B へ) のみが変わっていること。
    on_failure: |
      fix-and-reverify。子 Issue 数が上限を超える場合は追加の子 Issue を作らず、構成を req-define へ差し戻す。#4394 の完了条件、または #4396 の受入条件 1 の上限以外の文言が変わっている場合は AG-021 の文言へ戻す。
  - id: "TS-013"
    target_item: "AG-012"
    verification: |
      Root Case #4389 本文の実行構成表の前提列を読み、各子 Issue の Wave 番号が前提列 DAG における最長経路深さと一致することを確認する (case-ready の構成検証の最小性検査)。前提列にファイル重複・マージ順序を理由とする辺がないことを確認する。#4396 のタイトルの Wave 番号を実行構成表と突合する。
    pass_criteria: |
      Wave 1 が #4391・#4392・#4393、Wave 2 が #4394・#4395・case-run の追加単位・git-worktree の追加単位、Wave 3 が case-auto の追加単位・case-close の追加単位、Wave 4 が #4396 であること。前提列が AG-012 のとおりであること。#4396 のタイトルの Wave 番号が 4 であること。
    on_failure: |
      fix-and-reverify。不一致は case-ready が構成不備として fail-closed で停止する。前提の見直しが必要な場合は req-define へ差し戻す。
  - id: "TS-014"
    target_item: "AG-013"
    verification: |
      追加単位の子 Issue 4 本の本文を読み、完了条件が AG-013 の 7 項目の骨格を持つことを確認する。各子 Issue の完了時に、第 1 測定 (統合のあと) と第 2 測定 (書き直しのあと) の測定値と、測定スクリプトの全文と出力が Findings にあることを確認する。測定は TS-001 と同じ集合 (SKILL.md と references/ 配下の Markdown) に対して node の fs で行う。見込みの判定 (AG-013) について、第 1 測定値、AG-015 の「落とすもの」に該当する箇所のバイト数の見積り、維持するファイルを書き直すことによる削減の見積りの内訳と判定者が Findings にあることを確認する。停止した子 Issue がある場合は、停止報告に配分に届かない見込みの根拠と、削除で到達しようとしていないことが記録されていることを確認する。
    pass_criteria: |
      4 本すべてが 7 項目の骨格を持つこと。第 2 測定まで進んだ子 Issue では、スキルの合計がスキル別の配分以下であること (AG-014)。停止した子 Issue では、削除で到達していないことと停止報告の記録があること。見積りの内訳と判定者の記録があること。第 2 測定で配分を超えた子 Issue が完了扱いになっていないこと。
    on_failure: |
      fix-and-reverify。完了条件の骨格の欠落は子 Issue の本文を修正する。配分の超過は、守るべき規則を削らないで他の記述をさらに削ることで対処し、見込みがなければ停止して報告する。
  - id: "TS-015"
    target_item: "AG-014"
    verification: |
      4 スキルの SKILL.md と references/ 配下の Markdown について、統合のあと (各追加単位の第 1 測定) にファイル数を、書き直しのあと (第 2 測定) に合計バイト数を測定する。測定の集合と方法は TS-001 と同じである。合計は #4396 の受入測定で再度測る。各追加単位の変更のあとに、RA-010〜RA-013 がファイル名を維持するものとして挙げたファイルが同じパスに存在することを node の fs で確認する。
      配分のバイト数は 2026-12-08 20:34 の再合意 (AG-019) により改定した。改定前の 15,000 B (case-auto) と 25,000 B (case-close) は使わない。
    pass_criteria: |
      統合後のファイル数が case-auto 4 以下、case-close 6 以下、case-run 8 以下、git-worktree 7 以下 (計 25 以下) であること。書き直し後の合計が case-auto 28,000 B 以下、case-close 40,000 B 以下、case-run 70,000 B 以下、git-worktree 40,000 B 以下 (計 178,000 B 以下) であること。維持するファイルが全件同じパスに存在すること。
    on_failure: |
      fix-and-reverify。ファイル数の超過は統合をやり直す。配分の超過は、守るべき規則を削らないで他の記述をさらに削ることで対処し、見込みがなければ停止して報告する (AG-013)。
  - id: "TS-016"
    target_item: "AG-015"
    verification: |
      各追加単位の書き直しの差分について、残すもののうち、安全境界の 4 契約と通常経路の停止条件・禁止事項が SKILL.md に残っていることを grep で確認する (語は TS-004・TS-008 と同じ「HITL」「承認」「worktree」「QG-1」〜「QG-4」に「禁止」「停止」「ゲート」を加えたもの)。例外手順の中の規則が、AG-014 の移し先どおり SKILL.md または維持するファイルに 1 行ずつ残っていることを読み下しにより確認する。名前を維持する節と分岐表の行のラベル (AG-014、RA-013) が同じ名前で残っていることを grep で確認する。落とすもの (各ステップの詳細手順、例示、雛形の重複、稀事象への個別対応、空参照、横断契約の再述) が残っていないことを読み下しにより確認する (人判定。判定者を Findings に記録)。追加単位の変更による docs/designs/ の差分を git diff --stat で確認する (再合意の Definition 保存の前後で Design に差分がないことは TS-018 が確認する)。AG-014 の選定規則により Design からの参照の更新は発生しないはずであり、差分がある場合はファイル名・節名を引用している参照の更新 (RA-007) のみであること。Design へ手順の細部を移していないことを、差分のあるファイルを読んで確認する。case-run の追加単位では、self-healing-and-errors.md の数値を含む行の抽出結果と 3 クラスの分類一覧が Findings にあることを確認する。
    pass_criteria: |
      残すものの欠落が 0 件、落とすものの残存が 0 件、名前を維持する節名・行ラベルの変更が 0 件、Design の差分がファイル名・節名を引用している参照の更新のみであること (原則差分なし。差分があった場合は参照元と参照先が Findings に記録されていること)。Design に手順の細部の移動がないこと。分類一覧の全項目に判定者と根拠が付いていること。
    on_failure: |
      fix-and-reverify。欠落は戻す。Design に手順の細部を移した場合は Design の差分を戻す。
  - id: "TS-017"
    target_item: "AG-016"
    verification: |
      #4395 の変更で、agentdev-workflow-case-run 配下の scripts/tests/process-conformance.test.ts と scripts/tests/split-routing-pins.test.ts を bun test で実行する。src/common/skills/agentdev-workflow-case-auto/references 配下に step3-orchestration-1〜4 が存在しないことを確認する。src/common/skills/ 配下、traceability/、docs/、scripts/ から step3-orchestration-1〜4 のファイル名を grep し (`.agentdev/` 配下の証跡ログは対象外)、hit を全件採取する。traceability/context-budget.yaml に step3-orchestration の対応が残っていないことを確認する。#4395 の本文を issue_read で読み戻し、AG-016 の文言修正どおりであることと、完了条件の 6 項目が従来どおりであることを確認する。
    pass_criteria: |
      2 テストが通過すること。step3-orchestration-1〜4 のファイルが 0 件、`.agentdev/` 配下の証跡を除きファイル名への参照が 0 件、context-budget.yaml の step3 対応が残っていないこと。#4395 の対象と対象外の文言が AG-016 のとおりで、完了条件の 6 項目が従来どおりであること。
    on_failure: |
      fix-and-reverify。参照の残存は #4395 の変更で除去する。完了条件が変わっている場合は変更前の文言へ戻す。
  - id: "TS-018"
    target_item: "AG-017"
    verification: |
      Root Case #4389 の本文を読み、対象範囲・実行構成 (「構成推論の根拠」の記述を含む)・受け入れ義務の対応付け・完了条件が AG-017 の (1)〜(4) のうち (4) の第 2 項を除く内容と、AG-021 の (1)〜(7) のとおりであることを確認する (2026-12-08 20:34 の再合意により、AG-017 の (4) の「第 2 項は変えない」は AG-021 の (7) に、対象範囲と「構成推論の根拠」の一部は AG-021 の (1)〜(6) に置き換わる)。docs/designs/ と docs/decisions/ に差分がないことを再合意の前後の commit で比較して確認する (追加単位の子 Issue の実施による Design の差分は TS-016 が対象とする)。docs/requirements/REQ-125.md の差分は TS-025 が確認する。#4394・#4395・#4396 の本文を読み、完了条件のチェックボックスの文言が AG-021 の (10)(11) のとおりであることを確認する。
    pass_criteria: |
      AG-017 の (1)〜(4) のうち (4) の第 2 項を除く内容と、AG-021 の (1)〜(7) が反映されていること。Design と Decision に差分がないこと。#4394 の本文に変更がないこと。#4395 の完了条件のチェックボックスの文言が従来どおりであり、#4396 は受入条件 1 の上限の値と合格条件のバイト数のみが変わっていること。
    on_failure: |
      fix-and-reverify。未反映の箇所を反映する。Design・Decision に差分が生じた場合は差分を戻す。#4394 の本文、#4395 の完了条件、または #4396 の受入条件 1 の上限以外の文言が変わっている場合は AG-021 の文言へ戻す。
  - id: "TS-019"
    target_item: "AG-019"
    verification: |
      定義段階で、AG-019 の 4 つの配分のバイト数の合計 (28,000 + 40,000 + 70,000 + 40,000) とファイル数の合計 (4 + 6 + 8 + 7) を計算し、それぞれ AG-020 の合計上限 (184,320 B、25 ファイル) 以下であることを確認する。実行段階で、#4400・#4401 の第 2 測定 (書き直し後の測定。SKILL.md と references/ 配下の Markdown のファイル数と合計バイト数) が各スキルの配分 (case-auto 4 ファイル / 28,000 B、case-close 6 ファイル / 40,000 B) 以下であることを Findings の測定値で確認する。完了済みの #4402・#4403 の測定値 (case-run 8 / 69,056 B、git-worktree 7 / 39,971 B) が維持の配分 (70,000 B、40,000 B) 以下であることを確認する。
    pass_criteria: |
      配分の合計が 178,000 B かつ 184,320 B 以下、ファイル数の合計が 25 かつ 25 以下であること。4 スキルの実測値がそれぞれの配分以下であること。
    on_failure: |
      fix-and-reverify。配分の合計が合計上限を超える場合は定義を戻して再合意する。実測値が配分を超える子 Issue は AG-013 の停止条件に従い、削除で到達せず停止して報告する。
  - id: "TS-020"
    target_item: "AG-023"
    verification: |
      #4400 の PR で、PR の base の main と PR の枝の両方で src/common/skills/agentdev-workflow-case-auto/scripts において tsc --noEmit (scripts/package.json の typecheck) を実行し、出力されるエラーを比較する (2026-12-08 時点の main a4e75097b では tests/records-report.test.ts(262,24) の TS2345 の 1 件のみ。req-define が 2026-12-08 に実行して確認した)。#4401 の PR で src/common/skills/agentdev-workflow-case-close/scripts において同じ型検査を実行する (main a4e75097b ではエラー 0。req-define が 2026-12-08 に実行して確認した)。再合意の設計修正 PR の差分に docs/designs/ 配下のファイルが含まれないことを git diff --stat で確認する。#4403 の第 1 測定の記録 (7 ファイル / 100,138 B の事後再構成) が PR #4407 の完了記録と同じであることを PR #4407 の読み取りで確認する。
    pass_criteria: |
      base の main の typecheck のエラーが除外対象 (tests/records-report.test.ts 262 行目の TS2345) の 0 件または 1 件のみであること (0 件の場合は PR の枝でも除外対象が出ないこと)。PR の枝で除外対象以外のエラーが 0 件であること (除外対象は 0 件または 1 件)。#4401 の typecheck のエラーが 0 件であること。設計修正 PR の差分に docs/designs/ 配下のファイルが 0 件であること。#4403 の第 1 測定の記録が PR #4407 の完了記録と同じであること。
    on_failure: |
      fix-and-reverify。PR の枝の除外対象以外のエラーは修正して再検証する。base の main で除外対象が出ない場合は、PR の枝でも除外対象が出ないことを確認して Findings に記録する。base の main に除外対象以外の既存エラーが出た場合と、#4401 に main 既存起因のエラーが出た場合は、この Case の変更対象外かどうかの切り分けと除外の要否を利用者へ確認し、除外を追加する場合は再合意として扱う。設計修正 PR に Design の変更が含まれる場合は AG-018 (案 4 は実施しない) と AG-023 の a に照らして戻す。#4403 の記録が変わっている場合は記録を元へ戻す。
  - id: "TS-021"
    target_item: "AG-022"
    verification: |
      git -C .worktrees/4401-feature merge-base --is-ancestor 034f985a7 HEAD で WIP commit 034f985a7 が feature/issue-4401 の履歴にあることを確認し、git show --stat 034f985a7 で差分が 19 files changed (+122 / -1048) であることを確認する。枝が rebase されて 034f985a7 が履歴にない場合は、034f985a7 の差分の内容 (対象ファイルと増減行数) が枝の履歴に含まれることを差分で確認し、判定の根拠を Findings に記録する (rebase によるハッシュの変更と、保全 commit の消失を切り分ける)。git -C .worktrees/4401-feature diff 034f985a7..HEAD -- src/common/skills/agentdev-workflow-case-close/SKILL.md src/common/skills/agentdev-workflow-case-close/references/ を確認し、差分が空であるか、差分があっても追加の圧縮 (Markdown 本文の削減) を伴わないことを読み取りで確認する。034f985a7..HEAD の差分に含まれるファイルが、AG-022 が挙げる未実施の同期の対象 (traceability/agentdev-workflow-case-close.yaml、agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts、docs/knowledge/long-running-mechanical-step-background-execution.md、agentdev-git-worktree の references/worktree-operations.md) のみであることを確認する (それ以外の差分がある場合は Findings に理由を記録する)。第 2 測定の値と測定スクリプトの全文と出力を Findings で確認する。PR 作成時点で git -C .worktrees/4401-feature status --porcelain の出力が空であることを確認する。#4400 について、git -C .worktrees/4400-feature merge-base --is-ancestor a5e0013ad HEAD で枝が a5e0013ad を含むことを確認する。
    pass_criteria: |
      034f985a7 が feature/issue-4401 の履歴に存在し (rebase によりハッシュが変わった場合は 034f985a7 の差分の内容が枝に含まれ)、差分の規模が上記のとおりであること。case-close の SKILL.md と references/ 配下に 034f985a7 からの追加の圧縮 (Markdown 本文の削減) を伴う差分がなく、第 2 測定が 40,000 B 以下であること。差分のファイルが上記の同期の対象のみであること (理由を記録した差分を除く)。PR 作成時点で worktree に未コミット差分がないこと。#4400 の枝が a5e0013ad を含み、第 2 測定が 28,000 B 以下であること。
    on_failure: |
      fix-and-reverify。保全 commit が失われている場合 (034f985a7 の差分の内容が枝にない場合) は作業を止めて利用者へ報告し、worktree を削除しない。#4401 の 6 ファイルに追加の圧縮の差分がある場合は削除を戻す。
  - id: "TS-022"
    target_item: "AG-024"
    verification: |
      記録の直後 (req-define の実行内) に、.agentdev/backlog/intake/inbox/ 配下に 2 件の intake item のファイル (YYYY-MM-DD-{topic-slug}.md) が存在すること、frontmatter に id / created_at / source / status の 4 フィールドがあること、本文に課題・期待する変更・出典・実証根拠があることを読み取りで確認する。2 件とも Root Case #4389 の対象外であり、Epic #4389 の子 Issue と実行構成表に含まれていないことを確認する。inbox の item は intake-promote workflow が分類を確定した時点で削除されるため、Root Case の完了判定の時点で inbox に 2 件がない場合は、分類確定後の削除であることを .agentdev/backlog/intake/promoted/ 配下の採用 item または intake-promote の完了報告で確認する。
    pass_criteria: |
      2 件のファイルが正規の様式で存在すること。完了判定の時点で inbox にない場合は、分類確定後の削除であることが promoted/ 配下の item または intake-promote の完了報告で確認できること。いずれの場合も、Epic #4389 の子 Issue と実行構成表に含まれていないこと。
    on_failure: |
      fix-and-reverify。様式の不備は修正する。記録が一度も存在せず、分類確定後の削除も確認できない場合は、会話経由の intake capture で記録して再検証する。
  - id: "TS-023"
    target_item: "AG-021"
    verification: |
      main への取り込み後、docs/ と traceability/ と src/ 配下を「150 KB」「153,600」「15,000 B」「25,000 B」「約 75%」で検索し、この Case の上限と配分を指す旧い値の記述が残っていないことを確認する (ヒットは件数と意味の分類を Findings に記録する)。GitHub の Root Case #4389 と #4396・#4400・#4401 のタイトルと本文を読み取り、AG-021 の (1)〜(12) の各箇所が反映されていること (180 KB、184,320 B、28,000 B、40,000 B、約 70% 以上の削減、#4400 の完了条件 (5) の除外の文言) を確認する。#4394・#4395 と #4402・#4403 の本文が変わっていないことを確認する。
    pass_criteria: |
      Issue の数値が AG-019・AG-020 の値と一致し、この Case の上限と配分を指す旧い値の記述がリポジトリ内と Root Case・#4396・#4400・#4401 で 0 件であること (完了済みの Issue の本文に残る到達目標の引用は除く)。AG-021 の (1)〜(12) がすべて反映されていること。
    on_failure: |
      fix-and-reverify。残存する旧い値は更新する。Issue の文言が AG-021 と異なる場合は AG-021 の文言へ合わせる。
  - id: "TS-024"
    target_item: "AG-018"
    verification: |
      再合意の設計修正 PR と、#4400・#4401 の再開後の PR の差分を確認する。agentdev-workflow-case-run と agentdev-git-worktree 配下に削減のための Markdown 本文の変更が含まれていないこと (案 2 を実施していないこと。RA-010・RA-011 が指定した参照の更新を除く)。文言固定テストの要求文言の緩和や、QG-4 判断本文の agentdev-quality-gates への移設が含まれていないこと (案 4 を実施していないこと)。#4400・#4401 の差分に含まれるテストの変更が、AG-014 の選定規則と RA-010・RA-011 が指示した統合に伴う参照の更新 (統合したファイルの文言固定・読取・分割先の到達の更新) の範囲であることを読み下しにより確認する (人判定。判定者を Findings に記録)。
    pass_criteria: |
      case-run・git-worktree 配下の削減のための変更が 0 件 (RA-010・RA-011 が指定した参照の更新を除く)、agentdev-quality-gates 配下への QG-4 判断本文の移設が 0 件、テストの変更が統合に伴う参照の更新の範囲内であること。
    on_failure: |
      fix-and-reverify。範囲外の変更は戻す。テストの文言の緩和が必要になった場合は AG-013 の停止条件に従い停止して報告する。
  - id: "TS-025"
    target_item: "AG-020"
    verification: |
      case-revise の設計修正 PR の差分で、docs/requirements/REQ-125.md の変更が REQ-125-024 行 (行の「合計 150 KB 以下（約 75% 以上の削減）」が「合計 180 KB 以下（約 70% 以上の削減）」に置き換わり、行全体が ACT-REQ-001 の content と文字単位で一致すること) と frontmatter の updated の 2 箇所のみであることを確認する。docs/designs/・docs/decisions/・traceability/ 配下に差分がないことを git diff --stat で確認する。main への取り込み後、docs/requirements/REQ-125.md の REQ-125-024 行を ACT-REQ-001 の content と照合する。
    pass_criteria: |
      REQ-125-024 行が ACT-REQ-001 の content と一致し、REQ-125.md の差分が当該行と frontmatter の updated のみであること。REQ-125-023 と他の要件行に変更がないこと。Design・Decision・traceability に差分がないこと。
    on_failure: |
      fix-and-reverify。REQ-125-024 行以外の REQ-125.md の変更は戻す。Design・Decision・traceability に差分がある場合は AG-020 と AG-023 の a に照らして戻す。

realization_actions:
  - id: "RA-001"
    concern: "agentdev-gh の pr_merge における一時的失敗への上限付き再試行"
    responsibility: |
      src/common/tools/agentdev-gh/（engine、runner-cli、specs-pr）が所有する。Design 側の契約は ACT-DESIGN-008 が反映する。
    ownership_hints:
      - "src/common/tools/agentdev-gh/engine.ts（OperationDeps は現在 closeAcceptanceIo と cwd のみ。wait の注入点は新設し、verify が deps を受け取れるようにする。precondition hook、execute と verify の単発実行の枠は既存のものを使う）"
      - src/common/tools/agentdev-gh/runner-cli.ts（pr_merge は gh api による PUT 1 回。gh の非ゼロ終了は現在 operation-failed に畳み込まれるため、再試行可否の分類に必要な HTTP 状態を失わないようにする。レート制限による 403 を権限不足による 403 から区分し、retry-after と x-ratelimit-remaining の値を応答ヘッダから取得する。現在の呼出し（gh api で応答ヘッダを返さない）を、ヘッダを読める呼出し方へ変える。gh の HTTP エラーは stderr が「gh: "… (HTTP nnn)」、接続失敗は「error connecting to <host>」で、いずれも終了コード 1。応答ヘッダは `gh api --include` で stdout の status 行とヘッダとして得られ、ヘッダ名は X-Ratelimit-Remaining、Retry-After に正規化される。接続エラーと timeout の出力を記録した fixture を作る）"
      - "src/common/tools/agentdev-gh/specs-release.ts（release_create の verify 再読み取りの既存実装。再照合の形式の参照先。待機は実時間の setTimeout ではなく注入で制御する）"
      - "src/opencode/plugins/agentdev-gh-tool/plugin.ts（tool 定義に timeout 指定はない。retry-after の待機は tool 呼出し内で発生するため、実装時に host の tool 呼出しの既定 timeout と待機の関係を確認する。retry-after に上限を設けないことは利用者判断による）"
    intent: |
      pr_merge の VERIFY における merged 読戻しを上限付きの再照合にする。gh のエラー出力が 5xx・レート制限による 403・429・送信前接続失敗を示す場合に限り、再試行の前に PR 状態を読み、merged 済みなら PUT を再送せず VERIFY へ進む。応答 timeout は再送せず PR 状態を読んで判定し、状態読取に失敗したら再送しない。409・405・認証失敗、対話要求、権限不足、対象不在は再試行しない。検証未了で成功を返さない（verification-incomplete）。再試行は 2 系とし、回数・間隔の値は ACT-DESIGN-008 の Design 契約が所有する。5xx と送信前接続失敗は操作ごとに最大 5 回・間隔 5 秒で再試行する（接続失敗は HTTP 応答を伴わない失敗として検出し、再送の安全は再試行の前の PR 状態読取で担保する）。レート制限による 403・429 は操作ごとに 1 回だけ、応答の retry-after で指定された待ち時間（応答に retry-after がない場合は 60 秒）を待ってから試し直し、5 秒 × 5 回の再試行には含めない（根拠は GitHub の公式文書）。レート制限の判別は応答ヘッダ（x-ratelimit-remaining、retry-after）を根拠にする。VERIFY の再照合の回数と間隔は release_create と同じコードの既定値を使い、上限付きであることは ACT-DESIGN-008 の Design 契約が所有する。待機は OperationDeps へ注入する。
    verification_refs: ["TS-002"]
    source_items: ["AG-002", "AG-010"]
  - id: "RA-002"
    concern: "mergeable UNKNOWN ポーリングの Script 所有とプロンプトからの数値除去"
    responsibility: |
      src/common/skills/agentdev-workflow-case-close/scripts/ の機械工程 Script が所有を維持する。配布スキルの本文からは間隔・上限の数値と手順を除去し、Script の呼出しと停止条件のみを残す。
    ownership_hints:
      - "src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts:1740（mergeable UNKNOWN ポーリングの既存実装。間隔 10 秒・最大 30 回。上限超過時は warn と終了コード 2 を返し、Script 自体はマージを中断しない）とそのテスト"
    intent: |
      既存のポーリング実装を維持する。値（間隔 10 秒・最大 30 回）は case-close Design が所有し（REQ-032-012、ACT-DESIGN-005〜007）、Script の既定値が従う。上限超過時はマージ中止・要判断として停止する（この停止判断は配布スキルの本文に停止条件として残す）。CONFLICTING 遷移時はコンフリクト解消 rebase パスへ分岐する既存の挙動を変えない。テストは注入した clock で制御する。
    verification_refs: ["TS-002"]
    source_items: ["AG-002"]
  - id: "RA-003"
    concern: "case-auto の抜本スリム化"
    responsibility: |
      src/common/skills/agentdev-workflow-case-auto/ が所有する。
    ownership_hints:
      - "references/ 配下の step3-orchestration-1〜4（連番機械分割の廃止）"
      - "並列数上限・起動間隔・スロット管理の数値と手順の記述（scripts/src/slot_queue.ts、preparation.ts が値を強制している）"
      - "SKILL.md のサマリ 8 項目の再述（削除し、case-run の SKILL.md 公開知識節への名レベル参照にする）、単一ファイル確認の親子線引き（「直接実行の基準」の行。1 行で残す）、生ログ読戻し抑止（1 行で残す）、references/reporting-and-handoff.md の生ログ読戻しの再述（削除）"
      - "scripts/tests/wave-gate.test.ts:1 の ADF-COVERS(verification) 宣言コメント（case-close の scripts/tests/final-acceptance.test.ts:1 と並ぶ、4 スキル配下の 2 つの宣言の 1 つ。維持する。4 つの SKILL.md に ADF-COVERS コメントはなく、新設しない）"
      - "scripts/tests/wave-gate.test.ts 93〜103 行目（step3-orchestration-3.md・-4.md を読んで wave-gate.ts の関数名等の文言を固定する部分。分割廃止で読み先がなくなるため、当該部分のみを削除するか、残る参照先（SKILL.md または orchestration-stage-model.md）を読む構造確認へ更新する。wave-gate.ts の機能テスト部分は維持する）"
      - "scripts/src/hitl_queue.ts 11 行目、scripts/src/real-state.ts 5 行目の Design「…」参照（TS-003 の grep 対象。配布物ゼロ汚染に従い除去する）"
      - "agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts（分割先 reference への参照到達を検証する構造テスト。case-auto の references 構成変更に合わせて更新する。削除しない）"
      - "agentdev-workflow-case-run/scripts/tests/process-conformance.test.ts（orchestration-stage-model.md と step3-orchestration-1.md を読む文言固定テスト。RA-004 の対象）"
      - "traceability/agentdev-workflow-case-auto.yaml、traceability/context-budget.yaml の step3 ファイルの対応"
      - "references/orchestration-stage-model.md から case-run の起動方法ノートへの依存"
    intent: |
      通常経路を SKILL.md 単体で完結させ、references/ を例外手順・テンプレート・スキーマに限定する。本文には投入制御の Script が返す 1 件を起動する指示と停止条件のみを残す。並列起動不能時に同期逐次実行へ切替えず停止することは停止条件の 1 行として、1 回のツール呼び出しでの複数委譲の一括起動をしないことは禁止事項の 1 行として残し、数値と手順は削除する。stage 1・2・4 の委譲は各委譲を background で起動し、起動が成立したことを受けて次の委譲を起動する指示を SKILL.md に置く。投入制御の Script（plan）は stage 3 のみに適用し、全 stage の委譲へ拡張しない。サマリ 8 項目・1,500 文字目安の再述は削除する。単一ファイル確認の親子線引きと生ログ読戻し抑止は親オーケストレータの規則として SKILL.md に 1 行ずつ残す（正規所有 1 箇所）。機能テスト（wave-gate、resume-safety、real-state、real-git-state、git-state、preparation、slot_queue、hitl_queue、records-report）は維持する。
    verification_refs: ["TS-002", "TS-003", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-004", "AG-006", "AG-007"]
  - id: "RA-004"
    concern: "case-run の抜本スリム化"
    responsibility: |
      src/common/skills/agentdev-workflow-case-run/ が所有する。
    ownership_hints:
      - "references/harness-delegation.md（実行制御パラメータの数値と子向け返却雛形。サマリ 8 項目の列挙と 8 フィールドの雛形を削除し、SKILL.md 公開知識節への名レベル参照のみ残す）"
      - "SKILL.md のサマリ 8 項目の再述（「委譲応答の返却サマリ上限」の行は削除。公開知識節「最終返却本文のサマリ上限」は配布物側の正として、八項目・1,500 文字目安を記した現行の 1 行のまま残す）、references/delegation-prompt-construction.md と references/result-contract-details.md のサマリ 8 項目の再述（名レベル参照にする）"
      - "SKILL.md 115 行目末尾の「雛形と詳細は references/harness-delegation.md「返却サマリ雛形」を参照」（references/harness-delegation.md の 8 フィールドの雛形を削除した時点で取り除く。節名の dangling 参照を残さない）"
      - "references/adversarial-review-integration.md（caller 共通実行手続の原本。共通部を agentdev-adversarial-review 配下へ移設し、case-run 固有部のみ残す。RA-009）"
      - "scripts/record-comments.ts の Design 参照"
      - "scripts/tests/startup-cadence-pins.test.ts（文言固定。起動間隔 10 秒の語、Design「…」の節名参照、1ブロック1委譲起動の語を references に固定しており、削除対象の記述に依存するため削除する。traceability/agentdev-workflow-case-run.yaml 119〜121 行目で REQ-125-003・REQ-125-012 の唯一の verification 対応であるため、削除に伴う対応の振り替えを RA-007 で行う）"
      - "scripts/tests/split-routing-pins.test.ts（親 SKILL.md から分割先 reference への参照到達を検証する構造テスト。削除せず、references 構成の変更に合わせて更新する）"
      - "scripts/tests/process-conformance.test.ts（case-run・case-auto・backlog-auto の文言を混在させて固定し、step3-orchestration-1.md を読む。廃止する構造の前提部分のみを削り、backlog-auto など対象外スキルの検証部分は残す）"
      - "SKILL.md が参照する references/single.md、references/delegation-and-result.md、references/delegation-prompt-construction.md と、SKILL.md の 2 つの公開知識節（「実行担当委譲契約（外部実行アダプター）」「case-run オーケストレーション知識」）は維持する"
      - "traceability/agentdev-workflow-case-run.yaml"
    intent: |
      待機秒数・再試行回数・起動方法の数値を本文から除去し、決定的な待機はコードへ集約する。空参照を全件除去する。サマリ 8 項目・1,500 文字目安の規則は SKILL.md 公開知識節「最終返却本文のサマリ上限」の 1 行（八項目の名を挙げた現行の行）を配布物側の正として残し、それ以外の SKILL.md と references の再述、8 項目の列挙（返却雛形の 8 フィールドを含む）を削除して名レベル参照にする。adversarial-review の caller 共通実行手続は共通部のみ agentdev-adversarial-review 配下へ移設し（RA-009）、case-run は case-run 固有部と名レベルの参照のみを持つ。機能テスト（record-comments、run-gate）は維持する。
    verification_refs: ["TS-002", "TS-003", "TS-005", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-004", "AG-005", "AG-006", "AG-007"]
  - id: "RA-005"
    concern: "case-close の抜本スリム化"
    responsibility: |
      src/common/skills/agentdev-workflow-case-close/ が所有する。
    ownership_hints:
      - "references/merge-mechanics-details.md 等の待機・リトライの数値記述"
      - "scripts/src/close_mechanical_steps.ts、verification-evidence-record.ts、scripts/lib/gate-execution.ts の Design 参照"
      - "scripts/README.md の Design 参照"
      - "references/pr-merge-and-conflict.md:115 と references/epic-wave-close.md:99 の再マージ禁止（維持する）"
      - "SKILL.md 52 行目のサマリ 8 項目の列挙（同じ文の QG-4 の証拠規則「完了判定（QG-4）はサマリ本文を根拠とせず、詳細参照先（PR 本文の検証差分・Issue コメント SSoT・検証記録）の原文・証拠を参照して行う」は維持し、列挙の部分のみ case-run の SKILL.md 公開知識節への名レベル参照に置き換える）、references/qg4-and-closing-steps.md の単一ファイル確認の親子線引きと生ログ読戻し抑止の再述（削除。SKILL.md の名レベル参照 1 行のみ残す）"
      - "SKILL.md の制御平面（control-plane）表の STEP-3-1・STEP-E4-1 と配布依存境界の detector の行（他スキルのテストが固定しているため維持する）"
      - "traceability/agentdev-workflow-case-close.yaml"
    intent: |
      待機秒数・リトライ回数の記述を本文から除去し、マージ手順には agentdev_gh の pr_merge と機械工程 Script の呼出しのみを残す。空参照をコード・テストを含めて全件除去する。サマリ 8 項目、単一ファイル確認の親子線引き、生ログ読戻し抑止の再述を削除し、名レベルの参照 1 行のみ残す。機能テスト（close_mechanical_steps、close-validate-input、reclamation-readback、final-acceptance、verification-evidence-record）は維持する。
    verification_refs: ["TS-002", "TS-003", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-004", "AG-007"]
  - id: "RA-006"
    concern: "git-worktree の抜本スリム化"
    responsibility: |
      src/common/skills/agentdev-git-worktree/ が所有する。
    ownership_hints:
      - "references/ 配下の一般的な git worktree 操作解説"
      - "references/worktree-operations.md（ファイル名と SKILL.md の条件分岐表での役割のみを維持する。他文書からの節名参照がある）"
      - "references/git-common-procedures.md（ファイル名を維持する。case-ready、case-run の single.md、agentdev-issue-management が参照している）"
      - "references/worktree-remove-fallbacks.md の「MAX_PATH 起因の部分削除残存時のフォールバック」節と「Filename too long 起因の部分削除残存時の robocopy /MIR フォールバック」節（23 行目から末尾まで。Windows のパス長制約により worktree 削除が失敗した場合の掃除手順。REQ-018-009 の実現。手順本文ごと維持する）"
      - "references/windows-git-procedures.md から case-run の references/single.md への依存"
      - "traceability/agentdev-git-worktree.yaml"
    intent: |
      一般的な git worktree の操作解説を削り、ADF 固有のパス・ブランチ規約と安全境界のみにする。worktree の構造的制約と一時ファイルの配置規律の明文化は維持する。リトライの待機秒数等の実行制御の数値は本文に置かない。SKILL.md から参照される references ファイルのファイル名は変えない。
    verification_refs: ["TS-002", "TS-003", "TS-005", "TS-006", "TS-007", "TS-008"]
    source_items: ["AG-002", "AG-003", "AG-005", "AG-007"]
  - id: "RA-007"
    concern: "テスト・投影・Design・traceability の同期"
    responsibility: |
      各スキルの変更を行う実装単位が、削除と同じ変更の中で同期する。repo-agentdev-integrity 側の文言固定テストは配布物の構造変更に合わせて更新する。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/ の traceability_workflow.test.ts、stage_gate_verification_classification.test.ts、execution_ident_contract.test.ts:272-283、commands_e2e.test.ts:431-441（4 スキルの構造・識別子の固定。STEP-3-1 見出し等を含む）"
      - "src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts:152、203-221、252-262（配布依存境界のルーティング契約）"
      - "scripts/self/release/epic-reflect-coordination.test.ts:53-57、435-442（case-close の SKILL.md と epic-wave-close.md、case-auto の SKILL.md を読む）"
      - "docs/knowledge/ 配下と docs/ 配下で 4 スキルのファイル名・節名を引用している参照（同じ変更で更新する）"
      - "traceability/*.yaml の各スキル sidecar と distribution-concrete-id-provenance"
      - "traceability/agentdev-adversarial-review.yaml と traceability/context-budget.yaml（共通手続の移設元 2 ファイルの対応を移設先へ振り替える。RA-009）。ACT-DESIGN-003・004 が引用する REQ-125-003 の design 対応（runtime-execution-model、case-auto Design の sidecar にない場合は追加）"
      - "traceability/policy.yaml（verification optional へ REQ-125-024 を登録する。一回限りの到達目標行で恒続的な検証手段を持たないため、REQ-125-004 と同じ区分・同じ書式の理由コメントで記述する）"
      - "REQ-125-023・024 の design 対応（docs/designs/workflows/workflow-skill-model.md の ADF-COVERS(design) 行へ REQ-125-004 と同じ形で追加する。REQ-125-023 は ACT-DESIGN-001・002 が更新する docs/designs/foundations/harness-separation-model.md にも design 宣言を追加する）"
      - "REQ-125-023 の implementation・verification 対応（implementation は 4 スキルの SKILL.md と src/common/tools/agentdev-gh/ の pr_merge 実装、verification は RA-001 が新設する pr_merge 再試行テストと agentdev-workflow-case-auto の scripts/tests/preparation.test.ts・slot_queue.test.ts。各 component の sidecar（agentdev-gh.yaml、agentdev-workflow-case-auto.yaml 等）へ登録する）"
      - "traceability/agentdev-workflow-case-run.yaml 119〜121 行目（startup-cadence-pins.test.ts の REQ-125-003・REQ-125-012 の対応。テストの削除に伴い取り除き、REQ-125-003 は agentdev-workflow-case-auto の scripts/tests/preparation.test.ts（stage 3 の起動間隔ゲート）、REQ-125-012 は同 scripts/tests/resume-safety.test.ts（再開時の二重起動防止）を verification 対応として traceability/agentdev-workflow-case-auto.yaml へ登録する。RA-004）"
      - "skill-projection-manifest.yaml（スキル単位の投影。.agents/skills は junction）"
    intent: |
      削除に伴い不要になる文言固定テストと廃止した内部構造の前提テストを削除し、構造・CLI・機能テストは維持・更新する。参照しなくなった references ファイルの traceability 対応を取り除き、公開節名を維持した箇所の対応は残す。ADF-COVERS 宣言コメントは維持する。投影はスキル単位のためマニフェストの変更を要しない場合は変更しない。
    verification_refs: ["TS-007", "TS-008"]
    source_items: ["AG-007"]
  - id: "RA-008"
    concern: "受入測定と証跡"
    responsibility: |
      各スリム化 Wave の実行単位が Wave 完了時にスキルごとに測定し、実行 Issue の完了判定を行う実行単位が全スリム化の収束後に測定する。
    ownership_hints:
      - "4 スキルの SKILL.md と references/ 配下の Markdown（サイズ・ファイル数の測定対象）"
      - "4 スキル配下の全ファイル（空参照 0 件の測定対象）"
    intent: |
      受入条件 1〜5 を順に実行し、測定値、grep 件数、各コマンドの終了コードとテスト件数を Findings へ保存する。恒久の数値ゲートは新設しない。各スリム化 Wave の完了時点と追加単位の子 Issue の第 1 測定・第 2 測定ではスキルごとに測定し、最終 Wave の前に残量を報告する。残量の報告で 180 KB 以下・25 ファイル以下に収束しない見込みが判明した場合は、親（case-auto）は追加の Wave を開始せず、残量と追加 Wave の内容を既存の停止理由分類のユーザー判断待ちとして利用者へ再相談する。
    verification_refs: ["TS-001", "TS-003", "TS-007", "TS-010"]
    source_items: ["AG-001", "AG-010"]
  - id: "RA-009"
    concern: "adversarial-review の caller 共通実行手続の agentdev-adversarial-review 配下への移設"
    responsibility: |
      共通部の移設は agentdev-workflow-case-run のスリム化と同じ変更の中で行う。移設先の agentdev-adversarial-review は対象 4 スキル以外のスキルであり、その配下の差分は共通部の移設のみとする。その他の対象外スキルへの変更は、呼出元の参照修正（agentdev-workflow-req-define の 3 箇所、agentdev-workflow-case-open の 2 箇所）と traceability sidecar の同期に限る。
    ownership_hints:
      - "移設元は src/common/skills/agentdev-workflow-case-run/references/adversarial-review-integration.md と、その「従来フロー（review 非発動時）」節の詳細実装である references/adversarial-review-conventional-flow.md（全 caller に適用する共通手続）。共通部は「発動条件判定と review 呼出」「結果反映」「blocked 遷移」内の「unresolved 争点の残存（全 caller 共通）」「従来フロー（review 非発動時）」「副作用境界と委譲契約」の各節と、conventional-flow.md の全体。節内の case-run 固有の文（adapter 委譲内の skip 条件、審議対象へ渡す実装方針の内容）は case-run 側へ残す"
      - "移設先は src/common/skills/agentdev-adversarial-review 配下。SKILL.md「caller integration 共通契約」節が契約本文を、references/adversarial-review-protocol.md「呼出元との契約」節が実装詳細を所有する。配下のどのファイルに置くかは case-run の実装方針で定める"
      - "移設先では、移設する各節の節名（「発動条件判定と review 呼出」「結果反映」「unresolved 争点の残存」「従来フロー（review 非発動時）」「副作用境界と委譲契約」）をそのまま残し、節名での参照が到達できるようにする。agentdev-workflow-case-open の references/adversarial-review-integration.md 68 行目は「原本「blocked 遷移」内の「unresolved 争点の残存」」と節名で参照しており、移設後の到達先は移設先の「unresolved 争点の残存」節である"
      - "case-run に残す部は「実装方針形成（case-run adapter 委譲内）」「blocked 遷移（case-run adapter 委譲内）」の case-run 固有の各節と「参照契約」。case-run 内部の参照（SKILL.md、references/delegation-procedure-details.md）は case-run のスリム化の中で更新する"
      - "src/common/skills/agentdev-workflow-req-define/references/adversarial-review-integration.md の 3 箇所（共通実行手続の提供元を agentdev-workflow-case-run と記している行。6 行目、13 行目、31 行目）は移設先を指すよう修正する"
      - "src/common/skills/agentdev-workflow-case-open/references/adversarial-review-integration.md の 2 箇所（共通実行手続の原本として case-run 配下のパスを引用している行。5 行目、10 行目）は移設先を指すよう修正する。同ファイル 68 行目の「原本「blocked 遷移」内の「unresolved 争点の残存」を参照する」は節名で移設先に到達できるため修正対象に含めない（呼出元の修正範囲は上記 2 箇所に限る）"
      - "traceability/agentdev-workflow-case-run.yaml（移設した 2 ファイルの対応のうち、case-run に残す部の対応のみを残す）、traceability/context-budget.yaml（adversarial-review-conventional-flow.md の対応）と traceability/agentdev-adversarial-review.yaml（移設した 2 ファイルの対応を追加）"
      - "src/common/skills/agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts の splitDocs は references/adversarial-review-conventional-flow.md を case-run 配下の分割先として挙げているため、移設に伴ってこの対応を削除する（移設後は case-run 配下に存在しないため。テストの変更は case-run 配下の変更に含まれる）"
    intent: |
      共通実行手続を agentdev-adversarial-review 配下の 1 箇所に置き、case-run は case-run 固有部と名レベルの参照のみを持つ。req-define と case-open は参照行の修正のみを行い、これらのスキルのスリム化は行わない。上記以外の対象外スキルへ変更しない。
    verification_refs: ["TS-005", "TS-007", "TS-008"]
    source_items: ["AG-005", "AG-007"]
  - id: "RA-010"
    concern: "case-auto のファイル統合と要点化 (追加単位 (g))"
    responsibility: |
      src/common/skills/agentdev-workflow-case-auto/ が所有する。追加単位の子 Issue が、#4395 と (i) case-run の追加単位の完了時点の構成を入力として、統合と書き直しを同じ変更で行う (AG-012)。
    ownership_hints:
      - "ファイル名を維持するファイル: なし。main 6aa2f6270 では、Design、対象 4 スキル以外のスキル、integrity のゲートカタログ、REQ・Decision が case-auto の references ファイルをファイル名・節名で参照している箇所はない。docs/designs/commands/case-auto.md が挙げる references/finite-execution.md は docs/designs/commands/case-auto/references/ 配下の同名の Design サイドカーであり、スキル側のファイルではない。case-auto の references への名前参照は、テスト (agentdev-workflow-case-auto/scripts/tests/wave-gate.test.ts、agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts の 63〜70 行目と scripts/tests/process-conformance.test.ts の 62・144 行目、repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts の 437 行目)、traceability sidecar (traceability/agentdev-workflow-case-auto.yaml、traceability/context-budget.yaml、traceability/distribution-concrete-id-provenance.yaml の 231 行目)、scripts/src/real-state.ts の 5 行目と scripts/src/sibling-changes.ts の 6 行目のコメント (references/input-resolution-and-orchestration.md) にある"
      - "ファイル構成 (上限 4): SKILL.md と、references/input-output-contract.md (入出力契約のスキーマ)、references/finite-execution.md (明示指定時のみ読む契約)、完了報告のスキーマ 1 ファイル (references/completion-report-procedure.md と references/completion-report-details.md を合わせたもの)。#4395 の完了後も残る references/orchestration-stage-model.md、references/stop-and-decision-resolution.md、references/preparation.md、references/adversarial-stop-propagation.md、references/conflict-resolution-and-reporting.md、references/input-resolution-and-branch.md、references/input-resolution-and-orchestration.md、references/parent-decision-resolution.md、references/reporting-and-handoff.md は SKILL.md に統合する (#4395 の完了時点で既に統合されているものを除く)。SKILL.md の参照先表に残す 3 ファイルを参照する行を置く。references/reporting-and-handoff.md の 10 行目の case-run の references/case-auto-recovery.md への参照は、(i) が統合先を指すよう更新済みであり (AG-012、RA-012)、統合のときにその参照を SKILL.md へ移す"
      - "同じ変更で更新する参照: agentdev-workflow-case-auto/scripts/tests/wave-gate.test.ts (統合したファイルの文言固定と読取の部分。機能テストの部分は維持する。RA-003)、agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts の 63〜70 行目 (case-auto の分割先の記述) と scripts/tests/process-conformance.test.ts の 62・144 行目 (references/orchestration-stage-model.md の読取と fan-in の語の固定。統合先の SKILL.md を読む構造確認へ更新する)、repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts の 437 行目 (references/input-resolution-and-branch.md)、scripts/src/real-state.ts の 5 行目と scripts/src/sibling-changes.ts の 6 行目 (references/input-resolution-and-orchestration.md へのコメント参照)、traceability/agentdev-workflow-case-auto.yaml、traceability/context-budget.yaml (case-auto の 12 エントリのうち step3 の 4 エントリは #4395 が取り除く。references/input-output-contract.md の 52 行目は残し、統合するファイルのエントリ (45・47・49・55・57・60・62 行目) を統合先へ移す)、traceability/distribution-concrete-id-provenance.yaml (統合したファイルの対応を統合先へ移す)"
      - "現状の測定 (main 6aa2f6270、#4395 の実施前): SKILL.md 9,234 B、references 17 ファイル 108,501 B、計 117,735 B。#4395 が廃止する step3-orchestration-1〜4 は 33,508 B"
    intent: |
      通常経路 (入力解決と分岐、オーケストレーションの stage モデルと依存充足のゲート、停止と決定の解決、親の決定、報告と引渡し) を SKILL.md に置く。references/ には入出力契約、明示指定時のみ読む契約、完了報告のスキーマを残す。書き直しは AG-015 の基準で行い、統合に伴うテストと traceability sidecar の参照を同じ変更で更新する (RA-007)。配分は AG-014 のとおりであり、第 1 測定で配分に届かない見込みの場合は AG-013 の停止条件に従う。
    verification_refs: ["TS-013", "TS-014", "TS-015", "TS-016", "TS-017"]
    source_items: ["AG-011", "AG-012", "AG-013", "AG-014", "AG-015", "AG-016", "AG-017"]
  - id: "RA-011"
    concern: "case-close のファイル統合と要点化 (追加単位 (h))"
    responsibility: |
      src/common/skills/agentdev-workflow-case-close/ が所有する。追加単位の子 Issue が、#4394 の完了時点の構成を入力として、統合と書き直しを同じ変更で行う。
    ownership_hints:
      - "ファイル名を維持するファイル (AG-014 の規則により維持): references/docs-and-design-promotion.md (docs/designs/commands/case-close/references/design-inventory-and-final-eval.md の 14 行目が節名 STEP-3-2 を参照。節名 STEP-3-2 を変えない)"
      - "ファイル名を維持するファイル (AG-014 の規則により、テストが節と構造を固定するため維持): references/epic-wave-close.md (repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts の 172 行目が E4-1 節の存在を、218・300 行目が SKILL.md 制御平面表の行を固定する。同 11・73 行目と scripts/self/release/epic-reflect-coordination.test.ts の 56 行目はパスの固定)。書き直しで E4-1 の節名と制御平面表の行の文言を変えない"
      - "例外手順として残すファイル (AG-014 の選定規則の対象外): references/issue-resolution-and-qg4.md (Issue 番号解決と QG-4 達成判定の判断本文。references/final-acceptance-evaluation.md、references/qg4-checker-baseline.md、references/issue-resolution-routing.md、references/local-read-and-checkpoint.md の統合先)。テストによる固定は文言のみである (repo-agentdev-integrity/scripts/tests/stage_gate_verification_classification.test.ts の 355 行目、agentdev-workflow-case-close/scripts/tests/final-acceptance.test.ts の 9・91 行目、同 scripts/tests/close_mechanical_steps.test.ts の 2136 行目)。書き直しで文言が変わる場合は RA-007 に従い同じ変更でテストを更新する"
      - "ファイル構成 (上限 6): SKILL.md と、上記 3 ファイルと、references/qg4-and-closing-steps.md (QG-4 の合否契約。例外手順として残す) と references/close-acceptance-evidence.md (終了判定記録のスキーマ)。統合する 13 ファイルと統合先: references/docs-gate-checks.md、references/docs-gate-execution.md、references/final-verification.md は docs-and-design-promotion.md へ、references/epic-wave-final-gates.md は epic-wave-close.md へ、references/pr-merge-and-conflict.md、references/merge-mechanics-details.md、references/step5-issue-close.md、references/step6-sync-and-capture.md、references/cleanup-and-capture.md は SKILL.md へ、references/final-acceptance-evaluation.md、references/qg4-checker-baseline.md、references/issue-resolution-routing.md、references/local-read-and-checkpoint.md は issue-resolution-and-qg4.md へ。references/step6-sync-and-capture.md の 30 行目にある git-worktree の worktree-operations.md の節「remove 前退避ファイル掃除」への節名参照は、参照先の worktree-operations.md はファイル名が維持され、節名も RA-013 が変えないため、SKILL.md へそのまま移す。SKILL.md の参照先表に残す 5 ファイルを参照する行を置く"
      - "同じ変更で更新する参照: agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts の 2148 行目 (references/cleanup-and-capture.md)、traceability/agentdev-workflow-case-close.yaml (統合したファイルの対応を統合先へ移す)、docs/knowledge/long-running-mechanical-step-background-execution.md の 19・36 行目 (references/cleanup-and-capture.md へのパス参照)、agentdev-git-worktree の references/worktree-write-guard-cases.md の 25 行目 (case-close の references/cleanup-and-capture.md STEP-6-1 の「remove 前退避ファイル掃除」への参照。参照元は (j) の統合後に worktree-operations.md へ移る。更新の時点で参照元が worktree-write-guard-cases.md にある場合 ((j) の統合前) はその 25 行目を、worktree-operations.md に移っている場合 ((j) の統合後) はその当該行を、統合先の節名を指すよう同じ変更で更新する)。traceability/distribution-concrete-id-provenance.yaml の 31・34 行目は維持するファイルの対応であるため変えない"
      - "SKILL.md の制御平面 (control-plane) 表の STEP-3-1・STEP-E4-1 と配布依存境界の detector の行は維持する (RA-005)。再マージ禁止 (RA-005) は統合先で 1 行で残す"
      - "現状の測定 (main 6aa2f6270、#4394 の実施前): SKILL.md 9,395 B、references 18 ファイル 136,986 B、計 146,381 B。維持する 5 ファイルと SKILL.md の合計は 48,258 B"
    intent: |
      統合と書き直しを AG-013 の完了条件と AG-015 の基準で行う。docs ゲートと Design 昇格、Epic・Wave のクローズ、Issue 解決と QG-4 の 3 つの判断本文はファイル名を維持した 3 ファイルに集約し、マージ機構と機械手順を SKILL.md に、最終受入の詳細を issue-resolution-and-qg4.md に要点化する。配分は AG-014 のとおりであり、第 1 測定で配分に届かない見込みの場合は AG-013 の停止条件に従う。
    verification_refs: ["TS-013", "TS-014", "TS-015", "TS-016"]
    source_items: ["AG-011", "AG-012", "AG-013", "AG-014", "AG-015", "AG-017"]
  - id: "RA-012"
    concern: "case-run のファイル統合と要点化 (追加単位 (i))"
    responsibility: |
      src/common/skills/agentdev-workflow-case-run/ が所有する。追加単位の子 Issue が、#4392 の完了時点の構成 (main 6aa2f6270) を入力として、統合と書き直しを同じ変更で行う。
    ownership_hints:
      - "ファイル名を維持するファイル (Design が参照): references/capture-boundaries.md (docs/designs/workflows/capture-boundaries.md の 152 行目、docs/designs/commands/case-run/references/agentdev-workflow-orchestration.md の 30 行目。repo-agentdev-integrity/references/gate-levels.md の 59 行目が capture-boundaries-existence ゲートの対象に挙げる)、references/self-healing-and-errors.md (agentdev-workflow-orchestration.md の 31 行目)、references/subagent-protocol.md (同 32 行目)、references/harness-delegation.md (docs/designs/commands/case-run.md の 101 行目、docs/designs/commands/case-run/references/agentdev-case-run-execution-adapter.md の 166 行目)、references/test-scope-selection.md (docs/designs/commands/case-run.md の 208 行目)"
      - "ファイル名を維持するファイル (対象 4 スキル以外のスキルが参照): references/delegation-and-result.md (agentdev-workflow-lifecycle/references/reference-resolution.md の 72 行目)。references/delegation-prompt-construction.md (RA-004 の維持対象。委譲 prompt のテンプレート) もファイル名を維持する (repo-agentdev-integrity/scripts/tests/execution_ident_contract.test.ts の 276 行目と traceability/context-budget.yaml の 24 行目が参照するため、更新は不要である)"
      - "ファイル構成 (上限 8): SKILL.md と上記 7 ファイル。references/single.md (単一 Issue 実行の通常経路。STEP-S1〜S6) は SKILL.md に統合する (AG-006。外部からの名前参照はなく、参照元は case-run 内部と traceability/agentdev-workflow-case-run.yaml の 81・126 行目のみ。docs/reports/ 配下の履歴的な言及は更新しない)。RA-004 が #4392 の完了時点の維持対象とした single.md は、この単位で SKILL.md へ統合する。SKILL.md の 2 つの公開知識節 (「実行担当委譲契約（外部実行アダプター）」「case-run オーケストレーション知識」) の節名は維持する (RA-004、AG-012)。SKILL.md の参照先表に残す 7 ファイルを参照する行を置く (現状の SKILL.md は references/test-scope-selection.md を参照していない)"
      - "統合する残り 26 ファイル (references/ 配下): adversarial-review-insertion.md、case-auto-recovery.md、category-design.md、covers-declaration-cleanup.md、delegation-instruction-discipline.md、delegation-launch.md、delegation-procedure-details.md、distribution-boundary-final-gate.md、execution-boundary-terms.md、execution-procedure-details.md、executor-responsibilities.md、launch-environment.md、launch-failure-recovery.md、recovery-and-step-model.md、report-display.md、result-contract-details.md、result-processing.md、sibling-cross-check.md、stage-return-and-parallel-recovery.md、step-s1-resume.md、step-s2-issue-judgment.md、step-s3-gates.md、step-s3-preparation.md、structured-context-serialization.md、traceability-usage.md、verify-only-closure.md。references/distribution-boundary-final-gate.md の統合先は references/delegation-and-result.md とする。repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts の 224〜230 行目はこのファイルのゲート節 (STEP-S5-1) の存在を固定しており、67・114・229 行目はパスを固定する。節の存在の固定は統合先に STEP-S5-1 の節を同じ名前で置いて満たし、パスの固定は同じ変更でテストを更新する。references/adversarial-review-insertion.md と references/traceability-usage.md への Design の言及はコマンド Design のサイドカーを指し、スキル側のファイルを参照していない"
      - "同じ変更で更新する参照: agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts (34〜56 行目のうち、維持する 3 ファイル harness-delegation.md・test-scope-selection.md・delegation-prompt-construction.md の行以外。case-run の分割先の記述。統合後の構成に合わせて更新し、削除しない)、同 scripts/tests/process-conformance.test.ts (case-run の部分。連結した references の本文への文言の固定を含む。8 行目のヘッダコメントにある「雛形文字数測定」の対応 pin なし表記の残滓 (#4392 の QG-4 から持ち越し) を取り除く)、repo-agentdev-integrity/scripts/tests/traceability_workflow.test.ts (607 行目 references/covers-declaration-cleanup.md、614 行目 references/traceability-usage.md)、repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts (67・114・229 行目 references/distribution-boundary-final-gate.md)、traceability/agentdev-workflow-case-run.yaml、traceability/context-budget.yaml (統合する 19 ファイルのエントリ 19・21・26・28・30・76・78・80・82・84・86・88・90・92・94・98・100・160・164 行目を統合先へ移す)、agentdev-workflow-case-auto の references/reporting-and-handoff.md の 10 行目 (case-run の references/case-auto-recovery.md へのリンク。統合先を指すよう更新する。#4395 と同じファイルを変更するため AG-012 の競合リスク情報に該当。(g) case-auto は (i) の完了後に着手するため (AG-012)、この更新は reporting-and-handoff.md が存在する間に行われる)、references/single.md の 118 行目 (「Windows git 出力のエンコーディング処理」の参照先を agentdev-git-worktree の references/git-common-procedures.md から references/windows-git-procedures.md に修正して SKILL.md へ移す。節名は RA-013 が変えないものとして挙げる)"
      - "持ち越し (#4392 の QG-4): references/self-healing-and-errors.md のデプロイ検証ポーリング表の CI 数値 (60 秒間隔で再確認、最大 10 分間待機) と REQ-125-023 の広い文言との緊張の再分類 (AG-015、TS-016)"
      - "現状の測定 (main 6aa2f6270): SKILL.md 25,162 B、references 34 ファイル 215,981 B、計 241,143 B。維持する 7 ファイルと SKILL.md の合計は 75,855 B"
    intent: |
      単一 Issue 実行の通常経路を SKILL.md に置き、references/ には Design・対象 4 スキル以外のスキルが参照する契約と委譲 prompt のテンプレートの 7 ファイルを残す。書き直しは AG-015 の基準で行い、統合に伴うテストと traceability sidecar の参照を同じ変更で更新する (RA-007)。#4395 が廃止するファイルを参照する部分の更新は #4395 が行い (AG-016)、この単位は自分の統合に伴う同じ 2 テストの更新を自分の変更に含める。配分は AG-014 のとおりであり、第 1 測定で配分に届かない見込みの場合は AG-013 の停止条件に従う。
    verification_refs: ["TS-013", "TS-014", "TS-015", "TS-016", "TS-017"]
    source_items: ["AG-011", "AG-012", "AG-013", "AG-014", "AG-015", "AG-016", "AG-017"]
  - id: "RA-013"
    concern: "git-worktree のファイル統合と要点化 (追加単位 (j))"
    responsibility: |
      src/common/skills/agentdev-git-worktree/ が所有する。追加単位の子 Issue が、#4393 の完了時点の構成 (main 6aa2f6270) を入力として、統合と書き直しを同じ変更で行う。
    ownership_hints:
      - "ファイル名を維持するファイル (AG-014 の規則により維持): references/worktree-operations.md (docs/designs/skills/agentdev-git-worktree.md の 9 行目、agentdev-workflow-case-ready/references/readiness-and-cleanup.md の 57 行目、agentdev-quality-gates/references/qg-4-procedures.md の 34 行目、docs/requirements/REQ-124.md の 28・33 行目、docs/knowledge/ 配下の 6 文書が参照)、references/git-common-procedures.md (docs/designs/commands/case-ready.md の 96 行目、agentdev-issue-management/references/issue-operation-recovery.md の 26 行目、agentdev-workflow-case-ready/references/readiness-and-cleanup.md の 45・46 行目、同 references/cross-dependency-and-cleanup-details.md の 42 行目、docs/knowledge/git-noninteractive-auth.md の 11・32・47・58 行目)"
      - "名前を変えない節と行 (worktree-operations.md): 分岐表の行のラベル「main root 実体 + --root 指定による読取系 checker 実行手順」(agentdev-quality-gates の qg-4-procedures.md の 34 行目、docs/knowledge/windows-checker-msys-path-argument.md の 36 行目がこの名前で参照)、節名「退避ファイルの統一配置」(docs/knowledge/temp-file-debug-residue-cleanup-criteria.md の 22・44 行目)、「標準手段」(docs/knowledge/windows-git-bash-inline-content-corruption.md の 42 行目)、「git 操作の前置確認」の「commit 前の current branch 確認」(agentdev-workflow-case-ready の readiness-and-cleanup.md の 57 行目がこの名前で参照。本文は worktree-standard-operations.md から統合する)、「remove 前退避ファイル掃除」(agentdev-workflow-case-close の step6-sync-and-capture.md の 30 行目がこの節名で参照。本文は worktree-cleanup-procedures.md の 29 行目から統合する)。これらの節の本文は worktree-operations.md に置く"
      - "名前を変えない行 (git-common-procedures.md): 分岐表の行のラベル「2. ドメイン状態永続化」(agentdev-issue-management の issue-operation-recovery.md の 26 行目、docs/knowledge/git-noninteractive-auth.md の 11・32・58 行目がこの名前で参照)"
      - "名前を変えない節 (windows-git-procedures.md): 節名「Windows git 出力のエンコーディング処理」(同ファイルの 27 行目。RA-012 の修正後に agentdev-workflow-case-run の SKILL.md が節名で参照する)"
      - "ファイル名を維持するファイル (TS-008・RA-006 により維持): SKILL.md の参照先表が挙げる references/worktree-stash-procedures.md、references/worktree-bun-test-environment.md、references/windows-git-procedures.md と、references/worktree-remove-fallbacks.md (REQ-018-009 の掃除手順を手順本文ごと維持する。RA-006)"
      - "ファイル構成 (上限 7): SKILL.md と上記 6 ファイル。SKILL.md の参照先表に references/worktree-remove-fallbacks.md を参照する行を加える (現状の SKILL.md は参照していない)。統合する 12 ファイル (references/ 配下): git-commit-staging-procedures.md、git-conflict-procedures.md、git-sync-procedures.md、git-sync-risk-procedures.md、worktree-bun-test-dependency-rules.md、worktree-checker-execution.md、worktree-cleanup-procedures.md、worktree-conflict-procedures.md、worktree-standard-operations.md、worktree-verification-environment.md、worktree-write-guard-cases.md、worktree-write-guard.md。統合先の既定は worktree-operations.md (作成・削除・write guard・検証環境・標準運用・git 操作の前置確認・checker 実行手順)、git-common-procedures.md (commit・sync・conflict)、worktree-bun-test-environment.md (bun test の依存規則) とする"
      - "同じ変更で更新する参照: traceability/agentdev-git-worktree.yaml (統合したファイルの対応を統合先へ移す)、docs/knowledge/temp-file-debug-residue-cleanup-criteria.md の 39 行目 (worktree-operations.md への行番号参照。統合で行番号が変わるため同じ変更で更新する) と docs/knowledge/windows-checker-msys-path-argument.md の 36 行目 (節名に加えて「手順 3」を参照。統合で手順番号が変わる場合は同じ変更で更新する)。Design、対象 4 スキル以外のスキル、docs/knowledge/ からの名前・節名での参照は維持するファイルを指すため変わらない。references/worktree-write-guard-cases.md の 25 行目にある case-close の references/cleanup-and-capture.md への参照は、統合先の worktree-operations.md に移し、参照先の更新は (h) が行う (RA-011)。25 行目を移す時点で (h) の更新が済んでいる場合はその参照先を引き継ぐ"
      - "現状の測定 (main 6aa2f6270): SKILL.md 3,764 B、references 18 ファイル 96,350 B、計 100,114 B。維持する 6 ファイルと SKILL.md の合計は 31,864 B"
    intent: |
      ADF 固有のパス・ブランチ規約と安全境界を維持したまま、手順を 6 ファイルに集約して要点だけの構成へ書き直す (AG-005、RA-006 の意図を引き継ぐ)。リトライの待機秒数等の実行制御の数値は本文に置かない (RA-006)。SKILL.md から参照される references ファイルのファイル名は変えない。配分は AG-014 のとおりであり、第 1 測定で配分に届かない見込みの場合は AG-013 の停止条件に従う。
    verification_refs: ["TS-013", "TS-014", "TS-015", "TS-016"]
    source_items: ["AG-011", "AG-012", "AG-013", "AG-014", "AG-015", "AG-017"]

  - id: "RA-014"
    concern: "REQ-125-024 の到達目標の改定"
    responsibility: |
      Definition 保存内部責務 (case-revise の設計修正 PR、agentdev-req-file-manager の UPDATE) が docs/requirements/REQ-125.md の REQ-125-024 行を ACT-REQ-001 の内容で更新する。
    ownership_hints:
      - "docs/requirements/REQ-125.md（要件テーブルの REQ-125-024 行と frontmatter の updated）"
    intent: |
      一回限りの到達目標の合計上限を 150 KB (153,600 B) から 180 KB (184,320 B) へ、削減率を約 75% 以上から約 70% 以上へ改定する。行のそれ以外の部分と REQ-125-023 は変えない。Decision・Design・traceability は変更しない。恒久の数値上限ゲートと checker は新設しない (DEC-080)。
    verification_refs: ["TS-025"]
    source_items: ["AG-020"]
  - id: "RA-015"
    concern: "Wave 3 の 2 本 (#4400・#4401) の再開"
    responsibility: |
      実行担当 (case-run) が #4400・#4401 を再開する。#4400 は origin/feature/issue-4400 (a5e0013ad) を、#4401 は WIP commit 034f985a7 を土台にする。親 (case-auto) は再合意の反映後に #4400・#4401 を再投入する。
    ownership_hints:
      - ".worktrees/4400-feature (branch feature/issue-4400)"
      - ".worktrees/4401-feature (branch feature/issue-4401)"
      - "src/common/skills/agentdev-workflow-case-auto/、src/common/skills/agentdev-workflow-case-close/"
    intent: |
      新しい配分 (case-auto 28,000 B、case-close 40,000 B) を適用する。#4401 は利用者判断により追加の圧縮は不要とし (現状 38,293 B)、未実施の sidecar 更新、テスト参照の同期、docs/knowledge と worktree-operations.md の参照更新、検証一式へ進める。#4400 は 26,701 B が配分以下であるため追加の圧縮を要しない (req-define の導出) ため、PR 作成とクローズへ進める。RA-010・RA-011 のファイル構成と、各子 Issue の完了条件の (1)(4)(6)(7) は変えない。
    verification_refs: ["TS-019", "TS-020", "TS-021", "TS-024"]
    source_items: ["AG-019", "AG-022", "AG-023"]
  - id: "RA-016"
    concern: "Case 関連 Issue の本文の更新、後続課題の intake 登録"
    responsibility: |
      case-revise と case-ready が Root Case #4389 と #4396 の本文、#4400・#4401 のタイトルと本文を更新する。後続課題 2 件は、req-define の会話内で利用者の指示により起動された会話経由の intake capture が .agentdev/backlog/intake/inbox/ へ保存する (Git への保存は intake capture の呼出元の責務。AG-024)。
    ownership_hints:
      - "Root Case #4389、#4396 の本文と #4400、#4401 のタイトルと本文"
      - ".agentdev/backlog/intake/inbox/"
    intent: |
      Issue の上限と配分の数値を REQ-125-024 の改定後の値と揃え、#4400 の完了条件 (5) に main 既存起因の型エラーの除外を明記する。#4400・#4401 のタイトルのバイト数も同期する。後続課題 2 件を Phase 3b-1 完了後の検討項目として記録し、Epic の実行構成には含めない。
    verification_refs: ["TS-022", "TS-023"]
    source_items: ["AG-021", "AG-024"]

review_dispositions:
  - id: "RD-001"
    source_ru: "RU-0343"
    source_item: "目的"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      目的と到達目標を AG-001 として保持した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "目的"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-002"
    source_ru: "RU-0343"
    source_item: "背景・問題"
    disposition: "covered"
    reason_code: "baseline_reconfirmed"
    reason: |
      現在の main で再測し、4 スキルの Markdown が 92 ファイル・606.5 KiB で RU の基準値と算術一致することを確認した（CR-002）。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "背景・問題"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-003"
    source_ru: "RU-0343"
    source_item: "対象 1. ハーネス・CLI への実行制御の全面移譲"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      削除対象とコード側吸収を AG-002 として保持した。上限値の帰属（ADF の Design と投入制御の Script へ移譲、DEC-075 温存）、一括起動ブロック禁止・逐次フォールバック禁止の 1 行残存、stage 1・2・4 の起動方法、REQ-125 実装本文の 1 行残存、pr_merge 再試行の 2 系化は利用者が 2026-12-08 に確定し、AG-002、CR-001、CR-006〜CR-009、ACT-DESIGN-001〜004、ACT-DESIGN-008、ACT-DESIGN-016、ACT-DESIGN-020、RA-001〜RA-004 に反映した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "対象"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-004"
    source_ru: "RU-0343"
    source_item: "対象 2. 4 スキル本文・references/ の抜本スリム化と構造再編"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      空参照削除、稀事象パッチの仕分け、横断重複の削除、連番機械分割の廃止を AG-003〜AG-006 として保持した。adversarial-review 共通手続の移設先は agentdev-adversarial-review 配下（共通部のみ。case-run 固有部は case-run に残す）とし、呼出元の修正を req-define 3 箇所、case-open 2 箇所と traceability sidecar に限ることを利用者が 2026-12-08 に確定し、AG-005、CR-010、RA-009、TS-005、TS-008 に反映した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "対象"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-005"
    source_ru: "RU-0343"
    source_item: "対象 3. 関連テスト・投影・docs/・traceability/ の同期"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      AG-007 として保持し、RA-007 に実現責務を記録した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "対象"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-006"
    source_ru: "RU-0343"
    source_item: "対象外"
    disposition: "covered"
    reason_code: "out_of_scope_recorded"
    reason: |
      Phase 3b-2・Phase 4 の対象、安全境界契約の撤廃、数値上限ゲートの新設を AG-008 として対象外に保持した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "対象外"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-007"
    source_ru: "RU-0343"
    source_item: "正規所有者とアンカー"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      正規所有者を AG-009 と RA-001〜RA-009 の ownership_hints に保持した。確認基準のコミットは現在の main で再測済み（CR-002）。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "正規所有者とアンカー"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-008"
    source_ru: "RU-0343"
    source_item: "依存関係"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      前提と後続を AG-009 に保持し、case_open_hints に分割の参考情報を記録した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "依存関係"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-009"
    source_ru: "RU-0343"
    source_item: "要件化の方向"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      後方互換性の非維持、配布物ゼロ汚染、数値上限ゲートの非新設を AG-009 として保持した。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "要件化の方向"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-010"
    source_ru: "RU-0343"
    source_item: "決定的受け入れ条件"
    disposition: "covered"
    reason_code: "agreed"
    reason: |
      5 条件を AG-010 として保持し、TS-001〜TS-011 で検証方法を定めた。条件 1 の合計 150 KB 以下・25 ファイル以下は堅持し、各 Wave の完了時点でのスキルごとの測定、最終 Wave の前の残量報告、追加 Wave 要時の再相談を AG-001、TS-001、RA-008 に反映した（利用者判断 2026-12-08。CR-011）。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "決定的受け入れ条件"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-011"
    source_ru: "RU-0343"
    source_item: "Source Summary"
    disposition: "not_applicable"
    reason_code: "informational"
    reason: |
      合意の背景説明であり、追加の合意項目を含まない。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "Source Summary"
      checked_at_commit: null
    related_removed_items: []
  - id: "RD-012"
    source_ru: "RU-0343"
    source_item: "承認情報"
    disposition: "not_applicable"
    reason_code: "metadata"
    reason: |
      承認記録のメタデータであり、要件内容ではない。
    evidence:
      path: ".agentdev/backlog/req-units/RU-0343.md"
      section: "承認情報"
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
  - target_file: "C:/Users/ogatay/work/agent-dev-flow/docs/requirements/REQ-125.md"
    target_content_sha256: "c0b62c37793101546e5116e91f5779e8b84eefdb371afb608ac1b09595d8fd22"
    check_scope:
      heading: "## 要件"
      start_line: 12
      end_line: 38
    execution_conditions:
      operation: "replace"
      old_text_sha256: "6e91cb3d45fbf44631aa26eccef3187f5c6b0f4301933822cac6872c41e95ab9"
      new_text_sha256: "171aae1e92c0d69d4599894e9e43c333d8fff3cc3435eb21e8acf28eb90f0c0f"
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
    executed_at: "2026-12-08T11:54:00.503Z"

case_open_hints:
  epic_needed: true
  decomposition: |
    Root Case #4389 は既存であり、この再合意で新たな Epic、Root Case、子 Issue は作らない。実現面の変更は 10 単位のままである (AG-011)。実行構成 (Wave、前提) は変えない。
    REQ-125-024 の 1 行の改定を伴うため、反映は case-revise から case-ready の例外経路で行う。case-revise が設計修正 PR を作成する (差分は docs/requirements/REQ-125.md のみ。ACT-REQ-001、OU-013)。Decision・Design・traceability の変更はない。case-revise と case-ready が Root Case と #4396 の本文、#4400・#4401 のタイトルと本文を AG-021 のとおりに更新する。
    再開の手順 (停止集約報告 Root Case #4389 コメント 7514450782 の再開手順と、利用者判断の記録コメント 7515734972 の進め方による): (1) case-revise で再合意内容を受入確認し、設計修正 PR を作成する。(2) case-ready で execution contract を再確定する。(3) 以降の case-auto の再開手順で reflect.ts reset により #4400・#4401 を blocked から pending へ戻し、既存の worktree と枝を再利用して Wave 3 を再投入する (AG-022)。状態の書き込みは agentdev-epic-tracker の単一書き手の規約に従う。(4) 以後は Wave 3 の各子 Issue の PR 作成とクローズ、Wave 3 の取りまとめ (実行構成表の #4400・#4401 の completed)、Wave 4 の #4396 (受入測定 5 条件)、Epic のクローズの順に進む。
    後続課題 2 件の intake への記録は、req-define の会話内で利用者の指示により起動された会話経由の intake capture で行う (AG-024)。Epic の実行構成には含めない。
  wave_hints:
    - wave: 1
      units: ["#4391 (a)、#4392 (b)、#4393 (d) (完了済み)"]
      rationale: "既存のとおり。"
    - wave: 2
      units: ["#4394 (c)、#4395 (e)、(i) case-run、(j) git-worktree"]
      rationale: "各子 Issue の前提列 DAG における最長経路深さが 2 であるため (AG-012)。"
    - wave: 3
      units: ["(g) case-auto、(h) case-close"]
      rationale: "前提 (#4395・(i) case-run、#4394) が Wave 2 にあるため、最長経路深さは 3 である (AG-012)。"
    - wave: 4
      units: ["#4396 (f)"]
      rationale: "前提に追加単位 4 本を含む 9 本が完了したあとに受入測定を行うため (AG-012)。#4396 のタイトルの Wave 番号を 4 へ同期する。"
```

# summary

Root Case #4389 (RU-0343、Phase 3b-1) の再合意 (2026-12-08 20:34) の定義案。Wave 3 の 2 本 (#4400 case-auto、#4401 case-close) がスキル別の配分に届かず AG-013 により停止したこと (停止集約報告は Root Case #4389 コメント 7514450782) への対処として、利用者が確定した判断 (正規の記録は Root Case #4389 コメント 7515734972) を Definition と完了条件へ反映する。案 1 (スキル別配分の引き上げ・AG-014 の再合意) と案 3 (合計上限の引き上げ・REQ-125-024 の改定) を採用し、案 2 と案 4 は実施しない。

確定内容のうち AG-001〜AG-017、CR-001〜CR-014、OU-001〜OU-012、RA-001〜RA-007・RA-009〜RA-013、TS-002〜TS-011・TS-013〜TS-014・TS-016〜TS-017、RD-001〜RD-012 は、前回の再合意の定義案 (commit 37001e6ab の .agentdev/drafts/req-draft-phase3b1-reagreement-additional-units.md) から機械的に抽出した (意味は変わっていない)。TS-001・TS-012・TS-015・TS-018・RA-008 は今回の改定 (上限と配分の値、#4396 の受入条件 1 の値、REQ-125-024 行の変更) に合わせて更新した。AG-001・AG-010・AG-011・AG-014・AG-017 と CR-011・CR-012 の本文に残る旧い値 (150 KB、153,600 B、15,000 B、25,000 B、REQ の変更なし) は AG-018〜AG-020 により置き換わる (前回の再合意の AG-017 が AG-001〜AG-010 の一部を置き換えたのと同じ方式である。置き換わる語句は AG-021 の冒頭に列挙した)。RD-001〜RD-012 は初回の RU-0343 の採否判断の記録であり、当時の文言のまま再掲載した。

新規に定めたのは AG-018〜AG-024、CR-015〜CR-020、RA-014〜RA-016、TS-019〜TS-025、OU-013、ACT-REQ-001 である。このうち利用者の明示判断に基づくものは AG-018〜AG-024 の本体 (選択、配分と上限の値、反映の経路、再開時の保全と進め方、申告事項 3 件の扱い、後続課題 2 件の intake 登録) と CR-015〜CR-017・CR-019 の解決の方向である。それ以外 (Root Case と子 Issue の各箇所の置換文言、#4400 の完了条件 (5) の除外の文言、同じ値を持つ正規文書の洗い出しと同期の方法、識別子の採番、検証方法、#4400 の追加の圧縮が要らないことの判断、intake 登録の実行者と時点) は req-define が実態から定めたものであり、各項目に根拠を記した。

測定と確認 (2026-12-08、main a4e75097b)。基線 (01cd074ed) は 92 ファイル / 621,080 B。#4400 は a5e0013ad で 4 ファイル / 26,701 B、#4401 は 034f985a7 で 6 ファイル / 38,293 B、case-run は 8 / 69,056 B、git-worktree は 7 / 39,971 B。4 スキルの合計は 25 ファイル / 174,021 B (基線から 72.0% の削減) であり、改定後の上限 184,320 B (基線から 70.3% の削減に相当) に収まる。配分の合計は 178,000 B である。同じ値を持つ正規文書は docs/requirements/REQ-125.md の REQ-125-024 行の 1 行のみであり (CR-018)、assemble-draft-section.ts のドライランで置換が 1 行のみに当たることを確認した (assembly_evidence)。case-auto scripts の typecheck は main で records-report.test.ts 262 行目の TS2345 の 1 件のみ、case-close scripts の typecheck は main でエラー 0 である。

STEP-8 の adversarial-review を読取専用の Reviewer 2 系統 (A: 確定事項への忠実性と権限範囲、B: 数値・参照・スキーマ形状・下流工程での実行可能性) で実施した (2026-12-08)。blocker 2 件 (持ち越しの TS-018 と TS-012 が、今回の REQ-125-024 の改定と #4396 の受入条件 1 の変更を不合格として戻す指示のまま残っていたこと) を含む指摘を受理し、TS-012・TS-018 を改定し、置換宣言の対象に CR-011・CR-012・AG-017 の残部を加え、TS-025 を新設した。AG-024 に記録にない範囲除外を加えていた点は、除外を削除して利用者の原文どおりに戻した。第 2 回 (収束監査) では、両系統が第 1 回の指摘の解消を確認し、新たに指摘した 4 件 (AG-021 (1) の改定注記に残る旧上限の値が TS-023 の 0 件基準と衝突する点、TS-022 に評価時点がない点、TS-021 の合格条件が利用者判断 (追加の圧縮は不要) より広い点、typecheck の除外対象を base の main で 1 件のみとさせていた点) と intake 登録の経路の記述 (req-define の workflow の手順ではなく、会話経由の intake capture によること) を修正した。利用者判断を要する未解決の指摘は残っていない。

保存対象は ACT-REQ-001 (REQ-125-024 の 1 行の update) のみであり、Decision・Design の保存対象はない。operation_units は OU-001〜OU-012 (適用済み) と OU-013 (今回の update) を記録する。
