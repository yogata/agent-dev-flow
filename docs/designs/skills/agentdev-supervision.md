---
title: agentdev-supervision Design
status: accepted
created: 2027-01-01
updated: 2027-01-01
---

<!-- ADF-COVERS(design): REQ-135-001, REQ-135-002, REQ-135-003, REQ-135-004, REQ-135-005, REQ-135-006, REQ-135-007, REQ-135-008, REQ-135-009, REQ-135-010, REQ-135-011, REQ-135-012, REQ-135-013, REQ-135-014, REQ-135-015, REQ-135-016, REQ-135-017, REQ-135-018, REQ-135-019, REQ-135-020 -->

# agentdev-supervision Design

## 目的

変更駆動経路（要件定義 → Case 確立 → Definition 確定 → 実行 → 完了）を監督するエージェントに、次に起動すべき工程を永続状態から判定する読み取り専用 CLI `adf-next.ts` と、監督の基本ループ・停止条件・不変制約・裁量と学習の領域を記した薄いハンドブック（SKILL.md）を提供する。Workflow STEP も command も持たない Capability Skill である。

## 適用対象

- USE FOR: 監督エージェントが毎回の投入の前に「次にどの工程を起動すべきか」を実状態から判定する。複数 Issue / Pull Request の並走可否、ファイルの競合、main を抑える操作の有無、親 Epic の完了タイミング、作業フォルダ残存・観測不能の検出。
- DO NOT USE FOR: 工程の起動・実行そのもの。排他制御、実行中台帳、起動拒否。工程駆動経路の監督。検証の権威の序列や監督再検証の要求条件の列挙。単一 Case の定型状態サマリ（case-open の `collect_status_summary.ts` が担う）。実行を伴う投入計画（case-auto の `planNextDispatch` が担う）。

## 提供する判断、操作

- 監督ハンドブック（SKILL.md、30〜40 行）: 基本ループ（観測 → 判定 → 1 件投入 → 自ら起動した実行が返るのを待つ → 再観測）、停止条件（未解決の質問、観測不能、提案なし、レート制限・課金エラー）、不変制約（毎回再実行・前回提案の再利用禁止、自ら起動した実行が返る前に次の投入を行わない、1 回に高々 1 件の main 書込み、観測不能な対象に提案しない、git・gh への書き込みを CLI は行わない）、裁量と学習の領域（監督が学習で良くできる判断と、不変制約として固定する判断の区別。`conflicts_with` が null の候補に投入するかは裁量）。
- 所有 script: `scripts/src/adf-next.ts`（公開 CLI 契約。下記「現在の動作」）。
- 試験: `scripts/tests/adf-next.test.ts`（モックとフィクスチャで全分岐）。
- パッケージ: `scripts/package.json`・`scripts/tsconfig.json`・`scripts/bun.lock`（case-auto の scripts と同一構成。devDependencies は typescript と @types/bun のみ。test script は `bun test`）。

## 参照する references

なし。SKILL.md 単体で完結する（REQ-125）。host 固有の名前は書かない。

## 現在の動作

### CLI 契約

- 起動: `bun src/common/skills/agentdev-supervision/scripts/src/adf-next.ts --root <dir> [--case N] [--ru ID] --json`。`--root` は必須（workspace root。`.agentdev/` が存在するディレクトリ）。`--json` は受理して常に有効。`--case` と `--ru` は排他とし、両方指定時は引数契約違反。
- 標準出力は 1 つの JSON 文書。診断は標準エラー出力。
- 終了コード: 0 = JSON を出力した（提案 0 件を含む）。1 = 引数契約違反。2 = `--root` が workspace root として解決できない、`--root` が従属の作業フォルダである（`git rev-parse --git-dir` と `--git-common-dir` が異なるディレクトリ。観測を始めずに診断を標準エラー出力で停止する）、または観測全体が成立しない。部分観測失敗は終了コード 0 のまま該当対象を観測不能として JSON に含める（fail-closed は提案の有無で表す）。
- 副作用: ゼロ。git は `worktree list --porcelain` と `observeGitState`（merge-base・rev-parse・diff --name-status・ls-files --others。fetch・pull・checkout なし）。gh は case-open の `collect_status_summary.ts` を subprocess で起動し、その許可リスト（issue / pr × list / view）と読取専用 collectors を再利用する（`--sections issues --issues-args "<gh args>" --root <dir>`。`pr view N --json mergeStateStatus` 等も許可内）。監督スキルは gh を直接起動せず、gh 許可リストを定義しない。ファイルは `.agentdev/drafts/req-draft-*.md` と作業フォルダを読むだけ（RU のファイルは読まない。RU は Definition 確定後の cleanup で削除され、段階判定には使わない）。
- subprocess の契約: `--issues-args` は空白分割のため gh 引数は空白を含まない 1 コマンドに限る（`--search` には `RU-<番号>` など空白を含まない 1 トークンだけを渡す）。`--limit`（既定 10。足りないと `status: partial`）と `--max-bytes`（既定 15360 バイト。報告全体の上限で `--jq` による選択より前に判定され、超えると `ok: false`）は毎回明示し、既定値に頼らない。本文つきの Issue の全件取得はしない（本リポジトリで 4,600 件超・数十 MB になる）。一覧は本文なし（`number,title,state`）・OPEN 限定で取得し、本文は Root Case と実行構成表の子と `--ru` の候補だけを `issue view <n> --json number,title,state,body` で個別に取得する。結果の `status` が `ok` 以外（`empty`・`partial`・`unavailable`）または `ok:false` の取得は観測不能として扱い、空を対象なしの証拠に使わない。Pull Request のファイル一覧は Pull Request 単位の `pr view N --json files,mergeStateStatus,headRefName` で取得する。子 Issue の集合は親本文の実行構成表を正とし、観測で欠けた子は `unobservable` に置く。

### JSON の型

- `proposals`: 提案の配列。各要素は `{ stage, issue, parent, merge_state, conflicts_with, parallel_safe, requires_main_lock, task_state, basis }`。
  - `stage`: `req-define` / `case-open` / `case-ready` / `case-run` / `case-close` のいずれか（case-auto SKILL.md の stage 名に合わせる）。
  - `merge_state`: 文字列。`gh pr view --json mergeStateStatus` の値をそのまま透過（CLEAN / DIRTY / BLOCKED / BEHIND / UNKNOWN 等。Pull Request がない候補では null）。
  - `conflicts_with`: `number[] | null`。重なりを判定できた場合だけ配列（重なりなしは `[]`）。未着手（作業フォルダも Pull Request もない）で実変更集合が未確定の場合は `null`（判定不能）。`[]` と `null` を区別する。
  - `parallel_safe`: 真理値。`conflicts_with` が `[]`（重なりなし確定）かつ依存充足かつ `requires_main_lock` が false のときだけ true。
  - `requires_main_lock`: 真理値。設計 PR の統合（case-ready）と完了時の統合（case-close）で true。
  - `task_state`: `unknown`（作業フォルダ残存。実行が戻ったか停止したままかを判別できない）/ `pr`（作業フォルダなし・Pull Request あり）/ `unstarted`（作業フォルダなし・Pull Request なし）の 3 値。
  - `basis`: 判定根拠の短い文字列（観測した Issue・Pull Request・作業フォルダの状態）。
- `waiting`: 統合できない Pull Request を持つ対象の配列（`{ issue, stage, merge_state, reason }`）。提案ではない。監督は「待ち」か「対応要」かを merge_state で判別する。
- `deferred`: main 書き込みを要するが 1 件制約で提案から外れた Issue 番号の配列（提案ではない）。
- `unobservable`: 観測に失敗した対象、または提案以外の出力先を持たない報告対象（`{ target, reason, task_state? }`）。作業フォルダ残存・Pull Request なしの OPEN Issue は `{ target: "<Issue 番号>", reason: "task-state-unknown", task_state: "unknown" }` として置く（`task_state` はこの reason のときだけ併記する）。proposals・waiting・deferred には入れない。
- `summary`: `{ proposals, main_lock_proposals, waiting, deferred, unobservable }` の件数。

### 段階判定の規則

判定順序は再利用する `classifyResumePoint` と同じく「観測不能 → 収束済み → 成果実在 → 実変更残存 → 未試行」の順で適用する。

1. `--ru ID`: frontmatter の `source_rus` に当該 RU を含む `req-draft-*.md` を探す。ある場合、それら全ての `auto_gate.auto_ready` が true なら `case-open` を、1 つでも false なら `req-define`（前段への回答）を提案する。draft がない場合は、本文にその RU の ID（`RU-<番号>`）が含まれる Issue を該当とする（Root Case の本文に起源の RU の ID が書かれる慣行による。SKILL や雛形はこれを義務づけない）。候補は `issue list --search <ID> --state all --json number,title,state` で本文なしに絞り、候補の本文を `issue view` で個別に取得して `RU-<番号>` の包含で確定する（検索語のトークン化に依存しない）。RU のタイトルの語の一致は使わない。該当の整理は、他の該当 Issue の実行構成表に子として載っている Issue をその子とみなし、残りを Root Case とする。Root Case が複数なら番号昇順に全てを対象とし、それぞれについて 2. 以下を適用する（main への書き込みを伴う提案は全体で高々 1 件）。該当が 0 件なら提案を立てず `unobservable` に `{ target: "<ID>", reason: "issue-not-found" }` を置く（未着手の RU か、本文に ID の書かれていない Case かを CLI は判別できないため。投入は監督の裁量）。
2. `--case N` または全体: Issue を観測する。観測は、本文なしの OPEN の Issue 一覧と、Root Case の本文、実行構成表に載る子の状態に限る（本文つきの全件取得はしない）。子 Issue はタイトル先頭 `[Case #N]`、親子関係と前提は親本文の実行構成表 `| Wave | Issue | 前提 | 状態 |` から組み立てる（解析は `agentdev-epic-tracker/scripts/lib/tracking-table.ts` を再利用）。全体では OPEN の Issue を `[Case #N]` の N ごとにまとめ、N の本文を `issue view N` で取得する。`--case N` では N とその子に限定する。
3. 各 Issue の分類（上から順に最初に当たったものを適用）:
   - 観測不能（取得失敗・`status` が `ok` 以外）→ `unobservable` に置き、提案にも `waiting` にも `deferred` にも入れない。
   - CLOSED → 完了。提案なし。
   - OPEN かつ Pull Request あり（作業フォルダの有無は問わない）→ `merge_state` を読む。CLEAN なら当該統合を提案し `requires_main_lock: true` とする（設計 PR〔ブランチ `definition/issue-N`・`definition-amend/issue-N`〕は `stage: case-ready`、実装 PR は `stage: case-close`）。DIRTY / BEHIND / BLOCKED / UNKNOWN は統合できない状態として `waiting` に `{ issue, stage, merge_state, reason }` を置き、統合の提案は立てない。作業フォルダが残る場合は `task_state: "unknown"` のまま（実行が戻ったかは判別できない。不変制約「自ら起動した実行が返る前に次の投入を行わない」で監督が抑える）。
   - OPEN かつ Pull Request なし・作業フォルダ `.worktrees/{N}-{type}` 残存 → `task_state: "unknown"`。新規に投入する候補から外し、`unobservable` に `reason: "task-state-unknown"` で報告する（実行中か停止したまま回収されていないかを判別できないため）。
   - 一覧レベルの観測不能: issue list が成立しない（`status` が `empty`・`partial`・`unavailable`、または `ok: false`）場合、提案 0 件で `unobservable` に `{ target: "issue-list", reason: "issue-list-<理由>" }` を置く。pr list が成立しない場合は全対象の PR 観測を成立しなかったものとして扱い、各対象を `{ target: "<Issue 番号>", reason: "pr-observation-failed" }` で `unobservable` に置く。空の一覧を対象なしの証拠に使わない。
   - OPEN かつ Pull Request なし・作業フォルダなし → 未着手（`task_state: "unstarted"`）。実行構成表の前提が全て CLOSED なら `case-run` の投入候補（`conflicts_with: null`）。前提が未充足なら提案なし。
4. 親 Epic（実行構成表を持つ Root）は 3. の分類対象から除外する。全ての子 Issue が CLOSED なら `case-close` を提案（`requires_main_lock: true`）。子に OPEN があれば提案せず、観測で欠けた子がある親も提案しない（fail-closed）。
5. `requires_main_lock: true` の提案は優先順位（子を親より先、同列は番号昇順）で 1 件だけ出し、残りは `deferred` に列記する。親 Epic の case-close が子の統合提案と競合した場合は親が `deferred` に入る（REQ-135-011 の上限を REQ-135-016 も守る）。
6. 観測に失敗した対象は `unobservable` に置き、提案にも `deferred` にも入れない。

### conflicts_with と parallel_safe の算出

- 変更集合は、作業フォルダがある Issue は `observeGitState(<worktree>, "main")` の `changedPaths`、Pull Request がある Issue は `gh pr view N --json files` から得る。
- 実装前に変わる予定の領域は、その Case の要件ドラフトの `artifact_actions[].target`（パス形のもの）と `realization_actions[].ownership_hints`（パス形のもの）から組み立てた宣言パスで表す。draft がある間は case-open の `inspectCrossDependencies`（`lib/cross_dependency_engine.ts`）に宣言パスを渡し（条件はパス比較のみ。共有領域の定義は読取元に含まれないため扱わない）、交差する相手を `conflicts_with` に入れる。作業フォルダ・Pull Request を持つ未完了 Case とはその実変更集合とパス比較する。交差がなければ `[]`（設計時点で重なりなしは確定。実装後は作業フォルダの変更集合で再判定する）。
- 実変更集合が確定した Issue どうしは `detectSiblingIntersections` に変更集合を渡し、`intersections` から `conflicts_with` を作る（重なりなしは `[]`）。
- 判定不能の伝播: `unobtainable` に 1 件でも残る間（比較相手の変更集合が取得できない）、比較できた Issue の `conflicts_with` も `null` とする（`detectSiblingIntersections` は取得不能な相手とのペアを `intersections` に入れないため、残ったまま `[]` にすると誤って「重なりなし確定」になる）。draft も作業フォルダも Pull Request もない Issue は `conflicts_with: null`。case-run 提案（未着手）は実変更集合が未確定のため `conflicts_with: null`・`parallel_safe: false` に固定する（空の一覧との区別）。pr list 自体が成立しない場合も全対象の PR 観測を fail-closed とし、`--ru` の draft 提案の `conflicts_with` も `null` に伝播する。
- `parallel_safe` は `conflicts_with === []` かつ `isDependencySatisfied(...).satisfied` かつ `!requires_main_lock` のときだけ true。`conflicts_with` が `null` の候補は false とし、投入の判断は監督の裁量に委ねる（SKILL.md の裁量と学習の領域）。

### 子 Issue の実行レコードの合成

- 依存判定には case-auto の `wave-gate.ts`（`isDependencySatisfied`）を使う。Issue CLOSED の子は、完了かつ受入済みとして `ChildExecutionRecord` を合成する（依存判定で受入済みと読み替えられるよう、受入済みを表す acceptance を必ず設定する。語彙は `wave-gate.ts` の型定義に合わせる）。OPEN の子は未完了として合成する。`canCompleteChild` は使わない。
- `canCloseEpic` は使わない（受入評価を入力に必要とするため）。親の起動は Issue 状態で判定する。`planNextDispatch` は使わない（case-auto 固有の先行作業の取り込みと時刻・スロット制御を含むため）。

### 再利用する部品と依存の向き

相対パスは `scripts/src/adf-next.ts` 基準。再利用する側の本体に差分を入れない。

| 由来 | モジュール | 使うもの | 備考 |
|---|---|---|---|
| case-auto | `../../../agentdev-workflow-case-auto/scripts/src/real-state.ts` | `classifyResumePoint` と観測・判定の型 | 純関数。`wave-gate.ts` を推移 import |
| case-auto | `../../../agentdev-workflow-case-auto/scripts/src/wave-gate.ts` | `isDependencySatisfied` と `ChildExecutionRecord` 等の型 | 純関数。import 文なし。`canCompleteChild`・`canCloseEpic` は使わない |
| case-auto | `../../../agentdev-workflow-case-auto/scripts/src/slot_queue.ts` | `planSlotAdmissions` と型 | 純関数。`wave-gate.ts` を推移 import |
| case-auto | `../../../agentdev-workflow-case-auto/scripts/src/sibling-changes.ts` | `detectSiblingIntersections` と型 | 純関数。`preparation.ts` → `slot_queue.ts` → `wave-gate.ts` を推移 import（`planNextDispatch` は未使用でもモジュールは読み込まれる） |
| case-auto | `../../../agentdev-workflow-case-auto/scripts/src/git-state.ts` | `observeGitState(cwd, comparisonRef)` | 唯一の I/O。読み取り専用。`cwd` は各作業フォルダのパス |
| case-open | `../../../agentdev-workflow-case-open/scripts/src/collect_status_summary.ts` | gh 許可リストと読取専用 collectors | **subprocess で起動**（許可リストは非 export のため import では再利用できない） |
| case-open | `../../../agentdev-workflow-case-open/scripts/lib/status_summary_types.ts` | `StatusSummaryReport` 等の結果型 | subprocess 出力の解析に使う |
| case-open | `../../../agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts` と `cross_dependency_types.ts` | `inspectCrossDependencies(input, readFile)` | draft がある間の共有領域の交差。`src/inspect_cross_dependencies.ts` は import 時に `main()` が走るため直接 import しない |
| epic-tracker | `../../../agentdev-epic-tracker/scripts/lib/tracking-table.ts` | `EXECUTION_TABLE_HEADER`、`findChildRow` | 実行構成表の正規 parser。`parseStatusCell` は import しない（段階判定の状態の正は Issue state のため）。親本文の表から子番号と前提列を抽出する補助実装は `adf-next.ts` 内に置く（一覧抽出関数がなく、再利用部品の本体は変更しない）。前例: case-close の `close_mechanical_steps.ts` |

- 依存の向き: `agentdev-supervision`（Capability）→ `agentdev-workflow-case-auto` / `agentdev-workflow-case-open`（Workflow）と `agentdev-epic-tracker`（Capability）の script。REQ-002-017 の列挙（protocol 名・Step 名・Section 名・見出し名・references 内部パス）には TypeScript の import は含まれず、Workflow → Workflow（case-ready / case-close → case-open）、Workflow → Capability（case-close → epic-tracker）のコード再利用の前例がある。**Capability → Workflow のコード依存は本スキルが初例**であり、後続の簡素化（Step 2: req-draft の廃止と case-define への統合、Step 3: case-auto の削除と Wave バリアの削除）のときに、必要な部品を `agentdev-supervision` 側へ移管して向きを解消する前提の最小実装である（利用者 2027-01-01 承認）。移管対象の棚卸しは上の表。
- 投影: `.agents/skills/agentdev-*` は `src/common/skills/agentdev-*` への個別 junction で、相対 import は realpath 基準で解決される。worktree では junction が伝播しないため、SKILL.md の呼出しパスは固定せず skill 解決規則で示す。

### 配布境界

- `scripts/src/adf-next.ts` と SKILL.md は配布境界の走査対象（`scripts/tests/**` は対象外）。`XX-123` 形の ID（REQ・DEC 等）、`ADF-COVERS(`、`docs/requirements`・`docs/decisions` のパスを書かない。依存の向き・移管前提などの開発用情報は本 Design にだけ置く。
- SKILL.md: frontmatter は `name` と `description` のみ。description は 600 字以内、内部 ID と マーカー語（soft guard / 直接起動）を含まない。30〜40 行。

### 登録手順

1. `src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` の `skills:` へ `- agentdev-supervision` を追加し、copy 投影 `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` へ同一内容を書く（manifest は `repo-agentdev-integrity` 配下で copy 投影対象。両者の byte 一致が検査される）。
2. `docs/designs/INDEX.md` の skill Design 一覧へ新規行（status: draft）を追加。
3. `traceability/agentdev-supervision.yaml` を新設。`component: agentdev-supervision`、`design:` は `docs/designs/skills/agentdev-supervision.md`（全行）、`implementation:` は `src/common/skills/agentdev-supervision/scripts/src/adf-next.ts`（REQ-135-001 〜 019）と `src/common/skills/agentdev-supervision/SKILL.md`（REQ-135-020）、`verification:` は `src/common/skills/agentdev-supervision/scripts/tests/adf-next.test.ts`（全行）。宣言は sidecar に集約し、Design 冒頭の ADF-COVERS(design) と sidecar の集合を一致させる。`derivations.yaml` の導出対象は変えない。
4. `scripts/install.ps1 -Mode apply` を再実行し `.agents/skills/agentdev-supervision` junction を作成（ディレクトリ列挙で自動。コード変更なし）。
5. 検証エンジンの型検査テストの対象リストは固定列挙のため、新 package の型検査は `scripts/` を cwd に `tsc --noEmit` を試験に含める。

## 対象外

- 工程の起動・実行、排他制御・実行中台帳・起動拒否の機構（DEC-049 決定(5)）。
- 公開 command の新設（REQ-005-028）と `scripts/` 直下の公開入口（DEC-021）。
- 工程駆動経路の監督、検証の権威の序列と監督再検証の要求条件の列挙（REQ-110 対象外と同じ）。
- 後続の簡素化（Step 2 〜 4）そのもの。Step 3 の case-auto 削除と Wave バリア削除は実行アーキテクチャの変更となるため、その Case で Decision を検討する。
- 再利用するモジュールの本体の変更。`scripts/src/` に置かれた純関数の配置是正（Step 3 の移管で解消）。

## 検証観点

変更誘発境界リスク（5 観点）と検証義務の投射。

| 観点 | 境界をまたぐ変化 | case-specific risk | 検証義務 |
|---|---|---|---|
| dependency boundary | 新スキルが case-auto 5・case-open 3・epic-tracker 1 の script を相対 import（推移: sibling-changes → preparation → slot_queue → wave-gate） | 再利用モジュールの変更・削除で型検査と実行が壊れる。Capability → Workflow 依存は初例 | 再利用モジュール無差分（TS-006）、新 package の型検査（TS-011）、依存棚卸しを本 Design に記録 |
| client/server boundary | gh CLI と GitHub API（mergeStateStatus・Issue / Pull Request 状態）。subprocess の `--limit` 既定 10・`--max-bytes` 既定 15360 バイト | 認証失敗・空応答・未知の mergeStateStatus 値を「変更なし」と誤扱いする。既定値による切り詰め（`partial`・`ok:false`）を全件として扱う | 取得失敗時の提案 0 件（TS-004）、merge_state の透過（TS-003）、`--limit` / `--max-bytes` の明示（TS-002 の呼出記録） |
| execution boundary | `bun <path>` 起動、`--root` 解決、junction 投影パスからの相対 import | 投影先から起動したとき相対 import が解決しない。worktree で junction 非伝播 | junction 経由と src パスの同一出力（TS-010）、SKILL.md にパスを固定しない |
| build/runtime boundary | 新 package.json・tsconfig.json・bun.lock、`bun test` の cwd | 型検査テストの対象が固定リストで新 package が自動検査されない | 新 package の `tsc --noEmit`（TS-011）、`bun test` を `scripts/` で明示（TS-008） |
| environment propagation boundary | manifest の 2 copy、junction 作成、source / link 両 profile | manifest の片側だけ更新すると検査が fail。worktree で junction が無い | 両 profile の配布境界（TS-007）、全量整合性 OK 26 / NG 0（TS-008） |

- 配布境界（source / link 両 profile）違反 0 件（TS-007）。
- 全量整合性 OK 26 / NG 0（静的分母: 25 IR ルール + builtin）、traceability check pass 12 / fail 0（12 種検査の固定分母）（TS-008）。
- `bun test` は `scripts/` を cwd に実行し、全試験合格（TS-008）。検証エンジン本体の試験数は増減理由型で記録する。

## v4 責務分類

- **意味判断担当**: 0 件（CLI は決定論的処理のみ。提案の採否と投入は監督の裁量で、SKILL.md が裁量と学習の領域を示す）。
- **決定的処理委譲先**: `scripts/src/adf-next.ts`（段階判定・conflicts_with・parallel_safe・requires_main_lock の算出）。再利用する case-auto・case-open・epic-tracker の script。
- **知識提供**: 監督の基本ループ・停止条件・不変制約・裁量と学習の領域（SKILL.md）。
