---
id: 2026-12-01-mech-input-verdicts-structured-grounds
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。launch-log.txt 01:44:45・01:45:40・01:51:43、case-close-4259/mech-premerge-run1-fail/mech-premerge-summary.json と mech-premerge/mech-premerge-summary.json、Issue #4259 完了記録コメント 7287549816)
status: unreviewed
---

# case-close 機械工程の final-acceptance-evaluation への verdicts 入力は、独立検証が書いた文章 grounds の verdicts.json をそのまま使わず、決定的検査が消費する構造化 grounds に変換したものを渡す

- **問題事象**: Issue #4259 の機械工程 pre-merge の 1 回目で final-acceptance-evaluation が fail し (verdict-derived-from-self-report ×2、closeAllowed false)、ほかの 12 step はすべて pass のまま 421 秒を消費して再実行が必要になった。原因は親の入力ミスであり工程本体の品質問題ではない
- **発生局面**: case-close (STEP-3 機械工程 pre-merge の make-mech-input.ts 実行)
- **検知方法**: mech-premerge-summary.json の exitCategory: failure と violations の verdict-derived-from-self-report ×2
- **根本原因**: make-mech-input.ts の --verdicts に独立検証の子が書いた qg4-4259/verdicts.json (grounds が文章) を渡し、決定的検査が消費する構造化された grounds (derivedFromContract、evidenceProvesSemanticProposition、evidenceUsesProcessState、counterexampleSearch、verificationScopeEvidence) へ変換した後の verdicts.json を渡さなかった
- **自律対応内容**: 入力を変換後の verdicts.json に修正して再生成し、2 回目を実行して 13/13 pass、closeAllowed true、終了判定記録 accepted true を得た (377 秒)。変換後の真偽値は取りまとめが独立検証レポートを読んで確定した判定である
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 機械工程の入力組み立てでは文章 grounds の verdicts.json を直接渡さず、変換済み構造化 grounds のファイルを指すことを実行前に確認する。計測前提の baseline: 2026-12-01 01:38〜01:51 +0900、base main 6bbf9081c、Issue #4259 head aef1b8399 (機械工程 pre-merge)、1 回目 421 秒 fail / 2 回目 377 秒 pass
- **再発条件**: 機械工程の --verdicts に、qg4-* 配下の検証子のオリジナル verdicts.json (文章 grounds) と変換後の case-close-*/verdicts.json の両方が存在する状態で前者を渡したとき
- **予防策候補**: 機械工程の入力生成手順に「変換後の verdicts.json を使う」ことを明記する (構築手順の配布物への反映は intake: 2026-12-01-mech-input-json-build-procedure-not-in-distribution.md の対象)
- **想定反映先**: case-close workflow (機械工程 pre-merge の入力生成手順)
- **関連**: intake: 2026-12-01-mech-input-json-build-procedure-not-in-distribution.md (.agentdev/backlog/intake/inbox/、同一事象の修正対象側)、launch-log.txt 01:44:45、Issue #4259 完了記録コメント 7287549816
- **タグ**: `#case-close` `#機械工程` `#入力ミス`
