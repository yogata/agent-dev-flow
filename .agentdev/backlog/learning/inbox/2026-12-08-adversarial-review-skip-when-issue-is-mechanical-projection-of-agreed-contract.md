---
id: 2026-12-08-adversarial-review-skip-when-issue-is-mechanical-projection-of-agreed-contract
created_at: 2026-12-08T16:46:33+09:00
source: case-close capture (PR #4407 の Findings/learning。Epic #4389 Wave 2 #4403。同型観測を PR #4405 の Findings/learning #4395 から統合)
status: unreviewed
---

# 対論型レビュー (adversarial-review) の skip は「Issue 本文の機械的反映で意味的決定なし」を判断基準にできる

- **問題事象**: 対論型レビューを skip する判断の正当化基準が場当たり的になりやすい。PR #4407 (#4403) と PR #4405 (#4395) の case-run は「実装方針は merge 済み canonical Design と Issue 本文配分 (再合意済み AG を投影済み) の機械的反映で、意味的決定 (関数配置・命名・データ構造選択) の新規創出が存在しない」を skip 判断の根拠にし、却下案と緩和策も記録した
- **発生局面**: PR #4407・#4405 の case-run (adversarial-review caller 共通手続の適用判断)
- **検知方法**: PR 本文 Findings の申告 (case-close の独立検証で内容を確認)
- **根本原因**: skip 判断の基準が明文化されておらず、個別判断に依存する
- **自律対応内容**: #4403 分: 却下案「責務順への再構成」は外部参照される節名の破壊リスクがあるため不採用、緩和策は AG-015 基準照合。#4395 分: 却下案「step3 内容の SKILL.md 集約配分を対論にかける」は配分自体が既に確定合意であり対論の争点を形成しないため不採用、緩和策は構造の変質を既存構造テスト (wave-gate・process-conformance・split-routing-pins・commands_e2e) が捕捉し、入力/出力節の過剰削除をこの捕捉で発見・復元した実例あり。いずれも unresolved な争点なしを確認
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし (判断基準の学び)
- **横展開観点**: 「Issue 本文が確定済み契約 (AG・RA) の機械的反映であり、意味的決定が残っていない」ことを skip 判断の明示基準として使える。外部参照される節名・行ラベルの破壊リスクがある変更は skip しない側に倒す。skip 時の代替自己反証 (却下案・緩和策・unresolved なし確認) を Findings に残す
- **再発条件**: 対論型レビューの適用判断を case-run が行うすべての実装単位
- **予防策候補**: adversarial-review caller 共通手続に「機械的反映のみの単位は skip 可・根拠と代替自己反証を Findings に明記」の基準を明文化する
- **想定反映先**: learning-promote workflow、agentdev-adversarial-review の適用基準
- **関連**: #4403・PR #4407、#4395・PR #4405、agentdev-adversarial-review skill
- **タグ**: `#adversarial-review` `#skip-criteria` `#judgment-basis`
