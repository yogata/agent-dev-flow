---
id: 2026-12-02-host-root-reporoot-residue-mixing
created_at: 2026-12-02T14:00:00+09:00
source: case-close capture (RU-0337 / Issue #4321。root 27 最終報告 2026-12-02)
status: unreviewed
---

# host root を repoRoot にすると並行工程の未追跡資産が residue 検査に混入し得る

- **問題事象**: 検査の `--root` を host root に向けると、別工程が host root に置いた管理外の作業資産 (tmp・空ディレクトリなど) が residue 検査の結果に混入し、本来の対象と無関係な残滓として数えられる。
- **発生局面**: 検証 / residue・残滓検査
- **検知方法**: 検査結果に自工程が触れていないパスが現れる
- **根本原因**: repoRoot の解決先が「その時点の作業場所」ではなく共有の host root になるため、複数工程の資産が同一視される
- **自律対応内容**: 検査は worktree 側を `--root` に指定して実行し、host root 由来の項目は並行工程のものとして除外した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 検査の root 指定は worktree を既定とし、host root は明示指定時のみ
- **再発条件**: 並行工程が共存する環境で host root を検査 root にする場合
- **予防策候補**: 検査 runner が root に host root を受け取ったとき並行資産の除外を明示させる
- **想定反映先**: 検査 runner の引数処理、worktree skill
- **関連**: 2026-12-02-worktree-skill-bundled-template-read.md。baseline: Issue #4321 の post-merge 検査 2026-12-02
- **タグ**: `#reporoot` `#検査` `#並行工程`
