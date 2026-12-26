---
title: "IR-016: Source/projection 整合性"
status: accepted
created: 2026-08-20
updated: "2026-12-27"
detection_method_class: machine-check
implementation_path: src/common/skills/repo-agentdev-integrity/rules/ir-016.ts
verification_path: src/common/skills/repo-agentdev-integrity/scripts/rules/rules.test.ts
---

# IR-016: Source/projection 整合性

| Field | Value |
|-------|-------|
| rule_id | IR-016 |
| description | skill-projection-manifest の copy 投影登録について、原本ツリー（`src/common/skills/repo-agentdev-integrity/`）と copy 投影（`.opencode/skills/repo-agentdev-integrity/`）のファイル集合・内容の一致を検査する。依存整備の副産物（git 管理外のパス）は比較対象外とする |
| severity | strict |
| category | canonical-conflict |
| detection_method | `rules/ir-016.ts`（`compareCopyProjection`）。manifest の `copy_projections` 各登録について原本と copy 投影のファイル集合を突合し（片側のみに存在するファイルを検出）、両側に存在するファイルは内容を比較する。テスト資産（`scripts/tests/` 配下、`*.test.ts`）は copy 投影の配布対象外であるため比較対象外とする。依存整備の副産物（git 管理外の `node_modules/` 配下、ignore 対象の `bun.lock` など）は両側の比較対象外とし（除外の正規列挙は `../references/detection-exclusions.md`）、管理外（未追跡であり ignore の規則に合致するパス）の判定は git 自身の除外解決に従う。判定は文脈（IntegrityContext）を通して repo root を cwd とした git への問い合わせで行い、起動時の cwd に依存しない。判定できない場合は除外せず全件を比較する |
| affected_artifacts | [src/common/skills/repo-agentdev-integrity/**, .opencode/skills/repo-agentdev-integrity/**, .opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml] |
| related_req | [REQ-002-020, REQ-129-004] |
| related_design | [../../foundations/multi-host-canonical-model.md, ../references/detection-exclusions.md] |
| gate_level | full-audit, delta-guard |
| false_positive_risk | 低。依存整備の副産物（未追跡かつ ignore の規則に合致するパス）は比較対象外のため、依存整備の実施の有無によって検出結果が変わらない。追跡対象ファイルの片側のみの存在と内容の不一致は確実な NG であり、ignore の規則に合致する追跡済みファイル（例: 試験では一時 git リポジトリで `git add -f` した `bun.lock`）と未追跡で ignore の規則に合致しないファイルも比較対象に含まれる |
| regression_test | `scripts/rules/rules.test.ts` describe `IR-016: source/projection 整合性`。正常例（原本と copy 投影の一致）・違反例（copy 投影に無い原本ファイル。内容の不一致は境界例の追跡済み `bun.lock` が兼ねる）・許容例（片側のみに存在する `node_modules` 配下、ignore 対象の `bun.lock`）・境界例（ignore 対象であっても追跡済みの `bun.lock` の内容不一致は違反、未追跡で ignore の規則に合致しない片側のみのファイルは違反）・判定不能例（管理外の判定ができない in-memory 文脈では全件を比較し、片側のみの `node_modules` 配下は違反）の各 fixture に加え、一時 git リポジトリで文脈（IntegrityContext）を経由する試験（追跡済みで ignore の規則に合致するファイルは比較対象、未追跡で ignore の規則に合致するファイルは除外、未追跡で ignore の規則に合致しないファイルは比較対象、repo root と異なる cwd から起動しても結果が同じ、git 作業ツリーでないため管理外の判定ができない文脈では全件を比較）を `scripts/tests/` 配下に置く |
| finding_route | intake |
| triage_action | 原本を変更した自己ホストの Case は、copy 投影へ原本と同一内容を同じ変更内で写し取る。merge 後の main で逸脱が検出された場合は原本から copy 投影を再構築する（正はマルチホスト原本モデル Design「投影モデルと installer 対象選択」節） |
| last_verified | 2026-12-27 |
