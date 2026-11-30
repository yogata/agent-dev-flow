---
id: 2026-11-30-design-candidate-attribution-excluded-by-design
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。4 PR 本文の Design確定候補節と完了記録コメントの Design 棚卸し記述、Issue #4258 完了記録コメント 7280072136、launch-log.txt 21:51:24)
status: unreviewed
---

# Design が「位置づけ」の段落で対象外と明記した領域に属する Design 確定候補は Design 本文に反映せず、採否は req-define と phase-artifacts-update の正規経路に持ち帰る

- **問題事象**: Wave-4 の 4 PR が持ち帰った Design 確定候補 15 件 (PR #4290 の 5 件、#4289 の 2 件、#4291 の 6 件、#4288 の 2 件) の帰属判定で、候補が Design 本文へ反映されるべきものか判別する基準が明示されていなかった。誤って実装面の候補を Design 本文へ書き込むと、Design が意図して対象外とした領域 (機械的解決器の実装面など) が汚染される
- **発生局面**: case-close (STEP-3 Design 確定候補の帰属判定)
- **検知方法**: 各 Design の「位置づけ」の段落の対象外明記と候補の内容の照合 (例: Design「ADF 採用規約機構」は機械的解決器の実装面を対象外と明記し、PR #4290 の 5 件が該当)
- **根本原因**: Design は手段ではなく結果と制約を規定するものであり、実装の選択 (手段、データ構造、出力契約の細部) は Design の規定外に置かれる。帰属判定の基準が手順化されていなかった
- **自律対応内容**: Wave-4 の Design 確定候補 15 件すべてを帰属判定し、Design が対象外と明記した領域に属する候補は Design 本文に反映せず、採否を req-define と phase-artifacts-update の正規経路に委ねて intake へ持ち帰った (PR 本文の Design 確定の追記にも反映しなかった旨を記録)。昇格対象の draft Design (1 件) の整合確認は候補と独立に実施した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: Design 確定候補の帰属判定は、まず Design の「位置づけ」の対象外明記を読み、候補が規定外領域 (実装面・手段) に属するかを判定する。規定外なら反映せず正規経路 (req-define / phase-artifacts-update) へ持ち帰る
- **再発条件**: PR の Design 確定候補が実装の選択 (手段・契約細部) を含む場合
- **予防策候補**: case-close workflow の STEP-3 に候補の帰属判定手順 (対象外明記の確認 → 正規経路への持ち帰り) を明記する
- **想定反映先**: case-close workflow (STEP-3)、req-define、phase-artifacts-update
- **関連**: intake: 2026-11-30-design-finalize-candidates-pr-4290.md、2026-11-30-design-finalize-candidates-pr-4289.md、2026-11-30-design-finalize-candidates-pr-4291.md、2026-11-30-design-finalize-candidates-pr-4288.md (.agentdev/backlog/intake/inbox/、持ち帰った候補 15 件の実体)、learning: 2026-11-30-case-close-design-promotion-procedure.md
- **タグ**: `#design` `#採否判断` `#case-close` `#帰属判定`
