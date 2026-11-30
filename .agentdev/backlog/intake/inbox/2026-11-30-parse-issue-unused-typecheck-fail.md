---
id: 2026-11-30-parse-issue-unused-typecheck-fail
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4281 本文テスト結果、.agentdev/tmp/case-close-4257/qg4/F-qg4-viewpoints.md F-5)
status: unreviewed
---

# agentdev-gh/local の typecheck で runner-local.ts の未使用変数 (parseIssue) が 1 件 fail (base から既存)

- **課題**: `agentdev-gh/local` の typecheck (`tsc --noEmit`) で `runner-local.ts` の未使用変数 (parseIssue) が 1 件 fail する。base 7e8d6a394 から既存で、本変更起因ではない。
- **期待する処分**: parseIssue の除去または使用の判断 (既存 fail の掃除)
- **出典**: PR #4281 本文テスト結果、#4257 QG-4 (V5) F-5
- **実証根拠**: `git show 7e8d6a394:src/common/tools/agentdev-gh/local/runner-local.ts` の実測 (parseIssue は定義のみ・呼出なし。base と HEAD で当該ファイルは diff 0 行)。計測 baseline: 2026-11-30、typecheck 補完実行 exit 2 の 1 件
- **関連**: 2026-11-29-gh-local-ts6133-parse-issue-unused.md (同主題の既存 learning)
