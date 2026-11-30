---
id: 2026-12-01-copy-projection-excludes-scripts-tests-sync-not-needed
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。PR #4293 本文 Findings/learning、Issue #4264、qg4-4264/00-verification-report.md 節 7 所見 9)
status: unreviewed
---

# copy 投影 (.opencode/skills/repo-agentdev-integrity/) は scripts/tests/ を投影に含まない。試験の変更は投影同期を要しない。委譲の指示が正典 Design と不一致のときは実測を優先し違いを報告する

- **問題事象**: Issue #4264 の委譲の open_items に「新規試験ファイルも copy 投影へ置く」(投影同期) という指示があり実態と不一致だった。copy 投影は scripts/tests/ を投影に含まない (97 ファイル・base から変化なし) ため、試験の変更は投影同期の対象にならない
- **発生局面**: case-close (QG-4 独立検証での投影構造の実測と PR 本文への記録)
- **検知方法**: 独立検証による投影構造・manifest・全量整合性 pass の実測 (IR-016・IR-068 は実構造で pass)
- **根本原因**: manifest はスキル集合 (ディレクトリ単位) の検出ビューであり、ファイル単位の投影対象を持たない。委譲書の open_items が実投影構造を正確に反映していなかった
- **自律対応内容**: 委譲の指示に従わず実測を優先し、試験の変更は同期不要と判断して PR 本文 Findings/learning に違いを記録した。実測 (投影構造・manifest・全量整合性 pass) を根拠にした
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 委譲の指示が正典 Design や実構造と不一致のときは実測を優先して違いを報告する (指示をそのまま実行して冗長な同期を行わない)。copy 投影の同期要否は manifest の投影対象の性質 (スキル集合の検出ビュー) で判断する
- **再発条件**: 試験を含むスキル領域の変更で、委譲書が copy 投影への同期を要求したとき
- **予防策候補**: 委譲書の open_items に投影同期を書く前に、copy 投影の実構造 (scripts/tests/ を含まない) を確認する
- **想定反映先**: case-run/case-close の委譲書作成手順、agentdev-skill-resolution (投影対象の解説)
- **関連**: PR #4293 本文 Findings/learning、qg4-4264/00-verification-report.md 節 7 所見 9
- **タグ**: `#copy投影` `#委譲` `#実測優先`
