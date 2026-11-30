---
id: 2026-11-30-powershell-utf8-io-corruption
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4283・#4281 本文 Findings/learning)
status: unreviewed
---

# PowerShell のリダイレクト・パイプ経由の UTF-8 I/O は cp932 再符号化で壊れる (node 経由に統一する)

- **問題事象**: PowerShell のリダイレクト演算子 (`>`) による bun/node コマンド出力の退避は cp932 再符号化で UTF-8 出力を破壊する。パイプ経由の UTF-8 読み込みでも文字列比較が壊れる (PR 本文のセクション検証で日本語見出しが一致しない事象)。
- **発生局面**: 検証 (証跡退避・PR 本文検証)
- **検知方法**: 退避ファイルの文字化け、セクション検証の不一致の観測
- **根本原因**: PowerShell 標準 I/O の cp932 再符号化
- **自律対応内容**: node の spawnSync + writeFileSync (utf8 明示) / execFileSync (明示 UTF-8) で退避・読込を統一した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: Windows で日本語を含む I/O は node 経由に統一する
- **再発条件**: PowerShell リダイレクト・パイプで UTF-8 を読み書きする場合
- **予防策候補**: 検証スクリプトのテンプレートに node 経由の I/O を固定化する
- **想定反映先**: 検証 runner のテンプレート
- **関連**: 2026-11-25-pwsh-pipe-stdout-cp932-mojibake-ascii-assertion.md (同趣旨の既存学び)、docs/knowledge/windows-powershell-bulk-io-corruption.md (既存知識文書)
- **タグ**: `#powershell` `#cp932` `#utf-8` `#証跡退避`
