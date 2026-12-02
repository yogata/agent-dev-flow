---
id: 2026-12-03-skill-md-split-verbatim-move-norm-preservation
created_at: 2026-12-03T08:47:00+09:00
source: case-close capture (CC-4275-A: Issue #4275 / PR #4348 本文 Findings learning + DEL-4275-1〜8 の実観測)
status: unreviewed
---

# 大型 SKILL.md の references/ 分離は「逐語移動を先に実証してから規範保持監査」の2段手順で規範欠落ゼロを担保できる

- **問題事象**: 本文 10KB 超・200 行超の SKILL.md を 33 件スリム化する際、例外処理・詳細例・長大表を references/ へ移動すると、移動・リンク深度調整・ナビ文追加以外の意図しない言い換えが混入し、stop 条件・gate 条件・禁止事項などの規範文が SKILL.md 側から失われるリスクがあった。実際、初期バッチの分離後に規範保持監査で backlog-auto / case-ready / case-revise / learning-promote / intake-promote / case-run / phase-theme-collaboration の 7 skill において stop / gate 箇条書きの欠落を検出した（最終リビジョンでは復元済み）
- **発生局面**: 実装（DEL-4275-1〜5、2026-12-03 06:11〜07:44 JST、revision 44a38779312a200e15aa003806e4a692e9f7a629 に収束、対象 `src/common/skills/` 全 55 SKILL.md と references/）
- **検知方法**: 分離行の出所分類（439/456 行が逐語移動・15 行がリンク深度調整・2 行がナビ文・言い換え 0 の計数）と、移動後 SKILL.md の stop / gate 条件の規範保持監査。lint_skills.ts の参照整合では文の欠落は検出されない
- **根本原因**: 分離を「要約しながら書き直す編集」として扱うと規範文が自然に失われる。サイズ上限を満たすことが目的化し、本文に残すべき常時保持義務（入口判定・必須手順・禁止事項・ゲート条件・発火条件リンク・公開節名）の棚卸しが後回しになる
- **自律対応内容**: (1) 移動は逐語移動を原則とし、新規行を出所分類（逐語移動 / リンク深度調整 / ナビ文）で計数して言い換え 0 を実証、(2) その後に規範保持監査として base の見出し全保持と stop / gate 箇条書きの存否を skill 単位で点検し、欠落 7 skill 分を SKILL.md 側へ復元、(3) 公開節名（B2-1/B2-2）は変更なしで維持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（REQ-125-013 の実装内の内部手順。配布物への REQ-ID 追加・履歴注記なし）
- **横展開観点**: Epic #4271 の残課題や今後の大型文書分離（docs/ 分割、command 本文スリム化）でも同一手順を適用する。分離の単位・上限が違っても「逐語移動の実証 → 規範棚卸し」の順序は不変
- **再発条件**: サイズ上限だけを合格条件にして分離を行い、移動行の出所計数と規範棚卸しを省いた場合
- **予防策候補**: 分離 PR の品質メトリクスに出所分類の計数（逐語移動行数 / 言い換え行数）と「規範保持監査実施」を必須欄として含める。lint_skills.ts の Content 検査に規範節（stop / gate 条件）の存在確認を追加する方向の検討
- **想定反映先**: `agentdev-command-authoring` / `agentdev-skill-authoring` の分離・スリム化手順、関連 learning の promote 統合
- **関連**: Issue #4275、PR #4348、`src/common/skills/*/references/`、REQ-125-013
- **タグ**: `#skill-slimming` `#norm-preservation` `#references-split`
