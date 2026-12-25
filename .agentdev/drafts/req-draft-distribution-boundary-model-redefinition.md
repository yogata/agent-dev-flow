---
draft_type: req_draft
topic_slug: distribution-boundary-model-redefinition
status: saved
created_at: "2026-12-26T04:42:02+09:00"
source_rus:
  - RU-0356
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
  配布依存境界モデルの再定義（RU-0356）。検査対象の母集団を、配布依存境界 Design の配布物の判定基準と領域表（原本の領域、導入形態とエージェントの選択別の配置先、検査対象の別）として確定する。公開入口 (installer と、その実行依存である scripts/consumer/ 配下の 3 ファイルと配布版マーカー src/common/VERSION) を配布物に含め、公開入口の既存の concrete ID と、checker の既定の設定では分類できない識別子と docs/ 内部パスを一般表現へ是正する (Q5)。機械工程 script 前提検査の REQ 行 ID の書式サンプルは、Design に既存の規則の適用を記したうえで、実行時に同じ値を組み立てる template 式で書く (Q6)。checker の source profile に src/senpi と src/common/guards と公開入口を加え、全ての原本領域で tests/ 配下を同じ規則で検査対象外にする。link profile の列挙を agentdev-* と現行の配置先に限定し、本体リポジトリに限る。--root の指定と走査で得た実パスを、Windows では全成分の大文字小文字を区別せずに比較できるよう正規化し、原本の領域の外へ解決される junction、参照先のない junction、読めないディレクトリ、原本の領域の欠落を adapter-failure として違反と区別して報告する。出典の 1,025 件は、root の表記が正規の表記と異なるときに除外の判定が効かなくなる欠陥の表れとして扱い、到達条件を表記が違っても同一の結果へ置き換える。Local 実装 (tools/<name>/local/) を配布物本文の記述規則の適用対象に含め、既存の concrete ID と docs/designs/ のパス表記を一般表現へ是正する (Q1)。IR-058 Design の local 配下を除く記載を除く。導入先に物理的に存在するが配布物でない領域 (repo-local skill、共通 README など) を領域表に記載する (Q2)。公開前検査の監査期待値にホスト接続領域と guards を加え、配置写像を現行配置へ更新する。link profile の結果は Case の merge 後に main の root で実行したものだけを証拠として採る。case-run の委譲プロンプトの参照文書に残る旧配置 (.opencode/skills/agentdev-*) の列挙を領域表への参照へ置き換える。pre-push は hook と正規 push 手順を変えず、検証ゲート Design に前提を明記する (Q3)。installer の列挙、checker の列挙、manifest が領域表と一致することを確かめる領域単位の突合試験を置く (Q4)。Decision は新設しない。全体接続の狭窄化、IR-047 の旧配置参照と未追跡の残骸、RU-0357 が所有する IR-016 と IR-068 の実装と文書、worktree の手順、hook の文言、IR-058・076・077・078 の Markdown の走査 glob と領域表の統一は対象外とする。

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
    配布依存境界 Design の「配布テキスト成果物の対象モデル」節を、次の判定基準と領域表へ更新する。
    (1) 判定基準。配布物は、導入の公開入口 (installer の公開入口と、その実行時の依存として到達できるテキスト) と、いずれかの導入形態とエージェントの選択で入口として配置される配布単位と、入口から実行時の依存として到達できるテキストである。配布単位と公開入口の内部は tests/ 配下を除き、すべて検査対象に含める。tests/ 配下は、刺激文字列や fixture として配布依存の記述を意図的に持つため、全ての原本領域で同じ規則により検査対象外とする。
    (2) 領域表。原本の領域、導入形態とエージェントの選択別の配置先、検査対象の別を領域ごとに記す。
      - 公開入口。原本は scripts/install.ps1 と、その実行依存である scripts/consumer/common.ps1、scripts/consumer/install-sync-common.ps1、scripts/consumer/distribution-exclusion.ps1、および公開入口が実行時に読む配布版マーカー src/common/VERSION である。配置はされず、チェックアウト済みのプラグインリポジトリから導入先で実行される。検査対象。
      - 共通 command。原本は src/common/commands/agentdev/。OpenCode を選択したときは .opencode/commands/agentdev/ へ、Senpi、Codex、Antigravity を選択したときは .agents/agentdev/common/commands/agentdev/ へ配置される。検査対象。
      - 共通 skill。原本は src/common/skills/agentdev-*/。選択集合が空でないときは常に .agents/skills/agentdev-*/ へ配置される。検査対象。
      - 共通 tool。原本は src/common/tools/agentdev-*/。OpenCode を選択したときは .opencode/tools/agentdev-*/ へ、Senpi、Codex、Antigravity を選択したときは .agents/agentdev/common/tools/agentdev-*/ へ配置される。Local 実装 (tools/<name>/local/) はローカル版の接続先であり、通常の導入の配布対象から除外する (REQ-009-016)。検査対象。
      - guard。原本は src/common/guards/。OpenCode と Senpi の書き込みガードの plugin が import し、入口から実行時の依存として到達できる。Senpi、Codex、Antigravity を選択したときは全体接続により .agents/agentdev/common/guards/ にも存在する。検査対象。
      - OpenCode 接続の plugin 原本。原本は src/opencode/plugins/agentdev-*/。OpenCode を選択したときは .opencode/plugins/agentdev-*/ へ配置される。検査対象。
      - Senpi 接続、Codex 接続、Antigravity 接続。原本は src/senpi/、src/codex/、src/antigravity/。それぞれのホストを選択したときに .agents/agentdev/senpi/、.agents/agentdev/codex/、.agents/agentdev/antigravity/ へ配置される。検査対象。
      - 到達するが配布物でない領域。上記に列挙しない src/common/ 配下の領域 (repo-local skill の repo-agentdev-integrity、共通 README の src/common/README.md など)。入口として配置されず、公開入口も入口も import も読み取りもしない (src/common/VERSION は公開入口が実行時に読むため、公開入口の実行依存とする)。Senpi、Codex、Antigravity を選択したときは全体接続 (.agents/agentdev/common/ の src/common/ への junction) により導入先に物理的に存在する。検査対象外。
    (3) 3 つの実装の規則。installer の配置列挙、checker の走査列挙、公開前検査の監査期待値 (manifest) は、それぞれが領域表の全ての検査対象の領域を含む。公開入口の行は、checker の走査列挙と manifest が含む (installer は配置しない)。3 つは互いを import せず、領域表と一致することを領域単位の突合試験で確かめる (AG-009)。
    (4) tests/ 配下の検査対象外は検査の母集団の規則であり、tests/ 配下のテスト規約は各領域の既存の規定に従う。この変更でテスト規約は変えない。
    根拠。現行の Design は検査対象を「package 付随ファイル」まで含むと列挙するが、原本の領域と配置先の対応を持たず、checker の列挙 (src/common 中心)、installer の列挙、manifest の列挙がそれぞれ独立に母集団を決めている。2026-12-25 の main 57836d794 で、manifest はホスト接続領域と guards を含まず (manifest.ts の RUNTIME_PREFIXES)、checker は src/senpi と guards と公開入口を列挙しない (distribution-boundary-fs.ts の collectTargets)。manifest は公開入口とその実行依存を監査期待値に含め (manifest.ts の BOOTSTRAP_PATHS、REQ-050-011)、公開前検査はこれらを走査する (boundary-runner.ts) ため、2026-12-26 に共有の gate を checker の既定の設定 (producer 内部接頭辞は ADR、REQ、DEC) で公開入口の 4 ファイルへ適用すると、failures 136 件 (concrete ID 135、producer metadata 1。install.ps1 97、common.ps1 9、install-sync-common.ps1 30) と errors 4 件があった。公開前検査 (launcher) は AG、RU なども producer 内部接頭辞に含むため、同じ 4 ファイルでは failures 140 件、errors 0 件となる。いずれも gate を 4 ファイルへ適用した実測であり、公開前検査を通しで実行した結果ではない。launcher 本体は未実行であり、final モードの公開前検査が終了コード 4 で停止することは launcher のコード経路からの推論である。DEC-071 と DEC-079 は、scripts の公開入口が変わるときに配布 manifest と配布境界検査が追従するとしている。配置先は選択に依存する (install.ps1 の共有スキル入口投影と OpenCode 接続投影の規定、および配置対象の列挙。.opencode/ 配下は OpenCode の選択時、.agents/agentdev/common/ は Senpi、Codex、Antigravity のいずれかの選択時)。guards を import するのは OpenCode と Senpi の書き込みガードの plugin だけであり、共通 tool は import しない。installer は src/common/VERSION を実行時に読むが (install.ps1 の配布版マーカーの読み取り)、manifest の BOOTSTRAP_PATHS はこれを含まない。checker の CLI は src/common/README.md をどちらの profile でも列挙しない (2026-12-26 に走査対象の一覧で確認)。link profile は配置先のディレクトリだけを走査するため、.opencode/plugins/ 直下の loader shim (installer が生成する depth-1 の実ファイル。原本に対応するファイルはない) は走査しない。REQ-099-042 は release projection が全エージェントの配布対象と接続モジュールを含むことを定める。DEC-014 は検出モデル、安定実装契約、projection 契約の正規所有者を Design としているため、母集団は Design の節で確定する。
- id: AG-002
  content: |-
    配布依存境界 Design の走査契約を更新し、checker の 2 つの profile の走査対象を確定する。
    (1) source profile が列挙する原本。src/common/commands/agentdev/、src/common/skills/ の agentdev-*、src/common/tools/ の agentdev-*、src/common/guards/、src/opencode/plugins/ の agentdev-*、src/senpi/、src/codex/、src/antigravity/、および公開入口の scripts/install.ps1、scripts/consumer/common.ps1、scripts/consumer/install-sync-common.ps1、scripts/consumer/distribution-exclusion.ps1、src/common/VERSION。japanese-tech-writing は存在しないため列挙から除く。
    (2) link profile が列挙する配置。.opencode/commands/agentdev/、.agents/skills/ の agentdev-*、.opencode/tools/ の agentdev-*、.opencode/plugins/ の agentdev-*、.agents/agentdev/common/ 配下の commands/agentdev、skills の agentdev-*、tools の agentdev-*、guards、.agents/agentdev/senpi/、.agents/agentdev/codex/、.agents/agentdev/antigravity/。配置対象外の .opencode/skills と .senpi/skills は列挙しない。.agents/skills/ は 4 エージェント共通の入口 root であり、agentdev-* だけを列挙する。
    (3) link profile は自己ホストのリポジトリ (本体リポジトリ) の root を指定する場合に限る。導入先では、プラグインのチェックアウト先 (.agentdev-plugin/) が導入先の root の内側にあるため、junction の参照先は root の内側に解決されるが、その root 基準の相対パスは原本の領域 (src/ 配下) に一致せず、除外の判定が働かない。選択別の配置の検証は installer の check と検証エンジンの installed profile が担う。link profile の結果を証拠として採るのは Case の merge 後である (AG-007)。
    (4) 全ての原本領域で tests/ 配下を検査対象外とする。現行の checker は src/codex と src/antigravity を tests/ 配下も含めて走査し、src/senpi は列挙しない。
    根拠。checker 実行契約 Design の source profile は、src/common/ と各ホスト接続領域 (src/opencode/、src/senpi/、src/codex/、src/antigravity/) を直接検査することを定めており (execution-profiles.md の source profile)、checker の列挙が追従していない。共有の detector を src/senpi 配下へ直接適用すると tests/ 配下の 3 ファイルに 11 件の検出がある。現行の checker の CLI は src/senpi を列挙しないため (distribution-boundary-fs.ts の PUBLIC_HOST_CONNECTION_DIRS は src/codex と src/antigravity のみ)、これらは検出されていない。tests/ 配下の除外は src/common と src/opencode/plugins で既に実施済みであり、src/codex と src/antigravity が除外から漏れている。公開前検査は公開入口を source projection の検出対象に含めており (boundary-runner.ts)、checker の CLI は列挙していない。.opencode/skills と .senpi/skills は installer の配置対象外 (install.ps1 は旧配置の検出のみ)。japanese-tech-writing は src/common/skills/ に存在しない (上位は agentdev-* の 35 件と repo-agentdev-integrity)。installer は .agentdev-plugin/ のチェックアウトを前提とし、PluginDir の既定は導入先 root 配下の .agentdev-plugin である (install.ps1)。
- id: AG-003
  content: |-
    checker の root の比較を表記に依存しないようにし、検査を正当に実行できない条件を違反と区別して報告する。
    (1) --root の指定と走査で得た実パスを、同じ規則で正規化してから比較する。両辺を実絶対パスへ解決する (junction を解決する)。区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。正規の絶対パス、任意の成分の大文字小文字が異なる絶対パス (ドライブ文字を含む)、末尾に区切りを付けた絶対パス、相対パス、バックスラッシュ区切りのいずれで指定しても、同じ検査対象と同じ結果となる。junction の参照先が原本の領域に含まれるかの判定にも同じ比較を使う。subst ドライブとネットワークドライブでは参照先の実パスの表記が root と食い違う場合がある。その場合は検査対象から黙って外れるのではなく out-of-area-junction として拒否され、誤合格とはならない。この性質は比較関数の単体試験で固定し、subst ドライブとネットワークドライブでの実行は測定対象外とする。
    (2) 次の条件を adapter-failure として報告し、違反 (concrete-id 等) と区別する。終了コードは現行のとおり 1 とする。
      - junction の参照先の実パスが root 直下の原本の領域に含まれない場合。走査せず、matched を out-of-area-junction:<配置パス> とする。判定単位は link profile が列挙する配置先 (領域表の配置先) ごとの実パスとする。全体接続 (.agents/agentdev/common/ の src/common/ への junction) は、その配下の列挙対象 (commands/agentdev、skills の agentdev-*、tools の agentdev-*、guards) の実パスで判定し、接続単位そのものは out-of-area-junction としない。
      - 参照先が存在しないか読めない junction。走査せず、matched を broken-junction:<配置パス> とする。
      - 走査中に読めないディレクトリ。matched を unreadable-directory:<パス> とする。
      - source profile で、領域表の検査対象の行の原本の領域にファイルが 1 件もない場合。matched を missing-original-area:<領域> とする。link profile では、配置先の junction がない配置は走査しない。checker は選択を知らないため、junction の不在を欠落とは扱わない。link profile の合格は配置の完全性を主張しない。完全性は installer の check と検証エンジンの installed profile が担う (DEC-077)。
      - 検査対象が 0 件の場合。現行どおり matched を zero-targets:<profile> とする。
    (3) junction の参照先の実パスを解決できないが読める配置は、現行どおり配置先のパスをそのまま走査し、除外を適用しない。
    (4) 終了コード 2 は引数の契約違反と rules の起動失敗に限る。現行のとおりとする。
    根拠。2026-12-25 の main 57836d794 で、正規の絶対パスでは source が 496 件、link が 965 件を走査して違反 0 件であった。ドライブ文字を小文字にした絶対パス、末尾に区切りを付けた絶対パス、相対パスでは、link が 1,165 件を走査して 1,025 件の失敗 (concrete-id 547、unclassified-entry 424、concrete-path 44、producer-metadata 9、evasion-attempt 1) で終了コード 1 となり、source は末尾に区切りを付けた場合に 808 件となった。2026-12-26 に、ドライブ文字以外の成分の大文字小文字が異なる絶対パス (Users 配下のディレクトリ名を大文字にしたもの、および全て小文字にしたもの) でも、link は同じ 1,025 件で終了コード 1 となった。原因は、distribution-boundary-fs.ts の normalizeFileForBaseline が --root と完全一致したときだけ候補ツリー基準の相対パスへ変換し、不一致のときは絶対パスを返すことである。加えて、realpath は非リンク成分の大文字小文字をそのまま保存するため、root の表記と junction 参照先の正規表記が一致しない。その結果、除外の判定と配布物でない領域の切り分けが効かなくなる。RU の到達条件「修正後に main で exit 0」は正規の絶対パスでは既に成立するため、表記が違っても同一の結果へ置き換える。読めないディレクトリは現行、黙って読み飛ばされ (distribution-boundary-fs.ts の readdir 失敗時の継続)、参照先のない junction は配置単位で黙って除外される。領域の欠落は execution-profiles.md は NG とするが、実装は黙って空を返す。参照先のない junction を黙って除外することは、検査エラーを gate-not-passed とする DEC-014 決定5 と Design の「検査エラーの意味」節に反する。subst ドライブとネットワークドライブは実測していない。終了コード 1 は Design の「最終 gate の契約」と CLI の現行契約に合う。
- id: AG-004
  content: |-
    tools/<name>/local/ を配布物本文の記述規則の適用対象に含める。local 配下はローカル版の接続先であり、通常の導入の配布対象には含めない (REQ-009-016)。
    (1) 配布依存境界 Design の「配布テキスト成果物の対象モデル」節から local 配下を検査対象外とする記述を除く。「配布物本文の記述規則」の節は、機械工程 script 前提検査の REQ 行 ID の書式サンプルへの既存の規則の適用を記す追記 (AG-012(6)、ACT-DESIGN-014) を除いて変更しない。同節は tool を含む配布テキスト成果物の全種別を対象としており、local は対象モデルの節から除外を除くことで対象になる。
    (2) checker の isBoundaryScanTarget から tools/<name>/local を除外する規則を除く。local 配下の免除を固定している契約試験の表明 (distribution-boundary.test.ts の trusted gate scan scope と runner routing) を反転させる。
    (3) 既存の concrete ID と docs/designs/ のパス表記を一般表現へ是正する。concrete ID は 2026-12-25 の main で src/common/tools/agentdev-gh/local/ 配下の非試験 7 ファイルに 19 件ある (case-schema/rules/status.yaml 6、runner-local.ts 4、case-schema/rules/frontmatter.yaml 3、case-schema/rules/headings.yaml 2、case-schema/rules/labels.yaml 2、README.md 1、local-schema-loader.ts 1)。docs/designs/ のパス表記は 2026-12-26 の main で非試験 8 ファイルに 23 行ある (case-schema/rules/status.yaml 6、case-schema/rules/headings.yaml 5、case-schema/rules/labels.yaml 3、case-schema/rules/frontmatter.yaml 3、case-schema/case-file.md 3、runner-local.ts 1、README.md 1、local-schema-loader.ts 1)。うち YAML の canonical_spec のデータ値 4 件は、src/common 内にこのキーを読むコードがない。concrete ID はいずれも参照であり、非試験ファイルに ADF-COVERS 宣言はないため、sidecar への移管は発生しない。共有の gate は docs/designs/ を検出しないため (DOCS_PATH_PATTERN は adr、requirements、specs、decisions のみ)、docs/ のパスは文字列検索で 0 件を確認する。
    (4) install.ps1 と self-sync.ps1 の配置は変えない。ローカル版がこの領域の原本を接続することは REQ-009-016 と src/common/README.md の既存の規定である。
    (5) IR-058 の拡張 (skill 名トークン存在検査)、IR-076、IR-077、IR-078 が共有する配布対象 Markdown の収集 (rules/distribution-md-core.ts) から local 配下を除外する規則を除く。これにより local 配下の Markdown がこれらのルールの検査対象になるため、IR-058 Design の検査対象範囲の記載 (tests と agentdev-gh/local を除く) を更新し、IR-058、IR-076、IR-077、IR-078 を実行して local 配下の Markdown の検出を 0 件に是正する。IR-058、IR-076、IR-077、IR-078 の Markdown の走査 glob はこの変更で変えない (AG-011)。
    根拠。ローカル版は tools/agentdev-gh/local/ を Local 実装として導入先へ接続し (install.ps1 の LocalMode、REQ-009-015、REQ-009-016、REQ-009-020)、ローカル版の導入先で配布物として読まれる。Tool engine 領域内の配布可否の詳細は REQ-009-016 により Design が所有するため、Design の変更で完結する。local/ を含めない場合は REQ-029-010 (配布物の本文に concrete ID を書かない。例外を設けない) の適用外へ置くことになり、要件の改訂を要する。配布対象 Markdown の収集は local 配下を除外しており (distribution-md-core.ts)、checker の除外を除くと、Design 上は検査対象になる local 配下の Markdown がこれらのルールで検査されない。local 配下には Markdown として README.md がある。IR-058 Design の検査対象範囲は local 配下を除くと記載するため、実装と Design が乖離しないよう同じ変更で更新する。
- id: AG-005
  content: |-
    公開前検査 (trusted-distribution-gate) の監査期待値 (manifest) を AG-001 の領域表へ合わせる。
    (1) source の監査期待値の対象に、src/senpi/、src/codex/、src/antigravity/ と src/common/guards/ を加える。
    (2) japanese-tech-writing の語を manifest と adapter とその試験、fixture から除く (manifest.ts、distribution-boundary-fs.ts、distribution-boundary-rules.ts、types.ts の注記、manifest.test.ts、launcher.test.ts、launcher-fixture.ts)。fixture の skill 名は agentdev-* に置き換える。
    (3) source から link への配置写像を現行配置へ更新する。共通 command は .opencode/commands/agentdev/、共通 tool は .opencode/tools/、共通 skill は .agents/skills/、OpenCode 接続の plugin は .opencode/plugins/、guard は .agents/agentdev/common/guards/、ホスト接続領域は .agents/agentdev/<ホスト>/ 配下へ写す。写像は領域ごとに代表となる配置 1 つとする。
    (4) source の対象の prefix と配置写像は同じ変更単位で更新する。写像のない runtime path は manifest の構築が失敗する (mapRuntimeToLinkPath が例外を投げ、launcher は終了コード 2 を返す)。
    (5) source の監査期待値は公開入口 (bootstrap) を含むままとし、公開入口の実行依存である src/common/VERSION を bootstrap の対象に加える (REQ-050-011)。公開前検査が公開入口を検査対象に含めることは変えない。
    根拠。manifest の RUNTIME_PREFIXES は src/common/commands/agentdev/、src/common/skills/agentdev-、src/common/skills/japanese-tech-writing/、src/common/tools/agentdev-、src/opencode/plugins/agentdev- のみを対象とし、ホスト接続領域と guards を含まない。REQ-099-042 は release projection が全エージェントの配布対象と接続モジュールを含むことを定めるため、現状は不適合である。BOOTSTRAP_PATHS は src/common/VERSION を含まない (installer はこれを実行時に読む)。RUNTIME_LINK_PREFIXES は .opencode/skills/ 等の旧配置への写像のままである。launcher の監査比較 (launcher.ts の auditDistributionSet) は、期待値と走査集合の両辺を同じ配置写像から導くため、代表 1 つの写像でも余分な配置は発生しない。checker と manifest は同じ trust root の保護対象であり (protected-paths.ts)、分離すると公開前検査を 2 回行うことになる。manifest の母集団を固定した Decision は存在しない。
- id: AG-006
  content: |-
    配布依存境界 Design と IR-059 Design、checker 実行契約 Design、runtime-package-boundary Design の記載を、現行の配置と実装に合わせる。
    (1) 配布依存境界 Design の「安定実装契約」節の共有 module のパスを、実在する trusted-distribution-gate/distribution-boundary.ts へ訂正する。
    (2) IR-059 Design の「検知対象」に、検査対象の母集団が配布依存境界 Design の領域表で定まることと、source profile の列挙範囲、全ての原本領域での tests/ 配下の除外、adapter-failure の条件を記載する。Field 表の affected_artifacts の「配布対象テキスト成果物全般」は領域表の原本の領域を読むことを記載する。
    (3) checker 実行契約 Design の source profile に、配布依存境界検査の列挙範囲と adapter-failure の条件を記載し、入口投影の記載を現行配置 (.agents/skills/agentdev-*) へ訂正する。
    (4) runtime-package-boundary Design の種別判定と、本体リポジトリと Consumer 種別の構成の記載を現行配置 (.agents/skills/ 配下の入口投影、.agents/agentdev/ 配下の接続投影) へ訂正する。
    (5) trusted-distribution-gate の README の終了コードの文言を、配布依存境界 Design の「最終 gate の契約」節へ合わせる。
    (6) 配布依存境界 Design の「公開前検査」節の判定条件の文言を、母集団からの除外 (全ての原本領域の tests/ 配下) と、除外後の残りに対する免除なしを区別する形へ更新する。監査期待値の対象が領域表の検査対象の領域と公開入口であることを記載する。
    根拠。配布依存境界 Design が記載する共有 module のパス (.opencode/skills/repo-agentdev-integrity/scripts/lib/distribution-boundary.ts) は存在せず、実体は src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary.ts である。runtime-package-boundary Design の種別判定と構成の記載は .opencode/skills/agentdev-* を前提とするが、現行の入口投影は .agents/skills/agentdev-* である (DEC-077 決定、scripts/self-sync.ps1 の管理対象)。README は終了コード 2 を検査不能として記載し、Design と CLI の現行契約 (adapter-failure は終了コード 1) と一致しない。「公開前検査」節は tests/・Local 名による免除なしを判定条件とするが、公開前検査の走査は全ての原本領域の tests/ 配下を除外しており、この変更で local 配下の除外も除くため、同じ Design 内に正反対の規定が残る。
- id: AG-007
  content: |-
    agentdev-workflow-case-run と agentdev-workflow-case-close の配布 references に、配布対象外と判定する場合の様式を記載する。
    (1) 配布対象外と判定する場合は、配布依存境界 Design の「配布テキスト成果物の対象モデル」節の領域表で、変更対象のファイルが属する原本の領域と、導入形態別の配置先を確認する。変更対象のファイルが領域表の検査対象の領域に属するとき配布対象とする。対象外と記載された領域と、領域表に現れない領域 (docs/ 配下など) のファイルは配布対象外とする。
    (2) 作業ツリーの root では link profile を検証できない (ジャンクションが作業ツリーへ伝播しないため)。作業ツリーで実行した link profile の結果は無効実行として記録し、合格判定に使わない。link profile の結果は、Case の merge 後に main の root を --root に指定して実行したものだけを証拠として採る。記録には root、実行時点の main の commit、実行時刻を含める。ジャンクション投影の再作成は行わない。
    (3) checker の実行前に配置の実在構成を実測し、adapter-failure (検査対象 0 件を含む) は環境の条件であって Case の違反ではないとして記録し、clean 扱いにしない。root と配置を確認して再実行する。
    (4) case-run の委譲プロンプトの参照文書 (references/subagent-protocol.md) は、worktree のジャンクション投影の配置先を列挙している (.opencode/skills/agentdev-* は旧配置であり、.opencode/commands/agentdev/ は現行)。この列挙を領域表 (Design 名と節名) への参照へ置き換え、配置先の列挙を複製しない。
    根拠。現行の配布 references は、case-close の docs 検証の gate 群の表で「source は PR の変更ファイルが配布面に含まれる場合のみ」とし、case-run の委譲の参照文書は両 profile の実行を求めるが、配布対象外と判定する根拠を領域ごとに示していない。case-run の SKILL.md の準備フェーズの制約は「ジャンクション投影の再作成は行わず、worktree を検査対象とする checker は main root 実体から --root 指定で実行する」と定める。配布物には concrete ID や docs/ のパスを書かないため、references からは Design 名と節名で参照する。case-run の references/subagent-protocol.md は worktree のジャンクション投影を .opencode/skills/agentdev-* と列挙し、現行の入口投影 (.agents/skills/agentdev-*) と食い違う。
- id: AG-008
  content: |-
    ローカル検証ゲート Design の pre-push の節に、作業ツリー (worktree) 環境の前提を明記する。hook の実装と正規 push 手順は変えない。
    (1) Step 1 の検査対象は、REPO_ROOT (worktree の場合は worktree の root) の原本ツリーである。
    (2) 入口投影 (.agents/skills/ 配下のジャンクション) は worktree へ伝播しないため、入口投影を要する検査は worktree では skip する。
    (3) 配布依存境界検査の link profile は pre-push の検査対象外である。結果は Case の merge 後に main の root を --root に指定して実行したものを採る (AG-007)。
    (4) 配布依存境界検査の link profile について、worktree や一時領域へジャンクション投影を作成して実行した結果を正規手順として採用しない。この限定は link profile と pre-push についてのものである。QG-4 reference が定める一時領域へのジャンクション投影構成の fallback は .opencode/skills/* のジャンクションを前提とする別の検査の手順であり、link profile には適用しないが、fallback が対象とする他の検査の手順は変えない。
    (5) hook の文言、worktree の依存整備と操作の手順、IR-016 と IR-068 の実装と文書は RU-0357 が所有し、この変更では変えない。
    根拠。2026-12-25 の main 57836d794 の読取による判定であり、worktree での実測はしていない。pre-push の Step 1 は git rev-parse --show-toplevel の root を --root に指定して全量整合性チェックを実行する。IR-068 は .agents/skills が不在なら skip し、IR-058 の .opencode/skills の列挙は不在時は無害である。.opencode/skills/repo-agentdev-integrity は追跡済みの copy 投影として worktree に存在する。worktree で失敗しうるのは IR-016 の copy 投影のパリティである。出典の「IR-068 fail」は現行の main では読取上再現しない。case-run の SKILL.md はジャンクション投影の再作成を行わないと定める。QG-4 reference の worktree 環境での checker 実行の fallback は .opencode/skills/* の junction を前提とする検査を対象としており、link profile を一時領域の投影構成で実行すると junction の参照先が原本の領域に含まれないため adapter-failure となる。hook の変更は RU-0357 が所有する worktree 手順と重なるため、この変更では Design の前提の明記に限定し、worktree での実測を RU-0357 の冒頭で実施する。
- id: AG-009
  content: |-
    領域単位の突合試験を scripts/self/release/ 配下に置く。
    (1) 試験は、配布依存境界 Design の領域表の検査対象の各行について、installer の配置列挙 (scripts/install.ps1)、checker の走査列挙 (trusted-distribution-gate/distribution-boundary-fs.ts の collectTargets)、公開前検査の監査期待値 (trusted-distribution-gate/manifest.ts の RUNTIME_PREFIXES、BOOTSTRAP_PATHS と RUNTIME_LINK_PREFIXES) の 3 つがその領域を含むことを比較する。配置先がエージェントの選択に依存する行は、選択した導入形態の配置先について比較する。公開入口の行は checker の走査列挙と監査期待値の 2 者について比較する (installer は配置しない)。試験は領域表の行を配布依存境界 Design の表から読む。転記はしない。表が読めない場合は試験を不合格とする。
    (2) 比較はファイル単位ではなく領域単位で行う。installer は src/common を全域接続で配置し、監査側は選択的に列挙するため、集合の一致は設計上成り立たない。
    (3) 3 つの実装は互いを import せず、それぞれが公開する関数または対象の記述を通じて観測する。試験は 3 つの実装の母集団を導出しない (I-004 は実行時の導出を禁じ、結果の比較は禁じない)。
    (4) 試験は trust root の保護対象 (trusted-distribution-gate 配下の非試験の .ts) に含めない。失敗時の案内は配布依存境界 Design の「配布テキスト成果物の対象モデル」節へ向ける。
    根拠。3 つの実装が領域表と一致することを確かめる試験は現在存在しない (公開前検査の監査は manifest と launcher 自身の走査集合を比べるだけである)。先行例は scripts/self/release/distribution-exclusion-consistency.test.ts であり、構造層はテキストを、挙動層は pwsh の probe を使って観測する。scripts/self/release/ 配下の *.test.ts は trust root の保護対象外である (protected-paths.ts)。
- id: AG-010
  content: |-
    Decision は新設せず、承認済みの Decision の記述は変更しない。
    判断結果: 新設なし。
    適用基準: この変更は、既存の REQ と Decision が定めた意味境界と、その配下の検査対象の母集団を Design で整理し、宣言どおりの実装へ合わせる変更である。複数の有効な設計選択肢から長期的な方向を確定するものではなく、既存の長寿命決定を覆すものでもない。
    根拠事実: DEC-014 は IR-059 の範囲と経路を DEC-014 自身が確定し、後続 Decision を発生させないと宣言している (「DEC-006 および IR-056、IR-059 との関係」節と「結果、影響」節)。検出モデル、安定実装契約、projection 契約の正規所有者は配布依存境界 Design である。REQ-009-016 は Tool engine 領域内の配布可否の詳細の所有を Design としている。DEC-077 は選択ごとの配置の検証を導入側 (installer の check、dry-run、apply) が行うと定め、公開前検証は選択軸を持たないと定めている。manifest がホスト接続領域を含まない現状は REQ-099-042 への不適合であり、期待値を要件へ合わせる変更である。manifest の母集団を固定した Decision は存在しない (docs/decisions を検索し、配布 manifest と配布境界検査への追従に言及する DEC-071 と DEC-079 のみ。DEC-071 と DEC-079 は scripts の公開入口が変わるときに配布 manifest と配布境界検査が追従するとしており、公開入口を配布物に含める判断はこれに従う)。公開入口を配布物としない場合はこれらの Decision の記述と反するため、Decision が必要となる。機械工程 script 前提検査の REQ 行 ID の書式サンプルを template 式で書くことは、REQ-029-003、REQ-029-010、REQ-029-014 と配布依存境界 Design の既存の規則の適用であり (AG-012(6)、ACT-DESIGN-014)、新しい規則、検査の例外、具体的な参照を隠す式のいずれでもないため、Decision は新設しない (REQ-029-004 は generic と template の参照の許容を定め、参照ではないこの値の根拠にはならないが、反しない)。
- id: AG-011
  content: |-
    次を対象外とする。
    (1) 全体接続 (.agents/agentdev/common/ の src/common/ 全域への junction) をやめて配布単位だけを配置する変更。installer の契約変更であり、この変更では行わない。
    (2) IR-047 が対象とする src/opencode-local/ (旧 Local 実装の原本領域) の参照と、作業ツリーに残留する未追跡の src/opencode-local/agentdev-gh/node_modules。
    (3) RU-0357 が所有する IR-016 と IR-068 の実装と文書、worktree の依存整備と操作の手順、pre-push hook の文言。worktree-bun-test-environment.md の「commands と skills の junction のみが伝播し」という記述と、worktree-operations.md の checkSourceProjectionConsistency への参照 (実装が存在しない) の是正も RU-0357 に引き継ぐ。QG-4 reference (agentdev-quality-gates の references/qg-4-final-acceptance.md) の worktree 環境での checker 実行の fallback の記載 (.opencode/skills/* のジャンクションを前提とする) の現行配置への編集協調も RU-0357 に引き継ぐ (AG-008)。
    (4) tools/<name>/local/ と公開入口以外の配布物の本文の是正。2026-12-25 の main で、checker の CLI が列挙する範囲の違反は 0 件である。checker の CLI は公開入口を列挙しないため、この 0 件は公開入口を含まない (公開入口は checker の既定の設定で failures 136 件と errors 4 件、launcher の設定で failures 140 件がある。AG-012)。
    (5) 公開前検査 (trusted-distribution-gate) の base の再設定手順の文書化。公開前検査は trust root の保護対象を変更するため、この変更を含む checkout から README の手順で実施する。手順の文書化はこの変更では行わず、Case の記録へ残す。
    (6) 配置先を .opencode/skills/agentdev-* と記載した文書の現行配置 (.agents/skills/agentdev-*) への訂正。docs/designs/foundations/document-model.md の用語表のパス例、req-define の要件分析の参照文書の一覧の表記、IR-058 Design の検出パターンの例は、配布依存境界検査の母集団を定めない。docs/designs/responsibilities/artifact-contracts.md の「テンプレート種別別参照先」節は、実行時コマンドが .opencode/ 配下の実行時パスからテンプレートを参照することを規範として記載しており、現行の入口投影と矛盾する (template 参照契約の旧配置残存)。いずれもこの変更では扱わず、完了報告の申し送りに記載する。旧配置の参照は IR-077 が違反として検出する。
    (7) IR-058、IR-076、IR-077、IR-078 が共有する配布対象 Markdown の走査 glob (rules/distribution-md-core.ts の DISTRIBUTION_MD_GLOBS) と領域表の統一。IR-058 の projection-only 抽出の対象 (.opencode/skills/<name>/。IR-058 Design の検査対象範囲と ir-058.ts の listDir) の現行配置 (.agents/skills/) への追従も同じく統一の課題であり、この変更では扱わない。完了報告の申し送りに記載する。
    完了条件: 変更後に main で、--root を正規の絶対パス、任意の成分の大文字小文字が異なる絶対パス (ドライブ文字を含む)、末尾に区切りを付けた絶対パス、相対パスのいずれで指定しても、source と link の両 profile が終了コード 0 で違反 0 件であること。公開前検査が seed と final の両モードで終了コード 0 であること。加えて TS-009 の全体の検証がすべて終了コード 0 で合格すること。

- id: AG-012
  content: |-
    公開入口とその実行依存の concrete ID、checker の既定の設定では分類できない識別子、docs/ 内部パスを一般表現へ是正する。
    (1) 対象は scripts/install.ps1、scripts/consumer/common.ps1、scripts/consumer/install-sync-common.ps1、scripts/consumer/distribution-exclusion.ps1 である。2026-12-26 に、共有の gate を checker の既定の設定 (producer 内部接頭辞は ADR、REQ、DEC) で公開入口の 4 ファイルへ適用すると、failures 136 件 (concrete ID 135、producer metadata 1。install.ps1 97、common.ps1 9、install-sync-common.ps1 30、distribution-exclusion.ps1 0) と errors 4 件があった。公開前検査 (launcher) は AG、RU なども producer 内部接頭辞に含むため、同じ 4 ファイルでは failures 140 件、errors 0 件となる。いずれも gate を 4 ファイルへ適用した実測であり、公開前検査を通しで実行した結果ではない。公開前検査の通しの実行はこの変更の検証 (TS-004) で実施する。failures の内訳は、注釈 132 件、利用者可視のメッセージ 3 件 (common.ps1 の 1 行に 2 件、install-sync-common.ps1 の 1 行に 1 件)、機能値 1 件 (install.ps1 の機械工程 script 前提検査の REQ 行 ID の書式サンプル) である。
    (2) 本文とコメントの concrete ID、分類できない識別子、docs/ 内部パスを、Design 契約名や内容説明の一般化表現で書く。failures 136 件の内訳は concrete ID への参照 135 件 (注釈 132 件、利用者可視のメッセージ 3 件、機能値 1 件) と ADF-COVERS 宣言 1 件 (common.ps1) である。参照は宣言ではないため sidecar への移管は発生しない。宣言は (5) で sidecar へ移す。errors 4 件はいずれも注釈の中の、checker の既定の設定では分類できない識別子 (AG、RU) であり (scripts/install.ps1 の AG-002、RU-0014、AG-020 と、scripts/consumer/common.ps1 の AG-001)、参照でも宣言でもないため注釈から除く。注釈の変更は動作に影響しない。docs/ 内部パスは、install.ps1 の機械工程 script 前提検査の検査入力にあるサンプルパス 2 行 (docs/designs/local/probe.md) を docs/ 配下ではないサンプルへ変える。入力検証は path の field の有無だけを確認し実在は確認しないため、動作は変わらない。
    (3) installer の動作と引数の契約は変えない。利用者可視のメッセージのうち concrete ID を含むものは (4) で置き換える。それ以外の実行時の出力は変えない。
    (4) 利用者可視のメッセージに含まれる concrete ID を一般表現へ置き換える。当該メッセージを固定する試験がある場合は更新する。
    (5) scripts/consumer/common.ps1 の ADF-COVERS 宣言 (producer metadata 1 件) を sidecar へ移す。移し先は traceability/installer-host-projection.yaml であり、implementation に scripts/consumer/common.ps1 を加える。
    (6) 機能値 1 件 (install.ps1 の機械工程 script 前提検査の検査入力にある REQ 行 ID の書式サンプル) は、実行時に同じ値を組み立てる template 式で書く。この値は導入時の入力を検証するための例であり、agent-dev-flow の要件を参照しない (Q6。2026-12-26 の監督の判断。利用者による追加の承認ではなく、Q5 (a) で合意した「動作を変えずに解消する」方法の選択)。配布依存境界 Design の「配布物本文の記述規則」節へ、既存の規則をこの例へ適用した内容を記す (ACT-DESIGN-014)。導入スクリプトの使いやすさ詳細 Design が検査入力の REQ 行 ID について求めるのは有効な書式のサンプル (Case 非依存の値) だけであり、リテラルは指定されない。新しい規則、検査の例外、具体的な参照を隠す式は設けない。値と利用先の挙動が変わらないことは TS-011 で検証する。
    根拠。公開前検査は公開入口を source projection の検出対象とし (boundary-runner.ts)、final モードでは failures があれば終了コード 4、failures がなくて errors があれば終了コード 7 で停止する (launcher.ts、README の終了コード表)。launcher の設定では errors は 0 件で failures が 140 件あるため、現在の main では公開前検査の final モードは終了コード 4 で止まる (launcher 本体は未実行であり、コード経路からの推論である)。DEC-071 と DEC-079 は scripts の公開入口が変わるときに配布 manifest と配布境界検査が追従するとしており、公開入口を配布物とする既存の方針に従う。REQ-029-010 は配布物の本文に concrete ID を書かないことを定める。4 ファイルはいずれも trust root の保護対象である (protected-paths.ts)。

# ============ 成果物操作 (artifact_actions) ============
# artifact_actions: REQ/Decision/Design への保存対象を成果物別ではなく1つの配列に統合
artifact_actions:
- id: ACT-DESIGN-001
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 配布テキスト成果物の対象モデル"
  source_items:
  - AG-001
  - AG-004
  - AG-005
  - AG-012
  content: |-
    境界は Markdown 本文に限定しない（REQ-029-002）。
    配布対象のテキスト成果物（command 定義、skill 定義、template、script ソース、附属するテキスト形式の設定や README）すべてへ適用する。
    テキストと判定可能な成果物とバイナリと判定される成果物を決定的に区別し、判定不能なエントリは unclassified として gate-not-passed 扱いとする。

    配布物の判定基準: 配布物は、導入の公開入口 (installer の公開入口と、その実行時の依存として到達できるテキスト) と、いずれかの導入形態とエージェントの選択で入口として配置される配布単位と、入口から実行時の依存として到達できるテキストである。配布単位と公開入口の内部は tests/ 配下を除き、すべて検査対象に含める。tests/ 配下は、刺激文字列や fixture として配布依存の記述を意図的に持つため、全ての原本領域で同じ規則により検査対象外とする。領域表に現れない領域（`docs/` 配下など）のファイルは、いずれの導入形態でも配置されず、公開入口も配布単位も読まないため、配布物でない。

    領域表: 原本の領域、導入形態別の配置先、検査対象の別は次のとおりとする。

    | 原本の領域 | 導入形態別の配置先 | 検査対象 |
    |---|---|---|
    | 公開入口（`scripts/install.ps1` と、その実行依存 `scripts/consumer/common.ps1`、`install-sync-common.ps1`、`distribution-exclusion.ps1`、`src/common/VERSION`） | 配置されない（チェックアウト済みのプラグインリポジトリから導入先で実行される。`src/common/VERSION` は公開入口が実行時に読む配布版マーカーである） | 対象 |
    | 共通 command（`src/common/commands/agentdev/`） | OpenCode を選択したとき `.opencode/commands/agentdev/`。Senpi、Codex、Antigravity を選択したとき `.agents/agentdev/common/commands/agentdev/` | 対象 |
    | 共通 skill（`src/common/skills/agentdev-*/`） | 選択集合が空でないときは常に `.agents/skills/agentdev-*/` | 対象 |
    | 共通 tool（`src/common/tools/agentdev-*/`。Local 実装 `tools/<name>/local/` を含む） | OpenCode を選択したとき `.opencode/tools/agentdev-*/`。Senpi、Codex、Antigravity を選択したとき `.agents/agentdev/common/tools/agentdev-*/`。Local 実装はローカル版の接続先（REQ-009-016） | 対象 |
    | guard（`src/common/guards/`） | OpenCode と Senpi の書き込みガードの plugin が import して到達する。Senpi、Codex、Antigravity を選択したときは全体接続により `.agents/agentdev/common/guards/` にも存在する | 対象 |
    | OpenCode 接続の plugin 原本（`src/opencode/plugins/agentdev-*/`） | OpenCode を選択したとき `.opencode/plugins/agentdev-*/` | 対象（repo-local plugin は consumer 配布投影の走査対象と監査期待対象から除外） |
    | Senpi 接続、Codex 接続、Antigravity 接続（`src/senpi/`、`src/codex/`、`src/antigravity/`） | 各ホストを選択したときに `.agents/agentdev/<ホスト>/` | 対象 |
    | 上記に列挙しない `src/common/` 配下の領域（repo-local skill、`src/common/README.md` など） | 入口として配置されず、公開入口も入口も import も読み取りもしない（`src/common/VERSION` は公開入口が実行時に読むため、公開入口の実行依存である）。Senpi、Codex、Antigravity を選択したときは全体接続（`.agents/agentdev/common/`）により導入先に物理的に存在する | 対象外 |

    repo-local plugin 原本（除外基準カノンにより consumer 配布全経路から除外される plugin）は、source projection の原本検査対象には含めたまま、consumer 配布投影（link）の走査対象と監査期待対象から除外する。この除外リストは監査期待の独立性予約（I-004）どおり検査側が独立に保持し、除外基準カノンから導出しない。

    `.opencode/plugins/` 直下の depth-1 の plugin loader shim は installer が生成する実ファイルであり、原本に対応するファイルを持たないため、領域表の「`.opencode/plugins/agentdev-*/`」には含めない。link profile はこれを走査しない。shim の本文は生成元である公開入口（`scripts/consumer/install-sync-common.ps1`）の検査で被覆する。

    検査対象の除外（全ての原本領域の tests/ 配下、repo-local plugin の consumer 配布投影）は配布依存境界検査の走査対象からの除外（3 projection 共通）であり、manifest の監査期待対象（tests を含み、manifest 側は除外しない）には影響しない。除外判定は候補ツリーの原本パス（領域表の原本の領域基準の path segment 一致）で行い、link 投影では配置写像の前の段階で適用する。

    3 つの実装の規則: installer の配置列挙、checker の走査列挙、公開前検査の監査期待値（manifest）は、それぞれが領域表の検査対象の領域をすべて含む。公開入口の行は、checker の走査列挙と manifest が含む（installer は配置しない）。3 つは互いを import せず、領域表との一致は領域単位の突合試験（`scripts/self/release/` 配下）で確かめる。試験は領域表の行を本節の表から読み、転記はしない。表が読めない場合は試験を不合格とする。
- id: ACT-DESIGN-002
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 候補抽出から決定までのパイプライン"
  source_items:
  - AG-002
  - AG-003
  content: |-
    走査契約: checker の走査判定は isDirectory() に加えて isSymbolicLink() を併用し、link profile (`.opencode/**`、`.agents/**` 配下) の junction (directory symlink) をディレクトリとして走査対象に含める。走査の意味論は次のとおりである。(1) junction 経由の走査は link projection の検査であり、参照先 source projection (src 側原本) との重複検出は link profile / source profile の区別表示により回避する。(2) junction 参照先の配布対象外ファイル (テスト・開発用 scripts 等) は link projection の検査対象外とする。(3) 循環参照防止のため走査済み実パスの追跡を行う。(4) source profile の列挙範囲は「配布テキスト成果物の対象モデル」節の領域表の原本の領域 (src/common/commands/agentdev/、src/common/skills/ の agentdev-*、src/common/tools/ の agentdev-*、src/common/guards/、src/opencode/plugins/ の agentdev-*、src/senpi/、src/codex/、src/antigravity/、公開入口の scripts/install.ps1 と scripts/consumer/ 配下の実行依存 3 ファイルと src/common/VERSION) とする。(5) link profile の列挙範囲は同節の領域表の配置先のうち本体リポジトリに存在するもの (.opencode/commands/agentdev/、.agents/skills/ の agentdev-*、.opencode/tools/ の agentdev-*、.opencode/plugins/ の agentdev-*、.agents/agentdev/common/ 配下の commands/agentdev、skills の agentdev-*、tools の agentdev-*、guards、.agents/agentdev/senpi/、.agents/agentdev/codex/、.agents/agentdev/antigravity/) とする。link profile は本体リポジトリの root を指定する場合に限る。導入先では junction の参照先は導入先の root の内側に解決されるが、その root 基準の相対パスが原本の領域に一致しないため checker の除外の判定が働かない。選択ごとの配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う。link profile で配置先の junction がない配置は走査しない。checker は選択を知らず、link profile の合格は配置の完全性を主張しない。(6) `--root` の指定と走査で得た実パスは、同じ規則で正規化してから比較する。両辺を実絶対パスへ解決し (junction を解決する)、区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。root の表記 (絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字) によって検査対象と結果が変わらない。junction の参照先が原本の領域に含まれるかの判定にも同じ比較を使う。(7) junction の参照先の実パスが root 直下の原本の領域に含まれない配置 (判定単位は link profile が列挙する配置先である領域表の配置先ごとの実パスとする。全体接続 (`.agents/agentdev/common/` の `src/common/` への junction) は、その配下の列挙対象の実パスで判定し、接続単位そのものは out-of-area-junction としない)、参照先が存在しないか読めない junction、走査中に読めないディレクトリ、source profile で領域表の検査対象の行の原本の領域にファイルがない場合は、検査を正当に実行できない条件として adapter-failure として報告する (「最終 gate の契約」節)。

    検出パイプラインは次の 4 段階で構成する。
    各段階で副作用を発生させない。

    1. 候補抽出: 配布テキスト成果物から依存候補を抽出する。
    2. 解決: 候補を consumer 環境の仮定で解決試行する。
    3. 分類: 解決結果に基づき consumer-resolvable、generic-or-template、producer-internal、unclassified のいずれかへ分類する。
    4. 決定: 分類結果に基づき gate 合格または gate-not-passed を決定する。
- id: ACT-DESIGN-003
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## projection の分離"
  source_items:
  - AG-002
  content: |-
    次の 3 projection を分離して検査する。

    - source projection: 共通原本 src/common/（commands/skills/tools/guards）とホスト接続領域の原本 src/opencode/plugins/、src/senpi/、src/codex/、src/antigravity/、および公開入口（scripts/install.ps1 とその実行依存）。列挙範囲は「配布テキスト成果物の対象モデル」節の領域表に従う。
    - link projection: 本体リポジトリのジャンクション配置先（.opencode/** 配下と .agents/** 配下の入口投影・接続投影）。列挙範囲は「配布テキスト成果物の対象モデル」節の領域表に従う。導入先の配置は checker の link profile の対象外とする。導入先の配置は原本と同じ内容を参照するため内容は source projection で被覆され、配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う（DEC-014 決定6）。
    - release projection: 公開対象版（公開する tag/commit）の Git tree を一時領域へ具体化した投影。内容は `git archive` と等価であり、producer は ZIP 等の配布アーカイブを生成・管理しない。

    いずれかの projection で違反が残存する場合、全体を通過扱いにしない。

    trust root / manifest の検証は projection スコープで実施し、projection を区別して扱う（REQ-050-012）。

    ### 自己ホスト投影対称性検査の機械検査契約（runtime-package-boundary.md から移管〔REQ-123-003〕）

    repo-local Plugin の自己ホスト投影対称性検査を機械検査契約として所有する。
    - 検査対象: 原本（src/opencode/plugins/ 配下の repo-local Plugin 投影対象構造）と自己ホスト投影（.opencode/plugins/ 配下）の対称性（投影欠落・余剰・shim 内容不一致）
    - 検出扱い: 対称性破れは [DIVERGENCE] 相当の検出として docs-check 系検査結果に報告する
    - 対称性の契約参照: runtime-package-boundary.md の投影契約、plugin README の配布宣言、self-sync.ps1 の動的列挙の 3 点
    - 投影の再同期（self-sync.ps1 再実行）は環境操作であり、検出時の対応は環境操作として完了報告等に実行指示を含める運用とする（検査自体は repo 内で完結する）
- id: ACT-DESIGN-004
  artifact: design
  operation: append
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 最終 gate の契約"
  source_items:
  - AG-003
  content: |-
    adapter-failure の対象は、検査対象の projection が 0 件の場合 (`zero-targets:<projection>`) に加え、junction の参照先の実パスが root 直下の原本の領域に含まれない配置 (`out-of-area-junction:<配置パス>`。判定単位は link profile が列挙する配置先である領域表の配置先ごとの実パスとする。全体接続 (`.agents/agentdev/common/` の `src/common/` への junction) は、その配下の列挙対象の実パスで判定し、接続単位そのものは out-of-area-junction としない)、参照先が存在しないか読めない junction (`broken-junction:<配置パス>`)、走査中に読めないディレクトリ (`unreadable-directory:<パス>`)、source profile で領域表の検査対象の行の原本の領域にファイルがない場合 (`missing-original-area:<領域>`) とする。いずれも検査を正当に実行できていない無効実行であり、終了コード 1 で報告し、違反 (concrete-id 等) と区別する。呼出し側は matched のこれらの接頭辞で無効実行を判別し、root と配置を確認して再実行する。link profile で配置先の junction がない配置は走査しない。checker は選択を知らないため、junction の不在を欠落とは扱わず、adapter-failure とはしない。link profile の合格は配置の完全性を主張しない。完全性は installer の check、dry-run、apply と検証エンジンの installed profile が担う。junction の参照先の実パスを解決できないが読める配置は、配置先のパスをそのまま走査し、除外を適用しない。`--root` の指定と走査で得た実パスは同じ規則で正規化して比較する。両辺を実絶対パスへ解決し (junction を解決する)、区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。root の表記 (絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字) によって検査対象と結果が変わらない。subst ドライブやネットワークドライブでは参照先の実パスの表記が root と食い違う場合がある。その場合は検査対象から黙って外れるのではなく out-of-area-junction として拒否され、誤合格とはならない。この性質は比較関数の単体試験で固定し、subst ドライブとネットワークドライブでの実行は測定対象外とする。
- id: ACT-DESIGN-005
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 安定実装契約"
  source_items:
  - AG-005
  - AG-009
  content: |-
    ユーザーが本 Design 候補へ配置を確定した安定実装契約。
    Epic 実装はこれに従う。
    関数署名、実装コード、内部データ表現は実装詳細として本節に含めない。

    - 共有 module: 副作用なし（side-effect-free）の canonical detector module は repo-agentdev-integrity 配下が所有する。モジュールパスは `trusted-distribution-gate/distribution-boundary.ts`（src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary.ts）。既存の checker はこの共有 module への adapter となる。
    - 配布 manifest の対象: 公開前検査の監査期待値（manifest）の対象は「配布テキスト成果物の対象モデル」節の領域表の検査対象の領域をすべて含み、公開入口（bootstrap）と、公開入口が実行時に読む配布版マーカー（`src/common/VERSION`）を含む（REQ-050-011）。source の対象の prefix と source から link への配置写像は同じ変更単位で更新する。写像のない runtime path は manifest の構築が失敗する。installer の配置列挙、checker の走査列挙、manifest は互いを import せず、領域表との一致は領域単位の突合試験（`scripts/self/release/` 配下）で確かめる。
    - 旧名称・旧パス（distribution-boundary-guard、`.opencode/plugins/distribution-boundary-guard.ts`）の残存は IR-055（runtime-unresolved-reference）の検出対象であり、 旧パス対照表（obsolete-vocabulary-map.yaml、削除済み）への登録運用は撤廃済みである。並存禁止は IR-055 の検出と case-close の最終検証で担保する。
    - 公開前検査の呼び出し点: release 経路が Release 草稿（release_create）作成後、公開操作（release_publish）の前に、公開対象版の Git OID 指定で `scripts/self/release/trusted-distribution-gate.ps1` を実行し、release projection を検証する。検査が失敗した場合は公開に進まない。
    - trust root / protected path と配布 manifest の対象パス: スクリプトパスを契約として保持する検証処理・テストは新構造（scripts/install.ps1、scripts/self-sync.ps1、scripts/consumer/ 配下、scripts/self/ 配下）へ追従させる。trust root / protected path は新しい信頼対象パスを保護し、移動後の旧パスのみを保護する状態にしない。公開入口の実行依存集合（scripts/consumer/common.ps1 等）が配布 manifest 対象に完全に含まれることを検証対象とする。
    - trusted-distribution-gate CLI（`trusted-distribution-gate/cli.ts`）の引数構文解析は `node:util.parseArgs` へ移行する。オプション間依存（`--profile release` 時の検査対象指定必須等）の意味検証は ADF 側に残留し、CLI の終了コード・stdout・stderr 契約は変更しない。移行契約の詳細は checker 共通実行契約 Design「再帰ファイル探索と CLI 引数解析の標準API移行」が定める。
- id: ACT-DESIGN-006
  artifact: design
  operation: append
  target: docs/designs/integrity/rules/IR-059-distribution-reference-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: rules/IR-059-distribution-reference-boundary
  target_area: "## 検知対象"
  source_items:
  - AG-002
  - AG-003
  content: |-
    - 検査対象の母集団: 配布依存境界 Design「配布テキスト成果物の対象モデル」節の領域表が定める。Field 表 affected_artifacts の「配布対象テキスト成果物全般」は領域表の原本の領域を読む。checker の source profile は原本の領域 (src/common/commands/agentdev/、src/common/skills/ の agentdev-*、src/common/tools/ の agentdev-*、src/common/guards/、src/opencode/plugins/ の agentdev-*、src/senpi/、src/codex/、src/antigravity/、公開入口の scripts/install.ps1 と scripts/consumer/ 配下の実行依存 3 ファイルと src/common/VERSION) を列挙し、全ての原本領域で tests/ 配下を検査対象外とする
    - 検査を正当に実行できない条件 (検査対象の projection が 0 件、junction の参照先が原本の領域に含まれない配置、参照先が存在しないか読めない junction、走査中に読めないディレクトリ、原本の領域の欠落) は adapter-failure として違反と区別して報告する (配布依存境界 Design「最終 gate の契約」節)
- id: ACT-DESIGN-007
  artifact: design
  operation: update
  target: docs/designs/integrity/references/execution-profiles.md
  target_design:
    operation: update
    domain: integrity
    slug: references/execution-profiles
  target_area: "### source profile"
  source_items:
  - AG-002
  - AG-003
  - AG-006
  content: |-
    原本（`src/common/` と各ホスト接続領域（`src/opencode/`、`src/senpi/`、`src/codex/`、`src/antigravity/`）、docs、repo-local checker/tests）を直接検査する。各ホスト接続領域は選択対象となるエージェントの原本であり、欠落している場合は NG にする。

    - `.opencode/commands/agentdev/`、`.agents/skills/agentdev-*` が存在しないことを NG にしない（worktree 等）
    - 原本ディレクトリや必須ファイルが欠落している場合は NG
    - 配布依存境界検査（check_distribution_boundary）の source profile の列挙範囲は、配布依存境界 Design「配布テキスト成果物の対象モデル」節の領域表の原本の領域とする。全ての原本領域で tests/ 配下を検査対象外とする。junction の参照先が原本の領域に含まれない配置、参照先が存在しないか読めない junction、走査中に読めないディレクトリ、原本の領域の欠落は adapter-failure として報告する
    - source/projection 一致検査、IR-058（distribution-untracked-skill）、broken-junction、junction-scan-coverage は対象外。report へ `ProfileScope` info として明示する
    - runtime 参照検査は原本を直接対象とし、配置先からの fallback によって欠落を隠さない（`resolvePathWithFallback` は source profile 既定の挙動を保つ）
- id: ACT-DESIGN-008
  artifact: design
  operation: append
  target: docs/designs/integrity/local-verification-gates.md
  target_design:
    operation: update
    domain: integrity
    slug: local-verification-gates
  target_area: "## pre-push（scripts/git-hooks/pre-push）"
  source_items:
  - AG-008
  content: |-
    worktree 環境の前提: Step 1 の検査対象は REPO_ROOT (worktree の場合は worktree の root) の原本ツリーである。入口投影 (`.agents/skills/` 配下のジャンクション) は worktree へ伝播しないため、入口投影を要する検査は worktree では skip する。配布依存境界検査の link profile は pre-push の検査対象外である。link profile の結果は、作業ツリーで実行した場合は無効実行として記録し、Case の merge 後に main の root を `--root` に指定して実行したものだけを証拠として採る。配布依存境界検査の link profile について、worktree や一時領域へジャンクション投影を作成して実行した結果を正規手順として採用しない。この限定は link profile と pre-push についてのものである。QG-4 の参照文書が定める一時領域へのジャンクション投影構成の fallback は `.opencode/skills/*` のジャンクションを前提とする別の検査の手順であり、link profile には適用しないが、fallback が対象とする他の検査の手順は変えない。
- id: ACT-DESIGN-009
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_design:
    operation: update
    domain: local
    slug: runtime-package-boundary
  target_area: "## 4 種のリポジトリ種別（Repo Type）"
  source_items:
  - AG-006
  content: |-
    > plugin/npm/package 配布形態は現在未対応（REQ-009-009 参照）。REQ-009-006 は5種として `plugin-future` を含めて定義し、本表は現行実装済みの4種のみを扱う。

    | Type ID | `.opencode/` の意味 |
    |---------|---------------------|
    | `self-hosting` | 実行時配置先（ジャンクション → `src/common/`〔plugin は `src/opencode/plugins/`〕） |
    | `consumer-with-agentdev` | プロジェクトローカルカスタマイズ入口 + AgentDevFlow 実行時位置 |
    | `consumer-local` | プロジェクトローカルカスタマイズ専用 |
    | `consumer-generated` | link mode による AgentDevFlow 実行時位置（`tools/agentdev-gh/` のみ Local 実装へ接続） |

    種別判定: `src/common/`・`src/opencode/` 存在かつ `.opencode/` ジャンクションなら `self-hosting`、`.opencode/commands/agentdev/` か `.agents/skills/agentdev-*/` が存在（link 含む）なら `consumer-with-agentdev`、`.opencode/tools/agentdev-gh/` が `src/common/tools/agentdev-gh/local/` への link なら `consumer-generated`、`.opencode/` があり `agentdev` 名前空間を含まないなら `consumer-local`、いずれでもなければ N/A。
- id: ACT-DESIGN-010
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_design:
    operation: update
    domain: local
    slug: runtime-package-boundary
  target_area: "### 本体リポジトリ（self-hosting）"
  source_items:
  - AG-006
  content: |-
    | 配置先 | 種別 | 参照先 |
    |--------|------|--------|
    | `.opencode/` | real directory (not junction) | - |
    | `.opencode/commands/agentdev/` | junction | `src/common/commands/agentdev/` |
    | `.opencode/tools/agentdev-*/` | junction (per tool) | `src/common/tools/agentdev-*/` |
    | `.opencode/plugins/agentdev-*/` | junction (per plugin) | `src/opencode/plugins/agentdev-*/` |
    | `.agents/` | real directory (not junction) | - |
    | `.agents/skills/agentdev-*/` | junction (per skill) | `src/common/skills/agentdev-*/` |
    | `.agents/agentdev/common/` | junction | `src/common/` |
    | `.agents/agentdev/{senpi,codex,antigravity}/` | junction (選択したホストのみ) | `src/{senpi,codex,antigravity}/` |

    - 原本は `src/common/`（共通原本。commands、skills、tools engine、guards）と、`src/opencode/`（OpenCode 接続領域。plugin/hook 原本、ホスト固有接続）、`src/senpi/`、`src/codex/`、`src/antigravity/`（各ホストの接続領域。ホスト固有接続の原本）である。原本編集はこれらの領域で実施する。`scripts/self-sync.ps1` が各対象を個別ジャンクション管理（`agentdev-*` グロブ動的列挙。`.agents/skills/agentdev-*` と `.agents/agentdev/{common,senpi,codex,antigravity}` を管理対象に含む)
    - **scripts/ 配下の配布境界**: 配布対象は `*.ts`、`lib/*.ts`、`tests/*.test.ts`、`package.json`、`tsconfig.json`、`bun.lock`、`.gitignore`、`README.md`。除外は `node_modules/`（consumer 側で再生成）。テスト一時フィクスチャ生成先は `os.tmpdir()`
- id: ACT-DESIGN-011
  artifact: design
  operation: update
  target: docs/designs/local/runtime-package-boundary.md
  target_design:
    operation: update
    domain: local
    slug: runtime-package-boundary
  target_area: "### Consumer 種別（導入済み・ローカル・ローカル版 link mode）"
  source_items:
  - AG-006
  content: |-
    | 種別 | `.opencode/` 構成 | 備考 |
    |------|------------------|------|
    | `consumer-with-agentdev` | `commands/agentdev/` は symlink/junction、配布 skill は `.agents/skills/agentdev-*/` へ symlink/junction、`{local}` 配下は直接管理 | symlink/junction 推奨。`.agentdev/` が存在 |
    | `consumer-local` | `commands/{local}/`、`skills/{local}-*/` のみ | `agentdev` 以外の名前空間（REQ-009-008）。検出時は docs-check（IR-016）が NG 報告 |
    | `consumer-generated` | `commands/agentdev/` と配布 skill（`.agents/skills/agentdev-*/`）は `src/common/` 配下へ link、`tools/agentdev-gh/` のみ `.../local/` へ link | Plugin ローダーシムは投影成果物として生成し apply が欠落・誤解決を検知して再生成。`commands/`・`skills/`・ひな形は git 管理対象外（REQ-009-008、REQ-009-016）。`.agentdev/issues/` はローカルIssue（REQ-009-026） |
- id: ACT-DESIGN-012
  artifact: design
  operation: update
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 公開前検査"
  source_items:
  - AG-005
  - AG-006
  content: |-
    公開対象版は公開前に検査する。
    検査対象は release projection とする（「projection の分離」節）。producer は ZIP 等の配布アーカイブを生成・管理しない。GitHub が自動生成する source archive は producer が生成・管理しない成果物であり、検査対象外とする。
    違反が残存する場合は公開に進まず、公開を伴う成功経路を残さない（DEC-014 決定7、REQ-009-045）。

    検査は Release 草稿（release_create）の作成後、公開（release_publish）の前に実行し、検査の不合格と検査エラーのいずれも公開を妨げる（fail-closed）。検査の判定条件は信頼済み候補側（trusted-distribution-gate）と統一し、長行、ADF-COVERS 宣言、blob URL、除外後 0 件の通過拒否を共通の判定条件とする。母集団からの除外は、全ての原本領域の tests/ 配下と、「配布テキスト成果物の対象モデル」節が定める repo-local plugin の consumer 配布投影（link）である。除外後の残りの検査対象には、Local 名などを理由とする免除を設けない。検査対象集合を実配布集合と照合し、欠落、余分な配置、内容不一致を個別に検出する。監査期待値（manifest）の対象は、領域表の検査対象の領域と公開入口（bootstrap）である。候補 tree のスクリプトを実行せずに検証する既存の境界を維持する（REQ-099-042）。
- id: ACT-DESIGN-013
  artifact: design
  operation: update
  target: docs/designs/integrity/rules/IR-058-distribution-untracked-skill-reference.md
  target_design:
    operation: update
    domain: integrity
    slug: rules/IR-058-distribution-untracked-skill-reference
  target_area: "## 検査対象範囲（scope）"
  source_items:
  - AG-004
  content: |-
    | 区分 | パターン |
    |------|----------|
    | include | `src/common/commands/agentdev/**/*.md`、`src/common/skills/**/*.md` |
    | projection source | `.opencode/skills/<name>/`（projection-only 抽出の対象） |
    | token 検査（REQ-010-090 拡張） | 配布対象 Markdown（`DISTRIBUTION_MD_GLOBS`: `src/common/{commands,skills,tools,guards}/**/*.md`、`src/{opencode,senpi,codex,antigravity}/**/*.md`。tests を除く） |
- id: ACT-DESIGN-014
  artifact: design
  operation: append
  target: docs/designs/integrity/distribution-boundary.md
  target_design:
    operation: update
    domain: integrity
    slug: distribution-boundary
  target_area: "## 配布物本文の記述規則"
  source_items:
  - AG-012
  content: |-
    規則の適用例 (導入時整合検査の機械工程 script 前提検査): installer の導入時整合検査 (check) が機械工程 script へ与える検査入力の REQ 行 ID は、機械工程 script の入力書式契約 (REQ 行 ID の書式) を満たす値の例であり、producer の要件を参照しない。検証専用経路はこの値を引数の書式の照合にのみ用い (定義PR準備の検証専用経路は、入力内の REQ 行 ID の指定同士の一致確認にも用いる)。横断依存検査は宣言された対象要件行を共有領域ファイルの本文に現れる要件行 ID と比較して警告として報告する。いずれも値を要件の実在や配布先の採番へ解決しないため、producer 内部成果物への具体参照への依存 (REQ-029-003) にも、producer 側の採番・構成の前提の埋め込み (REQ-029-014) にも当たらない。本節の規則をこの例へ適用すると次になる。(1) 値は対応関係でも参照でもないため sidecar へ移す対象ではなく、本節の本文・コメントへの concrete ID 非記載の規則 (REQ-029-010。例外なし) に従い、実行時に組み立てる。(2) 組み立てにはサンプル値の書式を書いた template 式を用いる。式が producer 内部へ解決しないことは、利用先が値を要件へ解決しないことによる。検査の例外と個別承認例外は設けない。(3) 具体的な参照を隠す式には当たらない。隠す対象となる具体参照が存在しないためである。

# ============ 衝突解消 (conflict_resolutions) ============
# conflict_resolutions: 壁打ちで解消された衝突の記録。後続コマンドは同じ内容をユーザーへ再確認しない
conflict_resolutions:
- id: CR-001
  conflict: RU-0356 の出典は、main の link profile が既存違反 1,025 件で終了コード 1 となり case-run の最終 gate を阻害するとする。2026-12-25 の main 57836d794 で --root に正規の絶対パスを指定して実行すると、source が 496 件、link が 965 件を走査して違反 0 件、終了コード 0 であった。1,025 件は、--root をドライブ文字を小文字にした絶対パス、末尾に区切りを付けた絶対パス、相対パスで指定したときに再現した (link は 1,165 件を走査して 1,025 件の失敗。内訳は concrete-id 547、unclassified-entry 424、concrete-path 44、producer-metadata 9、evasion-attempt 1)。2026-12-26 には、ドライブ文字以外の成分の大文字小文字が異なる絶対パスと全て小文字の絶対パスでも同じ 1,025 件が再現した。出典が併記する detection bound 超過は、いずれの表記でも再現しなかった (表記が異なる場合は 1,025 件の失敗がそのまま報告される)。要件化の方向には独立の項目として現れていないため、走査対象モデルの不整合の表れとして同じ取り扱いとする。
  resolution: 出典の 1,025 件は配布物の違反ではなく、root の表記が変わったときに除外の判定が効かなくなる checker の欠陥として扱う (AG-003)。RU の到達条件「修正後に main で exit 0」は正規の絶対パスでは既に成立するため、「root の表記が違っても両 profile が終了コード 0 で違反 0 件」へ置き換える (AG-011)。件数と内訳は root の表記と走査経路に依存するため、要件には使わない。既存の実測から確定でき、利用者への質問とはしない。
- id: CR-002
  conflict: RU-0356 の出典は、全体接続 (.agents/agentdev/common/ の src/common/ への junction) により配布対象外のソースが走査されることを「事前存在失敗」とし、新規違反と区別できる仕様を求める。正規の絶対パスでは全体接続配下の除外は現行実装で効いており、失敗は再現しない。
  resolution: 新規の分類は設けず、(1) 領域表に「到達するが配布物でない領域」を記載して配布対象外の根拠を Design が持つこと (AG-001)、(2) root の表記に依存しない比較で除外が効くようにすること (AG-003)、(3) 検査を正当に実行できない条件を adapter-failure として違反と区別して報告すること (AG-003)、の 3 つで区別する。link profile が本体リポジトリに限定されることを Design に明記する (AG-002)。
- id: CR-003
  conflict: RU-0356 の出典は、ホスト接続領域の tests/ に対する IR-059 の除外範囲とテスト規約の整理を求める。現行の checker は src/common と src/opencode/plugins の tests/ を検査対象外とするが、src/codex と src/antigravity の tests/ を走査する。src/senpi は列挙しないため、tests/ 配下の 3 ファイルにある 11 件 (共有の detector を直接適用した 2026-12-25 の実測) は検出されていない。配布依存境界 Design は共通原本側 tests/ 配下の除外の趣旨を「検出刺激用のサンプル文字列を含むテスト」とする。
  resolution: tests/ 配下の除外を全ての原本領域で同じ規則にする (AG-001、AG-002)。これは検査の母集団の規則であり、tests/ 配下のテスト規約は変えない。ホスト接続領域固有のテスト規約をこの変更で設けない。既存の Design の趣旨から確定でき、利用者への質問とはしない。
- id: CR-004
  conflict: RU-0356 の出典は、src/senpi/ を checker の走査対象へ追加するかの判断を求める。checker 実行契約 Design の source profile とマルチホスト原本モデル Design は既に src/senpi を対象に含む (execution-profiles.md の source profile)。IR-059 Design の Field 表の affected_artifacts は具体の領域を挙げず「配布対象テキスト成果物全般」とする。
  resolution: source profile の列挙に src/senpi を加える (AG-002)。宣言どおりの実装への追従であり、既存の合意から確定できるため、利用者への質問とはしない。IR-059 Design の検知対象の節に、母集団が配布依存境界 Design の領域表で定まることを記す (AG-006)。
- id: CR-005
  conflict: ローカル版は tools/agentdev-gh/local/ を導入先へ接続し (REQ-009-015、REQ-009-016、REQ-009-020、install.ps1 の LocalMode)、ローカル版の導入先で配布物として読まれる。一方、配布依存境界 Design は local 配下を検査対象の除外領域とし、checker も tools/<name>/local を除外する。local 配下の非試験 7 ファイルには concrete ID が 19 件ある。docs/designs/ のパス表記は非試験 8 ファイルに 23 行あり、出典が挙げる case-file.md (case-schema/case-file.md) にも 3 行ある。
  resolution: |-
    監督の回答 (2026-12-26) で (a) 含めることを確定した。適用対象に含めて試験を除く 7 ファイルの識別子 19 件と、8 ファイルの docs/designs/ のパス表記 23 行を一般表現へ是正し、Design と checker の除外を廃止する (AG-004、RA-003)。local 配下はローカル版の接続先であり、通常の導入の配布対象には含めない。(b) を含めない場合は REQ-029-010 (配布物の本文に concrete ID を書かない。例外を設けない) の適用外を認める要件改訂と Decision 判断を要するため、選ばれなかった。
- id: CR-006
  conflict: RU-0356 の出典は、pre-push hook が worktree 投影 (.opencode/skills) の不在で IR-068 に失敗したとし、一時 junction 手順の正規化または hook の worktree 対応を求める。2026-12-25 の main 57836d794 の読取では、IR-068 は .agents/skills が不在なら skip し、.opencode/skills/repo-agentdev-integrity は追跡済みの copy 投影として worktree に存在する。worktree で失敗しうるのは IR-016 の copy 投影のパリティのみである。worktree での実測はしていない。
  resolution: |-
    監督の回答 (2026-12-26) で (a) を確定した。pre-push の前提を設計に明記し、hook と正規 push 手順は変えない (AG-008)。実測は RU-0357 の冒頭に引き継ぐ。hook の文言、worktree の手順、IR-016 と IR-068 の実装と文書は RU-0357 の所有とする (AG-011)。一時 junction 手順の正規化と hook の worktree 対応は行わない。
- id: CR-007
  conflict: RU-0356 の出典は、配布対象外判定に導入形態別 (通常版とローカル版) の物理到達性を列挙する運用と様式への反映を求める。現行の case-close の docs 検証は「source は PR の変更ファイルが配布面に含まれる場合のみ」とし、case-run は両 profile の実行を求めるが、領域ごとの判定根拠を持たない。
  resolution: 領域表 (原本の領域、導入形態とエージェントの選択別の配置先、検査対象の別) を Design が所有し (AG-001)、配布 references からは Design 名と節名で参照して領域表で判定する様式を記載する (AG-007)。導入形態別の列挙を配布 references に複製しない。既存の規定から確定でき、利用者への質問とはしない。
- id: CR-008
  conflict: installer は src/common を全域接続 (.agents/agentdev/common/) で配置するため、repo-agentdev-integrity など配布単位に含まれない領域も導入先に物理的に存在する。src/common/README.md には concrete ID が 7 件ある。checker の CLI は README.md をどちらの profile でも列挙しない (2026-12-26 に走査対象の一覧で確認)。README は入口として配置されず、入口から import されないため、配布物でない領域となる (VERSION は公開入口が実行時に読むため、公開入口の実行依存である)。全体接続は Senpi、Codex、Antigravity を選択したときだけ配置される (install.ps1 の配置対象の列挙)。
  resolution: |-
    監督の回答 (2026-12-26) で (a) を確定した。repo-agentdev-integrity と src/common/README.md は、全体接続の接続先から読めるが配布対象外として、配布単位に含まれない領域を領域表に「到達するが配布物でない領域」として記載する (AG-001)。README の concrete ID は原本リポジトリの文書として残し、是正しない。導入時に読む src/common/VERSION は公開入口の実行依存として配布物に含める (AG-001、AG-005)。README を配布単位に加える変更と、全体接続をやめる変更 (installer の契約変更) は行わない (AG-011)。
- id: CR-009
  conflict: RU-0356 の影響範囲は checker、配布依存境界 Design、IR-059、pre-push hook、install.ps1 系を挙げ、公開前検査の監査期待値 (manifest) を挙げない。manifest はホスト接続領域と guards を含まず、REQ-099-042 (release projection は全エージェントの配布対象と接続モジュールを含むこと) に不適合である。checker と manifest は同じ trust root の保護対象である。
  resolution: manifest の対象を領域表へ合わせる変更をこの変更に含める (AG-005)。checker と manifest は同じ trust root の保護対象であり、分離すると公開前検査を 2 回行うことになる。source の対象の prefix と配置写像は同じ変更単位で更新する。既存の要件から確定でき、利用者への質問とはしない。
- id: CR-010
  conflict: 調査で得た「adapter-failure は終了コード 2 とする」案は、配布依存境界 Design の「最終 gate の契約」(検査対象の projection が 0 件の adapter-failure は終了コード 1) と CLI の現行契約 (終了コード 2 は引数の契約違反と rules の起動失敗) と矛盾する。trusted-distribution-gate の README は終了コード 2 を検査不能として記載する。
  resolution: adapter-failure の終了コードは現行の 1 を維持し、matched の接頭辞で違反と区別する (AG-003)。README の文言を Design へ合わせる (AG-006)。終了コード 2 の範囲は変えない。
- id: CR-011
  conflict: 母集団モデルの再定義、manifest の対象の拡大、adapter-failure の追加、公開入口の扱いが Decision を要するか。
  resolution: Decision は新設しない (AG-010)。いずれも既存の REQ と Decision が所有する事柄の具体化と宣言どおりの実装への追従であり、Decision の作成条件に該当しない。DEC-014 は IR-059 の範囲を後続 Decision へ委ねないと宣言している。Q1 と Q5 はいずれも (a) が選ばれたため、要件改訂を要せず、Decision は発生しない (CR-005、CR-019)。公開入口を配布物としない選択肢は DEC-071 と DEC-079 の記述と固定試験に反するため Decision を要し、Q5 の選択肢から外した (CR-019)。
- id: CR-012
  conflict: installer の配置列挙、checker の走査列挙、manifest が互いに独立に母集団を決めており、領域表との一致を確かめる試験が存在しない。I-004 (監査期待値は installer の列挙から導出しない) があるため、3 つの実装を突合せる試験の置き方が問題となる。I-004 が禁じるのは実行時の導出であり、結果の比較ではない (manifest.ts のコメント、Design の「配布テキスト成果物の対象モデル」節)。
  resolution: |-
    監督の回答 (2026-12-26) で (a) を確定した。scripts/self/release/ に、設計 (領域表) と installer、checker、配布物の一覧 (manifest) を照合する領域単位の突合試験を置く (AG-009、RA-005)。公開入口の行は checker と manifest の 2 者で比べる。それぞれの実装は互いに依存させず、試験は結果を比較するだけにし、I-004 を保つ。試験は trust root の保護対象に含めない。
- id: CR-013
  conflict: RU-0356 は影響範囲に install.ps1 系を挙げる。
  resolution: installer の配置は変えない。install.ps1 は AG-012 の是正の対象であり、配置の契約は変えない。Q2 では (a) が選ばれ、全体接続をやめる変更は行われない (CR-008)。全体接続をやめる変更は installer の契約変更となるため、この変更の対象外とする (AG-011)。
- id: CR-014
  conflict: 配布依存境界 Design が記載する共有 module のパス、runtime-package-boundary Design の種別判定と構成の記載、checker 実行契約 Design の入口投影の記載が、現行の配置と実装と一致しない。存在しない japanese-tech-writing が manifest と adapter とその試験に残る。link profile の列挙に配置対象外の .opencode/skills と .senpi/skills が含まれる。
  resolution: 現行の配置と実装に合わせて訂正する (AG-006、ACT-DESIGN-002、ACT-DESIGN-005、ACT-DESIGN-007、ACT-DESIGN-009〜011、RA-001、RA-002)。意味を変えない記載の訂正であり、重要変更の通知対象とはしない。
- id: CR-015
  conflict: checker 実行契約 Design は各ホスト接続領域の欠落を NG とするが、checker は領域が欠落しても黙って空を返す。読めない配置も黙って読み飛ばす。参照先のない junction も配置単位で黙って除外する。部分欠落は違反にも検査エラーにもならない。
  resolution: 原本の領域の欠落、走査中に読めないディレクトリ、参照先が存在しないか読めない junction、原本の領域の外へ解決される junction を adapter-failure として報告する (AG-003、ACT-DESIGN-004、ACT-DESIGN-007)。checker 実行契約 Design の規定は変えない。
- id: CR-016
  conflict: manifest の source の対象にホスト接続領域を加えるとき、配置写像が対応しないと manifest の構築が失敗する (mapRuntimeToLinkPath が例外を投げ、launcher は終了コード 2 を返す)。この不変条件を検証する試験がない。
  resolution: source の対象の prefix と配置写像を同じ変更単位で更新し、全ての source の対象に写像があることを検証する試験を加える (AG-005、RA-002、TS-004)。
- id: CR-017
  conflict: 調査で観測したが RU-0356 の範囲外の事項 (IR-047 が対象とする src/opencode-local/ の参照と未追跡の残骸、worktree 文書の .gitignore との齟齬、実装が存在しない checkSourceProjectionConsistency への参照、公開前検査の base の再設定手順の不在、配置先を .opencode/skills/agentdev-* と記載したままの文書)。
  resolution: この変更では扱わず、完了報告の後続への申し送りに記録する (AG-011)。worktree の手順と IR-016、IR-068 は RU-0357 が所有する。
- id: CR-018
  conflict: tools/<name>/local/ の扱い、全体接続で導入先に物理的に存在する領域の扱い、pre-push の扱い、領域単位の突合試験の新設、公開入口の扱いの 5 点は、既存の合意と規定からは確定できず、利用者の判断を要する。
  resolution: |-
    2026-12-26 に監督へ Q1〜Q5 を質問し、5 点とも (a) と回答された (受領 2026-12-26 03:07 +09:00)。Q1 は tools/<name>/local/ にも規則を適用し、試験を除く 7 ファイルの識別子 19 件を是正する。通常の導入には含めない (CR-005)。Q2 は repo-agentdev-integrity と src/common/README.md は接続先から読めても配布対象外であり、導入時に読む src/common/VERSION は対象とする (CR-008)。Q3 は pre-push の前提を設計に明記し、フックと手順は変えない。実測は RU-0357 の冒頭に引き継ぐ (CR-006)。Q4 は scripts/self/release/ に設計と installer、検査、配布物の一覧を照合する試験を追加する。公開入口は検査と配布物の一覧を比べる。それぞれの実装は互いに依存させない (CR-012)。Q5 は scripts/install.ps1 と scripts/consumer/ 配下の 3 ファイルを含め、動作を変えずに違反 136 件と分類できない 4 件をこの変更の範囲で解消する。gate の failures と errors は別々に区別し、gate を公開入口へ適用した結果と公開前検査を通しで実行した結果を混同しない (CR-019)。回答の 136 件と 4 件は、checker の既定の設定で gate.failures と gate.errors を別々に数えた結果と一致する (launcher の設定では failures 140 件、errors 0 件)。工程ごとの承認を待たずに進める指示もあった。
- id: CR-019
  conflict: 公開前検査は公開入口 (scripts/install.ps1 とその実行依存 3 ファイル) を監査期待値と source projection の検出対象に含めるが、checker の CLI は列挙せず、Design の領域表にもない。2026-12-26 に共有の gate を checker の既定の設定 (producer 内部接頭辞は ADR、REQ、DEC) で公開入口の 4 ファイルへ適用すると、failures 136 件と errors 4 件があった。公開前検査 (launcher) は AG、RU なども producer 内部接頭辞に含むため、同じ 4 ファイルでは failures 140 件、errors 0 件となる。いずれも gate を 4 ファイルへ適用した実測であり、公開前検査を通しで実行した結果ではない。launcher 本体は未実行であり、final モードの公開前検査が終了コード 4 で停止することは launcher のコード経路からの推論である。DEC-071 と DEC-079 は scripts の公開入口が変わるときに配布 manifest と配布境界検査が追従するとしている。既存の REQ と Decision と固定試験は公開入口を配布物として扱っており (REQ-050 の目的、配布依存境界 Design の配布テキスト成果物の列挙、manifest の producer-authored text の定義、distribution-boundary.test.ts の bootstrap の走査の固定)、利用者の判断は failures 136 件と errors 4 件の是正をこの変更に含めるかどうかの配置に限られる。
  resolution: |-
    監督の回答 (2026-12-26) で (a) を確定した。公開入口を配布物として領域表に加え、checker の source profile の列挙と manifest に加え、checker の既定の設定での failures 136 件と errors 4 件 (launcher の設定では failures 140 件) をこの変更で解消する (AG-001、AG-002、AG-005、AG-012、RA-006)。errors 4 件は注釈の中の、同設定では分類できない識別子であり、注釈の文言を変えるだけで動作は変わらない。機能値 1 件の扱いは CR-022 で確定する。公開入口を配布物としないことは DEC-071 と DEC-079 の記述と固定試験に反するため Decision を要し、選択肢とはしなかった。公開入口の扱いを後続の要件へ分離する案も選ばれなかった。
- id: CR-020
  conflict: 対論型レビュー (STEP-8) の指摘のうち、既存の規定と実態から確定できるもの。link profile を導入先で実行できない根拠は「junction の参照先がリポジトリの外になる」ではなく「参照先の root 基準の相対パスが原本の領域に一致しない」ことである (install.ps1 の PluginDir の既定は導入先 root 配下)。link profile の結果を merge 前に main の root で実行して採ると、Case の HEAD ではない対象を PR の証拠として記録する (delegation-and-result.md の STEP-S5-1、docs-and-design-promotion.md)。QG-4 reference の一時領域へのジャンクション投影構成の fallback は link profile には適用できない。参照先のない junction を黙って走査対象から外すことは DEC-014 決定5 に反する。TS-005 の検索範囲を docs/designs/ 全域とすると、この変更が所有しない文書と試験の fixture が該当する。
  resolution: 根拠を実態に合わせて訂正し、link profile の結果は Case の merge 後に main の root で実行したものだけを採ること、fallback を link profile に適用しないこと、参照先のない junction を adapter-failure とすることを定めた (AG-002、AG-003、AG-007、AG-008)。TS-005 の検索範囲をこの変更が所有するファイルに限定し、所有する試験と fixture を実現アクションに加えた (TS-005、RA-001、RA-002)。既存の規定から確定でき、利用者への質問とはしない。
- id: CR-021
  conflict: 対論型レビューの再評価で指摘された、領域表と既存の記述の矛盾。src/common/VERSION は installer が実行時に読む配布版マーカーであるが、領域表は配布物でない領域に分類し、manifest は含まない (REQ-050-011 の実行依存集合の完全な表現に不適合)。local 配下の除外を除くと、IR-058 Design の検査対象範囲の記載 (tests と agentdev-gh/local を除く) が実装と矛盾し、IR-058 の拡張と IR-076、IR-077、IR-078 が local 配下の Markdown を新たに走査する。case-run の委譲プロンプトの参照文書 (references/subagent-protocol.md) は worktree のジャンクション投影を旧配置 (.opencode/skills/agentdev-*) で列挙し、TS-005 の検索範囲に含まれるが、どの実現アクションも編集対象にしていなかった。link profile の junction の不在を「選択していないこと」とする記載は、checker が検証できない推論である。root の正規化の記載は、実パスの解決によって大文字小文字の正規表記が揃うことを前提としていた (realpath は非リンク成分の大文字小文字を保存する)。
  resolution: |-
    既存の規定と実態から確定できるため、次のとおり訂正した。VERSION を公開入口の実行依存として領域表と manifest に加える (AG-001、AG-002、AG-005)。IR-058 Design の記載を更新し、4 ルールを実行して local 配下の Markdown の検出を 0 件に是正する (AG-004、ACT-DESIGN-013、TS-003)。subagent-protocol.md の列挙を領域表への参照へ置き換える (AG-007、RA-004、TS-006)。link profile の junction の不在については、checker は選択を知らず、link profile の合格は配置の完全性を主張しないと記載する (AG-003)。root の正規化は大文字小文字の正規表記が解決によって揃うことを前提とせず、比較関数の単体試験で失敗の方向 (誤合格とならないこと) を固定する (AG-003、TS-002)。artifact-contracts.md のテンプレート参照の規範記述は「template 参照契約の旧配置残存」として申し送りに分類し、QG-4 reference の fallback の記載は RU-0357 との編集協調として申し送りに明記した (AG-008、AG-011)。利用者への質問とはしない。
- id: CR-022
  conflict: 対論型レビュー (ラウンド 3) の指摘。scripts/install.ps1 の機械工程 script 前提検査の検査入力には、REQ 行 ID の書式サンプルとして機能値 1 件 (REQ-001-001) がある (導入時整合検査の check モード。REQ-009-053、REQ-009-054)。--req は REQ 行 ID の入力書式契約 (REQ- 接頭辞、ハイフン区切り、数値セグメント 2 つ) との一致が必須であり、共有の detector は文脈許容を持たず (許されるのは {}、<>、* の wrapper だけ)、個別例外は撤廃済みである (配布依存境界 Design)。この 1 件は注釈でも利用者可視メッセージでもないため、「動作を変えずに 0 件へ是正する (Q5)」を既存の合意だけでは確定できない。
  resolution: |-
    2026-12-26 に監督へ 3 案を質問し、監督の判断で (ア) となった。利用者による追加の承認ではなく、Q5 (a) で合意した「動作を変えずに解消する」方法の選択である。scripts/install.ps1 の機械工程 script 前提検査の検査入力にある REQ 行 ID の値は、導入時の入力を検証するための例であり、agent-dev-flow の要件を参照しない。実行時の値を維持し、実行に必要なファイルも増やさないため、(ア) を採る。配布依存境界 Design の「配布物本文の記述規則」節へ、既存の規則をこの例へどう適用するかを書き (ACT-DESIGN-014)、値を実行時に同じ値へ組み立てる template 式で書く (AG-012(6)、RA-006)。Design には一般の規則の新設、検査の例外、具体的な参照を隠すための式を書かない。REQ-029-003、REQ-029-004、REQ-029-010、REQ-029-014 を照合した。すべての利用先 (検証専用経路の 3 種の引数の書式検証、定義PR準備の入力内の REQ 行 ID の指定同士の一致確認、横断依存検査の共有領域ファイルとの比較) が agent-dev-flow の実在する要件や配布先の採番に依存しないことを、利用先のコードの読取と実測で確認した (TS-011)。REQ-029-003 と REQ-029-014 に反しない。REQ-029-010 は本文に concrete ID を書かない規則の根拠であり、例外は設けない。REQ-029-004 は generic と template の参照の許容を定めるため、参照ではないこの値の根拠にはせず (反りもしない)、Design には根拠として書かない。導入スクリプトの使いやすさ詳細 Design (install-script-usability.md) の「機械工程 script の実行時前提の導入時検証」節は、検査入力の REQ 行 ID について有効な書式のサンプル (Case 非依存の値) だけを定め、リテラルを指定しないため、仕様を変更しなければ成立しない事項はなかった。(イ) 検査入力を tests/ 配下へ分離する案 (実行に必要なファイルが増える) と、(ウ) probe を変える案 (動作が変わり、Q5 (a) の前提から外れる) は選ばれなかった。

# ============ 操作単位 (operation_units) ============
# operation_units: 複数RU入力時の統合/分離結果。単一REQ操作の場合も1件の OU として出力
operation_units:
- ou_id: OU-001
  source_ru: RU-0356
  target_design: docs/designs/integrity/distribution-boundary.md
  operation: update
  scale: large
  depends_on: []
  recommended_order: 1
  issue_policy: epic
- ou_id: OU-002
  source_ru: RU-0356
  target_design: docs/designs/integrity/rules/IR-059-distribution-reference-boundary.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 2
  issue_policy: epic
- ou_id: OU-003
  source_ru: RU-0356
  target_design: docs/designs/integrity/references/execution-profiles.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 3
  issue_policy: epic
- ou_id: OU-004
  source_ru: RU-0356
  target_design: docs/designs/integrity/local-verification-gates.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 4
  issue_policy: epic
- ou_id: OU-005
  source_ru: RU-0356
  target_design: docs/designs/local/runtime-package-boundary.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 5
  issue_policy: epic
- ou_id: OU-006
  source_ru: RU-0356
  target_design: docs/designs/integrity/rules/IR-058-distribution-untracked-skill-reference.md
  operation: update
  scale: standard
  depends_on: []
  recommended_order: 6
  issue_policy: epic
result: {}

# ============ テスト戦略 (test_strategy) ============
# test_strategy: 各合意項目（AG-*）の検証方法。各項目は3要素（条件（成果状態）・検証方法・合格条件（反例条件を含む））を必須とする
test_strategy:
- id: TS-001
  target_item: AG-001
  verification: |-
    変更後に main の root を --root に指定して check_distribution_boundary_cli.ts を --profile source と --profile link で --json 付きで実行し、終了コード、走査件数、除外件数、failures を記録する。変更前の main 57836d794 の走査件数 (source 496、link 965) と比較し、増減が領域表の変更内容 (加えた領域の非試験ファイル、除外した tests/ 配下、tools/<name>/local/ の扱い、公開入口) と一致することを確かめる。領域表の検査対象の各行について、対応する原本の領域の非試験ファイルが source の走査対象に含まれることを、走査対象の一覧で確認する。link については、本体リポジトリに配置先の junction が存在する領域のファイルが走査対象に含まれることを確認する (選択していないホストの配置先は存在しないため、走査対象に含まれなくても欠落ではない)。領域単位の突合試験 (TS-008) を実行する。配布依存境界 Design の「配布テキスト成果物の対象モデル」節を読み、判定基準、領域表、3 つの実装の規則が記載されていることを確認する。
  pass_criteria: |-
    両 profile が終了コード 0 で違反 0 件であること。走査件数の増減が領域表の変更内容と一致すること (件数を固定値として扱わず、変更前の実績との突合で判定する)。領域表に検査対象と記載された領域の非試験ファイルがすべて source の走査対象に含まれること。公開入口の 4 ファイルと src/common/VERSION が source の走査対象に含まれること。領域表に対象外と記載された領域 (tests/ 配下、repo-agentdev-integrity、src/common/README.md など) が走査対象に含まれないこと。link の走査対象に .opencode/skills と .senpi/skills 配下が 0 件であること。Design の節に判定基準、領域表 (原本の領域、導入形態とエージェントの選択別の配置先、検査対象の別、到達するが配布物でない領域)、3 つの実装の規則が記載されていること。反例条件: 領域表に検査対象と記載された領域のファイルが走査対象に含まれない。領域表に検査対象外と記載された領域が走査対象に含まれる。link の走査対象に .opencode/skills 配下が含まれる。.agents/skills/ 配下の agentdev-* 以外が走査対象に含まれる。
- id: TS-002
  target_item: AG-003
  verification: |-
    変更後に main の root を、(1) 正規の絶対パス、(2) ドライブ文字を小文字にした絶対パス、(3) 末尾に区切りを付けた絶対パス、(4) 相対パス (リポジトリルートを cwd としたピリオド 1 つ)、(5) バックスラッシュ区切りの絶対パス、(6) ドライブ文字以外の成分の大文字小文字が異なる絶対パス (Users 配下のディレクトリ名を大文字にしたもの)、(7) 全て小文字の絶対パス、の各形で --root に指定し、source と link の両 profile を --json 付きで実行する。終了コード、走査件数、除外件数、failures を記録し、(1) と他の形の結果を比較する。変更前の commit でも同じ形で実行して出力を採取しておき、(2)〜(7) で link が 1,025 件の失敗となることを確認する。adapter-failure は一時ディレクトリに作った fixture で確認する (原本は変更しない)。(a) root の外へ参照する junction を配置先に置く。(a') root の内側で原本の領域の外 (root 直下の一時ディレクトリ) を参照する junction を配置先に置く。(a'') 原本の領域の親ディレクトリ (src/common に相当する位置) を参照する junction の配下に列挙対象の配置先を置き、その実パスが原本の領域に含まれる場合。(b) 読み取りに失敗するディレクトリを配置先に置く (契約試験では fs の読み取り失敗を模擬してよい)。(c) 領域表の原本の領域のいずれかを欠かせた原本ツリー。(d) 検査対象 0 件の空ディレクトリ。(e) 参照先が存在しない junction。checker の契約試験 (trusted-distribution-gate 配下の distribution-boundary.test.ts、check_distribution_boundary.test.ts) を実行する。CLI と adapter のソースを読み、root と実パスの比較が同じ規則で正規化された値で行われていること、終了コード 2 が引数の契約違反と rules の起動失敗に限られていることを確認する。配布依存境界 Design の「候補抽出から決定までのパイプライン」と「最終 gate の契約」の 2 節を読む。subst ドライブとネットワークドライブでの実行は測定対象外とする。比較関数 (root と実パスを正規化して比較する純関数) の単体試験で、root に X:\Repo、実パスに C:\Repo\src\... を与えると原本の領域の外と判定されること、root に C:\Repo、実パスに c:\repo\src\... を与えると一致することを確認する。
  pass_criteria: |-
    (1)〜(7) のいずれの形でも、両 profile が終了コード 0 で違反 0 件であり、走査件数、除外件数、走査対象の相対パスの集合が (1) と同一であること。(a) と (a') は終了コード 1 で、failures に category が adapter-failure で matched が out-of-area-junction: で始まる項目を含むこと。(a'') は out-of-area-junction とならず、走査対象に含まれること。(b) は matched が unreadable-directory:、(c) は missing-original-area:、(d) は zero-targets:、(e) は broken-junction: で始まる項目を含み、いずれも終了コード 1 であること。(a)〜(e) のいずれも違反 (concrete-id 等) として分類されないこと。link profile で選択していないホストの配置先の junction がないことは adapter-failure とならないこと。契約試験が (1)〜(7) と (a)〜(e) と (a'') の各ケースを持つこと。Design の 2 節に列挙範囲、root の正規化、adapter-failure の対象、matched の形式、終了コード、link profile の合格が配置の完全性を主張しないことが記載されていること。比較関数の単体試験が、ドライブ文字の大文字小文字の違いでは一致し、ドライブが異なれば原本の領域の外と判定すること。反例条件: root の表記によって走査件数または failures が変わる。読めないディレクトリや参照先のない junction が黙って走査対象から外れる。原本の領域の外へ解決される junction を走査する。adapter-failure が終了コード 0 または 2 となる。adapter-failure が違反として分類される。
- id: TS-003
  target_item: AG-004
  verification: |-
    src/common/tools/agentdev-gh/local/ 配下の非試験ファイル (case-schema/rules/status.yaml、runner-local.ts、case-schema/rules/frontmatter.yaml、case-schema/rules/headings.yaml、case-schema/rules/labels.yaml、README.md、local-schema-loader.ts、case-schema/case-file.md) を読み、concrete ID (REQ 番号、Decision ID、ADR 番号) と docs/ 内部パスが一般表現へ置き換えられていることを確認する。docs/designs/、docs/requirements/ のパスは文字列検索で 0 件を確認する (共有の gate は docs/designs/ を検出しない)。checker の detector を同領域へ直接適用し、検出が 0 件であることを確認する。checker の isBoundaryScanTarget のソースと rules/distribution-md-core.ts の collectDistributionMdFiles を読み、tools/<name>/local を除外する規則が残っていないことを確認する。distribution-boundary.test.ts の trusted gate scan scope と runner routing の表明が local 配下の免除を固定していないことを確認する。IR-058 Design の「検査対象範囲（scope）」節を読み、local 配下を除く記載がないことを確認する。全量整合性チェックの結果で、IR-058、IR-076、IR-077、IR-078 による src/common/tools/agentdev-gh/local/README.md の検出が 0 件であることを確認する。要件との対応を sidecar へ移した場合は agentdev-traceability の traceability check を実行する。src/common/tools/agentdev-gh/local/ の package で型検査と bun test を実行する。IR-058、IR-076、IR-077、IR-078 を全量整合性チェックで実行する。配布依存境界 Design の「配布テキスト成果物の対象モデル」節を読む。
  pass_criteria: |-
    local/ 配下の非試験ファイルの concrete ID の検出が 0 件であり、docs/designs/ と docs/requirements/ のパスが文字列検索で 0 件であること。src/common/tools/agentdev-gh/local/ の型検査と bun test が終了コード 0 であること。sidecar へ対応を移した場合は traceability check の policy-invalid が 0 件で、missing 系の件数の増減の理由が説明できること。checker のソースと rules/distribution-md-core.ts に tools/<name>/local を除外する規則が残っていないこと。契約試験に local 配下の免除を固定する表明が残っていないこと。IR-058 Design の検査対象範囲に local 配下を除く記載が残っていないこと。IR-058、IR-076、IR-077、IR-078 による local 配下の Markdown の検出が 0 件であること。全量整合性チェックが終了コード 0 であること (変更前の main でも失敗する項目は同じ条件で実行して由来を分けて記録する)。Design の節の検査対象の除外に local 配下が記載されていないこと。反例条件: local/ 配下の非試験ファイルに concrete ID または docs/ 内部パスが残る。是正によって Local 実装の試験または型検査が失敗する。local 配下が checker または IR-058、IR-076、IR-077、IR-078 の検査対象外となる。
- id: TS-004
  target_item: AG-005
  verification: |-
    trusted-distribution-gate の README に記載の公開前検査の手順を、この変更を含む checkout から seed と final の両モードで実行する (trust root の保護対象を変更するため)。manifest.ts の source の対象の prefix と bootstrap の対象と配置写像を読み、領域表の検査対象の領域と src/common/VERSION がすべて対象に含まれることと、source の対象の prefix ごとに写像があることを確認する。manifest の試験 (manifest.test.ts)、launcher の試験 (launcher.test.ts)、boundary-runner の試験 (distribution-boundary.test.ts の trusted gate scan scope と trusted gate runner routing) を実行する。公開前検査の走査したファイルは launcher の結果に一覧が出力されないため、契約試験が全ての原本領域の tests/ 配下の除外と除外後の検査対象の経路を固定していることを確認する。加えて final モードの合格を間接証拠とする (変更後は manifest と checker が src/senpi を走査する。共有の detector を src/senpi 配下へ直接適用すると tests/ 配下の 3 ファイルに 11 件の検出があるため、tests/ 配下の除外が正しく適用されていなければ final モードは合格しないはずである)。公開前検査を通しで実行した結果は、変更前の main で gate だけを公開入口の 4 ファイルへ適用した実測 (checker の既定の設定で failures 136 件、errors 4 件。launcher の設定で failures 140 件、errors 0 件。TS-011) とは分けて記録する。
  pass_criteria: |-
    seed と final の公開前検査が終了コード 0 で合格すること。source の対象の prefix に src/senpi/、src/codex/、src/antigravity/、src/common/guards/ が含まれ、japanese-tech-writing が含まれないこと。bootstrap の対象に scripts/install.ps1、scripts/consumer/ 配下の 3 ファイル、src/common/VERSION が含まれること。source の対象の prefix ごとに配置写像があり、写像のない path で manifest の構築が失敗することを検証する試験が存在すること。manifest、launcher、boundary-runner の試験が fail 0 件であること。manifest の対象と試験の fixture に japanese-tech-writing が残っていないこと。反例条件: ホスト接続領域が監査期待値に含まれない。写像のない runtime path で manifest の構築が黙って成功する。tests/ 配下が公開前検査の走査対象に含まれる。
- id: TS-005
  target_item: AG-006
  verification: |-
    ACT-DESIGN-001〜012 の反映後に、docs/designs/integrity/distribution-boundary.md、docs/designs/integrity/rules/IR-059-distribution-reference-boundary.md、docs/designs/integrity/references/execution-profiles.md、docs/designs/integrity/local-verification-gates.md、docs/designs/local/runtime-package-boundary.md を読み、領域表、走査契約、adapter-failure、manifest の規則、公開前検査の判定条件が AG-001〜AG-006 のとおりに記載されていることを確認する。上記の 5 文書と、agentdev-workflow-case-run と agentdev-workflow-case-close の配布 references、trusted-distribution-gate 配下、rules/distribution-boundary-rules.ts、rules/ir-059.ts、rules/distribution-md-core.ts から、.opencode/skills/agentdev-、.senpi/skills/agentdev-、japanese-tech-writing、.opencode/skills/repo-agentdev-integrity/scripts/lib/distribution-boundary.ts、out-of-root-junction、missing-host-connection-area を文字列検索する (旧配置が配置対象外であることを述べる記述と docs/reports/ 配下の履歴 Report は対象外)。README の終了コードの文言、Design の「最終 gate の契約」節、CLI 冒頭の契約コメントを読み合わせる。全量整合性チェックと targeted docs guard を実行する。
  pass_criteria: |-
    5 文書の記載が AG-001〜AG-006 と一致すること。文字列検索が上記の範囲で 0 件であること (旧配置が配置対象外であることを述べる記述を除く)。README、Design、CLI 冒頭の終了コードの記述が互いに一致すること。全量整合性チェックと targeted docs guard が終了コード 0 であること。反例条件: Design に配置対象外の旧配置を列挙範囲として扱う記載または実在しない module のパスが残る。README が adapter-failure を終了コード 2 と記載する。Design と checker の列挙範囲が一致しない。同じ Design 内に tests/ 配下の免除なしと記載する節が残る。
- id: TS-006
  target_item: AG-007
  verification: |-
    agentdev-workflow-case-run の委譲の参照文書 (references/delegation-and-result.md) と委譲プロンプトの参照文書 (references/subagent-protocol.md)、agentdev-workflow-case-close の配布 references (references/docs-and-design-promotion.md) を読み、配布対象外と判定する場合に配布依存境界 Design の「配布テキスト成果物の対象モデル」節の領域表で原本の領域と配置先を確認すること、link profile の結果は Case の merge 後に main の root を --root に指定して実行したものだけを採ること、adapter-failure (検査対象 0 件を含む) を Case の違反として記録せず root と配置を確認して再実行すること、検査対象 0 件に解決された実行を clean 扱いにしないことが記載されていることを確認する。rules/ir-059.ts のソースを読み、adapter-failure の failures が concrete ID の除去を案内しないこと、targetGlobs がホスト接続領域を含むことを確認する。subagent-protocol.md に worktree のジャンクション投影の配置先が Design 名と節名で参照され、旧配置 (.opencode/skills/agentdev-*) の列挙がないことを確認する。変更した配布物のファイルから REQ 番号の concrete ID と docs/designs/、docs/requirements/ のパスを文字列検索する。checker を --profile source で実行する。
  pass_criteria: |-
    3 文書に上記の記載があること。subagent-protocol.md に旧配置の列挙が残っていないこと。ir-059.ts が adapter-failure に無効実行の案内を付け、ホスト接続領域の検出が対象から漏れないこと。変更した配布物のファイルに concrete ID と docs/ 内部パス参照が 0 件であること。checker の source profile が終了コード 0 で違反 0 件であること。導入形態別の配置先の列挙が配布 references に複製されていないこと (Design 名と節名での参照であること)。反例条件: 配布 references に Design の領域表の複製または docs/ のパスが記載される。merge 前に main の root で実行した link profile の結果を PR の証拠として採る手順が残る。adapter-failure に対して concrete ID の除去が案内される。検査対象 0 件を clean とする手順が残る。
- id: TS-007
  target_item: AG-008
  verification: |-
    docs/designs/integrity/local-verification-gates.md の pre-push の節を読み、worktree 環境の前提が記載されていることを確認する。scripts/git-hooks/pre-push と worktree の手順の文書、QG-4 reference の worktree 環境での checker 実行の fallback の記載が変更されていないことを確認する。読み取りにより、pre-push の Step 1 が git rev-parse --show-toplevel の root を --root に指定して全量整合性チェックを実行すること、IR-068 が .agents/skills 不在時に skip することを確認する。worktree での実測は RU-0357 の冒頭で実施するため、この変更では実施しない。
  pass_criteria: |-
    Design の pre-push の節に、Step 1 の検査対象、入口投影を要する検査が worktree で skip されること、link profile が pre-push の対象外であり結果を Case の merge 後に main の root で採ること、link profile を worktree や一時領域のジャンクション投影で実行した結果を正規手順として採用しないこと、QG-4 reference の fallback を link profile に適用しないこと、fallback が対象とする他の検査の手順は変えないことが記載されていること。scripts/git-hooks/pre-push が変更されていないこと。反例条件: Design に worktree や一時領域でジャンクションを作成する手順が link profile の正規手順として記載される。hook の変更がこの変更に含まれる。
- id: TS-008
  target_item: AG-009
  verification: |-
    scripts/self/release/ に置かれた領域単位の突合試験を、QG-4 分割③ (bun test ./scripts/) に含まれる形で実行する。試験が、領域表の検査対象の各行について、installer の配置列挙 (scripts/install.ps1)、checker の走査列挙 (distribution-boundary-fs.ts の collectTargets)、manifest (manifest.ts の source の対象の prefix と配置写像) の 3 つがその領域を含むことを比較することを確認する。配置先が選択に依存する行は選択した導入形態の配置先について比較し、公開入口の行 (src/common/VERSION を含む。installer の配置列挙に対応物がない) は checker の走査列挙と manifest の 2 者について比較することを確認する。試験のソースを読み、3 つの実装が互いを import しておらず、試験が 3 つの実装の母集団を導出していないこと、領域表の行を配布依存境界 Design の表から読んでおり転記していないことを確認する。一時的な作業用の複製で Design の表を読めなくした場合に試験が不合格となることを確認する。試験が trust root の保護対象 (protected-paths.ts) に含まれないことを確認する。検出を確認するため、一時的な作業用の複製で 3 つの実装のいずれか 1 つから領域を 1 つ外し、試験が失敗することを確認する (原本は変更しない)。
  pass_criteria: |-
    突合試験が fail 0 件で合格すること。領域を 1 つ外すと試験が失敗し、失敗メッセージが配布依存境界 Design の「配布テキスト成果物の対象モデル」節へ案内すること。試験が 3 つの実装を import していないこと。領域表の行を Design の表から読んでいること。試験ファイルが trust root の保護対象に含まれないこと。反例条件: 領域を外しても試験が合格する。試験が 3 つの実装のいずれかから母集団を導出する。試験が trust root の保護対象に含まれる。
- id: TS-009
  target_item: AG-011
  verification: |-
    変更後に main で、次を実行する。変更した .ts を持つ package (trusted-distribution-gate と、repo-agentdev-integrity の scripts package。rules/ 配下の変更を含む) の型検査。scripts/self/release/ は package を持たないため QG-4 分割③ の bun test で検証する。3 cwd 分割の bun test フル suite (bun test 実行形態契約の正規形)。全量整合性チェック。配布依存境界 gate の source と link の両 profile (TS-001、TS-002)。公開前検査 (TS-004)。push 前検証 (pre-push の Step 1 と Step 2 と同じ実行)。各実行の終了コードと fail の有無を記録する。docs/decisions/ にこの変更による Decision の新設や承認済み Decision の記述の変更がないことを確認する。変更した配布物のファイルの追加行から、concrete ID と docs/ のパスを文字列検索する。
  pass_criteria: |-
    すべての実行が終了コード 0 で fail 0 件であること (変更前の main でも失敗する項目は同じ条件で実行して由来を分けて記録する)。Decision が新設されておらず、承認済みの Decision の記述が変更されていないこと。変更した配布物の追加行に concrete ID と docs/ のパスが 0 件であること。反例条件: 型検査、フル suite、全量整合性チェック、push 前検証のいずれかが失敗する。Decision が新設される。配布物へ concrete ID が混入する。
- id: TS-010
  target_item: AG-010
  verification: |-
    draft-data の artifact_actions を読み、Decision の操作が 0 件であることを確認する。docs/decisions/ の DEC-014 と DEC-077 の条文を読み、AG-010 の根拠事実 (DEC-014 は IR-059 の範囲を後続 Decision へ委ねないこと、DEC-077 は選択ごとの配置の検証を導入側が行うこと) が変更されていないことを確認する。要件定義の途中で Decision が必要となった事項がないことを確認する。ある場合は要件展開へ戻り、Decision 判断をやり直す。
  pass_criteria: |-
    artifact_actions に Decision の操作がないこと。Decision が必要となる未解決の事項が 0 件であること。根拠とした DEC-014 と DEC-077 の条文が変更されていないこと。反例条件: Decision の新設や承認済み Decision の記述の変更を含む。Decision 級の判断が未解決のままドラフトが保存される。
- id: TS-011
  target_item: AG-012
  verification: |-
    scripts/install.ps1、scripts/consumer/common.ps1、scripts/consumer/install-sync-common.ps1、scripts/consumer/distribution-exclusion.ps1 を読み、concrete ID (REQ 番号、Decision ID、ADR 番号) と docs/ 内部パスが一般表現へ置き換えられていることを確認する。共有の gate を checker の既定の設定と launcher の設定の両方で公開入口の 4 ファイルへ適用し、いずれも failures と errors がともに 0 件であることを確認する。docs/designs/、docs/requirements/ のパスは文字列検索で 0 件を確認する (共有の gate は docs/designs/ を検出しない)。checker の CLI を --profile source で実行し、公開入口が走査対象に含まれ違反 0 件であることを確認する。scripts/consumer/common.ps1 の ADF-COVERS 宣言が sidecar へ移り、traceability/installer-host-projection.yaml の implementation に scripts/consumer/common.ps1 が含まれることを確認する。利用者可視のメッセージに concrete ID が残っていないことを確認する。scripts の Pester と bun の試験 (scripts/self/ 配下と scripts/consumer/ 配下) を実行する。要件との対応を sidecar へ移した場合は agentdev-traceability の traceability check を実行する。gate を公開入口へ適用した結果は failures と errors に分けて記録し、公開前検査を通しで実行した結果 (TS-004) とは混ぜない。機械工程 script 前提検査の REQ 行 ID の書式サンプルについては、検査に通ることだけを根拠にせず、値と挙動が変わらないことを確認する。この値と挙動の比較は、書式サンプルの 1 行だけを差し替えた 2 つの install.ps1 で行う (注釈、利用者可視のメッセージ、サンプルパスなど、AG-012 の他の是正を含めない。RA-006)。2 つの install.ps1 の差分が当該 1 行だけであることを確認する。template 式の値が、書き換え前のリテラルと大文字小文字を含めて同じであることを PowerShell 7 (installer が要求する版) で確認する。2 つの install.ps1 から New-MechanicalStepProbeInput を取り出して 4 種の検査入力を組み立て、それぞれの JSON がバイト単位で同じであることを確認する。2 つの検査入力で 4 つの機械工程 script (prepare_definition_pr、accept_definition_checks、close_mechanical_steps の検証専用経路と inspect_cross_dependencies の通常実行) を実行し、終了コードと stdout と stderr が同じであり、installer の応答述語 (ok が true、population_count が 1、condition_a.count が 0、file_results の read_ok がすべて true、detection_unavailable が空) を満たすことを確認する。どの要件文書にも存在しない REQ 行 ID を与えて同じく実行し、検証専用経路の報告が同じであり、横断依存検査は installer の応答述語が同じであることを確認する (agent-dev-flow の実在する要件や配布先の採番への依存がないことの確認)。配布依存境界 Design の「配布物本文の記述規則」節に、既存の規則のこの例への適用が書かれていることを確認する。
  pass_criteria: |-
    公開入口の 4 ファイルの concrete ID、分類できない識別子、docs/ 内部パスの検出が 0 件であり、gate の failures と errors がともに 0 件であること。checker の source profile が終了コード 0 で違反 0 件であること。scripts の試験が終了コード 0 であること (変更前の main でも失敗する項目は同じ条件で実行して由来を分けて記録する)。sidecar へ対応を移した場合は traceability check の policy-invalid が 0 件であること。REQ 行 ID の書式サンプルについて、実行時の値と機械工程 script の終了コードと出力が書き換え前と同じであり、検査の例外が設けられていないこと。反例条件: 公開入口に concrete ID、分類できない識別子、docs/ 内部パスが残る。是正によって installer の試験が失敗する。checker の CLI が公開入口を列挙しない。installer の引数の契約、または concrete ID を含む利用者可視メッセージ以外の実行時の出力が変わる。書式サンプルの値、または機械工程 script の終了コードか出力が変わる。書式サンプルを検査の例外で通す。
- id: TS-012
  target_item: AG-002
  verification: |-
    変更後に main の root を --root に指定して check_distribution_boundary_cli.ts を --profile source と --profile link で --json 付きで実行し、走査対象の一覧を取る。source の走査対象について、領域表の原本の領域 (src/senpi、src/codex、src/antigravity、src/common/guards、公開入口の 4 ファイルと src/common/VERSION) の非試験ファイルがすべて含まれること、tests/ 配下と japanese-tech-writing が含まれないことを確認する。link の走査対象が AG-002(2) の配置先に限られること、.opencode/skills と .senpi/skills 配下が 0 件であることを確認する。
  pass_criteria: |-
    source の走査対象に、領域表の検査対象の原本の領域の非試験ファイルがすべて含まれ、tests/ 配下が 0 件であること。link の走査対象が AG-002(2) の配置先だけであること。反例条件: ホスト接続領域または guards の非試験ファイルが source の走査対象に含まれない。tests/ 配下のファイルが走査対象に含まれる。.opencode/skills または .senpi/skills 配下が走査対象に含まれる。

# ============ 実現アクション (realization_actions) ============
# realization_actions: 実現面の変更方針（正規所有責務、変更すべき実現面、変更意図、検証との対応）を記録する（実現面変更方針の構造化ハンドオフ契約）。optional soft-contract
realization_actions:
- id: RA-001
  concern: 配布依存境界 checker の走査対象、root の正規化、adapter-failure、IR-059 と IR-076〜078 の共有コア
  responsibility: 配布依存境界 Design の走査契約と「最終 gate の契約」節に合わせて checker を変更する。source profile の列挙に src/senpi、src/codex、src/antigravity、src/common/guards と公開入口の 4 ファイル (scripts/install.ps1、scripts/consumer/common.ps1、scripts/consumer/install-sync-common.ps1、scripts/consumer/distribution-exclusion.ps1) と src/common/VERSION を加える。全ての原本領域で tests/ 配下を検査対象外にする。tools/<name>/local を除外する規則を除く。link profile の列挙を agentdev-* と現行の配置先に限定し、.agents/agentdev/common/guards を加え、.opencode/skills と .senpi/skills と japanese-tech-writing の語を除く。--root と実パスを同じ規則で正規化して比較する。原本の領域の外へ解決される junction、参照先のない junction、走査中に読めないディレクトリ、原本の領域の欠落を adapter-failure として報告する。IR-059 のルールが adapter-failure を無効実行として案内し、targetGlobs がホスト接続領域を含むようにする。IR-058 の拡張、IR-076、IR-077、IR-078 の共有コア (rules/distribution-md-core.ts) から local 配下の除外を除く。契約試験を更新し、local 配下の免除を固定する表明を反転させる。README と CLI 冒頭の契約コメントを Design へ合わせる。copy 投影へ原本と同じ変更を同じ変更単位で写す。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/ (distribution-boundary-fs.ts、boundary-scan-scope.ts、check_distribution_boundary.ts、check_distribution_boundary_cli.ts、distribution-boundary-rules.ts、types.ts、README.md、各契約試験)
  - src/common/skills/repo-agentdev-integrity/rules/ (ir-059.ts、distribution-md-core.ts)
  - .opencode/skills/repo-agentdev-integrity/** (追跡済みの copy 投影)
  intent: 宣言どおりの母集団で検査し、root の表記や配置の欠落によって検査が黙って無効にならないようにする。違反と検査不能を区別して報告する。
  verification_refs:
  - TS-001
  - TS-002
  - TS-003
  - TS-005
  - TS-006
  source_items:
  - AG-002
  - AG-003
  - AG-004
  - AG-006
  - AG-012
- id: RA-002
  concern: 公開前検査の監査期待値と配置写像
  responsibility: manifest の source の対象にホスト接続領域と guards を加え、bootstrap の対象に src/common/VERSION を加え、japanese-tech-writing を除く。source から link への配置写像を現行配置へ更新する。source の対象の prefix ごとに写像があることを検証する試験を加える。manifest の試験、launcher の試験、boundary-runner の試験、fixture の skill 名を agentdev-* へ置き換える。RA-001 と同じ変更単位で行う。
  ownership_hints:
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/manifest.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/manifest.test.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/launcher.test.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/launcher-fixture.ts
  - src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary.test.ts (boundary-runner の trusted gate scan scope と runner routing の固定)
  intent: REQ-099-042 (release projection は全エージェントの配布対象と接続モジュールを含むこと) に適合させる。
  verification_refs:
  - TS-004
  source_items:
  - AG-005
- id: RA-003
  concern: Local 実装の本文の是正
  responsibility: src/common/tools/agentdev-gh/local/ 配下の非試験 7 ファイルの concrete ID 19 件と、非試験 8 ファイルの docs/designs/ のパス表記 23 行を一般表現へ是正する。concrete ID はいずれも参照であって宣言ではないため、sidecar への移管は発生しない。README の見出しと YAML のコメントは、Design 契約名や内容説明の一般化表現で書く。YAML の canonical_spec のデータ値は、このキーを読むコードがないため一般名詞表現へ変えてよい。是正後の README.md は IR-058 の拡張、IR-076、IR-077、IR-078 の検査対象になるため、これらのルールの検出が 0 件となることを確かめる。
  ownership_hints:
  - src/common/tools/agentdev-gh/local/ (case-schema/rules/status.yaml、runner-local.ts、case-schema/rules/frontmatter.yaml、case-schema/rules/headings.yaml、case-schema/rules/labels.yaml、README.md、local-schema-loader.ts、case-schema/case-file.md)
  - traceability sidecar
  intent: ローカル版の導入先で配布物として読まれる本文に concrete ID を残さない (REQ-029-010)。
  verification_refs:
  - TS-003
  source_items:
  - AG-004
- id: RA-004
  concern: case-run と case-close の配布 references の様式
  responsibility: agentdev-workflow-case-run の委譲の参照文書 (references/delegation-and-result.md) と委譲プロンプトの参照文書 (references/subagent-protocol.md)、agentdev-workflow-case-close の配布 references に、配布対象外と判定する場合に Design の領域表で原本の領域と配置先を確認すること (領域表の検査対象の領域に属するファイルを配布対象とし、対象外と記載された領域と領域表に現れない領域のファイルを配布対象外とすること)、link profile は Case の merge 後に main の root を --root に指定して実行した結果だけを採ること、merge 前の worktree での実行は無効実行として記録すること、adapter-failure (検査対象 0 件を含む) を Case の違反として記録せず root と配置を確認して再実行すること、検査対象 0 件に解決された実行を clean 扱いにしないことを記載する。配布物には concrete ID と docs/ のパスを書かない。subagent-protocol.md の worktree のジャンクション投影の配置先の列挙 (.opencode/skills/agentdev-*、.opencode/commands/agentdev/) を、配布依存境界 Design の領域表への参照 (Design 名と節名) へ置き換える。
  ownership_hints:
  - src/common/skills/agentdev-workflow-case-run/references/delegation-and-result.md
  - src/common/skills/agentdev-workflow-case-run/references/subagent-protocol.md
  - src/common/skills/agentdev-workflow-case-close/references/docs-and-design-promotion.md
  intent: 導入形態別の物理到達性の列挙を Design の領域表に一元化し、配布 references から参照する。
  verification_refs:
  - TS-006
  source_items:
  - AG-007
- id: RA-005
  concern: 領域単位の突合試験
  responsibility: scripts/self/release/ に領域単位の突合試験を置く。先行例 (distribution-exclusion-consistency.test.ts) の手法に従う。領域表の検査対象の各行 (配布依存境界 Design の表から読む。転記はしない。表が読めない場合は試験を不合格とする) について、installer の配置列挙、checker の走査列挙、manifest がその領域を含むことを比較する。3 つの実装は互いを import せず、試験は結果を領域単位で比較する。失敗時の案内は Design の「配布テキスト成果物の対象モデル」節へ向ける。
  ownership_hints:
  - scripts/self/release/ (distribution-exclusion-consistency.test.ts が先行例)
  intent: installer の配置列挙、checker の走査列挙、manifest の母集団の不一致を検出する。
  verification_refs:
  - TS-008
  source_items:
  - AG-009
- id: RA-006
  concern: 公開入口の本文の是正
  responsibility: |-
    scripts/install.ps1、scripts/consumer/common.ps1、scripts/consumer/install-sync-common.ps1、scripts/consumer/distribution-exclusion.ps1 を対象に、checker の既定の設定で gate を 4 ファイルへ適用した結果の failures 136 件 (内訳は install.ps1 97、common.ps1 9、install-sync-common.ps1 30、distribution-exclusion.ps1 0。producer metadata 1 件を含む) と errors 4 件 (注釈の中の、同設定では分類できない識別子。launcher の設定では failures 140 件、errors 0 件) を一般表現へ是正する。注釈の変更は動作に影響しない。利用者可視のメッセージに含まれる concrete ID も置き換え、当該メッセージを固定する試験があれば更新する。install.ps1 の機械工程 script 前提検査の検査入力にあるサンプルパス 2 行 (docs/designs/local/probe.md) は、入力検証が path の field の有無だけを確認するため、docs/ 配下ではないサンプルへ変える。機能値 1 件 (install.ps1 の機械工程 script 前提検査の検査入力にある REQ 行 ID の書式サンプル) は、実行時に同じ値を組み立てる template 式で書く (AG-012(6))。この行だけを変え、検査の例外は設けない。値と挙動が変わらないことは TS-011 で検証する。宣言の要件との対応だけを sidecar へ移す。scripts/consumer/common.ps1 の ADF-COVERS 宣言を traceability/installer-host-projection.yaml へ移し、implementation に scripts/consumer/common.ps1 を加える。installer の引数、それ以外の実行時の出力、配置の契約は変えない。
  ownership_hints:
  - scripts/install.ps1
  - scripts/consumer/ (common.ps1、install-sync-common.ps1、distribution-exclusion.ps1)
  - traceability/installer-host-projection.yaml (common.ps1 の ADF-COVERS 宣言の移し先)
  - traceability sidecar
  intent: 公開入口は manifest の必須の構成であり公開前検査の検出対象であるため、配布物の本文に concrete ID を残さない (REQ-029-010)。
  verification_refs:
  - TS-011
  source_items:
  - AG-012

# ============ レビュー指摘の処理 (review_dispositions) ============
# review_dispositions: 採否判断（covered / rejected 等）の記録。optional soft-contract
review_dispositions:
- id: RD-001
  source_ru: RU-0356
  source_item: 要件化の方向-1
  disposition: covered
  reason_code: acceptance_redefined
  reason: |-
    link profile の列挙範囲と source profile との母集団の整合を、Design の領域表と走査契約で確定した (AG-001、AG-002)。到達条件「修正後に main で exit 0」は正規の絶対パスでは現行の main で既に成立しているため、root の表記が違っても両 profile が終了コード 0 で違反 0 件という条件へ置き換えた (AG-003、AG-011、CR-001)。
  evidence:
    path: docs/designs/integrity/distribution-boundary.md
    section: 配布テキスト成果物の対象モデル
    checked_at_commit: null
  related_removed_items: []
- id: RD-002
  source_ru: RU-0356
  source_item: 要件化の方向-2
  disposition: covered
  reason_code: resolved_by_design
  reason: |-
    事前存在失敗は正規の絶対パスでは再現せず、root の表記に依存する除外の欠陥として扱った。領域表、root の正規化、adapter-failure で新規違反と区別する (AG-001、AG-003、CR-002)。
  evidence:
    path: docs/designs/integrity/distribution-boundary.md
    section: 最終 gate の契約
    checked_at_commit: null
  related_removed_items: []
- id: RD-003
  source_ru: RU-0356
  source_item: 要件化の方向-3
  disposition: covered
  reason_code: unified_rule
  reason: |-
    全ての原本領域で tests/ 配下を検査対象外とする規則として整理した。テスト規約は変えない (AG-001、AG-002、CR-003)。
  evidence:
    path: docs/designs/integrity/distribution-boundary.md
    section: 配布テキスト成果物の対象モデル
    checked_at_commit: null
  related_removed_items: []
- id: RD-004
  source_ru: RU-0356
  source_item: 要件化の方向-4
  disposition: covered
  reason_code: implementation_follows_declaration
  reason: |-
    source profile の列挙に src/senpi を加えることを確定した。checker 実行契約 Design の source profile は既に src/senpi を含む (AG-002、CR-004)。
  evidence:
    path: docs/designs/integrity/references/execution-profiles.md
    section: source profile
    checked_at_commit: null
  related_removed_items: []
- id: RD-005
  source_ru: RU-0356
  source_item: 要件化の方向-5
  disposition: covered
  reason_code: user_decision
  reason: |-
    tools/<name>/local/ にも規則を適用することを監督の回答 (2026-12-26) で確定した。試験を除く 7 ファイルの識別子 19 件と 8 ファイルの docs/designs/ のパス表記 23 行の是正と、checker の除外規則の廃止を要件化した (AG-004、CR-005)。通常の導入には含めない。
  evidence:
    path: docs/designs/integrity/distribution-boundary.md
    section: 配布テキスト成果物の対象モデル
    checked_at_commit: null
  related_removed_items: []
- id: RD-006
  source_ru: RU-0356
  source_item: 要件化の方向-6
  disposition: covered
  reason_code: user_decision
  reason: |-
    pre-push の前提を設計に明記し、フックと手順は変えないことを監督の回答 (2026-12-26) で確定した。一時 junction 手順の正規化と hook の worktree 対応は行わない (AG-008、AG-011、CR-006)。実測は RU-0357 の冒頭に引き継ぐ。
  evidence:
    path: docs/designs/integrity/local-verification-gates.md
    section: pre-push（scripts/git-hooks/pre-push）
    checked_at_commit: null
  related_removed_items: []
- id: RD-007
  source_ru: RU-0356
  source_item: 要件化の方向-7
  disposition: covered
  reason_code: single_source_in_design
  reason: |-
    領域表を Design が所有し、配布 references から Design 名と節名で参照する様式を要件化した (AG-001、AG-007、CR-007)。
  evidence:
    path: docs/designs/integrity/distribution-boundary.md
    section: 配布テキスト成果物の対象モデル
    checked_at_commit: null
  related_removed_items: []

# ============ 組立証拠 (assembly_evidence) ============
# assembly_evidence: 局所修正・追記の組立検査証拠（assemble-draft-section 0.3.0）。optional soft-contract
# ドラフト保存の前に assemble-draft-section.ts の既定実行（書込みなし）で生成し、1 操作 1 エントリで記録する
assembly_evidence:
# ACT-DESIGN-001 op 1/1 (配布テキスト成果物の対象モデルの節本文を置換)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## 配布テキスト成果物の対象モデル"
    start_line: 38
    end_line: 46
  execution_conditions:
    operation: replace
    old_text_sha256: 6f268730ab57d06a2c72818c73149f797e2675e85de332eaaa73a96178a67c7f
    new_text_sha256: 97b1ecafb1928cda1b02cad6faad6a46dfdc6e43d77e5cc02e2a43ea6a073811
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
    changed_lines_count: 23
    added: 23
    removed: 3
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-002 op 1/1 (候補抽出から決定までのパイプラインの節本文を置換)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## 候補抽出から決定までのパイプライン"
    start_line: 68
    end_line: 80
  execution_conditions:
    operation: replace
    old_text_sha256: 361a049781f6f886f848eef1b182f1ae325d2605854fecc40fa6eceb4f6f85bc
    new_text_sha256: 03f9efbcdca3c58106ce07a34a68661ba538ef84605c1cb9081fe9c2d361eb14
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-003 op 1/1 (projection の分離の節本文を置換)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## projection の分離"
    start_line: 111
    end_line: 130
  execution_conditions:
    operation: replace
    old_text_sha256: 835c4651c4557b9a085b74bbe8b1e57b4d6cd33fb0c7bc17af17caa63774e7ff
    new_text_sha256: 2075995f85d4b643daba6ca166b11e81b5398c2dcbf2da2e350b6f210808ab50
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-004 op 1/1 (最終 gate の契約の節へ adapter-failure の規定を追記)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## 最終 gate の契約"
    start_line: 131
    end_line: 144
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 9c9447d36b767bd9634642694ae13573aad2652c96e4e270812ba5e9ba53da05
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-005 op 1/1 (安定実装契約の節本文を置換)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## 安定実装契約"
    start_line: 153
    end_line: 164
  execution_conditions:
    operation: replace
    old_text_sha256: d2fb795025cc7ceda3a895d5f319fbbd1b50833ef74e5b5ad00b1f842c5a3b2d
    new_text_sha256: 83a68c88561adf5d0f1317b08a11a9d323b726d356984efb7be2b243778703d6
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
    removed: 1
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-006 op 1/1 (IR-059 の検知対象の節へ検査対象の母集団と adapter-failure の規定を追記)
- target_file: docs/designs/integrity/rules/IR-059-distribution-reference-boundary.md
  target_content_sha256: a8c9daaa0db2ab8441b0e72a44bc4349f3de57d34c5f2ae3edcab169584f2d65
  check_scope:
    heading: "## 検知対象"
    start_line: 33
    end_line: 38
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 6f72de585e76eb7e5f51c14f9a404b575b77799caf15aed2d2a27aca059488d5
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-007 op 1/1 (source profile の節本文を置換)
- target_file: docs/designs/integrity/references/execution-profiles.md
  target_content_sha256: 6a9ebb9d60201ff1d39555cd2184e194dde324c7c7aa4ab047e96b23ed54879c
  check_scope:
    heading: "### source profile"
    start_line: 54
    end_line: 62
  execution_conditions:
    operation: replace
    old_text_sha256: 8156659a0a38bb220c06fad5d47a8450e4c02d9dd9c0c6083b96ffd07b1bc6ed
    new_text_sha256: b30e00976d39bf7bc9f542eaa561151f31fc4b27fd7af00f112fd7504f938aa8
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
    removed: 2
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-008 op 1/1 (pre-push の節へ worktree 環境の前提を追記)
- target_file: docs/designs/integrity/local-verification-gates.md
  target_content_sha256: 6fe8ce05ecc8822c96cb7395046810a12faf7c12d16f7dc105a61b691484d709
  check_scope:
    heading: "## pre-push（scripts/git-hooks/pre-push）"
    start_line: 16
    end_line: 31
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: a2c2a365be55ffa4ae6e955f2341ef594a668258f3f5051ad8aefb19522388e7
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-009 op 1/1 (4 種のリポジトリ種別の節本文を置換)
- target_file: docs/designs/local/runtime-package-boundary.md
  target_content_sha256: 19617de3024fc9214384a4498d02a04981c001174d5ac127a416a71e0c18e9b6
  check_scope:
    heading: "## 4 種のリポジトリ種別（Repo Type）"
    start_line: 29
    end_line: 41
  execution_conditions:
    operation: replace
    old_text_sha256: 43422ea0ec0518b02e21a70c8fd019bd40b2f1f680e8e9edd7421e28df7acf08
    new_text_sha256: 37a8833782edb872d45066a5cdd8239be915c34f60482d12ba9293966376e87b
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-010 op 1/1 (本体リポジトリ（self-hosting）の節本文を置換)
- target_file: docs/designs/local/runtime-package-boundary.md
  target_content_sha256: 19617de3024fc9214384a4498d02a04981c001174d5ac127a416a71e0c18e9b6
  check_scope:
    heading: "### 本体リポジトリ（self-hosting）"
    start_line: 44
    end_line: 58
  execution_conditions:
    operation: replace
    old_text_sha256: b9f99587bd74d5ed7216ebb8041d1df2bd2a9923087cfdb011d47882c1a48e9b
    new_text_sha256: 748617eaaadcacc5c4f06a7a94ac7e189f2cdcd91f5448875d65658f86f29b17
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
    changed_lines_count: 12
    added: 12
    removed: 11
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-011 op 1/1 (Consumer 種別の節本文を置換)
- target_file: docs/designs/local/runtime-package-boundary.md
  target_content_sha256: 19617de3024fc9214384a4498d02a04981c001174d5ac127a416a71e0c18e9b6
  check_scope:
    heading: "### Consumer 種別（導入済み・ローカル・ローカル版 link mode）"
    start_line: 59
    end_line: 66
  execution_conditions:
    operation: replace
    old_text_sha256: e08d82cfdb418fe29b62a517e36e631015188e50b01f6197d42ba8f8dca52511
    new_text_sha256: 831713af3a6b04351f3993d811cf8b009c959610d1940291fae71413c0d195ec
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-012 op 1/1 (節への操作)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## 公開前検査"
    start_line: 145
    end_line: 152
  execution_conditions:
    operation: replace
    old_text_sha256: b8c52d96b45752a6e4fef4c6f8566dbc89c6b6d6923b32f1001a1c44bf636a6b
    new_text_sha256: 4b83dedd0eb69ed43c4f4f4c8c52ebe2a3ce2b046a0c0828dea95e26134756eb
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-013 op 1/1 (節への操作)
- target_file: docs/designs/integrity/rules/IR-058-distribution-untracked-skill-reference.md
  target_content_sha256: 594414f4d15fc2071fd3c05237ff66c91f344f1d83a1ce6febc95caa57670b91
  check_scope:
    heading: "## 検査対象範囲（scope）"
    start_line: 41
    end_line: 48
  execution_conditions:
    operation: replace
    old_text_sha256: 306725ad4eb18e0b528497d3f9764ae89bfa16b5bd3cbfa310239d8bc4e9c363
    new_text_sha256: 0d5f95afc869043165c7c5209c301dfac80618a53360868b950650f88e018048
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
  executed_at: "2026-12-25T19:40:00.372Z"
# ACT-DESIGN-014 op 1/1 (節への操作)
- target_file: docs/designs/integrity/distribution-boundary.md
  target_content_sha256: 5c1f670b40b20475a7ee5afdc43860a83b92fbc67facd58876138098af02dd65
  check_scope:
    heading: "## 配布物本文の記述規則"
    start_line: 47
    end_line: 67
  execution_conditions:
    operation: append
    old_text_sha256: null
    new_text_sha256: 1ee7a90ece8624a51b8f4eb57a41b385778382717111431b505d7c9e166b106a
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
  executed_at: "2026-12-25T19:40:00.372Z"

# ============ 重要変更通知 (important_change_notices) ============
# important_change_notices: STEP-9 のドラフト保存より前に実行出力へ通知した重要変更の記録（通知日時、対象の ACT-ID、通知の要旨）
important_change_notices:
- notified_at: "2026-12-26T04:42:02+09:00"
  act_ids:
  - ACT-DESIGN-001
  - ACT-DESIGN-002
  - ACT-DESIGN-003
  - ACT-DESIGN-004
  - ACT-DESIGN-005
  - ACT-DESIGN-006
  - ACT-DESIGN-007
  - ACT-DESIGN-008
  - ACT-DESIGN-009
  - ACT-DESIGN-010
  - ACT-DESIGN-011
  - ACT-DESIGN-012
  - ACT-DESIGN-013
  - ACT-DESIGN-014
  summary: |
    既存の正規成果物への重要変更を通知した。Decision は新設せず、承認済みの Decision の記述は変更しない。REQ の操作はない。
    (1) 配布依存境界 Design の「配布テキスト成果物の対象モデル」節へ、配布物の判定基準 (導入の公開入口を含む) と領域表 (原本の領域、導入形態とエージェントの選択別の配置先、検査対象の別、到達するが配布物でない領域) を定め、installer の配置列挙、checker の走査列挙、公開前検査の監査期待値が領域表の検査対象の領域をすべて含む規則を加える (ACT-DESIGN-001)。検査対象の除外から tools/<name>/local/ を除く (Q1)。公開入口を配布物として領域表に加え、公開入口の実行依存である src/common/VERSION を含める (Q5)。
    (2) 同 Design の走査契約と projection の分離を更新する (ACT-DESIGN-002、ACT-DESIGN-003)。source profile は src/senpi、guards、公開入口を列挙し、全ての原本領域で tests/ 配下を検査対象外にする。link profile の列挙から配置対象外の旧配置を除き、link profile を本体リポジトリに限定する。root の表記と junction の参照先の実パスの表記によって検査対象と結果が変わらないことを定める。
    (3) 同 Design の「最終 gate の契約」節へ、原本の領域の外へ解決される junction、参照先のない junction、読めないディレクトリ、原本の領域の欠落を adapter-failure (終了コード 1) として違反と区別して報告することを加える (ACT-DESIGN-004)。「安定実装契約」節へ manifest の対象と配置写像の規則を加え、共有 module のパスを訂正する (ACT-DESIGN-005)。
    (4) IR-059 Design、checker 実行契約 Design、ローカル検証ゲート Design、runtime-package-boundary Design の記載を上記に合わせて更新する (ACT-DESIGN-006〜011)。
    (5) 同 Design の「公開前検査」節へ、検査対象の除外を領域表に合わせることと、adapter-failure の扱いを「最終 gate の契約」節に合わせることを加える (ACT-DESIGN-012)。
    (6) IR-058 Design の検査対象範囲から local 配下を除く記載を除く (ACT-DESIGN-013)。
    (7) 同 Design の「配布物本文の記述規則」節へ、機械工程 script 前提検査の REQ 行 ID の書式サンプルへの既存の規則の適用を記す (ACT-DESIGN-014)。一般の規則の新設、検査の例外、具体的な参照を隠す式は書かない。
    理由。checker の列挙、installer の列挙、manifest がそれぞれ独立に母集団を決めており、IR-059 の宣言する範囲と checker の列挙が一致せず、manifest は REQ-099-042 に不適合であったため。また、--root の表記が変わると除外の判定が効かなくなり、link profile が 1,025 件の失敗を返す欠陥があったため。公開入口は manifest と公開前検査の対象であるが checker の列挙と領域表になく、gate を公開入口へ適用すると checker の既定の設定で failures 136 件と errors 4 件、launcher の設定で failures 140 件があるため (launcher 本体は未実行であり、公開前検査の final モードが終了コード 4 となることはコード経路からの推論である)。src/common/VERSION は installer が実行時に読むが manifest に含まれず、REQ-050-011 に不適合であるため。公開入口の機械工程 script 前提検査の検査入力には REQ 行 ID の書式サンプル (機能値) があり、一般表現へは置き換えられないため、既存の規則の適用を Design に記したうえで template 式で書くため。
    想定される影響。checker の走査対象が広がり、今まで黙って 0 件または誤検出となっていた条件が adapter-failure として終了コード 1 で報告される。公開前検査は trust root の保護対象を変更するため、この変更を含む checkout から base の再設定を要する。link profile の結果は Case の merge 後に main の root で採る。
    確定内容。監督の回答 (2026-12-26) で Q1〜Q5 はすべて (a) となった。tools/<name>/local/ への規則の適用と識別子 19 件の是正 (通常の導入には含めない)。repo-agentdev-integrity と src/common/README.md は接続先から読めても配布対象外 (導入時に読む src/common/VERSION は対象)。pre-push は前提を設計に明記し、フックと手順は変えない (実測は RU-0357 の冒頭)。scripts/self/release/ への領域単位の突合試験の新設 (公開入口は checker と manifest の 2 者比較。実装は互いに依存させない)。公開入口 4 ファイルを含め、動作を変えずに failures 136 件と errors 4 件をこの変更で解消する。Q6 は監督の判断で (ア) (機能値 1 件は、Design に既存の規則の適用を記したうえで template 式で書く。利用者による追加の承認ではなく、Q5 (a) の方法の選択)。
    未確認・前提。worktree での pre-push の挙動は読取による判定であり、実測は RU-0357 の冒頭で実施する。subst ドライブとネットワークドライブでの root の正規化は未実測である。launcher 本体は未実行であり、公開前検査の final モードの終了コード 4 は launcher のコード経路からの推論である。gate を公開入口の 4 ファイルへ適用した実測 (checker の既定の設定で failures 136 件、errors 4 件。launcher の設定で failures 140 件、errors 0 件) は公開前検査を通しで実行した結果ではない。

# ============ 変更誘発境界リスク分析 (boundary_risk_analysis) ============
# boundary_risk_analysis: 変更誘発境界リスク分析（5観点境界）の確認記録。導出した case-specific risk は test_strategy へ投影する
boundary_risk_analysis:
  change_summary: 配布依存境界 Design へ配布物の判定基準と領域表を定め、checker の走査対象、root の正規化、adapter-failure を合わせて変更する。公開前検査の監査期待値を領域表へ合わせる。Local 実装と公開入口の concrete ID を一般表現へ是正する。公開入口の機械工程 script 前提検査の REQ 行 ID の書式サンプルは、Design に既存の規則の適用を記したうえで template 式で書く。領域単位の突合試験を置く。配布 references と Design の記載を現行配置へ合わせる。pre-push は Design に前提を明記するのみとする。
  observations:
  - viewpoint: dependency boundary
    crosses_boundary: true
    change: Design 6 文書 14 節を更新する。trust root の保護対象 (checker と manifest、公開入口) と copy 投影、Local 実装、case-run と case-close の配布 references (委譲プロンプトの参照文書を含む)、scripts/self/release/ の試験を変更する。
    risk: Design の領域表と checker、manifest、installer の列挙が食い違う。copy 投影への写し取りが漏れる。manifest の対象と配置写像の更新の一方が漏れて公開前検査が終了コード 2 で停止する。
    verification_refs:
    - TS-001
    - TS-004
    - TS-005
    - TS-008
  - viewpoint: client/server boundary
    crosses_boundary: false
    change: GitHub や外部サービスとの入出力の契約は変更しない。
    risk: なし。
    verification_refs: []
  - viewpoint: execution boundary
    crosses_boundary: true
    change: checker が adapter-failure を新たに報告する (原本の領域の外へ解決される junction、参照先のない junction、読めないディレクトリ、原本の領域の欠落)。link profile が本体リポジトリに限定される。pre-push の worktree 環境の前提が Design に明記される。
    risk: 今まで黙って 0 件または誤検出となっていた条件が adapter-failure となり、case-run と case-close の gate が停止する。呼出し側が adapter-failure を違反と誤認する。merge 前に worktree やジャンクション投影で実行した link profile の結果が PR の証拠として記録される。
    verification_refs:
    - TS-002
    - TS-006
    - TS-007
  - viewpoint: build/runtime boundary
    crosses_boundary: true
    change: checker の走査対象と manifest の source の対象が広がり、Stage A の走査範囲と manifest が変わる。trust root の保護対象を変更するため、公開前検査の base の再設定を要する。
    risk: ホスト接続領域の tests/ 配下の除外が統一されないまま manifest に領域を加えると、Stage A が tests/ 配下の検出で失敗する。写像のない path で manifest の構築が失敗する。公開入口と local 配下の是正より先に checker がこれらを列挙すると、checker の source profile が違反で停止する。
    verification_refs:
    - TS-001
    - TS-004
    - TS-009
  - viewpoint: environment propagation boundary
    crosses_boundary: true
    change: Windows 環境でドライブ文字とパス成分の大文字小文字、区切り文字、junction の参照先、読み取り権限を扱う。配布物の Markdown、YAML、PowerShell、TypeScript と Design を編集する。
    risk: 正規化の規則が OS ごとのパス形式の差で誤る。subst ドライブとネットワークドライブでは junction の参照先の実パスが root と一致せず、adapter-failure となる (未実測)。読めないディレクトリの fixture が環境のアクセス権に依存して不安定になる。公開入口の是正によって installer の動作が変わる。編集時に文字符号化と行末が壊れる。
    verification_refs:
    - TS-002
    - TS-003
    - TS-009
    - TS-011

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
    REQ の操作はない。Design 6 文書 14 節を更新するが、いずれも配布物の母集団モデルという単一の関心に収まる。公開入口の failures 136 件と errors 4 件 (launcher の設定では failures 140 件) の是正を含むため規模は大きいが、同じ母集団モデルの是正である。SPLIT 候補と評価しない。
  proposal: SPLIT の提示は不要。

# ============ CASE 分割ヒント (case_open_hints) ============
# case_open_hints: case-open 構成生成への参考情報（Issue 階層は case-open が決定する）
case_open_hints:
  epic_needed: true
  decomposition:
  - key: U1
    name: checker と manifest と配布依存境界 Design の母集団モデル
    includes:
    - 配布依存境界 Design の更新 (ACT-DESIGN-001〜005、ACT-DESIGN-012)、IR-059 Design と checker 実行契約 Design の更新 (ACT-DESIGN-006、ACT-DESIGN-007)、IR-058 Design の更新 (ACT-DESIGN-013)
    - checker の走査対象、root の正規化、adapter-failure、契約試験、README と CLI 冒頭の契約コメント、copy 投影 (RA-001)
    - manifest とその試験 (RA-002)
    depends_on:
    - U2
  - key: U2
    name: 配布物の本文の是正
    includes:
    - Local 実装の concrete ID の是正と sidecar (RA-003)
    - 公開入口の concrete ID の是正と sidecar (RA-006)、配布依存境界 Design の「配布物本文の記述規則」節への既存の規則の適用の追記 (ACT-DESIGN-014)
    depends_on: []
  - key: U3
    name: 領域単位の突合試験
    includes:
    - scripts/self/release/ への突合試験の新設 (RA-005)
    depends_on:
    - U1
  - key: U4
    name: 配布 references と Design の記載の現行化
    includes:
    - case-run と case-close の配布 references (RA-004)
    - ローカル検証ゲート Design と runtime-package-boundary Design の更新 (ACT-DESIGN-008〜011)
    depends_on:
    - U1
  wave_hints:
  - U2 を U1 より先に完了させる。U1 は checker と IR-076〜078 の共有コアから local 配下の除外を除き、checker の source profile に公開入口を加えるため、是正より先に実行すると検出が残る。
  - U1 は trust root の保護対象を変更する。公開前検査はこの変更を含む checkout から README の手順で実施する。RA-001 と RA-002 は同じ変更単位で行う (source の対象の prefix と配置写像、tests/ 配下の除外の統一)。
  - RA-001 は copy 投影 (.opencode 配下の同一ファイル) も同じ変更単位で変更する。
  - U2 の公開入口の是正 (RA-006) は trust root の保護対象 (scripts/install.ps1 と scripts/consumer/ 配下) を変更する。
  - U2 と U3 と U4 は変更するファイルが重ならない。
  - QG-4 reference (qg-4-final-acceptance.md) の worktree 環境での checker 実行の fallback は RU-0357 との編集協調対象であり、この変更では変えない。
  - QG-4 のフル suite は全体の最後に実行する。
```

# summary

<!-- 【任意】 人間可読サマリー。
後続工程の原本としては扱われない。
 処理の原本は上記 # draft-data YAML ブロックである。
 検討経緯や採用しない方針は処理対象として残さない。 -->

RU-0356 の要件ドラフト。配布依存境界 Design の「配布テキスト成果物の対象モデル」節へ、配布物の判定基準 (導入の公開入口を含む) と領域表 (原本の領域、導入形態とエージェントの選択別の配置先、検査対象の別、到達するが配布物でない領域) を定める。installer の配置列挙、checker の走査列挙、公開前検査の監査期待値は、それぞれが領域表の検査対象の領域をすべて含み、一致することを領域単位の突合試験で確かめる。

checker は source profile に src/senpi、guards、公開入口を加え、全ての原本領域で tests/ 配下を検査対象外にする。link profile の列挙から配置対象外の旧配置を除き、本体リポジトリに限定する。--root の表記と junction の参照先の実パスの表記によって検査対象と結果が変わらないようにする。原本の領域の外へ解決される junction、参照先のない junction、読めないディレクトリ、原本の領域の欠落を adapter-failure として違反と区別して報告する。出典の link profile の 1,025 件は、正規の絶対パスを指定した現行の main では再現せず、root の表記が変わったときに除外の判定が効かなくなる欠陥として扱う。

Local 実装 (tools/<name>/local/) と公開入口 (scripts/install.ps1 とその実行依存) を配布物本文の記述規則の適用対象とし、既存の concrete ID を一般表現へ是正する。導入先に物理的に存在するが配布物でない領域を領域表に記載する。公開前検査の監査期待値にホスト接続領域と guards を加え、配置写像を現行配置へ更新する。pre-push は hook と正規 push 手順を変えず、検証ゲート Design に worktree 環境の前提を明記する。link profile の結果は Case の merge 後に main の root で実行したものだけを採る。case-run の委譲プロンプトの参照文書に残る旧配置の列挙を領域表への参照へ置き換える。

Design は 6 文書 14 節を更新する。REQ と Decision は新設せず、承認済みの Decision の記述は変更しない。全体接続の狭窄化、IR-047 が対象とする src/opencode-local/ の参照と未追跡の残骸、RU-0357 が所有する IR-016 と IR-068 の実装と文書、worktree の手順、pre-push hook の文言、QG-4 reference と artifact-contracts.md の旧配置の記載は対象外とする。
