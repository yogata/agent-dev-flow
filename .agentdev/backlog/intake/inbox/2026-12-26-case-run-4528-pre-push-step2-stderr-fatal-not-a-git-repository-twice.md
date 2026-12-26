---
id: 2026-12-26-case-run-4528-pre-push-step2-stderr-fatal-not-a-git-repository-twice
created_at: 2026-12-26T23:36:00+09:00
source: case-run capture (Root Case #4528〔RU-0357〕の第 3 工程の子 2 件 (子 Issue #4530・#4531) の case-run、独立検証、取りまとめ側の再実行からの観測)
status: unreviewed
---

# 検証エンジンの試験スイートは、git の作業ツリーでない文脈で起動した git のエラー出力を stderr にそのまま出す

- **課題**: 検証エンジンの試験スイート (`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`) を実行すると、stderr に `warning: in the working copy of '.gitignore', LF will be replaced by CRLF the next time Git touches it` が 1 行と `fatal: not a git repository (or any of the parent directories): .git` が 2 行出る。終了コードは 0 で fail は 0 件であり、試験は合格している。pre-push の Step 2 でも同じ 3 行が現れるため、push の log に失敗のように見える行が残る。実行担当、独立検証担当、取りまとめ側のいずれの実行でも同じ 3 行が現れた。
- **期待する処分**: 試験が git の作業ツリーでない一時ディレクトリで git を起動する意図 (判定できない場合の分岐の確認など) を保ったまま、子プロセスの stderr を試験が受け取って出力しない形 (stdio の stderr を pipe にして試験内で確認する、または一時ディレクトリを git init する) へ寄せることを検討する。CRLF の警告は試験が一時ディレクトリに書く `.gitignore` に由来すると考えられるため、同じ対応で解消できるかを確認する。
- **出典**: Root Case #4528 (RU-0357) の第 3 工程の子 2 件の case-run。実行担当の記録 (PR #4532・PR #4533 本文)、独立検証の報告、取りまとめ側の再実行 (main 0ad52079e で 1014 pass / 0 fail、HEAD 3db4018eb の作業ツリーでの pre-push Step 2 は 1016 pass / 5 skip / 0 fail)。
- **実証根拠**: (1) main 0ad52079e で `bun test ./src/common/skills/repo-agentdev-integrity/scripts/` の stderr を分離して捕えると、上記の warning 1 行と fatal 2 行であった (終了コード 0、1014 pass / 0 fail、34 ファイル)。`fatal:` の行は標準出力の `Ran 1014 tests` より前に現れる。(2) 作業ツリー `.worktrees/4531-chore` (HEAD 3db4018eb) での `git push --force-with-lease` の pre-push Step 2 の出力にも同じ 3 行があった。(3) `scripts/rules/untracked-residue.test.ts` の 44 行目は `result.stderr` が `git ls-files` を含むことを期待しており、git の作業ツリーでない文脈で git を起動して stderr を確認する試験が存在する。発生源の試験の特定はしていない。
