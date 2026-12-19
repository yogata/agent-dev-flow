---
id: 2026-12-20-case-close-4477-contract-test-enumeration-misses-import-and-value-pins
created_at: 2026-12-20T07:15:35+09:00
source: case-close capture (Root Case #4474 Wave-2 #4477 の case-close、case-close の QG-4 判定と最終検証で検出)
status: unreviewed
---

## 2026-12-20: 契約試験の列挙は import と値の pin も検索対象にする

- **問題事象**: 変更した配布物を参照する契約試験の列挙を path・basename の文字列検索で行ったため、4 file が列挙から漏れた。(1) 変更 file を直接 import する試験（src/common/skills/repo-agentdev-integrity/scripts/tests/tim_declarations_contract.test.ts）、(2) 変更した README を規則で参照する試験（同 scripts/rules/rules.test.ts の IR-024）、(3) 変更 .ts の値を pin する試験（src/common/skills/agentdev-workflow-req-define/scripts/tests/assemble-draft-section.test.ts）、(4) 変更 README の path を fixture として使う試験（src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.test.ts）。baseline: 2026-12-20、PR #4479 HEAD 5d4d29e92
- **発生局面**: case-run の契約試験の列挙と case-close の最終検証
- **検知方法**: case-close の読取専用サブエージェントによる独立再導出（変更 62 file × テストコード 169 file の全走査と import graph との交差検証）
- **根本原因**: 列挙の key を path 文字列と basename に限定し、import による参照・値の pin・fixture としての参照を key に含めていなかったこと
- **自律対応内容**: 4 file を追加特定して単独実行し（5・46・29・29 tests、すべて exit 0）、契約試験を 20 file（PR 本文の列挙 16 file + 追加 4 file）として検証証拠の記録コメントへ記録した。フル suite（3 cwd 分割・合計 4309 tests・0 fail）には 4 file とも元から含まれていた
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 契約試験の列挙は path・basename に加えて import graph・値の pin（toContain / toBe / toMatch）・fixture 参照を key にする
- **再発条件**: 変更 file を import や値で参照する試験がある状態で、path 文字列検索だけの列挙を行う場合
- **予防策候補**: case-run の契約試験列挙手順に、import する試験の検索（`from "…<file>"`）と値 pin の検索を明記する
- **想定反映先**: agentdev-workflow-case-run SKILL（契約試験の特定・列挙）
- **関連**: intake: 2026-12-20-case-close-4477-case-run-contract-test-enumeration-method-gap.md
- **タグ**: `#契約試験` `#列挙` `#検証`

---
