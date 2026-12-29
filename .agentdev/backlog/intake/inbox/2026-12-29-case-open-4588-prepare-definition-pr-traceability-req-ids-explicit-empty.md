---
id: 2026-12-29-case-open-4588-prepare-definition-pr-traceability-req-ids-explicit-empty
created_at: 2026-12-29T14:10:00+09:00
source: case-open capture (Root Case #4588〔RU-0363〕の case-open の機械工程 prepare_definition_pr.ts で観測した README の記載漏れ。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# prepare_definition_pr.ts は traceability gate 有効時に traceabilityReqIds の省略を拒否するが、README の対象 REQ 行 0 件の説明に明示空配列の必要性が書かれていない

- **課題**: `src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts` は traceability gate が有効な場合、入力 JSON の `traceabilityReqIds` が欠けると `input.traceabilityReqIds is required when the traceability gate is enabled (implicit normalization to an empty array is not allowed)` で `--validate-input` を拒否する。`scripts/README.md` の「gate spec 組立例（通常実行）」と「対象 REQ 行 0 件の案件では `--req` を含めない全体を対象とする実行を指定する」の説明には、対象 REQ 行 0 件（Design のみの Definition 変更等）の場合に `"traceabilityReqIds": []` を明示し gate args から `--req` を除くことが書かれていない。初回の `--validate-input` が 1 回失敗し、エラー文言から復旧した。
- **実証根拠**: main f7078bb39 の `prepare_definition_pr.ts`（validateInput）と `scripts/README.md:111-144`。Root Case #4588 の case-open での実行（明示空配列により validate-input pass、通常実行 exitCategory success）。
- **期待する処置**: backlog-review で、README の gate spec 組立例へ「対象 REQ 行 0 件の場合は `"traceabilityReqIds": []` を明示し、gate args から `--req` を除く（zero-target-whole-scope）」を追記する軽微な文書編集として扱うかを判断する。個別の修正は行っていない。
- **出典**: Root Case #4588（RU-0363 の case-open）の完了報告コメント。
