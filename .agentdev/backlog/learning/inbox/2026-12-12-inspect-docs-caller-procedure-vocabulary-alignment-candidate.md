---
id: 2026-12-12-inspect-docs-caller-procedure-vocabulary-alignment-candidate
created_at: 2026-12-12T11:55:00+09:00
source: case-close capture (PR #4439 の Findings/learning。Epic #4430 Wave-1 Issue #4432)
status: unreviewed
---

# references を論理単位へ統合した skill の呼び出し側手順記述の語彙整合は、参照切れ 0 件でも是正候補として棚卸しする

- **問題事象**: skill の references を論理単位（diagnostic-workflow 等 5 単位）へ統合した後、`inspect-docs` command テンプレート等の呼び出し側手順記述が旧分割参照の語彙のままで、統合後の論理単位名と語彙が対応していない可能性が指摘された。現行の参照切れ（リンク解決失敗）は 0 件だが、語彙レベルの不一致は機械検査で検出されずに残る
- **発生局面**: 実装（Epic #4430 Wave-1 Issue #4432 の case-run、agentdev-workflow-inspect-docs references 統合。PR 本文 Findings/learning の記録）
- **検知方法**: case-run での残存参照 grep（旧 24 参照ファイル名の全 repo 検索で現行参照 0 件を確認した際の語彙観察）と PR 本文 Findings での記録
- **根本原因**: リンク切れ検査はパス解決のみを検証し、呼び出し側の説明文が旧ファイル名・旧分割単位の語彙を使い続けている状態（参照は解決するが語彙が現構造と不整合）は検出しない
- **自律対応内容**: 本 Case では参照切れ 0 件を確認済みのため対応せず、後続 Case への持ち出し候補として記録
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: references 統合 Case の完了判定では、参照切れ 0 件に加えて呼び出し側（command テンプレート・他 skill の手順記述）の語彙が統合後の論理単位名と整合するかの棚卸しを確認項目にする
- **再発条件**: references 統合後に呼び出し側手順記述の語彙棚卸しを省いた場合
- **予防策候補**: 統合 PR の Findings に語彙整合の確認結果を記録し、不整合候補を learning へ持ち出す運用
- **想定反映先**: スキル references 統合を行う workflow（case-run の同期付け替え確認項目）の注意書き候補
- **関連**: PR #4439、Issue #4432、Epic #4430、agentdev-workflow-inspect-docs（references 5 論理単位）
- **タグ**: `#語彙整合` `#references統合` `#検査盲区`
