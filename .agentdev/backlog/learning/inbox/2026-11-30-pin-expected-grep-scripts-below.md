---
id: 2026-11-30-pin-expected-grep-scripts-below
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4286 本文 Findings/learning、検証差分 (分割 3 初回 fail 1 件)、launch-log.txt 13:09:49)
status: unreviewed
---

# テンプレート文言の pin 期待値の追随は scripts/ 配下の pin 型試験も grep 対象にする (リポジトリ全体の試験スイートから文言 grep する)

- **問題事象**: req-draft テンプレート文言を pin する試験が scripts/self/release/ 配下にも存在し (realization_actions 契約試験)、編集前 grep の候補一覧が scripts/ 配下の pin 型試験を網羅していなかったため、bun test 分割 3 の初回で fail 1 件が発生した (pin 期待値の追随漏れ → fix-and-reverify で解消、再実行 786 pass / 0 fail)。計測 baseline: PR #4286 の検証、2026-11-30、bun 1.3.6、bun test ./.opencode/plugins/ ./scripts/ (42 files、初回 fail 1 → 再実行 786 pass / 0 fail)
- **発生局面**: case-run (PR #4286 の bun test 分割 3 初回)
- **検知方法**: bun test 分割 3 の fail (realization_actions pin 期待値不一致)
- **根本原因**: テンプレート文言の pin 期待値の追随対象を配布物側の試験 (src/common 配下) に限定していた
- **自律対応内容**: pin 期待値を新表記へ追随させ、再実行で 0 fail を確認した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: テンプレート文言の pin 期待値の追随では「配布物の試験」だけでなく「リポジトリ全体の試験スイート」から文言の grep を行う。REQ 行 ID で検索する既存手法に加え、テンプレートの変数表記そのものでの grep が有効
- **再発条件**: テンプレート文言を変更する際に、scripts/ 配下の pin 型試験を編集前 grep の対象に含めなかった場合
- **予防策候補**: 編集前 grep の手順に「scripts/ 配下の pin 型試験」を明記する。テンプレートの変数表記での grep を手順に追加する
- **想定反映先**: 実装手順 (編集前 grep の対象範囲)、agentdev-issue-management
- **関連**: 2026-11-23-cross-component-pin-full-run-detection.md、PR #4286 本文 Findings/learning
- **タグ**: `#pin試験` `#編集前grep` `#テンプレート`
