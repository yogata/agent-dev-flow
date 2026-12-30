---
id: 2026-12-30-case-ready-4615-zero-pollution-grep-docs-path-vs-ra-wording
created_at: 2026-12-30T14:35:00+09:00
source: case-ready capture (Root Case #4615〔RU-0365〕の case-ready STEP-6 で、Epic の子 Issue 分割時の QG-2 独立検証〔読取専用サブエージェント〕の capture_handoff から受け取った学び候補。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: 配布物ゼロ汚染の grep が docs/requirements・docs/decisions・docs/designs のパスを検出する場合、RA は変更後の行にパスを書かないことまで明示しないと合格条件に到達しない

- **問題事象**: 配布物ゼロ汚染の検証は、追加行に対する `grep -E "^\+.*(REQ-[0-9]{3}-[0-9]{3}|DEC-[0-9]{3}|docs/(requirements|decisions|designs)/)"` の 0 件を求める。一方、RA-001（旧索引契約の現行化）は docs/requirements/INDEX.md と docs/INDEX.md を案内する行の書き換えを要求するが、変更後の行にこれらのパスを書かないことを明示していなかった。RA-010-4（Design 再編手順への追記）も docs/designs/ の配置パスを追記行に書き得るままだった。実装者が現行契約を説明する行を追加行として書くと、grep の合格条件に到達しない。
- **発生局面**: case-ready STEP-6 の QG-2 独立検証（観点 3: 完了条件の到達可能性・前提矛盾）。作成者（親エージェント）の QG-2 判定（観点 6）では検出されなかった。
- **検知方法**: 読取専用サブエージェントが Root の配布物ゼロ汚染の検証方法と、子 Issue #4617 の RA-001・RA-010-4 の「要求される変更」の文言を突合した。
- **根本原因**: ゼロ汚染の grep パターンは、運用上のパス参照（配布物が手順として docs/ 配下のパスを案内する行）と、トレーサビリティ情報の混入とを区別できない。RA の文言は、パターンの検出対象を変更後の行に残さないことまで要求していなかった。
- **自律対応内容**: 子 Issue #4617 の RA-001 冒頭と RA-010-4 に「変更後の行には docs/requirements/・docs/decisions/・docs/designs/ のパスを書かない（パスを含む既存行は除去するか、パスを書かない表現〔要件 INDEX 等〕へ書き換える）」を追記した。Root の競合リスク情報と #4617 の commands_e2e.test.ts の文言（除去のみ → 除去と最小限の期待値調整のみ）を同一前提へ揃えた。合意内容の意味は変えていない。
- **ユーザー確認有無**: なし（RA の文言を検証方法の到達可能に合わせた明示であり、仕様・範囲の変更と受け入れ条件の緩和には当たらないと判断）。
- **REQ・Decision・Design影響**: なしと判断する。realization_actions の記述様式と配布物ゼロ汚染検証の知見。
- **横展開観点**: 配布物ゼロ汚染の grep に docs/ 配下のパターンを含めるすべての Case で、配布物（references・SKILL.md）の docs/ パスを含む行を書き換える RA に成立する。
- **再発条件**: ゼロ汚染の grep が `docs/(requirements|decisions|designs)/` を検出対象に含み、RA がそのパスを含む既存行の書き換え・追記を要求する場合。
- **予防策候補**: (1) ゼロ汚染の grep パターンから運用上のパス参照を除外する（パターンの見直しは REQ 定義側で判断）。(2) RA の記述様式へ「変更後の行にゼロ汚染 grep の検出対象を書かない」ことを必須要素として加える。(3) case-ready の QG-2 観点 6（数値閾値到達可能性）の確認項目へ「grep 系の合格条件と RA の文言の両立」を加える。
- **想定反映先**: `agentdev-workflow-req-define`（realization_actions の記述様式）、`agentdev-quality-gates` references `qg-2-acceptance-criteria-coverage.md`（観点 6）、配布物ゼロ汚染の検証方法を定める references。
- **関連**: Root Case #4615、子 Issue #4617、RA-001・RA-010。学び `2026-12-25-case-close-4503-cc5-and-adf-covers-inline-declaration-mutual-exclusion`（ゼロ汚染の検証と別の宣言形態の排他を扱う。本項目は docs/ パスのパターンと RA の文言の両立を扱う）。
- **タグ**: `#case-ready` `#qg-2` `#配布物ゼロ汚染` `#realization-actions`
