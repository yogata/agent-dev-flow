# case-auto の入力と出力（input-output-contract）

> 本 reference は `agentdev-workflow-case-auto` SKILL.md「入力」「出力」の詳細実装である。
> モード契約の正は SKILL.md「v5 有限実行モード（開発中経路・移行期）」節から references/finite-execution.md「モード契約」節へ辿る。

## 入力

- 要件doc（標準導線は req-define 完了直後の単一要件doc 起動 / 引数なし時は `.agentdev/drafts/req-draft-*.md` 全件処理がデフォルト / 明示パス指定 / セッション指定キーワードによるセッション内要件doc参照。暗黙判断廃止、構造化 `draft-data` 形式）
- Issue番号（数値）または Issue URL: 既存 Root Case から継続工程（case-ready / case-run / case-close）を解決して自走する場合。Root Case の正規状態、Epic 実行構成、既存成果物、実行の生存状況の照合で通常経路と例外経路を解決し、再合意済み Definition 変更の未適用が確認された場合は例外経路 case-revise → case-ready を駆動する
- 実行モード指定（省略時は v4 標準モード）: v5 有限実行モード（v5 小規模連続実行モード / v5 設計確定モード / 確定済み設計からの実装接続）を指定できる。モード契約の正は本スキル「v5 有限実行モード」節が所有する

## 呼出し元との整合

case-auto を呼び出す側（一気通貫経路の呼出し元を含む）は、工程ごとに新しいセッションで case-auto を起動し直す。単一の委譲で全工程を連続実行しない。

stage 2（case-ready）〜 stage 4（case-close）の入力は再開入口としての Root Case（Issue番号 / Issue URL）であり、新しいセッションが正規の永続状態から最早の未収束 stage を再構成する。

## 出力

- Root Case（GitHub Issue）+ 実装済みブランチ + PR + マージ済み + クローズ済み（REQ/Decision/Design の保存は case-ready / case-revise の内部責務として実行）
- 工程に応じた各工程の出力（工程分岐は本スキルが所有）
- v5 有限実行モード時: 小規模連続実行モードは PR と結果報告（Root Case / Epic / Issue を生成しない）。設計確定モードは確定済み設計（設計PR・canonical Definition）と完了報告。実行記録には採用モードを区別して記録する
