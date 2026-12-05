---
id: 2026-12-05-case-open-design-check-integrity-changed-contract
created_at: 2026-12-05T12:05:00+09:00
source: case-open (Root Case #4377 の case-open STEP-4 での検出)
status: unreviewed
---

# case-open の機械工程契約における check_integrity の --changed 指定が commit 後実行と整合しない

- **課題**: case-open Design「機械工程の script 呼び出し契約」と references は検証エンジンを cli.ts（--changed）と記すが、script は check_integrity を commit 後に実行するため --changed の検査対象は 0 件になる。正規の手順どおり組むと検査として機能しない
- **期待する処分**: 別課題化の判断。契約と手順で check_integrity gate の実行形態（全量実行、または --workflow モードの --base-ref による merge-base 起点の committed-diff）を確定する
- **出典**: Root Case #4377 の case-open（設計PR #4378 の検証記録）
- **実証根拠**: cli.ts の usage（--changed: git diff --cached、fallback は git diff --name-only HEAD。非対象のみの変更は即 exit 0）。prepare_definition_pr.ts の工程順序（stage-and-commit の後に check_integrity）。Root Case #4377 では全量指定で ok 23 / NG 0（commit 済み HEAD 653fbaa00、2026-12-05）
