# STEP-5 冪等再実行確認と issue_list の絞り込み規律（step5-idempotency-and-search-discipline）

> 本 reference は `agentdev-workflow-case-open` references `definition-pr-and-idempotency.md` の「STEP-5: 冪等再実行確認」節および「issue_list の絞り込み規律」節である。

### STEP-5: 冪等再実行確認

1. 冪等キー（case-open / case-ready Design）で既存成果物を検出する: 既存 Root Case、既存設計PR。検索は複数トークン（topic_slug + 主題語 + 対象 REQ 番号）で実施し、ヒット 0 件時は主題語 + REQ 番号による二段検証で再検索する（`agentdev-issue-management` references `issue-operation-safety.md`「search トークンの選択性指針」節・二段検証〔Case #4093〕参照）
2. 検出した成果物を再利用し、重複生成しない。Root Case の重複は STEP-2 で、設計PRの重複は STEP-4 で排除する
3. 不足分だけを処理する: Root Case が存在し設計PRが存在しない場合は STEP-4 の手順で PR のみ作成する。Root Case が存在しない場合は STEP-2 から実行する。両者とも存在する場合は新規生成を行わない
4. 再利用判定はファイル単位の存在確認で近似しない。同一ファイル内に複数の instruction・複数の Issue 節が混在する成果物（Root Case 本文、Definition Package 等）は、委譲 prompt の instruction 単位、Issue 本文の節単位（【必須】セクション等）で完了度を照合し、未完了の instruction・節のみを処理対象として検出する（ファイル単位の近似照合で部分完了を見逃さない）
5. 重複生成がないことを確認し、結果を記録する
6. 横断依存検査（後述）を実行し、警告の提示記録または検出不能報告を完了報告へ含める


## issue_list の絞り込み規律

STEP-5 の冪等検出（既存 Root Case・既存設計PR検出、横断依存検査の未クローズ Case 群取得）で issue_list を使用する場合、search トークンは検索対象を実効的に絞り込める選択性を持つ語（冪等キー語、REQ 番号、topic_slug 等）を用い、同一バッチ兄弟 Case 本文に頻出する相互参照トークン（兄弟 Case の RU 番号等）を単独の絞り込み根拠にしない（`agentdev-issue-management` の issue-operation-safety.md「issue_list の絞り込み規律と上限到達時 contingency」節の search トークン選択性指針参照）。

