---
id: 2026-11-30-bash-while-read-trailing-newline
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4285 本文 Findings/learning、scripts/self/supervisor-bridge/ocenv の DESIGN NOTES、Issue #4268 検証証拠コメント 7269871689)
status: unreviewed
---

# bash の while read はコマンド置換で末尾改行が除去された最終行も処理する (ヒアドキュメント + NUL 区切りで値の末尾改行を完全に保持できる)

- **問題事象**: 環境変数の値引き渡しで「コマンド置換の結果は末尾改行が除去される」ことを前提に shell 変数経由で値を組み立てると、値の末尾改行の扱いがデータフロー仕様と不一致になる。bash の while read はコマンド置換で末尾改行が除去された最終行も処理する (PR #4285 の ocenv 値引渡し機構の設計前提として実測)
- **発生局面**: case-run (PR #4285 の ocenv 実装)
- **検知方法**: ocenv.test.ts の末尾改行保持試験 (厳密一致 assert) の実測
- **根本原因**: bash のデータフロー仕様 (コマンド置換は末尾改行を除去するが、while read は最終行を処理する)
- **自律対応内容**: 値の末尾改行を完全に保持する設計としてヒアドキュメント + NUL 区切りの組合せを採用した (ocenv の name=value 引数配列による env(1) 渡し)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: bash で値の末尾改行を保持する必要がある処理では、コマンド置換を経由させずヒアドキュメント + NUL 区切りを使う
- **再発条件**: 環境変数やファイルの値をコマンド置換で取得して shell 変数へ渡す場合
- **予防策候補**: 末尾改行を含む値の経路には厳密一致 assert の試験を付ける
- **想定反映先**: docs/knowledge (bash の値引き渡し)、supervisor-bridge 類の shell 実装
- **関連**: PR #4285 本文 Findings/learning、scripts/self/supervisor-bridge/ocenv の DESIGN NOTES、2026-11-30-design-finalize-candidates-pr-4285.md (値引渡し機構の intake、.agentdev/backlog/intake/inbox/)
- **タグ**: `#bash` `#値引き渡し` `#末尾改行`
