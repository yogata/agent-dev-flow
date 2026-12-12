---
id: 2026-12-13-epic-4440-docs-check-designs-relative-link-check-unimplemented
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入。要件定義時点の分離候補 (AG-012)。Issue #4440)
status: unreviewed
---

# docs-check による docs/designs 配下の相対リンク検査 (REQ-010-073) が未実装で、リンク切れの再発を恒久的な検査で検出できない

- **課題**: REQ-010-073 は docs-check に docs/designs 配下の Markdown 本文内の相対リンクの解決先の実在検査を求めるが、未実装である。Epic #4440 (REQ-127-001) は docs/designs 配下の相対リンク切れを 0 件にしたが、到達は実行単位の受入時と Epic の最終受入で行う一回限りの実在検査 (TS-001) で確認するに留まり、以後の変更でリンク切れが再発しても既存の検査では検出されない
- **期待する処分**: REQ-010-073 を実装する (docs-check の検査対象に docs/designs 配下の相対リンクの解決先の実在を含める) か、実装しないことを確定する。実装する場合は判定規則 (コードブロックとインラインコードの外、フラグメントとクエリの除去、絶対 URL の対象外、監査履歴 Report の対象外) を Epic #4440 の合意 (REQ-127-001、AG-002) と揃える
- **出典**: 要件ドラフト (commit c43eb70ee の `.agentdev/drafts/req-draft-docs-designs-structure-normalization.md`) AG-012、Epic #4440 本文「対象外」、Issue #4440 の case-close の Capture
- **実証根拠**: `docs/requirements/REQ-010.md` L42 に行として存在する。main HEAD `3b5aebd3e` (PR #4444 の squash merge 直後。Issue #4443 の完了記録コメント 7659767533 による base の未解決 52 件・27 ファイルが docs/designs 配下に残存した時点) で全量整合性検査は OK 23 / NG 0 だった (Issue #4442 の完了記録コメント 7658282667)。Epic #4440 の最終受入 (HEAD `83fbefd4b`) の一回限りの検査では 186 ファイル・相対リンク 469・未解決 0 件
- **関連**: REQ-127-001、REQ-010-073、Issue #4440、`docs/designs/integrity/references/docs-check-scope.md`
