---
id: 2026-12-26-case-close-4520-run-gate-revision-and-prepush-record-in-delegation
created_at: 2026-12-26T08:20:00+09:00
source: case-close capture (子 Issue #4520〔Epic #4518 / RU-0356〕の case-close。PR #4524 と実行担当の run-gate 証跡の独立検証から)
status: inbox
---

## 2026-12-26: 実行担当の run-gate 証跡の targetRevision が base を指し、PR 本文に pre-push の suite の結果が記載されなかった。委譲 prompt の必須指示で防げる

- **問題事象**: 子 Issue #4520 の実行担当サブエージェント (DEL-4520-1) が PR #4524 に残した検証の記録に 2 件の不備があった。(1) 変更後の配布依存境界 gate (source profile) の run-gate 証跡の `targetRevision` が、検査対象の HEAD (7e8947465) ではなく base の b4e5504e0 を指していた (ラベルは変更後)。証跡だけを読むと、変更後の検査を base に対して実行したように見える。(2) push 時に pre-push が実行した bun test suite の結果 (1004 pass / 0 fail) が PR 本文のテスト結果と検証差分のどこにも記載されていなかった。どちらも完了判定には影響しなかった (親は HEAD を指定して最終 gate を再実行し、pre-push は push の完了で確認した) が、PR 本文だけでは検査対象と suite の結果を確認できなかった。
- **発生局面**: case-run の実行担当委譲 (DEL-4520-1)。親の委譲 prompt は run-gate の呼出し形態 (`--revision <HEAD SHA>`) と検証記録の必須要素を渡したが、「変更後の検査には必ず検査対象の HEAD SHA を渡すこと」と「push 時の pre-push の suite の結果の件数を PR 本文へ記録すること」を項目として明示していなかった。
- **検知方法**: case-close の独立検証 (読取専用サブエージェント) が run-gate の meta.json の targetRevision と PR 本文の記載を突合して検出した。
- **根本原因**: 委譲 prompt が run-gate の形態を伝えただけで、変更後の検査の対象 revision の指定と pre-push 結果の PR 本文への記録を、実行担当が守るべき項目として列挙していなかった。実行担当はベースライン取得時と同じ revision の値を変更後の検査へ使い、pre-push の出力を push の成否の確認にだけ使った。
- **自律対応内容**: 親は HEAD 7e8947465 を指定して source profile の最終 gate を再実行し (exit 0、走査 496 件・違反 0 件)、merge 後の main 8839ce056 でも再実行した。pre-push の suite の結果は実行担当の申告として完了記録コメントに区別して記載した (独立再実行なし)。PR 本文は変更せず、完了記録コメントの検証差分に記録の不備として記載した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 委譲 prompt の必須指示には、検証コマンドの形態に加えて「変更後の検査の run-gate には検査対象の HEAD SHA を `--revision` に指定する」「重い検証 (pre-push、フル suite、全量整合性チェック) は終了コードと件数を PR 本文のテスト結果と検証差分へ記録する」を項目として書く。case-close の独立検証では、run-gate の meta.json の targetRevision と PR 本文の heavy な検証の記載を突合する。
- **再発条件**: 実行担当サブエージェントがベースライン取得と変更後の検査の両方で run-gate を使うとき。push の成否だけを確認して pre-push の suite の出力を記録に残さないとき。
- **予防策候補**: `agentdev-workflow-case-run` の委譲 prompt の必須指示一覧 (references/delegation-and-result.md「STEP-S4 委譲 prompt の必須指示一覧」) に上記の 2 項目を加える。
- **想定反映先**: `agentdev-workflow-case-run` skill の references/delegation-and-result.md (委譲 prompt の必須指示一覧)
- **関連**: なし
- **タグ**: `#case-run` `#委譲` `#run-gate` `#検証記録`

---

