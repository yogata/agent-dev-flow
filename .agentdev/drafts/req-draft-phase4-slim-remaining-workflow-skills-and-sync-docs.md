---
draft_type: req_draft
topic_slug: phase4-slim-remaining-workflow-skills-and-sync-docs
status: draft
created_at: "2026-12-12T03:03:59.809+09:00"
source_rus:
  - RU-0345
---


# draft-data

```yaml
work_type: maintenance

scale: large

summary: |
  Phase 4 として、残存重量 4 Workflow Skill（inspect-docs、req-define、backlog-auto、learning-promote）の references/ を論理的な単位へ統合し、統合由来の重複と一般論を除き、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）と連番による機械的な分割ファイルを 0 件にし、`docs/` またはその配下のパス文字列を例外なく 0 件とし、`docs` の語で場所を特定する言及も 0 件とする。適用プロジェクトの文書の各領域の場所は、その領域の配置を宣言する既存のスキルへの名レベル参照で特定する。文書ルートは要件ファイル管理 Capability Skill（`agentdev-req-file-manager`）が宣言する要件領域の親ディレクトリ、プロジェクト知識領域は文書ルート直下の `knowledge` ディレクトリとし、その位置は backlog-auto の SKILL.md の公開知識節の本文に 1 文で書く。知識の所有・承認・探索・保存・診断範囲は変えない。必須規範と安全境界を欠落なく保持し、Markdown ファイル数を基線 89 から合計 32 以下に整理する。構造規則は workflow-skill-model Design の既存の節へ反映し、backlog-auto が工程を委譲・接続する inspect-docs、req-define、learning-promote がプロジェクト知識の保存先を特定するためだけに backlog-auto の公開知識節を名レベルで参照する 3 本の参照を、実行の循環ではないと同じ Design の「依存方向」節へ個別に記し（一般的な除外は設けない）、traceability、テスト、Design 側の引用を同じ変更で同期する。新規の Decision は不要である。
  【事前通知の記録】本 draft の保存より前に、重要変更（REQ-125 への 4 行追記、workflow-skill-model Design の既存の節への構造規則の追記）について、変更の理由・内容・想定影響と、確定している事項と利用者の判断待ちの事項（CR-001）を利用者への実行出力へ通知した（2026-12-12）。通知は承認ではない。その後、CR-001 は監督判断により確定した（対象 4 スキルの `docs/` のパス文字列を例外なく 0 件とし、場所は文書ルートの規則で特定する。CR-001）。この確定に新しい利用者回答はない。確定した内容は通知済みの変更の範囲内で、知識の所有・承認・探索・保存・診断範囲は変わらない。規則 (3) により加わる参照（inspect-docs、req-define、learning-promote から backlog-auto の公開知識節への名レベル参照）については、この 3 本の参照が実行の循環ではないことを同じ Design の「依存方向」節へ個別に記すことを監督判断により確定した（一般的な除外は設けない。AG-010 (5)。通知済みの Design の既存の節への構造規則の追記の範囲内である）。

auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []

agreed_items:
  - id: AG-001
    content: |
      対象 4 スキル（agentdev-workflow-inspect-docs、agentdev-workflow-req-define、agentdev-workflow-backlog-auto、agentdev-workflow-learning-promote）の配下には、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）、`docs/` またはその配下のパス文字列、連番による機械的な本文の分割ファイルを置かないこと。`docs/` のパス文字列については例外を設けないこと。適用プロジェクトの文書の各領域の場所は、配布物だけを読んだ実行者がその領域の配置を宣言する既存のスキルへの名レベル参照で特定できること。`docs` の語で配置先・走査範囲・探索範囲を特定する言及を置かないこと（診断名・コマンド名・work_type 名など、場所の特定ではない名称は除く）。パス文字列を分割したり `docs` の語で書き替えたりして 0 件に見せないこと
  - id: AG-002
    content: |
      対象 4 スキルの配布物は、統合由来の同一規則の重複記述を単一化し、反復する規則は単一原本への名レベル参照で示し、世の中の標準仕様・公式ガイドまたはモデルが既に保持する一般論の再記述を置かず、ADF 固有の契約と境界の差分のみを記述すること。
  - id: AG-003
    content: |
      対象 4 スキルの縮小にあたり、必須規範、禁止事項、停止条件、HITL 承認境界、各 Gate の Gate レベルの合否基準、および取り込み・昇格経路の昇格の入口フィルタ（Anti-Bloat Gate）を欠落なく保持すること。
  - id: AG-004
    content: |
      対象 4 スキルの配下にある Markdown ファイル（SKILL.md、references/ 配下、scripts/ 配下と tests/ 配下のものを含む）について、指定基線（89 ファイル）から合計 32 ファイル以下になるまで整理すること。
  - id: AG-005
    content: |
      inspect-docs、req-define、backlog-auto、learning-promote の 4 Workflow Skill の配下には、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）、`docs/` またはその配下のパス文字列、連番による機械的な本文の分割ファイルを置かない。Design の規範が必要な場合は配布物の側で完結した本文として書き、Design の文書名・節名・パスには依存しない。4 Workflow Skill は適用プロジェクトの文書の各領域の場所をパス文字列で書かず、次の配置規則で特定する。(1) 要件・Decision・Design の各領域の保存先の正は各ファイル管理 Capability Skill（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`agentdev-design-file-manager`）が持ち、4 Workflow Skill はこれを名レベル参照で受ける。(2) 文書ルートは、`agentdev-req-file-manager` が公開契約で宣言している要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとする。これは、同スキルの保存手順が更新対象とする文書ハブ（同スキルの CREATE / APPEND / UPDATE の定義表ではドキュメントハブ）の親ディレクトリと同じである。ルートの判定に実ファイル探索を使わず、宣言された既定位置を使う。文書ルート配下を診断・探索の対象とするときも同じ定義を使う。文書ルートの定義を各スキルが書く場合は `agentdev-req-file-manager` の宣言への名レベル参照の形で書き、同一規則の重複には数えない。(3) プロジェクト知識領域は文書ルート直下の `knowledge` ディレクトリとする。その配置と保存の契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」が持ち、領域の位置と文書ルートの定義は backlog-auto の SKILL.md のこの節の本文に 1 文で書き、backlog-auto の references/ 配下とほかの節には書かない。ほかのスキルは、プロジェクト知識の保存先を特定するために契約を名前で参照する。(4) 文書ハブは `agentdev-req-file-manager` が SKILL.md とそこから辿れる資料で更新対象として挙げるものを指し、履歴記録領域（Report）は `agentdev-traceability` が SKILL.md とそこから辿れる資料で走査対象から除外する領域として定めるものを指す。4 Workflow Skill がこれらを参照するときは所有スキルの名前と領域名で参照し、資料のパスには依存しない。この配置規則はファイル管理スキルおよび公開知識節の配置契約を再利用して現行の配置を再宣言せずに正確に指定するものであり、知識の所有・承認・探索・保存・診断範囲を変えない。単に文字列を対象 4 スキルの外へ移す変更をしない。パス文字列を分割したり `docs` の語で書き替えたりして 0 件に見せない。

      Design 参照の行き先は次で選ぶ。実行に必須の規範（必須規範、禁止事項、停止条件、HITL 承認境界、Gate レベルの合否基準、取り込み・昇格経路の昇格の入口フィルタ〔Anti-Bloat Gate〕）は、Design が供給されるかどうかによらず同じ挙動になるよう配布物の側で完結した本文として書く。出所の注記や補足説明は削除するか、その言及を除いても配布物だけで実行に必要な規範が失われない範囲で概念名による参照として残す。同一の Design 節を複数の Workflow Skill が参照している規範は、各スキルが各自に取り込まず、所有箇所を 1 つ決めて他は名レベル参照にする。所有箇所は対象 4 スキルの公開知識節に置き、対象 4 スキルの外に所有箇所が要る場合は利用者判断とする。

      4 Workflow Skill の references/ は論理的な単位に統合し、統合由来の同一規則の重複を単一化し、一般知識の再記述を置かない。SKILL.md が現在持つ禁止事項・停止条件・HITL 承認境界・Gate レベルの合否基準と、取り込み・昇格経路の昇格の入口フィルタ（Anti-Bloat Gate）を欠落なく保持し、references/ にある項目は SKILL.md か references/ のいずれかに保持する。公開知識節の節名は名レベル参照の識別子であるため、統合に伴う節の改名は公開契約の変更として扱う。節名に `docs/` のパス文字列を含む節は REQ-125-027 の対象であるため、節名からパス文字列を除いて改名し、参照元を同じ変更で付け替える。現時点で該当するのは backlog-auto の 4 見出し（SKILL.md の「docs/knowledge/ 知識文書保存と backlog 自体の処置（backlog-review）」節と、references/learning-outcome-routing.md の見出し「docs/knowledge/ 知識文書保存と backlog 自体の処置（backlog-review）」、「docs/knowledge/ 直接保存の手順」、「docs/knowledge/ 以外の知識」）で、これらの節名を名前で参照しているのは backlog-auto の内部に限る。Markdown ファイル数の目標は一回限りの到達目標であり、行数・バイト数の上限と恒久的なゲートは設けない。
  - id: AG-006
    content: |
      対象 4 スキルのファイル構成の変更に伴い、次を同じ変更のなかで同期する。(1) traceability の sidecar: 対象 4 スキルの 4 ファイルと、references のパスを参照する `traceability/context-budget.yaml`、`traceability/distribution-concrete-id-provenance.yaml`、`traceability/japanese-prose-correction.yaml`、`traceability/req-124-corpus-renewal.yaml`。統合や改名で消えたパスは統合先へ付け替え、参照の欠落を残さない。共有 sidecar は自分のスキルに由来するエントリだけを変更する。(2) 対象 4 スキルのファイル名・本文・節名を固定する既存のテストの期待値（`src/common/skills/agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts` など。対象 4 スキルのパスと文言を検索して洗出す）。テストは削除やスキップをせず期待値を更新する。この更新はファイル構成の変更に伴う同期であり、すでに縮小を終えたスキルの再整理ではない。(3) Design 側から対象 4 スキルの references と公開節名への参照。完全パスによる引用は `docs/designs/commands/inspect-docs/references/perspective-registry.md`、`docs/designs/commands/req-define/references/agentdev-req-analysis.md`、`docs/designs/foundations/references/concrete-abstraction.md` の 3 ファイルにある。`references/<ファイル名>.md` の形の言及と節名による名レベル参照は `docs/designs/` から検索して洗出す。引用しているスキルの変更と同じ PR で付け替える。対象 4 スキルの references の節名を配布物の別のファイル（command、他の skill）やリポジトリ内の参照元（例: `.agentdev/README.md` が参照する backlog-auto の「set-state 永続化契約」節）が参照している箇所も `docs/designs/` の外から検索して洗出し、節名を維持するか同じ PR で付け替える。`docs/designs/commands/req-define/references/req-impact-determination.md` にある、実在しない節名と廃止済みの投影先の記述は、既存の引用の誤りとして同じ変更で訂正する。(4) 投影と manifest: 対象 4 スキルの入口投影は `.agents/skills/` の junction であり、`skill-projection-manifest.yaml` はスキル名の一覧であってスキル内のファイルの統合では変わらない。再生成や投影の操作は行わず、`scripts/self-sync.ps1 -Mode check` と autogen freshness の検査で鮮度を確認する。req-define の SKILL.md にある、配布物に存在しない投影先（`.opencode/skills/agentdev-*`）を指す要件定義テンプレート（`agentdev-req-file-manager` の `templates/doc_requirement.md`）への参照は、対象の整理に伴うリンク修正として、同じ変更で配布物の実在位置（`.agents/skills/agentdev-req-file-manager/templates/doc_requirement.md`）を指す参照へ修正する。投影モデルは変えない。(5) REQ-125-027 〜 030 の分の Design ヘッダの ADF-COVERS(design) 宣言と `traceability/policy.yaml` の検証対応の任意維持登録（REQ-125-024 〜 026 と同じ書式）。これらは Definition Package の構成要素として設計PRで反映し、子 Issue では編集しない。REQ-125-027 〜 030 の implementation 対応は Definition 段階では登録せず、実装を行った子が自分の sidecar に実装と同じ変更で登録する。(6) `.agentdev/extensions/skills/*.yaml` の `when:` が対象 4 スキルの語彙を参照している場合、統合後の概念名・節名と一致することを読み取りで確認する。構造規則は既存の workflow-skill-model Design の節へ追記し、`docs/designs/skills/` に新しい Design は作らない。
  - id: AG-007
    content: |
      次の受入検査をすべて満たす。(1) 対象 4 スキルの SKILL.md の frontmatter が `Bun.YAML.parse` でオブジェクトとして解析でき、`name` がディレクトリ名と一致する。(2) 対象 4 スキルから張られた相対リンクと、配布物の別のファイル（command、他の skill）やリポジトリ内の参照元（`docs/designs/`、`.agentdev/README.md` など）から対象 4 スキルの公開節名への名レベル参照が解決できる。他から参照される公開知識節の節名（例: req-define の「要件分析の公開知識節（公開知識節）」、backlog-auto の「バックログレビュー統合知識（公開知識節）」）は改名せず、それ以外の参照元がある節は節名を維持するか同じ PR で付け替える。パス文字列を含む節名の改名は AG-005 に従う。learning-promote と inspect-docs の description の soft guard のトリガー項（単独起動（対応する /agentdev/* コマンド経由で利用すること））と、backlog-auto、inspect-docs、learning-promote の SKILL.md にある `agentdev-project-extensions` の読込行を維持する。(3) `scripts/self-sync.ps1 -Mode check` が差分なしで終了する。(4) pre-push と同等の 3 検査（`check_autogen_freshness.ts`、repo-agentdev-integrity の `cli.ts` による全量整合性検査、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`）がすべて終了コード 0 で通過する。(5) `lint_skills.ts` が検証不通過 0 件・Warning 0 件で終了する（300 行を超える references の目次、description の予算、soft guard を含む）。(6) 統合後の本文で、req-define の既存 REQ ファイルの列挙とプロジェクト知識の参照、inspect-docs の診断範囲の指定、backlog-review の保存先の解決を、Epic の最終受入で 1 回ずつ実際に実行して確認する（それぞれ、既存 REQ 一覧の取得とプロジェクト知識領域からの関連知識の読取り、診断対象として指定した文書群の認識、知識候補の処置案にプロジェクト知識領域の保存先を解決して示すことができること。保存の実行自体は利用者承認境界であるため実行確認の証拠に含めない）。併せて、req-define の限定探索範囲と参照残存確認の検索範囲を、置き換え後の本文だけから解決し、置き換え前と同じ範囲になることを確認する。これらの確認は一時的な複製環境または書込みなしのドライランで行い、実環境の `.agentdev/` とプロジェクト知識領域に成果物や変更を残さない。恒久テストにはしない。(7) 文書ルートの規則が配布物だけの情報で一意に成立することを、配布物（`src/common/` 配下）だけを与えた新しいセッションの検証者が、`agentdev-req-file-manager` と `agentdev-traceability` の SKILL.md およびそこから辿れる資料と、backlog-auto の公開知識節だけを読み、要件領域・文書ハブ・履歴記録領域・プロジェクト知識領域の既定位置を求めることで確認する。文書ハブもプロジェクト知識領域も置かない空の作業環境で行う。要件領域と文書ハブのそれぞれの宣言された既定位置から親ディレクトリを求めて両者が一致すること、その直下の `knowledge` ディレクトリが backlog-auto の SKILL.md の公開知識節に書かれた位置と一致すること、計算に実ファイル探索を使わないことを確認する。併せて、`agentdev-req-file-manager` が backlog-auto の公開知識節・内部工程を参照していないことを確認する。基線（2026-12-11、実装変更前）は self-sync check が差分なし、autogen freshness の更新要否 0 件、全量整合性検査が OK 23・NG 0・Warning 0、テストが 1102 pass・0 fail、lint_skills が検証不通過 0・Warning 0 である。
  - id: AG-008
    content: |
      実行の約束は次のとおりである。(1) 正規の req-define から case-auto（case-open、case-ready、case-run、case-close）までの範囲は利用者が事前承認済みであり、検証合格後に確認を待たずに統合（merge）まで進めてよい。`main` と `origin/main` の同期は自律的に行ってよい。(2) 子 Issue はスキルごとに 1 件とし、上限は 10 件、独立した作業は並列に実行する。(3) 4 スキル合計の Markdown ファイル数 32 以下は Epic の最終受入でのみ評価し、子 Issue や Wave の完了条件には置かない。(4) DEC-080 決定1（構造による維持）と Phase 3b の教訓（RU-0345）に沿い、バイト数の上限を要件や完了条件に置かず、バイト数は実測の報告として扱う。削減の目安は 30〜50% であり、目安は完了条件にしない。(5) 新規の恒久テストは作らず、構成の検証は test_strategy で担保する。既存のテストは期待値の更新はできるが、削除やスキップはしない。(6) 公開リリース、バージョン更新、タグ作成、GitHub Release の公開は行わない。(7) 既存の traceability の欠落（missing-implementation 43 件、missing-verification 68 件）は増加させない。新規 4 行の設計の対応は Design ヘッダの ADF-COVERS(design) 宣言で解消し、実装の対応は実装を行った子が sidecar へ登録して解消する。`traceability/policy.yaml` の任意維持登録は検証軸に限り、Definition Package として設計PRで反映する。(8) 相対リンクの修正、引用の訂正、self-sync の適用、未追跡の残骸の削除、監視の再接続は自律的に行ってよい。サーバーの再起動は監督へ依頼する。(9) 対象外の発見は intake の inbox へ置き、この Case の範囲を広げない。`docs/reports/` 配下の過去レポート、accepted な Decision の歴史言及、過去に削除されたファイル名への歴史上の言及は検出対象外である。(10) 停止するのは、HITL 承認境界に達したとき、Anti-Bloat Gate の原則と Delta-Only、配布物ゼロ汚染、QG の合否契約の実質的な緩和が必要なとき、重大な矛盾を検出したとき、自律回復不能の異常停止のときに限る。確認を待つべき事項を承認済みとして扱わない。(11) 可逆で合意から導ける軽微な判断は自律的に実行し、判断と根拠を最終受入記録にまとめる。
  - id: AG-009
    content: |
      Epic の最終受入の記録に、削減前後の実測値を次の区別で残す。(1) 件数とバイト数: Markdown と全ファイルの別、4 スキルの合計とスキル別。基線は Markdown が 89 ファイル 631,922 B（inspect-docs 25・189,258 B、req-define 26・177,905 B、backlog-auto 22・150,953 B、learning-promote 16・113,806 B）、全ファイルが 109 ファイル 731,971 B（同順に 25・189,258 B、37・238,450 B、31・190,457 B、16・113,806 B）。バイト数は削減率を 30〜50% の目安と比べ、下回る場合は理由を添える（合否には使わない）。README の件数は分けて示す。(2) 空参照と連番分割の件数: `Design[「『]`（`Design「` と `Design『`）、`Design（extension`（`Design（extension 経由）` の件数を分ける）、Design 名指し、`docs/`（削減後は 0 件。削減前の内訳はプロジェクト知識領域 141、要件領域 14、Decision 領域 10、Design 領域 8〔ADF 自身の特定の Design 文書を指すもの 4 を含む〕、文書ルート 12、文書ハブ 2、履歴記録領域 3、work_type 推論の発話語の並記 `docs/chore` 1（work_type 名は `docs_chore`）。置き換えた行の行き先の内訳を併記する）、`docs` の語による場所の特定（`inspect-docs`、`docs-check`、`docs_chore` の一部を除く裸の `docs` の出現のうち、許容する名称〔TS-001 (g) の 7 種〕を除いた件数。削減後は 0 件）、連番による機械的な分割ファイル。基線（Markdown の出現回数）は順に 42、24（うち 21）、200、191（うち知識領域 141。`docs/` を含む行は 147 行で、知識領域のみの行 101 行、それ以外 46 行）、107（うち許容する名称 76）、0。`Design` の総出現は 514 である。非 Markdown の該当はコメント 3 行。(3) self-sync check、pre-push 相当 3 検査、lint_skills の結果。
  - id: AG-010
    content: |
      Decision 判断の結果: 新規の Decision は作らず、既存の Decision も変更しない。適用基準: 仕様変更のみで技術的選択を含まないものは Decision にしない（Decision 禁止ゲート）。本変更は DEC-080 が決定した構造（削除可能性と入口統制）の実行であり、統制の新設も削除もしない。根拠事実: (1) 対象 4 スキルで Design 参照を禁じることは、generic や template の参照を許容する REQ-029-004 と矛盾しない。禁止の対象は producer 内部への依存（REQ-029-001、REQ-029-003、REQ-029-005）である。対象 4 スキルから `docs/` のパス文字列を除くのは、依存を禁じるためではなく、配置が既存の所有者（3 つのファイル管理 Capability Skill と backlog-auto の公開知識節）によって名レベル参照で足りるためである（CR-001）。(2) バイト数の上限を置かないことは DEC-080 決定1 と Phase 3b の教訓に沿う。(3) 知識保存契約の所有先を変えないことは DEC-081 決定2 と REQ-056-009 を維持する。(4) 要件・Decision・Design の保存先の正は 3 つのファイル管理 Capability Skill のままであり、投影モデル（multi-host-canonical-model Design、IR-068）も変えない。(5) 文書ルートを `agentdev-req-file-manager` の宣言から定める規則は、配置を所有するスキルの宣言を名レベルで受ける方式を文書ルートとプロジェクト知識領域へ広げたものである。知識保存契約の所有先（DEC-081 決定2）、プロジェクト知識領域の配置（REQ-056-001）、Project Extension を所有先としないこと（REQ-056-009）を変えない。参照の向きは、配置規則 (1)(2)(4) では Workflow Skill から Capability Skill、(3) では Workflow Skill から backlog-auto の公開知識節への名レベル参照であり、いずれも workflow-skill-model Design「依存方向」節と DEC-081 決定3 の許容する向きである（参照元は参照先の名前と用途のみを知り、節の内部構造に依存しない）。(3) により req-define、inspect-docs、learning-promote から backlog-auto の公開知識節への参照が加わり、backlog-auto からこの 3 スキルへの既存の参照との相互参照になる。この 3 本の参照は、プロジェクト知識の保存先を特定するためだけの読み取りであり、再起動や再委譲を起こさない。この 3 本の参照が実行の循環ではないことを、同じ変更で同 Design「依存方向」節へ個別に記す（ACT-DESIGN-002）。一般的な除外は設けず、ほかの往復参照の扱いと検査は変えない。公開知識節は制御構造を持たず（DEC-081 決定1）、参照契約（DEC-081 決定3）と循環依存の禁止および既存の除外は変わらないため、ここでも Decision は不要である。Decision が必要になるのは、知識保存契約の所有先を新設・変更する場合、配布依存境界の検査パターンを拡張する場合、既存のテストや統制を削除する場合、投影モデルを変える場合である。その場合は実装を進めず利用者判断を求める。

artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: append
    target: docs/requirements/REQ-125.md
    target_area: 要件
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004", "AG-005"]
    content: |
      | REQ-125-027 | 要求入口・バックログ駆動・診断の 4 スキル（agentdev-workflow-inspect-docs、agentdev-workflow-req-define、agentdev-workflow-backlog-auto、agentdev-workflow-learning-promote）の配下には、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）、`docs/` またはその配下のパス文字列、連番による機械的な本文の分割ファイルを置かないこと。適用プロジェクトの文書の各領域の場所は、その領域の配置を宣言する既存のスキルへの名レベル参照で特定できること。対象 4 スキルは、文書ルートを要件ファイル管理 Capability Skill（agentdev-req-file-manager）が宣言する要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとして、プロジェクト知識領域をその直下の `knowledge` ディレクトリとして一意に特定できること（知識領域の配置と保存契約の正は REQ-056 が定める）。パス文字列を分割したり `docs` の語で書き替えたりして 0 件に見せないこと | TS-001, TS-003, TS-007 |
      | REQ-125-028 | 要求入口・バックログ駆動・診断の 4 スキルの配布物は、統合由来の同一規則の重複記述を単一化し、反復する規則は単一原本への名レベル参照で示し、世の中の標準仕様・公式ガイドまたはモデルが既に保持する一般論の再記述を置かず、ADF 固有の契約と境界の差分のみを記述すること | TS-002 |
      | REQ-125-029 | 要求入口・バックログ駆動・診断の 4 スキルの縮小にあたり、必須規範、禁止事項、停止条件、HITL 承認境界、各 Gate の Gate レベルの合否基準、および取り込み・昇格経路の昇格の入口フィルタ（Anti-Bloat Gate）を欠落なく保持すること | TS-003 |
      | REQ-125-030 | 要求入口・バックログ駆動・診断の 4 スキルの配下にある Markdown ファイル（SKILL.md、references/ 配下、scripts/ 配下と tests/ 配下のものを含む）について、指定基線（89 ファイル）から合計 32 ファイル以下になるまで整理すること | TS-004 |
  - id: ACT-DESIGN-001
    artifact: design
    operation: append
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: 実行時 SKILL 本文と条件付き参照
    source_items: ["AG-005"]
    content: |
      inspect-docs、req-define、backlog-auto、learning-promote の 4 Workflow Skill の配下には、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）、`docs/` またはその配下のパス文字列、連番による機械的な本文の分割ファイルを置かない（REQ-125-027）。Design の規範が必要な場合は配布物の側で完結した本文として書き、Design の文書名・節名・パスには依存しない。4 Workflow Skill は適用プロジェクトの文書の各領域の場所をパス文字列で書かず、次の配置規則で特定する。(1) 要件・Decision・Design の各領域の保存先の正は各ファイル管理 Capability Skill（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`agentdev-design-file-manager`）が持ち、4 Workflow Skill はこれを名レベル参照で受ける。(2) 文書ルートは、`agentdev-req-file-manager` が公開契約で宣言している要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとする。これは、同スキルの保存手順が更新対象とする文書ハブ（同スキルの CREATE / APPEND / UPDATE の定義表ではドキュメントハブ）の親ディレクトリと同じである。ルートの判定に実ファイル探索を使わず、宣言された既定位置を使う。文書ルート配下を診断・探索の対象とするときも同じ定義を使う。文書ルートの定義を各スキルが書く場合は `agentdev-req-file-manager` の宣言への名レベル参照の形で書き、同一規則の重複には数えない。(3) プロジェクト知識領域は文書ルート直下の `knowledge` ディレクトリとする。その配置と保存の契約の正は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」が持ち、領域の位置と文書ルートの定義は backlog-auto の SKILL.md のこの節の本文に 1 文で書き、backlog-auto の references/ 配下とほかの節には書かない。ほかのスキルは、プロジェクト知識の保存先を特定するために契約を名前で参照する。(4) 文書ハブは `agentdev-req-file-manager` が SKILL.md とそこから辿れる資料で更新対象として挙げるものを指し、履歴記録領域（Report）は `agentdev-traceability` が SKILL.md とそこから辿れる資料で走査対象から除外する領域として定めるものを指す。4 Workflow Skill がこれらを参照するときは所有スキルの名前と領域名で参照し、資料のパスには依存しない。配置の特定はファイル管理スキルおよび公開知識節の配置契約を再利用して行い、パス文字列を分割したり `docs` の語で書き替えたりして 0 件に見せない。

      Design 参照の行き先は次で選ぶ。実行に必須の規範（必須規範、禁止事項、停止条件、HITL 承認境界、Gate レベルの合否基準、取り込み・昇格経路の昇格の入口フィルタ〔Anti-Bloat Gate〕）は、Design が供給されるかどうかによらず同じ挙動になるよう配布物の側で完結した本文として書く。出所の注記や補足説明は削除するか、その言及を除いても配布物だけで実行に必要な規範が失われない範囲で概念名による参照として残す。同一の Design 節を複数の Workflow Skill が参照している規範は、各スキルが各自に取り込まず、所有箇所を 1 つ決めて他は名レベル参照にする。所有箇所は対象 4 スキルの公開知識節に置き、対象 4 スキルの外に所有箇所が要る場合は利用者判断とする。

      4 Workflow Skill の references/ は論理的な単位に統合し、統合由来の同一規則の重複を単一化し、一般知識の再記述を置かない（REQ-125-028）。SKILL.md が現在持つ禁止事項・停止条件・HITL 承認境界・Gate レベルの合否基準と、取り込み・昇格経路の昇格の入口フィルタ（Anti-Bloat Gate）を欠落なく保持し、references/ にある項目は SKILL.md か references/ のいずれかに保持する（REQ-125-029）。公開知識節の節名は名レベル参照の識別子であるため、統合に伴う節の改名は公開契約の変更として扱う（「反復規則の共通参照化と参照形式（B2-1・B2-2）」節）。節名にも `docs/` のパス文字列を含めない（REQ-125-027）。Markdown ファイル数の目標は一回限りの到達目標であり、行数・バイト数の上限と恒久的なゲートは設けない（REQ-125-015、REQ-125-030）。
  - id: ACT-DESIGN-002
    artifact: design
    operation: append
    target: docs/designs/workflows/workflow-skill-model.md
    target_design:
      operation: update
      domain: workflows
      slug: workflow-skill-model
    target_area: 依存方向
    source_items: ["AG-005", "AG-010"]
    content: |
      backlog-auto が工程を委譲・接続する inspect-docs、req-define、learning-promote から backlog-auto の公開知識節へ、プロジェクト知識の保存先を特定するためだけに置く名レベル参照は、実行の循環ではない。この参照はスキルごとに 1 本、計 3 本とし、同じ目的の言及はまとめて数える。参照は読み取りのみで、再起動や再委譲を起こさない。この 3 本以外の Workflow Skill 間の往復参照には、循環依存の禁止とこの節の除外の規定が適用される。

conflict_resolutions:
  - id: CR-001
    conflict: |
      監督指示と RU-0345 は、対象 4 スキル内の `docs/` パス文字列を 0 件とすることを求めている（RU-0345 の対象 1 は「配布先に存在しない `Design「…」節`・`docs/` パス等の空参照を 0 件へ」と表記している）。一方で、4 スキル内の `docs/` の Markdown 出現 194 件のうち 141 件は適用プロジェクトのプロジェクト知識領域（`docs/knowledge/`、`docs/knowledge/**`、`docs/knowledge/README.md`）を指し、50 件は適用プロジェクトのその他の文書領域へのパスか文書ルートの指定である（要件領域 14、Decision 領域 10、Design 領域 8、文書ルート 12、文書ハブ `docs/INDEX.md` 2、履歴記録領域 `docs/reports/` 3、work_type 推論の発話語の並記 `docs/chore` 1。Design 領域の 8 件のうち 4 件は ADF 自身の特定の Design 文書を指し、`docs/designs/<foundations/durable-state-and-recovery>.md` を指すものが 3 件、`responsibilities/custom-tool-contracts.md` を指すものが 1 件で、いずれも配布先に存在しない）。残る 3 件は `inspect-docs/` の部分文字列である。REQ-056-002 はプロジェクト知識を利用する判断処理がこの領域を正規知識領域として認識することを求め、REQ-056-004 と REQ-038-005 は backlog-review が知識候補をこの領域へ保存することを求めている。REQ-029-001、REQ-029-004、REQ-029-005 は、producer 内部への依存と consumer で解決できる依存を区別している。知識領域の場所を 4 スキルの外へ置くには知識保存契約の所有先の変更を要し、DEC-081 決定2 と REQ-056-009 のもとでは実現できない。
    resolution: |
      【監督判断により確定】新しい利用者回答はない。利用者の元の依頼（RU-0345 の対象 1 と要件化の方向）が対象 4 スキルの `docs/` パス文字列を 0 件とすることを求めているため、例外を設けず、配置を次の一意な配置規則で特定する。(1) 文書ルートは、`agentdev-req-file-manager` が公開契約で宣言している要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリ、すなわち同スキルの保存手順が定める文書ハブ（同スキルの CREATE / APPEND / UPDATE の定義表ではドキュメントハブ。AG-005 (2)）の親ディレクトリとする。ルートの判定に実ファイル探索を使わず、宣言された既定位置を使う。(2) backlog-auto は引き続き知識の配置と保存の契約を所有し、プロジェクト知識領域を「文書ルートの直下の `knowledge` ディレクトリ」として一か所で明記する（SKILL.md の同節の本文に 1 文。AG-005 (3)）。ほかのスキルは、プロジェクト知識の保存先を特定するために必要に応じて契約を名前で参照する。文書ルートを使う診断も同じ定義を使う。(3) 単に文字列を対象外へ移す変更、新スキル、新設定、新しい永続テストは行わない。この規則はファイル管理スキルの配置契約を再利用し、現行の配置を再宣言せずに正確に指定する。知識の所有・承認・探索・保存・診断範囲は変わらず、見かけ上の 0 件のための文字の分割ではない。監督は `agentdev-req-file-manager` の `references/save-procedure.md`「インデックス、ハブ更新」節から文書ハブの宣言を特定し、その親から文書ルートと知識領域を計算した。文書ハブも知識領域も存在しない空の作業フォルダーで、従来と同じ `docs` と `docs/knowledge` が一意に定まった。inspect-docs と req-define は既に同じファイル管理スキルを参照しており、同スキルの SKILL.md に backlog-auto への参照はない。`references/save-procedure.md` の 2 箇所には inspect-docs workflow の起動元を示す注記（backlog-auto stage 1 駆動）があるが、backlog-auto が提供する契約への依存ではない。正規の依存方向と fresh consumer で成立することは TS-007 (7) で確認する。置き換えの行き先は、要件・Decision・Design の各領域は 3 つのファイル管理 Capability Skill が宣言する配置への名レベル参照、文書ルートとその配下は (1) の文書ルート、文書ハブと履歴記録領域はその配置を定めるスキルへの名レベル参照とし、work_type 推論の発話語の並記 `docs/chore` の 1 件は `chore=docs_chore` へ書き換え、ADF 自身の Design 文書を指す 4 件は CR-004 の規則に従う。この確定により知識保存契約の所有先と Decision 判断（AG-010）は変わらない。

      実装上の補足: 規則 (3) の参照は Workflow Skill から backlog-auto の公開知識節への名レベル参照であり、backlog-auto から req-define、inspect-docs、learning-promote への既存の参照との相互参照になる。【監督判断により確定】backlog-auto が既に工程を委譲・接続するこの 3 スキルが、プロジェクト知識の保存先を特定するためだけに backlog-auto の公開知識節を名前で参照する 3 本の参照を、実行の循環ではないと同じ変更で workflow-skill-model Design「依存方向」節へ個別に記す（AG-010 (5)、ACT-DESIGN-002）。バックリンク（3 スキルから backlog-auto の公開知識節への参照）は読み取りのみで、再起動・再委譲を起こさない。一般的な除外は追加せず、ほかの往復参照の扱いと検査は変えない。これは監督による範囲の限定であり、新しい利用者回答ではない。
  - id: CR-002
    conflict: |
      RU-0345 の受入条件は Markdown の基線を 88 ファイルとしている（内訳は inspect-docs 25、req-define 25、backlog-auto 22、learning-promote 16）。基準コミット 5a82ea33e 相当の作業ツリーの実測は、スキル配下のすべての Markdown で 89 ファイル（inspect-docs 25、req-define 26、backlog-auto 22、learning-promote 16）であり、SKILL.md と references/ 配下に限ると 87 ファイルである。89 と 87 の差の 2 ファイルは req-define/scripts/README.md と backlog-auto/tests/fixtures/applied-projects/README.md であり、88 はいずれの集計にも一致しない。
    resolution: |
      監督が実測した 89 ファイルを採用し、集計範囲を「スキル配下のすべての Markdown ファイル」として要件行に明記した。32 ファイル以下という目標はこの 89 を基準に置かれている。前例（REQ-125-024、REQ-125-026）は SKILL.md と references/ 配下に限って数えており、同じ範囲では基線は 87 ファイルである。実行時に読まない README を件数に含めることは、README の削除や SKILL.md への取り込みの誘因になるため、最終受入の記録では README の件数を分けて示す。
  - id: CR-003
    conflict: |
      RU-0345 の受入条件 2 は、ファイル数の目標に加えて、各スキルの削減前後の実測バイト数を最終受入記録に残すことと、必須規範などの維持を同じ条件に含めている。要件行には振る舞い、制約、状態のみを書き、評価の時点や記録の手順は混ぜない（agentdev-authoring Design「command の構成基準」）。バイト数の上限を要件に置かないことは DEC-080 決定1 と Phase 3b の教訓（RU-0345）に沿う。
    resolution: |
      要件行には状態のみを置く: ファイル数の目標（REQ-125-030）と規範の保持（REQ-125-029）。評価を Epic の最終受入に限ること、実測値の記録、バイト数の上限を置かないことは、合意項目（AG-008、AG-009）と test_strategy（TS-004、TS-009）に置いた。
  - id: CR-004
    conflict: |
      監督指示が 0 件の対象として挙げているのは Design の参照文言（`Design「…」`、`Design『…』`、括弧なしの Design 名指し）である。Design 名だけを禁じると、同じ参照が要件名や Decision 名による文言へ書き換えられるだけで、配布物に存在しない文書への依存が残る。
    resolution: |
      既存行 REQ-125-025 と同じ語「配布物に存在しない文書や節への参照文言」を使い、文書種別と書式を問わないとした（REQ-125-027）。Design 名・要件名・Decision 名の区別なく、配布物に存在しない文書や節を読ませる参照を除く。境界は削除テストで決める。その言及を除いても配布物だけで実行に必要な規範が失われない場合は概念名による参照へ替えて残し（文書名・ID・パスは書かない）、失う場合は配布物の側で完結した本文へ書き換える（AG-005）。機械的な検索条件は TS-001 に示す。
  - id: CR-005
    conflict: |
      REQ-125 への 4 行の追加により要件行数が 24 行から 28 行になる。委譲結果、セッション境界、スキル本文、検査表示という関心と、skill、command、script、検査という成果物種別の混在のシグナルがある（SPLIT 予兆）。
    resolution: |
      APPEND を継続する。4 行はいずれもコンテキスト消費の構造改善という同一の目的の下位の手段であり、Phase 1 〜 3b も同じ REQ への行の追加で進んでいて、RU-0345 はこの系列の完結を位置付けている。無関係な関心の混在はなく、28 行は分割を要する規模ではない。
  - id: CR-006
    conflict: |
      RU-0345 は同期対象として `skill-projection-manifest.yaml` の再生成と `.opencode/skills/` への投影を挙げている。現行の投影モデルでは、対象 4 スキルの入口投影は `.agents/skills/agentdev-*` の junction であり、`.opencode/skills/agentdev-*` は配置対象外である。manifest はスキル名の一覧で、スキルの追加・削除・改名に自動追随し、スキル内のファイルの統合では変わらない。
    resolution: |
      再生成と投影の操作は行わず、`scripts/self-sync.ps1 -Mode check` と autogen freshness の検査で鮮度を確認する（AG-006 (4)）。【監督判断により確定】req-define の SKILL.md にある、配布物に存在しない投影先（`.opencode/skills/agentdev-*`）を指す要件定義テンプレートへの参照は、現行の投影モデルのもとで配布物に存在しない位置（入口投影は `.agents/skills/` 配下）を指すため、対象の整理に伴うリンク修正として同じ変更で修正する（AG-006 (4)）。投影モデルは変えない。RU-0345 の挙げる文言は現行の投影モデルと違うため、投影モデル（multi-host-canonical-model Design、IR-068）を変えない範囲で検査に読み替えた。

operation_units:
  - ou_id: OU-001
    source_ru: RU-0345
    target_req: REQ-125
    operation: append
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
  - ou_id: OU-002
    source_ru: RU-0345
    target_design: docs/designs/workflows/workflow-skill-model.md
    operation: append
    scale: standard
    depends_on: []
    recommended_order: 2
    issue_policy: single
result: {}

test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      対象は `src/common/skills/` の対象 4 スキル配下のテキストファイル（Markdown、TypeScript、JSON、YAML。ロックファイルと依存パッケージのディレクトリを除く）とする。`.agents/skills/` は同一物の junction であり、`.opencode/skills/` はリポジトリ固有の複製なので対象外とする。Epic の最終受入で 4 スキル合計を判定する。計測は UTF-8 で読んだテキストを Bun または Node の正規表現エンジンで行う（既定の rg は後読み・先読みを扱えない）。(a) 固定文字列 `Design「` と `Design『`（正規表現 `Design[「『]` と同じ）。(b) 正規表現 `Design（extension`。(c) Design 名指し: 正規表現 [A-Za-z0-9_\-./<>`)\]]\s?Design(?![「『（]) に一致する語（英字、数字、アンダースコア、ハイフン、ピリオド、スラッシュ、`<`、`>`、`)`、`]`、バッククォートのいずれか、または間に 1 文字の空白を挟んだそれらの直後に `Design` が現れ、`Design` の直後が `「` `『` `（` のいずれでもないもの）。(d) 正規表現 (?<![\w-])docs/ に一致する出現（ルートのみの `docs/` を含み、`inspect-docs/` の部分文字列は含まない）。(e) 連番による機械的な本文の分割ファイル（ファイル名の末尾がハイフンと数字列であるものと、通し番号だけが異なる一連のファイル）。(f) 分割形: `docs` の後に空白・バッククォート・引用符・括弧類が 0 文字以上続き、直後に `/` が現れる出現（正規表現 (?<![\w-])docs[\s`"'()（）]*\/ 。`docs/` の直接形を含む）。(g) `docs` の語による場所の特定: `inspect-docs`、`docs-check`、`docs_chore` の一部を除く裸の `docs` の出現（正規表現 (?<![\w-])docs(?![\w/-]) ）のうち、許容する名称〔「docs 横断診断」「docs 横断の意味診断」「docs と配布物」「targeted docs guard」「docs 検証手順」「test docs」「canonical docs」〕を除いた件数。(h) 対象 4 スキル以外の `src/common/` 配下の NUL バイトを含まない全ファイル（依存パッケージのディレクトリと `.git` を除く。測定に使ったコマンドを最終受入記録に残す）における (d) と同じ正規表現の一致数を、この Case の実装開始時点と最終受入時点で比較する。加えて、読み取りで、残った `Design` の出現箇所、要件名・Decision 名・producer 内部のパス（`src/common/` 配下など）によって配布物に存在しない文書や節を指す文言、`docs` の語を場所の特定に使う残りの言及、置き換えた各行の行き先を確認する。(c) は `Design` の直前が日本語の場合に掛からない（例: 横断契約Design）。`Design` の後に空白と名前が続く形と、日本語に続く `Design` は読み取り確認の対象とする。
    pass_criteria: |
      (a) (b) (c) (d) (e) (f) (g) が 0 件であること。文書種別を並べて書く場合は「・」で区切り、(c) に掛からない形にする。(d) と (f) は、ルートのみの `docs/` と分割形を含めて 0 件であること。(g) の残数が 0 件であること。許容する名称は verification に列挙した 7 種のみとし、名称に範囲を補う語（全体・配下・すべて）を付けないこと。req-define の `references/session-context-detection.md` の `docs/chore` は work_type 推論の発話語の並記でありパスではないが (d) に一致するため、`chore=docs_chore` へ書き換えて 0 件とする（work_type 名 `docs_chore` が文書の作業であることを示す。パス文字列の分割ではない）。読み取りで、置き換えた各行の行き先が次のいずれかであること。(i) 要件・Decision・Design の各領域は、その領域の配置を宣言するファイル管理 Capability Skill（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`agentdev-design-file-manager`）への名レベル参照。(ii) 文書ルートとその配下は、文書ルート（`agentdev-req-file-manager` が宣言する要件領域〔REQ ファイルの保存先ディレクトリ〕の親ディレクトリ）。(iii) プロジェクト知識領域は概念名と、backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」への名レベル参照。プロジェクト知識領域の位置を書く文は、backlog-auto の全 Markdown ファイルのうち SKILL.md の公開知識節「バックログレビュー統合知識（公開知識節）」の本文に 1 文だけであること（位置を書く文とは、ディレクトリ名 `knowledge` または「文書ルート直下」を含む文を指す。references/ 配下には置かない。文書ルートの定義はこの 1 文に含める）。(iv) 文書ハブと履歴記録領域は、その配置を定めるスキル（`agentdev-req-file-manager`、`agentdev-traceability`）への名レベル参照。`agentdev-traceability` を肯定文で書くのは req-define に限る。backlog-auto（references/ 直下を含む）と inspect-docs の SKILL.md には書かない（既存テストが `agentdev-traceability` を含む行に「利用しない」を要求する）。(v) ADF 自身の Design 文書を指していた参照は、CR-004 の規則による配布物の側で完結した本文または概念名による参照。配布物に存在しない文書や節を参照する文言が 0 件であること。`docs` の語で配置先・走査範囲・探索範囲を特定する言及が 0 件であること。概念名による参照は、その言及を除いても配布物だけで実行に必要な規範が失われないときにだけ残せること。(h) は増加していないこと。増加がある場合は増加分を出現箇所ごとに列挙し、対象 4 スキルの本文に由来する移動でないことを確認して合格とする。配置を宣言する所有スキル（3 ファイル管理 Capability Skill と `agentdev-traceability`）に差分がないこと。基線は実装開始時点で実測して記録する。削減前後の件数と行き先の内訳は最終受入記録へ残す。基線（Markdown の出現回数）は (a) 42、(b) 24（うち `Design（extension 経由）` 21）、(c) 200（うち `REQ/ Design` のような文書種別の列挙 75）、(d) 191（うち知識領域 141。`docs/` を含む行は 147 行で、知識領域のみの行 101 行、それ以外 46 行）、(e) 0、(f) 191、(g) 107（うち許容する名称 76）。非 Markdown の該当はコメント 3 行。
    on_failure: |
      fix-and-reverify。検出箇所を配布物の側で完結した本文、または配置を宣言する Capability Skill や公開知識節への名レベル参照に置き換えて再検索する。文字列を対象 4 スキルの外へ移さない。既存の検査パターンの拡張や新規の恒久テストは作らない（統制の変更になり、case-auto の停止理由）。
  - id: TS-002
    target_item: AG-002
    verification: |
      各スキルの統合前後の対応表（旧 references ファイルと新たな格納先、Design 参照の行き先〔本文へ取り込み、所有箇所への名レベル参照、概念名による参照、削除〕、`docs/` のパス文字列と `docs` の語による場所の特定の行き先〔AG-005 の配置規則 (1) 〜 (4)、本文へ取り込み、概念名による参照、削除、名称・キーワードの表記修正〕）を PR 本文に示し、統合後の全文を読み取り、(a) 同一規則の重複定義、(b) 反復規則の複製（単一原本への名レベル参照で置換できるもの）、(c) 世の中の標準仕様・公式ガイド・モデルが既に保持する一般論の再記述と、それを説明するための冗長な実例、の有無を確認する。
    pass_criteria: |
      (a) (b) (c) が 0 件であること。各規則の原本が 1 箇所に存在し、他は名レベル参照であること。対応表の全行に行き先があり、削除した内容のうち ADF 固有の契約・境界に該当するものは行き先で保持されていること。対応表の Design 参照の行は、縮小前の検索で名指しされた Design 文書・節の全体を網羅すること。実行に必須の規範（参照先の節が HITL 承認境界・停止条件・昇格の入口フィルタ・自動昇格対象の判断基準を持つ行を含む）は所有箇所で本文へ取り込まれ、他のスキルは所有箇所への名レベル参照であること。4 スキルをまたぐ同一規則の重複が 0 件であること（Epic の最終受入で判定する）。「文書ルート（`agentdev-req-file-manager` が宣言する要件領域の親ディレクトリ）」の参照語の反復は、同一規則の重複に数えないこと。同一の Design 節を複数のスキルが参照していた規範は、所有箇所が 1 つで、他は名レベル参照であること。
    on_failure: |
      fix-and-reverify。重複または一般論を特定して単一化し、対応表と読み取り確認をやり直す。
  - id: TS-003
    target_item: AG-003
    verification: |
      各スキルについて、縮小前に必須規範・禁止事項・停止条件・HITL 承認境界・各 Gate の Gate レベルの合否基準・昇格の入口フィルタ（Anti-Bloat Gate。learning-promote にのみ存在する）を一覧として抽出し、縮小後に各項目が SKILL.md または references/ のどこに保持されているかを対比表にする。Design 参照の除去がこれらの項目を欠落させていないことを同じ対比表で確認する。Design 参照によってのみ配達されていた必須規範（配布物の本文にはない停止条件や HITL 承認境界の判断基準、例えば learning-promote と inspect-docs の引き上げ条件と確定権限 3 分類、inspect-docs の自動 promote 対象カテゴリと対象外基準、req-define の auto_ready 抑止条件を含む）は、TS-002 の対応表の網羅性確認と突合したうえで、本文へ取り込み（または所有箇所への名レベル参照）とされたものを縮小前の一覧に加える。
    pass_criteria: |
      対比表の全項目に保持先があり、喪失が 0 件であること。縮小前に SKILL.md にあった上記の必須規範は SKILL.md に保持すること（references/ にあった項目は SKILL.md か references/ のいずれかに保持すればよい）。
    on_failure: |
      fix-and-reverify。喪失した項目を元の文言または同等の意味で復元し、対比表を作り直す。
  - id: TS-004
    target_item: AG-004
    verification: |
      対象 4 スキルのディレクトリ配下にある拡張子 .md のファイルをすべて数える（SKILL.md、references/ 配下、scripts/ 配下と tests/ 配下の README を含む。依存パッケージのディレクトリを除く）。Epic の最終受入時に 4 スキルの合計を判定する。
    pass_criteria: |
      合計が 32 ファイル以下であること（基線: 89 ファイル = inspect-docs 25、req-define 26、backlog-auto 22、learning-promote 16。参考: SKILL.md と references/ 配下に限ると基線は 87）。配分の目安は各スキル 5〜8 ファイル前後であり、判定は 4 スキルの合計のみで行う。同種の既存例は、すでに縮小を終えた 7 スキルが references 2〜7 ファイル、Markdown 合計 4〜9 ファイルである。個別の子 Issue や Wave の完了条件には使わない。
    on_failure: |
      fix-and-reverify。Epic の最終受入で未達なら、いずれかの子 Issue に残存ファイルを論理的な単位へ統合する作業を追記して再計測する。
  - id: TS-005
    target_item: AG-005
    verification: |
      `docs/designs/workflows/workflow-skill-model.md` の「実行時 SKILL 本文と条件付き参照」節と「依存方向」節を読み、agentdev-traceability の coverage で REQ-125-027 〜 030 の design 対応を確認する。
    pass_criteria: |
      「実行時 SKILL 本文と条件付き参照」節に対象 4 Workflow Skill の構造規則（空参照・`docs/` 配下のパス文字列・連番分割の禁止、適用プロジェクトの文書の各領域の配置規則（要件・Decision・Design の保存先の正、文書ルートの定義、プロジェクト知識領域の位置とその記載箇所を含む）、`docs/` のパス文字列を含まない節名、Design 参照の行き先の選択規則、references/ の統合、SKILL.md と references/ の保持規則、共通規範の所有箇所、ファイル数目標の扱い）が過不足なくあること。「依存方向」節に、backlog-auto が工程を委譲・接続する inspect-docs、req-define、learning-promote がプロジェクト知識の保存先を特定するためだけに backlog-auto の公開知識節を名レベルで参照する 3 本の参照が実行の循環ではないこと、参照が読み取りのみで再起動や再委譲を起こさないことがあること。この 3 本以外の往復参照に適用される一般的な除外を設ける文がないこと。REQ-125-027 〜 030 の design 対応が同じ Design で確認できること。Design ヘッダの ADF-COVERS(design) 宣言が REQ-125-027 〜 030 を含むこと。
    on_failure: |
      fix-and-reverify。節の本文を AG-005 に合わせ、Design ヘッダの ADF-COVERS(design) 宣言を修正して再確認する。
  - id: TS-006
    target_item: AG-006
    verification: |
      agentdev-traceability の check を実行する。sidecar（対象 4 スキルの 4 ファイルと、`traceability/context-budget.yaml`、`traceability/distribution-concrete-id-provenance.yaml`、`traceability/japanese-prose-correction.yaml`、`traceability/req-124-corpus-renewal.yaml`）が参照する references と scripts のパスがすべて実在することを確認する。対象 4 スキルのファイル名・本文・節名を固定する既存テストを検索して洗出し（`src/common/skills/agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts` のほか、`traceability_workflow.test.ts`、`commands_e2e.test.ts` など）、期待値の更新後に実行する。`docs/designs/` から対象 4 スキルの references と公開節名への参照を検索して洗出し、参照先を確認する。req-define の SKILL.md の要件定義テンプレートへの参照が、エントリ投影（`.agents/skills/` 配下）の実在ファイルを指すことを確認する（junction が未伝播の作業環境では、入口投影の接続先である `src/common/skills/agentdev-req-file-manager/templates/doc_requirement.md` の実在で確認する）。
    pass_criteria: |
      policy-invalid 0 件、missing-design 0 件であること。missing-implementation と missing-verification が基準から増加していないこと（基準は基準コミット 5a82ea33e 時点の 43 件・68 件。内訳の確認: 統合による付け替えが済んでいること、新規 4 行分の design 対応は Definition PR の ADF-COVERS 宣言で、implementation 対応は各子が登録した sidecar で、verification 対応は要件行の検証列と `traceability/policy.yaml` の任意維持登録で解消されていること）。sidecar の参照パスの欠落 0 件。洗出したテストがすべて通過すること（期待値の更新は可、削除とスキップは不可）。Design 側の参照が統合後のファイル・節を指していること。req-define の SKILL.md の要件定義テンプレートへの参照が `.agents/skills/agentdev-req-file-manager/templates/doc_requirement.md` を指していること。
    on_failure: |
      fix-and-reverify。付け替えもれの sidecar のエントリ、期待値、引用を修正して再実行する。
  - id: TS-007
    target_item: AG-007
    verification: |
      (1) 対象 4 スキルの SKILL.md の frontmatter を `Bun.YAML.parse` で解析する。(2) 対象 4 スキルから張られた相対リンクの解決先を確認し、配布物の別のファイル（command、他の skill）やリポジトリ内の参照元（`docs/designs/`、`.agentdev/README.md` など）から対象 4 スキルの公開節名への名レベル参照で使われる節名が実在することを確認する。(3) `scripts/self-sync.ps1 -Mode check` を実行する。(4) pre-push と同等の 3 検査（`bun run .opencode/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts`、同 `cli.ts` による全量整合性検査、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`）を実行する。(5) `bun run .opencode/skills/repo-agentdev-integrity/scripts/lint_skills.ts --root .` を実行する。(6) 統合後の本文で、req-define の既存 REQ ファイルの列挙とプロジェクト知識の参照、inspect-docs の診断範囲の指定、backlog-review の保存先の解決を、一時的な複製環境または書込みなしのドライランで 1 回ずつ実際に実行する（実環境の `.agentdev/` とプロジェクト知識領域に成果物や変更を残さない）。併せて、req-define の限定探索範囲と参照残存確認の検索範囲を、置き換え後の本文だけから解決する。(7) 配布物（`src/common/` 配下）だけを与えた新しいセッションの検証者が、`agentdev-req-file-manager` と `agentdev-traceability` の SKILL.md およびそこから辿れる資料と、backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」だけを読み、要件領域・文書ハブ・履歴記録領域・プロジェクト知識領域の既定位置を求める。文書ハブもプロジェクト知識領域も置かない空の一時作業環境で行う。要件領域は `agentdev-req-file-manager` の SKILL.md「ファイル配置規約とバリデーション」が永続基準ファイルの配置先として宣言するディレクトリとして読む。文書ハブは、同スキルの資料のうちハブを名前に含む 2 つの箇所（保存手順の「インデックス、ハブ更新」節と、CREATE / APPEND / UPDATE の定義表の「ドキュメントハブ」の行）が同じファイルを挙げることを確かめて読み、それぞれの親ディレクトリを計算する。履歴記録領域は `agentdev-traceability` の SKILL.md から辿れる scripts/README が走査対象から除外する領域として宣言する位置として読む。計算した文書ルートの直下の `knowledge` ディレクトリと、backlog-auto の SKILL.md の公開知識節に書かれたプロジェクト知識領域の位置とを比べる。検証の基準値として、リポジトリの知識文書構造 checker（`src/common/skills/repo-agentdev-integrity/scripts/check_knowledge_docs.ts` の `KNOWLEDGE_DIR`）が検査対象とする既定位置と一致することを確かめる。これは検証のための照合であり、配布物の実行時参照にはしない。併せて、`agentdev-req-file-manager` の SKILL.md と references/ を読み、backlog-auto の公開知識節・内部工程への参照がないことを確認する。
    pass_criteria: |
      (1) 4 件ともオブジェクトとして解析でき、`name` がディレクトリ名と一致すること。(2) 未解決の相対リンクと、実在しない節名への参照が 0 件であること。learning-promote と inspect-docs の description に soft guard のトリガー項があること。backlog-auto、inspect-docs、learning-promote の SKILL.md に `agentdev-project-extensions` の読込行があること。(3) 差分なしで終了コード 0。(4) 3 検査とも終了コード 0（全量整合性検査の NG 0 件・Warning 0 件、テストの fail 0 件を含む）。(5) 検証不通過 0 件・Warning 0 件。(6) req-define は既存 REQ 一覧を取得し、プロジェクト知識領域から関連知識を読めること。inspect-docs は診断対象として指定した文書群を認識すること。backlog-review は知識候補の処置案にプロジェクト知識領域の保存先を解決して示せること（保存の実行自体は利用者承認境界であるため、実行確認の証拠に含めない）。req-define の限定探索範囲と参照残存確認の検索範囲が、置き換え後の本文だけから解決でき、置き換え前と同じ範囲であること。(7) 検証者が要件領域・文書ハブ・履歴記録領域・プロジェクト知識領域の既定位置を、SKILL.md とそこから辿れる資料だけから求められること。文書ハブは 2 つの箇所で同じファイルとして挙げられていること。要件領域と文書ハブの 2 つの宣言から求めた親ディレクトリが一致すること。その直下の `knowledge` ディレクトリが、backlog-auto の SKILL.md の公開知識節に書かれた位置と一致すること。プロジェクト知識領域の位置を書く文が、backlog-auto の全 Markdown ファイルのうち SKILL.md の公開知識節「バックログレビュー統合知識（公開知識節）」の本文に 1 文だけであること（位置を書く文とは、ディレクトリ名 `knowledge` または「文書ルート直下」を含む文を指す。references/ 配下には置かない。文書ルートの定義はこの 1 文に含める）。計算に使うのが宣言された既定位置のみで、実ファイル探索を使わないこと。checker の既定位置（`docs/knowledge`）と一致すること。参照の向きが次であること。配置規則 (1)(2)(4) の参照先は Capability Skill（`agentdev-req-file-manager`、`agentdev-traceability`）、(3) の参照先は backlog-auto の公開知識節であること。req-define、inspect-docs、learning-promote の本文が節の名前と用途だけを書き、backlog-auto の references/ のファイル名・節名を書いていないこと。`agentdev-req-file-manager` の SKILL.md と references/ に backlog-auto の公開知識節・内部工程への参照がないこと。Design「依存方向」節に、req-define、inspect-docs、learning-promote から backlog-auto の公開知識節への 3 本の参照が、プロジェクト知識の保存先を特定するためだけの読み取りで再起動や再委譲を起こさないこと、およびこの 3 本の参照が実行の循環ではないことが個別に明記されていること。循環依存の禁止と既存の 2 つの除外の文言が変わっていないこと。`references/save-procedure.md` にある inspect-docs workflow の起動元を示す注記は、backlog-auto の契約への参照には当たらない。基線は 2026-12-11 の実装変更前の時点で、(3) 差分なし、(4) autogen freshness の更新要否 0 件、全量整合性検査 OK 23・NG 0、テスト 1102 pass・0 fail、(5) 検証不通過 0・Warning 0。
    on_failure: |
      fix-and-reverify。frontmatter、リンク、節名、投影を修正して再実行する。
  - id: TS-008
    target_item: AG-008
    verification: |
      Root Case（Epic）と子 Issue の本文を実行の約束と照合する。
    pass_criteria: |
      子 Issue がスキルごとに 1 件（計 4 件）で、上限 10 件以内であること。4 スキル合計のファイル数は Epic の完了条件のみにあり、子 Issue や Wave の完了条件にないこと。`traceability/policy.yaml` の編集が子 Issue に割り当てられていないこと。新規の恒久テストを設けないこと、バイト数の上限を完了条件に置かないこと、公開リリース・バージョン更新・タグ作成・GitHub Release の公開を行わないことが実行契約に明記されていること。
    on_failure: |
      fix-and-reverify。Issue 本文を約束に合わせて修正する。
  - id: TS-009
    target_item: AG-009
    verification: |
      Epic の最終受入の記録（完了報告またはコメント）を確認する。
    pass_criteria: |
      削減前後の件数とバイト数が、Markdown と全ファイルの別、4 スキルの合計とスキル別で記録されていること。バイト数の削減率が 30〜50% の目安と比べられる形で記録され、下回る場合は理由があること（合否には使わない）。空参照（`Design[「『]`、`Design（extension`、Design 名指し、`docs/`〔削減後は 0 件。削減前の内訳と行き先の内訳〕、`docs` の語による場所の特定）と連番による機械的な分割ファイルの件数が削減前後で記録されていること。基線（AG-009）との差が分かること。
    on_failure: |
      fix-and-reverify。計測して記録を補う。
  - id: TS-010
    target_item: AG-010
    verification: |
      変更の前後で、対象 4 スキルの配下、traceability、検査パターンの定義を比較する。(1) 変更差分に含まれるテストファイルの削除と、`test.skip`、`describe.skip`、`it.skip`、`test.todo`、`test.only` の追加の有無を検索する。(2) 配布依存境界の検査パターンの定義（`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution-boundary-patterns.ts`、同ディレクトリの `check_distribution_boundary.ts`、`src/common/skills/repo-agentdev-integrity/rules/ir-059.ts`）に差分がないことを確認する。あわせて、3 ファイル管理 Capability Skill（`agentdev-req-file-manager`、`agentdev-decision-file-manager`、`agentdev-design-file-manager`）と `agentdev-traceability` に差分がないことを確認する。(3) `docs/decisions/DEC-081.md` と `docs/requirements/REQ-056.md` に差分がないことを確認する。
    pass_criteria: |
      (1) テストの削除 0 件、skip・todo・only の追加 0 件であること（期待値の更新は除く。既存の skip は基線として扱う）。(2) 検査パターンの定義に差分がないこと。3 ファイル管理 Capability Skill と `agentdev-traceability` に差分がないこと。(3) 両ファイルに差分がないこと。これらは Decision が不要であるという判断の前提である。
    on_failure: |
      fix-and-reverify。既存の統制を削除する変更は case-auto の停止理由であり、実装を戻したうえで利用者判断を求める。判断の前提が変わった場合は新規 Decision の要否を利用者に問う。

realization_actions:
  - id: RA-001
    concern: 対象 4 スキルの references/ の統合と本文の要点化
    responsibility: |
      各 Workflow Skill が自分の配下の本文を所有する。記述の基準は agentdev-authoring Design「skill 記述基準（層1〜3）」と workflow-skill-model Design「実行時 SKILL 本文と条件付き参照」「反復規則の共通参照化と参照形式」が正として持つ。
    ownership_hints:
      - src/common/skills/agentdev-workflow-inspect-docs/
      - src/common/skills/agentdev-workflow-req-define/
      - src/common/skills/agentdev-workflow-backlog-auto/
      - src/common/skills/agentdev-workflow-learning-promote/
    intent: |
      通常経路が SKILL.md 単体で完結する構造を保ち、references/ を論理的な単位へ統合する。重複は単一化し、一般論の再記述は除き、必須規範と安全境界は欠落なく残す。
    verification_refs: ["TS-001", "TS-002", "TS-003", "TS-004"]
    source_items: ["AG-001", "AG-002", "AG-003", "AG-004"]
  - id: RA-002
    concern: Design 参照と `docs/` 配下のパス文字列の置き換え先
    responsibility: |
      要件・Decision・Design の各領域の配置は 3 つのファイル管理 Capability Skill が正として宣言する。文書ルートは `agentdev-req-file-manager` が宣言する要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとして定まる。プロジェクト知識領域の位置と保存契約は backlog-auto の公開知識節「バックログレビュー統合知識（公開知識節）」が正として持つ。文書ハブは `agentdev-req-file-manager` が更新対象として挙げるもの、履歴記録領域（Report）は `agentdev-traceability` がその走査契約で走査対象から除外する領域として宣言するものを指す（除外規定の正規所有は checker 実行契約 Design「検出対象除外規定」）。対象 4 スキルはこれらを名レベル参照で受ける。3 ファイル管理 Capability Skill と `agentdev-traceability` は参照先であり、この Case では変更しない。
    ownership_hints:
      - src/common/skills/agentdev-req-file-manager/（参照先。変更しない）
      - src/common/skills/agentdev-decision-file-manager/（参照先。変更しない）
      - src/common/skills/agentdev-design-file-manager/（参照先。変更しない）
      - src/common/skills/agentdev-workflow-backlog-auto/SKILL.md（バックログレビュー統合知識（公開知識節））
      - src/common/skills/agentdev-traceability/scripts/README.md（参照先。変更しない）
    intent: |
      挙動を変えずに、Design の文書名・節名・パスへの依存と `docs/` のパス文字列を除き、配置を所有する既存のスキルへの名レベル参照で受ける。backlog-auto の SKILL.md の公開知識節の本文にプロジェクト知識領域の位置を 1 文で書く。パス文字列を含む節名は改名し、参照元を同じ変更で付け替える。パス文字列ではない `docs` の語で場所を特定する言及と work_type 推論の発話語の並記 `docs/chore` を、配置規則と work_type 名に合わせて書き直す。置き換えた `docs/` の各行と (g) の各出現の行き先を PR 本文に示す。文字列を対象 4 スキルの外へ移さない（TS-001 (h)）。ADF 自身の `.agentdev/extensions/skills/` はプロジェクト固有の設定であり、`when:` の語彙の読み取り確認（AG-006 (6)）だけを行う。
    verification_refs: ["TS-001", "TS-003", "TS-007"]
    source_items: ["AG-001", "AG-005"]
  - id: RA-003
    concern: 構造規則の Design への反映
    responsibility: |
      workflow-skill-model Design が Workflow Skill の構造規則を所有する。distribution-boundary Design と agentdev-authoring Design の一般規則は変更しない。
    ownership_hints:
      - docs/designs/workflows/workflow-skill-model.md（実行時 SKILL 本文と条件付き参照、依存方向）
    intent: |
      対象 4 スキルの構造規則（空参照・パス文字列・連番分割の禁止と適用プロジェクトの文書の各領域の配置規則（要件・Decision・Design の保存先の正を含む）、`docs/` のパス文字列を含まない節名、Design 参照の行き先の選択規則、references/ の統合、SKILL.md と references/ の保持規則、共通規範の所有箇所、ファイル数目標の扱い）を既存の節へ追記する。あわせて「依存方向」節へ、backlog-auto が工程を委譲・接続する inspect-docs、req-define、learning-promote がプロジェクト知識の保存先を特定するためだけに backlog-auto の公開知識節を名レベルで参照する 3 本の参照を、実行の循環ではないと個別に記す（一般的な除外は設けない）。
    verification_refs: ["TS-005"]
    source_items: ["AG-005", "AG-010"]
  - id: RA-004
    concern: トレーサビリティ、テスト、Design 側の引用の同期
    responsibility: |
      sidecar、Design ヘッダの ADF-COVERS 宣言、`traceability/policy.yaml` はトレーサビリティモデルが正として管理する。Design ヘッダの宣言と policy.yaml の任意維持登録は Definition Package として設計PRで反映する。sidecar は、references のパスの付け替えを各スキルの子が行い、REQ-125-027 〜 030 の implementation 対応を実装を行った子が登録する。テストは構造不変条件の期待値を更新する。Design 側の引用は、引用しているスキルの変更と同じ PR で付け替える。
    ownership_hints:
      - traceability/agentdev-workflow-inspect-docs.yaml
      - traceability/agentdev-workflow-req-define.yaml
      - traceability/agentdev-workflow-backlog-auto.yaml
      - traceability/agentdev-workflow-learning-promote.yaml
      - traceability/context-budget.yaml
      - traceability/distribution-concrete-id-provenance.yaml
      - traceability/japanese-prose-correction.yaml
      - traceability/req-124-corpus-renewal.yaml
      - traceability/policy.yaml（Definition Package として設計PRで反映）
      - src/common/skills/agentdev-workflow-case-run/scripts/tests/split-routing-pins.test.ts
      - src/common/skills/repo-agentdev-integrity/scripts/tests/（対象 4 スキルのファイル名・本文・節名を固定するテスト）
      - docs/designs/commands/inspect-docs/references/perspective-registry.md
      - docs/designs/commands/req-define/references/agentdev-req-analysis.md
      - docs/designs/foundations/references/concrete-abstraction.md
      - docs/designs/commands/req-define/references/req-impact-determination.md
      - src/common/skills/agentdev-workflow-req-define/SKILL.md（要件定義テンプレートへの参照。投影先のリンク修正）
    intent: |
      references の統合や改名で途切れる参照を同じ変更のなかで付け替える。テストは削除せず期待値を更新する。req-define の SKILL.md にある配布物に存在しない投影先への参照は、配布物の実在位置を指す参照へ修正する。
    verification_refs: ["TS-006", "TS-007"]
    source_items: ["AG-006"]
  - id: RA-005
    concern: 受入検査の実行と実測値の記録
    responsibility: |
      受入検査は pre-push の 3 検査、lint_skills と `scripts/self-sync.ps1 -Mode check` が担う。実測値は Epic の最終受入の記録へ残す。
    ownership_hints:
      - scripts/git-hooks/pre-push
      - scripts/self-sync.ps1
      - src/common/skills/repo-agentdev-integrity/scripts/
    intent: |
      実装変更前の基線（4 検査とも終了コード 0、lint_skills は検証不通過 0・Warning 0、テスト 1102 pass）と同じ検査を最終受入で実行し、削減前後の数値を Markdown と全ファイルの別、合計とスキル別で残す。
    verification_refs: ["TS-007", "TS-009"]
    source_items: ["AG-007", "AG-009"]

review_dispositions:
  - id: RD-001
    source_ru: RU-0345
    source_item: acceptance-1
    disposition: covered
    reason_code: adopted
    reason: |
      受入条件 1（Design 参照などの配布先不在参照と連番機械分割ファイルの 0 件）。REQ-125-027 と TS-001 が担う。受入条件 1 の「等」は、RU-0345 の対象 1 が並記する `docs/` パスの空参照の読みに従い、対象 4 スキル内の `docs/` のパス文字列が 0 件であることを含む（CR-001）。RU-0345 に item ID がないため、source_item は受入条件の番号で特定する。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_ru: RU-0345
    source_item: acceptance-2
    disposition: covered
    reason_code: adopted
    reason: |
      受入条件 2（Markdown 合計ファイル数を 32 以下へ、削減前後の実測バイト数を最終受入記録に残す）。REQ-125-029、REQ-125-030、AG-009、TS-004、TS-009 が担う。基線は実測の 89 ファイル（CR-002）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_ru: RU-0345
    source_item: acceptance-3
    disposition: covered
    reason_code: adopted
    reason: |
      受入条件 3（SKILL.md frontmatter の厳密な YAML 解析、Design・traceability・manifest に未解決参照と dead link がないこと）。AG-006、AG-007、TS-006、TS-007 が担う。manifest と投影の扱いは CR-006。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_ru: RU-0345
    source_item: acceptance-4
    disposition: covered
    reason_code: adopted
    reason: |
      受入条件 4（`scripts/self-sync.ps1 -Mode check` で差分なし）。AG-007 と TS-007 が担う。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_ru: RU-0345
    source_item: acceptance-5
    disposition: covered
    reason_code: adopted
    reason: |
      受入条件 5（pre-push と同等の 3 検査がすべてエラー 0）。AG-007 と TS-007 が担う。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 決定的受け入れ条件
      checked_at_commit: null
    related_removed_items: []
  - id: RD-006
    source_ru: RU-0345
    source_item: target-1
    disposition: covered
    reason_code: adopted
    reason: |
      対象 1（4 スキル本文と references/ の構造整理と Delta-Only 化、必須規範と安全境界の維持）。REQ-125-027 〜 029 と TS-001 〜 003 が担う。`docs/` のパス文字列は例外なく 0 件とする（CR-001）。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []
  - id: RD-007
    source_ru: RU-0345
    source_item: target-2
    disposition: covered
    reason_code: adopted
    reason: |
      対象 2（Design、traceability、投影、テストの同期。スキルごとに 1 単位、横断条件は Epic の最終受入でのみ評価）。AG-006、AG-008、RA-004、TS-006 と case_open_hints が担う。
    evidence:
      path: .agentdev/backlog/req-units/RU-0345.md
      section: 対象
      checked_at_commit: null
    related_removed_items: []

assembly_evidence:
- target_file: "docs/requirements/REQ-125.md"
  target_content_sha256: "bb0ec1ce68af5eb24e01e55923fc1f2672a1f1b8831094f6dadf6ab85d8a48b1"
  check_scope:
    heading: "## 要件"
    start_line: 12
    end_line: 40
  execution_conditions:
    operation: "append"
    old_text_sha256: null
    new_text_sha256: "2d91cd6073559d02f5a9fa9b3382b468f854199a06757eafd805d230640274a8"
    expected_old_count: null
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
      count: 2
      all_ok: true
    post:
      count: 2
      all_ok: true
  diff_compact:
    changed_lines_count: 5
    added: 5
    removed: 0
  executed_at: "2026-12-11T19:06:51.372Z"
- target_file: "docs/designs/workflows/workflow-skill-model.md"
  target_content_sha256: "54d8125fbd358822b948d9626c3ef52652179128be723772dc974b510a5cc6a9"
  check_scope:
    heading: "## 実行時 SKILL 本文と条件付き参照"
    start_line: 260
    end_line: 265
  execution_conditions:
    operation: "append"
    old_text_sha256: null
    new_text_sha256: "690699e5b0787825796d231d571fdc368fcf67665b3bac831fc29dfc951ea5d0"
    expected_old_count: null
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
      count: 2
      all_ok: true
    post:
      count: 2
      all_ok: true
  diff_compact:
    changed_lines_count: 6
    added: 6
    removed: 0
  executed_at: "2026-12-11T19:06:51.462Z"
- target_file: "docs/designs/workflows/workflow-skill-model.md"
  target_content_sha256: "54d8125fbd358822b948d9626c3ef52652179128be723772dc974b510a5cc6a9"
  check_scope:
    heading: "## 依存方向"
    start_line: 232
    end_line: 240
  execution_conditions:
    operation: "append"
    old_text_sha256: null
    new_text_sha256: "001fc8822ac9bc5bd490406c894d35071f2f6d5dffc36553fcae7a07edefc239"
    expected_old_count: null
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
      count: 2
      all_ok: true
    post:
      count: 2
      all_ok: true
  diff_compact:
    changed_lines_count: 2
    added: 2
    removed: 0
  executed_at: "2026-12-11T19:06:51.591Z"

case_open_hints:
  epic_needed: true
  decomposition: |
    提案（Issue 階層は case-open が決定する）。Definition（OU-001、OU-002）は 1 つの設計 PR にまとめ、REQ-125-027 〜 030 の Design ヘッダの ADF-COVERS(design) 宣言と `traceability/policy.yaml` の任意維持登録を同じ Definition PR に含める。implementation 対応の sidecar 登録は Definition PR には含めず、実装を行った子が行う。実装はスキルごとに 4 単位（(a) inspect-docs、(b) req-define、(c) backlog-auto、(d) learning-promote）に分割する。各単位は自分のスキル配下の統合・要点化・参照の除去に加え、自分のスキルの sidecar（パスの付け替えと REQ-125-027 〜 030 の implementation 対応の登録）、自分のスキルのファイル名・本文・節名を固定する既存テストの期待値、共有 sidecar のうち自分のスキルに由来するエントリ、自分のスキルの references と公開節名を引用している Design 側の記述を同じ変更で担う。各スキルのファイル数は 5〜8 ファイル前後を目安に整理する。プロジェクト知識領域の位置を backlog-auto の SKILL.md の公開知識節に 1 文で書くのは backlog-auto 単位の作業であり、ほかの 3 単位は Design の配置規則に従って自分の配下を名レベル参照へ置き換える。公開知識節「バックログレビュー統合知識（公開知識節）」の節名は変わらないため、単位間の依存は生じない。4 単位は互いに必須依存しないため同じ Wave で並列に実行する。同一の Design 節を複数のスキルが参照していた規範の所有箇所は、並列実行の前に対象 4 スキルの公開知識節から選び（Workflow Skill 間の往復参照を新たに作らない向きを選ぶ。対象 4 スキルの外に所有箇所が要る場合は利用者判断とする）、各単位の契約へ記録する。本 Case を Epic とする根拠は、実装が互いに必須依存しない 4 単位に分割され、4 スキル合計のファイル数という横断条件を最終受入でしか評価できないことである。OU-001、OU-002 は Definition の保存操作であり、実装の実行単位ではない。4 スキル合計の Markdown ファイル数 32 以下、削減前後の実測、self-sync check と pre-push 相当 3 検査、lint_skills、統合後の挙動の確認は Epic の最終受入で判定し、子 Issue の完了条件には置かない。
  wave_hints:
    - wave: 1
      units: [OU-001、OU-002（Definition）]
      rationale: REQ 行と構造規則は実装前に確定する。
    - wave: 2
      units: [(a) inspect-docs、(b) req-define、(c) backlog-auto、(d) learning-promote]
      rationale: 4 単位は互いに必須依存しない。共有 sidecar（`traceability/context-budget.yaml` など）は自分のスキルに由来するエントリだけを編集する（重複許容。競合の解消担当は各子）。
```

# summary

- 対象は REQ-125 への 4 行の追加（REQ-125-027 〜 030）と、`docs/designs/workflows/workflow-skill-model.md` の「実行時 SKILL 本文と条件付き参照」節と「依存方向」節への追記である。
- 新規の Decision は不要である（AG-010）。
