---
id: 2026-12-19-case-close-4476-id-prefix-only-removed-numeric-residue
created_at: 2026-12-19T23:43:56+09:00
source: case-close capture (Root Case #4474 Wave-1 #4476 の case-close、PR #4478 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-19: ID を抜く除去では、接頭辞だけが抜けて番号部が残る形態も残り得る

- **問題事象**: 旧形式の「REQ/160」と、ID 除去後に番号部だけが残った参照「（-069, -055）」が残存した。後者は C8b の Q（監督への質問）として拾われた後に監督確定で除去された（DEL-4476-12）。baseline: 2026-12-19、最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 の PR #4478 本文の検証差分（C8b・C9a・C9b の記録）
- **発生局面**: 実装（case-run DEL-4476-12）
- **検知方法**: 新規クラス C9a「REQ/NNN」（旧形式 REQ ID・REQ\s?/\s?[0-9]{2,4}）と C9b「番号の後ろだけが残った参照」（-[0-9]{3}・[0-9]{3}\s?[〜~]\s?[0-9]{3}）の検索クラスで検出行を全件分類した
- **根本原因**: 接頭辞（REQ/ など）だけを除去対象とし、番号部が残る形態を検索クラスに含めていなかった
- **自律対応内容**: C8b の Q 2 行（F1「REQ/160、」・F2「（-069, -055）」）を監督へ質問し、監督の確定を受けて DEL-4476-12 で除去した。最終 HEAD で C9a は 0 行、C9b の検出 10 行は全件分類で K 10 / R 0 / Q 0、C8b の Q 2 行は K 2 行へ区分し直したことを確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: ID 除去の変更では、「REQ/NNN」の旧形式語形と、ハイフン・〜で番号 3 桁が後続する参照の残骸を検索クラスとして引き、検出行を全件 K/R/Q 分類したうえで R=0 を確認する
- **再発条件**: 識別子の接頭辞だけを除去し、番号部の残存を検索しない場合
- **予防策候補**: ID 除去の検証に、旧形式の語形と番号部の残骸の検索クラスを必須化する
- **想定反映先**: agentdev-quality-gates（配布境界の残存検査）、agentdev-workflow-case-run の検証手順
- **関連**: learning: 2026-12-19-case-close-4476-id-removal-residue-word-form.md（.agentdev/backlog/learning/inbox/）。PR #4478 本文の検証差分（C8b〜C9b）
- **タグ**: `#ID除去` `#残存検索` `#配布境界`

---
