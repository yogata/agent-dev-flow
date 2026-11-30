---
id: 2026-11-30-opencode-verification-cwd-and-launch-path-matter
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文 Findings/learning)
status: unreviewed
---

# 検証エンジンの実行結果は起動 cwd と checker 起動経路 (src 側 vs copy 投影側) の組合せで変わる

- **問題事象**: worktree での検証エンジン実行は、起動 cwd (host root vs worktree) と checker 起動経路 (src 側 vs copy 投影側) の組合せで検査対象集合が変わり得る。単一形態の実行だけでは検証の被覆を正確に説明できない。
- **発生局面**: 検証 (case-run / 独立検証)
- **検知方法**: 同一実行の複数形態での結果対照 (PR #4282 で両形態を記録)
- **根本原因**: checker の起動経路と cwd が走査集合の解決 (投影の所在) に影響する
- **自律対応内容**: pre-push 相当の検証を worktree cwd かつ copy 投影側起動で実施し、両形態の結果を検証記録に併記した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: checker の検証記録には cwd と起動経路を環境ラベルとして必ず含める
- **再発条件**: host root から src 側 checker を --root 指定で起動して worktree を検査するなど、hook と異なる形態で検証した結果を hook 通過の根拠に使う場合
- **予防策候補**: 検証手順のテンプレートに cwd・起動経路の記載を必須化する
- **想定反映先**: 配布系検証の環境ラベル契約
- **関連**: 2026-11-29-integrity-wrapper-skip-path-resolution.md (起動経路由来の差異の既存学び)
- **タグ**: `#checker` `#起動経路` `#環境ラベル`
