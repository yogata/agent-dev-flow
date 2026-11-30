---
id: 2026-12-01-read-verdicts-json-and-report-not-final-output
created_at: 2026-12-01T03:28:00+09:00
source: case-close capture (Epic #4244 Wave-5 #4259/#4264 の case-close、PR #4292/#4293。取りまとめの工程で観測した所見 (background_output での子の最終応答の取得)、qg4-4259/verdicts.json と 00-verification-report.md (27 KB)、qg4-4264/verdicts.json と 00-verification-report.md (44 KB) の受領は launch-log.txt 01:37:21・01:38:40)
status: unreviewed
---

# 子の判定は background_output の最終応答でなく、子が書いた verdicts.json とレポートを直接読んで確定する (最終応答は思考過程を含む長大な出力 49 KB・108 KB で切り捨てられる)

- **問題事象**: background_output で子の最終応答を取得すると、思考過程を含む長大な出力 (49 KB、108 KB) で切り捨てられ、全文を取得できない
- **発生局面**: case-close (QG-4 独立検証の子の完了判定)
- **検知方法**: background_output の応答の末尾が途中で切れることの確認
- **根本原因**: 子の最終応答には思考過程と工程の詳細が含まれ、子の成果物 (verdicts.json、検証レポート) とは別物である。判定に必要な情報は成果物側に書かれている
- **自律対応内容**: 判定は子が書いた verdicts.json とレポート (qg4-4259 は 27 KB、qg4-4264 は 44 KB) を直接読んで確定した。子の完了待ちは成果物ファイルの存在を起点にした
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 委譲の子の判定材料は、子に成果物ファイル (verdicts.json、レポート) への書き出しを指定し、親はそのファイルを直接読む。最終応答の全文取得はあてにしない
- **再発条件**: 長い工程の子 (思考過程が長い委譲) の完了判定を final 応答で行う場合
- **予防策候補**: 委譲書に「判定材料は成果物ファイルに書き出す」ことを明記し、親はファイルを読む運用に統一する
- **想定反映先**: case-close / case-run の委譲書作成手順、子の完了判定手順
- **関連**: learning: 2026-11-30-subagent-timeout-recover-via-session-read.md、2026-11-25-delegate-split-impl-and-pr-evidence-to-files.md (.agentdev/backlog/learning/inbox/、子の完了待ちと証跡のファイル化)
- **タグ**: `#委譲` `#成果物` `#完了判定`
