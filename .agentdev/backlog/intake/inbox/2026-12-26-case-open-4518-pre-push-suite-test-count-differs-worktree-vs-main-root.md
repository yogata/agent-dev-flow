---
id: 2026-12-26-case-open-4518-pre-push-suite-test-count-differs-worktree-vs-main-root
created_at: 2026-12-26T05:34:00+09:00
source: case-open capture (Root Case #4518〔RU-0356〕の case-open。定義枝と main の 2 回の push における pre-push Step 2 の suite 実行結果の比較)
status: unreviewed
---

# pre-push の suite は実行環境 (worktree と main root) で登録される test 数と skip 数が変わる

- **課題**: pre-push の Step 2 が実行する `bun test ./src/common/skills/repo-agentdev-integrity/scripts/` は、試験ファイルが同一でも実行環境によって結果の件数が変わった。Case 専用 worktree (`.worktrees/4518-definition`、HEAD f00ac3eb8) では 1003 pass / 5 skip / 0 fail (1008 tests across 32 files)、main root (HEAD 785a81344) では 1001 pass / 0 fail (1001 tests across 32 files)。両 commit 間で `src/common/skills/repo-agentdev-integrity` 配下の差分はない (`git diff --stat` が空)。差の 7 件 (登録件数) と skip 5 件の内訳は特定していない。既存の intake item は skip 2 件 (devDependencies 不在の typecheck 試験、1005 tests) を記録しており、今回の worktree は skip 5 件で登録件数も main root と異なる。QG-4 の証拠を worktree と main root で比べるとき、件数の差が変更起因か環境起因かの判別を妨げる。
- **期待する処分**: 依存の有無、junction や配置の有無、走査対象のディレクトリ構成など、環境によって test の登録や skip が変わる条件を特定する。そのうえで、pre-push の suite の実行形態に環境の前提を明記するか、登録件数が環境で変わらない形にする。RU-0356 の ACT-DESIGN-008 (検証ゲート Design の worktree 環境の前提の明記) と RU-0357 (worktree の依存整備と操作の手順) の参照情報とする。選択は intake pipeline の判断に委ねる。
- **出典**: Root Case #4518 (RU-0356) の case-open。定義枝の push (2026-12-26 05:21 JST) と capture commit の push (2026-12-26 05:32 JST) の pre-push 出力。既存の記録は `.agentdev/backlog/intake/inbox/2026-12-25-case-close-4504-pre-push-suite-skip2-dependencies-absent.md`。
- **実証根拠**: (1) worktree の push の集計は「 1003 pass / 5 skip / 0 fail / 4630 expect() calls / Ran 1008 tests across 32 files. [9.42s]」であった。(2) main root の push の集計は「 1001 pass / 0 fail / Ran 1001 tests across 32 files. [15.74s]」で skip 行はなかった。(3) `git diff --stat 785a81344 f00ac3eb8 -- src/common/skills/repo-agentdev-integrity` は空である。(4) hook (`scripts/git-hooks/pre-push`) の 8 行目は `REPO_ROOT="$(git rev-parse --show-toplevel)"` で push を実行した checkout の root を定め、18 行目は `cd "$REPO_ROOT"` で当該 suite を起動する。保存した出力に試験単位の行はなく (既定の reporter は非 TTY で集計のみを出力)、内訳の特定には至っていない。

追加観測 (Root Case #4528〔RU-0357〕の最終 case-close、2026-12-27):
- 同じ事象が別の Case でも同じ差の形で再現した。Design 確定 PR #4534 と PR #4535 の作業ツリー (`.worktrees/4528-chore`) での pre-push Step 2 は 2 回とも「1016 pass / 5 skip / 0 fail / Ran 1021 tests across 34 files」であり (2026-12-27 00:19 JST と 00:40 JST)、main root (HEAD e6acc3e263090930de6a6cb6f5b38611e07cb9e6) では「1014 pass / 0 fail / Ran 1014 tests across 34 files」であった (2026-12-27 00:43 JST の単独の `bun test` と 00:48 JST の pre-push 本体の 2 回)。差は登録件数 +7 件と skip 5 件であり、#4518 で観測した差 (1008 対 1001 の +7 件、skip 5 件) と同じ形である。
- 今回の差は試験ファイルの差分に由来しない。PR #4534 (main の commit 86cb5866c) と PR #4535 (main の commit e6acc3e26) の差分は Design 文書のみであり、`git diff --name-only 9a3fa4c61 e6acc3e26 -- src/common/skills/repo-agentdev-integrity/` は空である (9a3fa4c61 は PR #4534 の merge 前の main)。
- 2 Case で差の形が同じ (+7 件、skip 5 件) であることから、作業ツリーの環境だけで登録される 7 件の試験 (うち 5 件は skip) が固定している可能性がある。内訳の特定には今回も至っていない。

追加観測 (Root Case #4575〔RU-0362〕Epic の最終 case-close、2026-12-29):
- 3 Case 目で同じ差の形が再現した。子 #4580 の case-close による作業ツリー (`.worktrees/4580-chore` @ ead143834、bun 1.3.6) でのフル suite 事前実行は分割①「Ran 1045 tests across 37 files（1040 pass / 5 skip / 0 fail）」、分割②「Ran 3128 tests across 138 files（3123 pass / 5 skip / 0 fail）」であった。最終 main a8acd2c57 の main root での正規形実行 (2026-12-29 08:20〜08:30 JST、bun 1.3.6、3 分割を直列) は分割①「Ran 1038 tests across 37 files（1038 pass / 0 fail）」、分割②「Ran 3121 tests across 138 files（3121 pass / 0 fail）」で、差は登録件数 +7 件と skip 5 件 (#4518・#4528 と同一の形)。
- 今回は差が試験ファイルの差分に由来しないことを tree hash で確認した。`git rev-parse ead143834^{tree}` と `git rev-parse a8acd2c57^{tree}` はともに 5abc311722563761bd6f13595f7d5a3ba7c980e2 で同一 tree であり、`git diff --name-only fcc3246b4..main -- '*.test.ts' 'bunfig.toml'` は空、追跡対象の試験ファイル 150 件 (src 138 + scripts 12) が分割②③の和集合と一致した。差は作業ツリーの cwd だけで登録される試験に由来し、試験の削除・無効化ではない。main root では 3 分割とも skip 0・fail 0 であった。
- 分割③は逆方向の差 (main root 264 件 / 16 ファイル、作業ツリー 225 件 / 12 ファイル) で、main root の `.opencode/plugins/` 配下 2 junction が src/opencode/plugins/ へ伝播しているため plugins の試験 4 ファイル (39 件) が分割③に加算される (分割② との重複)。作業ツリーでは junction 未伝播のため欠落する。
