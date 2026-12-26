---
id: 2026-12-26-case-close-4521-completion-condition-heavy-verifications-omitted
created_at: 2026-12-26T10:25:00+09:00
source: case-close capture (子 Issue #4521〔Epic #4518 / RU-0356〕の case-close。Issue 本文の検証方法と PR #4525 本文の照合と独立検証から)
status: inbox
---

## 2026-12-26: 完了条件の検証方法に含まれる重い検証 (公開前検査、targeted docs guard、bun test ./scripts/) が実行担当の PR 本文に証跡として残らないまま完了条件が [x] と申告された。委譲 prompt の必須指示で防げる

- **問題事象**: 子 Issue #4521 の実行担当サブエージェント (DEL-4521-1) は、完了条件 5 の公開前検査 (Stage A trust-root gate の seed と final)、完了条件 6 の targeted docs guard、完了条件 8 の `bun test ./scripts/` を実施せず (または記録せず)、PR #4525 本文の完了条件を [x] として PR を作成した。独立検証 (読取専用サブエージェント) は完了条件 5 の公開前検査を「未検証 (重い検査のため実行範囲外)」として pass 判定に含めていた。親が Issue 本文の検証方法と PR 本文のテスト結果・検証差分を照合して検出し、独立検証の完了後に実行担当の継続セッションで追加実行と PR 本文への記録を実施させた。あわせて PR 本文の走査件数の増減の内訳の説明が実測と不一致 (net は一致) で、独立検証の領域別の再実測で訂正した。
- **発生局面**: case-run の実行担当委譲 (DEL-4521-1)。親の委譲 prompt は「完了条件 8 項目それぞれの検証方法を実施し結果を記録すること」と一般的に指示し、重い検証の種類 (公開前検査を含む) を列挙したが、Issue 本文の検証方法に個別に書かれた検査 (trust root の保護対象を変えたときの公開前検査の seed と final、全量整合性チェックと targeted docs guard、`bun test ./scripts/`) を「実施義務のある検証」として項目化しなかった。公開前検査をロック対象の重い検査として挙げただけで、実施義務があることを明示していなかった。
- **検知方法**: case-close の親による照合 (Issue 本文の完了条件の検証方法と PR 本文の記録の突合)。内訳の不一致は独立検証が領域別の再実測で検出した。
- **根本原因**: 委譲 prompt が完了条件ごとの検証義務を列挙せず、実行担当は自分が実施した検験だけで完了条件を [x] にした。PR 本文の [x] は実行担当の自己申告であり、親の照合が済むまでは検証義務の全件実施を意味しない。独立検証も実行範囲から外した検証を pass の根拠に含めない運用が必要。
- **自律対応内容**: 親が不足 3 件を特定し、実行担当の継続セッションで追加実行と PR 本文への記録を実施させた (公開前検査は base に変更を含む commit を指定して seed と final がともに exit 0、targeted docs guard は docs-check モードで exit 0、`bun test ./scripts/` は 215 pass / 0 fail)。試験の合成データの旧配置文字列の修正も同じ追加 commit に含め、追加 commit 後に親の最終 gate と独立検証の再確認を実施し直した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 委譲 prompt には、Issue 本文の完了条件の検証方法から重い検証と手順書ベースの検査を抽出し、「実施義務のある検証」として列挙する (trust root の保護対象を変更する Issue では公開前検査の seed と final を必須とする)。実行担当は PR 作成前に完了条件ごとに検証方法に列挙された検査の実施記録を PR 本文へ対応付ける。親は PR 本文の [x] を、Issue 本文の検証方法との照合が済むまで完了の確定に使わない。
- **再発条件**: 完了条件の検証方法に、実行担当が通常は実施しない重い検査や手順書ベースの検査 (公開前検査、targeted docs guard) が含まれる Issue を委譲するとき。
- **予防策候補**: `agentdev-workflow-case-run` の委譲 prompt の必須指示一覧 (references/delegation-and-result.md「STEP-S4 委譲 prompt の必須指示一覧」) に「Issue 本文の完了条件の検証方法に列挙された検査をすべて実施し、完了条件ごとに PR 本文へ実施記録を対応付ける」を加える。case-close の親の照合手順に「PR 本文の完了条件の記録と Issue 本文の検証方法の突合」を明記する。
- **想定反映先**: `agentdev-workflow-case-run` skill の references/delegation-and-result.md、`agentdev-workflow-case-close` skill の references
- **関連**: なし
- **タグ**: `#case-run` `#委譲` `#検証記録` `#QG-4`

---

