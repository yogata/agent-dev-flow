---
id: 2026-12-13-epic-4440-broken-links-outside-docs-designs-docs-reports-integrity
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入。Issue #4443 の case-close からの申し送り。Issue #4440)
status: unreviewed
---

# docs/designs 配下以外の相対リンク切れ 37 件 (8 ファイル) が docs/reports/integrity/ に残る

- **課題**: docs 全体の診断で、docs/designs 配下以外に相対リンク切れ 37 件 (8 ファイル) が検出された。すべて監査履歴の Report が置かれる `docs/reports/integrity/` に所在する。Epic #4440 の対象は docs/designs 配下の相対リンク (REQ-127-001) と旧名参照の更新だけであり、docs/designs 配下以外の相対リンクの実在は対象外だった
- **期待する処分**: docs/reports/integrity/ 配下の 37 件を棚卸しし、監査履歴として参照先の改名・移動を記録へ反映するか、リンクを外して説明だけを残すかを判断する
- **出典**: PR #4446 本文「Findings/ Capture候補」(Issue #4443 の case-run)、Issue #4443 の完了記録コメント 7659767533 から Issue #4440 の最終受入への申し送り、Issue #4440 の case-close の Capture
- **実証根拠**: PR #4446 の case-run での docs 全体の診断の記録 (実行単位の HEAD `4045d371bbd5ae1715864c7925c51d1b1615e72c`)。Epic #4440 の最終受入では docs/designs 配下のみ再計測し (186 ファイル・相対リンク 469・未解決 0 件)、docs/designs 配下以外は再計測していない
- **関連**: Issue #4443、Issue #4440、Epic #4440 の対象外 (AG-007: docs/designs 配下以外の相対リンクの実在)
