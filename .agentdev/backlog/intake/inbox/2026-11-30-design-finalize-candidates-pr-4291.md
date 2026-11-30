---
id: 2026-11-30-design-finalize-candidates-pr-4291
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4291 本文 Design確定候補節、Issue #4261 完了記録コメント 7281242347 の Design 棚卸し)
status: unreviewed
---

# PR #4291 本文の Design 確定候補 6 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4291 (外部検討の戻り入力の受領・採用判断・反映済みの分離、Issue #4261) の本文が Design 確定候補 6 件を持ち帰った。(1) 受領記録 frontmatter の bodyDigest 様式 (受領本文を正規化した固定長ダイジェスト。旧様式は null 読み)。(2) 重複判定の正規化規則 (行末空白除去・空行除去・行頭インデント保持) と判定索引の対象拡大 (前回不採用 + 新たな採用指示は採否の変化として処理)。(3) 採用指示の一意解決契約 (id・表題の交差一致を含む複数一致は判断不能例外)。(4) 分割後継の解決形状 (branches / resolvedIds / unresolvable、partial の語彙追加)。(5) 反映照合の決定的基準 (行集合包含。採用根拠のある受領の全エントリを照合対象化する過剰包含設計)。(6) 受領側の状態語彙 (not-received / received-only / adopted-not-reflected / reflected)。なお bodyDigest 自体は Design 37 行の証跡規律の実装で整合する (Issue #4261 完了記録の Design 棚卸し)
- **期待する処分**: 6 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (工程駆動コラボレーションモデル Design への反映候補)
- **出典**: PR #4291 本文 Design確定候補節、Issue #4261 完了記録コメント 7281242347 (Design 棚卸し。対象行を covers する Design 1 件は accepted、draft 0 件)
- **実証根拠**: 6 件は実装と試験 (対象 skill 試験 138 pass / 0 fail、新規照合試験 14 件を含む) で立証済みの機構の持ち帰り。計測 baseline: 2026-11-30、HEAD a741c2df5、最終 main 91165dd92
- **関連**: 2026-11-30-design-finalize-candidates-pr-4290.md、2026-11-30-design-finalize-candidates-pr-4289.md、2026-11-30-design-finalize-candidates-pr-4288.md (Wave-4 の同種 intake)、intake: 2026-11-30-reflection-mismatch-limit-location.md
