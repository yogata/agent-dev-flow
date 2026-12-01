---
id: 2026-12-01-pr-body-numeric-claims-vs-measured-evidence
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。PR #4295 本文の初期本文の数値修正 (case-run 親の再開で修正済み)、qg4-4266/02-trace-report.md 3〜4 節 (134 findings 実測)、qg4-4266/00-verification-report.md 2.5 節 (申告の解釈差の記録))
status: unreviewed
---

# PR 本文の数値・件数の申告は実測証跡との突合で検証する (findings 数と行数の取り違え、残存箇所数の解釈差のような申告と実測のズレは突合で検出できる)

- **問題事象**: PR #4295 の初期本文の「122 findings」は、findings がある要件行 122 行を findings 数と誤記したものだった (実測は findings 134 件・findings がある行 122 行)。case-run の親が子セッションの再開時に修正した。独立検証 (分担 C) は申告と実測の突合で 134 = 134 (行 ID 単位完全比較) を確認した。また PR 本文の「採点語残存 3 箇所」という申告は learning-capture references/example.md の 1 行を数えていない解釈であり、独立検証 (A) は正確には「配布対象の残存 3 箇所 (禁止文言 2 + 試験検査文字列 1) + 範囲外 1 行」と補正して記録した (意味内容に差はない)
- **発生局面**: case-run (PR 本文作成) と case-close (独立検証の突合)
- **検知方法**: 独立検証による申告と実測証跡 (trace-compare.json、全域 grep の全件列挙) の突合
- **根本原因**: 類似する 2 つの数値 (findings 件数と findings がある行数) を本文執筆時に取り違えた。申告の集計範囲 (配布対象のみか全域か) が申告者と検証者で一致していない
- **自律対応内容**: case-run の親が実測値へ修正。独立検証は申告と実測を突合し、差異を解釈差として明示的に記録して判定に反映した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 計測前提の baseline: 2026-12-01、base main c3dc8c8dd、HEAD 39af7a1c5、トレーサビリティ check 全要件行 (findings 134 件 = base 134 件、findings がある行 122 行)。数値の申告には「何の集計か」の定義が要る
- **再発条件**: 複数の類似指標 (件数・行数・ファイル数) を含む検証結果を PR 本文へ執筆するとき
- **予防策候補**: PR 本文の数値は実測証跡の集計値から転記し、執筆後に実測との突合を行う。指標名 (findings 件数 vs findings がある行数等) を本文にも明記する
- **想定反映先**: case-run (PR 本文の執筆手順)、独立検証の突合手順
- **関連**: learning: 2026-11-30-bun-test-count-matching-ran-n.md (.agentdev/backlog/learning/inbox/、件数突合系の既存学び)、intake: 2026-12-01-pr-4295-4294-targeted-docs-guard-underreported.md (.agentdev/backlog/intake/inbox/、同 PR の申告の過少)
- **タグ**: `#PR本文` `#申告突合` `#数値` `#トレーサビリティ`
