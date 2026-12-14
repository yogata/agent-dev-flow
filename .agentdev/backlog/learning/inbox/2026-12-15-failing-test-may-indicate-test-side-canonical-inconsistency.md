---
id: 2026-12-15-failing-test-may-indicate-test-side-canonical-inconsistency
created_at: 2026-12-15T05:25:50+09:00
source: case-close capture (Root Case #4458、PR #4460 本文「Findings/ Capture候補」learning。DEL-4458-3 report「Findings / Capture候補」由来)
status: unreviewed
---

# 実装が正典 Design に合致している場合は fail しているテスト側の正典不整合（Design・Issue 本文・テスト期待の不一致）を疑う

- **問題事象**: Design（検出トークンの桁数は限定しない）・Issue 本文（3 桁の連番 ID）・テスト期待（3 桁限定）の不一致が、script 実装（桁数限定なし・正典 Design に合致）の fail として表面化した
- **発生局面**: case-run 検証（PR #4460）
- **検知方法**: fail の原因追求での実装・テスト・正典の 3 者突合
- **根本原因**: テスト期待が正典ではなく別文書（Issue 本文の言い換え）から作られていると、実装が正典どおりでも fail する
- **自律対応内容**: 実装が正典 Design に合致していることを確認した上でテスト側を修正（桁数非限定化。commit `8023ccbb7`）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: fail したときの 3 者突合（実装・テスト・正典）の順序。実装の正典合致を確認済みなら、テスト側の正典不整合を先に疑う視点が有効
- **再発条件**: テスト期待が正典以外の文書から作られ、正典とずれた場合
- **予防策候補**: テスト期待の作成時に出典（正典 Design・REQ 行）を明示し、fail 時は 3 者突合で切り分ける
- **想定反映先**: case-run 検証手順、テスト作成の確認リスト
- **関連**: PR #4460、Root Case #4458（DEL-4458-3 report）、learning: 2026-12-15-implementation-wording-range-match-canonical-before-pinning.md（同一事象の予防側の学び）
- **タグ**: `#テスト期待` `#正典不整合` `#切り分け`
