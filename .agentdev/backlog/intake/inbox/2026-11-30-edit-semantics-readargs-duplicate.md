---
id: 2026-11-30-edit-semantics-readargs-duplicate
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。Issue #4265 完了記録コメント 7281328830 の監督の判断による確認項目 (実装手段の変更)、PR #4288 本文 (edit-semantics.ts 共通部の配置))
status: unreviewed
---

# lib/edit-semantics.ts の readPathArg と readBooleanArg は Senpi 側 edit-interpretation.ts の同名関数と同一ロジックの複製 (readStringArg は意図的な挙動差)。将来 OpenCode の tool 入力契約が変わった場合に両側を個別に更新する必要がある

- **課題**: Issue #4265 (PR #4288) で、agentdev-textlint-guard の `lib/edit-semantics.ts` の readPathArg と readBooleanArg が Senpi 側 `edit-interpretation.ts` の同名関数と同一ロジックの複製になっている (2 箇所)。readStringArg は意図的な挙動差 (textlint-guard 側は空文字列を許容してガード固有条件へ委ねる、Senpi 側は空文字列を検査不能にする)。現状の差異は Senpi 側がより厳しい方向で誤合格の乖離経路ではないが、将来 OpenCode の tool 入力契約が変わった場合に両側を個別に更新する必要がある。Design「配布依存境界」「共有 detector と adapter の契約」節への補足候補
- **期待する処分**: 配布依存境界 Design「共有 detector と adapter の契約」節への補足 (Capability Skill 間・ホスト接続間の複製の管理規律) の要否判断 (req-define と phase-artifacts-update の正規経路)。PR #4288 本文の Design 確定候補 1 件目と同系
- **出典**: Issue #4265 完了記録コメント 7281328830 の監督の判断による確認項目 (実装手段の変更の確認項目 (a))、PR #4288 本文
- **実証根拠**: 独立検証による edit-semantics.ts と edit-interpretation.ts の実読 (同一ロジック複製 2 箇所、readStringArg の挙動差の確認)。計測 baseline: 2026-11-30、HEAD c972be256
- **関連**: intake: 2026-11-30-senpi-structure-test-relative-import-blindspot.md、2026-11-30-senpi-empty-string-unverifiable.md (.agentdev/backlog/intake/inbox/、依存分離と空文字列契約)、learning: 2026-11-30-delegation-vs-canonical-design-convergence.md (.agentdev/backlog/learning/inbox/、複製を残した収束経緯)
