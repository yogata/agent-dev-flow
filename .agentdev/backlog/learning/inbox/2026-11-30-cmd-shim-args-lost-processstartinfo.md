---
id: 2026-11-30-cmd-shim-args-lost-processstartinfo
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4283 本文 Findings/intake から split rule により learning へ分離、.agentdev/tmp/case-close-4251/fix-verify/fix-verify-details.md A-2)
status: unreviewed
---

# ProcessStartInfo から .cmd shim を FileName に指定して起動すると ArgumentList の引数が失われる (NTFS ハードリンクで回避)

- **問題事象**: ProcessStartInfo (UseShellExecute=false) から .cmd shim を FileName に指定して起動すると、ArgumentList の引数が cmd.exe 経由で失われ、意図した実行にならない。CLI 不在の再現で bun を PATH に置く場合は NTFS ハードリンク経由で実体を提供する必要がある。
- **発生局面**: 検証 (CLI 不在再現試験 TS-006)
- **検知方法**: .cmd shim 経由の起動で引数が届かない観測
- **根本原因**: cmd.exe 経由起動での引数の喪失
- **自律対応内容**: NTFS ハードリンクで bun 実体を shimDir に提供した (bun の実インストールディレクトリ直追加は opencode.exe/omo.exe も解決してしまう問題を回避。shimDir は finally で削除)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: shim の型には .cmd でなくハードリンク (または junction) を使う
- **再発条件**: .cmd shim を FileName に指定して子プロセスを起動する場合
- **予防策候補**: 試験 fixture の shim 作成手順にハードリンク型を固定化する
- **想定反映先**: PowerShell 試験の fixture 手順
- **関連**: PR #4283 本文 Findings (発見元 DEL-4251-5 の TS-006 修正)、.agentdev/tmp/case-close-4251/fix-verify/fix-verify-details.md A-2 (bun ハードリンク化の実装記録)
- **タグ**: `#powershell` `#processstartinfo` `#shim`
