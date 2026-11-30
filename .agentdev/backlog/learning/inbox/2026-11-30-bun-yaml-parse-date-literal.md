---
id: 2026-11-30-bun-yaml-parse-date-literal
created_at: 2026-11-30T23:35:00+09:00
source: case-close capture (Epic #4244 Wave-4 #4258/#4260/#4261/#4265 の case-close、PR #4290/#4289/#4291/#4288。PR #4290 本文の Findings の learning、Issue #4258 完了記録コメント 7280072136 判定根拠 (Bun.YAML の日付リテラル解析を考慮した契約維持))
status: unreviewed
---

# Bun.YAML.parse は unquoted な YAML 日付を Date オブジェクトに解析し得るため、日付検証は string 型のみを対象とする現行契約の維持が妥当

- **問題事象**: 採用宣言の日付検証の拡張を検討する対論型レビューで、unquoted な YAML 日付 (例: 2026-11-30 をクォートなしで書く) が Bun.YAML.parse で Date オブジェクトに解析される事実が反証として持ち上がった。Date 型も検証対象にすべきかの争点になった
- **発生局面**: case-run 対論型レビュー (Issue #4258)
- **検知方法**: 対論型レビューの 2 系統反証 stream による抽出
- **根本原因**: Bun.YAML.parse は YAML の暗黙型解決で日付様の unquoted スカラーを Date に変換する。既存 fixture はすべて quoted 文字列で、スキーマ検証は string 型のみを受け付ける
- **自律対応内容**: 日付検証は string 型のみを対象とする現行契約の維持を採用した (既存 fixture も全て quoted 文字列であることを確認)。Date オブジェクトが渡された場合は型不一致として拒否される。反証解消として PR 本文に記録した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: YAML 日付を扱う検証は string 型のみを対象とする契約を維持し、Date に解析される可能性は fixture を quoted に統一することで排除する
- **再発条件**: Bun の YAML 解析で日付様スカラーを unquoted に書く入力を検証する場合
- **予防策候補**: 採用宣言の fixture とサンプルを quoted 文字列に統一する運用を続ける
- **想定反映先**: agentdev-adopted-conventions (constraints.ts の日付検証契約の説明)
- **関連**: PR #4290 本文 (fail-closed 3 事例の検査配置)、Issue #4258 完了記録コメント 7280072136
- **タグ**: `#yaml` `#bun` `#日付検証` `#契約維持`
