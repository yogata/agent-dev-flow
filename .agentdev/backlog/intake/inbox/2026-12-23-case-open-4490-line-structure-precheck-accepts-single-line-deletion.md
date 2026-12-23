---
id: 2026-12-23-case-open-4490-line-structure-precheck-accepts-single-line-deletion
created_at: 2026-12-23T23:55:48+09:00
source: case-open capture (Root Case #4490〔RU-0353〕の case-open。REQ-011-030 の traceability/policy.yaml design.optional からの除去方法の検討時に、DefinitionEdit の `validateInput`（`--validate-input` が実行する関数）を直接呼び出す読取専用プローブで検出)
status: unreviewed
---

# 行構造事前確認が oldText 1 行の削除編集（newText 空）を受理する

- **課題**: `prepare_definition_pr.ts` の行構造事前確認（`validateEditLineStructure`）は「newText は oldText の行区切りを保全し、行の追加のみを許す」ことを意図するが、oldText が 1 行の編集では newText を空文字列とする削除編集が受理される。原因は `toLogicalLines("")` が空文字列を 1 論理行として返すため、oldText 1 行との比較で行数下限（newText 行数 >= oldText 行数）を満たしてしまうこと。2 行以上の削除は拒否されるため、1 行ずつ削除すれば意図に反して通り得る。影響は「行追加のみ」という宣言された意図が 1 行削除に効かないこと。なお今回の case-open でこの抜けは使われておらず、対象 2 行（コメント行 1 行と `  - REQ-011-030` の 1 行）は script 呼出前に worktree で手動削除し `stagePaths` 経由で含めた。複数行（行数減少）編集の拒否自体は既に RU-0359 と promoted learning `req-prepare-definition-pr-line-reducing-edit.md` に記録済みであり、本 item は 1 行削除が受理される側の記録のみを扱う。
- **期待する処分**: 修正対象の候補は `prepare_definition_pr.ts` の `validateEditLineStructure` と `toLogicalLines`（空 newText を 0 行と扱う等の正規化、または行追加系編集への適用範囲限定）と、`src/common/skills/agentdev-workflow-case-open/scripts/tests/` 配下のテスト。適用範囲の限定か前置適用手順の正規化かの判断は RU-0359 の処分（req-define）に委ねる判断であり、本 item は候補の列挙のみを行う。
- **出典**: Root Case #4490（RU-0353）の case-open。`traceability/policy.yaml` の design.optional から REQ-011-030 を除去する編集方法の検討時（コメント行と `  - REQ-011-030` の 2 行の削除）。
- **実証根拠**: baseline main a3eb9583a31773ee6493ef1184cb3d2eaeb786f0（2026-12-23）。`src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts` が 208 行で export する `validateInput` に、`traceability/policy.yaml` 2161-2163 行から採った材料で `traceability/policy.yaml` の DefinitionEdit 1 件を渡した、`validateInput` を直接呼び出す読取専用プローブ（`--validate-input` と同じ関数。CLI フラグは経由していない）の結果: oldText 2 行 → newText 空 は拒否（メッセージ: `definition edit fails the line structure pre-check (newText must preserve the line separation of oldText and may only add lines): traceability/policy.yaml (oldText: 2 lines, newText: 1 lines)`。同 193 行の fail 文と一致）、oldText 1 行（`  - REQ-011-030` + 末尾改行）→ newText 空 は受理、oldText 1 行（`  # REQ-011(030):` で始まるコメント行 + 末尾改行）→ newText 空 は受理、oldText 3 行 → 1 行 と oldText 2 行 → 1 行 は拒否、oldText 1 行 → 2 行 は受理（対照）。原因箇所は `toLogicalLines`（170-174 行。空文字列は `split("\n")` の結果 `[""]` が 1 論理行）と行数下限分岐（191 行）。関連: RU-0359（行構造事前確認の適用範囲を判断する対象。本観測はその判断の入力）。
