---
id: 2026-12-19-case-open-root-case-projection-fidelity
created_at: 2026-12-19T01:25:00+09:00
source: case-open (Root Case #4474 設計PR #4475 の STEP-2/STEP-3)
status: unreviewed
---

## 2026-12-19: Root Case 本文の機械的投影での指示語補入と忠実性照合による検出

- **問題事象**: case-open STEP-2 の Root Case 本文候補の機械的投影で、draft-data の summary と AG-004 が「Case Issue の SSoT コメント」と記述する箇所に、draft 原文にない指示語「本」を補って「本 Case Issue の SSoT コメント」と起票した。監査記録の記録先（Case Issue）の特定が Root Case 固定に縮まる解釈を生み得る補入であった
- **発生局面**: 実装（case-open STEP-2 の Root Case 起票、STEP-3 の忠実性照合）
- **検知方法**: STEP-3 の受け入れ義務の忠実性照合（最新の合意済み入力起点の突合）で投影文と draft 原文の語彙差分を検出
- **根本原因**: 投影時に文を自然化する習慣（指示語・接続語の補完）が入り、「機械的投影＝原文語彙の保持」という規律が忠実性照合手順に語彙レベルの突合として明記されていない
- **自律対応内容**: issue_update で該当 2 箇所を draft 原文どおりに修正し、忠実性照合の実行記録に縮小（変質）検出・修正を記録した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（Root Case 本文の修正のみ。Definition は draft の逐語適用のため影響なし）
- **横展開観点**: req-define → case-open の投影系工程（Root Case 本文、Definition、PR 本文）全般で、合意済み入力の語彙保持の規律が同様に適用可能。起票後の issue_update による本文訂正は投影ずれの正規の訂正経路として機能した
- **再発条件**: draft-data 等の合意済み入力を Issue 本文へ投影する際、原文の語彙を保持せず文を自然化する場合
- **予防策候補**: 投影後の忠実性照合に語彙レベルの突合（指示語・接続語の追加も差分として検出する）を明示的に含める。投影時は原文の文をテンプレートの節へ逐語配置し、文の自然化を行わない
- **想定反映先**: agentdev-workflow-case-open references（root-case-and-definition-package.md「受け入れ義務の忠実性照合」節）、agentdev-workflow-req-define（投影規律の参照）
- **関連**: Root Case #4474、設計PR #4475、.agentdev/drafts/req-draft-cross-skill-audit-and-boundary-normalization.md、agentdev-workflow-case-open/references/root-case-and-definition-package.md
- **タグ**: `#case-open` `#投影` `#忠実性照合`

---
