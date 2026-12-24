---
id: 2026-12-24-case-close-4490-local-runner-tests-temp-dirs-in-tracked-tree-not-ignored
created_at: 2026-12-24T15:26:45+09:00
source: case-close capture (Root Case #4490〔RU-0353〕の case-close。QG-4 独立検証の並行実行での偽の dirty 検出を起点に実ツリーを確認して検出)
status: unreviewed
---

# agentdev-gh の Local 版の試験が Git 管理対象内に一時ディレクトリを作り、中断時に残存する

- **課題**: `src/common/tools/agentdev-gh/local/tests/runner-local.test.ts` は一時ディレクトリを試験ファイルと同じ Git 管理対象のディレクトリへ作る（42 行 `tmp-local-runner-`、48 行 `tmp-local-body-`、66 行 `tmp-local-git-`。いずれも `fs.mkdtempSync(path.join(import.meta.dir, …))`）。`.gitignore` は GitHub 版の `src/common/tools/agentdev-gh/tests/tmp-runner-cli-*`（32 行）だけを無視し、Local 版の `local/tests/tmp-local-*` に該当する規則がない（`git check-ignore` はディレクトリとその配下のファイルのいずれにも終了コード 1）。各試験は本文の末尾で `fs.rmSync` で削除し、本文ファイル用のディレクトリは afterAll で削除する。実績として `src/common/tools/agentdev-gh/local/tests/tmp-local-git-UVDHcY`（2026-11-20 14:41:40 +09:00 作成、子 0 件の空ディレクトリ）が main の作業ツリーに残存している。残存に至った経緯は確認していない。影響は 2 つある。(1) 試験の実行中は未追跡ファイルが `git status` に現れ、並行して動く `git status` の前提確認が dirty と判定する。(2) 空ディレクトリは Git 上は不可視のため、残存は `git status` では検出できない
- **期待する処分**: 修正対象の候補は、`.gitignore` へ `src/common/tools/agentdev-gh/local/tests/tmp-local-*` を追加すること（GitHub 版の 32 行と同様）、一時ディレクトリの作成先を Git 管理対象外へ移すこと、後始末を試験の成否によらず実行すること、の組み合わせ。残存した空ディレクトリ 1 件の扱い（削除の要否）も判断に含める。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う
- **出典**: `src/common/tools/agentdev-gh/local/tests/runner-local.test.ts` 42・48・55 から 59・66 行と各試験末尾の `fs.rmSync`、`.gitignore` 32 行。Root Case #4490（RU-0353）の case-close
- **実証根拠**: baseline main 66182dd47c566e88a9d7bc6cb695c26dcd3bae8d（2026-12-24、ローカルの main = origin/main）。`tmp-local-git-UVDHcY` の実在、作成日時 2026-11-20T14:41:40+09:00、子 0 件をディレクトリの属性で確認した。`git check-ignore -v -- src/common/tools/agentdev-gh/local/tests/tmp-local-git-UVDHcY` と `git check-ignore -v -- src/common/tools/agentdev-gh/local/tests/tmp-local-body-abc/x.md` はいずれも終了コード 1。Root Case #4490 の case-close の独立検証では、Local 版の `bun run test` の実行中に `tmp-local-body-*` が未追跡として生成され、並行検証の前提確認が停止した
