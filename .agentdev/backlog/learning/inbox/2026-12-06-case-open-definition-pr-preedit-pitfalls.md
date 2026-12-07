---
id: case-open-definition-pr-preedit-pitfalls
created_at: 2026-12-06
source: case-open (Case #4383、Phase 3a 設計PR作成)
status: 未処理
---

# case-open の定義PR準備で前置適用と機械工程の gate が噛み合わない 4 形態

## 観測

Case #4383 の設計PR作成で、`prepare_definition_pr.ts` の入力を組んでから全 gate が通るまでに、機械工程の手順と補助スクリプトの前提の不一致により修正が 4 回必要だった。いずれも gate が fail-closed で検出したため、不備なままの commit や push は発生していない。

1. **dry-run は各編集をディスク内容へ個別に照合する**: dry-run は編集をメモリ上で直列に適用しない。補助スクリプトがメモリ上で適用した編集結果を別の編集の前置適用と一緒にディスクへ書き出すと、同一ファイルの残りの編集が「対象なし」になる (REQ-002.md の 6 編集で発生)。
2. **行構造事前確認は行末連結形を拒否する**: oldText の末尾行に文言を追加する編集は事前確認で落ちる。行数が減る編集と同じく、前置適用の対象として判定する必要がある。
3. **stagePaths に index 反映済みの削除を含めると `git add` が失敗する**: `git rm` 済みのパスを stagePaths に入れると pathspec エラーになる。除外すると削除が script の commit に含まれず、後続 commit が必要になる。
4. **projection 側の manifest の `generated_at` は計測日へ追随する**: 新しい日の commit を作ると `generate_indexes` が `.opencode/` 側の `skill-projection-manifest.yaml` を更新し、canonical との不一致 (IR-016) と index 鮮度違反になる。

## 原因

- 1 と 2 は、script の適用可否の判定 (行構造事前確認) を補助スクリプト側で再実装したときに、判定と適用の単位 (メモリかディスクか) を揃えなかったことによる。
- 3 と 4 は、script の commit 後に未反映の変更が残る経路を事前に洗い出していなかったことによる。

## 再発防止

- 前置適用を行う補助スクリプントは、ファイル単位で「全編集をメモリで適用してから書き出す」か「script 適用分をメモリに残さない」のどちらかに固定し、書き出し後に disk を正として読み直す。
- 行構造事前確認と同じ規則 (行数下限と連結検出) を入力組立て側で事前に評価し、落ちる編集を前置適用へ分類する。
- commit 後に `generate_indexes` と全量整合性チェックを worktree HEAD で再実行し、差分が出たらそれを commit してから push する。
- 候補として、script 側で index 反映済みの削除を stagePaths から除外する扱いと、commit 後の索引再生成を担うことが検討余地になる (本エントリでは提案のみ)。
