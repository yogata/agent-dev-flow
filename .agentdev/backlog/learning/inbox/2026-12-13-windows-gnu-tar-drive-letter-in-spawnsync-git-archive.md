---
id: 2026-12-13-windows-gnu-tar-drive-letter-in-spawnsync-git-archive
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入の独立検証で発生。Issue #4440)
status: unreviewed
---

# Windows で node の spawnSync から git archive の tar を展開するときは GNU tar のドライブ文字の解釈に注意する

- **問題事象**: `git archive <commit> -o <tar>` の出力を `tar -xf <tar> -C C:/...` で展開しようとすると `tar: Cannot connect to C: resolve failed` で失敗した。続けてバックスラッシュ区切りのパスを渡すと `C\:\\Users\\...` として扱われて失敗した
- **発生局面**: 検証（Epic #4440 の最終受入の独立検証。要件定義時点の基準点 (commit 5b94aabac) を git archive で一時展開して較正）
- **検知方法**: spawnSync の終了コードと stderr
- **根本原因**: PATH 上の tar は Git 同梱の GNU tar 1.35 で、`host:path` の形式をリモートアーカイブと解釈するため。ドライブ文字 `C:` がホスト名に当たる
- **自律対応内容**: `--force-local` を付け、tar に渡すパスをフォワードスラッシュ形式 (`C:/Users/...`) にして展開した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Windows で tar・scp 系のコマンドにドライブ文字付きの絶対パスを渡すすべての局面
- **再発条件**: Windows の GNU tar にドライブ文字付きの絶対パスを渡す場合
- **予防策候補**: 一時展開には `git worktree add --detach`、または `git archive` の zip 形式と展開を使う。tar を使う場合は `--force-local` とフォワードスラッシュを併用する
- **想定反映先**: 特になし
- **関連**: Issue #4440、`.agentdev/integrity/reports/case-close-4440-v1-ts001-calibration.meta.json`
- **タグ**: `#windows` `#git` `#ワークアラウンド`
