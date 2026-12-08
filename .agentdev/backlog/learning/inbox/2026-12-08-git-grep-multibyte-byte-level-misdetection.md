---
id: 2026-12-08-git-grep-multibyte-byte-level-misdetection
created_at: 2026-12-08T18:40:20+09:00
source: case-close capture (PR #4404 の Findings/learning。Epic #4389 Wave 2 #4394)
status: unreviewed
---

# Windows Git Bash の git grep -E は byte-level 解釈でマルチバイト文字クラスを誤検出する

- **問題事象**: Windows Git Bash の `git grep -E "Design[「『]"` は byte-level 解釈で「・」等の隣接マルチバイト文字を誤検出する

- **発生局面**: PR #4404 (#4394) の空参照是正検証 (DEL-4394-2) の規定 grep 実行

- **解消**: 検証コマンドは node 自前検索 (JS regex・UTF-16 正確) で置換するのが安全 (本 PR の c1 検証は初回誤検出で発見し置換済み)

- **拡張知見**: DEL-4394-2 の空参照検出では「Design 後スペース+助詞」「山括弧パス」「.md 直名+バッククォート付き引用括弧」等、規定 grep (Design[「『」) が拾えない形態が実在したため、全形態をパターン化した node 自前検索を拡張版 c1 に採用した
