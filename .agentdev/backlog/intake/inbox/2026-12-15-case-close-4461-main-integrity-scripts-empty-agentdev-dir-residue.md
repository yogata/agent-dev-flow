---
id: 2026-12-15-case-close-4461-main-integrity-scripts-empty-agentdev-dir-residue
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文「Findings/ Capture候補 / intake」。発見元: stage 1 observation。repo 外のディスク残置のため本 PR の変更対象外)
status: unreviewed
---

# main リポジトリの検証エンジン scripts 配下（原本と投影の双方）に空の `.agentdev` ディレクトリがディスク残置している

- **課題**: main リポジトリの `src/common/skills/repo-agentdev-integrity/scripts/.agentdev/`（配下に空の `tmp/` のみ）と `.opencode/skills/repo-agentdev-integrity/scripts/.agentdev/` がディスク残置している。実ファイルは 0 件で、git 管理対象外（空ディレクトリのため untracked にも現れない）。配布物と検証には影響しない
- **期待する処分**: ディスク残置の掃除（空ディレクトリの削除）。生成元が cwd 基準で `.agentdev/tmp/` を作る検証エンジンの試験または cli.ts である場合、実行後の掃除を手順に含めるかの確認
- **出典**: PR #4463 本文「Findings/ Capture候補 / intake」。Root Case #4461 の case-close で再確認
- **実証根拠**: 2026-12-15 の main root 確認で、両パスとも実ファイル 0 件、ディレクトリの最終更新は 2026-11-20T01:33:56Z（本 Case の開始前）。`git status --porcelain` は空、`git ls-files --others --exclude-standard` は 0 件。main root の cli.ts 全量は exit 0（実行ルール 20、OK 21 / NG 0）
