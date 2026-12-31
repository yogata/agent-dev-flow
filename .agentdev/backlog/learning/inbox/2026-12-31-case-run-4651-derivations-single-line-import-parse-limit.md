---
id: 2026-12-31-case-run-4651-derivations-single-line-import-parse-limit
created_at: 2026-12-31T15:07:29+09:00
source: case-close capture (Root Case #4651 の実装PR #4652 本文「Findings / Capture候補」の learning 候補から。case-run が完了条件 3 の検証で routing_contract.test.ts の導出集合が空であることを観測したことによる)
status: inbox
---

## 2026-12-31: traceability 導出機構の import 解析は単行 import 前提のため、複数行 import のみのテストは恒常的に導出対象外で手動付与対象として残る

- **問題事象**: `traceability/derivations.yaml` の tests-dirs 配下にある `src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts` は `./distribution-boundary.ts` のみを複数行 import で取り込むが、`bun src/derivations.ts` の derivedDeclarations に当該テストの宣言が現れない（derivedCount 23 件のうち 1 件も当該ファイルでない）。そのため当該テストの verification 対応は導出から供給されず、手動の inline 宣言（`// ADF-COVERS(verification): ...`）が必須になる。baseline: 計測対象 = 作業ツリー `.worktrees/4651-feature`（HEAD 60b636783、merge 後の main 05e999309 と tree 同一）、計測日時 = 2026-12-31、計測範囲 = `bun ./src/derivations.ts --root <作業ツリー>`（derivedCount 23 / conflicts 0 / derivationIssues 0）と `bun ./src/check.ts --root <作業ツリー>`（derived-declaration-conflicts 0）
- **発生局面**: 検証（case-run の完了条件 3 の検証、case-close の QG-4 独立再検査）
- **検知方法**: 完了条件 3 が期待する導出集合（REQ-029-001、002、003、005、006、007）が derivedDeclarations に現れないことを case-run が検出し、PR 本文の Findings に記録。case-close が merge 直前 HEAD と merge 後の main root で再実行して同一結果を確認
- **根本原因**: `src/common/skills/agentdev-traceability/scripts/lib/derivations.ts` の `extractRelativeImportSpecs` は `(?:import|export)[^;\n]*?from` の正規表現で import 文を抽出し、`import` から `from` までの間に改行を含まないことを前提としている。複数行 import（`import {\n ... \n} from "./x.ts"`）はマッチしないため、当該テストは「導出根拠がないテスト」として扱われ、derivations.yaml「導出根拠がないテストは導出せず手動付与対象として残る」の規約どおりに導出されない
- **自律対応内容**: 当該テストには手動の inline 宣言を置いて完了条件を満たした（本 Case の対象外のため `lib/derivations.ts` と `traceability/derivations.yaml` は変更していない）。完了条件の期待集合の文言と実測の違いは QG-4 判定記録に明記し、import 先が `./distribution-boundary.ts` のみであることを本文で直接確認して重複なしを立証した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（現行の導出規約どおりの挙動。導出対象を複数行 import へ広げるか、複数行 import のテストに手動宣言を必須とするかは別途の判断）
- **横展開観点**: 導出機構の解析対象外になる構文（複数行 import など）で検証対象モジュールを取り込むテストは、導出に頼らず手動宣言を置く必要がある。完了条件に導出集合の期待値を書くときは、解析対象になる書式かどうかを先に確認する
- **再発条件**: tests-dirs 配下のテストが import 先モジュールを複数行 import でのみ取り込み、そのテストの verification 対応を導出だけに頼ろうとするとき
- **予防策候補**: `extractRelativeImportSpecs` を複数行 import にもマッチさせる（導出対象が増えるため derivations.yaml と既存の手動宣言との重複を再検討する）、または tests-dirs 配下のテストのうち導出根拠を持たないものを一覧化して手動宣言の要否を検査する checker を設ける。どちらも導出規約の変更を伴うため backlog-review で判断する
- **想定反映先**: `agentdev-traceability` の `scripts/lib/derivations.ts`、`traceability/derivations.yaml` の規約注記、`agentdev-traceability` references の導出説明
- **関連**: Root Case #4651、実装PR #4652、`src/common/skills/agentdev-traceability/scripts/lib/derivations.ts`、`traceability/derivations.yaml`、`src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/distribution_boundary_routing_contract.test.ts`
- **タグ**: `#traceability` `#derivations` `#case-run` `#case-close`
