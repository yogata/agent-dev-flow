---
id: 2026-11-30-definition-pr-sidecar-follow-up-blocks-closing
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4284 本文、.agentdev/tmp/case-close-epic4244-w2/trace-fix-verify/REPORT.md、launch-log.txt M1)
status: unreviewed
---

# Definition PR (#4280) で sidecar が追随せず main の check fail が機械工程の close を連鎖停止させた

- **問題事象**: Decision を削除・統合する Definition PR (#4280) でトレーサビリティ sidecar が追随せず、main の check が fail 3 種 (invalid-artifact-paths 2・duplicate-inconsistencies 1・dangling-links 16) のまま次工程へ進んだ。case-close の機械工程の traceability-check は checker の終了コードで判定するため、Wave-2 の 3 Issue の close がすべて停止し、場外修正 PR #4284 で解消した。
- **発生局面**: case-ready (Definition PR) / case-close (機械工程)
- **検知方法**: case-close 機械工程 M1 の予行 (close_mechanical_steps) で traceability-check exit 2 (12 pass / 1 fail)、closeAllowed true / accepted false で停止
- **根本原因**: 正規成果物の削除・統合を伴う Definition PR に対する sidecar の追随が自動検証のゲートに入っておらず、fail のまま merge された
- **自律対応内容**: 隔離検証 (T1) で修正案 (sidecar 3 ファイル: 削除済みエントリの除去・16 箇所の後継 DEC-076 への付け替え・REQ-001-044 の sidecar 追加) を検証し、fail 3 種の全件解消を確認。監督判断で sidecar 3 ファイルのみの修正 PR #4284 を先行 merge。--req なしの全体実行に base から missing-implementation 57・missing-verification 90 が残ることも観測した (intake として記録)
- **ユーザー確認有無**: なし (監督判断による先行 merge)
- **Decision/REQ/spec影響**: なし (ゲート構成の設計判断は下流に委ねる)
- **横展開観点**: Decision/REQ/Design の削除・統合を含む Definition PR では sidecar の追随を同一 PR 内で完了させる
- **再発条件**: 正規成果物の削除・統合を伴う Definition PR で sidecar 参照を更新しない場合。機械工程が checker 終了コードで判定している間、1 件の main 側 fail が wave 全体の close を停止させる
- **予防策候補**: docs PR のゲートに `--req` なしの全体 check を入れるか、case-open/case-ready の gate で invalid-artifact-paths と dangling-links をブロッキングにする (設計判断は下流に委ねる)
- **想定反映先**: case-open/case-ready の gate 構成、docs 検証
- **関連**: PR #4284、.agentdev/tmp/case-close-epic4244-w2/trace-fix-verify/REPORT.md、Issue #4251 コメント 7263632965
- **タグ**: `#トレーサビリティ` `#Definition-PR` `#機械工程` `#wave停止`
