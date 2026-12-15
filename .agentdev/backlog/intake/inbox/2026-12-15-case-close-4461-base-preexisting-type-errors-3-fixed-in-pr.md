---
id: 2026-12-15-case-close-4461-base-preexisting-type-errors-3-fixed-in-pr
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文「随伴修正（既存欠陥 3 件）」と「Findings/ Capture候補 / intake」。発見元: stage 3・base から存在した検証バッテリーの障害)
status: unreviewed
---

# base から存在した配布スキル scripts の型エラー 3 件が、case-open / case-ready の gate を通過したまま残っていた

- **課題**: base（827c624c5）から存在した型エラー 3 件が、case-open / case-ready の gate を通過したまま残っていた。(1) case-open `lib/status_summary.ts` の未定義シンボル `runGitOk` の dangling 再エクスポート（TS2304）、(2) case-open `src/collect_status_summary.ts` の issues-args 索引アクセス（TS2345）、(3) case-close テストの未使用 import（TS6133）。実装 PR #4463 の検証バッテリー（bunx tsc --noEmit）で判明し、随伴修正した
- **期待する処分**: 配布スキル scripts の型検査を gate として恒常化するか、少なくとも case-open / case-ready の受理時確認に含めるかの別課題化の判断。既存 inbox 記録 `2026-12-03-case-open-scripts-typecheck-preexisting-3-errors.md`（intake）と `2026-12-08-case-close-typecheck-preexisting-5-errors-latent-without-bun-install.md`（learning）と同じ系列
- **出典**: PR #4463 本文「随伴修正」と「Findings/ Capture候補 / intake」。Root Case #4461
- **実証根拠**: 修正は PR #4463 に含まれ merge 済み（785cd961c）。merge 後の main root で 4 スキル（case-open / case-ready / case-close / artifact-validation）の bunx tsc --noEmit はいずれも終了コード 0（case-close の再発行実行の gate 記録）
