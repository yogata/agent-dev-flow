# bun test 5秒タイムアウト・並列不安定・既存テスト失敗・テスト網羅/型検査不備の解消

## 統合概要

- **統合件数**: 10件（自律確定による採用・統合）
- **要約**: 実 Git 操作試験や targeted docs guard 隣接試験等の 5秒 timeout・並列不安定性、ocenv.test.ts 13件・case-auto-preparation-isolated.ts 等の既存 fail、Senpi 相対 import 盲点、validateRelativePath 単体テスト、decision-file-manager 型検査未定義をまとめて解消する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-30-senpi-structure-test-relative-import-blindspot.md` | medium | テスト網羅補強 | `src/senpi/tools/tests/structure.test.ts` |
| `2026-11-30-validate-relative-path-missing-unit-tests.md` | low | テスト網羅補強 | `src/common/tools/agentdev-third-party/acquisition.ts` |
| `2026-12-15-case-close-4461-case-ready-git-tests-flaky-5s-timeouts.md` | medium | bun test 5秒タイムアウト・並列不安定 | `PR #4463, Root Case #4461` |
| `2026-12-15-case-close-4461-supervisor-bridge-ocenv-tests-13-preexisting-failures.md` | medium | テスト既存失敗・flaky対策 | `scripts/self/supervisor-bridge/ocenv.test.ts, PR #4463` |
| `2026-12-15-case-close-4461-targeted-docs-guard-adjacent-tests-5s-timeouts.md` | medium | bun test 5秒タイムアウト・並列不安定 | `Root Case #4461` |
| `2026-12-18-pr-4472-real-git-state-test-parallel-instability.md` | medium | bun test 5秒タイムアウト・並列不安定 | `PR #4472` |
| `2026-12-19-case-close-4476-bun-test-wallclock-timeout-load.md` | medium | bun test 5秒タイムアウト・並列不安定 | `PR #4478` |
| `2026-12-19-case-close-4476-commands-e2e-stale-exclusion-branch.md` | low | テスト既存失敗・flaky対策 | `src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:455-457` |
| `2026-12-20-case-close-4477-case-auto-preparation-isolated-preexisting-fail.md` | medium | テスト既存失敗・flaky対策 | `scripts/self/release/case-auto-preparation-isolated.ts:90, PR #4479` |
| `2026-12-20-case-close-4477-decision-file-manager-typecheck-undefined.md` | medium | 型検査・scripts品質ゲート | `src/common/skills/agentdev-decision-file-manager/scripts/` |

## 各 item の詳細（元ファイル原文抜粋）

### 2026-11-30-senpi-structure-test-relative-import-blindspot.md

- **判定理由**: src/senpi/tools/tests/structure.test.ts は現在もリテラル照合のみで相対パス経由の他ホスト領域 import を検出できないため。

# src/senpi/tools/tests/structure.test.ts の「src/senpi/ 配下の .ts は src/opencode/ を参照しない」検査は import 文内のリテラル src/opencode/ の照合のみで、相対パス import を検出できない

- **課題**: `src/senpi/tools/tests/structure.test.ts` の依存分離検査は import 文内のリテラル `src/opencode/` の照合のみで、相対パス import (`../../../../opencode/`) を検出できない。Issue #4265 (PR #4288) の本差分前の唯一の該当 import はこの検査を通過して存在していた。現時点で相対パスの該当 import は 0 件 (git grep で確認)
- **期待する処分**: 相対解決による検出強化 (structure.test.ts の検査の拡張)。修正対象は structure.test.ts の検査ロジック
- **出典**: PR #4288 本文の Findings の intake 1 件目、Issue #4265 完了記録コメント 7281328830 の所見 (1)
- **実証根拠**: 本差分前の該当 import の存在 (検査通過) と、修正後の git grep 0 件 (相対パスを含む)。計測 baseline: 2026-11-30、HEAD c972be256
- **関連**: intake: 2026-11-30-edit-semantics-readargs-duplicate.md (.agentdev/backlog/intake/inbox/、依存分離の結果残った複製)

### 2026-11-30-validate-relative-path-missing-unit-tests.md

- **判定理由**: セキュリティ境界となる validateRelativePath の .. とバックスラッシュ拒否の直接入力テストを fixture へ追加する価値があるため。

# acquisition.ts の validateRelativePath の .. とバックスラッシュの拒否に専用の単体試験がない

- **課題**: src/common/tools/agentdev-third-party/acquisition.ts の validateRelativePath (189-196 行) は . .. 空・コロン (ドライブ文字)・バックスラッシュを拒否するが、.. とバックスラッシュの拒否に専用の単体試験がない。ドライブ文字 (C:evil.md → staging-failed) と symlink entry 排除の試験 (acquisition.test.ts 278-344 行) が同一関数経路を立証しており機能欠落ではないが、試験網羅の余地がある
- **期待する処分**: .. とバックスラッシュを直接入力とする単体試験の追加 (既存 acquisition.test.ts のパス脱出フィクスチャへの追加)
- **出典**: qg4-4254/00-verification-report.md 所見 2 (PR #4287 の独立検証の所見)、Issue #4254 検証証拠コメント 7269532468 の所見 (1)
- **実証根拠**: validateRelativePath の実装 (189-196 行) と既存試験の入力集合の突合。反例探索で ..・バックスラッシュの直接試験が不在と確認。計測 baseline: 2026-11-30、HEAD 276918922 (PR #4287 head)
- **関連**: 2026-11-30-design-finalize-candidates-pr-4287.md (取得のパス脱出規則の機構)

### 2026-12-15-case-close-4461-case-ready-git-tests-flaky-5s-timeouts.md

- **判定理由**: 実 Git 操作を伴う試験が bun 既定 5 秒 timeout で複数回失敗しており、個別 timeout 設定や模擬化による構造的解消が必要。

# case-ready scripts の実 Git 操作を伴う試験が、bun の既定 5 秒 timeout で間欠的に失敗する

- **課題**: case-ready scripts の試験 suite が不安定である。stage 3 の初回実行で 1 失敗（失敗名は未 capture、以後 5 回連続で合格）。case-close の pre-merge 機械工程の 1 回目と 2 回目では `accept_definition_checks_git.test.ts` の 2 試験が bun の既定 5 秒 timeout で失敗した（git clone の停止を伴う）。単独実行では branch と base のいずれも 20 回連続で合格した
- **期待する処分**: (1) 当該試験の timeout 依存の解消（実 git 操作を伴う試験に個別 timeout を設定するか、模擬に置き換えるかの判断）、(2) 失敗時の失敗名とメッセージの capture を gate ログに残す運用。`2026-12-15-case-close-4461-targeted-docs-guard-adjacent-tests-5s-timeouts.md`（targeted docs guard の直後に発生する件）と併せて扱う
- **出典**: PR #4463 本文「Findings/ Capture候補 / intake」。Root Case #4461 の case-close 機械工程 1 回目・2 回目（exit 1）
- **実証根拠**: 機械工程の gate ログ（workflow-case-ready-scripts-tests の stderr に timeout を示す行。case-close の tmp 掃除で削除）。単独 loop 実行は branch と base で各 20 / 20 合格。3 回目と再発行実行（targeted docs guard を最後に実行する順序）では 59 pass / 0 fail。既存 inbox 記録 `2026-12-01-load-dependent-flaky-list-additions-w6.md` は accept_definition_checks の実 Git 試験を負荷依存 flaky の追加候補に挙げている

### 2026-12-15-case-close-4461-supervisor-bridge-ocenv-tests-13-preexisting-failures.md

- **判定理由**: scripts/self/supervisor-bridge/ocenv.test.ts の 13 試験がベース環境から継続的に失敗しており、原因調査と環境条件整理が必要。

# scripts/self/supervisor-bridge/ocenv.test.ts の 13 試験が事前既存の失敗として残っている（環境由来）

- **課題**: `scripts/self/supervisor-bridge/ocenv.test.ts` の 13 試験が失敗する。PR #4463 は同配下を変更していない。base（827c624c5）の main root 実行で同一の失敗名集合 13 件が再現された（事前既存・環境由来）。`scripts/self/release/` 配下（115 pass / 5 files）と `scripts/self/case-gate-shared-lib-b1-1/` 配下（50 pass / 1 file）は全件 pass
- **期待する処分**: 失敗の原因調査（環境由来の要因の特定）と修正、または当該試験を環境条件付きとする整理。既存 inbox 記録 `2026-12-01-load-dependent-flaky-list-additions-w6.md` との関係確認
- **出典**: PR #4463 本文の検証差分（PR head の worktree で `bun test ./scripts/` 全体: 208 pass / 13 fail）。Root Case #4461 の case-close
- **実証根拠**: case-close の対比実行で、PR head 9ec4bc81f の worktree と base 827c624c5 の main root で同一の 13 失敗名集合を確認（対比記録は case-close の tmp 掃除で削除）。当該配下は PR 変更面に含まれない（base...HEAD の diff が空）ため、case-close の検証範囲からは除外して記録した

### 2026-12-15-case-close-4461-targeted-docs-guard-adjacent-tests-5s-timeouts.md

- **判定理由**: targeted docs guard 直後の試験 gate が 5 秒 timeout で失敗する現象が複数試験で再現しており、実行順非依存の恒久対策が必要。

# targeted docs guard の直後に実行した試験 gate が bun の既定 5 秒 timeout で失敗する（gate の実行順で回避可能、原因未特定）

- **課題**: case-close 機械工程で、`targeted docs guard`（cli.ts --workflow case-close --files ...）の直後に実行した試験 gate が bun の既定 5 秒 timeout で失敗した（case-ready 試験 2 件、release 試験 `distribution-exclusion-consistency.test.ts` 1 件）。失敗時のシステム負荷は 5〜29% で高負荷はなく、CPU を占めるプロセスも見つからなかった（ウイルス対策は ESET Security）。前段に別の gate を置くか、targeted docs guard を最後に実行すると発生しない。原因は未特定
- **期待する処分**: (1) gate の実行順に依存しない仕組み（実 git 操作やファイル生成を伴う試験への明示 timeout の設定等）による恒久対応の検討、(2) 原因調査（cli.ts の --workflow 実行が、後続の bun test の起動やファイル生成を遅延させる要因の有無）。現行は case-close の gate 実行順を「試験 gate 先・targeted docs guard 最後」とする運用で回避している
- **出典**: Root Case #4461 の case-close 機械工程（1 回目・2 回目は exit 1、3 回目と再発行実行は全面合格）
- **実証根拠**: 切り分け実験で、targeted docs guard 以外の前段 gate、tsc、case-open 試験、integrity suite、機械工程の文脈、nested wrapper のいずれも後続試験を失敗させず、targeted docs guard の直後のみが trigger だった。guard 実行後の `git --version` の起動は正常。単独 loop 実行は branch と base で各 20 / 20 合格。gate ログと切り分け実験の記録は case-close の tmp 掃除で削除

### 2026-12-18-pr-4472-real-git-state-test-parallel-instability.md

- **判定理由**: real-git-state.test.ts が他検査との並列実行時に fixture timeout / EBUSY で失敗する再現性あるテスト不安定性の修正が必要。

# case-auto の real-git-state.test.ts が重い検査との並列実行時に fixture timeout / EBUSY で不安定になるテスト環境安定化候補

- **課題**: case-auto の real-git-state.test.ts は重い検査との同時並列実行時に fixture timeout / EBUSY の環境失敗が起き得る（順次実行では不再現）
- **期待する処分**: テスト環境の安定化（fixture の分離・順次実行の強制等）の要否判断
- **出典**: PR #4472 の `## Findings / Capture候補`（Epic #4467 Wave 2 Issue #4470 の case-close、2026-12-18）
- **実証根拠**: PR #4472 の検証差分（新規 finding (f)）。bun test 4 件の順次実行（run-gate 経由）では全件 0 fail で安定

### 2026-12-19-case-close-4476-bun-test-wallclock-timeout-load.md

- **判定理由**: 高負荷時の wall-clock タイムアウトによる無関係 fail を防ぐため、QG-4 の逐次実行形態明示と耐性確保の整理が必要。

# bun test の wall-clock タイムアウトが負荷時にほかの検証と無関係の fail を生む

- **課題**: bun test の wall-clock タイムアウトは、負荷時にほかの検証と無関係の fail を生む。case-close の再試験で accept_definition_checks_git.test.ts「削除後の再実行でも…」、projection-entrypoints.test.ts の afterAll hook、alloc-decision-number.test.ts「別 branch で発行・削除された番号も再発行しない」が既定 5000 ms を超えて fail したが、単独実行は数秒で pass した（テストコード・タイムアウト値は変更していない）。タイムアウトの fail を検証不合格として扱うか、重い検証を並行して流さない逐次実行を QG-4 の実行形態へ明示する候補
- **期待する処分**: タイムアウトによる fail の取り扱いと、重い検証を並行させない逐次実行の QG-4 実行形態への明示
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: c1534dfc69b381013a8435ffbf8e8f743ec32b9d（2026-12-19 11:17〜11:21 JST）の bun test ./src/ は 3056 pass / 2 fail・総数 3058、11:42 JST の独立再試験は 1 fail。fail は上記の順に 5953 ms・8437 ms（(unnamed)）・6891 ms で、いずれも既定 5000 ms の wall-clock タイムアウト。単独実行（junit 計測）は上記の順に 2.562 s・0.156 s（hook を除く試験本体）・1.297 s。最終 HEAD f73568dff6d0256c1f0752e306a5f0da91d88e07 の健全時 5 回（アイドル時 4 回と分割②）は 3057 pass / 0 fail・131 files。記録: Issue #4476 の判断変更の記録コメント 7866662433、PR #4478 本文「bun test の初回失敗と原因（記録）」

### 2026-12-19-case-close-4476-commands-e2e-stale-exclusion-branch.md

- **判定理由**: commands_e2e.test.ts:455-457 に配布物から削除済みの見出し「廃止コマンドの移行案内」を除外する死に分岐が残存している。

# commands_e2e.test.ts の配布物から削除した見出しを除外条件とする成立しない分岐

- **課題**: src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:571-581 は、配布物から削除した見出し「廃止コマンドの移行案内」を除外条件の文字列として持つ。見出しが存在しないため分岐は成立せず、テストは README 全体を検査して pass する（検査は強くなっている）。成立しなくなった除外分岐と注釈の整理候補
- **期待する処分**: 成立しなくなった除外分岐と注釈の整理
- **出典**: PR #4478 本文「Findings/ Capture候補」の intake。Issue #4476（Root Case #4474 Wave-1）
- **実証根拠**: src/common/skills/repo-agentdev-integrity/scripts/tests/commands_e2e.test.ts:571-581（main の実在コード。README の走査先は commands ディレクトリの投影または原本）。除外の条件になる見出し「## 廃止コマンドの移行案内」は main の src/common/commands/agentdev/ 配下に存在しない（2026-12-19 の main HEAD 59772814f6ea3ed23b3563d84674c022f8b1489e で grep し 0 件）。配布対象外スキルのため PR #4478 では変更していない。関連: agentdev-workflow-case-run scripts README

### 2026-12-20-case-close-4477-case-auto-preparation-isolated-preexisting-fail.md

- **判定理由**: scripts/self/release/case-auto-preparation-isolated.ts:90 が main base でも失敗する既存 fail であり調査・修正が必要。

# scripts/self/release/case-auto-preparation-isolated.ts:90 が main base でも fail する既存 fail

- **課題**: `scripts/self/release/case-auto-preparation-isolated.ts:90` が main base でも fail する（上記）。由来の調査と修正は別 Case。
- **期待する処分**: case-auto-preparation-isolated.ts:90 の fail の由来の調査と修正を別 Case で実施する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。scripts/self/release/case-auto-preparation-isolated.ts:90 が main base でも fail する観察

### 2026-12-20-case-close-4477-decision-file-manager-typecheck-undefined.md

- **判定理由**: agentdev-decision-file-manager/scripts に package.json がなく .ts 変更時の typecheck 検証手段が欠如している。

# agentdev-decision-file-manager/scripts の typecheck 未定義により配布物の .ts を変更する是正の検証手段を定義できない

- **課題**: `agentdev-decision-file-manager/scripts` に package.json がなく、typecheck が未定義。配布物の .ts を変更する是正で検証手段を定義できない。
- **期待する処分**: 配布物の .ts を変更する是正で検証手段を定義できるよう、agentdev-decision-file-manager/scripts の typecheck 設定を検討する
- **出典**: PR #4479 本文「Findings/ Capture候補」の intake。Issue #4477（Root Case #4474 Wave-2）
- **実証根拠**: PR #4479 の HEAD 5d4d29e92f952669613d25a6dde33317210783a4（2026-12-20 に main へ squash merge・取り込み commit 117b96b158ec8bc3c9431bf14ef50904c8b6f5d7）での監査・検証の記録。詳細は PR #4479 本文と Issue #4477 の監査記録コメント（SSoT）。agentdev-decision-file-manager/scripts に package.json がなく typecheck が未定義の観察
