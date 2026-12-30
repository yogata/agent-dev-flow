---
id: 2026-12-30-case-ready-4615-cross-cutting-completion-condition-needs-pr-scope-and-increment-attribution
created_at: 2026-12-30T14:35:00+09:00
source: case-ready capture (Root Case #4615〔RU-0365〕の case-ready STEP-6 で、Epic の子 Issue 分割時の QG-2 独立検証〔読取専用サブエージェント〕の capture_handoff から受け取った学び候補。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: Epic の横断的な完了条件は、差分範囲を基準 commit..main で書き、全体測定の結果を基準点との一致だけで書くと、本 Case 以外の変更によって未達になり得る

- **問題事象**: Root Case の完了条件は、子 Issue の実装 PR の差分と配布物ゼロ汚染の grep の評価範囲を `git diff 13c28aefc..main` と書き、トレーサビリティ check と全量整合性チェックは基準点（pass 10 / fail 2、OK 24）との一致を求めていた。`13c28aefc..main` には case-ready の capture commit（intake / learning inbox への保存）と並行する他 RU の merge が含まれ、全体測定の増分には他変更起因のものも含まれる。このため本 Case の実装が正しくても、文面どおりでは未達になり得る。
- **発生局面**: case-ready STEP-6 の QG-2 独立検証（観点 3: 完了条件の到達可能性・前提矛盾）。作成者（親エージェント）の QG-2 判定（観点 4・6）では検出されなかった。
- **検知方法**: 読取専用サブエージェントが Root の完了条件の検証方法コマンドと、子 Issue の 5 実装 PR の構成、capture commit の存在（main の untracked の intake item）を突合した。
- **根本原因**: 横断的な完了条件の評価範囲を「基準 commit から main 先端まで」と書いたとき、その範囲に本 Case 以外の commit が入ることを評価範囲の設計時に考慮しなかった。また全体測定の結果を「基準点と一致」で表現したが、増分の起因（本 Case 起因か他変更起因か）を切り分ける手順がなかった。
- **自律対応内容**: Root 完了条件 (3)(4)(5) の評価範囲を 5 実装 PR の差分の和集合（`agentdev_gh` の pr_changed_files または `git diff <merge commit>^1 <merge commit>`）へ変更した。(7)(8) は全子 Issue の merge 完了後の main で実行し、基準点との差分は当該 REQ 行・対応宣言ファイルが本 Case の 5 PR の差分に含まれないことを確認して他変更起因と区別し、内訳を記録する条件へ修正した（本 Case の差分に起因する増分は未達のままとする）。競合リスク情報の検証集約基準を AG-007 と同一前提へ揃えた。合意内容の意味は変えていない。
- **ユーザー確認有無**: なし（評価範囲と起因分離手順の明示であり、仕様・範囲の変更と受け入れ条件の緩和には当たらないと判断。本 Case 起因の差分に対する未達判定は残る）。
- **REQ・Decision・Design影響**: なしと判断する。Epic の Root 完了条件の記述様式の知見。
- **横展開観点**: 複数の子 Issue の PR と capture commit が main に混在するすべての Epic Case で成立する。子 Issue が増えるほど、また case-ready から case-run までの間に並行 Case の merge が多いほど顕在化しやすい。
- **再発条件**: Root 完了条件の検証方法に `<基準 commit>..main` 形式の差分範囲、または「基準点と一致すること」形式の全体測定条件があり、case-ready の capture commit や並行 Case の merge が範囲に含まれ得る場合。
- **予防策候補**: (1) case-ready の Root 完了条件の作成時に、差分範囲は本 Case の PR 差分の和集合で書き、`..main` 形式を使わない。(2) 全体測定の完了条件には増分の起因分離手順（本 Case の PR 差分に触れないファイルに起因する場合は内訳を記録し、触れる場合は未達とする）を必須要素として加える。(3) 何もしない（独立検証で検出される。本観測の対応で支障はない）。
- **想定反映先**: `agentdev-workflow-case-ready` references（Epic の Root 完了条件の作成）、`agentdev-quality-gates` references `qg-2-acceptance-criteria-coverage.md`（観点 3・9）、`agentdev-workflow-templates` の Root Case テンプレート。
- **関連**: Root Case #4615、子 Issue #4617〜#4621。学び `2026-12-25-case-ready-4508-completion-condition-shared-corpus-snapshot`（共有コーパス全体の固定スナップショットを書かず PR 差分で見る点で関連。本項目は差分範囲への他 commit の混入と全体測定の増分の起因分離を扱う）。
- **タグ**: `#case-ready` `#qg-2` `#completion-condition` `#epic`
