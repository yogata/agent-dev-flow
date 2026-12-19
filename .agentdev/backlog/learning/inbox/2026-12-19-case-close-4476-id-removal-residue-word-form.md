---
id: 2026-12-19-case-close-4476-id-removal-residue-word-form
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: ID を抜く除去では、抜いた後の語形が参照の列挙に残る

- **問題事象**: Decision 番号「決定N」・ID 除去後の bare「REQ」・未定義の工程名「Phase 0」が、ID を除去する変更の後に残った語形として本 Case で実観測された（例: 「種別契約 REQ、決定4」「（決定6）」「、REQ、」「Phase 0 成功」）。baseline: 2026-12-19、PR #4478（監督の第 3 次残存検索で検出した Decision 番号 10 行・bare REQ 参照残骸 5 箇所・未定義の工程名 1 行）。最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 で検証済み
- **発生局面**: 実装（case-run DEL-4476-11。ID 除去後の残存語形の対応）
- **検知方法**: 監督の第 3 次残存検索で検出。新規クラス C8a「決定N」と C8b「bare REQ/DEC/ADR」で検出行を全件分類した
- **根本原因**: ID の文字列だけを除去対象とし、ID を含む語の周辺に残る語形（番号だけが残る語、裸の種別語、括弧だけが残る形）を検索クラスに含めていなかった
- **自律対応内容**: 残った語形を除去するか文を単独で完結させる形へ書き換え（DEL-4476-11 で 16 行）、検索クラスに C8a「決定N」と C8b「bare REQ/DEC/ADR」を加えた。最終 HEAD で C8a は 0 行（対象外領域の 9 行は参考計上）
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: ID 除去の変更では、ID を抜いた後の語形（決定N、bare の REQ/DEC/ADR）と、残った語が文を単独で完結させるか（括弧ごと除去の要否）を検索クラスに加えて残存を確認する
- **再発条件**: 識別子を文字列置換で除去し、除去後の語形を検索しない場合
- **予防策候補**: ID 除去の検証に「除去後語形」の検索クラス（決定N、bare の REQ/DEC/ADR）を必須化する
- **想定反映先**: agentdev-quality-gates（配布境界の残存検査）、agentdev-workflow-case-run の検証手順
- **関連**: learning: 2026-12-19-case-close-4476-id-prefix-only-removed-numeric-residue.md・2026-12-19-case-close-4476-word-form-residue-search.md（.agentdev/backlog/learning/inbox/）。PR #4478 本文の検証差分
- **タグ**: `#ID除去` `#残存検索` `#配布境界`

---
