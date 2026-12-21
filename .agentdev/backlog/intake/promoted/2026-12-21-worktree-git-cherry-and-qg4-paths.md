# worktree git cherry 判定基準誤記と QG-4 テストパス・分割1構造不整合の是正

## 統合概要

- **統合件数**: 4件（自律確定による採用・統合）
- **要約**: worktree-operations.md L99 の「git cherry 出力が空」誤判定（2件重複統合）、qg-4-final-acceptance.md L311 の旧パス誤記、および QG-4 bun test 分割1 の copy 投影 zero-target 衝突を是正する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-24-git-cherry-criterion-sign-output.md` | high | 単独: git cherry判定基準不整合 | `src/common/skills/agentdev-git-worktree/references/worktree-operations.md:99` |
| `2026-11-25-case-run-reference-command-paths-mismatch.md` | medium | 単独: 手順書検証コマンドパス誤記 | `src/common/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md:311` |
| `2026-12-02-git-cherry-squash-merge-literal-mismatch.md` | medium | 単独: squash merge 後の git cherry 判定修正 | `src/common/skills/agentdev-git-worktree/references/worktree-operations.md` |
| `2026-12-19-case-close-4476-bun-test-split1-zero-target-structural.md` | medium | QG-4・テスト実行契約整合 | `PR #4478, .opencode/skills/repo-agentdev-integrity/scripts/` |

## 各 item の詳細（元ファイル原文抜粋）

### 2026-11-24-git-cherry-criterion-sign-output.md

- **判定理由**: worktree-operations.md 99 行目に依然として「git cherry 出力が空」という誤判定基準が残存しているため。

# worktree-operations.md の git cherry による squash merge 済み判定が実行環境の出力と合わない

- **課題**: `src/common/skills/agentdev-git-worktree/references/worktree-operations.md` の「squash merge 後の条件付き `-D` 許可」は、単一コミット構成の判定を「`git cherry origin/main {branch}` の出力が空」としている。git 2.56.1.vfs.0.1 では、upstream に同等コミットがある場合に `- <commit>` を 1 行出力するため、判定を文字どおりに適用すると squash merge 済みを未統合と誤る
- **期待する処分**: 判定基準を「`+` で始まる行がないこと」へ改める判断（`-` 行は upstream に同等コミットがあることを表す）
- **出典**: Issue #4218 の case-close（ローカル分岐 `chore/issue-4218` の削除）
- **実証根拠**: 2026-11-24 13:33 JST、git 2.56.1.vfs.0.1。`git cherry origin/main chore/issue-4218` は `- 558581b431a687a4c06f45e74953eee9b741b10c` を出力した（upstream に squash commit `c294f965d28fe56f8660123d818713fe08c43122` がある）。対照として upstream を squash commit の親にすると `+ 558581b431a687a4c06f45e74953eee9b741b10c` を出力した。分岐先端と main の AGENTS.md の blob は同一（`00899d948a425afe9766f030975696d0d242ef8e`）
- **関連 learning**: `.agentdev/learning/inbox/2026-11-24-git-cherry-minus-line-equals-squash-merged.md`

### 2026-11-25-case-run-reference-command-paths-mismatch.md

- **判定理由**: case-run 側は修正済みだが agentdev-quality-gates の qg-4-final-acceptance.md 311 行目に旧パス .opencode/skills/<integrity-detector-skill>/scripts/ が残存しているため。

# 手順書の検証コマンドのパスが実体と違う（agentdev-workflow-case-run と agentdev-quality-gates の references）

- **課題**: agentdev-workflow-case-run と agentdev-quality-gates の references は bun test 分割①の起動パスとして `./.opencode/skills/<integrity-detector-skill>/scripts/` を記載するが、配下の tracked な `*.test.ts` は 0 件で検査にならない。原本は `./src/common/skills/repo-agentdev-integrity/scripts/` で、pre-push と `local_verification_gates.test.ts` はこちらを使う。agentdev-workflow-case-run の references が checker の起動パスとして書く `scripts/check_distribution_boundary.ts` も実在しない（実体は `trusted-distribution-gate/check_distribution_boundary.ts`）
- **期待する処分**: references の記載パスの修正判断
- **出典**: PR #4225 本文「Findings/ Capture候補」の intake 6 件目（取りまとめが最終 gate で追加した記録）。全文は PR コメント 7139211529「Findings と Design 確定候補の詳細記録」
- **実証根拠**: 誤ったパスでの起動は `22 files were searched` で exit 1（`C/buntest-integrity-1.stderr`、`G/prhead-buntest-integrity.stderr.txt`）。正しいパスでは 1449 pass / 0 fail（`G/prhead-buntest-integrity2.*`）
- **関連 learning**: `.agentdev/backlog/learning/inbox/2026-11-25-delegate-command-prelaunch-zero-target-check.md`
- **追記（2026-11-25・Epic #4220 の case-close）**: case-auto の取りまとめの最終報告 (2026-11-25 09:52:50+09:00) も同じ 2 か所 (`agentdev-workflow-case-run/references/delegation-and-result.md:52`、`agentdev-quality-gates/references/qg-4-final-acceptance.md:331`) を指摘した。この Case では修正していない

### 2026-12-02-git-cherry-squash-merge-literal-mismatch.md

- **判定理由**: worktree-operations.md に「git cherry の出力が空」とのみ記載され squash merge 済みの `- <sha>` 出力と矛盾したまま残存しているため。

# worktree-cleanup-procedures.md の git cherry 判定は squash merge 済みだと字義どおり成立しない

- **課題**: `src/common/skills/agentdev-git-worktree/references/worktree-cleanup-procedures.md` 88 行目の単一 commit 構成の判定が「`git cherry` の出力が空」となっている。squash merge 済み branch では `- <sha>` の 1 行が出力される (`-` は main 側に等価 commit があることを示す) ため、字義どおりでは判定が成立せず、括弧書きの意図で解釈する必要がある
- **期待する処分**: 88 行目の判定条件を merge 形態を区別した文言 (例: 「`git cherry` の出力が空、または行頭 `-` の行のみ」) へ正規経路で修正する
- **出典**: Issue #4321 の後片付け (branch `refactor/issue-4321` は squash merge 済みで削除。root 27 最終報告)
- **実証根拠**: squash merge 済み branch で `git cherry` を実行すると出力が空ではなく `- <sha>` の 1 行になることの観測 (2026-12-02、Issue #4321 の後片付け)
- **関連**: Issue #4321、PR #4327

### 2026-12-19-case-close-4476-bun-test-split1-zero-target-structural.md

- **判定理由**: QG-4 bun test 正規形の分割①が copy 投影の tests 非配布構造と衝突し対象 0 件で exit 1 となるため実行契約の是正が必要。

# QG-4 bun test 正規形の分割①が copy 投影の tests 非配布により対象 0 件で exit 1 を返す

- **課題**: QG-4 bun test フル suite 正規形の分割①（./.opencode/skills/repo-agentdev-integrity/scripts/）は、copy 投影（.opencode/skills/repo-agentdev-integrity）が tests を配布しない構成のため、main root・worktree の両環境でテスト対象 0 件となり bun test が exit 1（filters did not match）を返す。実質的な検証は producer 側 tests の分割②実行に移管されている
- **期待する処分**: 正規形の分割①の対象定義と実在構造の現行差分の整理
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: 最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07（2026-12-19）の bun test フル suite 正規形（3 cwd 分割）の分割① bun test ./.opencode/skills/repo-agentdev-integrity/scripts/ で対象テストファイル 0 件・bun test は対象不在で exit 1。記録は PR #4478 本文のテスト結果節と検証差分。関連: REQ-131・QG-4 正規形
