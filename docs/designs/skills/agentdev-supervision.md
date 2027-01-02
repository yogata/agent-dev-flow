---
title: agentdev-supervision Design
status: accepted
created: 2027-01-01
updated: 2027-01-02
---

<!-- ADF-COVERS(design): REQ-135-001, REQ-135-002, REQ-135-003, REQ-135-004, REQ-135-005, REQ-135-006, REQ-135-007, REQ-135-008, REQ-135-009, REQ-135-010, REQ-135-011, REQ-135-012, REQ-135-013, REQ-135-014, REQ-135-015, REQ-135-016, REQ-135-017, REQ-135-018, REQ-135-019, REQ-135-020 -->

# agentdev-supervision Design

## 目的

変更駆動経路を監督するエージェントに、次に起動すべき工程を永続状態から判定する読み取り専用 CLI `adf-next.ts` と、監督の基本ループ・停止条件・不変制約・裁量と学習の領域を記した薄いハンドブック（SKILL.md）を提供する。提案する工程は、監督が起動できる公開コマンド（`case-define`、`case-fast`）に限る。Workflow STEP も command も持たない Capability Skill である。

## 適用対象

- USE FOR: 監督エージェントが毎回の投入の前に「次にどの工程を起動すべきか」を実状態から判定する。複数 Issue / Pull Request の並走可否、ファイルの競合、main を抑える操作の有無、作業フォルダ残存・観測不能の検出。
- DO NOT USE FOR: 工程の起動・実行そのもの。排他制御、実行中台帳、起動拒否。実行構成表を持つ親 Issue の完了。工程駆動経路の監督。検証の権威の序列や監督再検証の要求条件の列挙。実行を伴う投入計画（時刻・スロット数の制御）。

## 提供する判断、操作

- 監督ハンドブック（SKILL.md、30〜40 行）: 基本ループ（観測 → 判定 → 1 件投入 → 自ら起動した実行が返るのを待つ → 再観測）、停止条件（未解決の質問、観測不能、提案なし、レート制限・課金エラー）、不変制約（毎回再実行・前回提案の再利用禁止、自ら起動した実行が返る前に次の投入を行わない、1 回に高々 1 件の main 書込み、観測不能な対象に提案しない、git・gh への書き込みを CLI は行わない）、裁量と学習の領域（監督が学習で良くできる判断と、不変制約として固定する判断の区別。`conflicts_with` が null の候補に投入するかは裁量）。
- 所有 script: `scripts/src/adf-next.ts`（公開 CLI 契約。下記「現在の動作」）と `scripts/lib/`（下記「再利用する部品と依存の向き」の表に載る純関数と、gh 読取をまとめる部品）。
- 試験: `scripts/tests/adf-next.test.ts`（モックとフィクスチャで全分岐）。
- パッケージ: `scripts/package.json`・`scripts/tsconfig.json`・`scripts/bun.lock`。devDependencies は typescript と @types/bun のみ。test script は `bun test`、typecheck script は `tsc --noEmit`。

## 参照する references

なし。SKILL.md 単体で完結する（REQ-125）。host 固有の名前は書かない。

## 現在の動作

### CLI 契約

- 起動: `bun src/common/skills/agentdev-supervision/scripts/src/adf-next.ts --root <dir> [--case N] --json`。`--root` は必須（workspace root。`.agentdev/` が存在するディレクトリ）。`--json` は受理して常に有効。引数は `--root`、`--case`、`--json` のみ。
- 標準出力は 1 つの JSON 文書。診断は標準エラー出力。
- 終了コード: 0 = JSON を出力した（提案 0 件を含む）。1 = 引数契約違反。2 = `--root` が workspace root として解決できない、`--root` が従属の作業フォルダである（`git rev-parse --git-dir` と `--git-common-dir` が異なるディレクトリ。観測を始めずに診断を標準エラー出力で停止する）、または読取部品の起動に失敗して報告が読めない（subprocess が起動しない、標準出力が空、出力が JSON として解析できない）。一覧の `status` が `partial`・`unavailable`、`ok: false` の報告は部分観測失敗であり、終了コード 0 のまま該当対象を観測不能として JSON に含める（fail-closed は提案の有無で表す）。
- 副作用: ゼロ。git は `worktree list --porcelain`、`rev-parse`、`observeGitState`（merge-base・rev-parse・diff --name-status・ls-files --others。fetch・pull・checkout なし）。gh は `scripts/lib/collect_status_summary.ts` を subprocess で起動するだけ。この部品が gh の許可リスト（issue / pr × list / view）と読取専用 collectors を所有し、許可外の操作は実行前に拒否する。判定本体の `adf-next.ts` は gh を直接起動せず、許可リストを定義しない。ファイルは作業フォルダだけを読む。
- subprocess の契約: `--sections issues --issues-args "<gh args>" --root <dir>`。`--issues-args` は空白分割のため gh 引数は空白を含まない 1 コマンドに限る（検索は使わない）。`--limit`（既定 10。足りないと `status: partial`）と `--max-bytes`（既定 15360 バイト。報告全体の上限で `--jq` による選択より前に判定され、超えると `ok: false`）は毎回明示し（`--limit 200`、`--max-bytes 65536`）、既定値に頼らない。gh の一覧（`issue list`・`pr list`）には `--limit 201` を付ける。gh の一覧は既定の件数上限で無音に切り詰められるため、collect の上限 200 を超えたことは `status: partial` として検出させる。本文つきの Issue の全件取得はしない（一覧は数千件規模になり、報告上限を超えるため）。一覧は本文なし（`number,title`）・OPEN 限定で取得し、本文は Root と実行構成表の子だけを `issue view <n> --json number,title,state,body` で個別に取得する。Pull Request のファイル一覧は Pull Request 単位の `pr view N --json files,mergeStateStatus,headRefName` で取得する。
- section の `status` の解釈: `ok` と `empty` は観測成立（gh が正常に終了し、結果が `items` に載る。0 件のときは `empty` で `items` は空）。`partial`（件数上限による切り詰め）、`unavailable`（gh の起動失敗・非 0 終了・出力が JSON でない）、`skipped`、および `ok: false` の報告は観測不能。検索を使わないため、`empty` は検索なしの一覧が 0 件だった場合だけを指し、取得失敗と混同しない。子 Issue の集合は親本文の実行構成表を正とし、観測で欠けた子は `unobservable` に置く。

### JSON の型

- `proposals`: 提案の配列。各要素は `{ stage, issue, parent, merge_state, conflicts_with, parallel_safe, requires_main_lock, task_state, basis }`。
  - `stage`: `case-define` / `case-fast` のいずれか。設計 PR の統合は `case-define`。設計 PR マージ後の実行（未着手の Issue の投入）と実装 PR の統合は `case-fast`。監督は提案の `stage` と同じ名前の公開コマンドに `issue` を渡して起動する。
  - `merge_state`: 文字列。`gh pr view --json mergeStateStatus` の値をそのまま透過（CLEAN / DIRTY / BLOCKED / BEHIND / UNKNOWN 等。Pull Request がない候補では null）。
  - `conflicts_with`: `number[] | null`。重なりを判定できた場合だけ配列（重なりなしは `[]`）。未着手（作業フォルダも Pull Request もない）で実変更集合が未確定の場合は `null`（判定不能）。`[]` と `null` を区別する。
  - `parallel_safe`: 真理値。`conflicts_with` が `[]`（重なりなし確定）かつ依存充足かつ `requires_main_lock` が false のときだけ true。
  - `requires_main_lock`: 真理値。設計 PR の統合（`case-define`）と実装 PR の統合（`case-fast`）で true。
  - `task_state`: `unknown`（作業フォルダ残存。実行が戻ったか停止したままかを判別できない）/ `pr`（作業フォルダなし・Pull Request あり）/ `unstarted`（作業フォルダなし・Pull Request なし）の 3 値。
  - `basis`: 判定根拠の短い文字列（観測した Issue・Pull Request・作業フォルダの状態）。
- `waiting`: 統合できない Pull Request を持つ対象の配列（`{ issue, stage, merge_state, reason }`）。提案ではない。監督は「待ち」か「対応要」かを merge_state で判別する。
- `deferred`: main 書き込みを要するが 1 件制約で提案から外れた Issue 番号の配列（提案ではない）。
- `unobservable`: 観測に失敗した対象、または提案以外の出力先を持たない報告対象（`{ target, reason, task_state? }`）。作業フォルダ残存・Pull Request なしの OPEN Issue は `{ target: "<Issue 番号>", reason: "task-state-unknown", task_state: "unknown" }` として置く（`task_state` はこの reason のときだけ併記する）。proposals・waiting・deferred には入れない。
- `summary`: `{ proposals, main_lock_proposals, waiting, deferred, unobservable }` の件数。

### 段階判定の規則

判定順序は `classifyResumePoint` と同じく「観測不能 → 収束済み → 成果実在 → 実変更残存 → 未試行」の順で適用する。

1. `--case N` または全体: Issue を観測する。観測は、本文なしの OPEN の Issue 一覧と、Root の本文、実行構成表に載る子の状態に限る（本文つきの全件取得はしない）。子 Issue はタイトル先頭 `[Case #N]`、親子関係と前提は親本文の実行構成表 `| Wave | Issue | 前提 | 状態 |` から組み立てる（解析は `agentdev-epic-tracker/scripts/lib/tracking-table.ts` を再利用）。全体では OPEN の Issue を `[Case #N]` の N ごとにまとめ、N の本文を `issue view N` で取得する。`--case N` では N とその子に限定する。
2. 一覧レベルの観測: issue list の `status` が `partial`・`unavailable`・`skipped`、または `ok: false` の場合、提案 0 件で `unobservable` に `{ target: "issue-list", reason: "issue-list-<理由>" }` を置く。issue list が `empty`（OPEN の Issue が 0 件）の場合は提案も `unobservable` も空で、終了コード 0 を返す。pr list の `status` が `empty`（OPEN の Pull Request が 0 件）の場合は全対象を Pull Request なしとして扱う。pr list が成立しない場合は全対象の PR 観測を成立しなかったものとして扱い、各対象を `{ target: "<Issue 番号>", reason: "pr-observation-failed" }` で `unobservable` に置く。
3. 各 Issue の分類（上から順に最初に当たったものを適用）:
   - 観測不能（取得失敗、`status` が `partial`・`unavailable`・`skipped`、`ok: false`）→ `unobservable` に置き、提案にも `waiting` にも `deferred` にも入れない。
   - CLOSED → 完了。提案なし。
   - OPEN かつ Pull Request あり（作業フォルダの有無は問わない）→ `merge_state` を読む。CLEAN なら当該統合を提案し `requires_main_lock: true` とする。ヘッドブランチが `definition/issue-N` の設計 PR は `stage: case-define`、それ以外の `{type}/issue-N` の実装 PR は `stage: case-fast`。DIRTY / BEHIND / BLOCKED / UNKNOWN は統合できない状態として `waiting` に `{ issue, stage, merge_state, reason }` を置き、統合の提案は立てない。作業フォルダが残る場合は `task_state: "unknown"` のまま（実行が戻ったかは判別できない。不変制約「自ら起動した実行が返る前に次の投入を行わない」で監督が抑える）。
   - OPEN かつ Pull Request なし・作業フォルダ `.worktrees/{N}-{type}` 残存 → `task_state: "unknown"`。新規に投入する候補から外し、`unobservable` に `reason: "task-state-unknown"` で報告する（実行中か停止したまま回収されていないかを判別できないため）。
   - OPEN かつ Pull Request なし・作業フォルダなし → 未着手（`task_state: "unstarted"`）。実行構成表の前提が全て CLOSED なら `stage: case-fast` の投入候補（`conflicts_with: null`）。前提が未充足なら提案なし。CLI は未着手の Issue について仕様が確定しているか（設計判断が残っていないか）は判定せず、設計判断を伴う Issue には監督が `case-define` を選ぶ。
4. 実行構成表を持つ親 Issue は 3. の分類対象から除外し、提案・waiting・deferred・unobservable のいずれにも入れない。
5. `requires_main_lock: true` の提案は優先順位（実行構成表の子を Root より先、同列は番号昇順）で 1 件だけ出し、残りは `deferred` に列記する。
6. 観測に失敗した対象は `unobservable` に置き、提案にも `deferred` にも入れない。

### conflicts_with と parallel_safe の算出

- 変更集合は、作業フォルダがある Issue は `observeGitState(<worktree>, "main")` の `changedPaths`、Pull Request がある Issue は `gh pr view N --json files` から得る。
- 実変更集合が確定した Issue どうしは `detectSiblingIntersections` に変更集合を渡し、`intersections` から `conflicts_with` を作る（重なりなしは `[]`）。
- 判定不能の伝播: `unobtainable` に 1 件でも残る間（比較相手の変更集合が取得できない）、比較できた Issue の `conflicts_with` も `null` とする（`detectSiblingIntersections` は取得不能な相手とのペアを `intersections` に入れないため、残ったまま `[]` にすると誤って「重なりなし確定」になる）。作業フォルダも Pull Request もない Issue は `conflicts_with: null`。`case-fast` の未着手提案は実変更集合が未確定のため `conflicts_with: null`・`parallel_safe: false` に固定する（空の一覧との区別）。pr list 自体が成立しない場合も全対象の PR 観測を fail-closed とする。
- `parallel_safe` は `conflicts_with === []` かつ `isDependencySatisfied(...).satisfied` かつ `!requires_main_lock` のときだけ true。`conflicts_with` が `null` の候補は false とし、投入の判断は監督の裁量に委ねる（SKILL.md の裁量と学びの領域）。

### 子 Issue の実行レコードの合成

- 依存判定には `scripts/lib/wave-gate.ts`（`isDependencySatisfied`）を使う。Issue CLOSED の子は、完了かつ受入済みとして `ChildExecutionRecord` を合成する（依存判定で受入済みと読み替えられるよう、受入済みを表す acceptance を必ず設定する。語彙は `wave-gate.ts` の型定義に合わせる）。OPEN の子は未完了として合成する。`canCompleteChild` は `adf-next.ts` は直接呼ばない。`wave-gate.ts` の `isDependencySatisfied` と `real-state.ts` の `classifyResumePoint` が使う。
- `planSlotAdmissions` は依存順の投入判定だけに使い、`activeIssues` を空、`maxActive` を無限、`dependentMergeInFlight` を null に固定して時刻・スロットの制御を無効化する。

### 再利用する部品と依存の向き

`scripts/lib/` は本スキルが所有する。相対パスは `scripts/src/adf-next.ts` 基準。

| モジュール | 使うもの | 備考 |
|---|---|---|
| `../lib/real-state.ts` | `classifyResumePoint` と観測・判定の型 | 純関数。`wave-gate.ts` を import |
| `../lib/wave-gate.ts` | `isDependencySatisfied` と `ChildExecutionRecord` 等の型 | 純関数。import 文なし。`canCompleteChild` は `adf-next.ts` は直接呼ばず、`isDependencySatisfied` と `real-state.ts` の `classifyResumePoint` が使う |
| `../lib/slot_queue.ts` | `planSlotAdmissions` と型 | 純関数。`wave-gate.ts` を import |
| `../lib/sibling-changes.ts` | `detectSiblingIntersections` と型 | 純関数。`preparation.ts` を import |
| `../lib/preparation.ts` | `overlap` | 純関数。import 文なし。`sibling-changes.ts` が使う（`adf-next.ts` は直接 import しない） |
| `../lib/git-state.ts` | `observeGitState(cwd, comparisonRef)` | 唯一の git I/O。読み取り専用。`cwd` は各作業フォルダのパス |
| `../lib/collect_status_summary.ts` | gh 許可リストと読取専用 collectors | **subprocess で起動**（許可リストは非 export のため import では使えない）。`status_summary.ts` と `status_summary_types.ts` を import する |
| `../lib/status_summary.ts` | `collectStatusSummary` | 純関数。`status_summary_types.ts` を import。`collect_status_summary.ts` が import する（subprocess の中で動く。`adf-next.ts` は直接 import しない） |
| `../lib/status_summary_types.ts` | `StatusSummaryReport` 等の結果型 | subprocess 出力の解析に使う |
| `../../../agentdev-epic-tracker/scripts/lib/tracking-table.ts` | `EXECUTION_TABLE_HEADER`、`findChildRow` | 実行構成表の正規 parser。`parseStatusCell` は import しない（段階判定の状態の正は Issue state のため）。親本文の表から子番号と前提列を抽出する補助実装は `adf-next.ts` 内に置く（一覧抽出関数がなく、再利用部品の本体は変更しない） |

- 依存の向き: `agentdev-supervision`（Capability）→ `agentdev-epic-tracker`（Capability）の script 1 件。Workflow スキルの script には依存しない。
- `scripts/lib/` には上の表に載るモジュールだけを置く。
- 投影: `.agents/skills/agentdev-*` は `src/common/skills/agentdev-*` への個別 junction で、相対 import は realpath 基準で解決される。worktree では junction が伝播しないため、SKILL.md の呼出しパスは固定せず skill 解決規則で示す。

### 配布境界

- `scripts/src/adf-next.ts`、`scripts/lib/` と SKILL.md は配布境界の走査対象（`scripts/tests/**` は対象外）。`XX-123` 形の ID（REQ・DEC 等）、`ADF-COVERS(`、`docs/requirements`・`docs/decisions` のパスを書かない。`scripts/lib/` の冒頭コメントは現行の配置と役割だけを書く。依存の向きなどの開発用情報は本 Design にだけ置く。
- SKILL.md: frontmatter は `name` と `description` のみ。description は 600 字以内、内部 ID と マーカー語（soft guard / 直接起動）を含まない。30〜40 行・10 KB 以内。

### 構成要素の登録

- 配布 manifest: `src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` の `skills:` に `- agentdev-supervision` が載る。copy 投影 `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` と byte 一致が検査される。
- Design 一覧: `docs/designs/INDEX.md` の skill Design 一覧に載る。
- トレーサビリティ: `traceability/agentdev-supervision.yaml`。`component: agentdev-supervision`、`design:` は `docs/designs/skills/agentdev-supervision.md`（全行）、`implementation:` は `src/common/skills/agentdev-supervision/scripts/src/adf-next.ts`（REQ-135-001 〜 019）と `src/common/skills/agentdev-supervision/SKILL.md`（REQ-135-020）、`verification:` は `src/common/skills/agentdev-supervision/scripts/tests/adf-next.test.ts`（全行）。宣言は sidecar に集約し、Design 冒頭の ADF-COVERS(design) と sidecar の集合を一致させる。`derivations.yaml` の導出対象に含めない。
- junction: `.agents/skills/agentdev-supervision` は `src/common/skills/agentdev-supervision` への junction（`scripts/install.ps1 -Mode apply` がディレクトリ列挙で作成）。
- 型検査: `scripts/` を cwd に `tsc --noEmit`（package.json の `typecheck` script）。検証エンジンの型検査テストの対象リストは固定列挙で、この package はその対象外のため package 単独で実行する。

## 対象外

- 工程の起動・実行、排他制御・実行中台帳・起動拒否の機構（DEC-049 決定(5)）。
- 公開 command の新設（REQ-005-028）と `scripts/` 直下の公開入口（DEC-021）。
- 実行構成表を持つ親 Issue を完了させる経路の新設。親 Issue は出力に含めない。
- 工程駆動経路の監督、検証の権威の序列と監督再検証の要求条件の列挙（REQ-110 対象外と同じ）。

## 検証観点

変更誘発境界リスク（5 観点）と検証義務の投射。

| 観点 | 境界をまたぐ変化 | case-specific risk | 検証義務 |
|---|---|---|---|
| dependency boundary | `scripts/lib/` の純関数（推移: sibling-changes → preparation、real-state → wave-gate、slot_queue → wave-gate）と `agentdev-epic-tracker` の `tracking-table.ts` を相対 import | 依存する部品の変更・削除で型検査と実行が壊れる。使わないモジュールが残ると所有境界が曖昧になる | package の型検査（TS-011）、依存棚卸しを本 Design に記録 |
| client/server boundary | gh CLI と GitHub API（mergeStateStatus・Issue / Pull Request 状態）。subprocess の `--limit` 既定 10・`--max-bytes` 既定 15360 バイト | 認証失敗・空応答・未知の mergeStateStatus 値を「変更なし」と誤扱いする。0 件の正常な一覧を取得失敗と誤扱いする。既定値による切り詰め（`partial`・`ok:false`）を全件として扱う | 取得失敗時の提案 0 件と 0 件時の `unobservable` 空（TS-004）、merge_state の透過（TS-003）、`--limit` / `--max-bytes` の明示（TS-002 の呼出記録） |
| execution boundary | `bun <path>` 起動、`--root` 解決、junction 投影パスからの相対 import | 投影先から起動したとき相対 import が解決しない。worktree で junction 非伝播 | junction 経由と src パスの同一出力（TS-010）、SKILL.md にパスを固定しない |
| build/runtime boundary | `scripts/package.json`・tsconfig.json・bun.lock、`bun test` の cwd | 型検査テストの対象が固定リストでこの package が自動検査されない | package の `tsc --noEmit`（TS-011）、`bun test` を `scripts/` で明示（TS-008） |
| environment propagation boundary | manifest の 2 copy、junction 作成、source / link 両 profile | manifest の片側だけ更新すると検査が fail。worktree で junction が無い | 両 profile の配布境界（TS-007）、全量整合性チェック（TS-008） |

- 配布境界（source / link 両 profile）違反 0 件（TS-007）。
- 全量整合性チェックの全ルール合格、traceability check の全検査 pass（TS-008）。
- `bun test` は `scripts/` を cwd に実行し、全試験合格（TS-008）。検証エンジン本体の試験数は増減理由型で記録する。
- 検証 ID の意味。TS-001: 起動と引数・出力契約（subprocess と gh shim の統合経路）。TS-002: 読み取り専用・無副作用・gh 読取の部品を subprocess で起動する統一（統合経路とソース構造検査）。TS-003: JSON 出力項目の意味（io mock で全分岐）。TS-004: fail-closed と状態の読み替え（io mock で全分岐）。TS-005: SKILL.md の構造（4 要素の見出しと再実行の不変制約、配布物の host 非依存規律とスキル構造の検査への合格）。TS-007: 配布境界。TS-008: 全量整合性チェック・traceability check・`bun test`。TS-009: 決定性と無保存（統合経路）。TS-010: junction 経由と src パスの同一出力。TS-011: `scripts/` を cwd に `tsc --noEmit`。

## v4 責務分類

- **意味判断担当**: 0 件（CLI は決定論的処理のみ。提案の採否と投入は監督の裁量で、SKILL.md が裁量と学習の領域を示す）。
- **決定的処理委譲先**: `scripts/src/adf-next.ts`（段階判定・conflicts_with・parallel_safe・requires_main_lock の算出）。`scripts/lib/` の純関数と gh 読取の部品。`agentdev-epic-tracker` の `tracking-table.ts`。
- **知識提供**: 監督の基本ループ・停止条件・不変制約・裁量と学習の領域（SKILL.md）。
