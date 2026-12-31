---
id: 2027-01-01-case-ready-4656-test-strategy-grep-tool-availability-rg-to-git-grep
created_at: 2027-01-01T02:30:00+09:00
source: case-ready capture (Root Case #4656〔RU-0369・RU-0370・RU-0377〕の case-ready STEP-5〜6。QG-2 観点6 の事前実行で検出)
status: inbox
---

## 2027-01-01: 検証方法の grep 系コマンドは git repo に必ずある `git grep -n -E` を既定にし、0 件を要求する grep は検索範囲を意図どおりに限定する。rg 不在環境では投影の理由を QG-2 の記録へ残す

- **問題事象**: 要件ドラフトの TS-001・TS-007 の検証方法は `rg -n ...` で書かれていたが、この実行環境に rg がない（`rg --version` が not found）。また TS-001 (1) の語 `skills/agentdev-[a-z-]+/references/` を `src/common` で検索すると、src/ 始まりの原本パスを書く検証エンジンの rule と test の .ts 47 件に一致し、AG-001 の対象（配布 Markdown）のうち投影パス形式の参照という検証意図を外れる（配布 Markdown の一致は既知違反 1 件のみ）
- **発生局面**: case-ready STEP-5 の完了条件展開（test_strategy の検証方法の投影）と QG-2 観点6（数値閾値到達可能性）の事前実行
- **検知方法**: QG-2 観点6 の事前実行で rg の不在と、原本の語による grep の 48 件の一致（.ts 47 件 + reference-resolution.md 1 件）を検出した
- **根本原因**: req-define の test strategy 策定時に、検証コマンドの実行環境（tool の有無）と検索範囲の意図（投影パス形式か原本パスか、対象ファイル種）を確認していない
- **自律対応内容**: TS-001 (1) は投影パス形式（`(\.agents|\.opencode)/skills/agentdev-[a-z-]+/references/`）と配布 Markdown（`src/**/*.md`、tests 除外）に範囲を限定した `git grep -n -E` に投影した（意味と範囲は AG-001 と同一。事前実行は既知違反 1 件 = RA-002 の編集範囲）。TS-007 (1)(2) は同一の正規表現を `git grep -n -i -E` で実行する形式に投影した（事前実行 0 件）。投影の理由を QG-2 判定記録へ残した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 検証方法に tool 名を書く場合は `git grep -n -E` を既定にするか、事前実行で tool の有無を確認する。0 件を要求する grep は検索範囲（拡張子・tests 除外・パス形式）を意図どおりに限定しないと、検証エンジン自身の .ts など対象外のファイルに一致して到達不能になる。検証方法を投影した場合は意味・範囲が変わらないことを根拠とともに記録する
- **再発条件**: 要件ドラフトの検証方法に rg や環境依存の tool を書き、case-ready が観点6 の事前実行をせずに完了条件へ投影するとき
- **予防策候補**: req-define の test strategy 策定ガイドに「grep 系コマンドは `git grep -n -E` を既定とし、範囲を pathspec で明示する」ことを明記する。case-ready の観点6 の手順に tool 有無の確認と検索範囲の意図の確認を含める
- **想定反映先**: `agentdev-workflow-req-define` references（test strategy 策定）、`agentdev-workflow-case-ready` references（QG-2 観点6 の事前実行）
- **関連**: Root Case #4656、子 Issue #4658・#4660、既存 learning `2026-12-24-case-ready-4500-completion-condition-search-scope-from-test-strategy`、既存 learning `2026-12-30-case-close-4600-git-grep-dash-prefixed-pattern-needs-e`
- **タグ**: `#case-ready` `#req-define` `#test-strategy` `#grep` `#QG-2`
