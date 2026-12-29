---
id: 2026-12-29-case-open-4588-index-md-references-mention-rule-vs-reality
created_at: 2026-12-29T14:10:00+09:00
source: case-open capture (Root Case #4588〔RU-0363〕の case-open で観測した、INDEX.md:57 の references/ 言及規定と実態の不一致。adversarial-review F-03。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# docs/designs/INDEX.md:57 の「references/ は親 Design 行の備考欄で言及」規定に対し、既存 references/ 66 ファイルのうち 42 ファイルが未言及で docs-check も検査しない

- **課題**: `docs/designs/INDEX.md:57` は「`references/` サブディレクトリの Design（詳細・実装固有事項）は親 Design 行の備考欄で言及し、独立行としては登録しない」と規定する。しかし main f7078bb39 の references/ 実ファイル 66 件のうち INDEX.md にファイル名が現れるのは 24 件で、42 件（`commands/case-auto/references/parallel-orchestration.md`、`commands/case-open/references/definition-package.md`、`case-run/references/adversarial-review-insertion.md` 等）は未言及である。docs-check の Design INDEX 突合（INDEX.md:54）は references/ の言及を検査せず、全量実行は OK 24 / NG 0 のまま成立する。本 Case で新設した 16 ファイルも、ACT-DESIGN-019（INDEX.md の軽量化と新設 references/ の備考欄言及）を RU-0364 の完了後に後送したため未言及になる。規定と実態の不一致が所在ごとに残る。
- **実証根拠**: main f7078bb39 の `docs/designs/INDEX.md:54-57`、references/ 66 ファイルと INDEX.md のファイル名照合（case-open の適用前調査）、`.agentdev/tmp/ru-0363/adversarial-review.md` の F-03。設計PR #4589 で新設 16 ファイル（親 Design 本文からの相対リンクで到達可能）。
- **期待する処置**: backlog-review で、(1) INDEX.md:57 の規定を実態に合わせる（言及を任意とする、または docs-check の検査対象外である旨を明記する）、(2) 未言及の 42 件（と本 Case の 16 件）を親 Design 行の備考欄へ追加する、のいずれかを判断する。ACT-DESIGN-019 は RU-0364 完了後に監督が別 RU として切り出す予定であり、その RU で併合して扱える。個別の修正は行っていない。
- **出典**: Root Case #4588 本文「除外した項目」節、設計PR #4589 本文「後続への引継ぎ」。
