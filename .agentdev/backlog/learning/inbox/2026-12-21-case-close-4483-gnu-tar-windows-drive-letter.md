---
id: 2026-12-21-case-close-4483-gnu-tar-windows-drive-letter
created_at: 2026-12-21T08:19:00+09:00
source: case-close capture (Root Case #4480 Wave-1 の case-close、導入検証の consumer fixture 作成で検出)
status: unreviewed
---

## 2026-12-21: Windows 環境の GNU tar は `C:/...` 形式のパスを遠隔ホスト扱いして失敗する

- **問題事象**: commit の tree を展開して consumer fixture を作るため、`git archive` で出力した tar ファイルを GNU tar に `C:/...` 形式のパスで渡して展開しようとしたところ、`tar: Cannot connect to C: resolve failed`（終了コード 128）で失敗した
- **発生局面**: Issue #4483 の完了条件 2（起動列と起動コマンドの変更後に導入検証の check が通ること）の case-close での確認
- **検知方法**: tar のエラー出力と終了コード。2026-12-21 08:18 JST に `tar -tf C:/Windows/win.ini` で再現した（GNU tar 1.35、終了コード 128）
- **根本原因**: GNU tar は `-f` の引数を `<host>:<path>` と解釈するため、ドライブ文字付きの絶対パスの `C:` をホスト名とみなす
- **自律対応内容**: tar を使わず、git の一時 index で tree を展開する形に切り替えた（`GIT_INDEX_FILE` を指定して `git read-tree <commit>` と `git checkout-index -a -f`。`.agentdev/tmp/0352-case-close/v3-4483/consumer-install-check.mjs` L29-32）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Windows で git の tree をファイルへ展開するときは、tar へ `C:/...` 形式のパスを渡さない。git の index 操作（read-tree / checkout-index）で展開するか、相対パスで渡す
- **再発条件**: GNU tar（MSYS）にドライブ文字付きの絶対パスを渡すとき
- **予防策候補**: なし
- **想定反映先**: なし
- **関連**: learning: 2026-12-21-case-close-4483-install-check-consumer-fixture（.agentdev/backlog/ 配下）
- **タグ**: `#windows` `#tar` `#git-archive`

---
