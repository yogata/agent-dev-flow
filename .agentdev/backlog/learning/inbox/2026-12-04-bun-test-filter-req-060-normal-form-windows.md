---
id: 2026-12-04-bun-test-filter-req-060-normal-form-windows
created_at: 2026-12-04T09:10:00+09:00
source: case-close capture (PR #4365 の Findings/learning。Epic #4351 stage 4)
status: unreviewed
---

# bun test のフィルタ指定は REQ-060 正規形（repo root cwd + ./ 付きパス）を spawnSync 配列引数で渡すのが Windows で安定

- **問題事象**: bun test のフィルタ・パス指定の形式が替わると Windows でパス解決が不安定になる
- **発生局面**: 検証スクリプトからの bun test 起動（spawnSync）
- **検知方法**: テスト起動の exit・path 解決エラーの観察
- **根本原因**: bun test のパス解決は cwd 依存であり、文字列連結のコマンドラインより配列引数が安全
- **自律対応内容**: repo root cwd + `./` 付きパス（REQ-060 正規形）を spawnSync の配列引数で渡す方式に統一
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（REQ-060 の実行形態の順守）
- **横展開観点**: bun test を機械起動する処理は REQ-060 正規形を spawnSync 配列引数で統一する
- **再発条件**: Windows で bun test をスクリプトから起動する場合
- **予防策候補**: 検証起動ヘルパーに正規形を集約する
- **想定反映先**: case-run・case-close の検証実行手順（REQ-060 実行形態）
- **関連**: なし
- **タグ**: `#bun-test` `#REQ-060` `#Windows` `#spawnSync`
