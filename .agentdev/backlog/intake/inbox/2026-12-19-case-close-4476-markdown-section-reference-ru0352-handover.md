---
id: 2026-12-19-case-close-4476-markdown-section-reference-ru0352-handover
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / intake」)
status: unreviewed
---

# 配布 Markdown の節名参照の未解決 3 件・近似一致 3 件の修正と参照解決の機械的検査の RU-0352 への引継ぎ

- **課題**: 配布 Markdown の節名参照には、実在する節への近似一致（複合見出しの一部引用・種別の接尾辞付き引用）と、引用元の文書を伴わない節引用がある。全配布 Markdown の抜出で未解決と印した 367 件のうち未解決は 3 件、近似一致は 3 件で、残りは解決可能または参照以外だった。参照解決の機械的検査の規則化は RU-0352 が担当するため、測定値と 6 件の位置を「RU-0352 への引継ぎ」節から RU-0352 へ渡す候補
- **期待する処分**: RU-0352 で未解決 3 件・近似一致 3 件を修正し、参照解決の機械的検査を規則化する。測定値（候補 3837 件に対する R 3 / N 3 / K 165 / G 196）と 6 件の位置、全件分類の対象外で見つかった候補 2 件（agentdev-artifact-validation/SKILL.md:35・agentdev-traceability/scripts/lib/links.ts:4）を引き継ぐ
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: 最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07（2026-12-19）の測定: 対象は git 管理下の src/ 配下の .md 276 ファイル（tests/ 配下、node_modules/、agentdev-gh/local、repo-agentdev-integrity、ADF-COVERS 宣言行を除く）、候補 3837 件（引用符による抜出。引用符のない言及は候補にならない）、抜出規則で未解決と印した 367 件の全件分類は R 未解決 3 / N 近似一致 3 / K 解決 165 / G 参照ではない 196。6 件の位置は PR #4478 本文の「RU-0352 への引継ぎ」節と Issue #4476 の判断変更の記録コメント 7866662433。測定に使った抜出・分類の script と結果は一時領域にあり保持されない
