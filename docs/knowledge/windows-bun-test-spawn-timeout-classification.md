---
title: Windows + bun test の spawn timeout 由来分類と単独再実行手順
created: 2026-09-11
updated: 2026-12-25
---

# Windows + bun test の spawn timeout 由来分類と単独再実行手順

## 知識内容

Windows で integrity suite をフル実行すると、サブプロセス起動（spawn）を伴うテストが bun test の既定 5 秒 timeout で失敗することがある。stdout 途切れによる JSON パースエラーを含む環境 fail に見えるが、本質は spawn コストに対する timeout 不足である。取り扱いは次のとおりである。

1. 最初の失敗を記録する（テスト名と失敗メッセージを読み取り可能な形で検証証跡へ含める）。
2. 失敗メッセージから、原因がテスト単位の timeout での打ち切り、または競合（Windows の共有違反 EBUSY、ENOTEMPTY 等）であると確認できた場合に限り、テスト単位の timeout を試験側で明示指定したうえで単独に再実行し、その結果と実測時間を QG-4 記録として残す。
3. 同時に動いた事実だけでは原因とみなさず、原因を確認できない fail は後の合格で取り消さない。
4. 再実行でも fail が残る場合は環境由来と扱わず、変更由来、pre-existing、実行形態由来、不明の通常の由来分類で確定する。
5. テスト削除や timeout 無制限化は根拠なく行わない。
6. テストへ固定 timeout を設定する場合は実測分布に基づく値とし、恒久遅延化（根拠のない過大値への引上げ・無制限化）はしない。CI とローカルで同一値を用いる。

timeout 引上げ修正（RA-012 等）の影響範囲確認には、テストランナーへの引数のみでなくテストファイル内に固定記述された timeout 値の包含確認を含める。実測例: Case #3342（PR #3383）では check_integrity.test.ts の spawn 系回帰テスト 4 件が固定 15000ms で fail（15047〜15266ms 実測）していたが、RA-012（Case #3355）の引上げ修正後に 2026-10-05 実測で当該ファイル内 15000ms は 0 件・60000ms が 4 件（引上げ対象と一致）となり、テスト内 timeout 値の包含確認は完了している。

単独再実行で確定できない環境起因が疑われる fail（フル suite 実行時のみ fail する等、suite 全体の負荷が要因の場合）は、main HEAD（PR 変更未適用・working tree clean）で同一テストを再実行する対照実行で再現を確認する。再現する場合は環境起因として記録し、再現しない fail は変更起因として再評価する（環境由来と無条件に扱わない）。環境由来と判定した記録には、対照実行の実行条件（HEAD、working tree 状態、負荷状況）を含める。

### baseline 対照実行の標準手順

対照実行（main HEAD と PR head の同条件比較）は次の手順で実行する。

1. **baseline の確保**: 検証対象 working tree を変更せず、detached worktree で baseline（main HEAD・PR 変更未適用・working tree clean）を確保する（`git worktree add --detach`。手順は [QG-4 baseline の detached worktree 再現手順](qg4-baseline-detached-worktree-reproduction.md) を参照）。
2. **同条件比較**: main HEAD と PR head の双方で、同一テストを同一コマンド・同一実行形態（repo root 起 cwd・`./` 付きパス指定・同一 timeout 値）で実行する。実行条件の差分は記録へ明示する。
3. **実測時間と検証内容本体の分離**: テストの実測実行時間（既定 timeout・単独再実行・対照実行の各値）と、テストが検証する性質（検証内容本体）を分けて記録する。timeout 由来 fail の由来分類は実測時間の分布を根拠とし、検証内容本体の合否判定と混同しない。
4. **実行条件の記録**: 双方の HEAD hash、working tree 状態、負荷状況、実測時間を由来分類記録へ含める。記録した結果は前項の判定原則（再現 → 環境起因、非再現 → 変更起因再評価）と PR head 結果併記の入力になる。

対照実行の前提確認として、baseline（main root）は mid-Epic で次子 Issue の manifest 未反映・stale junction 状態により陳腐化し得るため絶対視しない。対照実行で再現した fail については PR HEAD（worktree）での同一テスト結果を併記し、「main 環境固有で PR HEAD では pass」の環境起因（無効分類）と「baseline で再現する既存違反（pre-existing）」を区別する（前提確認は由来分類の追加条件であり、既存の安全側規定の免除ではない）。

検査対象が別 OU 専属成果物（`.agentdev/extensions/**` 等）を横断検査する構成（配布物削除 Case 等）では、fail の由来分類前に Epic Wave の専属割当を確認し、後続 OU 専属の計画的依存として分類する。QG-4 の fail 由来分類記録に PR HEAD 結果の根拠併記を反映する候補は、要件化経路（req-define）で確定する。

## 適用条件

- Windows（win32）+ bun 環境で、サブプロセスを起動する integrity test が既定 timeout で失敗する場合。
- 高負荷時に spawn を伴うテストが既定 5 秒 timeout で fail し、環境由来か変更起因かの由来分類が必要な場合。
- 単独再実行では対応できない場合（suite 全体の負荷が要因等）に、main HEAD 対照実行による切り分けが必要な場合。
- QG-4 で fail 由来分類を記録する場面。
- mid-Epic 進行中に main root を baseline とする対照実行を行う場合（main root 環境の stale 可能性の確認と PR HEAD 結果の併記）。
- 配布物削除 Case 等、別 OU 専属成果物を横断検査する suite の fail 由来分類を行う場合（専属割当の確認と計画的依存としての分類）。

## 適用対象

- case-run / case-close での integrity suite 実行・由来分類手順。
- `docs/designs/skills/agentdev-quality-gates.md` の QG-4 fail 由来分類・fallback 契約に従う検証手順。
- Windows + bun のサブプロセス起動を伴うテスト全般。

## 根拠

- #12、PR #2749 / #2750: Windows 高負荷時の spawn 伴走テストが既定 5 秒 timeout で失敗し、timeout を延長した単独再実行で pass、由来分類を環境由来として記録した観測。
- QG-4 の fail 由来分類・単独再実行の契約は既存（agentdev-quality-gates）。Windows の既定 5 秒 timeout と延長値の具体例は未整理だったため本知識文書へ整理した。
- inbox 2026-09-12: spawnSync 回帰テスト 4 件が 5 秒タイムアウト fail、main HEAD で再現確認し環境起因と判定（Issue #1782/#2245 由来）。フル suite 時のみ fail する環境依存 staging テストを基底 commit 再現比較で pre-existing 分離した前例（deferred 2026-09-05）と同根の手順を対照実行として統合した（発生3件相当）。
- PR #2817（Issue #2809、case 2805 OU-004、DEL-2809-1）: main root での対照実行が worktree（PR HEAD）より 4 件多い fail を出した観測（mid-Epic の main root が次子 Issue の manifest 未反映 / stale junction 状態が原因。同一テストは PR HEAD worktree では pass）。
- PR #2818（Issue #2810、case 2805 OU-005、DEL-2810-1）: integrity suite が OU-006 専属の `.agentdev/extensions/**` を横断検査し、旧参照残存で本変更側 suite が失敗。専属領域は修正せず Finding として記録し、横断検査 fail を後続 OU 専属の計画的依存として由来分類した観測。
- Case #3355（OU-014、RA-012、2026-10-03）: check_integrity.test.ts の spawnSync 型回帰テスト 4 件の固定 timeout 15000ms が spawn コストに対し不足し得るため、実測分布に基づき 60000ms へ引上げした（CI とローカルで同一値・恒久遅延化しない範囲）。併せて対照実行（main と PR head の同条件比較）を「baseline 対照実行の標準手順」節として整理した。

## 関連知識

- [checker CLI の stdout 証跡が Windows + bun で失われる問題と安定実行経路](checker-cli-stdout-loss-on-windows-bun.md)（stdout ロスは別現象。JSON パースエラーに見える fail の切り分けで関連）。
- [Windows PowerShell の一括読み書きによる UTF-8 ファイル破壊リスク](windows-powershell-bulk-io-corruption.md)（Windows 環境の検証系知識）。
- [bun test の fail 証跡は junit reporter で構造化取得する](bun-test-junit-reporter-evidence.md)（fail の証跡取得・差分分離手法）。
- [bun test 実行形態逸脱の検知条件と判別観点](bun-test-execution-form-drift-signals.md)（実行形態逸脱（repo root 外 cwd・`./` なしパス指定）由来の fail 判別。timeout 由来との切り分け）。
