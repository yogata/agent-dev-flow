---
id: 2026-12-02-opencode-run-cli-observations
created_at: 2026-12-02T14:00:00+09:00
source: Epic #4244 横断受入 (root 17 最終報告 2026-12-02 の監督判断事項 12、コメント草稿 39 行の所見、RU-0338 / Issue #4320 の対象外事項)
status: unreviewed
---

# opencode run の実機所見: --command 不具合・PWD 既定・skill 自動ロード失敗・run 終端の早期停止

- **問題事象**: opencode CLI (1.19.5) の run 形式で (1) `--command` フラグは server error になり素の run は成功する、(2) PWD を指定しないと host root に解決される、(3) skill 名での自動ロードが失敗し agent が skill を解決する、(4) 非対話 run は turn の終端で早期停止する、(5) 30 分タイムアウトの SIGTERM 後も subagent が存続して工程を完走した観測があった。
- **発生局面**: 実行 / opencode run による公開コマンドの実機実行 (migrate・case-auto)
- **検知方法**: run の終了コードとログ、message 形式・`-c` 継続での対比実行
- **根本原因**: CLI 側の未成熟な機能面 (各所見はいずれも CLI 由来)。工程側は message 形式と `-c` 継続で回避運用できている
- **自律対応内容**: 対話実行は message 形式で、継続は `-c` で完走させた (migrate 2 回 exit 0、case-auto 3 ラウンド)。HITL 境界の停止と継続は設計どおりに動作した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: run 形式の制約を運用手順に明記し、対話実行は message 形式を正とする
- **再発条件**: opencode CLI の run 形式を使う自動化
- **予防策候補**: `--command` 不具合は upstream への報告候補。運用手順の明記
- **想定反映先**: 運用手順 (message 形式の規定)
- **関連**: なし。baseline: /agentdev/migrate 2 回 (117.9 秒・127.4 秒 exit 0)、/agentdev/case-auto 3 ラウンド 2026-12-01〜02
- **タグ**: `#opencode` `#run` `#cli` `#実機所見`
