---
id: 2026-12-13-issue-4449-pre-push-adf-covers-refs-deleted-req122-rows
created_at: 2026-12-13T23:27:00+09:00
source: case-close capture (PR #4455 本文 Findings/Capture候補/intake。Issue #4449、Epic #4447 Wave 1)
status: unreviewed
---

# pre-push の ADF-COVERS 宣言が削除済み REQ-122 の要件行を指している

- **課題**: `scripts/git-hooks/pre-push` の先頭の ADF-COVERS 宣言が、削除済みの REQ-122 の要件行（REQ-122-009・REQ-122-015）を指している。拡張子のないスクリプトはトレーサビリティ検査の走査対象外のため、検査では検出されない。pre-push は foundations 領域外の変更起因でなく、Issue #4449（docs/designs/foundations 対象）の変更範囲外である
- **期待する処分**: Epic #4447（ REQ-128・4 領域のスリム化）の所有で review する。要件行の参照先を実在する行へ付け替えるか、宣言から当該行を除く。走査対象外の配置（拡張子なしスクリプト）の扱いも合わせて判断する
