---
id: 2026-12-01-design-finalize-candidates-pr-4292-4293
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。PR #4292/#4293 本文 Design確定候補節、Issue #4259/#4264 完了記録コメント 7287549816/7287634563 の Design 棚卸し)
status: unreviewed
---

# PR #4292・#4293 本文の Design 確定候補 2 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: (a) Issue #4259 (PR #4292): `draft-meta.split-forecast` の新構造 (signals を検出シグナルの意味的根拠、assessment を意味評価の要約、proposal をユーザー提示の要否と内容とする schema。閾値・点数・合計点・推奨アクションのフィールドは廃止) の req-define の詳細ゲート Design (docs/designs/commands/req-define.md) の該当節への反映候補。独立検証の帰属所見: 方針レベルは同 Design 71 行が既に規定済み、フィールドレベル schema は実装面の reference (req-define-detailed-gates.md) が保持中。(b) Issue #4264 (PR #4293): Design「ADF Traceability モデル」87 行 (4) の「import 解析で検証対象が解決できる場合を含む」の適用範囲の明確化候補: repository-local tests (derivations.yaml の tests-dirs) 配下の試験が import 関係で検証対象を解決できる行は、手動の verification 宣言が導出と重複して置けないため、検証対応必須行であっても policy.yaml の任意登録への明示登録 + 導出元試験の記録を許容する (REQ-012-061 の充足根拠除外と整合。本 PR の 36 行の処置の根拠)。後者は REQ-021-031 (現行規約下の新規行の欠落は optional 化しない) との緊張の解消でもあり、横断受入 (AC-10) の照合事項
- **期待する処分**: 2 件の採否判断は req-define と phase-artifacts-update の正規経路で行う
- **出典**: PR #4292/#4293 本文 Design確定候補節、Issue #4259/#4264 完了記録コメントの Design 棚卸し (対象行を covers する Design はすべて accepted、draft 0 件)
- **実証根拠**: 2 件とも実装と試験で立証済みの機構の持ち帰り (bun test 正規 3 分割 fail 0、対象 5 試験 233 pass)。計測 baseline: 2026-12-01、base main 6bbf9081c、最終 main 5b1f4cc77
- **関連**: intake: 2026-11-30-design-finalize-candidates-pr-4290.md・2026-11-30-design-finalize-candidates-pr-4291.md 等 (.agentdev/backlog/intake/inbox/、Wave-4 の同種 intake)、intake: 2026-12-01-ru-0317-0327-acceptance-uncovered-rows.md (AC-10)
