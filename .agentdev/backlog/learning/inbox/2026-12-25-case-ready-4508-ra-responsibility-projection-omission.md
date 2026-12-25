---
id: 2026-12-25-case-ready-4508-ra-responsibility-projection-omission
created_at: 2026-12-25T15:10:00+09:00
source: case-ready capture (Root Case #4508〔RU-0355〕の case-ready。QG-2 独立検証が子 Issue の完了条件から落ちていた合意済みの記載義務を検出)
status: inbox
---

## 2026-12-25: 子 Issue の完了条件は test strategy だけでなく realization action の責務原文とも文単位で突合する

- **問題事象**: case-ready で子 Issue の完了条件を draft の test strategy と agreed_items から展開したところ、realization_actions（RA）の responsibility にあった「QG-4 の配布 references へ記載する」2 題（テスト単位の timeout と全体実行の timeout の層の切り分け、fail の扱い）と、合意事項の検証手順のうち「分割③ を単独で確認する場合は bun test ./scripts/self/ を使い、golden の更新は原則として行わない」ことを検証する完了条件が、担当の子 Issue #4511 から落ちていた。該当の test strategy の合格条件は「各手順が配布物に記載されていること」と抽象的で、完了条件への展開で手順ごとの記載が漏れた。
- **発生局面**: case-ready の STEP-4/5（子 Issue 本文の作成）。
- **検知方法**: 読取専用サブエージェントによる QG-2 独立検証（合意済み義務の網羅と縮小の有無)。親側の事前整理では検出できなかった。
- **根本原因**: 完了条件を test strategy と agreed_items から組み立てており、realization action の responsibility の原文を文単位で完了条件へ対応付ける突合をしていなかった。親側の QG-2 事前整理は観点別の見込みを記載するだけで、合意項目と完了条件の対応表を持たなかった。
- **自律対応内容**: 子 Issue #4511 の対象要件・主な変更対象・完了条件へ復元した（完了条件を 1 件新設し、既存の 1 件へ合格条件と反例条件を追加）。修正後の本文で draft 内部 ID の残存報告と構造検査を再実行し、独立検証を最終本文に対して再委譲した。義務の内容の変更ではなく、合意済み内容の投影漏れの解消である。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 子 Issue 本文を作成するときは、test strategy と agreed_items に加えて realization action の responsibility を文単位で切り出し、各文に担当する完了条件（Issue と完了条件の番号）を対応付ける表を作ってから本文を確定する。test strategy の合格条件が「記載されていること」級に抽象的なときは、記載対象の手順を箇条書きに分解し、1 つずつ完了条件へ落とす。親の QG-2 事前整理は見込みの記載でなく対応表で行う。
- **再発条件**: 合意済み draft の realization action に配布 references への記載を求める複数の題が列挙され、対応する test strategy の合格条件が抽象的な場合。
- **予防策候補**: case-ready の references に、realization action の responsibility と完了条件の対応表の作成を STEP-4/5 の作業項目として明記する。
- **想定反映先**: `agentdev-workflow-case-ready` の references（execution contract 確定と実行構造確定の手順）
- **関連**: Root Case #4508、子 Issue #4511
- **タグ**: `#case-ready` `#QG-2` `#受け入れ義務`

---
