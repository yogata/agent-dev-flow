---
id: 2026-12-01-design-finalize-candidates-pr-4295-4294
created_at: 2026-12-01T08:54:00+09:00
source: case-close capture (Epic #4244 #4266/#4262 の case-close、PR #4295/#4294。PR #4295/#4294 本文 Design確定候補節、Issue #4266 完了記録コメント 7294979582・Issue #4262 完了記録コメント 7295539124 の Design 棚卸し、design-promotion/00-design-promotion-report.md 4 節・5 節)
status: unreviewed
---

# PR #4295・#4294 本文の Design 確定候補 4 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: (a) Issue #4266 (PR #4295) 候補 1: learning-pipeline Design「提供する判断、操作」節への単独エントリの問題クラス化 (観測数を評価の成立条件・優先度入力にしない) の追記候補。配布物 inbox-and-evaluation-schema.md 53 行に明文があり、Design 27 行「単一の重要観測も評価対象とする」と同一趣旨だが、Design 本文に明文はない。(b) 同候補 2: intake-pipeline Design への「Review 観点は点数化しない意味評価であり、単一の観測 item も評価対象とする」の規定行の追記候補。現状は Design 側に規定行がなく、配布物 intake-promotion.md 25 行にのみ明文がある。(c) 同候補 3: adversarial-review の caller 挿入境界の参照文言規約 (共通契約の参照は「共通配布 Skill `agentdev-adversarial-review`「caller integration 共通契約」節」形式に統一) の候補。帰属の選択肢: (ア) adversarial-review Design「caller 挿入境界の節見出し表記規約」節への追記 (表記のみを正規所有する前例と同型)、(イ) document-type-responsibilities Design への用語政策としての登録、(ウ) 規約化せず現状の統一文言のみで運用 (drift は docs-check・構造試験での検知に任せる)。(d) Issue #4262 (PR #4294): `unquoteGitPath` の復号仕様 (8 進エスケープはバイト列へ戻して UTF-8 で復号、引用判定は行頭が二重引用符で始まる場合のみ、引用なし行は透過、復号不能バイトは U+FFFD で fail-closed) の Design「relied-diff」節 (docs/designs/skills/agentdev-traceability.md 99-108 行。relied-diff 節の実在箇所はこちらで、phase-driven-collaboration-model.md には relied-diff 節は実在しない) への出力契約レベルの 1 行追加の候補 (「パスは git 出力の引用を解除した実パスで返す。符号化の詳細は実装に委ねる」)。現状は scripts README と relied_diff.ts JSDoc 136 行が「Design は符号化を規定しない」ことを保持
- **期待する処分**: 4 件の採否判断は req-define と phase-artifacts-update の正規経路で行う (候補 3 の帰属と候補 (d) の追加粒度は利用者判断を要する)
- **出典**: PR #4295/#4294 本文 Design確定候補節、Issue #4266 完了記録コメント 7294979582・Issue #4262 完了記録コメント 7295539124 の Design 棚卸し (draft 0 件・昇格 0 件)、design-promotion/00-design-promotion-report.md 4 節 (候補ごとの帰属・適用範囲・矛盾・完了条件への不要の評価)・5 節 (要判断事項)
- **実証根拠**: D1 の評価: 4 件とも既存 Design・REQ 行との矛盾なし、いずれも Issue の完了条件の成立に不要。候補 1・2 は design scope 内の明確な節を持つ、候補 3・(d) は適用範囲の判断が要る。計測 baseline: 2026-12-01、base main c3dc8c8dd、最終 main 68fcbed11
- **関連**: intake: 2026-12-01-design-finalize-candidates-pr-4292-4293.md・2026-11-30-design-finalize-candidates-pr-4290.md・2026-11-30-design-finalize-candidates-pr-4291.md 等 (.agentdev/backlog/intake/inbox/、Wave-4〜5 の同種 intake)、intake: 2026-12-01-issue-4262-owner-design-ref-traceability.md (候補 (d) と関連する Design 参照先の整理)
