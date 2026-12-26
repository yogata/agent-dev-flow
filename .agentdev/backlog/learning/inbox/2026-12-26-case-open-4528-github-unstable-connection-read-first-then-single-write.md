---
id: 2026-12-26-case-open-4528-github-unstable-connection-read-first-then-single-write
created_at: 2026-12-26T20:20:00+09:00
source: case-open capture (Root Case #4528〔RU-0357〕の case-open。STEP-2 の Root Case 起票時のネットワーク断絶と、約 2 時間後の再開)
status: inbox
---

## 2026-12-26: GitHub への接続が不安定なときは、読み取りで実状態を再構成してから、接続の連続成功を確認した直後に書き込みを 1 回だけ試みる。書き込みの成否が不明なら書き込みを繰り返さず読み取りで確認する

- **問題事象**: Root Case 起票 (agentdev_gh の issue_create) が `operation-failed` で 2 回連続して失敗した。直後の診断で api.github.com:443、github.com:443 のほか 1.1.1.1:443、www.microsoft.com:443 への TCP 接続がすべて失敗し (DNS は解決、gh の認証は有効、proxy 設定なし)、マシン全体のインターネット接続が断絶していた。約 2 時間後に再開したときは接続が不安定な状態であり、agentdev_gh の pr_list は 3 回とも同じ接続タイムアウトで失敗し、issue_list は 1 回成功した。
- **発生局面**: RU-0357 の case-open (Root Case #4528)。STEP-2 の issue_create と、その再開。
- **検知方法**: 失敗の detail に `dial tcp 20.27.177.116:443: connectex: A connection attempt failed ...` とあること。PowerShell による 443 への TCP 接続確認と、`git fetch --prune` と `git ls-remote` の成否。
- **根本原因**: マシンからの上流経路の一時的な断絶 (ルーターまたは上位ネットワーク)。認証・権限・入力契約には起因しない。
- **自律対応内容**: (1) 断絶中は GitHub を要する操作を保留し、オフラインで可能な準備 (機械工程入力 JSON の組立と --validate-input、受入検査 script の作成と陽性・陰性の対照確認、capture の下書き) を完了して停止を報告した。待機の反復は行わなかった。(2) 再開時は書き込みの前に読み取りだけで実状態を再構成した (agentdev_gh の issue_list で未クローズ Issue なし、`git fetch --prune origin` と `git ls-remote --heads origin "definition/*"` で remote に定義枝なし、origin/main が従来どおり)。(3) 443 への TCP 接続が 2 回連続で成功した直後に issue_create を 1 回だけ試みて成功した (Tool 内の読み戻し照合も成功)。(4) 成功後は本文ファイルの正規化後の sha256 と Tool が返した読み戻しの sha256 を照合した。
- **ユーザー確認有無**: あり (再開の指示。「作成の成否が不明なら書き込みを繰り返さず、読み取りで確認する」旨の指示)
- **REQ・Decision・Design影響**: なし (正規成果物は変更していない)
- **横展開観点**: agentdev_gh の副作用操作 (issue_create、pr_create、comment_create 等) を接続不安定な環境で実行するすべての工程 (case-open、case-ready、case-close、case-revise)。
- **再発条件**: GitHub への経路が断続的に失敗している環境で副作用操作を試みるとき。Tool は接続不能による失敗を `operation-failed` として返す。detail の文面 (`dial tcp ...: connectex: A connection attempt failed`) から書き込みが GitHub へ到達していないこと (転送前の失敗) を確認できる。detail を読めない場合は転送前の失敗かどうかを呼出側で判別できないため、読み取りによる確認が必須になる。
- **予防策候補**: 副作用操作が `operation-failed` で失敗したときは、転送前の失敗と確認できないかぎり、再試行の前に読み取り (issue_list、pr_list、ls-remote) で対象の不存在を確認する。接続が不安定なときは、読み取りまたは TCP 接続の連続成功を確認した直後に書き込みを 1 回だけ試みる。転送前の失敗 (接続不能) と読み戻し不能を区別する失敗種別を Tool が返すかは `src/common/tools/agentdev-gh` の改善候補。
- **想定反映先**: `agentdev-issue-management` (Issue 操作の安全手順)、`agentdev-workflow-case-open` の references (再開プロトコル)、`src/common/tools/agentdev-gh` (失敗分類)。実現先の選定は learning-promote の判断に委ねる
- **関連**: Issue #4528
- **タグ**: `#case-open` `#agentdev_gh` `#再開` `#接続不安定`

---
