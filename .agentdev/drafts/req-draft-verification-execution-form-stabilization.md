---
draft_type: req_draft
topic_slug: verification-execution-form-stabilization
status: saved
created_at: "2026-12-25T05:10:00+09:00"
source_rus:
  - RU-0355
agentdev_handoff: true
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）。workflow_route の派生値は保存せず、Definition 構成から各コマンドが導出する
work_type: feature

# scale: standard / large（全 work_type で設定可）
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: |-
  検証実行形態の安定化（RU-0355）。bun test のテスト単位の timeout と検証の実行形態（並列・実行順・起動パス・走査対象）が契約として未整備なため、負荷や実行順で無関係 fail・zero-targets 終了 1・既存 fail の取り扱いの曖昧さが反復していた。子プロセスを起動する試験ファイル（追跡済みの *.test.ts のうち子プロセスを起動する呼び出しを直接含む 38 ファイル）のうち、実測で時間のかかる試験（junit の reporter で測った試験単位の時間が 1 秒以上）と、その準備・後片付けのライフサイクルのフックに限ってテスト単位の timeout を明示指定し（REQ-060-008）、全試験への一律の指定はしない。2026-12-25 の main c2d192374 の実測では 1 秒以上の試験は 53 件（8 ファイル）であり、9 件と選択した試験のスコープのフック 8 件が明示指定を持たない。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合だけ単独で再実行した結果で判定する。同時に動いた事実だけでは原因とみなさず、原因が分からない失敗を後の合格で取り消さない。QG-4 最終受け入れでは同一の実行内で重い検証を並行して起動せず、独立した軽い検証は並列のまま実施する。この規定は Design と手順にのみ記載し、REQ 行は追加しない。失敗を含む検証証跡には失敗全件のテスト名と失敗メッセージを読み取り可能な形で含め、失敗明細を省略する出力を由来分類の根拠にしない。QG-4 分割① の起動対象を tests を保持する原本のパスへ修正する。配布依存境界 checker の CLI は検査対象 root を --root で明示指定することを必須とし、引数解析を標準 API へ移行して定義していないフラグと位置引数を検査エラーとして停止する。対象 0 件を無効実行として報告する。ocenv.test.ts の 13 件の失敗は PATH 上の bash の解決先による文書化済み前提の違反、case-auto-preparation-isolated.ts の失敗は #4332 が fixture から 1 件を除いた後に期待値が追随しなかった不整合であることを実測と Git 履歴で確定して整理する。既存統制を変更する項目には、目的と仮説、対象範囲、維持条件、問題発生時の処置を Case の記録へ残す（DEC-067）。ホスト接続領域の横断構造試験の相対 import の盲点、commands_e2e.test.ts の死に分岐、型検査経路に組み込まれていない 3 skill（agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution）の scripts を補強する。検知機構を新設する場合の配置と、工程の順序を完了条件に含める場合の条件の選び方を Design へ反映する。Decision は新設しない。RU-0357 が所有する git cherry 判定基準と worktree 操作文書の記述、textlint の手順、リポジトリに実体のない validateRelativePath の試験、型検査 script を持つ全 package の自動組込みは対象外とする。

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
  content: |-
    子プロセスの起動、実 Git 操作など、テスト単位の既定 timeout（bun test のテスト単位の既定値 5000 ms）を超え得る試験のうち、実測で時間のかかる試験と、その試験の準備・後片付けのライフサイクルのフック（beforeAll、beforeEach、afterAll、afterEach）には、実測分布に基づくテスト単位の timeout を明示指定する（REQ-060-008）。全試験への一律の指定はしない。既定の 5000 ms は速い試験の恒常的な遅延化を検出する手段であり、明示指定は既定 timeout に達し得る試験に限る。この限定は利用者の指示による（監督が伝達。2026-12-25）。
    対象は機械的に定める。対象の範囲は、追跡済みの *.test.ts のうち、子プロセスを起動する呼び出し（spawnSync、Bun.spawn(、execFileSync、execSync、execFile(、Bun.$、node:child_process の exec の import 宣言）を直接含む試験ファイルとする。そのうち、bun test 実行形態契約の正規形（3 cwd 分割を直列に実行）を junit の reporter 付きで実行したときの試験単位の時間が 1 秒以上の試験と、その試験のスコープ（選択した試験を含む describe ブロックとその外側のブロック、およびファイルの最上位）で呼ばれるライフサイクルのフックを選択する。junit は成功したフックの所要時間を別の項目として出さないため、フックは試験の実測では選ばず、選択した試験とのスコープの関係で選ぶ。exec( は RegExp.prototype.exec と区別できないため、抽出語には呼出しの形を使わない。execFile( と node:child_process の exec の import 宣言を抽出語に加えても 2026-12-25 の main c2d192374 では対象ファイルは増えない。抽出結果と選択に使った実測結果は検証記録へ残す。実施時に同じ採取で選択し直す。
    閾値の 1 秒は、既定の 5000 ms の 5 分の 1 であり、これより速い試験は所要時間が 5 倍以上にならない限り既定 timeout に達しない。出典に記録された打ち切り（targeted docs guard の実行後に accept_definition_checks_git.test.ts が 5.95 秒、6.89 秒、8.44 秒で打ち切られた事象）は、同じ試験ファイルを単独で実行したときのテスト単位の最長（1.81 秒）の 3.3 倍から 4.7 倍の所要時間で起きている。先に測定した 6 試験ファイルでは、テスト単位の最長は単独実行で 1.84 秒、7 つの bun test プロセスを並行させた場合で 2.31 秒であり、いずれも fail はなかった。閾値を 0.5 秒にすると選択は 99 件（15 ファイル）に増え、10 倍の遅延まで耐える指定になる。このため 1 秒を採る。targeted docs guard の実行後にこの試験が 5 秒で打ち切られる事象は、明示指定のない試験が負荷下で既定 timeout を超えた事象として扱う。負荷と実行順が所要時間を影響させたこと自体は未検証であり、実証済みとして扱わない。
    2026-12-25 の main c2d192374 で、分割②（bun test ./src/）と分割③（bun test ./.opencode/plugins/ ./scripts/）をリポジトリルートから直列に実行した実測（bun 1.3.6、junit の reporter 付き）では、対象ファイルは 38 ファイル、その試験は 754 件（fail 0 件、skip 0 件）であった。試験単位の時間は 0.5 秒未満が 655 件、0.5 秒以上 1 秒未満が 46 件、1 秒以上が 53 件（2 秒以上 39 件、5 秒以上 6 件）であり、1 秒以上の試験は 8 ファイルにあった。分割① の対象は分割② に含まれる。1 秒以上の 53 件のうち 9 件が明示指定を持たず、残る 44 件は明示値を持つ（抽出規則で宣言を特定できなかった 1 件は、launcher.test.ts の it_ps1 による呼出しであり、ソースの読み取りで 60000 の明示値を確認した）。選択した試験のスコープで呼ばれるライフサイクルのフックは 9 件で、8 件が明示指定を持たない。
    明示指定を持たない試験とフックは次の 7 ファイルにある。scripts/self/release/scripts-behavior.test.ts の試験 2 件（1.05 秒、1.16 秒）。case-ready の accept_definition_checks_git.test.ts の試験 3 件（1.17 秒、1.38 秒、1.73 秒。この試験ファイルはテスト単位の timeout を明示指定しておらず、起動する git の子プロセスにも timeout を指定しない）と afterEach の 1 件。repo-agentdev-integrity の case_run_scripts_typecheck.test.ts の試験 1 件（1.03 秒）、local_package_typecheck.test.ts の試験 1 件（1.19 秒）、traceability_diff_and_policy.test.ts の試験 1 件（1.41 秒）とフック 5 件。trusted-distribution-gate の launcher.test.ts の afterAll の 1 件。tools/agentdev-gh/local の runner-local.test.ts の試験 1 件（1.14 秒）と afterAll の 1 件。残る 1 ファイル（case-run の run-gate.test.ts）の選択した試験は既に明示値を持つ。
    選択した試験のスコープの外で子プロセスを起動するフックは、trusted-distribution-gate の git-blob-reader.test.ts の beforeAll の 1 件である。このファイルを単独で実行した所要時間は 1.80 秒、試験単位の時間の合計は 1.27 秒であり、差分（0.53 秒）は bun の起動等を含む。選択した試験のスコープの外であるため選択しない。差分は小さく、時間のかかる準備にも当たらない。
    明示指定の形式は、test または it の呼出し（これらに束縛した別名の呼出しと test.each 等の連鎖した呼出しを含む）では数値の末尾引数または options の timeout、ライフサイクルのフックの呼出しでは数値の末尾引数とする。フックの timeout は bun 1.3.6 で末尾の数値引数で指定でき、指定がない場合は既定の 5000 ms で打ち切られることを確認した。試験が起動する子プロセスに timeout を指定する試験では、テスト単位の timeout は子プロセスの timeout を上回る値とする。値は 30〜60 秒を起点とし、既に明示値を持つ試験はその値を維持する。
    実 Git 操作の試験を模擬へ置き換えることは選択しない。実 Git 操作の試験は git の振る舞いとの実際の相互作用を検証する手段であり、別手段への変更は同等以上の観測能力の立証を要求する（REQ-032-037）。最小の変更は timeout の明示指定である。この判断は既存契約から確定できるため、利用者への質問とはしない。
    fail は最初の失敗を記録する。失敗メッセージから、原因がテスト単位の timeout での打ち切り、または競合（Windows の共有違反 EBUSY、ENOTEMPTY 等）であると確認できた場合に限って、単独で再実行し、その結果で判定する。確認の根拠（最初の失敗のテスト名と失敗メッセージ、単独再実行の結果と実測時間）を検証記録へ残す。再実行でも fail となる場合は通常の由来分類（変更由来、pre-existing、実行形態由来、不明）で確定する。変更が当該試験の所要時間に影響し得る場合は、main と PR head の同条件実行による再現確認を含む通常の由来分類で確定する。明示指定後の実測時間を変更前の実測値と比較し、明確な増加があれば変更起因の遅延として通常の由来分類で扱う。同時に動いた事実だけでは原因とみなさない。原因を確認できない fail は、後の合格で取り消さない。REQ-007-016 が定める実行形態由来（起動 cwd、ランナー、パス指定形式）の定義は変更しない。新規の分類は設けない。
    timeout 値の設定基準（対象となる試験、子プロセスの timeout との層関係、実測分布に基づく値、打ち切られた場合の扱い）は bun test 実行形態契約が所有する（ACT-DESIGN-001、ACT-DESIGN-009）。選択した試験とフックへの明示指定と、targeted docs guard の直後に実行される試験 gate の遅延要因の調査は実現面の変更として引き継ぐ（RA-001、RA-002）。
    既定 timeout の値の変更、bunfig.toml による既定値の置換、正規コマンドへの --timeout の付加は選択しない。既定の 5000 ms は明示指定しない試験の恒常的な遅延化を検出する手段であり、実行形態全体の既定値を緩めることは検出感度を一様に緩める。明示指定は試験側で行い、実行形態を変えない。
    この項目は既存統制（テスト単位の既定 timeout への依存）の変更である。維持条件は、選択した試験と選択したスコープのフックがテスト単位の timeout を明示指定し、その値が実測分布に基づいて設定されていることである。問題発生時の処置は、明示指定した timeout での fail を通常の由来分類で扱い、値の変更を実測に基づいて個別に行うこと、および実測で 1 秒以上となった試験とそのスコープのフックを選択に加えることである。期待する効果（既定 timeout での打ち切りによる由来不明の fail の消滅）は未測定であり、実証済みとして扱わない（DEC-067）。
- id: AG-002
  content: |-
    QG-4 最終受け入れでは、同一の実行内で bun test フル suite、全量整合性チェック、型検査など多数のプロセスを起動する重い検証を並行して起動しない。同一の実行とは、QG-4 の 1 回の合格判定のために同じワークツリーで実行する検証の全体を指し、実行者（orchestrator、委譲サブエージェント）や起動タイミングが異なることで別の実行として扱わない。重い検証とは、bun test の実行、全量整合性チェック、型検査一式、push 前検証（検証エンジンのテストスイートを含む）、複数エージェントによる並行検証を指し、単一の checker の実行は含まない。QG-4 の手順が定める必須の独立検証は省略せず、重い検証に該当しない独立した軽い検証（単一の checker の実行など）は並列のまま実施する。直列化のための排他制御の機構は新設しない。
    同一の実行内で重い検証を並行して起動した事実があり、fail があった場合も、fail は AG-001 の扱い（最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行した結果で判定する）による。同時に動いた事実だけでは原因とみなさず、原因を確認できない fail は後の合格で取り消さない。並行して起動した重い検証の有無は、既存の実行記録（起動コマンドと環境ラベルの記録）へ残す。この記録は原因の確認の手がかりとし、fail の扱いを並行の有無で変えない。REQ-007-016 の文言は変更しない。
    この規定の根拠は仮説である。2026-12-25 の main c2d192374 で、7 つの bun test プロセスを並行させても fail は再現しなかった。出典に記録された打ち切りは他のエージェントの負荷下で発生しており、同一実行内の直列化だけでは制御できない。残る根拠は、重い検査が fixture を走査する際の Windows の共有違反（EBUSY、ENOTEMPTY）系の競合である。効果を実証済みとして扱わず、導入の仮説と再評価条件を Case の記録へ残す（DEC-067）。
    維持条件は、重い検証を並行させずに実行した QG-4 のフル suite が全体実行の timeout（標準 300 秒、上限 600 秒）内に完了し、必須の独立検証が省略されずに実施されることである。問題発生時の処置は、直列化によってフル suite の所要時間が全体実行の timeout の標準値（300 秒）を超える場合に、既存の上限（600 秒）を指定して再実行することである。再評価条件は、上限を指定してもフル suite が全体実行の timeout 内に完了しないこと、または独立検証を別のワークツリーやランナーで並行して実行できる分離が整備されることである。
    3 cwd 分割実行の正規形（分割単位・cwd 規律。REQ-032-040）と、読み取りと検証を担当する書き込み禁止型のサブエージェントによる独立検証（REQ-032-049）は変更しない。出典の学習が挙げる QG-4 独立検証の 4 役割分担（評価統括、checker、トレーサビリティ、bun test）の並列実行は、2026-12-25 の main c2d192374 の配布物と Design には文書化されていない。この規定は並列の構成を新設せず、直列化のための排他制御の機構も新設しない。
    この規定は QG-4 の品質統制側の手順として Design が持ち、実行手順の本文は agentdev-quality-gates 配布 references が持つ（ACT-DESIGN-003、RA-003）。この置き方（手順注記のみとし REQ 行を追加しない）は利用者の回答で確定した（Q1。監督が伝達。2026-12-25）。失敗の扱いは AG-001 のとおりである。
- id: AG-003
  content: |-
    検証に失敗が含まれる場合、検証証跡には失敗全件のテスト名と失敗メッセージを読み取り可能な形で含める。失敗明細を欠く出力（失敗明細を省く出力設定、出力の切り詰め等）で得た結果を、失敗の由来分類の根拠として使わない。失敗明細は保存済みの証跡から読み取る。保存済みの証跡が失敗明細を欠く場合は完全な合格証拠として扱わず（REQ-007-015）、失敗明細を含む出力が得られる実行形態で再実行してから由来分類を行う。失敗明細が保存済みの証跡に存在する場合、明細の表示だけを目的に検証を再実行しない（REQ-007-014）。
    出典は環境変数 CI が true の場合に bun test が失敗明細を出さない旨を記す。2026-12-25 に bun 1.3.6 で非 TTY・リダイレクトの出力を、CI を設定しない場合と CI=true の場合で比較し、失敗明細（(fail) の行と error: の明細）に差がないことを確認した。このため特定の環境変数を例に挙げず、失敗明細を欠く出力全般を対象とする。知識文書（docs/knowledge/bun-test-output-accounting-pitfalls.md）の当該記載は、再現する条件を明記できない場合は実測に合わせて訂正する（RA-003）。
    この規定は、失敗全件の由来分類を合格判定の前提とし由来不明を合格の根拠にしない規定（REQ-007-006）、失敗全件の由来分類証跡を合格記録に含める規定（REQ-007-008）、保存出力の欠落を完全な合格証拠として扱わない規定（REQ-007-015）から導ける。REQ 行は追加せず、QG-4 Design と配布 references の手順の本文へ明記する（ACT-DESIGN-004、RA-003）。
    記録先は既存の証跡チャネル（PR 本文の検証差分セクション、SSoT コメント）とし、新しい証跡基盤を追加しない。失敗の恒久台帳や許容リストは新設しない（REQ-103-019。既存の PR 本文検証差分セクションが既知欠陥の登録として機能する）。
- id: AG-004
  content: |-
    QG-4 フル suite 正規形の分割①（integrity suite）の起動対象を、配布投影のパスから、テストファイルを保持する原本のパス（./src/common/skills/repo-agentdev-integrity/scripts/）へ修正する。配布投影は tests を配布対象から除外しているため、投影のパスを指定すると対象 0 件となり、bun test は終了コード 1 で「filters did not match any test files」を返す。2026-12-25 の main c2d192374 で、agentdev-quality-gates 配布 references に記載の起動コマンドは終了コード 1 となり、原本のパスでは 998 件が合格することを確認した。push 前検証（pre-push）とその契約試験は既に原本のパスを使用している。
    修正後は分割① の対象が分割②（./src/）に含まれる。分割① は integrity suite の独立 gate として重複して実行し、和集合の件数突合では分割① を加算しない。この重複と数え方を Design と配布 references へ記載する。この修正は分割単位・cwd 規律を変えない（REQ-032-040）。起動対象のパスの記述は配布 references が本文を持ち（REQ-060-005）、REQ 行を追加せずに実現面の変更として行う（RA-004）。修正にあわせて、分割③の対象が scripts/self 配下（golden による特性化試験、supervisor-bridge の試験を含む）を含むこと、Pester による *.Tests.ps1 は bun test の収集対象外であることを記載する。
    test 件数は変更のたびに増減するため（出典時点の記録 1449 件、2026-12-25 の main では 998 件）、件数を固定値として正規形へ書かない。件数は直前実績との突合（機械受理基準）で扱う。件数の差は、2026-11-30 から 2026-12-21 にかけて integrity suite から削除された試験ファイル（prose-pin 試験の削除、索引類の自動生成機構の除去、advisory 報告水準の廃止等）によるものと推定する。
    bun test の対象指定はディレクトリ指定を既定とし、ファイル単体指定は fail の切り分けと再実行に使う。この規律は bun test 実行形態契約が所有する（ACT-DESIGN-002）。
- id: AG-005
  content: |-
    配布依存境界 checker（check_distribution_boundary）の CLI は、検査対象 root を --root <パス> で明示指定することを必須とする。--root の指定がない場合、--root の値が空文字列の場合、定義していないフラグを含む場合、位置引数を含む場合は、検査を実行せず検査エラー（終了コード 2）で停止する。標準 API は --root= や --root の後に空文字列を置いた形を例外なく空文字列として受理するため、空文字列は必須指定の検証で拒否する。同じオプションの重複は標準 API の既定の挙動のまま扱い、公開仕様として保証しない。--profile の値が不正な場合は現行どおり終了コード 2 で停止する。公開仕様は --root <パス>、--profile <値>、--json とし、標準 API が受理する --root=<パス> 等の形式を公開仕様として保証しない（references/cli-standard-api.md）。引数解析は標準 API（node:util の parseArgs）へ移行し、手書きの解析を残さない。--help は定義せず、定義していないフラグとして扱う。
    現行は root を位置引数（省略時はカレントディレクトリ）で受け取り、--root を定義せず、--root <パス> は値が位置引数へ落ちることで偶然機能し、--root=<パス> は黙って無視される。2026-12-25 の main c2d192374 で、--root=<空ディレクトリ> を指定すると原本リポジトリの 488 ファイルを検査して終了コード 0 となることを確認した。これは検査対象 root の誤解決を検査見逃しとして扱う規定（REQ-031-025）が防ぐべき発生経路である。
    この契約は既存の契約から確定できるため、利用者への質問とはしない。根拠を 2 つに分ける。--root の必須化、位置引数による root 指定の廃止、定義していないフラグの拒否という契約変更の根拠は、検査対象 root の誤解決を検査見逃しとして扱う規定（REQ-031-025）、junction 系 skill scripts を用いる検査の --root 指定の手順（REQ-018-005）、RU-0355 の要求、後方互換の二重形式を残さない原則（AGENTS.md 最上位制約 1）である。
    実装を parseArgs へ移行する根拠は、定義していないオプションと位置引数の拒否を標準 API の既定の挙動で得ることであり、手書きの拒否判定を書かない（AGENTS.md 最上位制約 5、DEC-019 決定1・決定4）。単純な CLI 解析は標準 API 委譲の対象外（REQ-044 の適用範囲）だが、契約変更によって厳密な引数解析が必要になったため移行する。DEC-019 決定3 と REQ-044-003 が既存の外部契約の維持を求めるのは標準 API 移行に伴う変更についてであり、今回の契約変更は移行ではなく前述の要件に根拠を持つため、その適用外とする。移行の実装は、契約変更の対象外の形式（--root <パス> の指定、--profile の値域、--json の出力）について終了コード・stdout・stderr を変えない（変更前後の出力の比較を RA-005 で記録する）。bun 1.3.6 で node:util の parseArgs は定義していないオプションと位置引数を例外として拒否し、--root を定義オプションとして受理することを確認した。
    この項目は既存統制（CLI の引数契約）の変更である。維持条件は、配布物の呼出し箇所がすべて --root を明示し、引数なし、位置引数、定義していないフラグでは検査が始まらないことである。問題発生時の処置は、引数エラーで停止した呼出しの引数を修正して再実行することであり、位置引数や省略時の既定値へ戻すことで対処しないことである。この項目の効果は契約試験で決定的に確認できるため、仮説として扱わない。
    位置引数による root 指定は廃止する。配布物の呼出し箇所（case-run の事前委譲 gate と最終 gate、case-close の最終変更経路 gate）は --root を明示指定する形へ更新する（RA-005）。起動コマンドの全文は checker の README と CLI 冒頭の契約コメントが出典である。
    検査対象が 0 件に解決された場合（zero-targets）は、検査を実施していない無効実行として扱い、違反検出とも合格とも区別して記録する。zero-targets で合格扱いしない規定は Design と実装が既に持ち、報告は 2 形式ある。検査対象の projection が 0 件の場合は adapter-failure として終了コード 1 で報告され、failures の matched は zero-targets:<projection> である。除外規則で全件が除かれた場合は unclassified の検出（category は unclassified-entry）として報告され、matched は [zero-targets:<projection>] である。呼出し側は matched の zero-targets: の部分一致で両形式を無効実行として判別する。zero-targets の警告文が CLI の実際の引数と一致するよう修正する。配布依存境界 Design と checker 実行契約 Design の規定を更新する（ACT-DESIGN-005、ACT-DESIGN-006）。
- id: AG-006
  content: |-
    (1) ocenv.test.ts の 13 件の失敗は、PATH 上の bash の解決先による環境起因である。2026-12-25 の main c2d192374 で、Git Bash が PATH の先頭にある場合は 15 件すべてが合格し、C:\Windows\System32（WSL 起動用の bash.exe）を PATH の先頭に置いた場合は出典と同じ 13 件が失敗することを確認した。ocenv は bash の script であり、試験は PATH 上の bash を使う。橋のガイド（docs/guides/supervisor-credential-bridge.md）は Windows 環境で bash が実行できること（Git Bash / MSYS2 環境を想定）を前提に挙げており、この失敗は文書化済み前提の違反であって試験の欠陥ではない。
    この試験を無条件に恒常 skip しない。試験側で環境前提条件（PATH 上の bash が MSYS 互換であること）を明示的に判定し、前提が満たされる場合は全試験を実行し、満たされない場合は skip 理由に解決した bash と正規整備手段を示して bun:test の正式な skip として表示する。判定は PATH 上の bash の解決先のパスで行い、MSYS 互換でない bash.exe（C:\Windows\System32 配下の WSL 起動用のもの）を試験のために起動しない。skip した試験は検査範囲の記録に未実行として残し、合格の根拠にしない。この扱いは条件付き skip の先行例（launcher.test.ts、local_package_typecheck.test.ts）と、依存未解決を合格として扱わず正式な skip として表示する規定（REQ-113-002、REQ-117-007）から確定できるため、利用者への質問とはしない。ガイドのトラブルシューティングへ、WSL 起動用の bash.exe が先に解決される場合の失敗の症状と対処を追記する（RA-006）。
    この項目は既存統制（ocenv 試験の実行条件）の変更である。維持条件は、橋のガイドが Windows 環境で Git Bash / MSYS2 環境を前提とし続けることである。問題発生時の処置は、前提が変わった場合に判定をガイドに合わせて更新することであり、試験を恒常 skip にしないことである（DEC-067）。この項目の効果は環境前提の判定と skip 理由の表示で決定的に確認できるため、仮説として扱わない。
    (2) case-auto-preparation-isolated.ts の 90 行目の失敗は環境起因ではない。同 script は fixture に 2 件の preparation を定義する一方で、90 行目は 3 件の稼働を期待しており、93 行目（4 つの終了）、121 行目と 122 行目（3 件前提の添字）も同じ前提を持つ。2026-12-25 に 2 回実行し、いずれも約 21 秒（35 秒の停止期限より前）で「2 !== 3」により失敗した。Git 履歴では、作成時の commit (#4234、6adbd5d67) は fixture 3 件と期待値 3 件で整合しており、#4332（6a18aae29）が paths から .agentdev/config/github-route.json を除いた際に期待値の更新が漏れている。製品の不具合ではない。期待値 3 件は REQ-034-049（準備と case-close の重なり）と REQ-034-050（同時実行数と開始間隔）の検証強度を保つため、期待値を減らさず、fixture へ 3 件目の preparation を復元して script が終了コード 0 で完了することを確認する（RA-007）。手動 live 検証 script の既知の失敗を完了判定に含めない規定（REQ-133-008）は変更しない。
    (3) bun test の test.skip は、環境前提条件の明示的な判定と skip 理由の表示を伴う場合に限って使う。無条件の恒常 skip を置かない。この規律は bun test 実行形態契約が所有する（ACT-DESIGN-002）。
- id: AG-007
  content: |-
    (1) ホスト接続領域の横断構造試験（src/senpi/、src/codex/、src/antigravity/ の structure.test.ts）は、相対 import を解決した結果の配置領域で判定する。現行は指定子の文字列に他領域のパスが含まれるかで判定するため、.. で他のホスト接続領域へ抜ける相対 import を検出しない。2026-12-25 の main c2d192374 で senpi の 33 行目から 35 行目と 88 行目から 95 行目の判定を確認した。拘束条件はホスト接続領域の配置契約が既に定めるため、Design と REQ は変更せず、試験の検出を修正する（RA-008）。
    この項目は既存統制（横断構造試験の検出）の変更である。維持条件は、ホスト接続領域の配置契約が変わらないことである。問題発生時の処置は、変更前後の検出結果の比較で誤検出を確認し、許容する集合を配置契約に合わせて修正することである（DEC-067）。この項目の効果は検出結果の前後比較で決定的に確認できるため、仮説として扱わない。
    (2) commands_e2e.test.ts の死に分岐（削除済みの README 見出しを除外条件とする分岐）を取り除く（RA-009）。
    (3) 型検査経路へ組み込まれていない skill の scripts を、case-run scripts と同じ方式（REQ-117-007、REQ-115-001 の構成）で品質検査経路へ組み込む。2026-12-25 の main c2d192374 で、src/common/skills 配下の .ts を持つ scripts のうち、tsconfig.json と package.json のいずれも持たないものは agentdev-decision-file-manager と agentdev-epic-tracker の 2 つ、tsconfig.json のみを持ち package.json を持たず型検査の試験から参照されないものは agentdev-skill-resolution の 1 つであることを確認した。REQ 行は追加しない（種類の異なる既存の型検査の組込みの要件は対象を限定しており、RU の対象は typecheck 設定の追加という実現面の変更であるため）。型検査を品質検査経路へ組み込む試験を追加しても、QG-4 の実行経路・検査対象集合を変えないことの確認条件（REQ-115-003）を維持する。依存が未解決の場合は合格として扱わず、bun:test の正式な skip として表示されるか不合格となる（REQ-117-007 と同じ条件）。対象の一覧を保持する恒久台帳や網羅を検査する新規の gate は新設しない（REQ-103-019）。型検査 script を持つ全 package の自動組込みは新規の目的であり、この変更の対象外とする。この項目は既存統制（型検査の対象の範囲）の変更である。維持条件は、組み込んだ scripts の bun run typecheck が終了コード 0 で完了し、QG-4 の 3 cwd 分割の実行経路・対象ディレクトリが変わらないことである。問題発生時の処置は、型検査が fail となった対象の scripts を修正すること、および依存未解決による skip を合格として扱わないことである（DEC-067）。この項目の効果は bun run typecheck の終了コードで決定的に確認できるため、仮説として扱わない。型検査に必要な依存（typescript、@types/bun）が未解決の作業ツリーでは、試験は skip として表示される。依存整備の手順（QG-4 Design が定める分割② の前の依存パッケージ前置の対象）はこの変更では広げず、case-run scripts と同じ運用の差として申し送る。
    対象とする skill の範囲は利用者の回答で確定した（Q2。監督が伝達。2026-12-25）。型検査を追加するのは agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の 3 skill とし、既存の設定を生かし、残り 17 package へは広げない。agentdev-skill-resolution は既存の tsconfig.json を置き換えず package.json を実追加する（RA-010、TS-007）。
    (4) validateRelativePath の単体試験の追加は採用しない。2026-12-25 の main c2d192374 で、同名の定義をリポジトリ全体から検索し 0 件であった。対象の実体が存在しないため要件化できない。
- id: AG-008
  content: |-
    (1) 検証手順の更新候補のうち、次を配布物の手順へ反映する。いずれも既存の要件（REQ-007-001、REQ-007-002、REQ-007-011、REQ-007-014、REQ-007-015、REQ-019-003）と QG-4 の機械受理基準が要求する事柄、または既存の検知契約に沿う手順であり、REQ 行と Design は追加しない（RA-003、RA-011、RA-012）。
    - run-gate の退避ログの参照は meta.json の stdoutPath と stderrPath が示すパスで行い、ログファイル名からの推測で特定しない。
    - checker 結果の合否は終了コードと ok、結果の内訳（failures を持つ checker は failures、持たない checker は results 等）で判定し、走査件数（scanned）の一致だけを合格の根拠にしない。
    - scripts/self 配下の golden による特性化試験は分割③（./scripts/）に含まれる。単独で確認する場合は bun test ./scripts/self/ を使う。golden の更新は原則として行わない。
    - 廃止した識別子や語の残存確認は、完全一致の再検索に加えて、番号の残骸と述語の語形のクラスも検索対象に含める。
    - 実装を変更する場合は、当該実装を import または値として固定している契約試験を検索し、同一の変更単位で更新する。
    (2) 再検索結果 0 件の PR 本文への記録は REQ-007-001 と REQ-007-002 が既に要求するため、追加の規定は設けない。
    (3) textlint gate の docs 配下への一時的な stage 手順は採用しない。ADF は文章表層品質の共通自動検査機構を持たず（REQ-053-001）、textlint guard は廃止済み（DEC-082 決定1）である。
- id: AG-009
  content: |-
    (1) 工程の順序を完了条件に含める場合は、順序が保証する対象（例: 重い検証の前に依存整備が済んでいること、事前 gate の後に本実装が着手されること）を特定し、その対象が成立していることを検証する条件を選ぶ。順序自体の実施をあとから確認するための恒久管理機構（台帳、承認記録、新規の状態）を作らない。この選び方を完了条件検証項目の記述ガイドラインへ追加する（ACT-DESIGN-008）。配布の test strategy 記述ガイドは、共通の合格条件の運用基準を同ガイドラインへ参照しているため、参照する項目へこの選び方を加える（RA-013）。Issue のテンプレートへ埋め込む要点は追加しない。
    (2) 検知機構（checker、gate、契約試験）を新設すると判断した場合は、既存の Decision が検出時機を定める対象ではそれに従い、それ以外では検知対象が確定した時点以降で最も早い工程の既存 gate の中で検知を安全に実行できる位置に配置する。後段の gate で検出できることを理由に、前段で検出可能な検知を後段へ置かない。本規律は検知機構の新設を求めず、新規 gate を要求しない。新規統制の追加の原則（DEC-001 決定4）、統制追加の前置規律（REQ-103-018、REQ-103-019）、恒常的な機械検査を新設しない規定（REQ-133-003）を変更しない。配布物ゼロ汚染の検出時機を pre-push へ一本化する Decision（DEC-082 決定2）に従属する。この規律を統制追加の前置規律へ追加する（ACT-DESIGN-007）。
    (3) QG-4 における重い検証の並行抑制は AG-002 のとおりである。
- id: AG-010
  content: |-
    Decision は新設せず、承認済みの Decision の記述は変更しない。テスト単位の timeout、重い検証の並行抑制、失敗明細の記録、CLI の引数契約は、既存の REQ（REQ-060、REQ-032、REQ-007、REQ-044、REQ-018）と Design が所有する事柄の具体化であり、運用ルールと実行形態の変更であるため Decision の対象外とする。新規の gate、checker、恒久台帳、許容リスト（baseline）は追加しない。この判断は、既存 REQ・Decision・Design との衝突の確認のため、読み取り専用の相談エージェント (oracle) による確認も行った。
    既存の統制の変更（テスト単位の既定 timeout への依存、QG-4 の実行形態、CLI の引数契約、ocenv 試験の実行条件、横断構造試験の検出、試験の型検査の対象）は、仮説に基づく既存統制変更原則（DEC-067）に従う。目的と仮説、対象範囲、維持条件、問題発生時の処置を各合意項目に明示し、確認した事実と期待する効果を区別する。未測定の効果を実証済みとして扱わない。仮説・根拠・検証結果・撤回条件は既存の Case、Issue、PR または Git 履歴で確認できるようにし、復元には Git 履歴を使う。Case の実施時には、目的と仮説、対象範囲、維持条件、問題発生時の処置を PR 本文へ残す（TS-010）。変更時は利用箇所を直接修正し、移行補助の資産と互換層を残さない。
    work_type は feature、scale は large とする。REQ 1 文書と Design 6 文書にまたがり、実現面の変更の影響ファイル数が 10 ファイルを超えるため large に昇格する。実行単位の分解は case-open が決定し、この draft は分解の参考情報を示す。Issue の階層は case-open が決定する。REQ 行末の (AG-xxx) は、その行を保存した元の RU のドラフトの合意項目を指し、この draft の AG-ID とは別の名前空間である。
    この変更の対象外とし、次のとおり扱う。
    (1) git cherry の判定基準と worktree 操作文書の記述（RU-0357 が所有）。
    (2) targeted docs guard 直後の 5 秒 timeout のうち、gate 実行順序依存の恒久対策と cli.ts --workflow 実行の後続遅延要因の調査はこの変更が担い、RU-0360 は従とする（RU-0360 に重複した規定を持たせない）。
    (3) bun のテスト単位の既定 timeout の値自体の変更、bunfig.toml の新設、正規コマンドへの --timeout の付加（AG-001）、実 Git 操作試験の模擬化、全試験への一律のテスト単位 timeout の指定。
    (4) 手動 live 検証 script の既知の失敗のうち case-auto-preparation-isolated.ts 以外のもの（REQ-133-008 の対象外を維持）。
    (5) 過去の PR や Issue に記録した検証証跡の書き換え。
    (6) Issue のテンプレートへ埋め込む完了条件の記述ガイドの要点の追加。
    (7) 型検査 script を持つ全 skill scripts package の自動組込み。
    (8) QG-4 独立検証の 4 役割分担の Design 化（Q1 の回答で手順注記のみに確定した。AG-002）。
    (9) 共用の CLI 引数契約（cli_utils.ts）を使う他の checker の引数解析の厳格化。check_distribution_boundary_cli.ts のみを対象とし、他の checker の受理・拒否挙動は現行のままとする。
    既存の要件行の意味を変更しないため、design 対応事前確認（coverage --req）の対象となる既存行はない。変更の完了後、3 cwd 分割の bun test フル suite、変更した .ts を持つ package の型検査、全量整合性チェック、配布依存境界 gate、push 前検証がすべて終了コード 0 で合格すること（TS-010）。

# artifact_actions: REQ/Decision/Design への保存対象（Design 保存対象は case-ready が適用する）
artifact_actions:
- id: ACT-REQ-001
  artifact: req
  operation: append
  target: docs/requirements/REQ-060.md
  target_area: "## 要件"
  source_items:
  - AG-001
  content: |
    | REQ-060-008 | 子プロセスを起動する試験ファイルのうち、実測で時間のかかる試験（junit の reporter で測った試験単位の時間が 1 秒以上のもの）と、その準備・後片付けのライフサイクルのフック（beforeAll、beforeEach、afterAll、afterEach）は、実測分布に基づくテスト単位の timeout を明示指定すること。全試験への一律の指定はしないこと。試験が起動する子プロセスに timeout を指定する試験では、テスト単位の timeout は子プロセスの timeout を上回る値とすること。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行し、その結果で判定すること。同時に動いた事実だけでは原因とみなさず、原因を確認できない fail は後の合格で取り消さないこと。再実行でも fail となる場合、または変更が当該試験の所要時間に影響し得る場合は通常の由来分類で確定すること。実 Git 操作の試験を模擬へ置き換えず、timeout の明示指定で対処すること（REQ-032-037）。対象の選び方、timeout 値の設定基準、打ち切られた場合の扱いは checker 実行契約 Design の bun test 実行形態契約が、原因の確認と再実行の手順は bun test 実行形態由来の知識文書が所有すること |
- id: ACT-REQ-002
  artifact: req
  operation: update
  target: docs/requirements/REQ-060.md
  target_area: "## 適用範囲"
  source_items:
  - AG-001
  content: |
    ## 適用範囲

    - **対象**: bun test の全実行形態（フル suite、単独実行、ファイル単体指定）の統一と逸脱検知の成果、テスト単位の timeout の明示指定（REQ-060-008）、checker 実行契約 Design の bun test 実行形態契約、bun test 実行形態由来の知識文書（docs/knowledge/）、agentdev-quality-gates 配布 references が持つ実行形態規約の本文。0件実行・依存不足・不完全な検査を成功扱いしない一般形は REQ-007-006・REQ-007-015 が所有する
    - **対象外**: QG-4 フル suite 正規形の所有権と記述内容（agentdev-quality-gates が正規所有）、bun test 以外の checker 実行形態、bun test ランナー・スクリプトの実装詳細
- id: ACT-DESIGN-001
  artifact: design
  operation: append
  target: docs/designs/integrity/references/bun-test-execution.md
  target_design:
    operation: update
    domain: integrity
    slug: references/bun-test-execution
  target_area: "### タイムアウト値"
  source_items:
  - AG-001
  content: |
    テスト単位の timeout は、テスト単位の既定 timeout（bun test の既定値 5000 ms）を超え得る試験のうち、実測で時間のかかる試験とその準備・後片付けについて明示指定する。全試験への一律の指定はしない。対象は、追跡済みの *.test.ts のうち、子プロセスを起動する呼び出し（git、pwsh、bun、tsc 等の起動）を直接含む試験ファイルのうち、正規の実行形態で junit の reporter 付きで実行した試験単位の時間が 1 秒以上の試験と、その試験のスコープ（選択した試験を含む describe ブロックとその外側のブロック、およびファイルの最上位）で呼ばれるライフサイクルのフック（beforeAll、beforeEach、afterAll、afterEach）とする。選択は変更の実施時に実測で行い、採取コマンドと選択結果を変更の検証記録へ残す。明示指定の形式は、test または it の呼出し（これらに束縛した別名の呼出しと test.each 等の連鎖した呼出しを含む）では数値の末尾引数または options の timeout、ライフサイクルのフックの呼出しでは数値の末尾引数とする。
    試験が起動する子プロセスに timeout を指定する試験では、テスト単位の timeout は子プロセスの timeout を上回る値とする。子プロセスを起動する試験のテスト単位の timeout と子プロセスの timeout（spawnSync の timeout 等）は、負荷や検査対象規模の増加で超過し得るため、実測分布に基づく値を設定する。値は 30〜60 秒を起点とし、既に明示値を持つ試験はその値を維持し、実測がその値を超える場合に限り実測に基づいて見直す。選択したフックは起点の値を指定する（成功したフックの所要時間は junit の reporter に別の項目として現れないため）。設定値の根拠とした実測値（単独実行と並行時のテスト単位の最長時間）を変更の検証記録へ残す。並行時の実測は合格条件とせず、記録のみに使い、QG-4 の実行とは別に採取する。
    fail は最初の失敗を記録する。失敗メッセージから、原因がテスト単位の timeout での打ち切り、または競合（Windows の共有違反 EBUSY、ENOTEMPTY 等）であると確認できた場合に限って、単独で再実行し、その結果で判定する。確認の根拠（最初の失敗のテスト名と失敗メッセージ、単独再実行の結果と実測時間）を検証記録へ残す。再実行でも fail となる場合、または変更が当該試験の所要時間に影響し得る場合は、main と PR head の同条件実行による再現確認を含む通常の由来分類による。明示指定後の実測時間を変更前の実測値と比較し、明確な増加があれば変更起因の遅延として通常の由来分類で扱う。同時に動いた事実だけでは原因とみなさない。原因を確認できない fail は、後の合格で取り消さない。実 Git 操作の試験を模擬へ置き換えて timeout を回避しない（REQ-032-037）。原因の確認と再実行の手順は bun test 実行形態由来の知識文書（docs/knowledge/windows-bun-test-spawn-timeout-classification.md）が所有する。
    テスト単位の timeout と全体実行の timeout（標準 300 秒・上限 600 秒）は別の層であり、全体実行の timeout の指定をテスト単位の timeout の指定の代用にしない。既定 timeout の値、bunfig.toml による既定値の置換、コマンドラインの --timeout は変更しない。明示指定は試験側で行い、選択した試験と選択したスコープのフック以外で、既定 timeout による検出を保つ。
- id: ACT-DESIGN-002
  artifact: design
  operation: append
  target: docs/designs/integrity/references/bun-test-execution.md
  target_design:
    operation: update
    domain: integrity
    slug: references/bun-test-execution
  target_area: "### 実行形態規律（集約）"
  source_items:
  - AG-004
  - AG-006
  content: |
    - bun test の対象指定はディレクトリ指定を既定とする。ファイル単体指定は、fail の切り分け、由来分類のための単独再実行、file-level split の対象ファイル単独実行に使う。ディレクトリを指定すれば配下の試験がまとめて収集されるため、通常の検証でファイルを個別に列挙しない
    - test.skip は、環境前提条件（依存パッケージの解決状態、必要な実行プログラムの有無等）を明示的に判定し、skip 理由を試験名へ表示する場合に限って使う。前提条件は判定できる形（ファイルの存在確認、実行プログラムの確認等）で指定し、無条件の恒常 skip を置かない。前提条件が満たされる環境では試験が実行される
    - skip した試験は検査範囲の記録に未実行として残し、合格の根拠にしない。前提を整備できる場合は整備後に再実行した結果を採用する
- id: ACT-DESIGN-003
  artifact: design
  operation: append
  target: docs/designs/skills/agentdev-quality-gates.md
  target_design:
    operation: update
    domain: skills
    slug: agentdev-quality-gates
  target_area: "## full integrity suite 合格基準（QG-4）における bun test 実行形態契約"
  source_items:
  - AG-002
  - AG-004
  - AG-008
  content: |
    QG-4 の full suite 実行における追加の実行形態契約は次のとおりとする。

    - 重い検証の並行抑制: QG-4 の full suite 実行では、同一の実行内で bun test の実行、全量整合性チェック、型検査など多数のプロセスを起動する重い検証を並行して起動しない。同一の実行とは、1 回の合格判定のために同じワークツリーで実行する検証の全体を指し、実行者や起動タイミングが異なることで別の実行として扱わない。QG-4 の手順が定める必須の独立検証は省略せず、重い検証に該当しない独立した軽い検証（単一の checker の実行など）は並列のまま実施する。並行して起動した重い検証の有無は既存の実行記録へ残す。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行した結果で判定し、同時に動いた事実だけでは原因とみなさず、原因を確認できない fail は後の合格で取り消さない（bun test 実行形態契約のタイムアウト値の節による）。再実行でも fail が解消しない場合は、変更由来、pre-existing、実行形態由来、不明のいずれかへ改めて由来分類する。3 cwd 分割正規形（分割単位・cwd 規律）と独立検証の実施は変更しない
    - 分割① の起動対象は tests を保持する原本のパスとする。tests を配布対象から除外した配布投影のパスは対象 0 件・終了コード 1 となるため、起動対象にしない。修正後の分割① は分割② に含まれるため、分割① は integrity suite の独立 gate として重複して実行し、和集合の件数突合では分割① を加算しない。起動コマンドの本文は `agentdev-quality-gates` スキルの references/qg-4-final-acceptance.md が所有する
    - 検証の合否は終了コードと結果の内訳（bun test の fail 件数、checker の ok と failures 等）で判定し、走査件数の一致だけを合格の根拠にしない。対象 0 件の実行は検査を実施していない無効実行として、合格とも違反検出とも区別して記録する
- id: ACT-DESIGN-004
  artifact: design
  operation: append
  target: docs/designs/skills/agentdev-quality-gates.md
  target_design:
    operation: update
    domain: skills
    slug: agentdev-quality-gates
  target_area: "## QG-4 検証証拠の再利用と再実行条件"
  source_items:
  - AG-003
  content: |
    - 検証に失敗が含まれる場合、検証証跡に失敗全件のテスト名と失敗メッセージを読み取り可能な形で含める。失敗明細を省略する出力設定で得た出力を失敗の由来分類の根拠に使わない。保存済みの証跡が失敗明細を欠く場合は完全な合格証拠として扱わず、失敗明細を含む出力が得られる実行形態で再実行してから由来分類を行う。失敗明細が保存済みの証跡に存在する場合、明細の表示だけを目的に再実行しない
- id: ACT-DESIGN-005
  artifact: design
  operation: append
  target: docs/designs/integrity/checker-execution-contracts.md
  target_design:
    operation: update
    domain: integrity
    slug: checker-execution-contracts
  target_area: "## checker 共通実行契約"
  source_items:
  - AG-005
  content: |
    - CLI 引数の silent skip 禁止: check_distribution_boundary_cli.ts の CLI 引数解析で、定義していないフラグと位置引数を検出した場合は黙って無視せず検査エラー（終了コード 2）で停止する。検査対象 root を `--root <パス>` で必須指定とし、省略時や値が空文字列の場合にカレントディレクトリへ黙って解決しない（配布依存境界 Design「最終 gate の契約」）。公開仕様は `--root <パス>`、`--profile <値>`、`--json` とし、標準 API が受理する形式をその事実だけで公開仕様へ加えない（references/cli-standard-api.md）。checker が結果へ示す引数の説明は、CLI が実際に受理する引数と一致させる。この規定の適用は check_distribution_boundary_cli.ts に限定し、共通 CLI 契約（cli_utils.ts）を使う checker の受理・拒否挙動は references/cli-standard-api.md の現行の仕様のままとする
- id: ACT-DESIGN-006
  artifact: design
  operation: append
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 最終 gate の契約"
  source_items:
  - AG-005
  content: |
    最終 gate の checker（check_distribution_boundary）の CLI は、検査対象 root を `--root <パス>` で明示指定することを必須とする。`--root` の指定がない場合、`--root` の値が空文字列の場合、定義していないフラグを含む場合、位置引数を含む場合は検査を実行せず終了コード 2 で停止する。位置引数による root 指定と、カレントディレクトリへの黙示的な解決を持たない。公開仕様は `--root <パス>`、`--profile <値>`、`--json` とし、標準 API が受理する `--root=<パス>` 等の形式は公開仕様として保証しない。検査対象が 0 件に解決された場合（zero-targets）は検査を実施していない無効実行であり、合格とも違反検出とも扱わない。検査対象の projection が 0 件の場合は adapter-failure として終了コード 1 で報告し、failures の matched に `zero-targets:<projection>` を示す。除外規則で全件が除かれた場合は unclassified の検出（category は unclassified-entry）として報告し、matched に `[zero-targets:<projection>]` を示す。呼出し側は matched の `zero-targets:` の部分一致で両形式を無効実行として判別し、root と対象を確認して再実行する。引数の形式は checker CLI 冒頭の契約コメントと trusted-distribution-gate の README が出典である。
- id: ACT-DESIGN-007
  artifact: design
  operation: append
  target: docs/designs/quality/quality-gate-model.md
  target_design:
    operation: update
    domain: quality
    slug: quality-gate-model
  target_area: "### 統制追加の前置規律（REQ-103-018・019）"
  source_items:
  - AG-009
  content: |
    検知機構（checker、gate、契約試験）を追加すると判断した場合は、既存の Decision が検出時機を定める対象ではそれに従い、それ以外では検知対象が確定した時点以降で最も早い工程の既存 gate の中で検知を安全に実行できる位置に配置する。後段の gate で検出できることを理由に、前段で検出可能な検知を後段へ置かない。本規律は検知機構の追加を求めず、新規 gate を要求しない。追加の要否は本節の優先解消の規定と DEC-001 決定4 に従って判断する。
- id: ACT-DESIGN-008
  artifact: design
  operation: append
  target: docs/designs/skills/agentdev-workflow-templates.md
  target_design:
    operation: update
    domain: skills
    slug: agentdev-workflow-templates
  target_area: "## 完了条件検証項目の記述ガイドライン（AG-006）"
  source_items:
  - AG-009
  content: |
    ### 工程の順序を完了条件に含める場合の条件の選び方

    工程の順序（依存整備の後に検証を実行すること、事前 gate の後に本実装を着手すること等）を完了条件に含める場合は、順序が保証する対象を特定し、その対象が成立していることを検証する条件として記述する。順序自体の実施をあとから確認するための台帳、承認記録、新規の状態は作らない。順序の条件を数値や日時で表せない場合は、順序の前段で成立しているべき成果状態を検証する条件へ置き換える。
- id: ACT-DESIGN-009
  artifact: design
  operation: update
  target: docs/designs/integrity/checker-execution-contracts.md
  target_design:
    operation: update
    domain: integrity
    slug: checker-execution-contracts
  target_area: "## 実行系の実機制約（node/bun）"
  source_items:
  - AG-001
  content: |
    ## 実行系の実機制約（node/bun）

    checker 系スクリプトは bun 前提で記述されており、node 実行系（node --experimental-strip-types 等）での実行は
    require is not defined で失敗する。安定実行経路は bun run を使用する（Case #3252 実績）。
    子プロセスを起動する試験（spawnSync 型テスト）の timeout の指針は、bun test 実行形態契約（references/bun-test-execution.md）「タイムアウト値」節が所有する。

# conflict_resolutions: 壁打ちで解消された衝突の記録。後続コマンドは同じ内容をユーザーへ再確認しない
conflict_resolutions:
- id: CR-001
  conflict: RU-0355 は実 Git 操作試験の timeout 依存の解消について、個別 timeout 設定または模擬化の判断を求める。模擬化は合意済み検証方法の別手段への変更にあたり、同等以上の観測能力の立証を要求する REQ-032-037 と緊張する。
  resolution: 実測分布に基づくテスト単位の timeout の明示指定を採り、模擬化は選択しない（AG-001、REQ-060-008、ACT-DESIGN-001）。REQ-032-037 は模擬化を禁止せず同等性の立証を条件とするため、最小の変更は timeout である。既存契約から確定でき、利用者への質問とはしない。
- id: CR-002
  conflict: RU-0355 は重い検証を並行させない逐次実行の明示を求める一方、出典の学習は QG-4 独立検証を 4 分担の並列実行で壁時間を短縮する運用を含む。実測では 7 つの bun test プロセスの並行で fail は再現せず、出典の打ち切りは他のエージェントの負荷下で発生していた。4 分担の並列は作業ツリーの配布物と Design に文書化されていない。REQ-032-040 は 3 cwd 分割実行の正規形の変更を禁じ、REQ-032-049 は独立検証サブエージェントを定める。
  resolution: 同一の実行内で重い検証を並行して起動さない規定を、仮説として QG-4 Design と配布 references の手順へ置く（AG-002、ACT-DESIGN-003、RA-003）。分割単位・cwd 規律と独立検証は変更せず、並列の構成を新設しない。この置き方（手順注記のみとし REQ 行を追加しない）は Q1 の回答で確定した（監督が伝達。2026-12-25）。独立した軽い検証は並列のまま実施する。fail の扱い（最初の失敗の記録、原因を確認できた場合の単独再実行、原因を確認できない fail を後の合格で取り消さないこと）は AG-001 と共通であり、並行して起動した事実がある実行でも同じ扱いとする。REQ-007-016 の文言は変更しない。維持条件、問題発生時の処置、再評価条件を AG-002 に明示する。
- id: CR-003
  conflict: ocenv.test.ts の 13 件の失敗は出典で環境由来と分類された一方、失敗の仕組みは特定されていなかった。環境条件付き skip には既存の実例（launcher.test.ts、local_package_typecheck.test.ts）がある一方、出典の学習は wrapper 試験の恒常 skip を防ぐことを求める。
  resolution: 失敗の原因を PATH 上の bash の解決先（WSL 起動用の bash.exe が MSYS 互換の bash より先に解決されること）として実測で特定した。橋のガイドの前提（Git Bash / MSYS2 環境）の違反であり試験の欠陥ではない（AG-006(1)）。無条件の恒常 skip は置かず、環境前提条件を明示的に判定し、skip は未実行として記録する（ACT-DESIGN-002、RA-006）。先行例と既存規定から確定でき、利用者への質問とはしない。
- id: CR-004
  conflict: RU-0355 は check_distribution_boundary.ts の --root 明示必須を求める一方、CLI の実体は --root を定義せず root を位置引数（省略時はカレントディレクトリ）で受け取る。--root <パス> は値が位置引数へ落ちることで偶然機能し、--root=<パス> は黙って無視される。zero-targets の警告文は --root を示すが、CLI はこの引数を持たない。
  resolution: CLI の引数解析を標準 API（node:util の parseArgs）へ移行し、--root を必須とし、位置引数による root 指定を廃止し、定義していないフラグと位置引数を検査エラーとして停止する（AG-005、ACT-DESIGN-005、ACT-DESIGN-006、RA-005）。契約変更の根拠は REQ-031-025 と REQ-018-005 であり、parseArgs への移行は DEC-019 決定1・決定4 の方向に沿う実装手段である（AG-005）。標準 API が受理する --root=<パス> の形式は公開仕様として保証しない。既存の契約から確定でき、利用者への質問とはしない。
- id: CR-005
  conflict: RU-0355 は check_distribution_boundary.ts の実体パスの誤記（references 記載は実在しない）を挙げる。2026-12-25 の main c2d192374 では、qg-4-final-acceptance.md に check_distribution_boundary のパスの記述はなく、実体は trusted-distribution-gate 配下にあり、同ディレクトリの README と CLI 冒頭の契約コメントは現行実装どおりの契約を示す。出典が指す誤記の所在を現行ツリーからは特定できなかった。
  resolution: 現行ツリーで確認できた不一致（zero-targets の警告文が CLI にない --root を示すこと）は RA-005 で CLI の引数契約へ合わせて修正する。docs/knowledge/windows-checker-msys-path-argument.md が check_distribution_boundary.ts を --root を受け取る checker として挙げる記述は、RA-005 の後に契約と一致するため変更しない。履歴 Report（docs/reports/）の旧パスの記述は是正対象外とする。出典が別の箇所を指す場合は case-open 以降で指摘された箇所を追加で調査する。
- id: CR-006
  conflict: RU-0355 の出典は textlint gate の docs 配下の既定対象への一時的な stage 手順を検証手順の更新候補に挙げる。REQ-053-001 は ADF が文章表層品質の共通自動検査機構を持たないことを定め、DEC-082 決定1 は textlint guard を廃止している。
  resolution: 採用しない（AG-008(3)）。REQ-053-001 と DEC-082 を変更しない。
- id: CR-007
  conflict: RU-0355 の出典は validateRelativePath の .. とバックスラッシュ拒否の単体試験の追加を挙げる。2026-12-25 の main c2d192374 で同名の定義をリポジトリ全体から検索し 0 件であった。
  resolution: 採用しない（AG-007(4)）。対象の実体が存在しないため要件化できない。
- id: CR-008
  conflict: RU-0355 の出典の記載のうち、次が 2026-12-25 の main c2d192374 の実測と一致しない。分割① の原本のパスの合格件数（出典 1449 件、実測 998 件）、「git clone 停止を伴う 2 試験」（実体は shallow clone で停止する 3 試験であり、clone は完了する）、case-auto-preparation-isolated.ts の 90 行目の失敗（環境起因ではなく、#4332 が fixture から 1 件を除いた後に期待値が追随しなかった不整合）。
  resolution: 実測を根拠として要件を定める。件数を固定値として正規形へ書かず、直前実績との突合で扱う（AG-004）。3 試験をテスト単位の timeout の明示対象に含める（AG-001）。90 行目の失敗は fixture への 3 件目の preparation の復元で解消する（AG-006(2)）。
- id: CR-009
  conflict: agentdev-decision-file-manager/scripts の typecheck 設定を REQ 行として定める場合、既存の型検査の組込みの要件はそれぞれ対象を限定する（REQ-113 は agentdev-gh の local package、対象外に他 local ツール package への横展開を明記。REQ-117-007 は case-run scripts）。配布 skill の scripts 配下の型検査の網羅を一般的な要件行として所有する REQ は存在しない。
  resolution: REQ 行は追加せず、既存の方式（REQ-117-007、REQ-115-001 の構成）に合わせて型検査経路へ組み込む（AG-007(3)、RA-010）。同一条件の skill として agentdev-epic-tracker と agentdev-skill-resolution を確認した。対象とする skill は agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の 3 つである（Q2 の回答。監督が伝達。2026-12-25）。型検査 script を持つ全 package の自動組込みは新規の目的であり対象外とする。RA-010 が組み込む対象はこの 3 skill の scripts に限定する。恒久台帳や網羅を検査する新規の gate は新設しない（REQ-103-019）。
- id: CR-010
  conflict: テスト単位の timeout、重い検証の並行抑制、失敗明細の記録、CLI の引数契約の変更、検知の配置の規律が Decision を要するか。
  resolution: Decision は新設しない（AG-010）。いずれも既存の REQ と Design が所有する事柄の具体化と運用ルール・実行形態の変更であり、Decision の作成条件に該当しない。新規の hard control、台帳、承認、必須 field は追加しない。
- id: CR-011
  conflict: 出典は scripts/self 配下の golden 確認と bun test ./scripts/self/ の実行を検証手順として求める。この実行形態は文書化されていない。scripts/self 配下の Pester による *.Tests.ps1 は bun test の収集対象外である。
  resolution: bun test ./scripts/self/ は分割③（./scripts/）に含まれる単独実行として QG-4 の配布 references へ記載する（AG-004、RA-004）。Pester の試験は bun test の対象外であることを同じ箇所へ記載し、新たな実行基盤は設けない。
- id: CR-012
  conflict: QG-4 分割① の起動対象の修正は、正規形（分割単位・cwd 規律）の変更を禁じる REQ-032-040 に該当するか。また、修正後の分割①（./src/common/skills/repo-agentdev-integrity/scripts/）は分割②（./src/）の部分集合となる。
  resolution: REQ-032-040 に該当しない。分割単位（integrity suite）と cwd（リポジトリルート）は変えず、起動対象のパスの記述を tests を保持する原本へ修正する。分割① は独立 gate として重複して実行し、和集合の件数突合で加算しない（AG-004、ACT-DESIGN-003、RA-004）。
- id: CR-013
  conflict: RU-0355 と RU-0357、RU-0360 の対象範囲の重なり。RU-0357 は git cherry の判定基準と worktree 操作文書の記述を所有する。RU-0360 は targeted docs guard 直後の 5 秒 timeout を RU-0355 が主、RU-0360 が従として参照のみを挙げる。
  resolution: git cherry の判定基準と worktree 操作文書の記述は対象外とする。targeted docs guard 直後の timeout への恒久対策と後続遅延要因の調査はこの変更が担い、RU-0360 へ重複した規定を持たせない（AG-010(1)(2)、RA-001、RA-002）。
- id: CR-014
  conflict: 失敗明細の記録を REQ-007 への新規行として定めるか。失敗全件の由来分類を合格判定の前提とする規定（REQ-007-006）、由来分類証跡を合格記録に含める規定（REQ-007-008）、保存出力の欠落を完全な合格証拠として扱わない規定（REQ-007-015）が既に存在する。
  resolution: REQ 行は追加せず、既存行から導ける規定として QG-4 Design と配布 references の手順の本文へ明記する（AG-003、ACT-DESIGN-004、RA-003）。
- id: CR-015
  conflict: 明示指定のない試験が既定 timeout で打ち切られた場合の分類。REQ-007-016 の実行形態由来は起動 cwd、ランナー、パス指定形式に起因する fail として定義される。並行負荷による打ち切りを製品由来の失敗とも実行形態由来ともしない場合の規定がない。
  resolution: REQ-007-016 の定義を拡張せず、fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行した結果で判定し、再実行でも fail となる場合は通常の由来分類による（AG-001、REQ-060-008、ACT-DESIGN-001）。原因の確認の根拠（最初の失敗のテスト名と失敗メッセージ、単独再実行の結果と実測時間）を検証記録へ残し、再実行でも fail となる場合と変更が所要時間に影響し得る場合は main と PR head の同条件実行で確定する。同時に動いた事実だけでは原因とみなさず、原因を確認できない fail を後の合格で取り消さない。テスト単位の層の明示指定を既存の REQ 行は持たないため、REQ-060-007 と同じ形式で REQ 行とする。対象は実測で時間のかかる試験（1 秒以上）とそのスコープのフックに機械的に限定し、既定値の変更、bunfig.toml、--timeout の付加は選択しない。この限定と失敗の扱いは利用者の指示による（監督が伝達。2026-12-25）。
- id: CR-016
  conflict: 子プロセスを起動する試験の timeout の値の指針（実測分布に基づく 30〜60 秒）は checker 実行契約 Design の実行系の節が既に持つ。テスト単位の timeout の規定を bun test 実行形態契約へ追加すると、値の指針が 2 箇所に所有される。
  resolution: timeout の層（子プロセスの timeout、テスト単位の timeout、全体実行の timeout）を bun test 実行形態契約「タイムアウト値」節へ集約し、checker 実行契約 Design の実行系の節は同節を参照する（ACT-DESIGN-001、ACT-DESIGN-009）。
- id: CR-017
  conflict: 工程の順序を完了条件に含める場合の記述ガイドの置き場所。配布の test strategy 記述ガイド（test-strategy-guides.md）は pass_criteria 記述基準を 2 題に限定し、共通の合格条件の運用基準を agentdev-workflow-templates Design の記述ガイドラインへ参照している。
  resolution: 規定は同 Design の完了条件検証項目の記述ガイドラインへ追加し（ACT-DESIGN-008）、配布のガイドは参照する項目へ加える（RA-013）。Issue のテンプレートへ埋め込む要点は追加しない（AG-009(1)）。
- id: CR-018
  conflict: 検知機構を最も早い工程へ配置する規律は、配布物ゼロ汚染の検出時機を意図的に pre-push へ一本化し書込み前 gate 層を持たないとする DEC-082 決定2 と緊張する。
  resolution: 規定を既存の Decision が定める検出時機に従属させ、新規 gate を要求しないものとする（AG-009(2)、ACT-DESIGN-007）。DEC-082 を変更しない。
- id: CR-019
  conflict: 出典は環境変数 CI が true の場合に bun test が失敗明細を出さないとする一方、2026-12-25 に bun 1.3.6 の非 TTY・リダイレクトの出力で比較すると、CI の設定の有無で失敗明細に差がない。
  resolution: 特定の環境変数を例に挙げず、失敗明細を欠く出力全般を由来分類の根拠に使わない規定とする（AG-003、ACT-DESIGN-004、RA-003）。知識文書の当該記載は再現条件を明記できない場合は実測に合わせて訂正する。
- id: CR-020
  conflict: parseArgs は --root=<パス> の形式を受理するが、references/cli-standard-api.md は標準 API が受理できる形式をその事実だけで公開 CLI 仕様へ加えないと定める。
  resolution: 公開仕様は --root <パス>、--profile <値>、--json とし、--root=<パス> の形式は公開仕様として保証しない（AG-005、ACT-DESIGN-006）。実挙動は検証記録へ残し、合格条件とはしない。
- id: CR-021
  conflict: zero-targets の報告には、検査対象の projection が 0 件の場合（adapter-failure。matched は zero-targets に続けて半角のコロンと projection 名を記した形式）と、除外規則で全件が除かれた場合（unclassified-entry。matched は同じ形式を角括弧で囲んだ形式）の 2 形式があり、Design は前者のみを記載する。
  resolution: 呼出し側は matched が zero-targets に続けて半角のコロンを含むことで両形式を無効実行として判別する規定を Design へ記載する（AG-005、ACT-DESIGN-006、TS-005）。
- id: CR-022
  conflict: ACT-DESIGN-005 の CLI 引数の silent skip 禁止を checker 共通の規則とすると、共通 CLI 契約（cli_utils.ts）が現に黙って無視する挙動と、それを固定する契約試験（scripts/tests/cli_utils.test.ts）と衝突する。
  resolution: 規定の適用を check_distribution_boundary_cli.ts に限定する。他の checker の受理・拒否挙動は references/cli-standard-api.md の現行の仕様のままとし、厳格化はこの変更の対象外とする（AG-005、ACT-DESIGN-005、AG-010(9)）。
- id: CR-023
  conflict: 対論型レビューで、テスト単位の timeout の対象が実施者の判断に依存する点と、QG-4 の並行抑制の適用条件と初回 fail の扱いが特定されていない点が指摘された。
  resolution: timeout の対象は、子プロセスを起動する呼び出しを直接含む試験ファイルのうち、実測で 1 秒以上の試験とそのスコープのライフサイクルのフックに機械的に定める（AG-001、RA-001、TS-001）。並行抑制の適用条件は同一の実行内で重い検証を並行して起動しないことであり、独立した軽い検証は並列のままにする（AG-002、ACT-DESIGN-003）。fail は最初の失敗を記録し、同時に動いた事実だけでは原因とみなさない（AG-001）。既存統制を変更する各項目に維持条件と問題発生時の処置を明示する（DEC-067）。
- id: CR-024
  conflict: 収束監査で、既定 timeout での打ち切りの扱い（AG-001）と並行して起動した事実がある実行の fail の扱い（AG-002）が同一の実行内で同時に成立する場合の優先関係がない点と、並行して起動した重い検証の有無の記録先がない点が指摘された。
  resolution: 2 つの規定は同じ失敗の扱いで統一した。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行した結果で判定する（AG-001、AG-002、ACT-DESIGN-001、ACT-DESIGN-003）。並行して起動した事実だけでは原因とみなさないため、実行ごとに扱いを切り替える優先関係は不要である。並行して起動した重い検証の有無は既存の実行記録へ残す（RA-003、TS-002）。
- id: CR-025
  conflict: 収束監査で、AG-001 の確認済みの事実としていた「accept_definition_checks_git.test.ts は子プロセスに 60000 ms を指定する」が誤りである点（git 系の手順は子プロセスの timeout を持たない）と、timeout の有無を timeout の語の有無で数えると数値の第 3 引数の形式を見落とす点が指摘された。
  resolution: 事実を訂正し、層の取り違えの説明を未検証の仮説へ格下げる。明示指定の形式を test と it の呼出し（別名と連鎖した呼出しを含む）の数値の末尾引数と options の timeout、ライフサイクルのフックの数値の末尾引数と定め、抽出語から exec( を除く。対象は宣言の全件ではなく実測で 1 秒以上の試験とそのスコープのフックに限定し、2026-12-25 の main c2d192374 では明示指定を持たない試験 9 件とフック 8 件（7 ファイル）であることを記録する（AG-001、ACT-DESIGN-001、RA-001、TS-001）。
- id: CR-026
  conflict: 収束監査で、値の指針（30〜60 秒）とテスト単位の timeout が子プロセスの timeout を上回るという関係が両立しない場合がある点、既に明示値を持つ試験の扱いがない点、変更前の実測値との比較に変更前の採取工程がない点、起点の症状の解消を示す合格条件がない点が指摘された。
  resolution: 30〜60 秒を起点とし、既に明示値を持つ試験は実測がその値を超える場合に限り見直す。TS-001 と RA-001 に変更前の採取工程（junit の reporter で取得）を加え、targeted docs guard の直後の実行で timeout による打ち切りが 0 件であることを合格条件に加える（ACT-DESIGN-001、RA-001、TS-001）。
- id: CR-027
  conflict: 収束監査で、QG-4 の並行抑制の問題発生時の処置が正常時の手順と同一で機能しない点が指摘された。既存の実測（197〜235 秒）は標準 300 秒に対する余裕が小さい。
  resolution: 標準値を超える場合は既存の上限 600 秒を指定して再実行し、上限でも完了しなければ再評価条件へ進む。独立した軽い検証は並列のまま実施し、直列化の対象は重い検証に限る（AG-002）。
- id: CR-028
  conflict: 収束監査で、CLI の契約試験に終了コードと出力の検証を加えるとその試験が REQ-060-008 の対象に加わる点、変更前後の出力比較に変更前の採取工程がなく同一であるべき形式も定まらない点、--root= （空値）が標準 API を例外なく通る点、変更対象が copy 投影に含まれる点、agentdev-authoring Design の起動の記載に --root がない点が指摘された。
  resolution: RA-005 に契約試験へのテスト単位の timeout の明示指定、厳密な parseArgs の直接呼出し、copy 投影への写し取り、agentdev-authoring Design の記載の更新を明記する。空の root 値を検査エラーに加える。TS-005 に変更前の採取と形式ごとの同一性の合格条件を加え、TS-010 で抽出を最終状態で再実行する（AG-005、ACT-DESIGN-005、ACT-DESIGN-006、RA-005、TS-005、TS-010）。
- id: CR-029
  conflict: 収束監査で、Q1 と Q2 の選択肢ラベルが draft 内で定義されない点、型検査の対象の変更に DEC-067 の要素がない点、TS-007 と RA-001 が同じ試験ファイルで食い違う点、TS-008 の textlint の検索が既存の委任の記述に一致する点、RA-010 の意図文が確定範囲より広い点、知識文書の再実行手順がコマンドラインの --timeout のままの点、checker の合否判定の内訳の語が cli.ts の報告形状と合わない点、PR 本文の確認が単一の PR を前提とする点が指摘された。
  resolution: いずれも draft 内で解消した。Q1 と Q2 の回答を CR-032 へ記録し、回答ごとの扱いの分岐を解消した。型検査の対象に維持条件と問題発生時の処置を加える（AG-007、TS-010）。TS-007 の合格条件を組込みのための変更に限定する。TS-008 の検索範囲を変更する配布物のファイルに限定する。RA-010 の意図文を確定した 3 skill へ絞る。RA-003 に知識文書の再実行手順の訂正を加える。合否判定の内訳を終了コードと ok、結果の内訳へ改める（AG-008、RA-003）。PR 本文の確認を各 PR ごとに行う（TS-010）。
- id: CR-030
  conflict: 差分確認で、test と it に束縛した別名の呼出し、test.each 等の連鎖した呼出し、ライフサイクルのフックが timeout の抽出と数え上げの対象外になる点、明示指定のない試験の既定 timeout での打ち切りの由来往き先がない点、TS-005 の (7) の実行形が --root の必須検証とぶつかる点、配布依存境界 Design に空文字列の拒否がない点が指摘された。
  resolution: 別名、連鎖した呼出し、フックを規定と数え上げの対象に加え、選択した対象の実数を記録し直す（bun 1.3.6 でフックの timeout を確認）。明示指定のない試験の打ち切りも同じ扱いとする。(7) は --root と --profile の不正な値の組合せで実行する。配布依存境界 Design へ空文字列の拒否を加える。同じオプションの重複は標準 API の既定の挙動のまま扱い、公開仕様として保証しない（AG-005、TS-005）。

- id: CR-031
  conflict: 最終差分確認で、TS-001 のフックの明示指定の形式（数値の末尾引数または options の timeout）が Design と AG-001（数値の末尾引数）と食い違う点、成功したフックの所要時間を junit の reporter から取れない点が指摘された。
  resolution: TS-001 を AG-001 と同じ形式にする。フックは実測の対象とせず、選択した試験とのスコープの関係で選び起点の値を指定し、フックの打ち切りの報告形式で判別して数える（ACT-DESIGN-001、TS-001）。
- id: CR-032
  conflict: timeout を明示指定する試験の対象、QG-4 の並行抑制の置き方、型検査へ組み込む skill の範囲、並行時の fail の扱いは、既存契約から確定できないため利用者の質問とした。Q1 は (i) REQ 行として仮説を導入する / (ii) 手順注記のみとし REQ 行は追加しない / (iii) 4 役割分担の並列を Design 化する / (iv) 規定を置かない、Q2 は (b) 型検査の設定を持たない 3 skill（agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution） / (b+) (b) に加えて既に typecheck script を持つ残り 17 package / (c) 組み込まない、の選択肢を質問した。監督は第 3 問として、対象を実測で時間のかかる試験とその準備・後片付けに限ることと、fail の扱いを原因の確認を条件とする規則へ変えることを示した。
  resolution: 利用者は Q1 に (ii)、Q2 に (b) と回答し、第 3 問の内容を指示した（監督が伝達。2026-12-25）。Q1 (ii) により、同一の QG-4 実行内で重い検証を並行して起動しないことを Design と手順にのみ記載し、独立した軽い検証は並列のままにし、REQ 行を増やさない（AG-002、ACT-DESIGN-003、RA-003）。Q2 (b) により、型検査を追加するのは agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の 3 skill とし、既存の設定を生かし、残り 17 package へは広げない（AG-007、RA-010、TS-007）。第 3 問により、timeout の明示指定は 38 ファイルのうち実測で時間のかかる試験とその準備・後片付けのフックに限り、全試験への一律の指定はしない。対象の根拠は main c2d192374 の実測（junit の reporter で 1 秒以上の試験 53 件、8 ファイル）による。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合だけ単独で再実行した結果で判定し、同時に動いた事実だけでは原因とみなさず、原因が分からない失敗を後の合格で取り消さない（AG-001、ACT-REQ-001、ACT-DESIGN-001、RA-001、TS-001）。

# operation_units: 実行単位。順序と依存は case-open の参考情報
operation_units:
- ou_id: OU-001
  source_ru: RU-0355
  target_req: REQ-060
  target_design: docs/designs/integrity/references/bun-test-execution.md
  operation: append
  scale: large
  depends_on: []
  recommended_order: 1
  issue_policy: epic
  result: {}
- ou_id: OU-002
  source_ru: RU-0355
  target_design: docs/designs/integrity/checker-execution-contracts.md
  operation: update
  scale: large
  depends_on: []
  recommended_order: 1
  issue_policy: epic
  result: {}
- ou_id: OU-003
  source_ru: RU-0355
  target_design: docs/designs/skills/agentdev-quality-gates.md
  operation: append
  scale: large
  depends_on: []
  recommended_order: 2
  issue_policy: epic
  result: {}
- ou_id: OU-004
  source_ru: RU-0355
  target_design: docs/designs/integrity/distribution-boundary.md
  operation: append
  scale: large
  depends_on: []
  recommended_order: 2
  issue_policy: epic
  result: {}
- ou_id: OU-005
  source_ru: RU-0355
  target_design: docs/designs/quality/quality-gate-model.md
  operation: append
  scale: large
  depends_on: []
  recommended_order: 1
  issue_policy: epic
  result: {}
- ou_id: OU-006
  source_ru: RU-0355
  target_design: docs/designs/skills/agentdev-workflow-templates.md
  operation: append
  scale: large
  depends_on: []
  recommended_order: 1
  issue_policy: epic
  result: {}

# test_strategy: 各合意項目（AG-*）の検証方法（3要素）
test_strategy:
- id: TS-001
  target_item: AG-001
  verification: |-
    docs/requirements/REQ-060.md の REQ-060-008、bun test 実行形態契約「タイムアウト値」節、checker 実行契約 Design「実行系の実機制約（node/bun）」節を読む。RA-001 の変更前に、追跡済みの *.test.ts のうち、子プロセスを起動する呼び出し（spawnSync、Bun.spawn(、execFileSync、execSync、execFile(、Bun.$、node:child_process の exec の import 宣言）を直接含むファイルを git grep で抽出する。3 cwd 分割の正規形（分割① は分割② に含まれるため分割② と分割③）を junit の reporter 付きで直列に実行し、抽出したファイルの試験単位の時間を記録する。1 秒以上の試験と、その試験のスコープ（選択した試験を含む describe ブロックとその外側のブロック、およびファイルの最上位）で呼ばれるライフサイクルのフックを選択対象として記録する（変更前の実測値）。変更後に同じ抽出と選択を再実行し、選択した test と it の呼出し（これらに束縛した別名の呼出しと test.each 等の連鎖した呼出しを含む）ごとに数値の末尾引数または options の timeout で timeout が明示されているか、選択した beforeAll、beforeEach、afterAll、afterEach の呼出しごとに数値の末尾引数で timeout が明示されているかを機械的に数え、明示のない呼出しが 0 件であることを確認する。選択対象のないファイルへ明示指定が一括で追加されていないことを確認する。子プロセスに timeout を指定する試験ではテスト単位の timeout がそれを上回っているかを読んで確認する。抽出に使った語、抽出結果、選択に使った実測結果を記録する。real-git-state.test.ts の fixture の後片付けが共有違反（EBUSY、ENOTEMPTY）に対して上限付きの再試行を行うことを確認する。変更後に選択したファイルを単独で実行し、fail 件数とテスト単位の最長時間を記録して変更前の実測値と比較する。7 つの bun test プロセスを同時に起動して実行した場合のテスト単位の最長時間を記録に加える（この採取は QG-4 の実行とは別に行う）。targeted docs guard（cli.ts --workflow）の直後に選択した試験を実行し、timeout による打ち切り（明示値での打ち切りを含む）が 0 件であることを確認する。fail があった場合は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独で再実行した結果で判定し、確認の根拠を検証記録へ残していることを確認する。フックの打ち切りは、bun 1.3.6 では beforeAll と afterAll は名前 (unnamed) の fail、beforeEach と afterEach は試験名の fail として報告され、junit では type が TimeoutError の failure として現れるため、これらを含めて数える。RA-002 の遅延要因の調査結果の記録を確認する。docs/knowledge/windows-bun-test-spawn-timeout-classification.md の再実行の手順を読み、最初の失敗の記録と、timeout や競合が原因と確認できた場合の単独再実行（実測時間の記録を含む）になっていることを確認する。
  pass_criteria: "REQ-060-008 が存在し、対象となる試験（実測で 1 秒以上の試験とそのスコープのフック）、子プロセスの timeout との層関係、fail の扱い（最初の失敗の記録、timeout や競合が原因と確認できた場合に限る単独再実行、原因を確認できない fail を後の合格で取り消さないこと、再実行でも fail となる場合や変更が所要時間に影響し得る場合の通常の由来分類）が定義されていること。選択した test と it の呼出し（別名と連鎖した呼出しを含む）と選択したライフサイクルのフックのうち、テスト単位の timeout を明示指定していないものが 0 件であり、子プロセスに timeout を指定する試験ではテスト単位の timeout が子プロセスの timeout を上回ること。選択に使った実測結果（1 秒以上の試験の一覧と時間）の記録と、変更後の実測値との比較記録があること。選択した各ファイルの単独実行で fail が 0 件であること。targeted docs guard の直後に選択した試験を実行した場合に、timeout による打ち切り（明示値での打ち切りを含む）が 0 件であること。知識文書の再実行の手順が、最初の失敗の記録と原因を確認できた場合の単独再実行になっていること。real-git-state.test.ts の後片付けが共有違反に対する上限付きの再試行を持ち、上限に達した場合は失敗すること。checker 実行契約 Design の実行系の節が「タイムアウト値」節を参照し、値の指針を重複して持たないこと。遅延要因の調査結果と採った処置が検証記録に残っていること。反例条件: 選択した試験やフックで timeout の明示指定がないものが残る。テスト単位の timeout が子プロセスの timeout 以下である。実 Git 操作が模擬へ置き換えられている。同時に動いた事実だけを原因として再実行の結果で置き換える規定が残る。原因不明の fail を後の合格で取り消す規定が残る。bunfig.toml が新設されている。"
- id: TS-002
  target_item: AG-002
  verification: |-
    QG-4 Design の bun test 実行形態契約の節、agentdev-quality-gates 配布 references（qg-4-final-acceptance.md）を読む。同一の実行と重い検証の定義、同一の実行内で重い検証を並行して起動しないこと、重い検証に該当しない独立した軽い検証は並列のまま実施すること、並行して起動した重い検証の有無を既存の実行記録へ残すことが記載されているかを確認する。配布物（src/common 配下の skill と参照文書）と docs/designs 配下から、同一の QG-4 実行内で bun test フル suite を他の重い検証と並行して起動するように指示する記述を文字列検索で列挙する。REQ-032-040 と REQ-032-049 の条文が変更されていないことと、この規定のために REQ-032 へ行が追加されていないことを git diff で確認する。Case の記録（PR 本文）に仮説と再評価条件が残っているかを確認する。
  pass_criteria: "同一の実行内で重い検証を並行して起動しないことと、独立した軽い検証は並列のまま実施することが Design と配布 references に記載されていること。並行して起動した重い検証の有無を既存の実行記録へ残す手順が記載されていること。この規定のために REQ 行が追加されていないこと。規定が仮説として導入された旨と、維持条件、問題発生時の処置、再評価条件が Case の記録に残っていること。3 cwd 分割正規形（分割単位・cwd 規律）と独立検証の規定が変更されていないこと。反例条件: 同一実行内で重い検証を並行して起動する指示が残る。独立した軽い検証まで直列化する指示が残る。効果を実証済みとして扱う記述になる。排他制御のための新たな機構が新設されている。初回の fail を新規の分類語彙で記録している。並行して起動した事実だけを原因として再実行の結果で置き換えている。"
- id: TS-003
  target_item: AG-003
  verification: |-
    QG-4 Design の検証証拠の再利用と再実行条件の節を読む。agentdev-quality-gates 配布 references と case-close の配布 references を読み、失敗時の記録手順を確認する。docs/requirements/REQ-007.md の要件表に行が追加されていないこと（最終行が REQ-007-016 のままであること）を確認する。bun 1.3.6 で失敗を含む試験を非 TTY・リダイレクトの出力で実行し、CI を設定しない場合と CI=true の場合の stderr の失敗明細（(fail) の行と error: の明細）の有無を比較して記録する（一時的な fixture は実行後に取り除く）。docs/knowledge/bun-test-output-accounting-pitfalls.md の CI=true に関する記載を読む。
  pass_criteria: "Design と配布 references に、失敗全件のテスト名と失敗メッセージを読み取り可能な形で含めること、失敗明細を欠く出力を由来分類の根拠にしないことが記載されていること。特定の環境変数を例に挙げた規定になっていないこと。CI の設定の有無で失敗明細に差がないことを確認した記録、または差が生じた条件 (版、TTY、reporter の指定) を明記した記録のいずれかがあり、手順が失敗明細を含む出力を根拠として要求していること。実測と一致しない知識文書の記載が、再現条件の明記または実測に合わせた訂正によって整合していること。新しい証跡基盤、恒久台帳、許容リストが新設されていないこと。反例条件: 失敗明細を欠く出力を由来分類の根拠にできる手順が残る。失敗の恒久台帳や許容リストが新設されている。"
- id: TS-004
  target_item: AG-004
  verification: |-
    agentdev-quality-gates 配布 references（qg-4-final-acceptance.md）の 3 cwd 分割実行の節を読む。記載の分割① の起動コマンドをリポジトリルートを cwd として実行し、終了コードと件数を記録する。src/common 配下と docs/designs 配下から、integrity-detector-skill を文字列検索し、分割① の起動対象として配布投影のパスを指定する記述を列挙する。分割① と分割② の対象ファイルの包含関係を、両方の実行で読み込まれたテストファイルの一覧で確認する。bun test 実行形態契約「実行形態規律（集約）」節を読む。
  pass_criteria: "分割① の起動コマンドが ./src/common/skills/repo-agentdev-integrity/scripts/ を指定し、終了コード 0 で 1 件以上の試験を実行すること。配布投影のパスを分割① の起動対象とする記述が 0 件であること（integrity-detector-skill の文字列が src/common 配下と docs/designs 配下に 0 件であること）。分割① が分割② に含まれること、分割① を和集合の件数突合で加算しないことが Design と配布 references に記載されていること。件数の固定値が正規形に書かれていないこと。分割③ が scripts/self 配下を含むことと Pester の試験が bun test の収集対象外であることが記載されていること。ディレクトリ指定を既定とする規律が Design に記載されていること。反例条件: 修正前の起動コマンドが残り、終了コード 1 で 0 件となる。test 件数の固定値が正規形に書かれている。"
- id: TS-005
  target_item: AG-005
  verification: |-
    配布依存境界 checker の CLI（check_distribution_boundary_cli.ts）をリポジトリルートを cwd として、(1) 引数なし、(2) --root <リポジトリのパス>、(3) --root <対象 0 件の空ディレクトリ>、(4) 位置引数にリポジトリのパス、(5) 定義していないフラグ、(6) --root <リポジトリのパス> に --profile source と --json を付加、(7) --root <リポジトリのパス> に --profile の不正な値を付加、(8) 除外規則で全件が除かれる対象、(9) --root=<リポジトリのパス>、(10) --root= （空値）、(11) --root の後に空文字列、(12) --root を 2 回指定、の各形で実行し、終了コードと stdout、stderr を記録する。(2)(3)(6)(7)(8) については変更前の commit でも同じ形で実行して出力を採取しておく。CLI のソースを読み、引数解析に node:util の parseArgs を使い、トークン走査による手書きのオプション解析が残っていないことを確認する（parseArgs の例外の捕捉と、--root の必須、--profile の値域といった後段の意味検証は含む）。checker の契約試験（trusted-distribution-gate 配下の test、distribution_boundary_routing_contract.test.ts）を実行する。配布物の呼出し箇所（case-run の SKILL.md と委譲の参照文書、case-close の参照文書）と、trusted-distribution-gate の README、CLI 冒頭の契約コメント、docs/knowledge/windows-checker-msys-path-argument.md を読む。配布依存境界 Design の「最終 gate の契約」節と checker 実行契約 Design の「checker 共通実行契約」を読む。scripts/tests/cli_utils.test.ts を読み、共通 CLI 契約の受理・拒否挙動を固定する試験が変更されていないことを確認する。
  pass_criteria: "(1)(4)(5) は検査を実行せず終了コード 2 で停止すること。(2)(6) は指定した root を検査して終了コード 0 となること（main で違反が 0 件の場合）。(3) は終了コード 1 で、failures に matched が zero-targets:source の adapter-failure を含むこと。(7) は終了コード 2 となること。(8) は matched が [zero-targets:source] の unclassified-entry を含み、合格とならないこと。(9) は公開仕様ではないため合格条件とせず、実挙動を記録すること。(10)(11) は検査を実行せず終了コード 2 で停止すること。(12) は公開仕様ではないため合格条件とせず、実挙動を記録すること。(2)(6)(7) は変更前と終了コード・stdout・stderr が同一であること。(3)(8) は変更前との差分が zero-targets の警告文に限られること。引数解析が node:util の parseArgs であり、手書きのオプション解析が残っていないこと。契約試験が (1)〜(5)、(7)、(8) の各ケースを持ち、呼出し箇所の参照を固定する契約試験が --root の指定を検証すること。CLI が結果へ示す引数の説明と README の起動コマンドが実際に受理する引数と一致すること。copy 投影の同一ファイルが原本と一致すること。呼出し箇所が --root を明示指定していること。Design の 2 節に root の必須指定と空文字列の拒否、定義していないフラグと位置引数の拒否、zero-targets の 2 形式の判別が記載されていること。共通 CLI 契約を使う他の checker の受理・拒否挙動と、その契約試験が変更されていないこと。反例条件: --root の指定がないままカレントディレクトリを検査する。位置引数で root を受け付ける。定義していないフラグを黙って無視する。zero-targets で終了コード 0 となる。--root=<パス> を公開仕様として README や Design に記載している。--root= が指定されたときにカレントディレクトリを検査する。"
- id: TS-006
  target_item: AG-006
  verification: |-
    ocenv.test.ts を読み、環境前提条件の判定と skip 理由の表示を確認する。判定が PATH 上の bash の解決先のパスで行われ、MSYS 互換でない bash.exe を起動しないことを確認する。PATH の先頭に Git Bash の usr/bin を置いて bun test ./scripts/self/supervisor-bridge/ocenv.test.ts を実行し、次に PATH の先頭に C:\Windows\System32 を置いて実行する。それぞれの pass、fail、skip の件数と試験名を記録する。docs/guides/supervisor-credential-bridge.md を読む。case-auto-preparation-isolated.ts を読み、fixture の preparation が 3 件であり、期待値が 3 件のままであることを確認する。script を実行し、終了コードと summary を記録する。bun test 実行形態契約「実行形態規律（集約）」節を読む。
  pass_criteria: "Git Bash が先頭の場合は 15 件が合格し skip が 0 件であること。System32 が先頭の場合は skip と理由の表示となり、13 件の個別の失敗として由来を特定できない状態ではないこと。ガイドのトラブルシューティングに、WSL 起動用の bash.exe が先に解決される場合の失敗の症状と対処が記載されていること。case-auto-preparation-isolated.ts が終了コード 0 で完了し、期待値（3 件の preparation）が維持されていること。Design に無条件の恒常 skip を置かない規律と skip を未実行として記録する規律が記載されていること。反例条件: 環境前提の判定なしに試験が skip される。skip した試験が合格の根拠に使われる。case-auto-preparation-isolated.ts が 90 行目で失敗する。"
- id: TS-007
  target_item: AG-007
  verification: |-
    src/senpi/tools/tests/structure.test.ts と src/codex、src/antigravity の同じ構造試験を読み、相対指定子を解決した配置領域で判定することを確認する。検出を確認するため、src/senpi 配下の一時的な作業用の複製へ、他のホスト接続領域へ抜ける相対 import、src/common の外へ抜ける相対 import、bare の指定子を加えた試験用のファイルで判定関数を試し、いずれも違反として検出されることと、src/common へ解決される相対 import、自領域へ解決される相対 import、node: 組込みモジュール、bun:test が違反として検出されないことを確認する（原本は変更しない）。bun test ./src/senpi/、./src/codex/、./src/antigravity/ を実行する。commands_e2e.test.ts から削除済みの README 見出しを除外条件とする分岐がなくなったことを文字列検索で確認する。agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の 3 skill の scripts ディレクトリで bun run typecheck を実行し、型検査を品質検査経路へ組み込む試験（新規の試験ファイル。既存の case_run_scripts_typecheck.test.ts と local_package_typecheck.test.ts は型検査対象の組込みのために変更しない）を実行する。依存が未解決の場合に skip として表示されることを確認する。validateRelativePath をリポジトリ全体から文字列検索する。
  pass_criteria: "3 つのホスト接続領域の構造試験が、他のホスト接続領域へ抜ける相対 import、src/common の外へ抜ける相対 import、bare の指定子を違反として検出し、src/common と自領域へ解決される相対 import、node: 組込みモジュール、bun:test を違反として検出しないこと。3 領域の bun test が fail 0 件で合格すること。commands_e2e.test.ts に削除済みの見出しを参照する分岐が 0 件であること。3 skill の scripts の bun run typecheck が終了コード 0 であり、型検査を組み込む試験が integrity suite に存在すること。型検査を組み込む試験が、既存の型検査の試験ファイルを型検査対象の組込みのために変更していないこと（RA-001 によるテスト単位の timeout の付与を除く）。QG-4 の 3 cwd 分割の実行経路・対象ディレクトリが変わっていないこと。validateRelativePath の検索結果が 0 件であること。反例条件: 相対 import の盲点が残る。3 skill の scripts が型検査の対象外のまま残る。対象の一覧を保持する恒久台帳が新設されている。"
- id: TS-008
  target_item: AG-008
  verification: |-
    agentdev-workflow-case-run の scripts の README、agentdev-quality-gates 配布 references、case-run の配布 references を読む。meta.json の stdoutPath と stderrPath による退避ログの参照、終了コードと ok、結果の内訳による合否判定、scripts/self 配下の単独実行、番号の残骸と述語の語形を含む残存確認、import または値で固定している契約試験の検索の各記載を確認する。RA-003、RA-011、RA-012 が変更する配布物のファイルから textlint を文字列検索する（各リポジトリの textlint 運用を委任する旨の既存の記述は対象外）。
  pass_criteria: "各手順が配布物に記載されていること。変更した配布物のファイルに textlint の手順が 0 件であること。REQ 行と Design がこの項目のために追加されていないこと。反例条件: 退避ログをファイル名から推測して特定する手順が残る。走査件数の一致だけを合格の根拠にする手順が残る。textlint の手順が変更した配布物に残る。"
- id: TS-009
  target_item: AG-009
  verification: |-
    agentdev-workflow-templates Design の完了条件検証項目の記述ガイドラインの節と、Quality モデル Design の統制追加の前置規律の節と、req-define の配布 references の test-strategy-guides.md を読む。REQ-133-003、REQ-103-018、REQ-103-019、DEC-001 決定4、DEC-082 決定2 の条文が変更されていないことを確認する。issue_desc のテンプレートへ埋め込まれた要点が変更されていないことを確認する。
  pass_criteria: "記述ガイドラインに、工程の順序を完了条件に含める場合に順序が保証する対象を検証する条件を選ぶことと、恒久管理機構を作らない旨が記載されていること。test-strategy-guides.md の参照する運用基準の項目にこの選び方が含まれること。Design に、検知機構を追加すると判断した場合に既存の Decision が定める検出時機に従い、最も早い工程の既存 gate の中で検知を安全に実行できる位置に配置する規律と、検知機構の新設と新規 gate を要求しない旨が記載されていること。反例条件: 規律が検知機構の新設を要求している。DEC-082 決定2 と矛盾する検出時機を指示している。恒常的な機械検査を新設しない規定が変更されている。順序の実施を記録する台帳や承認を求める記述が追加されている。"
- id: TS-010
  target_item: AG-010
  verification: |-
    変更した .ts を持つ package の型検査、3 cwd 分割の bun test フル suite（./src/common/skills/repo-agentdev-integrity/scripts/、./src/、./.opencode/plugins/ ./scripts/ を直列に実行）、全量整合性チェック、配布依存境界 gate、push 前検証を実行する。変更前後で横断構造試験と型検査の検出結果を比較した記録と、既存統制の変更の仮説と検証結果の記録を確認する。RA-001 の抽出と選択を最終状態で再実行し、選択した test と it の呼出し（別名と連鎖した呼出しを含む）と選択したライフサイクルのフックのうちテスト単位の timeout を明示指定していないものが 0 件であることを機械的に確認する。各 PR 本文に、その PR で変更した既存統制の項目（テスト単位の timeout、QG-4 の並行抑制、CLI の引数契約、ocenv 試験の実行条件、横断構造試験、型検査の対象のうち該当するもの）の目的と仮説、対象範囲、維持条件、問題発生時の処置が残っているかを確認する。Decision ファイルに変更がないことを git diff で確認する。実装変更の差分（src/common 配下と RA-008 が変更する src/senpi、src/codex、src/antigravity 配下の追加行）に REQ-ID、DEC-ID、ADR-ID、docs/ への参照、開発用のトレーサビリティ情報が含れないことを文字列検索で確認する。
  pass_criteria: "いずれも終了コード 0 で合格すること。既存統制を変更した各項目について、目的と仮説、対象範囲、維持条件、問題発生時の処置が担当する PR 本文に記録されていること。最終状態で、選択した試験と選択したスコープのフックのうちテスト単位の timeout を明示指定していないものが 0 件であること。3 分割の fail が 0 件で、件数が直前実績と突合していること。Decision の新設と承認済みの Decision の変更がないこと。新規の gate、checker、恒久台帳、許容リストが追加されていないこと。src/common 配下とホスト接続領域の追加行に REQ-ID や docs/ 参照が 0 件であること。反例条件: いずれかが終了コード 0 以外で終わる。新規の検出違反が残る。Decision が新設されている。配布物の手順に REQ-060-008 などの REQ-ID が書かれる。"

# realization_actions: 実現面の変更方針（実現面変更方針の構造化ハンドオフ契約）。optional soft-contract
realization_actions:
- id: RA-001
  concern: 実測で時間のかかる子プロセス起動試験と、その準備・後片付けのライフサイクルのフックへテスト単位の timeout を明示指定する
  responsibility: |-
    追跡済みの *.test.ts のうち、子プロセスを起動する呼び出し（spawnSync、Bun.spawn(、execFileSync、execSync、execFile(、Bun.$、node:child_process の exec の import 宣言）を直接含むファイルを git grep で抽出する。exec( は RegExp.prototype.exec と区別できないため抽出語に使わない。抽出したファイルを 3 cwd 分割の正規形で junit の reporter 付きで直列に実行し、試験単位の時間が 1 秒以上の試験と、その試験のスコープで呼ばれるライフサイクルのフックを選択する。2026-12-25 の main c2d192374 での選択結果は、明示指定を持たない試験 9 件とフック 8 件（計 17 箇所、7 ファイル）であり、既に明示値を持つ試験は変更しない。選択した試験とフックへ bun test 実行形態契約「タイムアウト値」節の指針に沿ったテスト単位の timeout を明示指定する。明示指定は test または it の呼出し（これらに束縛した別名の呼出しと test.each 等の連鎖した呼出しを含む）では数値の末尾引数または options の timeout、フックの呼出しでは数値の末尾引数で行う。選択しなかった試験とフックへは明示指定を追加しない。子プロセスに timeout を指定する試験では、テスト単位の timeout を子プロセスの timeout を上回る値とする。抽出に使った語、抽出結果、選択に使った実測結果を検証記録へ残す。real-git-state.test.ts の fixture の後片付けは、Windows の共有違反（EBUSY、ENOTEMPTY）に対して上限付きの再試行を行い、再試行の上限に達した場合は失敗させる。変更前に選択したファイルを単独で実行し、変更後にも単独実行と並行実行を行い、テスト単位の最長時間（junit の reporter で取得）を検証記録へ残す（並行実行の採取は QG-4 の実行とは別に行う）。試験の検証目的を変えず、実 Git 操作を模擬へ置き換えない。既定 timeout の値、bunfig.toml、正規コマンドの --timeout は変更しない。
  ownership_hints:
  - scripts/self/release/scripts-behavior.test.ts
  - src/common/skills/agentdev-workflow-case-ready/scripts/tests/accept_definition_checks_git.test.ts
  - src/common/skills/repo-agentdev-integrity/scripts/tests/case_run_scripts_typecheck.test.ts
  - src/common/skills/repo-agentdev-integrity/scripts/tests/local_package_typecheck.test.ts
  - src/common/skills/repo-agentdev-integrity/scripts/tests/traceability_diff_and_policy.test.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/launcher.test.ts
  - src/common/tools/agentdev-gh/local/tests/runner-local.test.ts
  - src/common/skills/agentdev-workflow-case-auto/scripts/tests/real-git-state.test.ts
  intent: 並行負荷によって bun の既定 timeout で試験が打ち切られ、製品由来の失敗と区別できない事態をなくす
  verification_refs:
  - TS-001
  source_items:
  - AG-001
  - AG-010
- id: RA-002
  concern: targeted docs guard の直後に実行される試験 gate の遅延要因を特定して取り除く
  responsibility: |-
    cli.ts --workflow の実行後に残存する遅延要因（子プロセスの残存、ファイルハンドルの開放遅れ、ウイルス対策等の走査等）を、gate の実行前後でのプロセスと所要時間の観測によって特定し、調査結果を検証記録へ残す。要因を取り除ける場合は取り除き、取り除けない場合は RA-001 の timeout の明示指定で対処する。gate の順序を入れ替える回避を正規の手順として記載しない。いずれの場合も RA-001 の timeout の明示指定は行う。
  ownership_hints:
  - src/common/skills/agentdev-workflow-case-ready
  - src/common/skills/repo-agentdev-integrity/scripts/cli.ts
  intent: gate の順序の入れ替えによる回避を、原因の特定と timeout の明示指定へ置き換える
  verification_refs:
  - TS-001
  source_items:
  - AG-001
- id: RA-003
  concern: QG-4 配布 references へ重い検証の並行抑制、失敗明細の記録、結果の内訳による合否判定を記載し、知識文書の手順を実測と契約に合わせて訂正する
  responsibility: |-
    agentdev-quality-gates 配布 references（qg-4-final-acceptance.md）へ、同一の実行と重い検証の定義、同一の実行内で重い検証を並行して起動しないこと、重い検証に該当しない独立した軽い検証は並列のまま実施すること、並行して起動した重い検証の有無を既存の実行記録へ残すことを記載する。恒久証跡へ抽出する標準出力・標準エラーの要点には、失敗がある場合に失敗全件のテスト名と失敗メッセージを含めること、失敗明細を欠く出力を由来分類の根拠にしないことを記載する。checker 結果の合否は終了コードと ok、結果の内訳（failures を持つ checker は failures、持たない checker は results 等）で判定し、走査件数の一致だけを合格の根拠にしないことを記載する。テスト単位の timeout は試験側で明示指定するものであり、全体実行の timeout の指定とは別の層であること、fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合に限って単独再実行の結果を採用すること、同時に動いた事実だけでは原因とみなさず原因を確認できない fail を後の合格で取り消さないことを記載する。docs/knowledge/bun-test-output-accounting-pitfalls.md の CI=true が失敗明細を省くとする記載は、再現する条件を明記できない場合は 2026-12-25 の実測（bun 1.3.6、非 TTY・リダイレクトで差なし）に合わせて訂正する。docs/knowledge/windows-bun-test-spawn-timeout-classification.md の再実行の手順（コマンドラインの --timeout による単独再実行）は、最初の失敗の記録と、失敗メッセージから timeout や競合が原因と確認できた場合の単独再実行（テスト単位の timeout の明示指定後であることと実測時間の記録を含む）へ訂正する。Design への参照文言は置かず、REQ-ID を本文へ書かない。
  ownership_hints:
  - src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
  - docs/knowledge/bun-test-output-accounting-pitfalls.md
  - docs/knowledge/windows-bun-test-spawn-timeout-classification.md
  intent: 並行負荷による失敗と失敗明細の欠落由来の由来分類の反復をなくす
  verification_refs:
  - TS-001
  - TS-002
  - TS-003
  - TS-008
  - TS-010
  source_items:
  - AG-001
  - AG-002
  - AG-003
  - AG-008
- id: RA-004
  concern: QG-4 配布 references の分割① の起動対象を原本のパスへ修正し、分割① と分割② の重複と scripts/self 配下の扱いを記載する
  responsibility: |-
    agentdev-quality-gates 配布 references（qg-4-final-acceptance.md）の 3 cwd 分割実行の節で、分割① の起動コマンドを ./src/common/skills/repo-agentdev-integrity/scripts/ へ修正し、プレースホルダの説明を取り除く。分割① は分割②（./src/）に含まれるため、分割① は integrity suite の独立 gate として重複して実行し、和集合の件数突合では分割① を加算しないことを記載する。分割③ の対象に scripts/self 配下（golden による特性化試験、supervisor-bridge の試験を含む）が含まれること、Pester による *.Tests.ps1 は bun test の収集対象外であることを記載する。単独で確認する場合の bun test ./scripts/self/ と、bun test の対象指定はディレクトリ指定を既定とすることを記載する。test 件数の固定値は書かない。
  ownership_hints:
  - src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
  - scripts/git-hooks/pre-push
  - src/common/skills/repo-agentdev-integrity/scripts/tests/local_verification_gates.test.ts
  intent: 正規形の記載どおりに実行すると対象 0 件・終了コード 1 となる状態を解消する
  verification_refs:
  - TS-004
  - TS-010
  source_items:
  - AG-004
- id: RA-005
  concern: 配布依存境界 checker の CLI の引数解析を標準 API へ移行し、root の必須指定と定義していないフラグ・位置引数の拒否へ合わせる
  responsibility: |-
    check_distribution_boundary_cli.ts の手書きの引数解析を node:util の parseArgs へ移行する。parseArgs は strict の既定のまま CLI 内で呼び、strict を緩めた共通の wrapper を経由しない。公開仕様は --root <パス>（必須）、--profile <値>、--json とする。parseArgs が位置引数と定義していないフラグに対して投げる例外を捕捉し、検査を実行せず終了コード 2 で停止する。--root の必須、--root の値が空文字列でないこと、--profile の値域は parseArgs の後段の意味検証として行い、現行どおり終了コード 2 で停止する。トークン走査による手書きのオプション解析を残さない。--help は現行でも定義していないため、定義していないフラグとして終了コード 2 で停止する。help の新設は行わない。標準 API が受理する --root=<パス> の形式は公開仕様として保証せず、README や Design に記載しない。check_distribution_boundary.ts の zero-targets の警告文を、CLI が実際に受理する引数と一致させる。CLI 冒頭の契約コメントと trusted-distribution-gate の README の起動コマンドを更新する。契約試験へ、引数なし、--root <パス>、--root= （空値）、定義していないフラグ、位置引数、zero-targets（検査対象の projection が 0 件の場合と除外規則で全件が除かれた場合）の各ケースを加える。契約試験が CLI を子プロセスで起動する形で書かれる場合は、その試験にテスト単位の timeout を明示指定する。呼出し箇所の参照を固定している契約試験（distribution_boundary_routing_contract.test.ts）は、entrypoint と profile のトークンに加えて --root の指定を検証する。配布物の呼出し箇所（case-run の SKILL.md と委譲の参照文書、case-close の参照文書）は --root を明示指定する形へ更新する。epic-wave-close.md は実行コマンドを STEP-3-1 と同一と参照していることを確認する。docs/designs/skills/agentdev-authoring.md の checker 起動の記載（--profile source のみを記す）へ --root の指定を加える。変更前に、契約変更の対象外の形式（--root <パス> の指定、--profile source と --json の付加、--root <パス> と --profile の不正な値）と zero-targets の 2 形式の出力（終了コード、stdout、stderr）を採取し、変更後の出力と比較した記録を検証記録へ残す。変更対象のファイルは copy 投影（.opencode/skills/repo-agentdev-integrity/trusted-distribution-gate/ 配下の同一ファイル）へ同じ変更単位で写し取る。互換層を残さない。共通 CLI 契約（cli_utils.ts）とその契約試験は変更しない。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary_cli.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/README.md
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.test.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts
  - src/common/skills/agentdev-workflow-case-run/SKILL.md
  - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
  - src/common/skills/agentdev-workflow-case-close/references/docs-and-design-promotion.md
  - src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md
  - docs/designs/skills/agentdev-authoring.md
  - .opencode/skills/repo-agentdev-integrity
  intent: 指定した検査対象 root とは別のディレクトリを黙って検査して合格を返す経路をなくす
  verification_refs:
  - TS-005
  - TS-010
  source_items:
  - AG-005
  - AG-010
- id: RA-006
  concern: ocenv.test.ts の環境前提条件を明示的に判定し、橋のガイドへ WSL 起動用の bash.exe が先に解決される場合の対処を追記する
  responsibility: |-
    ocenv.test.ts に、PATH 上の bash が MSYS 互換であることを判定する環境前提条件を加える。判定は PATH 上の bash の解決先のパスで行い、MSYS 互換でない bash.exe（C:\Windows\System32 配下の WSL 起動用のもの）を試験のために起動しない。前提が満たされる場合は従来どおり全試験を実行する。前提が満たされない場合は、skip 理由に解決した bash と正規整備手段を示して bun:test の正式な skip として表示する。ocenv 本体に試験用の注入点は置かない。docs/guides/supervisor-credential-bridge.md の前提は現行のままとし、トラブルシューティングへ、WSL 起動用の bash.exe（C:\Windows\System32）が MSYS 互換の bash より先に解決される場合の失敗の症状と対処を追記する。
  ownership_hints:
  - scripts/self/supervisor-bridge/ocenv.test.ts
  - docs/guides/supervisor-credential-bridge.md
  intent: 環境の差によって 13 件が一斉に失敗し、由来の特定を反復する事態をなくす
  verification_refs:
  - TS-006
  source_items:
  - AG-006
- id: RA-007
  concern: case-auto-preparation-isolated.ts の fixture へ 3 件目の preparation を復元して期待値との不整合を解消する
  responsibility: |-
    #4332（6a18aae29）が paths から .agentdev/config/github-route.json を除いた際に、期待値（3 件の preparation）の更新が漏れていることを確認する。期待値を減らさず、fixture へ 3 件目の preparation を復元する。復元するパスは script が準備する一時的な検証環境に実際に作成できるものとし、リポジトリに存在しない .agentdev/config/github-route.json への依存を意図的に戻さない。REQ-034-049（準備と case-close の重なり）と REQ-034-050（同時実行数と開始間隔）の検証目的は変えない。修正後に script を実行し、終了コード 0 と summary を確認する。
  ownership_hints:
  - scripts/self/release/case-auto-preparation-isolated.ts
  intent: 手動 live 検証 script が恒常的に失敗する状態を解消する
  verification_refs:
  - TS-006
  source_items:
  - AG-006
- id: RA-008
  concern: ホスト接続領域の横断構造試験が相対 import の解決先で判定するように修正する
  responsibility: |-
    src/senpi、src/codex、src/antigravity の各 structure.test.ts の判定を、指定子の文字列の一致から、指定子をファイルの位置から解決した結果の配置領域の分類へ変更する。許容する集合は、src/common へ解決されるもの、自領域へ解決されるもの、node: の組込みモジュール、bun:test とし、それ以外（他のホスト接続領域へ抜ける相対 import、src/common の外へ抜ける相対 import、bare の指定子）をすべて違反として検出する。マルチホスト原本モデル Design と README の拘束条件は変更しない。変更前後の検出結果を比較して誤検出が 0 件であることを確認する。
  ownership_hints:
  - src/senpi/tools/tests/structure.test.ts
  - src/codex
  - src/antigravity
  intent: 拘束条件として定めた他のホスト接続領域を参照しないことを、試験が実際に検出できるようにする
  verification_refs:
  - TS-007
  source_items:
  - AG-007
  - AG-010
- id: RA-009
  concern: commands_e2e.test.ts の死に分岐を取り除く
  responsibility: |-
    削除済みの README 見出しを除外条件とする分岐を取り除く。試験の他の検証目的は変えない。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts
  intent: 到達しない除外条件が検証の網羅の判断を曖昧にする状態を解消する
  verification_refs:
  - TS-007
  source_items:
  - AG-007
- id: RA-010
  concern: 型検査経路に組み込まれていない skill の scripts を品質検査経路の型検査へ組み込む
  responsibility: |-
    agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の 3 skill の scripts ディレクトリを、case-run scripts と同じ構成（tsconfig.json + package.json による typecheck 実行構成）にする。agentdev-decision-file-manager と agentdev-epic-tracker は tsconfig.json と package.json を実追加し、agentdev-skill-resolution は package.json を実追加する（既存の tsconfig.json は置き換えない）。既存の設定を生かし、残り 17 package へは広げない。integrity suite に、各ディレクトリの bun run typecheck が終了コード 0 であることを検証する試験を新規の試験ファイル（skill_scripts_typecheck.test.ts）で加える（既存の case_run_scripts_typecheck.test.ts と local_package_typecheck.test.ts は変更しない）。新規の試験は子プロセスを起動するため、テスト単位の timeout を明示指定する。依存が未解決の場合は合格として扱わず、bun:test の正式な skip として表示する。QG-4 の 3 cwd 分割の実行経路・対象ディレクトリを変えない。
  ownership_hints:
  - src/common/skills/agentdev-decision-file-manager/scripts
  - src/common/skills/agentdev-epic-tracker/scripts
  - src/common/skills/agentdev-skill-resolution/scripts
  - src/common/skills/agentdev-workflow-case-run/scripts/package.json
  - src/common/skills/agentdev-workflow-case-run/scripts/tsconfig.json
  intent: 3 skill（agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution）の scripts が型検査の対象外のまま残る状態を解消する
  verification_refs:
  - TS-007
  source_items:
  - AG-007
- id: RA-011
  concern: run-gate の README へ退避ログの参照規則を記載する
  responsibility: |-
    agentdev-workflow-case-run の scripts の README の run-gate.ts の説明へ、退避ログの参照は meta.json の stdoutPath と stderrPath が示すパスで行い、ログファイル名からの推測で特定しないことを記載する。
  ownership_hints:
  - src/common/skills/agentdev-workflow-case-run/scripts/README.md
  intent: 複数の退避ログの中から別の実行のログを読み誤ることを防ぐ
  verification_refs:
  - TS-008
  source_items:
  - AG-008
- id: RA-012
  concern: case-run の手順へ残存確認の語形と契約試験の検索を記載する
  responsibility: |-
    agentdev-workflow-case-run の配布物（SKILL.md と references）のうち、完了証拠の再検索と影響範囲の確認を指示する箇所へ、次を記載する。廃止した識別子や語の残存確認は、完全一致の再検索に加えて、番号の残骸と述語の語形のクラスも検索対象に含めること。実装を変更する場合は、当該実装を import または値として固定している契約試験を検索し、同一の変更単位で更新すること。REQ-ID は本文へ書かない。
  ownership_hints:
  - src/common/skills/agentdev-workflow-case-run/SKILL.md
  - src/common/skills/agentdev-workflow-case-run/references
  intent: 再検索の 0 件と試験の追随確認で、語形の差と試験による固定の見落としをなくす
  verification_refs:
  - TS-008
  - TS-010
  source_items:
  - AG-008
- id: RA-013
  concern: req-define の test strategy 記述ガイドの参照する運用基準へ工程の順序を含む完了条件の選び方を加える
  responsibility: |-
    agentdev-workflow-req-define 配布 references の test-strategy-guides.md の「共通 pass_criteria と正規所有」節へ、共通の合格条件の運用基準を agentdev-workflow-templates Design の test strategy 記述ガイドラインへ参照する文の項目に、工程の順序を完了条件に含める場合の条件の選び方を加える。規定の本文は Design が持つため、配布物へ本文を複製しない。
  ownership_hints:
  - src/common/skills/agentdev-workflow-req-define/references/test-strategy-guides.md
  intent: 順序を含む完了条件を検証可能な形で書かせ、順序の実施を確認するために台帳や承認を増やすことを防ぐ
  verification_refs:
  - TS-009
  - TS-010
  source_items:
  - AG-009

# review_dispositions: 採否判断（covered / rejected 等）の記録。optional soft-contract
review_dispositions:
- id: RD-001
  source_ru: RU-0355
  source_item: 要件化の方向-1
  disposition: covered
  reason_code: adopted
  reason: テスト単位の timeout の明示指定を REQ-060-008 と bun test 実行形態契約に定め、重い検証の並行抑制を QG-4 Design と配布 references の手順に、失敗明細の記録を QG-4 Design と配布 references の手順に定めた（AG-001〜003）。targeted docs guard 直後の timeout は RA-001、RA-002 で扱う。重い検証の並行抑制は Design と手順のみに記載し REQ 行を追加しない形で確定した（Q1 の回答。監督が伝達。2026-12-25）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items: []
- id: RD-002
  source_ru: RU-0355
  source_item: 要件化の方向-2
  disposition: covered
  reason_code: adopted
  reason: RU-0355 が主、RU-0360 が従とする対象関係を維持した（AG-010(2)、CR-013）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items: []
- id: RD-003
  source_ru: RU-0355
  source_item: 要件化の方向-3
  disposition: covered
  reason_code: adopted
  reason: ocenv.test.ts の失敗を文書化済み前提の違反として実測で特定し、case-auto-preparation-isolated.ts の失敗を commit 6a18aae29（#4332）起因の期待値の不整合として修正対象にした（AG-006、RA-006、RA-007）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items: []
- id: RD-004
  source_ru: RU-0355
  source_item: 要件化の方向-4
  disposition: covered
  reason_code: adopted
  reason: 分割① の起動対象を原本のパスへ修正し（AG-004、RA-004）、checker の CLI を標準 API の引数解析と root の必須指定へ合わせ、定義していないフラグと位置引数の拒否と zero-targets の無効実行扱いの規定を Design に定めた（AG-005、ACT-DESIGN-005、ACT-DESIGN-006、RA-005）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items: []
- id: RD-005
  source_ru: RU-0355
  source_item: 要件化の方向-5
  disposition: covered
  reason_code: adopted
  reason: 挙げられた手順を配布物の手順へ反映した（AG-008、RA-003、RA-011、RA-012）。re-grep 0 件の記録は REQ-007-001 と REQ-007-002 が既に要求するため追加の規定は設けていない。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items: []
- id: RD-006
  source_ru: RU-0355
  source_item: 要件化の方向-6
  disposition: covered
  reason_code: adopted
  reason: 工程順序を受入条件に含める場合の検証条件の選び方を完了条件検証項目の記述ガイドラインへ、検知の配置を統制追加の前置規律へ、重い検証の並行抑制を QG-4 Design へ反映した（AG-002、AG-009、ACT-DESIGN-003、ACT-DESIGN-007、ACT-DESIGN-008、RA-013）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items: []
- id: RD-007
  source_ru: RU-0355
  source_item: 要件化の方向-7
  disposition: partially_covered
  reason_code: stale_target
  reason: 横断構造試験の相対 import の検出、commands_e2e.test.ts の死に分岐、型検査経路に組み込まれていない skill の scripts の組込みは引き受ける（AG-007、RA-008〜010）。validateRelativePath の単体試験は対象の実体が現行ツリーに存在しないため採用しない（CR-007）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: 要件化の方向
    checked_at_commit: null
  related_removed_items:
  - Sources-INT02-validateRelativePath
- id: RD-008
  source_ru: RU-0355
  source_item: Sources-LRN16-textlint-stage
  disposition: rejected
  reason_code: out_of_scope
  reason: ADF は文章表層品質の共通自動検査機構を持たず（REQ-053-001）、textlint guard は廃止済み（DEC-082 決定1）であるため、要件化しない（AG-008(3)、CR-006）。
  evidence:
    path: docs/requirements/REQ-053.md
    section: 要求
    checked_at_commit: null
  related_removed_items: []
- id: RD-009
  source_ru: RU-0355
  source_item: Sources-LRN16-wrapper-skip
  disposition: covered
  reason_code: adopted
  reason: 無条件の恒常 skip を置かず、環境前提条件の明示的な判定と skip 理由の表示を伴う場合に限って test.skip を使い、skip を未実行として記録する規律を bun test 実行形態契約に定めた（AG-006(3)、ACT-DESIGN-002）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: Sources
    checked_at_commit: null
  related_removed_items: []
- id: RD-010
  source_ru: RU-0355
  source_item: Sources-INT14-item2-item4
  disposition: covered
  reason_code: adopted
  reason: QG-4 分割① のパスと zero-targets 系はこの変更が引き受ける（AG-004、AG-005）。item 1 と item 3（git cherry の判定基準、worktree 操作文書の記述）は RU-0357 が所有するため対象外とする。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: Sources
    checked_at_commit: null
  related_removed_items: []
- id: RD-011
  source_ru: RU-0355
  source_item: Sources-LRN03-qg4-four-roles
  disposition: partially_covered
  reason_code: adopted
  reason: 4 分担の並列実行は作業ツリーの配布物と Design に文書化されていないため、並列の構成は新設せず、同一の実行内で重い検証を並行して起動しない規定のみを QG-4 Design と配布 references の手順へ反映した（AG-002、ACT-DESIGN-003、RA-003）。4 役割分担の Design 化は Q1 の回答により採用しない（監督が伝達。2026-12-25）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: Sources
    checked_at_commit: null
  related_removed_items: []
- id: RD-012
  source_ru: RU-0355
  source_item: Sources-INT02-preexisting-fails
  disposition: covered
  reason_code: adopted
  reason: ocenv.test.ts の 13 件は PATH 上の bash の解決先による文書化済み前提の違反、case-auto-preparation-isolated.ts の 90 行目は commit 6a18aae29（#4332）起因の期待値の不整合と実測と Git 履歴で確定し、それぞれ RA-006、RA-007 で扱う（AG-006、CR-003、CR-008）。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: Sources
    checked_at_commit: null
  related_removed_items: []
- id: RD-013
  source_ru: RU-0355
  source_item: Sources-INT02-timeout-counts
  disposition: covered
  reason_code: adopted
  reason: 出典の件数（1449 件、git clone 停止を伴う 2 試験）は実測と一致しないため、実測を根拠に要件を定めた（CR-008）。件数の差は 2026-11-30 から 2026-12-21 にかけて削除された integrity suite の試験ファイルによるものと推定する。
  evidence:
    path: .agentdev/backlog/req-units/RU-0355.md
    section: Sources
    checked_at_commit: null
  related_removed_items: []

# assembly_evidence: 局所修正・追記の組立検査証拠（assemble-draft-section 0.3.0）。optional soft-contract
# ドラフト保存の前に assemble-draft-section.ts の既定実行（書込みなし）で生成し、1 操作 1 エントリで記録する
assembly_evidence:
# ACT-REQ-001 op 1/1 (要件表の末尾へ REQ-060-008 を追記)
- target_file: docs/requirements/REQ-060.md
  target_content_sha256: 8447769ff13c2db98b0c144b6886bfb2856bf667e49be5ee2b2c9375398ef435
  check_scope:
    heading: "## 要件"
    start_line: 12
    end_line: 23
  execution_conditions:
    operation: replace
    old_text_sha256: b2044560b970f054b0b03e5279435fe3d62dc036a00b064796b047023754cac3
    new_text_sha256: b67ede8d575231a221b3e5a348fd226416967019ecfd2e15f8667cd6e0fe8a5f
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
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-REQ-002 op 1/1 (適用範囲の対象へテスト単位の timeout の明示指定を加える)
- target_file: docs/requirements/REQ-060.md
  target_content_sha256: 4b2c5a24ac91d3bd7ebde233e15ac0a849a30ca5169520b84205f141e16cec67
  check_scope:
    heading: "## 適用範囲"
    start_line: 25
    end_line: 28
  execution_conditions:
    operation: replace
    old_text_sha256: f1f8511d0f4de588efd36c2122205d86072744e48e44bfa3b9c293647046f51e
    new_text_sha256: ae2dd4fc4357f9485605d15d85f955554c4d9c80d30a944772d8c11625dce45c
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
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-001 op 1/1 (タイムアウト値の節へテスト単位の timeout の規定を追記)
- target_file: docs/designs/integrity/references/bun-test-execution.md
  target_content_sha256: 59c5298d1759f93f7ae22b19902ac2938bc1e6ff6eaa88227aedf2d5ee2f6474
  check_scope:
    heading: "### タイムアウト値"
    start_line: 52
    end_line: 57
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 87ddc795684c9cf0fdadeabb8b0b62ac2451e9cd4b8a13b03e3a8a290d08fd92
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
    changed_lines_count: 5
    added: 5
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-002 op 1/1 (実行形態規律（集約）の節へ対象指定と条件付き skip の規律を追記)
- target_file: docs/designs/integrity/references/bun-test-execution.md
  target_content_sha256: 52d24c36bef25cd0ee5114fab4e26d04109585e67a459f95abe9d42039c34a3d
  check_scope:
    heading: "### 実行形態規律（集約）"
    start_line: 43
    end_line: 51
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: af467728d97dc4e5785fcc72a7f7bad636a7f1e6e481cfa0171da3f69fd869ab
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
    changed_lines_count: 5
    added: 5
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-003 op 1/1 (QG-4 bun test 実行形態契約の節へ重い検証の並行抑制等を追記)
- target_file: docs/designs/skills/agentdev-quality-gates.md
  target_content_sha256: 2514604125e4827afba8c44b14cd08a874c7c1b6e8307ef00dd4be5f3f76d1ba
  check_scope:
    heading: "## full integrity suite 合格基準（QG-4）における bun test 実行形態契約"
    start_line: 72
    end_line: 98
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 325493472a1c3afea98da460c3d6caa2c7b9ddaf2b1cf63d96273d3f1c597078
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
    changed_lines_count: 6
    added: 6
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-004 op 1/1 (QG-4 検証証拠の再利用と再実行条件の節へ失敗明細の記録を追記)
- target_file: docs/designs/skills/agentdev-quality-gates.md
  target_content_sha256: 94ff0707db2c6e51c496ced69b190ee195c7e95d1b1160a16697f5c4440cda60
  check_scope:
    heading: "## QG-4 検証証拠の再利用と再実行条件"
    start_line: 105
    end_line: 116
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 32af9daba55f6e54b6a232a25390486af925fd02a23d1f4f081150f076b415ce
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
    changed_lines_count: 2
    added: 2
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-005 op 1/1 (checker 共通実行契約の節へ check_distribution_boundary_cli.ts の引数契約を追記)
- target_file: docs/designs/integrity/checker-execution-contracts.md
  target_content_sha256: 6bfb3e1dc0645fb00f7bbc96e9e793b95b7a9e40b9e2e7640845c1663a965427
  check_scope:
    heading: "## checker 共通実行契約"
    start_line: 30
    end_line: 38
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: c8c1eb1b0456d0e82780176621efb564359c5d33572a219494ffb35e233acc87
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
    changed_lines_count: 2
    added: 2
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-006 op 1/1 (最終 gate の契約の節へ --root 必須と zero-targets の扱いを追記)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 9b91156b9f1df9fc5314b6a103b3d77780dc343549f0c9db1d82538d04d82496
  check_scope:
    heading: "## 最終 gate の契約"
    start_line: 131
    end_line: 142
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 7ab74d535df53b818b846b04a3683661e267da90febaeb5a058c0e0d2f3d3e13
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
    changed_lines_count: 2
    added: 2
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-007 op 1/1 (統制追加の前置規律の節へ検知機構の配置の規律を追記)
- target_file: docs/designs/quality/quality-gate-model.md
  target_content_sha256: 72716dcbeae42e905167458476b07abb8acca0daca3892f08c2f5372730d9883
  check_scope:
    heading: "### 統制追加の前置規律（REQ-103-018・019）"
    start_line: 141
    end_line: 144
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 6aab4222b58269a552005625726d882a8fedca57ed176ae19233fbc0fbc00296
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
    changed_lines_count: 2
    added: 2
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-008 op 1/1 (完了条件検証項目の記述ガイドラインの節へ工程の順序を含める場合の選び方を追記)
- target_file: docs/designs/skills/agentdev-workflow-templates.md
  target_content_sha256: 6ac3f390e736a58c02f2d1d58b3d7ba3d8f54a91d730be4af09ccbb6edf912bf
  check_scope:
    heading: "## 完了条件検証項目の記述ガイドライン（AG-006）"
    start_line: 66
    end_line: 89
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 9bcc84a4ca7e187dd07b8afea2ba35fc16b70da38ce6d24aaf3ecf2f500aceee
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
    changed_lines_count: 4
    added: 4
    removed: 0
  executed_at: "2026-12-25T03:29:40.723Z"
# ACT-DESIGN-009 op 1/1 (実行系の実機制約（node/bun）の節の spawnSync 型試験の固定 timeout の段落を参照へ更新)
- target_file: docs/designs/integrity/checker-execution-contracts.md
  target_content_sha256: ac79d541b964b9e7ea1e4756237eae53fa2d00d23b3618a6676cace8b53e9e0a
  check_scope:
    heading: "## 実行系の実機制約（node/bun）"
    start_line: 106
    end_line: 113
  execution_conditions:
    operation: replace
    old_text_sha256: 865860ed3015c0552d16169a361abdd9e05c08eea184976693384b024d85c703
    new_text_sha256: 60f6692a1eca73b580efd517d88884457b459c120f082dda993eae912e95c70c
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
    added: 1
    removed: 3
  executed_at: "2026-12-25T03:29:40.723Z"

# important_change_notices: STEP-9 のドラフト保存より前に実行出力へ通知した重要変更の記録（通知日時、対象の ACT-ID、通知の要旨）
important_change_notices:
- notified_at: "2026-12-25T07:48:37+09:00"
  act_ids:
  - ACT-REQ-001
  - ACT-REQ-002
  - ACT-DESIGN-001
  - ACT-DESIGN-002
  - ACT-DESIGN-003
  - ACT-DESIGN-004
  - ACT-DESIGN-005
  - ACT-DESIGN-006
  - ACT-DESIGN-007
  - ACT-DESIGN-008
  - ACT-DESIGN-009
  summary: |
    既存の正規成果物への重要変更を通知した。(1) 配布依存境界 checker の CLI は検査対象の root を --root で必須指定とし、定義していないフラグ、位置引数、空の root 値を終了コード 2 で停止する（ACT-DESIGN-005、ACT-DESIGN-006）。破壊的な契約変更であり、--root を渡さない既存の呼出しは更新まで停止する。呼出し箇所、README、copy 投影、agentdev-authoring Design を同じ変更単位で更新する。理由は、引数の解釈が独自の解析に依存し、対象 0 件が正常終了として報告されるためである。
    (2) REQ-060 へ 1 行（REQ-060-008 テスト単位の timeout の明示指定）を追加し、適用範囲を更新する（ACT-REQ-001、ACT-REQ-002）。bun test 実行形態契約にタイムアウト値と実行形態規律の節を加え、checker 実行契約 Design の実行系の節は同契約を参照する（ACT-DESIGN-001、ACT-DESIGN-002、ACT-DESIGN-009）。理由は、子プロセスを起動する試験がテスト単位の既定 timeout に依存し、負荷下で打ち切られた結果が由来不明の fail として扱われていたためである。
    (3) QG-4 の合格基準に、同一の実行内で重い検証を並行して起動しないことと、並行して起動した事実がある実行の fail の扱いを加える。失敗を含む検証証跡に失敗全件のテスト名と失敗メッセージを含める（ACT-DESIGN-003、ACT-DESIGN-004）。
    (4) Design に、検知機構を新設する場合の配置の規律と、工程の順序を完了条件に含める場合の条件の選び方を加える（ACT-DESIGN-007、ACT-DESIGN-008）。
    想定される影響: CLI の呼出し側は --root を指定する更新が必要であり、更新までの既存の呼出しは終了コード 2 で停止する。QG-4 のフル suite は重い検証を並行させずに実行するため、所要時間が伸びて全体実行の上限 (600 秒) を指定する再実行が増え得る。Decision は新設せず、承認済みの Decision の記述は変更しない。
    確定済み: この通知の後に、利用者が Q1 と Q2 に回答し（監督が伝達。2026-12-25）、あわせて timeout の明示指定の対象の限定と fail の扱いを指示した。Q1 は Design と手順のみに記載し REQ 行を追加しない形、独立した軽い検証は並列のままとして確定した。Q2 は agentdev-decision-file-manager、agentdev-epic-tracker、agentdev-skill-resolution の 3 skill のみ（既存の設定を生かし、残り 17 package へは広げない）として確定した。timeout の明示指定は 38 ファイルのうち実測で時間のかかる試験（1 秒以上）とその準備・後片付けのフックに限り、全試験への一律の指定はしない。fail は最初の失敗を記録し、timeout や競合が原因と確認できた場合だけ単独で再実行した結果で判定し、同時に動いた事実だけでは原因とみなさず、原因が分からない失敗を後の合格で取り消さない。対象の根拠は main c2d192374 の実測による。回答と指示で確定した内容は、この記録のとおり draft へ反映した。
    未確認・前提: 並行抑制の効果は未実測であり、仮説として Case の記録へ残す。

# boundary_risk_analysis: 変更誘発境界リスク分析（5観点境界）の確認記録。導出した case-specific risk は test_strategy へ投影する
boundary_risk_analysis:
  change_summary: 子プロセスを起動する試験のうち実測で時間のかかる試験とその準備・後片付けへテスト単位の timeout を明示指定し、QG-4 で同一実行内の重い検証の並行を抑止し、失敗明細を証跡へ含める。分割① の起動対象を原本のパスへ修正する。配布依存境界 checker の CLI の引数解析を標準 API へ移行し root を必須とする。環境起因の試験と手動検証 script を整理する。横断構造試験と型検査の対象を補強する。検知の配置と順序を含む完了条件の選び方を Design へ反映する。既存統制を変更する項目には維持条件と問題発生時の処置を明示し、Case の記録へ残す。
  observations:
  - viewpoint: dependency boundary
    crosses_boundary: true
    change: REQ-060 と Design 6 文書を変更する。配布物（agentdev-quality-gates、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-workflow-req-define、repo-agentdev-integrity）の手順と実装を変更する。checker 実行契約 Design の実行系の節は、同じ Design の references の「タイムアウト値」節を参照する。
    risk: Design と配布 references の記述が食い違う。CLI の引数契約の変更に呼出し箇所の更新が追随しない。checker 実行契約 Design の 2 つの節の更新の一方が漏れる。
    verification_refs:
    - TS-001
    - TS-002
    - TS-005
    - TS-010
  - viewpoint: client/server boundary
    crosses_boundary: false
    change: GitHub や外部サービスとの入出力の契約は変更しない。
    risk: なし。
    verification_refs: []
  - viewpoint: execution boundary
    crosses_boundary: true
    change: QG-4 の実行形態に同一実行内の重い検証の並行抑制が加わる。失敗明細の記録が手順になる。環境前提が満たされない場合の ocenv.test.ts の挙動が skip を表示する形へ変わる。
    risk: 重い検証の直列化によって QG-4 の所要時間が伸びる。失敗明細を省略した出力が由来分類の根拠に使われる。環境前提の判定が誤り、試験が実行されるべき環境で skip される。
    verification_refs:
    - TS-002
    - TS-003
    - TS-006
  - viewpoint: build/runtime boundary
    crosses_boundary: true
    change: 配布依存境界 checker の CLI の引数解析を node:util の parseArgs へ移行する。型検査経路に組み込まれていない 3 skill の scripts へ package.json を（うち 2 skill は tsconfig.json も）追加し、型検査を品質検査経路へ組み込む。試験へ timeout を明示指定する。
    risk: CLI の引数契約の変更により既存の呼出しが終了コード 2 で停止する。追加した package.json が配布構成（tests の非配布、依存整備の対象）と矛盾する。明示指定した timeout が小さすぎて並行時の試験が打ち切られる。
    verification_refs:
    - TS-005
    - TS-007
    - TS-010
  - viewpoint: environment propagation boundary
    crosses_boundary: true
    change: Windows 環境で PATH 上の bash の解決先、fixture の後片付けの共有違反、複数の bun test プロセスの並行を扱う。配布物の Markdown と Design を編集する。
    risk: 環境前提の判定が Windows と MSYS のパス形式の差で誤る。共有違反の再試行の上限に達して失敗する。編集時に文字符号化と行末が壊れる。
    verification_refs:
    - TS-001
    - TS-006
    - TS-010

# split_forecast: SPLIT 予兆の意味評価の記録。計測値は補助情報であり、SPLIT 要否は意味評価で判断する
split_forecast:
- target: REQ-060
  metrics:
    requirement_lines: 8
    concern_classifications: 1
    artifact_types: 1
  signals: {}
  assessment: 7 行に 1 行を追加して 8 行となる。追加する行は bun test の実行形態の統一と逸脱検知という既存の関心に収まる。SPLIT 候補と評価しない。
  proposal: SPLIT の提示は不要。APPEND と適用範囲の UPDATE を継続する。

# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: true
  decomposition:
  - key: U1
    name: テスト単位の timeout と環境起因の試験の整理
    includes:
    - REQ-060 の保存 (ACT-REQ-001、ACT-REQ-002)
    - bun test 実行形態契約の更新 (ACT-DESIGN-001、ACT-DESIGN-002)
    - 子プロセスを起動する試験のうち実測で時間のかかる試験とその準備・後片付けへの timeout の明示指定と targeted docs guard 直後の遅延要因の調査 (RA-001、RA-002)
    - ocenv.test.ts の環境前提条件の判定と橋のガイドの更新、case-auto-preparation-isolated.ts の fixture の復元 (RA-006、RA-007)
    depends_on: []
  - key: U2
    name: QG-4 の重い検証の並行抑制、失敗明細の記録と分割① の起動対象
    includes:
    - QG-4 Design の更新 (ACT-DESIGN-003、ACT-DESIGN-004)
    - QG-4 配布 references と知識文書の更新 (RA-003、RA-004)
    depends_on: []
  - key: U3
    name: 配布依存境界 checker の root 指定契約と case-run、case-close の配布物の手順
    includes:
    - 配布依存境界 Design と checker 共通実行契約、checker 実行契約 Design の実行系の節の更新 (ACT-DESIGN-005、ACT-DESIGN-006、ACT-DESIGN-009)
    - CLI、契約試験、README、呼出し箇所、copy 投影、agentdev-authoring Design の更新 (RA-005)
    - run-gate の README と case-run の手順の更新 (RA-011、RA-012)
    depends_on: []
  - key: U4
    name: 構造試験・型検査の補強と Design の規律の追加
    includes:
    - ホスト接続領域の横断構造試験、commands_e2e.test.ts の死に分岐、型検査経路に組み込まれていない 3 skill の scripts の組込み (RA-008〜010)
    - 統制追加の前置規律と完了条件検証項目の記述ガイドラインの更新 (ACT-DESIGN-007、ACT-DESIGN-008)
    - 配布の test strategy 記述ガイドの参照の更新 (RA-013)
    depends_on: []
  wave_hints:
  - 4 単位は変更するファイルが重ならない。checker 実行契約 Design の更新は U3 に、QG-4 Design の更新は U2 にまとめる。
  - U1 の RA-002 (遅延要因の調査) は case-ready の scripts 配下を扱うため、U1 の RA-001 と同じ変更単位で行う。
  - U4 の RA-008 と RA-010 は integrity suite に試験を加える (RA-010 は新規の試験ファイル)。U3 の RA-005、RA-011、RA-012 は trusted-distribution-gate 配下と case-run、case-close の配布物を変更する。RA-005 は copy 投影（.opencode 配下の同一ファイル）も同じ変更単位で変更する。
  - QG-4 のフル suite は全体の最後に、重い検証を並行させずに実行する。
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

RU-0355 の要件ドラフト。子プロセスを起動する 38 の試験ファイルのうち、実測で時間のかかる試験（1 秒以上）と、その準備・後片付けのフックに限ってテスト単位の timeout を明示指定し、全試験への一律の指定はしない。2026-12-25 の main の実測では 1 秒以上の試験は 53 件（8 ファイル）で、9 件とスコープ内のフック 8 件が明示指定を持たない。fail は最初の失敗を記録し、失敗メッセージから timeout や競合が原因と確認できた場合だけ単独で再実行した結果で判定する。再実行でも fail となる場合は通常の由来分類で確定する。同時に動いた事実だけでは原因とみなさず、原因が分からない失敗を後の合格で取り消さない。QG-4 最終受け入れでは同一の実行内で重い検証を並行して起動せず、独立した軽い検証は並列のまま実施する（Design と手順にのみ記載し、REQ 行は追加しない）。失敗を含む検証証跡には失敗全件のテスト名と失敗メッセージを読み取り可能な形で含める。

QG-4 分割① の起動対象を tests を保持する原本のパスへ修正する。配布依存境界 checker の CLI は検査対象 root を --root で明示指定することを必須とし、引数解析を標準 API へ移行して定義していないフラグと位置引数を検査エラーとして停止する。対象 0 件を無効実行として報告する。

ocenv.test.ts の 13 件の失敗は PATH 上の bash の解決先による文書化済み前提の違反であり、case-auto-preparation-isolated.ts の失敗は #4332 が fixture から 1 件を除いた後に期待値が追随しなかった不整合である。横断構造試験の相対 import の盲点、commands_e2e.test.ts の死に分岐、型検査経路に組み込まれていない 3 skill の scripts を補強する。検知機構を新設する場合の配置と、工程の順序を完了条件に含める場合の条件の選び方を Design へ反映する。既存統制を変更する項目には維持条件と問題発生時の処置を明示する。

REQ-060 へ 1 行を追加し、適用範囲を更新する。Design は 6 文書 9 節を追加・更新する。Decision は新設しない。git cherry の判定基準と worktree 操作文書の記述、textlint の手順、リポジトリに実体のない validateRelativePath の試験、型検査 script を持つ全 package の自動組込みは対象外とする。
