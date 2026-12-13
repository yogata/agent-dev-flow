---
id: 2026-12-14-pr-creation-delegation-resume-from-section-wise-evidence-markers
created_at: 2026-12-14T08:40:00+09:00
source: case-close capture (PR #4456 本文 Findings/Capture候補/learning。Issue 4452、Epic #4447 Wave 1 の case-run 委譲 DEL-4452-1/2 で発生した体験)
status: unreviewed
---

# PR 作成代行時の節単位の証拠有無明示が再実行の着手点特定に有効

委譲の異常終了後に取りまとめが PR を代行作成した際、PR 本文へ「未提供」「未確認」の別を節単位で明示していた。このため再実行（DEL-4452-2）で埋めるべき証拠（確認結果一覧・重複対応表・全件一覧、完了条件 5 の (4)(6) と基準の不一致一覧との対照）を機械的に特定できた。

PR 作成を代行するときは、証拠の有無を節単位で明示する方式が再実行の着手点特定に有効であるという候補。関連: case-run「委譲起動失敗・異常終了時の事後処理」（Issue 4452 では attempt 1 が Rate limit 停止、attempt 2 が PR 作成呼出し連続失敗で約 15 分後に aborted、取りまとめが機械的証拠から PR を代行作成した）。
