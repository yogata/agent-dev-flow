---
id: 2026-11-30-delegation-bun-test-path-existence-check
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。fix-4253/REPORT.md §4、fix-4268/REPORT.md 注記 1)
status: unreviewed
---

# 委譲書の bun test パス指定は実在する *.test.ts を確認してから渡す (0 件実行は exit 1 で合格と読まない)

- **問題事象**: Wave-3 の委譲書に指定された bun test ./src/common/skills/agentdev-traceability/ は実在するテストファイル 0 件で exit 1 (stderr: filters did not match any test files) となった。traceability の試験実体は src/common/skills/repo-agentdev-integrity/scripts/tests/ 配下 (traceability 試験 3 ファイル) にあり、配布物には含めない設計 (producer 側スイートが担う)。fix-4253 と fix-4268 の両方で同一の観測が発生した
- **発生局面**: case-close (差し戻し実行の委譲書に従った試験実行)
- **検知方法**: bun test の stderr (filters did not match any test files) と「0 件実行は合格と読まない」の運用
- **根本原因**: 委譲書のパス指定が実在するテスト配置と不一致。0 件実行が合格と誤読されるリスクを委譲書が明示していない
- **自律対応内容**: producer 側スイート全体 (repo-agentdev-integrity/scripts/) を代替実行して traceability 関連試験を含め 0 fail を確認し、委譲書パスの実行証跡 (0 件・exit 1) も退避して報告に注記した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 委譲書に試験パスを書くときは実在する *.test.ts を確認してから渡す。実行担当は 0 件実行 (exit 1) を合格と読まず、代替経路を明示して報告する
- **再発条件**: 配布物外に試験実体があるスキル (traceability など) の試験実行を委譲する場合
- **予防策候補**: 委譲書テンプレートに「試験パスの実在確認」を書く。0 件実行の扱い (合格と読まない) を委譲書・実行手順に明記する
- **想定反映先**: 委譲書テンプレート、docs/knowledge (試験配置)
- **関連**: fix-4253/REPORT.md §4、fix-4268/REPORT.md 注記 1
- **タグ**: `#委譲` `#bun-test` `#0件実行`
