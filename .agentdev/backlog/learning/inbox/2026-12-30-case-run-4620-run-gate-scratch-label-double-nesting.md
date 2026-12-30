---
id: 2026-12-30-case-run-4620-run-gate-scratch-label-double-nesting
created_at: 2026-12-30T19:25:00+09:00
source: case-run capture (Root Case #4615〔RU-0365〕の子 #4620 実装 PR #4627 の Findings / Capture候補から)
status: inbox
---

## 2026-12-30: run-gate の --scratch に label 名を含めると出力先が <scratch>/<label>/ と二重にネストする

- **問題事象**: run-gate.ts に `--scratch .agentdev/tmp/4620/<label>` のように label 名を含む scratch パスを渡すと、出力先が `<scratch>/<label>/` と label ディレクトリが二重にネストした（実測: `.agentdev/tmp/4620/ts006-mergetree-grep/ts006-mergetree-grep/meta.json`）。
- **発生局面**: 実装（子 #4620 の case-run 検証）
- **検知方法**: run-gate の一行サマリが示す meta パスと、呼出側が想定したパスの不一致を確認。
- **根本原因**: run-gate は scratch 配下に label 名のディレクトリを必ず切り、呼出側が --scratch に label を含めると二重になる。README の入力説明に「--scratch は label を含めない」という制約の明記がない。
- **自律対応内容**: 一行サマリの meta パスを正として stdout.log / stderr.log / meta.json を参照し、パスを推測で特定しなかった。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: run-gate の呼出しでは --scratch に label を含めない（例: --scratch .agentdev/tmp/<Issue>）。退避ログは meta.json の stdoutPath / stderrPath から参照する。
- **再発条件**: --scratch へ label 名を含むパスを渡すとき。
- **予防策候補**: scripts/README.md の --scratch 説明に「label を含めない。出力先は <scratch>/<label>/」を明記。または scratch パスの末尾要素が label と一致したら重ねない正規化を run-gate 側で行う。
- **想定反映先**: `agentdev-workflow-case-run` scripts/README.md（run-gate 入力説明）、scripts/run-gate.ts
- **関連**: Root Case #4615、Issue #4620、PR #4627
- **タグ**: `#case-run` `#run-gate`
