---
id: 2026-12-28-case-open-4566-draft-artifact-actions-mismatch-current-corpus-table-columns-and-policy-inventory
created_at: 2026-12-28T21:00:00+09:00
source: case-open capture (Root Case #4566〔RU-0361〕の case-open。STEP-3 の手順 1.5（artifact_actions 適用前検証）で検出。適用は表構造を保持する形で実施し、対象外のため登録のみ)
status: unreviewed
---

# req-define のドラフトが Design の既存テーブルの列構造と policy.yaml の登録在庫を照合せずに artifact_actions / realization_actions を生成している

- **課題**: RU-0361 の要件ドラフト（`.agentdev/drafts/req-draft-req-structure-retire-merge-split.md`、commit e73edfc3f）の記述が現行 corpus と一致しない箇所が 2 ある。(1) ACT-DESIGN-008 は `docs/designs/responsibilities/req-impact-map.md` の影響マトリクス（3 列: REQ ｜ タイトル ｜ 影響する Rule IDs）の REQ-051 行を「| 共通ポリシー識別子の付与条件 | なし |」の 2 セルで示し、REQ 列のリンク `[REQ-051](../../requirements/REQ-051.md)` を含まない。ドラフトどおりに適用するとテーブルの列数が崩れ REQ 行との対応が失われる。(2) RA-003 は traceability/policy.yaml の optional 登録の除去対象に「REQ-123」を挙げるが、policy.yaml（e73edfc3f 時点）に REQ-123 の登録はない（REQ-123 の行は sidecar に verification 宣言を持ち policy.yaml に登録されていない）。いずれも req-define の artifact_actions 生成と RA 記述が、対象セクションの現行全文（テーブルの列構造を含む）と policy.yaml の実測とを照合していないことに由来する。
- **期待する処分**: req-define の artifact_actions 生成手順（`docs/designs/commands/req-define/references/artifact-actions.md`）と assembly-draft-section の事前検査へ、既存テーブル行を置換する content は列数と列順を現行行と一致させる検査を加えるか、または列構造を保持した置換を case-open の軽微判断として Design に明記する。RA が policy.yaml の登録を対象に挙げる場合は policy.yaml の実測（登録の有無と行番号）を引き継ぎ情報へ含める。判断は backlog (backlog-review) に委ねる。
- **出典**: 要件ドラフト lines 255-266（ACT-DESIGN-008）、lines 514-527（RA-003）、`docs/designs/responsibilities/req-impact-map.md` の「影響マトリックス（Impact Matrix）」表、`traceability/policy.yaml`（REQ-123 の登録なし、REQ-117 と REQ-113 の optional 登録のみ）、`src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md` 手順 1.5 の content 完全性検証。
- **実証根拠**: Root Case #4566 の case-open（2026-12-28）。適用前検証で 37 編集を導出した際に ACT-DESIGN-008 の 1 編集のみが現行行（`| [REQ-051](../../requirements/REQ-051.md) | ガードレール識別体系と機械検査の再編 | IR-063, IR-071 |`）と列数が一致しないことを検出した。設計PR では REQ 列を保持した 3 セル行「| [REQ-051](../../requirements/REQ-051.md) | 共通ポリシー識別子の付与条件 | なし |」として適用した（タイトルと Rule IDs はドラフト文言のまま。表構造の保持は仕様変更ではないとの軽微判断）。policy.yaml への `git grep -n -E "REQ-117|REQ-113|REQ-123"` の結果は REQ-117 が 1287-1299・1416-1417・2958-2961 行、REQ-113 が 1254-1258 行、REQ-123 が 0 件であった。
