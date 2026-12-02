---
id: 2026-12-02-worktree-skill-bundled-template-read
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0337 / Issue #4321、PR #4327 本文 Findings の Capture 候補。root 27 最終報告 2026-12-02)
status: unreviewed
---

# worktree 上では skill 同梱テンプレートを直接読めず引用元の明示と代替読取りが必要

- **問題事象**: case-run の工程で skill 同梱の雛形 (templates 配下) を worktree 上で直接読もうとして失敗する。host root 側の実体は junction・管理外資産で、worktree には伝播しないため。
- **発生局面**: 実装 / 雛形の読込み (case-open・case-ready・record-comments の雛形参照)
- **検知方法**: 雛形ファイルの読取り失敗、または host root と worktree の内容不一致
- **根本原因**: 雛形の実体が管理外の junction 配下にあり、worktree では git 管理対象のみが存在することを、工程側が暗黙に host と同一と想定している
- **自律対応内容**: 参照元 (PR #4327 本文の引用) を明示したうえで、原本パスを指定して読み直した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: worktree で skill 同梱の参照資産を読む工程は、参照先の実在を branch 上で確認してから使う
- **再発条件**: worktree 上で skill の templates・references を読む工程
- **予防策候補**: worktree skill の整備手順に「管理外参照資産は原本パス指定で読む」を追記する
- **想定反映先**: agentdev-git-worktree skill、case-run の雛形読込み手順
- **関連**: 2026-11-30-worktree-dependency-junction-provisioning.md (同根の junction 非伝播)。baseline: PR #4327 の case 実行 2026-12-02
- **タグ**: `#worktree` `#junction` `#雛形` `#参照資産`
