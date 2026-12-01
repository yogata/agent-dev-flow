# main root 実体 + --root 指定による読取系 checker 実行手順

> **文脈**: 本ファイルは `agentdev-git-worktree` の worktree 構造的制約のうち、junction 未伝播の checker・gate を main root 実体から `--root <worktree root>` 指定で実行する手順を定義する（agentdev-git-worktree-test-fallback Design 由来）。
> junction 依存 checker の skip 挙動は [worktree-verification-environment.md](worktree-verification-environment.md)、分岐の入口は [worktree-operations.md](worktree-operations.md) の分岐表である。

**前置確認（.opencode 状態の実測）**: checker 起動前に worktree 内の `.opencode/` の実在構成を実測して確認する。worktree 内では `.opencode/skills/` に git 管理対象の repo 検査基盤実体（`repo-` プレフィックス検査基盤の skill）のみが存在し、`agentdev-*` junction は伝播しない。この前置確認は、main root 実体側起動へ切替すべき対象（junction 系 skill scripts・plugins 系 gate）を事前に特定するために行う。

```bash
# worktree 内 .opencode/skills の実在構成確認（git 管理対象実体と junction の区別）
ls .opencode/skills/
ls .opencode/plugins/ 2>/dev/null || echo "(plugins junction 未伝播)"
```

junction 系 skill scripts および plugins 系 gate を用いる検査で、skip せずに実行する必要がある読取系 check は、main root 実体から `--root <worktree root>` 指定（必要に応じ `--files` 併用）で実行できる。
worktree 内から `.agents/skills/agentdev-*` 配下の script を直接実行すると junction 未伝播により Module not found で失敗するため、script の起動パスを main root 実体側へ置き、検査対象だけを worktree へ向ける。

`.opencode/plugins/` 配下の junction も worktree へ未伝播である。textlint final gate（`agentdev-textlint-guard` plugin）も同様に、配布投影実体を直接起動せず、src 側原本の main root 実体から起動する。実在引数は `--root <project-root>` と `--json` であり、`--files` は受け付けない。そのため gate は検査対象 root 全体に対して実行し、変更ファイル限定が必要な場合は `--files` 併用に対応する checker 側の gate で行う。

手順:

1. **host repo root（メインリポジトリルート）を cwd として**、script 実体を `bun <path>` 形式で起動する。cwd は `git rev-parse --show-toplevel` が `.worktrees/` を含まない main root を返す位置（実行担当サブエージェントの host repo root）である
2. 検査対象の worktree root を `--root <worktree root>` で指定する（絶対パスを推奨。相対パスは実行時のカレントディレクトリ基準で解決される）
3. `--root` のパス形式は **forward slash 形式の Windows 形式パス（`C:/Users/...` 形式）に統一する**。**MSYS 形式パス（`/c/Users/...`）は禁止する** — MSYS 形式は Windows プログラム側のパス解決で実在しない root として扱われ、checker の fail-closed 契約により検査対象が見かけ上全件 missing となる。bash は引用符なしの Windows 形式パス（backslash）を escape 解釈して backslash を落とすため、引数段階でパスが破損する。破損した root は存在しない root として扱われ、checker の fail-closed 契約により検査対象が見かけ上全件 missing となる恐れがある
4. 変更ファイル限定検査では `--files` を併用する（`--files` と `--base-ref` は排他。worktree 上のコミット前検証では untracked ファイルを含む `--files` による明示指定を標準とする。`--files` は checker の workflow profile の対象に一致するファイルを指定する。docs/** 変更を含まない PR では `--workflow case-run` の gate がスキップ対象となるため、文書品質の targeted 検査は `--workflow docs-check`（全ファイル対象）で行う）

実行手順例（代表検査。`<worktree 絶対パス>` は検査対象 worktree の root に置換する）:

```bash
# targeted docs guard（--root 対応、--files 併用。検証エンジン cli.ts の --workflow モード）
bun run .opencode/skills/repo-agentdev-integrity/scripts/cli.ts --workflow case-run --root <worktree 絶対パス> --files src/common/skills/agentdev-git-worktree/references/worktree-operations.md --json

# traceability check（--root 必須。--req は対象要件行 ID のカンマ区切り個別指定のみ。.. 範囲構文は非対応）
bun src/common/skills/agentdev-traceability/scripts/src/check.ts --root <worktree 絶対パス> --req REQ-{NNNN}-{MMM}

# textlint final gate（plugins 系 gate。src 側原本の main root 実体から起動し、検査対象 root に worktree を指定。対応引数は --root と --json）
bun run src/opencode/plugins/agentdev-textlint-guard/gate.ts --root <worktree 絶対パス>

# 契約テスト（配布物の構造様式を固定する *.test.ts。--root を取らないため main root 実体側の状態が検査対象になる）
bun test ./.opencode/skills/repo-agentdev-integrity/scripts/skills_structure.test.ts
```

制約:

- **読取系 check の実行のみに限定**: main 側 root での実行は読取系 check の実行のみに限定する。書込み・状態変更を伴う操作（索引再生成、auto-fix 等）を main root 実体から実行しない
- **結果混在禁止**: worktree 内検査結果と main root 実体からの検査結果を混在させない。実行記録には環境ラベル（実行環境: main root 実体、検査対象: `--root` 指定の worktree root、ブランチ名・HEAD hash、junction 伝播状態）を付す。環境ラベルの記録運用は [worktree-bun-test-environment.md](worktree-bun-test-environment.md)「bun test 実行の環境前提」に従う
- **検査対象状態の明示**: `--root` を取らない契約テストを main root 実体から実行した場合、検査対象は main root 実体側の状態であり、worktree 内の未マージ変更は含まれない。worktree 内の変更を検査する契約テストは構造系テスト fallback（[worktree-verification-environment.md](worktree-verification-environment.md)「junction 依存 checker の skip 挙動」参照）を用いる

QG-4 の traceability check における main 側 root 再実行の前提手順との相互参照は、`agentdev-quality-gates` references `qg-4-final-acceptance.md`「traceability check の横断 durable state 前提手順」を参照する。
