---
id: 2026-12-05-case-ready-issue-body-reemission-cjk-corruption
created_at: 2026-12-05T13:32:00+09:00
source: case-ready capture (Root Case #4377 の case-ready STEP-6)
status: unreviewed
---

# 長い Issue 本文を再生成して agentdev_gh issue_update で送ると文字レベルの汚染が入り、読み戻し比較の全差異列挙でしか検出できない

- **問題事象**: Root Case #4377 の進行状況を open から ready へ変えるため、確定済みの execution contract を含む Issue 本文 (約 35,000 文字、163 行) を agentdev_gh issue_update で再送したところ、送信 body の転記に文字レベルの汚染が発生し、10 行で日本語の助詞・漢字が中国語簡体字へ置き換わった状態で GitHub の本文が更新された (操作は ok 応答)。修正の再送では今度は別の 3 行で「宣言」が「宣告」へ置き換わり、2 回目の検出と修正が必要だった。baseline: ローカル正本 `.agentdev/tmp/4377/root-case-4377-after.md`、読み戻しは issue_read の tool-output ファイル
- **発生局面**: 実装 (case-ready STEP-6、Root Case 本文の正規状態 ready 遷移)
- **検知方法**: issue_read の読み戻し出力とローカル正本を行単位で比較し、共通の接頭・接尾を除いた差異を全行列挙する script (`lines-diff-readback.mjs`) を新規に作って実行した。差異は 10 行 (2 回目は 3 行) で、操作の ok 応答や文字数・行数の一致 (163 行同士) では検出できない
- **根本原因**: agentdev_gh issue_update は body 全文を引数で渡す契約で、ローカルの正本ファイルをそのまま送る経路がない。エージェントが正本を記憶から再生成して送るため、長文の出力で文字レベルの汚染が起きる。差分が正規状態の 1 行だけでも本文全体を再送する必要がある
- **自律対応内容**: 差異行を特定して正本の文言で再送することを 2 回実施し、ローカル正本との完全一致 (equal: true、163 行、差異 0 行、正規状態: ready、Issue state: open) を確認した。正本は変更していない
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし (Issue 本文は正本と一致する状態へ復元済み)
- **横展開観点**: 本文が長い Issue や PR の body 更新 (execution contract の確定、case-close の進行状況更新、設計PR 本文) 全般で同じことが起きる。読み戻し VERIFY は一致の boolean だけでなく差異全行の列挙まで行い、差異が 0 になるまで反復する必要がある。文字種の汚染は日本語で出力する規律への違反でもある
- **再発条件**: エージェントがローカル正本から本文を再生成して agentdev_gh の issue_update、pr_update、comment_create で送る場合。本文が長いほど顕著
- **予防策候補**: 読み戻し比較の全差異列挙 script を case-ready と issue-management の reference または scripts へ用意する。agentdev_gh の body をファイルパスで渡せるようにする (要検討)。正規状態の変更など小さな差分のために本文全体を再送しない立て付け
- **想定反映先**: agentdev-issue-management (Issue 操作後 VERIFY の読み戻し比較規律)、agentdev-workflow-case-ready references (execution contract 確定と状態遷移後の読み戻し比較)、agentdev-gh の操作契約 (body の入力経路)
- **関連**: Root Case #4377、`.agentdev/tmp/4377/root-case-4377-after.md`、`.agentdev/tmp/4377/compare-readback.mjs`、`.agentdev/tmp/4377/lines-diff-readback.mjs`
- **タグ**: `#case-ready` `#issue-management` `#readback-verify`
