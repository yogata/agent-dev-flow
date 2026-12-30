---
id: 2026-12-31-case-run-4645-case-insensitive-grep-kind-literal-false-hit-req-prefix
created_at: 2026-12-31T07:47:10+09:00
source: case-close capture (Root Case #4645 の実装PR #4647 本文「Findings / Capture候補」の learning 候補から。case-run が配布物追加行の識別子検査で case-insensitive grep の誤ヒットを経験したことによる)
status: inbox
---

## 2026-12-31: 配布物追加行の識別子検査は case-sensitive で実施する（kind リテラルが REQ- 接頭辞に誤ヒットする）

- **問題事象**: 配布物（`src/common/**`）追加行のゼロ汚染検査（`REQ-` 接頭辞の grep）を PowerShell の Select-String 既定（大文字小文字を区別しない）で実行したところ、横断依存検査の kind リテラル `req-row-list` が `REQ-` 接頭辞に誤ヒットした。baseline: HEAD 01affb7b1309d7faacba6926c08bc35f0dca1c4f、2026-12-31、case-sensitive で実施した case-close の追加行 372 行の検査は `REQ-` 1 件（README の digits 非保有プレースホルダ `REQ-NNN-MMM`）・`docs/` 0 件
- **発生局面**: 検証（case-run の配布物追加行の文字列検査。Windows PowerShell 7 環境）
- **検知方法**: grep 結果に `req-row-list` が含まれることを目視で確認
- **根本原因**: PowerShell の Select-String は既定で大文字小文字を区別しないため、`REQ-` のパターンが `req-` で始まる kind リテラルに一致する
- **自律対応内容**: 識別子の検査は case-sensitive 指定で実施し、検証差分の検証結果にその旨を明記した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 配布物追加行の識別子検査（REQ-ID 接頭辞、Decision 番号など）は、PowerShell の既定動作に依存せず case-sensitive を明示指定して実施する。あわせて digits を持たないプレースホルダ（`REQ-NNN-MMM` 等）は記載例として正当であり、具象 ID 検出（`check_distribution_boundary.ts` の concrete_id_hits）と突合して判別する
- **再発条件**: PowerShell の Select-String を既定オプションで識別子検査に使うとき
- **予防策候補**: ゼロ汚染検査の手順に case-sensitive 指定（`-CaseSensitive` または `git grep` の既定動作）と、プレースホルダと具象 ID の判別を明記する
- **想定反映先**: `agentdev-quality-gates` references（QG-4 の検証実施注意）、`agentdev-authoring` の配布物ゼロ汚染節の検査手順
- **関連**: Root Case #4645、実装PR #4647、`src/common/skills/agentdev-workflow-case-open/scripts/README.md`（kind 表）
- **タグ**: `#case-run` `#grep` `#powershell` `#zero-pollution`
