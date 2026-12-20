---
id: 2026-12-21-case-run-4482-bun-spawn-root-path-windows-form
created_at: 2026-12-21T04:07:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、PR #4487 本文「無効実行の内訳」と learning 候補)
status: unreviewed
---

## 2026-12-21: bun の子プロセス spawn で検証エンジンへ渡す --root は Windows 形の絶対パスにする

- **問題事象**: PR #4487 の検証で、検証エンジン（投影の cli）を bun の子プロセスとして起動し `--root` へ bash の `$PWD`（POSIX 形）を渡すと git の spawn が ENOENT で失敗した。Windows 形（`C:/` 形）の絶対パスを渡して再実行し、有効な実行とした。baseline: PR #4487 head `d8be63b67`、Windows（kernel 10.0.26300）。出所は PR 本文で、case-close では再現していない
- **発生局面**: case-run の検証（bun から検証エンジンを子プロセスで起動）
- **検知方法**: case-run が無効実行として記録し、Windows 形の絶対パスで再実行した
- **根本原因**: 未特定。bun の子プロセス spawn でのパス形式の取り扱いとみられるが、切り分けていない
- **自律対応内容**: case-run が Windows 形の絶対パスで再実行した。case-close は capture のみ
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: Windows で bun の子プロセスとして検証エンジンを起動するときは、`--root` へ `C:/` 形の絶対パスを渡す。bash の `$PWD` をそのまま渡さない
- **再発条件**: bun の子プロセスで cli を起動し POSIX 形のパスを `--root` へ渡すとき
- **予防策候補**: なし（要否は case-run の検証手順の整備で判断）
- **想定反映先**: なし（知識として保持）
- **関連**: PR #4487
- **タグ**: `#bun` `#Windows` `#検証エンジン`

---
