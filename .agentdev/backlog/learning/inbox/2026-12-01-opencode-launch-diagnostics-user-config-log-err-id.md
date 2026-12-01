---
id: 2026-12-01-opencode-launch-diagnostics-user-config-log-err-id
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。epic-acceptance/host.json (realLaunch・notes)、epic-acceptance/e3-opencode-launch.log・e3-opencode-install-apply.log、Epic #4244 横断受入コメント 7300737601)
status: unreviewed
---

# OpenCode 実機確認の失敗切り分けは 2 手段 (ユーザー全体設定の影響の考慮、opencode.log の err ID 参照) で導入構成に起因しないことを証明できた。1 コマンド限定の規律で再試行はしない

- **問題事象**: OpenCode の隔離導入先 (Temp の adf-epic4244-host-check) での実機確認で、opencode run の起動自体は成立した (エージェント定義・plugin 読込・認証まで確認) がモデル応答生成が失敗し、公開コマンド実行までは未達になった。失敗が導入構成に起因するか提供元環境に起因するかの切り分けが必要になった
- **発生局面**: case-close (Epic 横断受入のホスト横断条件、OpenCode 実機確認)
- **検知方法**: opencode run のモデル応答の失敗
- **根本原因**: 提供元のレート制限 (AI_APICallError: Rate limit reached for requests、err ID err_12dc70cd)。導入先の構造・接続に起因しない
- **自律対応内容**: (1) opencode run はユーザー全体設定 (~/.config/opencode/) の影響下で起動することを観測し、起動試行時の failed to load plugin 2 件 (loop-guard、context-budget-guard) が全体設定の plugin 由来で導入先の 4 plugin の load 失敗は記録されていないことを特定した。(2) モデル応答の失敗は ~/.local/share/opencode/log/opencode.log に err ID つきで記録されており、err ID からレート制限と切り分けた。1 コマンド限定の規律により再試行は未実施 (blocked として記録し、必要な証明を「レート制限解消環境での公開コマンド 1 件の非対話実行」と明示)
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: opencode 実機確認の失敗は (1) ユーザー全体設定由来のノイズと導入先由来の失敗の区別、(2) opencode.log の err ID の参照、の 2 手段で切り分けられる。失敗しても規律上の再試行はせず、証明要件の明示で blocked にする
- **再発条件**: opencode run がモデル応答で失敗したときの導入構成と環境の切り分け
- **予防策候補**: 失敗時は opencode.log の err ID と起動時の plugin load 状況を証跡に残す (e3-opencode-launch.log と host.json notes の例)
- **想定反映先**: 検証手順 (OpenCode 実機確認)、case-close workflow (ホスト横断条件の blocked 記録の様式)
- **関連**: learning: 2026-11-30-opencode-run-cwd-project-resolution.md・2026-11-30-opencode-verification-cwd-and-launch-path-matter.md (.agentdev/backlog/learning/inbox/、opencode run の起動経路の知見)、intake: 2026-12-01-host-launch-verification-not-run.md (.agentdev/backlog/intake/inbox/、実機の公開コマンド実行の未達は本 intake で一覧化)
- **タグ**: `#OpenCode` `#切り分け` `#レート制限` `#err-ID`
