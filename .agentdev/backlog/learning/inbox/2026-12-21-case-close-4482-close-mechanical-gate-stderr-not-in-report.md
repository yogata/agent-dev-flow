---
id: 2026-12-21-case-close-4482-close-mechanical-gate-stderr-not-in-report
created_at: 2026-12-21T04:07:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、機械工程 pre-merge の証跡確認で検出)
status: unreviewed
---

## 2026-12-21: close_mechanical_steps の integrityGates は stdout と終了コードしか報告へ残さない

- **問題事象**: 機械工程（close_mechanical_steps.ts）の integrityGates に `bun test <対象>` を直接指定すると、報告 JSON の gate 記録に残るのは終了コードと stdout のみで、件数のまとめ行（pass・skip・fail・Ran N tests across M files）は stderr に出るため証跡に残らない。pre-merge の gate 証跡として件数を残せなかった。baseline: 2026-12-21、PR #4487 head `d8be63b67`、bun 1.3.6
- **発生局面**: case-close の機械工程（pre-merge の integrityGates）
- **検知方法**: 報告ファイルを確認し、件数の記載がないことに気付いた
- **根本原因**: gate の command に `bun test` を直接指定した。機械工程は runner の実行結果（exitCode・stdout・stderr）のうち stderr を破棄し、`integrityResults[gate.name]` へ終了コードと stdout だけを格納する（close_mechanical_steps.ts L1954〜L1959。runner は L2194〜L2198 で stderr も返している）
- **自律対応内容**: gate の command を、stdout・stderr・meta.json（exitCode・durationMs）を保存する一時 runner（run-cmd.mjs）経由の起動に切り替えて再実行した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: bun test の件数は stderr に出る。報告に件数を残す gate では、stderr を保存する runner を command にする。または reporter を junit にして試験結果をファイルへ出す
- **再発条件**: 機械工程の integrityGates へ bun test を直接指定するとき
- **予防策候補**: 機械工程の入力様式の例へ stderr を保存する runner の起動形を記載する。runner を case-close の scripts へ置く
- **想定反映先**: agentdev-workflow-case-close（references の機械工程の起動形）
- **関連**: learning: 2026-12-20-case-close-4477-engine-suite-count-differs-worktree-mainroot.md
- **タグ**: `#bun-test` `#機械工程` `#証跡`

---
