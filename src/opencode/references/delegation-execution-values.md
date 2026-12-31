# 委譲実行制御の値（delegation-execution-values）

本資料は OpenCode ホスト接続領域の reference であり、委譲実行（実行担当サブエージェント起動）の実行制御の値を記録する。本領域は installer の OpenCode 投影対象外であるため、本資料は導入先へ配布されない自己ホストの記録である。導入形態では共通原本本文の「ホストの設定を直接確認する」手順を正とする。値は変動するため、確定値よりも設定所在と確認手順を中心に記録する。起動方法・エージェント型名・子セッションの状態確認手段のノートは各 skill の `references/` に維持し、本資料へ移動しない。

記載の区別: 「確認できた値」は設定ファイルの実在するキーの値である。「観測事実」は log または実行記録から読めた事実である。「未確認」は値も設定所在も確認できていないものであり、推測して記載しない。

## 値の一覧

| 項目 | 状態 | 値・観測 | 設定所在または確認手順 |
|---|---|---|---|
| 子セッションのモデル | 設定上の決定箇所は未確認 | 確認できた値: 利用者設定の `small_model` は provider `zai-coding-plan` の model `glm-5.3-flash`。観測事実: `mode=subagent` の stream 行に `agent=Sisyphus-Junior` と provider `zai-coding-plan` の `modelID=glm-5.3-flash` が現れた。別の log では `agent=explore` と `modelID=glm-4.7` が現れた | 設定所在: `~/.config/opencode/opencode.jsonc` の `model`（root）と `small_model`。subagent 実行時の model 選択の決定箇所は未確認。確認手順: `~/.local/share/opencode/log/` 配下の log から `mode=subagent` を含む stream 行を抽出し、`modelID` を読む |
| 1 セッションあたりの tool-call 上限 | 未確認 | 値は確認できていないため記載しない | 設定所在は未確認。`~/.config/opencode/opencode.jsonc` に該当するキーは見つかっていない。観測事実: root セッションが tool-call 150 回で正規手順により停止した事例がある（値の設定上の根拠は未確認）。確認手順: 利用者設定と plugin のエージェント定義から、tool-call 数の上限に該当するキーを探す |
| 無活動タイムアウト | 未確認 | 値は確認できていないため記載しない。候補となるキーとして、同 provider の options に `chunkTimeout` があり、設定ファイルに記録された数値は 600000 である（単位は未確認。キーの意味も未確認） | 設定所在: `~/.config/opencode/opencode.jsonc` の provider `zai-coding-plan` の options。同所に `timeout` と `headerTimeout` もある。このキーが子セッション停止の無活動タイムアウトと同一機構かは未確認。確認手順: ホストの設定ドキュメントで `chunkTimeout` の単位と意味を確認する。子セッションが無活動で停止した際の log の時刻と設定値を突合する |

## 記録の運用

- 値をこの表へ追記・更新するときは、状態（確認できた値・観測事実・未確認）と設定所在を併記する。
- 確認できていない値を確定値として書かない。
- 共通原本（`src/common/` 配下の skill 本文）には本資料の値を書かず、概念名で参照する。参照できない導入形態ではホストの設定を直接確認する手順が正である。
