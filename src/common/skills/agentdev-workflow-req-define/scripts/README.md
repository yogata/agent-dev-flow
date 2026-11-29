# `agentdev-workflow-req-define` scripts

Deterministic procedures for local draft-section assembly and inspection. These scripts preserve existing content outside the requested edit and return compact JSON evidence.

## Contents

```text
scripts/
├── package.json
├── tsconfig.json
├── lib/
│   ├── result.ts
│   ├── fs-helpers.ts
│   └── markdown-heading.ts
├── src/
│   ├── assemble-draft-section.ts
│   └── evidence-match.ts
└── tests/
    ├── assemble-draft-section.test.ts
    ├── evidence-match.test.ts
    └── real-path-assembly.test.ts
```

`lib/markdown-heading.ts` は共有 lib（正規所有は `agentdev-artifact-validation` scripts/lib）の supported lib interface 再エクスポートであり、実体は本ディレクトリに置かない。コード囲みは行頭のバッククォート 3 つを区切りとし、HTML コメント内の区切りは無視する。

## Contract

- Input: stdin JSON with `operation` (`replace` or `append`) and `target_file`.
- Replace requires `target_area`, `old_text`, and `new_text`; `expected_old_count` defaults to 1.
- Append requires `anchor` and `content`.
- Empty or whitespace-only append content is rejected.
- Target headings use exact text matching, with optional Markdown heading-prefix normalization, following the `search-target-area.ts` matching rule. Pseudo-headings inside code fences and HTML comments are excluded, and the assembled output preserves the original line endings (CRLF / LF) of untouched text byte-for-byte.
- Precondition or postcondition failures return `ok: false` JSON and a non-zero exit code. A successful default run returns a compact diff and evidence without modifying the file. `--write` applies the assembled content.
- The result identifies the file, exact heading and line, operation, match and replacement counts, pre/post checks, compact changed-line diff, and evidence including the target version hash, old-text and new-text hashes, check scope (position), expected count, execution conditions, checker version/settings, result-affecting references, check and diff summaries, and timestamp. `evidence-match.ts` requires matching conditions and summaries with positive check counts and all checks successful, and identifies whether assembly or inspection is invalidated. Missing or malformed evidence on either side and failed checks (`all_ok: false`) are never reused. The timestamp is required but its value is not compared.
- `.agentdev/drafts/` is not used for script inputs, outputs, or temporary files.

## Run

```bash
bun test ./src/common/skills/agentdev-workflow-req-define/scripts/
bun run --cwd src/common/skills/agentdev-workflow-req-define/scripts typecheck
```
