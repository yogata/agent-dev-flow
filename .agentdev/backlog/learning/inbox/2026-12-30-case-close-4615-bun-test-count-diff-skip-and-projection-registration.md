---
id: 2026-12-30-case-close-4615-bun-test-count-diff-skip-and-projection-registration
created_at: 2026-12-30T21:20:00+09:00
source: case-close capture (Root Case #4615〔RU-0365〕の最終 case-close のフル suite 実行〔3 cwd 分割〕で、main root の実行値と子 Issue の検証証跡コメントに記録された作業ツリーの実行値を突合したことから)
status: inbox
---

## 2026-12-30: integrity suite の登録件数が main root と作業ツリーで 7 件差が出る。5 skip は型検査系試験の依存未解決 skip、残差は .agents/skills 投影に依存する列挙型の試験生成と整合する

- **問題事象**: `bun test ./src/common/skills/repo-agentdev-integrity/scripts/`（repo root 起動、bun 1.3.6）の登録件数が環境で変わる。main root（`.agents/skills` の junction 投影あり、node_modules 解決済み）では 1038 pass / 0 fail / 0 skip（Ran 1038 tests across 37 files）。子 Issue の検証証跡コメントに記録された作業ツリー（投影なし、node_modules 未伝播）では 1040 pass / 5 skip / 0 fail（Ran 1045 tests across 37 files）。fail は両環境とも 0。
- **発生局面**: 検証 / case-close の full suite（QG-4 観点 10、3 cwd 分割の分割①）
- **検知方法**: 子 Issue #4617（issuecomment-8211995679）と #4619（issuecomment-8211985071）の作業ツリー実行値と、main f1448b330 の main root での実行値（stdout / stderr 分離退避）の「Ran N tests across M files」突合。
- **根本原因**（特定できた範囲）: (1) 5 skip は型検査系試験が依存（typescript・@types/bun）未解決時に skip するもの。skip メッセージは `local_package_typecheck.test.ts:35`、`skill_scripts_typecheck.test.ts:44`、`case_run_scripts_typecheck.test.ts:37` に出る。main root では依存が解決済みのため skip 0。(2) 登録件数の差（1045 対 1038）は `.agents/skills` 投影の有無に依存するディレクトリ列挙型の試験生成と整合する。`skills_structure.test.ts:54-69` の getSkillDirs は junction を statSync で追跡して列挙し、`lint_skills.test.ts`、`commands_e2e.test.ts:547` も readdirSync(withFileTypes) で対象を生成する。差の 7 件がそれぞれどの試験に対応するかは特定していない（作業ツリーでの再実行は実施していない）。
- **自律対応内容**: 件数に実行環境を併記し、fail 0 と main root の基準点（1038 pass / 0 fail / 0 skip、37 ファイル）との一致で判定した。差の完全な切り分けは実施していない。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 登録件数の期待値を環境をまたいで固定しない。fail 0 と環境ラベル（実行環境・junction 伝播状態・依存パッケージ状態）の併記で比較する。skip の由来は skip メッセージの文言で判別できる。
- **再発条件**: 作業ツリーと main root で同一の integrity suite を実行して件数を突合する場合。
- **予防策候補**: 投影に依存して登録件数が変わる試験を fixture による固定入力にする（deferred `2026-12-02-bun-test-pass-count-worktree-vs-clean-clone.md` の予防策候補と同一）。件数突合の記録様式に skip の由来分類（依存未解決・投影差）を加える。
- **想定反映先**: `agentdev-quality-gates` references/qg-4-final-acceptance.md「件数突合」節（環境ラベル別の解釈）、上記の該当試験。
- **関連**: deferred `2026-12-02-bun-test-pass-count-worktree-vs-clean-clone.md`（根本原因 未特定の件）、intake `2026-12-28-case-run-4560-integrity-suite-cwd-dependent-tests-scripts-dir-form-32-fail.md`、Root Case #4615
- **タグ**: `#buntest` `#件数差` `#環境依存`
