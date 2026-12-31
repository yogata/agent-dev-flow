# src/opencode/（OpenCode ホスト別接続領域）

OpenCode ホスト向けの接続を配置する領域である。ホスト接続領域の配置契約（公開入口、Tool 登録、plugin/hook、引数・結果・実行 context の変換）は、マルチホスト原本モデル Design「ホスト接続領域の配置契約（src/opencode/、src/senpi/、src/codex/、src/antigravity/）」節を正とする。共通原本（業務契約・本文、template、Tool engine、guard 共通判定）は `src/common/` に配置されており、本領域は接続の配線のみを担う。

## 配置内容

| パス | 内容 |
|---|---|
| `plugins/` | OpenCode plugin/hook の原本。Tool 登録配線（`agentdev-gh-tool`）、guard 接続（`agentdev-gh-write-guard`） |
| `references/` | OpenCode ホスト固有の実行制御の値の記録。委譲実行の子セッションのモデル・tool-call 上限・無活動タイムアウトについて、設定所在と確認手順を中心に記録する自己ホストの資料（OpenCode 投影対象外。導入先ではホストの設定を直接確認する手順が正） |

OpenCode 用 plugin/hook の原本は本パッケージ配下の独立 Plugin パッケージとして管理する。OpenCode は `.opencode/plugins/` 直下の depth-1 ファイルのみを自動読み込みするため、導入時はインストーラが junction 作成とローダーシム生成を行う。

## 拘束条件

- 本領域に共通業務 Workflow 本文・Capability Skill 本文・command 業務契約・template を重複配置しない（独立編集構造を持たない）
- OpenCode を first-class reference harness として扱い、OmO のバージョンだけでホストを推測しない
