---
id: 2026-12-30-case-open-ru0366-req-file-id-designation-missing-design-fail
created_at: 2026-12-30T23:20:00+09:00
source: case-open capture (Root Case #4629〔RU-0366〕の case-open STEP-3/STEP-4 で実観測した deviation。行単位指定により回避済みであり、指定単位の運用規約の明文化の処理は backlog-auto に委ねる)
status: unreviewed
---

# traceability check / coverage の --req に REQ ファイル単位（REQ-NNN）を指定すると、行単位の対応宣言が存在しても missing-design が必然 fail になる（src/ 配外）

- **課題**: `agentdev-traceability` の check.ts / coverage.ts の `--req` に REQ ファイル単位 ID（例: `REQ-091`）を指定すると、対応宣言は REQ 行単位（`REQ-091-001`〜`REQ-091-005`）で存在するため「`REQ-091` 単体 ID」の対応は 0 件となり、missing-design（coverage も relations 0 件）が必然 fail になる。REQ-091-001〜005 全行には design 対応（docs/designs/local/runtime-package-boundary.md）が実在する（coverage 単行 ×5 実測）にもかかわらず、check `--req REQ-091` は missing-design findings 1 件（reqId REQ-091）を出した。指定単位の運用規約（REQ ファイル単位指定の意味と失敗挙動）が既存 Design に明文化されておらず、呼出側が誤指定しやすい。
- **実証根拠**: `bun src/common/skills/agentdev-traceability/scripts/src/coverage.ts --root . --req REQ-091` が relations 0 件（emptyResult true、counts すべて 0）。`bun ... check.ts --root . --req REQ-010-078,REQ-030-029,REQ-091` が missing-design fail 1 件（reqId REQ-091）・missing-implementation fail 1 件・missing-verification fail 1 件。行単位指定 `REQ-010-078,REQ-030-029,REQ-091-003` では pass 12 / fail 0（findings 0 件）。
- **検知方法**: case-open STEP-3 の design 対応事前確認（coverage --req）と check --req の事前実行（.agentdev/tmp/case-open-ru0366/traceability-check-pre.json）。
- **根本原因**: checker の --req は入力値を単一の判定対象 ID として扱うため、REQ ファイル単位 ID は「該当 ID 自身の対応宣言」を検索対象とし、配下の REQ 行（REQ-NNN-NNN）の対応宣言へ展開しない。この挙動の説明と推奨指定単位が docs-check-scope 系または traceability Design に不在。
- **自律対応内容**: 対象行の帰属判断（REQ-091 適用範囲の変更は REQ-091-003 行に帰属）に基づき traceabilityReqIds を行単位 `REQ-010-078,REQ-030-029,REQ-091-003` に修正し、gate spec の `--req` と同一集合へ揃えた。coverage 単行 ×5（REQ-091-001〜005 全部 design 対応 1 件）で対応欠落行なしを機械証明し、本判断の根拠を検証記録へ残した。
- **ユーザー確認有無**: なし（推奨オプションが明確な軽微な運用判断。行単位指定が checker 契約と対応宣言の実在単位に整合）
- **REQ・Decision・Design影響**: なし（checker の検査内容・status・policy は変更しない。指定単位の選択のみ）
- **横展開観点**: REQ ファイル全体に触れる Definition 変更（対象セクションの変更等、REQ 行 ID の無い領域）では、traceabilityReqIds は帰属する REQ 行単位で指定する。prepare_definition_pr.ts の gate は traceabilityReqIds と gate --req の集合一致を検証するため、両者を行単位で一致させれば missing-design 0 件ゲートは成立する。
- **再発条件**: traceabilityReqIds / gate --req に REQ ファイル単位 ID（REQ-NNN）を含めて Definition 段階の missing-design 0 件ゲートを実行する場合。
- **予防策候補**: traceability Design または agentdev-traceability scripts README に「--req の指定単位は REQ 行 ID（REQ-NNN-NNN）。REQ ファイル単位 ID は配下行の対応宣言へ展開されず、対応宣言不在として missing-design / relations 0 件になる」を明文化する。checker 側でファイル単位指定を拒否（fail-closed）するまたは配下行へ展開する変更も候補（checker 挙動の変更は別 Case の判断対象）。
- **想定反映先**: docs/designs/skills/agentdev-traceability.md（relied-diff 節または coverage/check 契約節）、src/common/skills/agentdev-traceability/scripts/README.md。
- **関連**: .agentdev/tmp/case-open-ru0366/traceability-check-pre.json、gate-traceability-amend.json、Root Case #4629、設計PR #4631。
- **タグ**: `#traceability` `#coverage` `#missing-design`
