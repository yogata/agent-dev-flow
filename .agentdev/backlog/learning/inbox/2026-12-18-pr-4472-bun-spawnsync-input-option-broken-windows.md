---
id: 2026-12-18-pr-4472-bun-spawnsync-input-option-broken-windows
created_at: 2026-12-18T22:53:00+09:00
source: case-run/case-close (Root Case #4467 Wave 2。PR #4472 本文 Findings / Capture候補 learning から capture)
status: unreviewed
---

## 2026-12-18: Bun.spawnSync の input オプションは Windows bun 1.3.6 で無効（stdin テストは node:child_process を使う）

- **問題事象**: Bun.spawnSync の input オプションへ stdin 文字列を渡しても、Windows の bun 1.3.6 では子プロセスの stdin に渡されない
- **発生局面**: 実装（Epic #4467 Wave 2 Issue #4470。preparation.ts の `level2` 起動入口の stdin JSON テスト）
- **検知方法**: level2 起動入口のテストで stdin JSON が空になりテストが失敗する事象の切り分け
- **根本原因**: bun 1.3.6（Windows）の Bun.spawnSync input オプションの実装が子プロセスの stdin 経路へ接続されていない
- **自律対応内容**: stdin を渡すテストは node:child_process の spawnSync へ切替え、テストを green 化した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（実装手段の選択）
- **横展開観点**: Windows 環境の bun で stdin を必要とする子プロセス呼び出しは node:child_process の spawnSync を標準とする。Bun.spawnSync の input は信頼しない
- **再発条件**: Windows の bun で Bun.spawnSync の input オプションを使って stdin JSON を起動入口へ渡す場合
- **予防策候補**: stdin を渡す系のテストと Script は node:child_process を既定とする規律を検証手順へ明記する
- **想定反映先**: case-auto scripts のテスト手順、run-gate / 機械工程の実装規律
- **関連**: PR #4472、Issue #4470、src/common/skills/agentdev-workflow-case-auto/scripts/tests/preparation.test.ts
- **タグ**: `#bun` `#windows` `#spawnSync` `#stdin`
