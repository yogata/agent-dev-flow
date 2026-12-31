---
id: 2027-01-01-case-close-4659-record-comments-readme-describes-cli-but-module-has-no-entry
created_at: 2027-01-01T05:16:00+09:00
source: case-close capture (子 Issue #4659 の case-close。完了記録コメントを record-comments.ts で検証する際に、README の記述どおりの CLI 起動ができないことから検出。main eb637ee18 で README と本体を読み合わせて確認した)
status: unreviewed
---

# case-run の scripts/README.md は record-comments.ts を argv 入力の CLI と記述するが、本体は CLI 入口を持たない library のみである

- **課題**: `src/common/skills/agentdev-workflow-case-run/scripts/README.md` の「工程記録コメント検証（record-comments.ts）」節は「入力: argv（記録種別・本文・テンプレートパス等。詳細は `--help` とテスト参照）」「出力: stdout に検証結果・構築済みセクション本文」と記述する。一方 `record-comments.ts` は `process.argv` を読む箇所も `import.meta.main` の入口も持たず、export された関数（validateRecordComment、validateProgressSection、buildProgressSection、buildResultSection、applySection 等）のみを提供する。`bun src/common/skills/agentdev-workflow-case-run/scripts/record-comments.ts --help` は何も出力しない。
- **実証根拠**: main eb637ee18 の `src/common/skills/agentdev-workflow-case-run/scripts/README.md` 38〜43 行目。`src/common/skills/agentdev-workflow-case-run/scripts/record-comments.ts`（全文 357 行。`process.argv` と `import.meta.main` の出現 0 件。同ディレクトリでこれらを持つのは run-gate.ts のみ）。実行観測: `bun src/common/skills/agentdev-workflow-case-run/scripts/record-comments.ts --help` が終了コード 0・出力 0 バイト。
- **検知方法**: 子 Issue #4659 の case-close で完了記録コメントを record-comments.ts で検証する際に、README の記述どおりの CLI 起動ができないことから検出。
- **根本原因**: README が module の公開関数の入出力を、CLI の入出力契約の書式（argv 入力、stdout 出力、`--help`）で記述している。正規の呼出経路（module import による validateRecordComment 等の呼出し）が README に書かれていない。
- **自律対応内容**: 一時スクリプトから validateRecordComment を import して完了記録コメントを検証した（violations 0 件）。README と本体は修正していない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（scripts/README.md の I/O 契約の記述の課題）
- **横展開観点**: scripts 配下の README が library のみの module を CLI として記述している箇所は、配布先で `--help` 起動ができないまま「検証した」と申告される恐れがある。README の I/O 契約は実在する入口（CLI または supported lib interface）と一致させる。
- **再発条件**: README の I/O 契約を module の実装と突合せずに記述・更新した場合
- **予防策候補**: README の同節を「入力: module import による関数呼出し（validateRecordComment 等）」へ改める。または record-comments.ts に `--help` を持つ CLI 入口を追加する。
- **想定反映先**: `agentdev-workflow-case-run` scripts/README.md（工程記録コメント検証の I/O 契約）
- **関連**: 子 Issue #4659、learning `2027-01-01-case-close-4659-final-acceptance-mechanical-run-needs-worktree-before-cleanup`
- **タグ**: `#case-run` `#record-comments` `#readme` `#doc-implementation-mismatch` `#case-close`
