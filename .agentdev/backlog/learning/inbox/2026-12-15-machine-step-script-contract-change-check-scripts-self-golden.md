---
id: 2026-12-15-machine-step-script-contract-change-check-scripts-self-golden
created_at: 2026-12-15T05:26:00+09:00
source: case-close capture (Root Case #4458、PR #4460 本文「Findings/ Capture候補」learning。DEL-4458-5〔差し戻し〕由来)
status: unreviewed
---

# 機械工程 script（src/ 配下 gate/checker）の契約変更では scripts/self の特性化 golden の存在確認と bun test ./scripts/self/ を実装側・独立検証の双方の確認リストに入れる

- **問題事象**: golden は `src/` の外（`scripts/self/**`）に置かれるため、探索範囲を `src/`・`docs/` に限定した確認では golden 不一致を見落とした（旧 tip `6df1957f9` で a-3-validate-input-bad-phase が 49 pass / 1 fail）。機械工程 script の phase 列挙 error 文の変更が golden の固定対象に含まれていた
- **発生局面**: case-run QG-4 独立検証と差し戻し（PR #4460。IV-4458-1 で検出 → commit `43e8cf6d9` で golden 再記録 → IV-4458-2 で pass）
- **検知方法**: golden characterization suite の実行（scripts/self/case-gate-shared-lib-b1-1）
- **根本原因**: src/ の外にある検証資産（特性化 golden・scripts/self suite）は src/・docs/ 限定の探索では見つからず、メッセージ・USAGE・列挙値の固定出力を golden が固定していることに確認リストが気づいていない
- **自律対応内容**: `record-golden.ts` で golden を再記録し、新 tip で 50 pass / 0 fail を確認した
- **ユーザー確認有無**: なし（差し戻し指示による修正）
- **Decision/REQ/spec影響**: なし
- **横展開観点**: src/ の外にある検証資産は src/ 限定の探索では見つからない。機械工程 script の契約変更（メッセージ・USAGE・列挙値の固定出力を含む）時に確認リストへ明示する
- **再発条件**: src/ 配下機械工程 script の固定出力を golden が特性化している場合に、scripts/self の確認なしで契約を変更した場合
- **予防策候補**: `scripts/self/**` の golden 存在確認と `bun test ./scripts/self/` の実行を実装側・独立検証の双方の確認リストに入れる
- **想定反映先**: case-run 実装・検証の確認リスト、golden 運用手順
- **関連**: PR #4460、Root Case #4458（DEL-4458-5、commit `43e8cf6d9`）
- **タグ**: `#golden` `#scripts-self` `#機械工程script`
