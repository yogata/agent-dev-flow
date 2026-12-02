# STEP 間依存と resume protocol（flow-and-resume）

req-define の STEP 間依存・分岐制御と、中断からの再開（resume protocol）の規約を記録する。

### STEP 間の依存と分岐

- **標準経路**: STEP-1 → STEP-2 → STEP-3 → STEP-4 → STEP-5 → STEP-6 → STEP-7 → STEP-8（skip 条件該当時は省略）→ STEP-9 → STEP-10 → STEP-11
- **引数あり開始**: STEP-1 をスキップし STEP-2 から開始できる（明示入力ファイル指定時）
- **差し戻し**: STEP-4 の Decision要否確認ゲートでブロッカーまたは未決事項残存時は STEP-2 へ。STEP-8 の Decision finding は STEP-5 へ戻し再評価、要件展開関連 finding は該当 STEP へ戻す。STEP-10 差し戻し時は壁打ち継続（STEP-2 へ）
- **session由来RU**: STEP-1/2 で `source_type: chat` かつ `generated_by: session` のRU を受領した場合、session由来RU 消費契約（一時成果物ライフサイクル要件 + artifact-contracts Design が正規原本）に従う

### resume protocol

- 再開点は永続状態から再構成する: 入力ファイル（RU、検出事項）、`.agentdev/drafts/` 配下の draft 下書き（STEP-6 生成後）、`draft-data` の `status` と `auto_gate`
- 対話ターン間の合意内容は draft-data 下書き（runtime artifact、workflow STEP 契約の durable state 優先順位）へ逐次反映し、会話コンテキスト喪失後も下書きから再開できる
- 未解決質問・未解決衝突・停止理由は draft の該当フィールドが正であり、会話履歴を権威情報源としない
- 採用判断・未決事項の区別も draft の該当フィールドが正である。中断や再実行によって区別を失わず、再開時に未決事項を無断で解決済みにせず、既存の採用判断を未採用へ変化させない（変更駆動入口での受理・中断再開時の状態維持の要件。採用済み所見の受理記録を含む）

