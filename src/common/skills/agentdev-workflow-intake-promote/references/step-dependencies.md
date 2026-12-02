# STEP 間の依存と分岐

### STEP 間の依存と分岐


- **正常経路**: STEP-1 → STEP-2（skip 条件該当時は省略）→ STEP-3（ユーザー判断必要 item のみ）→ STEP-4（採用 item あり時）→ STEP-5 → STEP-6
- **全 item 自律確定時**: STEP-3 の HITL 提示を省略し、確定内容（分類、主要根拠、HITL不要理由）を報告して STEP-4 へ進む
- **保留・却下のみ確定時**: STEP-3 → STEP-5（STEP-4 を省略し振り分けから実行）
- **inbox 空**: STEP-1 で終了（HITL を発生させない「対象なし」報告として正常完了）
- **review unresolved 残存時**: 該当 item は自律確定せず STEP-3 の既存 HITL 経由で扱い、保存、inbox 削除等の不可逆処理へ進まない
