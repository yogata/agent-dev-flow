---
draft_type: req_draft
topic_slug: integrity-engine-projection-parity-worktree-deps
status: saved
created_at: "2026-12-26T17:00:57+09:00"
source_rus:
  - RU-0357
agentdev_handoff: true
---

# draft-data

```yaml
# work_type: 要件の分類（bugfix / feature / maintenance / docs_chore）。workflow_route の派生値は保存せず、Definition 構成から各コマンドが導出する
work_type: bugfix

# scale: standard / large（全 work_type で設定可）
scale: large

# summary: 当該 draft が何を合意したかの1段落要約。人間可読補助（処理の正ではない）
summary: |-
  integrity engine・投影パリティ・worktree 依存・git cherry 基準の整備 (RU-0357)。検証エンジンの共通走査は `.agentdev/integrity/` 配下 (検証エンジン自身の非永続の検証レポート) を走査対象から除外する (2026-12-26 の main 5c78acc9e で走査 2,001 件のうち 975 件)。IR-016 は copy 投影と原本の比較から依存整備の副産物 (未追跡で ignore の規則に合致する node_modules 配下、bun.lock など) を両側とも除外し、管理外の判定は repo root を cwd とした git 自身の除外解決に従う。追跡対象のファイルは ignore の規則に合致していても比較対象に残し、判定できない場合は全件を比較する。整備物の片側への複製や検査の実行前の回収は正規の手順として文書化しない。IR-016 Design の Field 表を現行実装に合わせ、related_req を REQ-002-020 と REQ-129-004 に、related_design をマルチホスト原本モデル Design と検出対象除外規定に更新し、rule-ownership.md と req-impact-map.md、実装の宣言を同じ変更でそろえる。IR-068 Design の affected_artifacts を現行配置 (.agents/skills) に合わせ、IR-016 との関係の節に実在しない検査名が残らないようにし、triage_action から撤廃済みの baseline 運用による既知乖離の管理の記載を除く。IR-076 の許容例 (表セル内の escaped な縦棒、全角の縦棒を含む括弧) を試験で固定し Design に記載する。policy.yaml の導出元コメント (16 件) を実行時の測定に合わせ、REQ-126-001 のコメントをエントリの直前へ移す。pre-push の削除済み要件行を指す ADF-COVERS 行を除き、cli_utils.ts の旧 IR-074 への言及を除く。worktree 手順の git cherry による squash merge 済みの判定を「`+` で始まる行がないこと」へ改める。worktree の依存整備の前置を bun test に限らず runtime の依存を宣言する package に届く script の起動へ広げる。remove 前の掃除対象を整備の記録に基づいて明記し (追跡済みの bun.lock と廃止済みの vendor/ を除く)、remove が終了コード 0 で完了した後の残存 (gitignore 対象の junction のエントリと親ディレクトリ) の確認と junction のエントリの非再帰削除、実体の再帰削除は fs.rmSync であることを記載する。REQ と Decision は新設せず、承認済みの Decision の記述は変更しない。textlint-guard の vendor 生成 (廃止済み)、case-close の手順と script の契約、QG-4 の証跡様式、worktree や probe 環境での link profile の実行手順は対象外とする。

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
    検証エンジンの共通走査 (engine/context.ts の walkScanFiles) の対象から `.agentdev/integrity/` 配下を除く。同配下は全量整合性検査など検証エンジンが書き出す非永続の検証レポート (git 管理対象外) であり、検査対象アーティファクトではない。検査対象アーティファクトと検査の出力を分離し、前回の実行結果が次回の走査対象に混入しないようにするためである。
    (1) 現状。除外対象の接頭辞 (SKIP_DIR_PREFIXES) は末尾に区切りを付けて定義され、判定 (shouldSkipDir) は親ディレクトリの相対パスと比較するため、一致することがなく `.agentdev/integrity` 配下が走査対象に含まれる。2026-12-26 の main 5c78acc9e で共通走査のみを実行すると、走査 2,001 件のうち 975 件が `.agentdev/integrity/` 配下であった (全量整合性検査本体は実行していない)。
    (2) 修正。除外の判定を、ディレクトリ自身の相対パスが除外対象の接頭辞 (末尾の区切りを除く) と一致するか、その配下にあるかで行う。名前による除外 (node_modules、.git、vendor、tmp) は変えない。
    (3) 試験。一時ディレクトリに除外対象配下のファイルと、除外されない場所のファイルを置き、後者だけが走査結果に含まれることを確かめる試験を scripts/tests/ 配下に置く。
    (4) Design。検出対象除外規定 (detection-exclusions.md) の除外の正規列挙に、検証エンジン自身の実行時出力であることを理由とする除外を加える (ACT-DESIGN-001)。同節の末尾には前の行の続きだけで完結しない行「IR-067 の docs/reports 免除と同一の位置づけであり」が残っているため、同じ変更で除く。
- id: AG-002
  content: |-
    IR-016 (Source/projection 整合性) の原本と copy 投影の比較から、依存整備の副産物として生じる git 管理外のパスを両側とも除外する。原本 (src/common/skills/repo-agentdev-integrity/) と copy 投影 (.opencode/skills/repo-agentdev-integrity/) の間で、依存整備の実施の有無や整備物の内容の差が検査結果を左右しないようにするためである。
    (1) 現状。IR-016 は両側の全ファイルを git の追跡状態にかかわらず比較する。片側だけ依存整備を実施した作業ツリーでは、管理外のパス (2026-12-26 の main では scripts/node_modules/ 配下、trusted-distribution-gate/node_modules/ 配下、ignore 対象の scripts/bun.lock) が「原本に存在し copy 投影に無い」違反となる。同日の main 5c78acc9e で git の除外解決 (git ls-files --others --ignored --exclude-standard) により管理外のファイルを数えると、scripts/ 配下は側ごとに 1,759 件 (node_modules 1,758 件、bun.lock 1 件)、trusted-distribution-gate/node_modules/ 配下は側ごとに 642 件であった。出典の違反 1,758 件 (2026-12-03) は管理外の集合が片側だけに存在した状態の観測と解釈できる規模であり、件数は整備の状態で変わるため修正の根拠にはしない。両側に同じ整備物が存在する main では違反は 0 件であった。
    (2) 除外の範囲。除外するのは git 管理外のパスだけとする。git 管理外とは未追跡であり ignore の規則に合致するパスを指す。追跡対象のファイルは ignore の規則に合致していても比較対象に含める。trusted-distribution-gate/bun.lock は追跡対象であるため比較対象のままであり、2026-12-26 の main では copy 投影側に .opencode/.gitignore の規則に合致する追跡済みファイルが 5 件 (package.json、bun.lock、.gitignore) あり、いずれも比較対象に残る。未追跡で ignore の規則に合致しないファイル (git add 前の新規ファイルなど) も比較対象に含める。
    (3) 管理外の判定。git 自身の除外解決 (ignore の規則と追跡状態) に従い、checker は独自の名前リストを持たない。判定は文脈 (IntegrityContext) を通して git に問い合わせる。問い合わせは --root に指定した repo root を cwd として行い (未追跡検査 detectUntrackedResidue と同じ呼出し規約、lib/builtin-checks.ts)、起動時の cwd に依存しない。試験の in-memory の文脈では管理外の集合を明示的に与える。判定できない場合 (git が起動できない、root が git の作業ツリーでないなど) は除外せず全件を比較する。
    (4) 手順への記載。整備物の片側への複製、検査の実行前の整備物の回収、検査後の再整備からなる回避の手順は正規の手順として文書化しない。
    (5) Design。IR-016 Design の Field 表を現行実装と今回の修正に合わせて更新する (ACT-DESIGN-002)。検出対象除外規定に依存整備の副産物の除外を加える (ACT-DESIGN-001)。
- id: AG-003
  content: |-
    IR-016 Design の関連づけ (related_req、related_design) を現行の要件と Design に合わせ、同じ変更内で対応表と実装の宣言をそろえる。
    (1) related_req は REQ-002-020 (repo-agentdev-integrity に限り原本を src/ 配下に、.opencode/ 側を投影として管理することの許容) と REQ-129-004 (投影 copy と原本の一致検査である IR-016 が従来どおり成立すること) とする。対象は IR-016 の成立を要件側から名指す行と IR-016 が前提とする投影モデルを定める行であり、2026-12-26 の main 5c78acc9e の docs/requirements 配下で IR-016 を名指す行は REQ-129-004 のみである。現行の related_req の REQ-002-048、049、050 はトレーサビリティデータの管理、配布物の本文の内容、skill の description の長さに関する行で IR-016 と無関係であり、REQ-002-051 と 052 は REQ-002 に存在しない。
    (2) related_design はマルチホスト原本モデル Design (../../foundations/multi-host-canonical-model.md) と検出対象除外規定 (../references/detection-exclusions.md) とする。
    (3) IR 別関連マッピング (rule-ownership.md) の IR-016 行、影響マトリックス (req-impact-map.md) の REQ-002 行と REQ-129 行、実装の relatedReqs (rules/ir-016.ts) を (1) (2) と同じ内容にする (ACT-DESIGN-002、ACT-DESIGN-006、ACT-DESIGN-007、RA-002)。
    (4) IR-016 Design の detection_method、false_positive_risk、regression_test、triage_action を現行実装と AG-002 に合わせて更新する (ACT-DESIGN-002)。last_verified (最終検証日) は、この変更で実装が変わるため Design の保存の時点では旧値を保ち、Design 確定 (case-close) のときに実装との突合の日へ更新する。
- id: AG-004
  content: |-
    IR-068 Design (skill-projection-manifest) の記載を現行の配置と実装に合わせる (ACT-DESIGN-003、ACT-DESIGN-004)。
    (1) affected_artifacts の投影入口を `.opencode/skills/*` から `.agents/skills/*` へ合わせる。manifest の原本と copy 投影の 2 ファイルの記載は変えない。
    (2) 「IR-016 (source-projection-integrity) との関係」節を現行の実装に合わせて書き直す。実在しない checkSourceProjectionConsistency と checkBrokenJunctions への参照と、IR-016 が source profile では実施されないとする記述を除く。copy 投影は worktree にも追跡済みの実体として存在するため IR-016 は worktree でも実行できること、依存整備の副産物は比較対象外とすること (AG-002) を記す。
    (3) triage_action の末尾は、撤廃済みの baseline 運用 (NG baseline による既知乖離の管理、provenance issue-2383-f01-junction-rebuild-pending) に基づく F-01 の既知乖離 7 件の管理の記載であり、同文書の「baseline 運用（撤廃済み）」節と矛盾するため除く (ACT-DESIGN-003)。manifest の更新と junction 再構築による解消の記載は変えない。
    (4) それ以外の節 (検査項目、走査範囲、exemption、baseline 運用、See Also) は変えない。
- id: AG-005
  content: |-
    IR-076 (markdown-bracket-quote-pairing) の許容例を試験で固定し、Design に記載する。
    (1) 許容例。表のセルの中の escaped な ASCII の縦棒 (\|) と全角の縦棒 (｜) はセルの区切りとして扱わず、これらを含む括弧 (例: セル内の [x \| y](p.md)、[x｜y]) は不対応として検出しない。実装 (rules/distribution-md-core.ts のセル分割) は変えない。
    (2) 試験。scripts/rules/rules.test.ts の IR-076 の describe に (1) の許容例を非検出の入力として加える。同じ形で escape のない ASCII の縦棒を含む入力はセルが分断されて不対応の括弧となるため、検出されることを対照として固定する。2026-12-26 の main 5c78acc9e の実装への直接入力で、許容例は違反 0 件、対照は違反 2 件 (閉じのない開きと開きのない閉じ) であった。
    (3) Design。IR-076 Design の detection_method、false_positive_risk、regression_test に許容例と対照を記載する (ACT-DESIGN-005)。exemption (許容条件) の表には加えない。検査の例外ではなく検出の対象外の形であるためである。last_verified は AG-003(4) と同じく Design 確定 (case-close) のときに更新する。
    (4) これは新規検査クラスごとに許容例を含む回帰試験を求める REQ-010-068 の充足であり、新規の検査クラスではない。
- id: AG-006
  content: |-
    scripts/git-hooks/pre-push の先頭の ADF-COVERS 宣言が指す要件行 (REQ-122-009、REQ-122-015) は削除済みであるため、当該行を削除する (RA-005)。pre-push の対応関係は sidecar (traceability/scripts-git-hooks.yaml) が既に宣言しており、対象外の拡張子のファイルの ADF-COVERS 宣言は sidecar への集約後に撤去する規定 (検出対象除外規定) に従う。参照先を実在する行へ付け替えることはしない。hook の動作 (Step 1 の全量整合性チェックと検証エンジンの試験スイートの呼出し) は変えない。拡張子のない script を走査対象に加えることはしない。
- id: AG-007
  content: |-
    traceability/policy.yaml の「導出除外で露出した行の任意登録」のブロックの導出元コメントを、実行時の main での測定に合わせる (RA-006)。
    (1) ブロック内の 16 件の導出元コメント (REQ-002(020)、REQ-010(082)、REQ-012(053、054、055、056、060、061)、REQ-021(031、032)、REQ-044(001、003)、REQ-047(009、010、011)、REQ-106(001〜011)、REQ-107(001〜008)、REQ-117(014)) の列挙を、agentdev-traceability の導出 (scripts/src/derivations.ts を --root に repo root を指定して実行した derivedDeclarations) と一致させる。2026-12-26 の main 5c78acc9e では導出は 18 件で、16 件のうち 7 件に列挙差があった。出典の 3 件 (REQ-012-053 に req-id-roundtrip の欠落、REQ-012-055 に stage_gate_verification_classification の欠落、REQ-012-061 の traceability_policy_content の過剰) は同じまま残り、ほかに依存の型検査の試験 (case_run_scripts_typecheck、local_package_typecheck、skill_scripts_typecheck) や req-id-roundtrip、skill_external_imports の記載漏れがあった。1 件のコメントの中に行の範囲ごとの導出元を併記し (REQ-106(001〜011)、REQ-107(001〜008) と同じ書式)、コメントは 16 件のままにする。ブロック冒頭の説明コメントの測定日の記載は、整合時の測定日に更新する。
    (2) REQ-047(010) のコメントの配置表記を、minimal_yaml_drift.test.ts は scripts/tests/ 配下、check_distribution_boundary.test.ts は trusted-distribution-gate/ 配下へ訂正する。
    (3) REQ-126(001) のコメントを、対応するエントリ (- REQ-126-001) の直前へ移動する。コメントとエントリの間に別の REQ のブロック (REQ-125) が挟まっているのは追記位置によるもので、ブロックを分ける根拠はない。
    (4) 任意登録のエントリ (行) は変えない。変更はコメント行のみとし、YAML の構造は変えない。
- id: AG-008
  content: |-
    検証エンジンの lib/cli_utils.ts の注釈から、廃止済みの旧 IR-074 への言及「(IR-074 機械検査対象)」を除く (RA-004)。ルール文書の rule_id と rules/*.ts の対応を検査する現行の検査は存在しないため、注釈は要件 (ルール文書の rule_id と一致すること) だけを述べる。copy 投影 (.opencode/skills/repo-agentdev-integrity/lib/cli_utils.ts) へ同じ変更を同じ変更単位で写し取る。
- id: AG-009
  content: |-
    worktree の削除手順 (worktree-operations.md) の、squash merge 済みの判定のうち単一コミット構成の基準を、「`git cherry origin/main {branch}` の出力に `+` で始まる行がないこと」へ改める (RA-007)。行頭が `-` の行は upstream に同等コミットがあることを表すため統合済みとして扱い、出力が空であることは要求しない。複数コミット構成の基準 (git log --oneline origin/main..{branch} の範囲限定確認と git diff origin/main {branch} が空) は変えない。2026-12-26 の git 2.56.1.vfs.0.1 の一時リポジトリでの実行で、squash merge 済みの単一コミットのブランチは `- <hash>` が 1 行、未統合の単一コミットのブランチは `+ <hash>` が 1 行、未統合の 2 コミットのブランチは `+` が 2 行であった。出典が挙げる worktree-cleanup-procedures.md は現存しないため、修正対象は worktree-operations.md の 1 か所である。
- id: AG-010
  content: |-
    worktree の手順 (worktree-bun-test-environment.md、worktree-operations.md) を次のとおり更新する (RA-007)。
    (1) 依存整備の前置の適用範囲。bun test と tsc 型検証に加え、worktree から起動する script が runtime の依存 (package.json の dependencies) を宣言する package に届く場合 (機械工程 script を含む) も依存整備を前置する。成因は、依存が import した module の位置から順に上位の node_modules を探索して解決され (bun run --cwd の .bin 解析と同じ)、worktree へは node_modules が伝播しないためである。整備の対象は、起動する script が import または子プロセスで到達する module のうち、dependencies を宣言する package に属するものが解決する package の node_modules である。devDependencies だけの package は script の起動には不要であり (bun は TypeScript を型検査なしで実行する)、bun test や tsc の規則は別に定める。2026-12-26 の main 5c78acc9e では、src/common/skills 配下の package.json のうち dependencies を宣言するのは agentdev-project-extensions/scripts (zod) のみであり、zod を import するのはその lib/extension_state.ts のみである。機械工程 script (close_mechanical_steps.ts) は他の skill の scripts/lib を import するため、import は skill のディレクトリをまたぐ。フル suite の 2 ディレクトリ (Project Extensions の scripts ディレクトリと整合性検査 skill の scripts ディレクトリ) の規則は変えない。
    (2) 起動方法の記載。worktree-operations.md の、main root 実体から --root を指定する読取系 checker の手順に、worktree 内から起動できない成因として junction の未伝播に加えて依存の未伝播があることを記す。検査対象を --root で向けられない script (作業ツリーを --input で受け取って作業ツリーへ書き込む機械工程 script など) は、worktree 側で依存を整備してから worktree 内で起動する。main root での実行を読取系に限定する規則は変えない。
    (3) remove 前の掃除対象。整備の記録 (環境ラベル) に基づき、整備の結果生じた git 管理外の実体 (bun install で作成した node_modules の実体、ignore 対象の bun.lock) と main 側の node_modules への junction のエントリを、整備したすべてのディレクトリについて掃除の対象に明記する (原本側と copy 投影側の双方を整備した場合は双方)。現行の記載は作業ツリーの .agentdev/tmp/ 配下の資材と依存整備物を並列に挙げるため、整備物の所在が .agentdev/tmp/ 配下に限って読める。現行の記載の vendor/ は廃止済みの textlint-guard の vendor 生成 (DEC-082 決定1) に係るため除く。追跡済みの bun.lock は削除対象にしない (bun.lock は追跡されている場所と ignore 対象の場所がある)。junction はエントリのみを削除し参照先は破壊しない。追跡済みファイルは削除しない規則は変えない。
    (4) remove 後の確認。git worktree remove が終了コード 0 で完了した後に作業ツリーのディレクトリが存在しないことを確認する。終了コード 0 の後に残存するのは gitignore 対象のパスに作られた junction のエントリとその親ディレクトリであり (junction の参照先は生存している)、junction のエントリを再帰なしで削除してからディレクトリを削除する。junction を通じて参照先を再帰削除しない。git worktree remove が 0 以外で終わった場合は作業ツリー全体 (追跡済みファイルを含む) が残るため、この手順は適用せず、現行の失敗経路 (worktree-operations.md の「掃除してから再試行」、Permission denied 時の待機と再試行、worktree-remove-fallbacks.md の fallback) に従う。2026-12-26 の git 2.56.1.vfs.0.1 の一時リポジトリでの実行で、ignore 対象のディレクトリに生存した参照先への junction だけがある作業ツリーは終了コード 0 で削除され、junction のエントリと親ディレクトリが残った。追跡対象でも ignore 対象でもない未追跡ファイルがある作業ツリーは終了コード 128 で削除が拒否され、作業ツリー全体が残った。
    (5) 削除の手段。junction のエントリの削除は node fs.rmdirSync (エントリのみ)、ディレクトリの実体の再帰削除は node fs.rmSync (recursive) とする。node fs.rmdirSync の recursive 指定は新しい Node では使用できない (2026-12-26 の Node v26.12.1 で ERR_INVALID_ARG_VALUE) ため、手順に書かない。文書には Node の版番号を書かない。

# ============ 成果物操作 (artifact_actions) ============
# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合。REQ と Decision の操作はない
artifact_actions:
- id: ACT-DESIGN-001
  artifact: design
  operation: update
  target: docs/designs/integrity/references/detection-exclusions.md
  target_design:
    operation: update
    domain: integrity
    slug: references/detection-exclusions
  target_area: "## 検出対象除外規定"
  source_items:
  - AG-001
  - AG-002
  content: |-
    - 検出対象除外の正規所有は本 Design とする。checker 実装は本 Design の列挙に従い、列挙外の除外を独自に追加しない
    - 除外は対象ファイル単位とし、根拠（ルール自己参照、履歴参照領域、検出原理上の技術的除外）を文書化する。
    広域 glob による検出回避と検出無効化を許容しない（NG 隠蔽禁止、integrity-contracts と同一規定）
    - targeted docs guard は frontmatter または配置ディレクトリに基づく Design 判定を行い、非 Design ファイル
    （歴史記録ファイル等）の Design README 登録候補誤検出を抑止する
    - 歴史記録ファイル（docs/designs/integrity/audits/ 等）は DEC-013 AG-008 適用範囲の
    残存参照判定の対象外とする

    検出対象除外の正規列挙を次のとおり確定する。

    - node_modules 系: git 管理外ディレクトリ（`node_modules/` 等）はスキャン対象から除外する
    - frontmatter 信号キー: `audit_for` を検出制御用の正規信号キーとして列挙する。このキーを持つファイルは監査記録としての免除規定に従う
    - 監査記録に対する免除: 監査記録（audits/ 配下の Report）は、歴史記録として該当検出の免除対象とする
    - em-dash 導入時のゲート方針: em-dash（—）を配布文書へ導入する場合は、意図しない異言語文字・記号の混入を検出する既存 checker の許容更新（導入対象の明示）を同一 PR で行うことを方針とする。checker 実装自体の変更は別 Case の責務であり、本 Design は方針のみを所有する
    - 検証エンジン cli.ts（docs-check）の typecheck 対象外範囲: 検証エンジン cli.ts の typecheck 対象は現行の対象範囲に限定し、配布 skill scripts 全体への対象拡張は行わない（対象拡張は本方針の対象外）。対象範囲の拡張判断は別途設計判断を要する
    - traceability corpus の走査対象方針: traceability corpus の一次走査対象は、リポジトリ top-level `traceability/` 配下の YAML ファイル（component / package 単位 sidecar、`policy.yaml`）とする。sidecar と policy.yaml は対応関係と検証スコープの正規情報源であり、走査対象へ追加する拡張子は `.yaml` / `.yml` である。
    - 走査対象外の例外: inline declaration（producer-only artifact の ADF-COVERS 宣言行）の走査対象拡張子は現行の `.md`、`.ts` を維持する。
    - 完全性判定の根拠: inline declaration は producer-only serialization であり、対応関係の完全性判定は sidecar を正規情報源として行うため、inline 走査の拡張子制限が完全性判定を制限しない
    - 宣言配置規約（対象外拡張子ファイルの対応宣言）: inline 宣言の走査対象は拡張子 .md / .ts の producer-only artifact のみであり（現行の走査対象方針を維持）、対象外拡張子のファイル（.ps1 等のスクリプト）の implementation / design 対応は top-level traceability/ 配下の sidecar へ宣言する。対象外拡張子ファイル内の ADF-COVERS 形式コメントは正規の対応宣言として扱わず、新規に配置しない。既存の対象外拡張子ファイル内の同形式コメントは sidecar 宣言への集約後に撤去する
    - 検証エンジン自身の実行時出力: `.agentdev/integrity/` 配下（全量整合性検査など検証エンジンが書き出す非永続の検証レポート。git 管理対象外）は走査対象から除外する。検査対象アーティファクトと検査の出力を分離し、前回の実行結果が次回の走査対象に混入しないようにするためである
    - 依存整備の副産物（copy 投影と原本の一致検査）: copy 投影と原本のファイル集合・内容の比較から、依存整備の副産物として生じる git 管理外のパス（`node_modules/` 配下、ignore 対象の `bun.lock` など）を除外する。ここで除外する git 管理外とは未追跡であり ignore の規則に合致するパスを指す。ignore の規則に合致していても追跡済みのファイルと、未追跡で ignore の規則に合致しないファイルは比較対象に含める。管理外の判定は git 自身の除外解決に従い、checker は独自の名前リストを追加しない。判定できない場合は除外せず全件を比較する
- id: ACT-DESIGN-002
  artifact: design
  operation: update
  target: docs/designs/integrity/rules/IR-016-source-projection-integrity.md
  target_design:
    operation: update
    domain: integrity
    slug: rules/IR-016-source-projection-integrity
  target_area: "# IR-016: Source/projection 整合性"
  source_items:
  - AG-002
  - AG-003
  content: |-
    | Field | Value |
    |-------|-------|
    | rule_id | IR-016 |
    | description | skill-projection-manifest の copy 投影登録について、原本ツリー（`src/common/skills/repo-agentdev-integrity/`）と copy 投影（`.opencode/skills/repo-agentdev-integrity/`）のファイル集合・内容の一致を検査する。依存整備の副産物（git 管理外のパス）は比較対象外とする |
    | severity | strict |
    | category | canonical-conflict |
    | detection_method | `rules/ir-016.ts`（`compareCopyProjection`）。manifest の `copy_projections` 各登録について原本と copy 投影のファイル集合を突合し（片側のみに存在するファイルを検出）、両側に存在するファイルは内容を比較する。テスト資産（`scripts/tests/` 配下、`*.test.ts`）は copy 投影の配布対象外であるため比較対象外とする。依存整備の副産物（git 管理外の `node_modules/` 配下、ignore 対象の `bun.lock` など）は両側の比較対象外とし（除外の正規列挙は `../references/detection-exclusions.md`）、管理外（未追跡であり ignore の規則に合致するパス）の判定は git 自身の除外解決に従う。判定は文脈（IntegrityContext）を通して repo root を cwd とした git への問い合わせで行い、起動時の cwd に依存しない。判定できない場合は除外せず全件を比較する |
    | affected_artifacts | [src/common/skills/repo-agentdev-integrity/**, .opencode/skills/repo-agentdev-integrity/**, .opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml] |
    | related_req | [REQ-002-020, REQ-129-004] |
    | related_design | [../../foundations/multi-host-canonical-model.md, ../references/detection-exclusions.md] |
    | gate_level | full-audit, delta-guard |
    | false_positive_risk | 低。依存整備の副産物（未追跡かつ ignore の規則に合致するパス）は比較対象外のため、依存整備の実施の有無によって検出結果が変わらない。追跡対象ファイルの片側のみの存在と内容の不一致は確実な NG であり、ignore の規則に合致する追跡済みファイル（copy 投影側の `package.json`、`bun.lock` など）と未追跡で ignore の規則に合致しないファイルも比較対象に含まれる |
    | regression_test | `scripts/rules/rules.test.ts` describe `IR-016: source/projection 整合性`。正常例（原本と copy 投影の一致）・違反例（copy 投影に無い原本ファイル、内容の不一致）・許容例（片側のみに存在する `node_modules` 配下、ignore 対象の `bun.lock`）・境界例（ignore 対象であっても追跡済みの `bun.lock` の内容不一致は違反、未追跡で ignore の規則に合致しない片側のみのファイルは違反）・判定不能例（管理外の判定ができない in-memory 文脈では全件を比較し、片側のみの `node_modules` 配下は違反）の各 fixture に加え、一時 git リポジトリで文脈（IntegrityContext）を経由する試験（追跡済みで ignore の規則に合致するファイルは比較対象、未追跡で ignore の規則に合致するファイルは除外、repo root と異なる cwd から起動しても結果が同じ）を `scripts/tests/` 配下に置く |
    | finding_route | intake |
    | triage_action | 原本を変更した自己ホストの Case は、copy 投影へ原本と同一内容を同じ変更内で写し取る。merge 後の main で逸脱が検出された場合は原本から copy 投影を再構築する（正はマルチホスト原本モデル Design「投影モデルと installer 対象選択」節） |
    | last_verified | 2026-06-06 |
- id: ACT-DESIGN-003
  artifact: design
  operation: update
  target: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
  target_design:
    operation: update
    domain: integrity
    slug: rules/IR-068-skill-projection-manifest
  target_area: "# IR-068: skill-projection-manifest"
  source_items:
  - AG-004
  content: |-
    | Field | Value |
    |-------|-------|
    | rule_id | IR-068 |
    | description | src 側スキル集合（配布原本・SSoT）と `.agents/skills` 投影スキル集合の突合を検査データ化する。検査データ `data/skill-projection-manifest.yaml` は手動管理であり（`generated_at` フィールドを持たず、src/common/skills のスキル追加・削除時に `skills:` エントリを手動更新する）、src との不一致は manifest 陳腐化として、投影（junction）との不一致は投影乖離（投影欠落・stale junction）として検出する（REQ-010-080 の整備候補） |
    | severity | strict（manifest ↔ src、投影突合ともに strict。manifest スキーマ警告は heuristic） |
    | category | document-drift（投影乖離の stale junction 側は obsolete-structure） |
    | detection_method | `src/common/skills/repo-agentdev-integrity/rules/ir-068.ts`（`rules/projection-manifest.ts` の `loadProjectionManifest`）による3方向集合比較。(1) manifest ↔ src/common/skills ディレクトリ列挙（データ鮮度）、(2) src ↔ .agents/skills 投影（junction 環境のみ）。投影比較は `.agents/skills` に非 repo-* エントリが存在する場合のみ実施し、不在環境（git worktree、junction 未伝播、REQ-018）では info で skip する（worktree 誤検出防止、`isInsideWorktree` と同一の構造的制約に対する junction 実在検出による fallback）。投影エントリは解決可能（実体ディレクトリとして解決できる junction を含む）と解決不能（リンク先欠損の stale junction、ディレクトリ以外の混入物）に分類し、解決不能エントリは projection-broken として検出する（F-01 の stale junction 3 件はリンク先欠損のため listDirs 経由の集合比較には現れず、エントリ単位の解決判定で検出する） |
    | affected_artifacts | [src/common/skills/*, .agents/skills/*, src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml, .opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml] |
    | related_req | [REQ-010-068, REQ-018-002] |
    | related_design | [../../local/runtime-package-boundary.md, ../checker-execution-contracts.md, ../integrity-rule-catalog.md] |
    | gate_level | full-audit（source profile でも投影比較は junction 実在時のみ実施。installed profile では常時） |
    | false_positive_risk | 低。repo-* プレフィックスの投影専用スキル（repo-local、v2:ADR-0020 / v2:REQ-0159-002）は投影比較から除外する。worktree（junction 不在）では投影比較自体を skip するため誤検出しない。解決不能エントリ（projection-broken）はディレクトリ以外の混入物も含むが、投影スキルはディレクトリであることが契約であるため誤検出とならない。manifest の重複・不正形式エントリは silent skip せず heuristic 警告する（宣言的データの silent skip 禁止、checker-execution-contracts Design） |
    | regression_test | `scripts/rules/rules.test.ts`（該当 IR インメモリケース。旧 checker での describe 名は "IR-068 skill-projection-manifest (Issue #2383 (d), inspect F-01)"。正常例（manifest ↔ src 一致）・違反例（manifest 陳腐化・投影欠落・stale junction）・境界例（worktree = junction 不在で skip）・許容例（repo-* 投影専用スキル）・再現例（F-01: 導入時点の実在スキル名を用いた投影欠落 + stale junction + リンク先欠損エントリの旧環境再現 fixture）の 5 種 fixture |
    | finding_route | intake |
    | triage_action | manifest 陳腐化はスキル追加・削除・リネームと同一 PR での manifest 更新で解消する。投影乖離（projection-missing / projection-extra / projection-broken）は junction 再構築（`scripts/install.ps1 -Mode apply` 再実行、局所運用タスク）で解消する |
    | last_verified | 2026-08-22 |

    ## 検査項目

    | # | 検査項目 | 失敗時 |
    |---|----------|--------|
    | 1 | manifest のスキル集合が src/common/skills のディレクトリ列挙と一致すること（manifest-only / src-only を検出） | strict fail |
    | 2 | junction 環境において、src の全スキルが .agents/skills 投影に存在すること（projection-missing を検出） | strict fail |
    | 3 | junction 環境において、走査範囲（ADF 管理スキル）のうち投影に src 側に存在しない `agentdev-*` スキル（解決可能な stale junction）が残存しないこと（projection-extra を検出） | strict fail |
    | 4 | junction 環境において、ディレクトリとして解決できない投影エントリ（リンク先欠損の stale junction、混入物）が残存しないこと（projection-broken を検出） | strict fail |
    | 5 | junction 不在環境（worktree）では投影比較を skip し、manifest ↔ src 比較のみ実施すること | 設計要件 |
    | 6 | manifest エントリの重複・不正形式を silent skip せず警告すること | heuristic fail |

    ## 走査範囲

    走査範囲は ADF 管理スキル（`agentdev-*`、`repo-*`）へ限定する。これらの接頭辞を持たない投影エントリ（ホスト標準のプラグイン管理や既存ツールによる導入物）は stale entry 検出の対象外とする。

    ## IR-016（source-projection-integrity）との関係

    IR-016 系の投影検査（`checkSourceProjectionConsistency`、`checkBrokenJunctions`）は実行 profile 分離（Issue #1928 §7.3）により source profile（docs-check 既定）では実施されない。本ルールは検査データ（manifest）を仲介することで、(1) source profile でも manifest ↔ src 比較により検査データの鮮度を常時担保し、(2) 投影比較は junction 実在検出により worktree で誤検出することなく実施する。inspect F-01（skill registry 未登録の実害）の再発防止を、局所運用タスク（junction 再構築）と分離した形で恒常化する。

    ## exemption（許容条件）

    | 対象 | 理由 |
    |------|------|
    | `repo-*` プレフィックスの投影専用スキル | repo-local 成果物（v2:ADR-0020 / v2:REQ-0159-002）。src 側への昇格検査は IR-058 が所有する |
    | junction 不在環境（worktree 等）の投影比較 | REQ-018 構造的制約（junction は worktree へ伝播しない）。info で skip |

    ## baseline 運用（撤廃済み）

    baseline による既知違反の免除管理・delta 運用は撤廃済みである（REQ-010-074/079、Epic #4126 Phase 4）。導入時点の既知違反は全件解消済みであり、現行の検出違反は免除せず対象側の直接修正で即時解消する。新規違反は strict fail として失敗する。
    ## See Also

    - [integrity-rule-catalog.md](../integrity-rule-catalog.md)
    - [rule-ownership.md](../rule-ownership.md)
    - [../../local/runtime-package-boundary.md](../../local/runtime-package-boundary.md)（link mode・junction 契約の正規所有者）
    - [checker-execution-contracts.md](../checker-execution-contracts.md)（宣言的データ YAML の schema 原則）
- id: ACT-DESIGN-004
  artifact: design
  operation: update
  target: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
  target_design:
    operation: update
    domain: integrity
    slug: rules/IR-068-skill-projection-manifest
  target_area: "## IR-016（source-projection-integrity）との関係"
  source_items:
  - AG-004
  content: |-
    IR-016（source-projection-integrity）は、skill-projection-manifest の copy 投影登録について原本ツリーと copy 投影（`.opencode/skills/repo-*`）のファイル集合・内容の一致を検査する。copy 投影は worktree にも追跡済みの実体として存在するため、この検査は worktree でも実行でき（全量整合性検査の pre-push が worktree root で検査する）、依存整備の副産物は比較対象外とする。本ルールは検査データ（manifest）を仲介することで、(1) manifest ↔ src 比較により検査データの鮮度を常時担保し、(2) 入口投影（`.agents/skills`）との比較は junction 実在検出により worktree で誤検出することなく実施する。inspect F-01（skill registry 未登録の実害）の再発防止を、局所運用タスク（junction 再構築）と分離した形で恒常化する。
- id: ACT-DESIGN-005
  artifact: design
  operation: update
  target: docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md
  target_design:
    operation: update
    domain: integrity
    slug: rules/IR-076-markdown-bracket-quote-pairing
  target_area: "# IR-076: markdown-bracket-quote-pairing"
  source_items:
  - AG-005
  content: |-
    | Field | Value |
    |-------|-------|
    | rule_id | IR-076 |
    | description | 配布対象 Markdown の本文段落・表セル・見出しについて、括弧と引用符の開き・閉じの対応を検証する。コードブロック内部は対象外とする |
    | severity | strict |
    | category | document-drift |
    | detection_method | `checkBracketPairing`（`src/common/skills/repo-agentdev-integrity/rules/distribution-md-core.ts`、`rules/ir-076.ts` から呼び出し）。対照単位は段落（空行区切りで結合）・表セル・見出しの独立単位。開き（`（` `(` `「` `『` `【` 等）と閉じをスタックで対照し、閉じのない開き・開きのない閉じ・対応不一致を検出する。表セルの分割はエスケープ付きパイプ（`\|`）をセル境界としないため、パイプを含む括弧は分割後のセル本文で対照する |
    | affected_artifacts | [src/common/{commands,skills,tools,guards}/**/*.md, src/{opencode,senpi,codex,antigravity}/**/*.md] |
    | related_req | [REQ-010-088] |
    | related_design | [../integrity-rule-catalog.md, ../distribution-boundary.md] |
    | gate_level | full-audit |
    | false_positive_risk | 低。コードブロック内部・箇条書き英字マーカー（`a)` 等）・Issue 参照 `(Refs #N)` 形式（`#` 直後の `)` は対照対象から除外）は対象外。表と見出しは行単位の独立対照のため、複数行跨ぎの誤検出は発生しない。表セル内のエスケープ付きパイプ（`\|`）はセル境界として扱わないため、パイプを含む括弧を誤検出しない |
    | regression_test | `scripts/rules/rules.test.ts` describe `IR-076: markdown-bracket-quote-pairing（REQ-010-088）`。正常系（対応する括弧・英字箇条書き・Issue 参照）・違反系（閉じのない開き・対応不一致）・境界系（表セルと見出しの独立対照）・許容系（コードブロック内、表セル内のエスケープ付きパイプを含む括弧〔全角・ASCII〕。対照としてエスケープなしの同形入力が違反となることを固定する）・再現系（全角括弧 + `(Refs #N)` + 箇条書きの複合行）を同一ケースで保持 |
    | finding_route | intake |
    | triage_action | 対応する閉じ括弧・閉じ引用符を追記するか、過剰な開き括弧を削除する。例示としての意図的な片側表記はコードブロックへ移動する |
    | last_verified | 2026-12-20 |

    ## 検査項目

    | # | 検査項目 | 失敗時 |
    |---|----------|--------|
    | 1 | 段落・表セル・見出しの各対照単位で、開いた括弧・引用符が対応する閉じで閉じていること | strict fail |
    | 2 | 閉じ括弧・閉じ引用符に対応する開きが対照単位内に存在すること | strict fail |
    | 3 | 開きと閉じの種別対応（`（`↔`)` 等の種別不一致）がないこと | strict fail |

    ## exemption（許容条件）

    | 対象 | 理由 |
    |------|------|
    | コードブロック内部 | 例示・サンプル出力は本文の散文対照の対象外（検証エンジン共通の走査除外） |
    | 箇条書き英字マーカー（`a)` 等） | リストマーカーは括弧対照の対称形を持たない |
    | Issue 参照 `(Refs #N)` 形式 | `#` 直後の `)` はコミットメッセージ規約の固定形式であり対照対象から除外 |
    | inline code（backtick 囲み） | パス・コード断片の例示は対照対象外 |

    ## hard governance 追加 gate の充足（DEC-001 決定4 の7条件）

    1. 既存統制と重複しない: 既存 IR 群（IR-062 パス参照、IR-064 placeholder、IR-078 名前解決）は括弧・引用符の構文対照を包含しない
    2. 既存統制を置換しない: 既存 IR の廃止・変更を伴わない新設である
    3. 削除/統合/interface 縮小との関係: 検出器は IR-077 / IR-078 と配布 Markdown 収集・走査基盤を共有するが、対照ロジックは独立関数であり既存 interface を縮小しない
    4. 実機能上の制約: 括弧の対応不一致は本文の意味読解を壊し、後続の名前解決（IR-078）の節名抽出も誤らせる
    5. 機械的検証可能: スタック対照の走査のみで意味判断を要しない
    6. 運用コスト: 検証エンジンの既存実行経路（full-audit / --changed）に乗り、追加の実行基盤を要しない
    7. 例外条件と false positive 抑制方式: 本ファイル「exemption（許容条件）」に文書化済み

    ## See Also

    - [integrity-rule-catalog.md](../integrity-rule-catalog.md)
    - [rule-ownership.md](../rule-ownership.md)
    - [IR-077-distributed-markdown-path-reference.md](IR-077-distributed-markdown-path-reference.md)（同一収集基盤を共有するパス参照実在）
    - [IR-078-named-reference-resolution.md](IR-078-named-reference-resolution.md)（同一収集基盤を共有する名前解決参照実在）
- id: ACT-DESIGN-006
  artifact: design
  operation: update
  target: docs/designs/integrity/rule-ownership.md
  target_design:
    operation: update
    domain: integrity
    slug: rule-ownership
  target_area: "## IR 別関連マッピング"
  source_items:
  - AG-003
  content: |-
    IR-* ファイル（`rules/IR-NNN-*.md`）の frontmatter / Field/Value 表から抽出した Related REQ / Related Design の手動管理対応表である。
    各 IR の詳細は `rules/IR-NNN-*.md` を参照。

    `../responsibilities/req-impact-map.md`（REQ → 影響する Rule IDs）と逆方向の参照関係を持つ。
    IR の追加・削除・related_req / related_design 変更時に本表と req-impact-map.md を同一 PR で更新する。

    | IR ID | title | Related REQ | Related Design |
    |-------|-------|-------------|--------------|
    | IR-001 | 現行 REQ frontmatter id ↔ ファイル名 | REQ-010-001, REQ-001 | integrity-contracts.md |
    | IR-002 | 現行 REQ 必須 frontmatter fields | REQ-010-001 | integrity-contracts.md |
    | IR-007 | Skill frontmatter name ↔ dir | REQ-010 | integrity-contracts.md |
    | IR-008 | Skill references/ 存在 | REQ-036-008 | integrity-contracts.md |
    | IR-013 | 完了報告種別実在 | REQ-036-008 | integrity-contracts.md |
    | IR-016 | Source/projection 整合性 | REQ-002-020, REQ-129-004 | ../../foundations/multi-host-canonical-model.md, ../references/detection-exclusions.md |
    | IR-024 | Command README ↔ 実体 | REQ-001-026, REQ-010-003 | integrity-contracts.md |
    | IR-044 | REQ/Design 境界違反検出 | REQ-001-002, REQ-001-003, REQ-001-067, REQ-001-068, REQ-010-002, REQ-010-012, REQ-001-049 | integrity-contracts.md, document-model.md |
    | IR-053 | gh 直接記述検出 | REQ-011 | integrity-rule-catalog.md, integrity-contracts.md, ../../responsibilities/custom-tool-contracts.md |
    | IR-055 | runtime-unresolved-reference（配布物内の導入先未解決参照検出） | REQ-029-003 | integrity-rule-catalog.md, integrity-contracts.md |
    | IR-056 | project-extensions-integrity | REQ-002 | `foundations/project-extensions.md`, `integrity-rule-catalog.md` |
    | IR-058 | distribution-untracked-skill-reference | REQ-002-001, REQ-002-002, REQ-002-003, REQ-010-090 | ../integrity/integrity-rule-catalog.md, ../integrity/distribution-boundary.md |
    | IR-059 | distribution-reference-boundary | REQ-029 | `distribution-boundary.md`, `foundations/project-extensions.md`, `integrity-rule-catalog.md` |
    | IR-062 | skill/command パス参照実在 | REQ-010 | integrity-contracts.md, agentdev-authoring.md |
    | IR-063 | common-policy-identifier-invariant | REQ-051-005, REQ-051-006, REQ-010-064, REQ-010-068 | ../integrity-rule-catalog.md, ../../authoring/command-file-format.md |
    | IR-064 | unresolved-placeholder | REQ-010-065, REQ-010-068 | ../integrity-rule-catalog.md |
    | IR-067 | referenced-req-row-existence | REQ-010-069, REQ-010-065, REQ-010-068 | ../integrity-rule-catalog.md, ../checker-execution-contracts.md |
    | IR-068 | skill-projection-manifest | REQ-010-068, REQ-018-002 | ../../local/runtime-package-boundary.md, ../checker-execution-contracts.md, ../integrity-rule-catalog.md |
    | IR-070 | design-frontmatter-required-keys | REQ-010-062, REQ-010-068 | ../checker-execution-contracts.md, ../integrity-rule-catalog.md, ../../foundations/patterns.md |
    | IR-071 | integrity-rule-related-req-existence | REQ-051-009 | ../integrity-rule-catalog.md, ../checker-execution-contracts.md |
    | IR-076 | markdown-bracket-quote-pairing | REQ-010-088 | ../integrity-rule-catalog.md, ../distribution-boundary.md |
    | IR-077 | distributed-markdown-path-reference | REQ-010-089 | ../integrity-rule-catalog.md, ../distribution-boundary.md |
    | IR-078 | named-reference-resolution | REQ-010-090 | ../integrity-rule-catalog.md, ../distribution-boundary.md |
- id: ACT-DESIGN-007
  artifact: design
  operation: update
  target: docs/designs/responsibilities/req-impact-map.md
  target_design:
    operation: update
    domain: responsibilities
    slug: req-impact-map
  target_area: "## 影響マトリックス（Impact Matrix）"
  source_items:
  - AG-003
  content: |-
    | REQ | タイトル | 影響する Rule IDs |
    |-----|---------|------------------|
    | [REQ-001](../../requirements/REQ-001.md) | 文書体系と持続可能な基準構造 | IR-001, IR-024, IR-044 |
    | [REQ-002](../../requirements/REQ-002.md) | 配布成果物の責務境界 | IR-016, IR-056, IR-058 |
    | [REQ-010](../../requirements/REQ-010.md) | 自己監査コマンド（docs-check） | IR-001, IR-002, IR-007, IR-024, IR-044, IR-058, IR-062, IR-063, IR-064, IR-067, IR-068, IR-070, IR-076, IR-077, IR-078 |
    | [REQ-011](../../requirements/REQ-011.md) | I/O境界と外部連携手段 | IR-053 |
    | [REQ-018](../../requirements/REQ-018.md) | worktree 構造的制約とテスト fallback | IR-068 |
    | [REQ-029](../../requirements/REQ-029.md) | 配布依存境界 | IR-055, IR-059 |
    | [REQ-036](../../requirements/REQ-036.md) | 検出と診断コマンド群（inspect 系） | IR-008, IR-013 |
    | [REQ-051](../../requirements/REQ-051.md) | ガードレール識別体系と機械検査の再編 | IR-063, IR-071 |
    | [REQ-129](../../requirements/REQ-129.md) | 索引類自動生成機構とその生成物の完全除去 | IR-016 |

# ============ 衝突解消 (conflict_resolutions) ============
# conflict_resolutions: 壁打ちで解消された衝突の記録。後続コマンドは同じ内容をユーザーへ再確認しない
conflict_resolutions:
- id: CR-001
  conflict: |-
    出典 (INT-10) は、IR-016 が node_modules 等の git 管理外の環境物を違反として検出する問題について、列挙経路へ SKIP_DIR_NAMES (node_modules 等) を適用する修正と、回避手順 (install → 検査 → 副産物除去 → 再検査) との関係整理を求める。
  resolution: |-
    検査側の修正で解決し、回避の手順は正規の手順として文書化しない (AG-002(4))。回避は整備のたびに副産物の複製と回収を要し、検査結果が整備の状態に依存したままになるためである。名前による除外ではなく git の除外解決に従うことで、ignore 対象の bun.lock (片側 1 件) も同時に扱える (CR-002)。
- id: CR-002
  conflict: |-
    除外の判定を checker 独自の名前リスト (node_modules 等) で行うか、git の除外解決で行うか。名前リストでは ignore 対象の bun.lock を個別に列挙する必要があり、追跡対象の bun.lock (trusted-distribution-gate/bun.lock) と ignore 対象の bun.lock (scripts/bun.lock) の違いを名前では表せない。2026-12-26 の main 5c78acc9e で git の除外解決により管理外のファイルを数えると、ignore 対象の scripts/bun.lock は側ごとに 1 件ずつ管理外の集合に現れる。
  resolution: |-
    git 自身の除外解決に従う (AG-002(3))。ignore の規則と追跡状態の双方が判定に入り、checker に名前リストを持たない。判定できない場合は全件の比較へ倒す。既存の規定 (検出対象除外規定の正規所有) から確定でき、利用者への質問とはしない。
- id: CR-003
  conflict: |-
    出典 (LRN-18) は、worktree から機械工程 script を起動すると依存が解決できないことへの対応として、main root の実体から --root を指定して実行する制約を手順へ補うことを求める。main root での実行は読取系の check に限定する規則があり、機械工程 script は作業ツリーを --input で受け取って作業ツリーへ書き込むため、検査対象を --root で向け替えることはできない。読取系 checker を main root から起動する手順は現行の手順に既にある。依存は import した module の位置から順に上位の node_modules を探索して解決されるため、worktree に整備がなければ、起動する script が到達する package の依存が見つからない。
  resolution: |-
    main root からの起動ではなく、worktree 側の依存整備を前置する (AG-010(1)(2))。整備の対象は、起動する script が import または子プロセスで到達する module のうち dependencies を宣言する package に限る。devDependencies だけの package は script の起動には不要である。main root の実行を読取系に限定する規則は変えない。
- id: CR-004
  conflict: |-
    出典 (INT-10) は、pre-push の ADF-COVERS 宣言が削除済みの要件行を指すことについて、参照先を実在する行へ付け替えるか宣言から当該行を除くか、および走査対象外の配置 (拡張子のない script) の扱いの判断を求める。sidecar (traceability/scripts-git-hooks.yaml) は既に pre-push の対応関係を宣言している。検出対象除外規定は、対象外の拡張子の ADF-COVERS 宣言は sidecar への集約後に撤去すると定める。
  resolution: |-
    当該行を削除する (AG-006)。付け替えず、走査対象も広げない。sidecar が対応関係の原本であり、宣言の二重管理を残さないためである。
- id: CR-005
  conflict: |-
    出典 (INT-14) は worktree-operations.md と worktree-cleanup-procedures.md の 2 か所を修正対象として挙げる。worktree-cleanup-procedures.md は現存せず、削除手順は worktree-operations.md に統合されている。出典の一方は「出力が空、または行頭 `-` の行のみ」という表現を例として挙げる。
  resolution: |-
    修正対象は worktree-operations.md の 1 か所とする。基準は「`+` で始まる行がないこと」と書き、`-` 行の意味を併記する (AG-009)。字義どおりに適用でき、出典の表現と同じ判定になる。
- id: CR-006
  conflict: |-
    IR-016 Design の related_req (REQ-002-048〜052) は現行の REQ-002 と対応しない。048〜050 は IR-016 と無関係な行で、051 と 052 は存在しない。IR-016 が成立させる要件は REQ-002-020 (原本と投影の配置の許容) と REQ-129-004 (投影 copy と原本の一致検査の存続) である。related_design の system.md に替えて、投影モデルと除外の正規所有である 2 文書を記す。rule-ownership.md は related_req の変更を req-impact-map.md と同じ PR で更新する規定を持つが、req-impact-map.md に REQ-129 の行はない。
  resolution: |-
    関連づけを現行の要件と Design に合わせ、対応表 2 つと実装の宣言を同じ変更でそろえる (AG-003)。意味を変えない記載の訂正であり、要件や Decision の変更を伴わない。運用上の軽微な判断として扱い、理由のみを記録する。related_req の対象は IR-016 の成立を要件側から名指す行 (REQ-129-004) と IR-016 が前提とする投影モデルを定める行 (REQ-002-020) に絞る。REQ-129-004 は IR-071、IR-068 も名指すが、この変更で対応表を変えるのは IR-016 の行だけとし、IR-071、IR-068 の related_req はそれぞれの文書の管理に委ねる。
- id: CR-007
  conflict: |-
    IR-068 Design の「IR-016 との関係」節は、実在しない checkSourceProjectionConsistency と checkBrokenJunctions を IR-016 系の検査として挙げ、IR-016 は source profile では実施されないとする。現行の IR-016 は copy 投影のファイル集合と内容を比較し、worktree でも実行される。出典は description と検査項目の文言 (PR #4322 で解消済み) と affected_artifacts を挙げ、関係の節には触れない。
  resolution: |-
    affected_artifacts に加えて関係の節も現行の実装に合わせて書き直す (AG-004)。実在しない検査名を IR-068 文書から除くためであり、意味を変えない記載の訂正として扱う。同じ検査名が docs-check-scope.md と worktree-operations.md にも残っているが、この変更では触れない。
- id: CR-008
  conflict: |-
    出典 (INT-10) は policy.yaml の導出元コメントの列挙差 3 件 (REQ-012-053、055、061) と REQ-047(010) の配置表記の修正を求める。2026-12-26 の main 5c78acc9e で導出を実行すると 18 件 (出典の測定時は 17 件) で、ブロック内の 16 件のコメントのうち 7 件に列挙差がある。出典の 3 件のほかに、依存の型検査の試験や req-id-roundtrip の記載漏れがある。導出元の試験はいずれも実在し、任意登録の根拠 (範囲外に宣言できる検証手段が実在しない) の成立には影響しない。
  resolution: |-
    3 件だけを直さず、ブロック内の全コメントを実行時の測定に合わせる (AG-007(1))。同じ変更で残りの差を残さないためである。エントリは変えない。
- id: CR-009
  conflict: |-
    本件の work_type と規模。出典は挙動 Design 主体とし、エンジン実装の修正と手順・文書の更新を同一 Definition に含む。REQ の改訂と Decision の新設の要否。
  resolution: |-
    work_type は bugfix、scale は large とする。検証エンジンと worktree の検証環境が誤った判定を返すことの是正が主題であるためである。REQ と Decision は新設せず、承認済みの Decision の記述は変更しない。いずれも既存の REQ と Decision が所有する事柄の具体化と宣言どおりの実装への追従であり、Decision の作成条件に該当しない。
- id: CR-010
  conflict: |-
    出典 (LRN-18、RU-0357 の要件化の方向) は、worktree での src 全量テストの前に textlint-guard の vendor 生成 (build:engine) を前置する不足を本 RU の主たる処理先として挙げる。textlint-guard は DEC-082 決定1 で廃止されている。
  resolution: |-
    vendor 生成の手順は加えず、remove 前の掃除対象からも除く (AG-010(3))。該当する学びは廃止済みの仕組みに係るものとして扱う。worktree の依存整備の前置そのものは AG-010(1) で扱う。
- id: CR-011
  conflict: |-
    出典 (LRN-18) は、worktree や probe 環境で配布依存境界の link profile を実行する際に main root の全 junction の再現と走査件数の基線突合を必須化すること、probe 環境の junction 一覧の生成源を main root の実測とすることを求める。RU-0356 で、link profile の結果は Case の merge 後に main の root を --root に指定して実行したものだけを証拠として採り、worktree や一時領域での実行は無効実行として記録することが定められた。
  resolution: |-
    worktree や probe 環境での link profile の実行手順は整備しない。実行しない環境の手順であるためである。該当する学びは対象外として記録する。

# ============ 操作単位 (operation_units) ============
# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
- ou_id: OU-001
  source_ru: RU-0357
  target_design: docs/designs/integrity/rules/IR-016-source-projection-integrity.md
  operation: update
  scale: large
  depends_on: []
  recommended_order: 1
  issue_policy: epic
- ou_id: OU-002
  source_ru: RU-0357
  target_design: docs/designs/integrity/references/detection-exclusions.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 2
  issue_policy: epic
- ou_id: OU-003
  source_ru: RU-0357
  target_design: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 3
  issue_policy: epic
- ou_id: OU-004
  source_ru: RU-0357
  target_design: docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 4
  issue_policy: epic
- ou_id: OU-005
  source_ru: RU-0357
  target_design: docs/designs/integrity/rule-ownership.md
  operation: update
  scale: standard
  depends_on:
  - OU-001
  recommended_order: 5
  issue_policy: epic
- ou_id: OU-006
  source_ru: RU-0357
  target_design: docs/designs/responsibilities/req-impact-map.md
  operation: update
  scale: standard
  depends_on:
  - OU-001
  recommended_order: 6
  issue_policy: epic
result: {}

# ============ テスト戦略 (test_strategy) ============
# test_strategy: 各合意項目（AG-*）の検証方法。各項目は3要素（条件（成果状態）・検証方法・合格条件（反例条件を含む））を必須とする
test_strategy:
- id: TS-001
  target_item: AG-001
  verification: |-
    src/common/skills/repo-agentdev-integrity/engine/context.ts の shouldSkipDir の実装を読み、除外の判定がディレクトリ自身の相対パスで行われていることを確認する。scripts/tests/ 配下に置いた走査の試験を実行する (一時ディレクトリに .agentdev/integrity/reports/ 配下の Markdown と、.agentdev/drafts/ など除外されない場所の Markdown を置き、走査結果に後者だけが含まれること)。共通走査 (walkScanFiles) の結果を一時スクリプトで確認し、.agentdev/integrity/ 配下のパスが 0 件であることを確認する。main root で全量整合性チェックを実行する。検出の確認として、一時的な作業用の複製で判定を親ディレクトリとの比較へ戻した場合に試験が不合格となることを確認する (原本は変更しない)。
  pass_criteria: |-
    試験が合格すること。共通走査の結果に .agentdev/integrity/ 配下が含まれないこと。除外されない .agentdev/ 配下 (backlog、drafts など) と docs、src、traceability、.opencode が走査対象に含まれること。main root の全量整合性チェックが終了コード 0 であること。反例条件: .agentdev/integrity/reports/ 配下のレポートが走査対象に含まれる。除外によって .agentdev/ 配下の他のディレクトリが走査対象から外れる。判定を戻しても試験が合格する。
- id: TS-002
  target_item: AG-002
  verification: |-
    scripts/rules/rules.test.ts の IR-016 の試験を実行する。許容例 (片側のみに node_modules 配下のファイルがある、片側のみに ignore 対象の bun.lock がある)、境界例 (追跡対象の bun.lock の内容が両側で異なり違反となる、未追跡で ignore の規則に合致しないファイルが片側のみにあり違反となる)、判定不能の例 (管理外の判定ができない文脈では全件を比較し、片側のみの node_modules が違反となる) が含まれることを確認する。scripts/tests/ 配下の、一時 git リポジトリで文脈 (IntegrityContext) を経由する試験を実行する。追跡済みで ignore の規則に合致するファイルは比較対象、未追跡で ignore の規則に合致するファイルは除外、未追跡で ignore の規則に合致しないファイルは比較対象となること、repo root と異なる cwd から起動しても同じ結果になることを確認する。rules/ir-016.ts を読み、管理外の判定が文脈を通して repo root を cwd とした git への問い合わせで行われ、checker に名前リストがないこと、判定できない場合に全件を比較することを確認する。main root で全量整合性チェックを実行する。依存整備を実施した作業ツリー (片側だけ整備した状態を含む) で全量整合性チェックを実行する。作業ツリーで pre-push (Step 1 の全量整合性チェック) を実行し、IR-016 で止まらないことを確認する。
  pass_criteria: |-
    試験が合格すること。main root の全量整合性チェックが終了コード 0 で IR-016 の違反が 0 件であること。片側だけ整備した作業ツリーで IR-016 の違反が 0 件であること。追跡対象のファイル (ignore の規則に合致する追跡済みファイルを含む) の片側のみの存在と内容の不一致が引き続き検出されること。テスト資産 (scripts/tests/ 配下、*.test.ts) が比較対象に含まれないこと。反例条件: 片側のみの node_modules や ignore 対象の bun.lock が違反となる。追跡対象の bun.lock の内容の不一致が検出されない。未追跡で ignore の規則に合致しない片側のみのファイルが検出されない。依存整備の副産物の除外に checker 独自の名前リストを使っている (テスト資産の除外を除く)。起動時の cwd によって結果が変わる。
- id: TS-003
  target_item: AG-003
  verification: |-
    ACT-DESIGN-002、ACT-DESIGN-006、ACT-DESIGN-007 の反映後に、IR-016 Design、rule-ownership.md の IR 別関連マッピング、req-impact-map.md の影響マトリックス、rules/ir-016.ts の relatedReqs を読み、4 か所の要件の集合が REQ-002-020 と REQ-129-004 で一致すること、Design の related_design とマッピングの Related Design が 2 文書で一致することを確認する。IR-016 Design から REQ-002-048、REQ-002-049、REQ-002-050、REQ-002-051、REQ-002-052 を文字列検索する。全量整合性チェックとトレーサビリティ検査 (agentdev-traceability の check) を実行する。
  pass_criteria: |-
    4 か所の要件の集合が一致すること。Design とマッピングの Related Design が一致すること。文字列検索が 0 件であること。全量整合性チェックとトレーサビリティ検査が終了コード 0 であること。反例条件: 対応表、Design、実装のいずれかが異なる要件を挙げる。Design に整備物の片側への複製や検査の実行前後の回収・再整備を正規手順とする記載が残る (逸脱が検出された場合の copy 投影の再構築を除く)。
- id: TS-004
  target_item: AG-004
  verification: |-
    ACT-DESIGN-003、ACT-DESIGN-004 の反映後に IR-068 Design を読み、affected_artifacts の投影入口が .agents/skills/* であること、「IR-016 (source-projection-integrity) との関係」節の記載を確認する。IR-068 Design から checkSourceProjectionConsistency、checkBrokenJunctions、「source profile（docs-check 既定）では実施されない」を文字列検索する。ACT-DESIGN-003 と ACT-DESIGN-004 の差分が affected_artifacts の 1 行、triage_action の 1 行と関係の節の本文のみであることを確認する。IR-068 Design から issue-2383-f01-junction-rebuild-pending を文字列検索する。全量整合性チェックを実行する。
  pass_criteria: |-
    affected_artifacts に .opencode/skills/* がないこと。manifest の原本と copy 投影の 2 ファイルの記載が残っていること。文字列検索が 0 件であること。triage_action に NG baseline による既知乖離の管理の記載がなく、manifest の更新と junction 再構築による解消の記載が残っていること。関係の節に、copy 投影が worktree でも追跡済みの実体として存在することと、依存整備の副産物が比較対象外であることが記載されていること。他の節が変わっていないこと。全量整合性チェックが終了コード 0 であること。反例条件: 実在しない検査名が残る。affected_artifacts から manifest の 2 ファイルの記載が消える。
- id: TS-005
  target_item: AG-005
  verification: |-
    scripts/rules/rules.test.ts の IR-076 の試験を実行する。許容例 (セル内の escaped な縦棒を含む括弧、セル内の全角の縦棒を含む括弧) が違反 0 件、対照 (escape のない縦棒を含む括弧) が違反ありとなる入力が固定されていることを確認する。検出の確認として、一時的な作業用の複製で rules/distribution-md-core.ts のセル分割の正規表現を escaped な縦棒も区切りとするものへ変えた場合に許容例の試験が不合格となることを確認する (原本は変更しない)。IR-076 Design の detection_method、false_positive_risk、regression_test を読み、exemption (許容条件) の表を読む。
  pass_criteria: |-
    試験が合格すること。許容例と対照の両方が試験に存在すること。セル分割を変えると許容例の試験が不合格になること。Design の 3 つの Field に許容例と対照の記載があり、exemption の表に加わっていないこと。rules/distribution-md-core.ts と rules/ir-076.ts が変わっていないこと。反例条件: 許容例が違反となる。対照が検出されない。
- id: TS-006
  target_item: AG-006
  verification: |-
    scripts/git-hooks/pre-push の差分が ADF-COVERS 行の削除のみであることを確認する。traceability/scripts-git-hooks.yaml に pre-push の対応関係の宣言があることを確認する。検証エンジンの試験スイート (scripts/tests/ 配下の local_verification_gates の試験を含む) と全量整合性チェックを実行する。pre-push から REQ-122 を文字列検索する。
  pass_criteria: |-
    差分が当該 1 行の削除のみであること。sidecar に宣言があること。試験スイートと全量整合性チェックが終了コード 0 であること。pre-push に REQ-122 への参照がないこと。反例条件: hook の手順 (Step 1、Step 2) が変わる。参照先が別の要件行へ付け替えられる。
- id: TS-007
  target_item: AG-007
  verification: |-
    traceability/policy.yaml の差分がコメント行のみであることを確認する (エントリの集合の変化なし)。agentdev-traceability の導出 (scripts/src/derivations.ts を --root に repo root を指定して実行) の結果と、ブロック内の 16 件のコメントの導出元の列挙が一致することを確認する。REQ-047(010) の配置表記を確認する。REQ-126(001) のコメントが - REQ-126-001 の直前にあることを確認する。トレーサビリティ検査を実行する。
  pass_criteria: |-
    差分がコメント行のみであること。16 件すべてが測定結果と一致すること。コメントが 16 件のままであること。REQ-047(010) の配置表記が正しいこと。REQ-126(001) のコメントが - REQ-126-001 の直前にあること。トレーサビリティ検査が終了コード 0 であること。反例条件: エントリの行が変わる。列挙差が残る。コメントとエントリの対がさらに崩れる。
- id: TS-008
  target_item: AG-008
  verification: |-
    src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts と copy 投影の同ファイルから IR-074 を文字列検索する。2 つのファイルの内容が一致することを全量整合性チェック (IR-016) で確認する。検証エンジンの試験スイートを実行する。
  pass_criteria: |-
    両ファイルで文字列検索が 0 件であること。注釈が要件 (ルール文書の rule_id と一致すること) を引き続き述べていること。全量整合性チェックと試験スイートが終了コード 0 であること。反例条件: 片側だけが変更される。注釈の要件の部分が消える。
- id: TS-009
  target_item: AG-009
  verification: |-
    src/common/skills/agentdev-git-worktree/references/worktree-operations.md の squash merge 済みの判定を読み、単一コミット構成の基準を確認する。一時的なリポジトリで、squash merge 済みの単一コミットのブランチ、未統合の単一コミットのブランチ、未統合の複数コミットのブランチを git cherry で判定し、基準を適用した結果が正しいことを確認する。agentdev-git-worktree の構造試験 (references の存在と参照の一貫性を検証する試験) を実行する。
  pass_criteria: |-
    単一コミット構成の基準が「`+` で始まる行がないこと」であり、`-` 行の意味が併記されていること。squash merge 済みのブランチが統合済み、未統合のブランチが未統合と判定されること。複数コミット構成の基準が変わっていないこと。構造試験が終了コード 0 であること。反例条件: 「出力が空」の記載が残る。
- id: TS-010
  target_item: AG-010
  verification: |-
    worktree-bun-test-environment.md と worktree-operations.md を読み、(1) 依存整備の前置が bun test 以外の script の起動 (runtime の依存を宣言する package に届くもの) にも適用されること、(2) 起動できない成因に依存の未伝播があることと整備してから worktree 内で起動する手順、(3) remove 前の掃除対象に整備したすべてのディレクトリの整備実体があること、(4) remove が終了コード 0 で完了した後の確認と junction のエントリの非再帰削除、0 以外の場合は現行の失敗経路に従うこと、(5) junction は node fs.rmdirSync、実体の再帰削除は node fs.rmSync であることが記載されていることを確認する。main root の実行を読取系に限定する規則と追跡済みファイルを削除しない規則が変わっていないことを確認する。整備物の回収を検査の前置とする記載がないこと、vendor/ が掃除対象に挙がっていないことを確認する。一時ディレクトリで、node fs.rmdirSync に recursive を指定すると ERR_INVALID_ARG_VALUE となり、node fs.rmSync の recursive が成功することを確認する (rmdirSync が recursive を受け付ける版の Node で実行した場合は、受け付ける旨を記録し、手順に recursive の指定がないことだけを確認する)。配布物の 2 文書から REQ 番号 (REQ- で始まる 3 桁と 3 桁の組) と docs/ 配下の文書のパス (docs/** という glob の記載を除く) を文字列検索する (2026-12-26 の main 5c78acc9e では glob の 1 か所だけである)。agentdev-git-worktree の構造試験を実行する。
  pass_criteria: |-
    (1)〜(5) の記載があること。規則が変わっていないこと。整備物の回収を検査の前置とする記載がないこと。vendor/ が掃除対象にないこと。rmdirSync の recursive が失敗し rmSync の recursive が成功すること。配布物に REQ 番号と docs/ 配下の文書のパスが 0 件であること。構造試験が終了コード 0 であること。反例条件: rmdirSync の recursive を手順に書く。junction を通じた再帰削除を手順に書く。整備物の片側への複製を正規手順として書く。追跡済みの bun.lock を削除する手順を書く。remove が 0 以外で終わった場合の残存を削除する手順を書く。

# ============ 実現アクション (realization_actions) ============
# realization_actions: 実現面の変更方針（正規所有責務、変更すべき実現面、変更意図、検証との対応）の記録
realization_actions:
- id: RA-001
  concern: 検証エンジンの共通走査のディレクトリ除外
  responsibility: |-
    engine/context.ts の shouldSkipDir の接頭辞の比較を、ディレクトリ自身の相対パスで行うように修正する。scripts/tests/ 配下に一時ディレクトリを使う走査の試験を置く。copy 投影へ原本と同じ変更を同じ変更単位で写す。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/engine/context.ts (SKIP_DIR_PREFIXES、shouldSkipDir、collectDir)
  - src/common/skills/repo-agentdev-integrity/scripts/tests/ (走査の試験の新設)
  - .opencode/skills/repo-agentdev-integrity/engine/context.ts (追跡済みの copy 投影)
  intent: 検証エンジンが書き出した検証レポートを検査対象に混入させない。
  verification_refs:
  - TS-001
  source_items:
  - AG-001
- id: RA-002
  concern: IR-016 の比較対象と宣言
  responsibility: |-
    rules/ir-016.ts のファイル列挙に、git 管理外のパス (未追跡かつ ignore の規則に合致するパス) を両側とも除外する処理を加える。管理外の判定は文脈 (IntegrityContext) を通して git に問い合わせる (git ls-files --others --ignored --exclude-standard など git 自身の除外解決を使う。問い合わせは原本と copy 投影のそれぞれについて 1 回にまとめる)。問い合わせは repo root を cwd とする呼出し規約 (lib/builtin-checks.ts の detectUntrackedResidue) に従い、起動時の cwd に依存しない。文脈の型 (engine/types.ts) に判定の手段を加え、実行時の文脈は git の除外解決で実装し、判定できない場合は全件を比較する。rules/ir-016.ts の relatedReqs を REQ-002-020 と REQ-129-004 に更新する。scripts/rules/rules.test.ts の IR-016 の試験に、許容例 (片側のみの node_modules 配下、ignore 対象の bun.lock)、境界例 (追跡対象の bun.lock の内容の不一致、未追跡で ignore の規則に合致しない片側のみのファイル)、判定不能の例 (判定できない場合は全件比較) を加える。scripts/tests/ 配下に、一時 git リポジトリで文脈を経由する試験 (追跡済みで ignore の規則に合致するファイル、未追跡で ignore の規則に合致するファイル、未追跡で ignore の規則に合致しないファイルの 3 種、repo root と異なる cwd からの起動) を置く。copy 投影へ原本と同じ変更を同じ変更単位で写す (試験は copy 投影の対象外)。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/rules/ir-016.ts (listFilesRecursive、compareCopyProjection、relatedReqs)
  - src/common/skills/repo-agentdev-integrity/engine/ (IntegrityContext の型と実行時の実装)
  - src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts (IR-016 の describe)
  - src/common/skills/repo-agentdev-integrity/scripts/tests/ (文脈を経由する試験の新設)
  - src/common/skills/repo-agentdev-integrity/lib/builtin-checks.ts (呼出し規約の先行例)
  - .opencode/skills/repo-agentdev-integrity/** (追跡済みの copy 投影)
  intent: 依存整備の実施の状態にかかわらず、原本と copy 投影の追跡対象の差だけを検出する。
  verification_refs:
  - TS-002
  - TS-003
  source_items:
  - AG-002
  - AG-003
- id: RA-003
  concern: IR-076 の許容例の回帰試験
  responsibility: |-
    scripts/rules/rules.test.ts の IR-076 の describe に、表のセルの中の escaped な縦棒と全角の縦棒を含む括弧を非検出の入力として加え、escape のない縦棒を含む入力を検出の対照として加える。実装 (rules/distribution-md-core.ts) は変えない。試験は copy 投影の配布対象外のため写し取りは発生しない。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts (IR-076 の describe)
  intent: セル分割の実装が変わって誤検出が再発したときに試験で検出する。
  verification_refs:
  - TS-005
  source_items:
  - AG-005
- id: RA-004
  concern: cli_utils.ts の注釈の旧識別子
  responsibility: |-
    src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts の注釈から「(IR-074 機械検査対象)」を除く。copy 投影の同ファイルへ同じ変更を同じ変更単位で写す。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts
  - .opencode/skills/repo-agentdev-integrity/lib/cli_utils.ts
  intent: 廃止済みの規則の識別子を配布物の注釈に残さない。
  verification_refs:
  - TS-008
  source_items:
  - AG-008
- id: RA-005
  concern: pre-push の ADF-COVERS 宣言
  responsibility: |-
    scripts/git-hooks/pre-push の先頭の ADF-COVERS 宣言の行を削除する。対応関係は sidecar (traceability/scripts-git-hooks.yaml) の既存の宣言が担う。hook の手順は変えない。
  ownership_hints:
  - scripts/git-hooks/pre-push
  - traceability/scripts-git-hooks.yaml (宣言の原本)
  intent: 削除済みの要件行を指す宣言を残さない。
  verification_refs:
  - TS-006
  source_items:
  - AG-006
- id: RA-006
  concern: policy.yaml の導出元コメント
  responsibility: |-
    traceability/policy.yaml の「導出除外で露出した行の任意登録」のブロックについて、16 件の導出元コメントの列挙を agentdev-traceability の導出 (scripts/src/derivations.ts を --root に repo root を指定して実行) の結果に合わせる。REQ-047(010) の配置表記を訂正する。REQ-126(001) のコメントを - REQ-126-001 の直前へ移動する。エントリの行は変えない。
  ownership_hints:
  - traceability/policy.yaml
  - src/common/skills/agentdev-traceability/scripts/src/derivations.ts (測定に使う導出)
  intent: コメントと実測の対応を保ち、コメントとエントリの対を読めるようにする。
  verification_refs:
  - TS-007
  source_items:
  - AG-007
- id: RA-007
  concern: worktree 手順の判定基準と依存整備
  responsibility: |-
    agentdev-git-worktree の references のうち、worktree-operations.md は git cherry による squash merge 済みの判定 (単一コミット構成の基準)、読取系 checker を worktree 内から起動できない成因と整備後の worktree 内での起動、remove 前の掃除対象 (整備したすべてのディレクトリの整備実体。追跡済みの bun.lock と vendor/ を除く)、remove が終了コード 0 で完了した後の確認と junction のエントリの非再帰削除 (0 以外の場合は現行の失敗経路のまま) を更新する。worktree-bun-test-environment.md は依存整備の前置の適用範囲 (bun test 以外の script の起動を含む) と削除の手段 (junction は node fs.rmdirSync、実体の再帰削除は node fs.rmSync) を更新する。worktree-remove-fallbacks.md は git worktree remove が失敗した場合の手順であり、変えない。配布物には REQ 番号と docs/ のパスを書かない。
  ownership_hints:
  - src/common/skills/agentdev-git-worktree/references/worktree-operations.md
  - src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md
  intent: worktree の検証環境で、整備の状態にかかわらず正しい判定と手順どおりの削除ができるようにする。
  verification_refs:
  - TS-009
  - TS-010
  source_items:
  - AG-009
  - AG-010

# ============ レビュー指摘の処理 (review_dispositions) ============
# review_dispositions: 採否判断（covered / rejected 等）の記録
review_dispositions:
- id: RD-001
  source_ru: RU-0357
  source_item: INT-10 2026-11-24-integrity-scan-includes-own-reports-dir
  disposition: covered
  reason_code: resolved_by_implementation
  reason: |-
    共通走査の除外の判定の欠陥を修正し、除外を検出対象除外規定に記載した (AG-001、ACT-DESIGN-001、RA-001)。出典の 936 件は 2026-12-26 の main では 975 件 (走査 2,001 件のうち) として観測された。件数はレポートの蓄積に依存するため要件には使わない。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/engine/context.ts
    section: shouldSkipDir
    checked_at_commit: null
  related_removed_items: []
- id: RD-002
  source_ru: RU-0357
  source_item: INT-10 2026-11-30-ir-068-design-doc-stale-wording
  disposition: superseded
  reason_code: already_resolved
  reason: |-
    description と検査項目の文言は PR #4322 で現行実装 (.agents/skills 投影との突合、junction 不在環境での skip) に修正済みであり、2026-12-26 の main 5c78acc9e で確認した。残る affected_artifacts と「IR-016 との関係」節は AG-004 で扱う。
  evidence:
    path: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
    section: 検査項目
    checked_at_commit: null
  related_removed_items: []
- id: RD-003
  source_ru: RU-0357
  source_item: INT-10 2026-12-01-policy-yaml-derived-source-comment-enum-mismatches
  disposition: covered
  reason_code: resolved_by_declaration
  reason: |-
    導出元コメントの列挙差と REQ-047(010) の配置表記を実行時の測定に合わせる (AG-007(1)(2)、RA-006)。出典の 3 件にとどまらず、ブロック内の全コメントを揃える (CR-008)。
  evidence:
    path: traceability/policy.yaml
    section: 導出除外で露出した行の任意登録
    checked_at_commit: null
  related_removed_items: []
- id: RD-004
  source_ru: RU-0357
  source_item: INT-10 2026-12-02-ir068-affected-artifacts-stale-opencode-skills
  disposition: covered
  reason_code: resolved_by_design
  reason: |-
    affected_artifacts の投影入口を現行の .agents/skills/* へ更新する (AG-004(1)、ACT-DESIGN-003)。manifest の原本と copy 投影の 2 ファイルの記載は現行の実装が参照するため残す。
  evidence:
    path: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
    section: "IR-068: skill-projection-manifest"
    checked_at_commit: null
  related_removed_items: []
- id: RD-005
  source_ru: RU-0357
  source_item: INT-10 2026-12-03-ir016-skip-dir-names-not-applied-to-listfilesrecursive
  disposition: covered
  reason_code: acceptance_redefined
  reason: |-
    名前による除外ではなく、git 管理外のパスを両側除外する形で解決する (AG-002、CR-001、CR-002、RA-002)。出典の 1,758 件は管理外の集合が片側だけに存在した状態の観測と解釈できる規模であり (2026-12-26 の main では scripts/ 配下の管理外のファイルは側ごとに 1,759 件)、件数は整備の状態で変わるため修正の根拠にはしない。回避手順は正規の手順として文書化しない。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
    section: listFilesRecursive
    checked_at_commit: null
  related_removed_items: []
- id: RD-006
  source_ru: RU-0357
  source_item: INT-10 2026-12-12-policy-yaml-req-126-001-comment-orphaned-from-entry
  disposition: covered
  reason_code: resolved_by_declaration
  reason: |-
    REQ-126(001) のコメントをエントリの直前へ移動する (AG-007(3)、RA-006)。コメントとエントリの間に REQ-125 のブロックが挟まっているのは追記位置によるもので、ブロックを分ける根拠はない。
  evidence:
    path: traceability/policy.yaml
    section: 導出除外で露出した行の任意登録
    checked_at_commit: null
  related_removed_items: []
- id: RD-007
  source_ru: RU-0357
  source_item: INT-10 2026-12-13-issue-4449-pre-push-adf-covers-refs-deleted-req122-rows
  disposition: covered
  reason_code: resolved_by_declaration
  reason: |-
    削除済みの要件行を指す ADF-COVERS 行を削除する (AG-006、CR-004、RA-005)。対応関係は sidecar が既に宣言している。走査対象は広げない。
  evidence:
    path: traceability/scripts-git-hooks.yaml
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-008
  source_ru: RU-0357
  source_item: INT-10 2026-12-21-case-close-4482-cli-utils-old-ir-074-mention-residual
  disposition: covered
  reason_code: resolved_by_implementation
  reason: |-
    注釈から旧 IR-074 への言及を除く (AG-008、RA-004)。出典が挙げる代替 (現行の検査名を記す) は、ルール文書の rule_id と rules/*.ts の対応を検査する現行の検査が存在しないため採らない。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/lib/cli_utils.ts
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-009
  source_ru: RU-0357
  source_item: INT-10 2026-12-21-case-close-4482-tolerable-escaped-pipe-no-regression-fixture
  disposition: covered
  reason_code: resolved_by_test
  reason: |-
    許容例 (escaped な縦棒、全角の縦棒を含む括弧) と対照を rules.test.ts に加え、Design に記載する (AG-005、ACT-DESIGN-005、RA-003)。実装は変えない。
  evidence:
    path: docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md
    section: "IR-076: markdown-bracket-quote-pairing"
    checked_at_commit: null
  related_removed_items: []
- id: RD-010
  source_ru: RU-0357
  source_item: INT-14 2026-11-24-git-cherry-criterion-sign-output
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    単一コミット構成の判定を「`+` で始まる行がないこと」へ改める (AG-009、CR-005、RA-007)。2026-12-26 の一時リポジトリでの実行で同じ出力を確認した。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-operations.md
    section: 削除手順（クリーンアップ・ブランチ削除）
    checked_at_commit: null
  related_removed_items: []
- id: RD-011
  source_ru: RU-0357
  source_item: INT-14 2026-11-25-case-run-reference-command-paths-mismatch
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    QG-4 の起動パスは RU-0355 の所有であり、RU-0357 は INT-14 の item 1 と 3 だけを対象とする。2026-12-26 の main では qg-4-final-acceptance.md の分割①の起動パスは原本 (./src/common/skills/repo-agentdev-integrity/scripts/) になっている。
  evidence:
    path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
    section: 3 cwd 分割実行
    checked_at_commit: null
  related_removed_items: []
- id: RD-012
  source_ru: RU-0357
  source_item: INT-14 2026-12-02-git-cherry-squash-merge-literal-mismatch
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    出典の worktree-cleanup-procedures.md は現存せず、削除手順は worktree-operations.md に統合されている。同文書の判定を「`+` で始まる行がないこと」へ改める (AG-009、CR-005、RA-007)。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-operations.md
    section: 削除手順（クリーンアップ・ブランチ削除）
    checked_at_commit: null
  related_removed_items: []
- id: RD-013
  source_ru: RU-0357
  source_item: INT-14 2026-12-19-case-close-4476-bun-test-split1-zero-target-structural
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    QG-4 の分割①の対象定義は RU-0355 の所有である。main では起動対象はテストファイルを保持する原本のパスとする記載に修正されている。
  evidence:
    path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
    section: 3 cwd 分割実行
    checked_at_commit: null
  related_removed_items: []
- id: RD-014
  source_ru: RU-0357
  source_item: LRN-18 2026-11-23-textlint-vendor-worktree-unpropagation
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    textlint-guard は DEC-082 決定1 で廃止されており、vendor 生成を worktree 手順に加えない (CR-010)。
  evidence:
    path: docs/decisions/DEC-082.md
    section: 決定
    checked_at_commit: null
  related_removed_items: []
- id: RD-015
  source_ru: RU-0357
  source_item: LRN-18 2026-11-23-worktree-machine-step-gate-zod-resolution
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    依存整備の前置を bun test 以外の script の起動 (runtime の依存を宣言する package に届くもの) にも適用し、検査対象を --root で向けられない script は整備してから worktree 内で起動する手順を記載する (AG-010(1)(2)、CR-003、RA-007)。main root からの --root 実行は読取系に限る規則があるため採らない。docs/knowledge/worktree-environment-fail-classification.md は依存生成物の確認を既に一般的に記載しているため変えない。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md
    section: bun test 実行の環境前提
    checked_at_commit: null
  related_removed_items: []
- id: RD-016
  source_ru: RU-0357
  source_item: LRN-18 2026-11-24-git-cherry-minus-line-equals-squash-merged
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    判定を「`+` で始まる行がないこと」へ改め、`-` 行の意味を併記する (AG-009、RA-007)。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-operations.md
    section: 削除手順（クリーンアップ・ブランチ削除）
    checked_at_commit: null
  related_removed_items: []
- id: RD-017
  source_ru: RU-0357
  source_item: LRN-18 2026-11-29-verification-node-modules-ir016-reclaim-order
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    IR-016 が依存整備の副産物を比較対象外にするため、検査の実行前に整備物を回収する手順は設けない (AG-002(4)、CR-001)。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
    section: listFilesRecursive
    checked_at_commit: null
  related_removed_items: []
- id: RD-018
  source_ru: RU-0357
  source_item: LRN-18 2026-11-29-worktree-src-full-prep-deps-vendor
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    textlint-guard の vendor 生成は DEC-082 決定1 で廃止された仕組みであり、手順に加えない (CR-010)。package 依存の整備の前置は AG-010(1) で扱う。
  evidence:
    path: docs/decisions/DEC-082.md
    section: 決定
    checked_at_commit: null
  related_removed_items: []
- id: RD-019
  source_ru: RU-0357
  source_item: LRN-18 2026-11-30-worktree-dependency-junction-provisioning
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    bun test 前の依存整備の前置は現行の手順にあり、これを bun test 以外の script の起動へ広げる (AG-010(1)、RA-007)。rebase 自体は依存を要しないため、rebase の前置とはしない。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md
    section: bun test 実行の環境前提
    checked_at_commit: null
  related_removed_items: []
- id: RD-020
  source_ru: RU-0357
  source_item: LRN-18 2026-12-02-worktree-skill-bundled-template-read
  disposition: not_applicable
  reason_code: already_satisfied
  reason: |-
    現行の worktree-operations.md は、.gitignore 対象のファイルは worktree へ受け渡せないため source 側ツリーへ fallback することと、worktree 内では整合性検査とスキル参照を source 側ツリーを起点とすることを一般的に記載しており、同梱テンプレートの読み取りもこれに含まれる。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-operations.md
    section: 標準運用と git 操作の前置確認
    checked_at_commit: null
  related_removed_items: []
- id: RD-021
  source_ru: RU-0357
  source_item: LRN-18 2026-12-03-epic-close-mechanical-fresh-worktree-junction-avoid-untracked-false-positive
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    case-close の手順の対象であり、検証エンジンと worktree 手順の是正である本件の範囲外とする。処理先はこのドラフトでは定めず、完了報告に挙げて learning 側の分類に委ねる。
  evidence:
    path: src/common/skills/agentdev-workflow-case-close/references/close-acceptance-evidence.md
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-022
  source_ru: RU-0357
  source_item: LRN-18 2026-12-03-node-26-rmdirsync-recursive-removed-fs-rmsync-review
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    junction のエントリは node fs.rmdirSync、実体の再帰削除は node fs.rmSync と手順に明記する (AG-010(5)、RA-007)。2026-12-26 の Node v26.12.1 で rmdirSync の recursive が ERR_INVALID_ARG_VALUE となることを確認した。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-bun-test-environment.md
    section: 依存整備の手段
    checked_at_commit: null
  related_removed_items: []
- id: RD-023
  source_ru: RU-0357
  source_item: LRN-18 2026-12-03-worktree-dependency-prerequisites-bun-install-and-byproduct-cleanup
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    IR-016 の実行前に整備物を掃除する手順は設けない (AG-002(4)、CR-001)。整備物は remove 前の掃除の対象として扱う (AG-010(3))。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
    section: listFilesRecursive
    checked_at_commit: null
  related_removed_items: []
- id: RD-024
  source_ru: RU-0357
  source_item: LRN-18 2026-12-05-case-ready-worktree-src-node-modules-junction-ir016
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    IR-016 の実行前の整備物の除去は不要になる (AG-002、CR-001)。整備の対象は起動する script が到達する module のうち dependencies を宣言する package であり (AG-010(1))、copy 投影側の整備は検査の前提としない。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
    section: listFilesRecursive
    checked_at_commit: null
  related_removed_items: []
- id: RD-025
  source_ru: RU-0357
  source_item: LRN-18 2026-12-07-worktree-prepush-ir016-copy-projection-node-modules-junction-after-self-sync-apply
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    IR-016 は copy 投影側の整備物の有無にかかわらず同じ結果を返すため、copy 投影側の node_modules の junction を張る手順は設けない (AG-002、CR-001)。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
    section: listFilesRecursive
    checked_at_commit: null
  related_removed_items: []
- id: RD-026
  source_ru: RU-0357
  source_item: LRN-18 2026-12-08-worktree-bun-install-deps-are-cleanup-targets-including-projection
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    remove 前の掃除対象に、整備したすべてのディレクトリの整備実体 (node_modules の実体、ignore 対象の bun.lock、main 側の node_modules への junction のエントリ) を明記する (AG-010(3)、RA-007)。vendor/ は廃止済みの textlint-guard の生成物であるため掃除対象から除く (CR-010)。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-operations.md
    section: remove 前退避ファイル掃除
    checked_at_commit: null
  related_removed_items: []
- id: RD-027
  source_ru: RU-0357
  source_item: LRN-18 2026-12-15-close-acceptance-record-reissue-main-root-config-after-revision-change
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    case-close の手順の対象であり、本件の範囲外とする。revision が進んだ後の終了判定記録の再発行 (fresh revision での機械工程の再実行と記録の再生成の後で issue_close を実行する) は、2026-12-26 の main 5c78acc9e の case-close の SKILL.md に既に記載がある。出典が挙げる comment_update 契約の記載は case-close の配布物には残っており、申し送り事項として完了報告に挙げる。
  evidence:
    path: src/common/skills/agentdev-workflow-case-close/references/close-acceptance-evidence.md
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-028
  source_ru: RU-0357
  source_item: LRN-18 2026-12-15-worktree-remove-leaves-dangling-junction-shells
  disposition: covered
  reason_code: resolved_by_procedure
  reason: |-
    remove 後に作業ツリーのディレクトリが存在しないことを確認し、残存する場合は junction のエントリを再帰なしで削除してからディレクトリを削除する手順を記載する (AG-010(4)、RA-007)。
  evidence:
    path: src/common/skills/agentdev-git-worktree/references/worktree-operations.md
    section: 削除手順（クリーンアップ・ブランチ削除）
    checked_at_commit: null
  related_removed_items: []
- id: RD-029
  source_ru: RU-0357
  source_item: LRN-18 2026-12-18-case-close-4469-post-merge-cleanup-branchgone-after-manual-removal
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    case-close の機械工程 script (close_mechanical_steps) の契約とその試験の対象であり、本件の範囲外とする。処理先はこのドラフトでは定めず、完了報告に挙げて learning 側の分類に委ねる。
  evidence:
    path: src/common/skills/agentdev-workflow-case-close/scripts/tests/close_mechanical_steps.test.ts
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-030
  source_ru: RU-0357
  source_item: LRN-18 2026-12-18-case-run-4469-bun-install-both-sides-for-ir016-parity
  disposition: superseded
  reason_code: superseded_by
  reason: |-
    IR-016 の比較対象から依存整備の副産物を両側除外するため、copy 投影のパリティのために両側で bun install する手順は設けない (AG-002、CR-001)。整備は起動する script が到達する package だけでよい (AG-010(1))。
  evidence:
    path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
    section: listFilesRecursive
    checked_at_commit: null
  related_removed_items: []
- id: RD-031
  source_ru: RU-0357
  source_item: LRN-18 2026-12-18-case-run-4469-link-profile-weak-observation-faithful-probe
  disposition: not_applicable
  reason_code: stale_target
  reason: |-
    RU-0356 で、link profile の結果は Case の merge 後に main の root で実行したものだけを証拠として採り、worktree での実行は無効実行として記録することが定められ、case-run の配布 references に反映済みである。worktree や probe 環境で link profile を実行する手順は整備しない (CR-011)。
  evidence:
    path: src/common/skills/agentdev-workflow-case-run/references/subagent-protocol.md
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-032
  source_ru: RU-0357
  source_item: LRN-18 2026-12-19-case-close-4476-probe-junction-inventory-from-main-root
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    probe 環境での link profile の実行は正規の手順ではない (RD-031、CR-011)。junction 一覧の生成源を main root の実測とする手順は整備しない。QG-4 reference が他の検査のために定める一時 junction 投影の fallback は正規の手順として残るため、その記載は変えない。
  evidence:
    path: src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
    section: null
    checked_at_commit: null
  related_removed_items: []
- id: RD-033
  source_ru: RU-0357
  source_item: LRN-18 2026-12-20-case-close-4477-engine-suite-count-differs-worktree-mainroot
  disposition: not_applicable
  reason_code: out_of_scope
  reason: |-
    マージ後検証の証跡様式 (junit 出力) の対象であり、QG-4 と case-close の領域である。検証エンジンと worktree 手順の是正である本件の範囲外とする。処理先はこのドラフトでは定めず、完了報告に挙げて learning 側の分類に委ねる。
  evidence:
    path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
    section: 保存済み検証証跡からの解析と再実行条件
    checked_at_commit: null
  related_removed_items: []
- id: RD-034
  source_ru: RU-0357
  source_item: LRN-18 2026-12-20-case-close-4477-mech-gate-junction-path-zero-target-rejected
  disposition: not_applicable
  reason_code: already_resolved
  reason: |-
    QG-4 の分割①の起動対象は原本のパスとする記載に修正されており (qg-4-final-acceptance.md、RU-0355)、対象 0 件の実行は無効実行として記録する規定もある。case-close の gate 入力の組立手順は case-close の領域であり、本件の範囲外とする。
  evidence:
    path: src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md
    section: 3 cwd 分割実行
    checked_at_commit: null
  related_removed_items: []

# ============ 組立証拠 (assembly_evidence) ============
# assembly_evidence: 局所修正・追記の組立検査証拠（assemble-draft-section 0.3.0）。optional soft-contract
# ドラフト保存の前に assemble-draft-section.ts の既定実行（書込みなし）で生成し、1 操作 1 エントリで記録する
assembly_evidence:
# ACT-DESIGN-001 op 1/1 (検出対象除外規定の節本文を置換 (末尾の完結しない行を除き、2 つの除外を正規列挙へ加える))
- target_file: docs/designs/integrity/references/detection-exclusions.md
  target_content_sha256: e806042a62a4180775a84d9e0bca61cdf4c3c7a086f9044a88581a64bde889fe
  check_scope:
    heading: "## 検出対象除外規定"
    start_line: 12
    end_line: 34
  execution_conditions:
    operation: replace
    old_text_sha256: d266f959136af56f7e28c9208e53326c6e4b3cf611510aa7ff82310ba443cd91
    new_text_sha256: 2d806630810b6b19788baa3029c8724df6f3a13929ea88ed938fa482b14f9086
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
    changed_lines_count: 2
    added: 2
    removed: 1
  executed_at: "2026-12-26T07:53:55.458Z"
# ACT-DESIGN-002 op 1/1 (IR-016 の Field 表を現行実装に置換)
- target_file: docs/designs/integrity/rules/IR-016-source-projection-integrity.md
  target_content_sha256: 8c10dc492fad8aa287ed48a6131302a8053925db577bcd88964afa8d1e560e0a
  check_scope:
    heading: "# IR-016: Source/projection 整合性"
    start_line: 11
    end_line: 29
  execution_conditions:
    operation: replace
    old_text_sha256: 7cd1fdf6398249ab6cefe864be1f02638b6e0427fa38245caa53bef0998111c2
    new_text_sha256: 83b602be2f0a25fa28c330df221f2d73041a290b246adcb463781e619195f054
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
    changed_lines_count: 12
    added: 12
    removed: 12
  executed_at: "2026-12-26T07:53:55.530Z"
# ACT-DESIGN-003 op 1/1 (IR-068 の Field 表の affected_artifacts を現行の投影入口に置換し、triage_action から撤廃済みの baseline 運用の記載を除く)
- target_file: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
  target_content_sha256: cc2123bf5c2b61626782009b2975409e991a303c58f34b50dda693a5cd4c201e
  check_scope:
    heading: "# IR-068: skill-projection-manifest"
    start_line: 11
    end_line: 66
  execution_conditions:
    operation: replace
    old_text_sha256: 2dfa3700113346a6ea591ac6a84fd9088b7e22b8093b6dd47ce28049568fdbd6
    new_text_sha256: 6b93d2b5efb6357dd48ef87a44ff8ad4573fc83c89ed28f89377b82b60e4bb96
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
    changed_lines_count: 8
    added: 8
    removed: 8
  executed_at: "2026-12-26T07:53:55.603Z"
# ACT-DESIGN-004 op 1/1 (IR-068 の IR-016 との関係の節本文を現行実装に置換)
- target_file: docs/designs/integrity/rules/IR-068-skill-projection-manifest.md
  target_content_sha256: cc2123bf5c2b61626782009b2975409e991a303c58f34b50dda693a5cd4c201e
  check_scope:
    heading: "## IR-016（source-projection-integrity）との関係"
    start_line: 45
    end_line: 48
  execution_conditions:
    operation: replace
    old_text_sha256: bc64806ae3273e4b284650fe59dbfb9549e3dfa0ba091ca45c189b7ff266f3ac
    new_text_sha256: 4bb2f56d1805e7915b77c04bfceebc039e2b4595ae770e121fc98508a78bab8b
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
  executed_at: "2026-12-26T07:53:55.676Z"
# ACT-DESIGN-005 op 1/1 (IR-076 の Field 表を置換 (表セルのエスケープ付きパイプの記載を追加))
- target_file: docs/designs/integrity/rules/IR-076-markdown-bracket-quote-pairing.md
  target_content_sha256: 9c3490a98ffa8530a3bb4b56ca9e8893ab5cc125d17400e5b89ee695af87f300
  check_scope:
    heading: "# IR-076: markdown-bracket-quote-pairing"
    start_line: 11
    end_line: 63
  execution_conditions:
    operation: replace
    old_text_sha256: 27dbcdb0553374d8041834211890eedb3ec3eafb0fbdbf48984f730697c4d119
    new_text_sha256: bf269e18c5996f67d97592690093e3fda4a313423a6bb59a9980c5c7ef0e0aca
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
    changed_lines_count: 7
    added: 7
    removed: 7
  executed_at: "2026-12-26T07:53:55.747Z"
# ACT-DESIGN-006 op 1/1 (ルール所有権マトリックスの IR 別関連マッピングの IR-016 行を置換)
- target_file: docs/designs/integrity/rule-ownership.md
  target_content_sha256: bac60f89cacd444c018ef6a68c40e59607d13be500ecb25418770974dc199d60
  check_scope:
    heading: "## IR 別関連マッピング"
    start_line: 108
    end_line: 141
  execution_conditions:
    operation: replace
    old_text_sha256: aea617e479b3a66a2b58acad0a5060b885871ae862dd8a05044907f2202a8d41
    new_text_sha256: c6fb57a833de9bd5688ae71302549ba5e0fe5a5267155a6dd428565b19509740
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
  executed_at: "2026-12-26T07:53:55.817Z"
# ACT-DESIGN-007 op 1/1 (REQ 影響マップの影響マトリックスに IR-016 の逆方向対応を置換・追記)
- target_file: docs/designs/responsibilities/req-impact-map.md
  target_content_sha256: 2a0547f0bd8357c5ad0306dd391f598702fa4c3541c42d92aae336a9cc68e314
  check_scope:
    heading: "## 影響マトリックス（Impact Matrix）"
    start_line: 23
    end_line: 35
  execution_conditions:
    operation: replace
    old_text_sha256: 2b87eedc85eb93bbf6a52dea200fa33cf002e348ee26cf3fad0dbc9fb53a0a71
    new_text_sha256: 623aff54f16a586381fd50070b8edeb501929137e5e8df53886a3b413b22e193
    expected_old_count: 1
  checker:
    name: assemble-draft-section
    version: "0.3.0"
    settings:
      heading_match: exact-after-normalization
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
    changed_lines_count: 8
    added: 8
    removed: 7
  executed_at: "2026-12-26T07:53:55.890Z"

# ============ 重要変更通知 (important_change_notices) ============
# important_change_notices: STEP-9 のドラフト保存より前に実行出力へ通知した重要変更の記録（通知日時、対象の ACT-ID、通知の要旨）
important_change_notices:
- notified_at: "2026-12-26T17:00:57+09:00"
  act_ids:
  - ACT-DESIGN-001
  - ACT-DESIGN-002
  - ACT-DESIGN-003
  - ACT-DESIGN-004
  - ACT-DESIGN-005
  - ACT-DESIGN-006
  - ACT-DESIGN-007
  summary: |
    既存の正規成果物への重要変更を通知した。Decision は新設せず、承認済みの Decision の記述は変更しない。REQ の操作はない。
    (1) 検出対象除外規定の「検出対象除外規定」節へ、検証エンジン自身の実行時出力 (.agentdev/integrity/ 配下) と依存整備の副産物 (git 管理外のパス) の除外を加え、同節の末尾に残る完結しない行を除く (ACT-DESIGN-001)。
    (2) IR-016 Design の Field 表を更新する (ACT-DESIGN-002)。比較対象から依存整備の副産物 (未追跡で ignore の規則に合致するパス) を除外し、管理外の判定は repo root を cwd とした git 自身の除外解決に従うこと。related_req を REQ-002-020 と REQ-129-004 へ、related_design をマルチホスト原本モデル Design と検出対象除外規定へ更新すること。
    (3) IR 別関連マッピング (rule-ownership.md) の IR-016 行と、影響マトリックス (req-impact-map.md) の REQ-002 行と REQ-129 行を (2) に合わせて更新する (ACT-DESIGN-006、ACT-DESIGN-007)。
    (4) IR-068 Design の affected_artifacts の投影入口を .agents/skills/* へ更新し、「IR-016 (source-projection-integrity) との関係」節を現行実装に合わせて書き直す (ACT-DESIGN-003、ACT-DESIGN-004)。triage_action から撤廃済みの baseline 運用による既知乖離の管理の記載を除く (ACT-DESIGN-003)。
    (5) IR-076 Design の Field 表に、表セル内の escaped な縦棒と全角の縦棒を含む括弧を検出しないことと、その許容例と対照を固定する試験を記載する (ACT-DESIGN-005)。
    理由。共通走査が検証エンジン自身のレポートを走査対象に含め (2026-12-26 の main 5c78acc9e で走査 2,001 件のうち 975 件)、IR-016 が依存整備の副産物を違反として検出するため (2026-12-26 の main で scripts/ 配下の管理外のファイルは側ごとに 1,759 件。出典の違反 1,758 件は管理外の集合が片側だけに存在した状態の観測と解釈できる規模)。IR-016 Design の関連づけが現行の要件と対応せず、IR-068 Design に実在しない検査名と撤廃済みの baseline 運用に基づく記載が残るため。
    想定される影響。全量整合性チェックの走査件数が減る (main で 975 件分)。依存整備の実施の有無にかかわらず IR-016 の結果が変わらないため、整備物の回収を検査の前置とする運用は不要になる。git が使えない環境では IR-016 は従来どおり全件を比較する。
    確定している事項。比較対象から除外するのは git 管理外のパス (未追跡で ignore の規則に合致するパス) だけであり、追跡対象のファイルは ignore の規則に合致していても比較対象に含める。判定できない場合は全件を比較する。worktree の削除は、git worktree remove が終了コード 0 で完了した後の残存 (gitignore 対象の junction のエントリと親ディレクトリ) に限って junction のエントリを非再帰で除き、0 以外の場合は現行の失敗経路に従う。
    未確認の事項。worktree での pre-push の実測はしていない (main での読取と in-memory の文脈での確認のみ)。git worktree remove 後の残存は一時リポジトリでの確認であり、実際の作業ツリーでは確認していない。

# ============ 変更誘発境界リスク分析 (boundary_risk_analysis) ============
# boundary_risk_analysis: 変更誘発境界リスク分析（5観点境界）の確認記録。導出した case-specific risk は test_strategy へ投影する
boundary_risk_analysis:
  change_summary: |-
    検証エンジンの共通走査から .agentdev/integrity/ 配下を除く。IR-016 の比較対象から依存整備の副産物 (git 管理外のパス) を両側除外し、管理外の判定を git に問い合わせる。IR-016、IR-068、IR-076、検出対象除外規定、rule-ownership、req-impact-map の Design 6 文書を更新する。policy.yaml の導出元コメント、pre-push の宣言、cli_utils.ts の注釈を是正する。worktree 手順の git cherry の基準、依存整備の前置、削除の手順を更新する。
  observations:
  - viewpoint: dependency boundary
    crosses_boundary: true
    change: Design 6 文書 7 節を更新する。検証エンジンの共通走査とルール、その試験、copy 投影、pre-push、policy.yaml、worktree の配布 references を変更する。
    risk: copy 投影への写し取りが漏れる (IR-016 が検出する)。IR-016 の related_req の変更と rule-ownership.md、req-impact-map.md、実装の宣言の同期が漏れる。policy.yaml の変更が RU-0358 と同じファイルで衝突する。worktree の配布 references の変更が、申し送られた項目の文書化 (intake の inbox の項目) や RU-0365 と同じファイルで衝突する。
    verification_refs:
    - TS-003
    - TS-006
    - TS-007
    - TS-008
  - viewpoint: client/server boundary
    crosses_boundary: false
    change: GitHub や外部サービスとの入出力の契約は変更しない。
    risk: なし。
    verification_refs: []
  - viewpoint: execution boundary
    crosses_boundary: true
    change: 共通走査の母集団から .agentdev/integrity/ 配下が除かれる。IR-016 の比較対象から git 管理外のパスが除かれる。worktree の削除手順に、remove が終了コード 0 で完了した後の確認と junction のエントリの削除を加える。
    risk: 走査対象の減少により、これまでレポートから検出されていた違反が消える (レポートは検査対象アーティファクトではないため正しい)。走査件数を前提とする試験があれば失敗する。管理外の判定ができない環境で IR-016 が全件比較へ戻り、整備物が検出される。junction のエントリの削除で参照先を再帰削除する。remove が 0 以外で終わって残った作業ツリー全体を、junction のエントリの削除の手順で誤って扱う。
    verification_refs:
    - TS-001
    - TS-002
    - TS-010
  - viewpoint: build/runtime boundary
    crosses_boundary: true
    change: IR-016 が実行時に git を起動して除外解決を問い合わせる (repo root を cwd とする)。worktree の削除手順が node fs.rmSync の recursive と node fs.rmdirSync を使い分ける。
    risk: git が起動できない、root が git の作業ツリーでない場合に判定ができない (全件比較へ倒す)。git の起動の分だけ検査が遅くなる。Node の版によって rmdirSync の挙動が異なる (手順は recursive の指定に依存しない)。
    verification_refs:
    - TS-002
    - TS-010
  - viewpoint: environment propagation boundary
    crosses_boundary: true
    change: Windows 環境で Markdown、YAML、TypeScript と拡張子のない hook を編集する。worktree と copy 投影を扱う。
    risk: 編集時に文字符号化と行末が壊れる (Design の節置換は byte 単位の組立で検査済み)。policy.yaml のコメントの移動で YAML の構造が壊れる。policy.yaml は行数が多く、編集位置の特定を誤る。
    verification_refs:
    - TS-004
    - TS-006
    - TS-007
    - TS-008

# ============ SPLIT 予兆 (split_forecast) ============
# split_forecast: SPLIT 予兆の意味評価の記録。計測値は補助情報であり、SPLIT 要否は意味評価で判断する
split_forecast:
- target: draft
  metrics:
    requirement_lines: 0
    concern_classifications: 1
    artifact_types: 1
  signals: {}
  assessment: |-
    REQ の操作はない。Design 6 文書 7 節の更新と、検証エンジンの実装、宣言、worktree の手順の是正を含むが、いずれも「検証エンジンと worktree の検証環境が正しい判定を返すこと」という単一の関心に収まる。SPLIT 候補と評価しない。
  proposal: SPLIT の提示は不要。

# ============ CASE 分割ヒント (case_open_hints) ============
# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: true
  decomposition:
  - key: U1
    name: 検証エンジンの走査除外と IR-016 と Design 6 文書
    includes:
    - Design 6 文書 7 節の更新 (ACT-DESIGN-001〜007)
    - 共通走査のディレクトリ除外とその試験、copy 投影 (RA-001)
    - IR-016 の比較対象、文脈、宣言、試験、copy 投影 (RA-002)
    - IR-076 の許容例の試験 (RA-003)
    - cli_utils.ts の注釈と copy 投影 (RA-004)
    depends_on: []
  - key: U2
    name: 宣言と worktree 手順の是正
    includes:
    - pre-push の ADF-COVERS 行の削除 (RA-005)
    - policy.yaml の導出元コメント (RA-006)
    - worktree 手順の git cherry の基準、依存整備の前置、削除の手順 (RA-007)
    depends_on: []
  wave_hints:
  - U1 と U2 は変更するファイルが重ならないため、同じ Wave で並行して進められる。
  - U1 は engine の原本 (src/common/skills/repo-agentdev-integrity 配下) を変更するため、copy 投影 (.opencode/skills/repo-agentdev-integrity 配下) へ同じ変更を同じ変更単位で写し取る。試験は copy 投影の対象外。
  - U2 の policy.yaml は RU-0358 が同じファイルを編集する。依存ではないが、最新の main へ追従してから編集し、差分をコメント行のみにする。
  - U2 の worktree-bun-test-environment.md と worktree-operations.md は、RU-0356 の完了報告から申し送られた項目 (worktree での pre-push の実測、QG-4 reference の fallback の記載、bun-test-env の junction の文言と worktree-operations.md の旧 checker 名への参照) の申し送り先である intake の inbox の項目 (2026-12-26-case-ready-4518-ru-0357-handover-pre-push-worktree-measurement-and-docs) と、RU-0365 (draft。配布 SKILL/references の現行化) が同じファイルを編集し得る。この変更では申し送られた項目の文書化は扱わない。これらが先に完了していれば、最新の main へ追従してから編集する。
  - IR-016 の修正により、pre-push の Step 1 (全量整合性チェック) は依存整備の実施の有無にかかわらず IR-016 で止まらなくなる。worktree での実測は U1 の検証 (TS-002) で行う。
  - QG-4 のフル suite は全体の最後に実行する。
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

RU-0357 の要件ドラフト。検証エンジンの共通走査は `.agentdev/integrity/` 配下 (検証エンジン自身の非永続の検証レポート) を走査対象から除外する。現行は除外対象の接頭辞 (末尾に区切り付き) と親ディレクトリの相対パスを比較するため一致せず、2026-12-26 の main では走査 2,001 件のうち 975 件がレポートであった。判定をディレクトリ自身の相対パスで行うように修正し、検出対象除外規定に除外を記載する。

IR-016 は copy 投影と原本の比較から、依存整備の副産物 (git 管理外の node_modules 配下、ignore 対象の bun.lock) を両側とも除外する。管理外とは未追跡で ignore の規則に合致するパスを指し、判定は repo root を cwd とした git 自身の除外解決に従い、checker は名前リストを持たない。追跡対象のファイルは比較対象に残し、判定できない場合は全件を比較する。出典の違反 1,758 件は管理外の集合が片側だけに存在した状態の観測と解釈できる規模であり、件数は整備の状態で変わるため修正の根拠にはしない。整備物の片側への複製や検査前の回収は正規の手順として文書化しない。IR-016 Design の Field 表と関連づけを現行に合わせ、rule-ownership.md、req-impact-map.md、実装の宣言を同じ変更でそろえる。IR-068 Design の affected_artifacts を現行配置に合わせ、IR-016 との関係の節に実在しない検査名が残らないようにし、triage_action から撤廃済みの baseline 運用による既知乖離の管理の記載を除く。IR-076 の許容例 (表セル内の escaped な縦棒、全角の縦棒を含む括弧) を試験で固定し Design に記載する。

policy.yaml の導出元コメント (16 件) を実行時の測定に合わせ、REQ-126-001 のコメントをエントリの直前へ移す。pre-push の削除済み要件行を指す ADF-COVERS 行を除き、cli_utils.ts の旧 IR-074 への言及を除く。worktree 手順の git cherry による squash merge 済みの判定を「`+` で始まる行がないこと」へ改める。worktree の依存整備の前置を bun test に限らず runtime の依存を宣言する package に届く script の起動へ広げる。remove 前の掃除対象を整備の記録に基づいて明記し (追跡済みの bun.lock と廃止済みの vendor/ を除く)、remove が終了コード 0 で完了した後の残存 (gitignore 対象の junction のエントリと親ディレクトリ) の確認と junction のエントリの非再帰削除、実体の再帰削除は fs.rmSync であることを記載する。

Design は 6 文書 7 節を更新する。REQ と Decision は新設せず、承認済みの Decision の記述は変更しない。textlint-guard の vendor 生成 (DEC-082 決定1 で廃止)、case-close の手順と script の契約、QG-4 の証跡様式、worktree や probe 環境での link profile の実行手順は対象外とする。
