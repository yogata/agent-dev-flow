---
id: 2026-12-08-adversarial-review-skip-case-close-slimming-4394
created_at: 2026-12-08T18:40:20+09:00
source: case-close capture (PR #4404 の Findings/learning。Epic #4389 Wave 2 #4394)
status: unreviewed
---

# adversarial-review skip: case-close スリム化 (#4394) も既確定 Design の機械的反映

- **判定**: PR #4404 (#4394 case-close スリム化) の adversarial-review は非発動 (skip)。実装方針が既確定 Design (case-close.md・close-procedures.md) と Issue 完了条件 1〜6 の機械的反映で、意味的決定 (関数配置・命名・データ構造選択) が存在しない。変更は Markdown 行編集とスクリプトコメント・テスト期待値更新が主体

- **代替自己反証**: 却下案 1 = SKILL.md に安全境界を 6 行の節で追加する案 (既存 STEP 表・箇条書きで worktree 分離・配布物ゼロ汚染・QG-4 進行阻止が意味残存するため欠落行 2 行の追加に最小化、コンテキスト増を回避)。却下案 2 = scripts 内 Design 参照を docs/ 相対参照へ変換する案 (配布物ゼロ汚染違反のため却下、参照除去と配布物内名レベル参照へ)

- **緩和策**: 除去した「機械工程の script 呼び出し契約」の参照先を配布物内 scripts/README.md (実際の script 契約の所在) へ接続。unresolved な争点なし
