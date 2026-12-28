---
id: 2026-12-29-case-close-4566-req-010-091-implementation-declaration-deferred-obligation
created_at: 2026-12-29T02:36:00+09:00
source: case-close capture (Epic #4566〔RU-0361〕の最終 case-close。RU-0361 で後払いされた対応作成義務の登録。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# REQ-010-091（traceability sidecar の重複パスキー検出）の implementation 宣言の作成（RU-0361 の後払い義務）

- **課題**: REQ-010-091 は REQ-117-006 から移管された要件行で、最終 main（66c095e92）の coverage は design 1 件（`docs/designs/integrity/integrity-engine-plugin-architecture.md:7`）・verification 1 件（`rules.test.ts`、sidecar `traceability/repo-agentdev-integrity.yaml` 由来）・implementation 0 件・decision 0 件。policy.yaml は implementation 軸の既定を required とし、「現行規約下の新規行の欠落は解消義務として optional 化しない」と定める。RU-0361 では ADF-COVERS(implementation) 宣言の追加が合意済み Definition にない Definition 変更のため実施せず（監督指示）、Epic #4566 の完了条件 8 のとおり未達として他の不合格と区別して記録したまま close した。traceability check の missing-implementation 36 件に REQ-010-091 が計上され続ける。
- **実証根拠**: main 66c095e92 の `coverage.ts --root <main root> --req REQ-010-091`（implementation 0）と traceability check 全体実行（missing-implementation 36 件）。Issue #4566 の完了記録コメント 8158658926、PR #4572 本文「未達の区別記録」節。実装は `src/common/skills/agentdev-traceability/scripts/lib/sidecar.ts` の `detectDuplicateSidecarKeys`（raw parse による重複キー検出）に既存で、`src/common/skills/repo-agentdev-integrity/lib/builtin-checks.ts` はヘッダー注記の行 ID 参照の付替（REQ-117-006 → REQ-010-091、PR #4572）と回帰テスト経由での保持のみを担う。トレーサビリティ上は implementation 宣言のみが欠けている（宣言の追加は合意済み Definition にない Definition 変更となるため、実装の所在と宣言の適合は backlog-review が判断する）。
- **期待する処置**: backlog-review で、`src/common/skills/agentdev-traceability/scripts/lib/sidecar.ts` の `detectDuplicateSidecarKeys` に ADF-COVERS(implementation) として REQ-010-091 を宣言する Definition 変更（policy.yaml の optional 登録は行わない）として扱うかを判断する。
- **出典**: Epic #4566 本文「後払いされる対応作成義務」節と「後続への引継ぎ事項」節、完了条件 8、PR #4572 本文。
