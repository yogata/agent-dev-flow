---
id: 2026-12-26-case-ready-4528-req-002-020-design-coverage-zero-hidden-by-optional-registration
created_at: 2026-12-26T21:16:00+09:00
source: case-ready capture (Root Case #4528〔RU-0357〕の case-ready。STEP-2 の canonical での coverage (advisory) とトレーサビリティ検査の対象 4 行の突合から)
status: unreviewed
---

# REQ-002-020 は design 対応 0 件であり、policy.yaml の design の optional 登記によりトレーサビリティ検査 (check) の missing-design に計上されない

- **課題**: 要件行 REQ-002-020 (repo-agentdev-integrity に限り原本を src/ 配下に、.opencode/ 側を投影として管理することの許容) は、coverage で design 対応 0 件、implementation 1 件 (ir-068.ts)、verification 1 件 (rules.test.ts) である。`traceability/policy.yaml` の design の optional ブロックに「任意維持 — 現行 corpus に設計対応の宣言なし（旧時期区分由来の棚卸し登録。対応実在を確認できないため維持）」と登録されているため、check の missing-design は findings 0 件となり、check が pass でも設計対応の欠落は解消しない。Root Case #4528 では IR-016 Design の related_req を REQ-002-020 へ更新したが、Design の Field 表の関連づけは coverage の design に計上されないため、欠落は残った。この Case は要件行の追加・変更と Design の対応宣言の追加を伴わないため、この Case では解消しない (未達として記録し、合格としては扱わない)。
- **期待する処分**: 次のいずれかに決める。(a) 設計対応の宣言を付与する。候補は `docs/designs/foundations/multi-host-canonical-model.md` の「投影モデルと installer 対象選択」節 (copy 投影は repo-local・配布対象外の原本に適用し、原本と投影の両方を git 管理する。REQ-002-020 の限定例外として IR-016・IR-068 が検査すると記載がある) への ADF-COVERS(design) 宣言か sidecar への design 対応の宣言。宣言を付与した場合は policy.yaml の不変条件「対応宣言が実在する行は optional に登録しない」により optional 登記を解除する。(b) 対応宣言を付与せず任意維持を続ける場合は、その根拠を policy.yaml のコメントへ記録する。判断は backlog (backlog-review) に委ねる。
- **出典**: `traceability/policy.yaml` の design の optional ブロック (REQ-002-020 の行とコメント)、`src/common/skills/agentdev-traceability/scripts/src/{check,coverage}.ts`、`docs/designs/integrity/rules/IR-016-source-projection-integrity.md` の related_req。
- **実証根拠**: Root Case #4528 の case-ready (2026-12-26)。設計PR #4529 の head (624347070。IR-016 Design の related_req の更新を含む。merge 後の main 336bdd05b の Design は同一内容) の作業ツリーで実行した coverage の報告 (`.agentdev/tmp/4528/coverage-REQ-002-020.stdout`) は `counts: decision 0 / design 0 / implementation 1 / verification 1`。同じ作業ツリーでの check (--req REQ-002-020,REQ-129-004,REQ-010-068,REQ-010-088) は missing-design を含む 12 種の検査が pass、fail 0 件であり、merge 後の main root での再実行も pass 12 / fail 0 であった。policy.yaml の 1367〜1368 行目 (verification の optional) と 1626〜1627 行目 (design の optional) に REQ-002-020 の登録がある。
