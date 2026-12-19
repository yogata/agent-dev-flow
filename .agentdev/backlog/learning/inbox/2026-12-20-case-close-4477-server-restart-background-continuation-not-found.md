---
id: 2026-12-20-case-close-4477-server-restart-background-continuation-not-found
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、PR #4479 本文「Findings/ Capture候補 / learning」)
status: unreviewed
---

## 2026-12-20: server 再起動後の background 継続は失敗し、同期待ちなら同じ session を継続できる

- **問題事象**: OpenCode server の再起動後に、再起動前の子 session への background 継続が `Task not found for session` で失敗した。同期待ちなら同じ session を継続できた
- **発生局面**: 監査・是正・検証（case-run の段階作業）
- **検知方法**: case-run の段階作業で検出（PR 本文の記録）
- **根本原因**: server 再起動で再起動前の子 session の background task が失われ、継続参照が無効になったこと
- **自律対応内容**: 再起動前の子 session への background 継続を避け、同期待ちで同じ session を継続する方法に切り替えた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: server 再起動を挟むと再起動前の session への background 継続は失敗し得る。session の継続が必要な作業は同期待ちで行う
- **再発条件**: OpenCode server の再起動後に再起動前の子 session への background 継続を試みる場合
- **予防策候補**: server 再起動を挟む作業では、子 session の継続を同期待ちで実行する
- **想定反映先**: 不明（PR 本文の記載のみ）
- **関連**: PR #4479
- **タグ**: `#background継続` `#session継続` `#server再起動`

---
