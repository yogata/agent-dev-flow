# STEP-S1: フェーズ判定・再開ポイント検出（step-s1-resume）

> 本 reference は references/single.md「STEP-S1」の詳細実装である。
> 再開プロトコルの正は親 SKILL.md「再開プロトコル（resume protocol）」節を参照する。

## STEP-S1: フェーズ判定・再開ポイント検出

### Purpose

単一 Issue 実行を確定し、durable state から再開フェーズを判定する。

### Input Resolution

1. SSoT 再構成: Issue 本文（`agentdev_gh` issue_read）
2. identifier 保持: Issue番号（ユーザー入力またはセッション内会話）
3. 最小 scalar: なし
4. runtime artifact: なし（会話コンテキストのみに依存しない）

### Preconditions

- case-run command から Issue番号または URL が渡されている

### Procedure

本スキルの再開プロトコルに従い再開フェーズを判定する（Issue番号解決、引数パース、妥当性確認、実行パス分岐、成果物チェックの詳細は本スキル「再開プロトコル（resume protocol）」節参照）。
再開が必要なフェーズをユーザーに通知する（準備フェーズから開始する場合は省略）。
通知の欠落・異常終了・取消や clean 状態だけで準備フェーズへ戻さない。委譲識別子と実行生存、実 Git の基点・未コミット差分・コミット・remote、Case/base/head に対応する PR、Issue 本文・コメントを照合する。case-auto の `classifyResumePoint` による分類を共有し、稼働中・生存不明は枠を保持する。残留差分は帰属確認後の継続、commit 済み PR 未作成は保存済み成果からの回復、PR 作成済みは最終 HEAD と検証差分の回収へ接続する。PR 実在だけを成功とせず3点ゲートを照合し、未反映の処理だけを再開する。GitHub / Local のいずれも `agentdev_gh` の同じ読取契約で Issue・PR・記録を取得する。
case-run は常に単一 Issue を処理する。Epic Issue 入力経由での Wave 構成の読み取り、現在 Wave 判定、fan-out/fan-in、子 Issue 並列起動は行わない。Epic Issue の指定時も case-auto 経由の正規呼出へ限定し、Epic 再指定時の次 Wave 処理を引き受けない（Epic 全体の進行管理・未完了 Wave の処理は case-auto が所有する）。

**前工程からの引き継ぎ停止判定**: Issue 本文、要件doc本文に `agentdev_handoff: true` が含まれる場合、リポジトリ種別に応じて分岐する（詳細は `agentdev-workflow-lifecycle` runtime-package-boundary 参照）。
self-hosting リポジトリでは履歴メタデータとして通常の case workflow を実施、consumer リポジトリでは実装を開始せず停止し agent-dev-flow repository への手動取り込み対象として報告する。

### Result

- 単一 Issue 実行モード確定、再開フェーズ判定結果、引き継ぎ停止判定結果

### Evidence

- Issue 本文読取結果、再開フェーズ判定の根拠

### Completion Verification

- Issue番号が解決済みであり、単一 Issue 実行モードが確定していること

### Resume-Idempotency

- 再実行時は同じ durable state（Issue 本文、worktree・PR の存在）から同一のモード分岐・フェーズ判定に到達する。判定に副作用を持たない
- 採用・未決・試作の状態は、再開時に実際の正規情報（Issue 本文、Issue コメント SSoT、PR 本文、正規成果物）と有効な判断から再構成する。未決事項を無断で解決済みにせず、試作を正式採用へ変化させず、実施済みの独立作業を不当に重複実行せず完了扱いを消失させない（中断・再開時の採用・未決・試作状態維持の要件）
