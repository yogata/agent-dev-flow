---
id: 2026-12-03-wrapper-permanent-skip-masks-base-preexisting-type-errors
created_at: 2026-12-03T08:24:00+09:00
source: case-close capture (Epic #4333 / PR #4341 本文「Findings/ Capture候補」learning の回収。委譲 DEL-4333-C2)
status: unreviewed
---

# wrapper 試験の未実行 pass 構造は base 既存の型エラーを隠し、下位検査の劣化を検出できない

- **問題事象**: `agentdev-gh/local` の typecheck は PR #4296 以降赤（TS6133）だったが、wrapper 試験（local_package_typecheck）がパス解決の誤りで恒常 skip していたため integrity suite は検出できていなかった。wrapper 試験が未実行で pass する構造は下位検査の劣化を隠す
- **発生局面**: 実装（PR #4341 の wrapper 試験修正）
- **検知方法**: wrapper 試験のパス解決修正と依存整備済み環境での型検査実行で base 既存の TS6133 が顕在化
- **根本原因**: wrapper 試験が未実行（skip）のまま suite が pass する構造では、下位検査（typecheck）が本来検出するはずの劣化が表面化しない
- **自律対応内容**: skip を bun:test の正式な skip 機構（実因込み文言）へ置換し、パス解決を repo ルート基準へ修正。型検査を実際に実行させる修正の有効性を実証（base 既存の runner-local.ts TS6133 は親判断 DEL-4336-02 で parseIssue 削除により解消・判断変更コメント 7352282115）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: wrapper・検証スクリプトが「未実行で pass」に陥ると下位検査の劣化を隠す。skip 時は実因の明示と下位検査の代替実行で劣化を表面化させる
- **再発条件**: wrapper 試験が skip のまま suite が pass し、下位検査の既存 fail が顕在化しない場合
- **予防策候補**: skip する wrapper 試験は依存欠如と検査対象の両方を文言に含め、正式な skip 機構のみを使う
- **想定反映先**: integrity suite の wrapper 試験、検証手順
- **関連**: `.agentdev/backlog/learning/inbox/2026-11-29-integrity-wrapper-skip-path-resolution.md`（skip の実因がパス解決の既存学び・本件で修正済み）、`.agentdev/backlog/learning/inbox/2026-11-29-gh-local-ts6133-parse-issue-unused.md`（base 既存 TS6133・既存学び・解消済み）、Issue #4333、PR #4341
- **タグ**: `#wrapper` `#skip` `#下位検査劣化` `#typecheck`
