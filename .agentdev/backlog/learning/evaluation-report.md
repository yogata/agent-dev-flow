# 評価レポート

## メタデータ
- **実行日時**: 2026-12-21 22:35（JST）
- **対象エントリ数**: 全312件（inbox: 309件, deferred: 3件）＋ intake 移管知見 7件
- **全件確定内訳**:
  - **昇格（promoted）**: 215件（`既存対策の更新`: 153件, `project knowledge`: 48件, `Design候補`: 10件, `REQ候補`: 4件）→ **18ファイル**へ統合
  - **保留（deferred）**: 12件（すべて `deferred/` で維持）
  - **廃棄（prune）**: 85件（`rejected`: 38件〔既存 `deferred` 3件含む〕, `duplicate`: 47件）
- **最終残置状態**: `inbox/` 0件 / `deferred/` 12件 / `promoted/` 18ファイル

## 生成済み promoted 成果物一覧（18ファイル）

- `design-distribution-boundary-and-install-forms.md`
- `design-traceability-and-cross-skill-contracts.md`
- `design-verification-and-detection-principles.md`
- `knowledge-bun-test-and-verification-env.md`
- `knowledge-git-yaml-and-search-pitfalls.md`
- `knowledge-opencode-harness-and-cli.md`
- `knowledge-windows-runtime-and-shell.md`
- `req-agentdev-gh-file-body-and-sha256-verify.md`
- `req-prepare-definition-pr-line-reducing-edit.md`
- `update-case-close-mechanical-and-evacuation.md`
- `update-case-open-and-definition-edit.md`
- `update-delegation-and-subagent-control.md`
- `update-docs-and-gh-tools.md`
- `update-hitl-workflow-and-gate-procedures.md`
- `update-long-body-transcription-and-split.md`
- `update-qg4-and-verification-procedures.md`
- `update-traceability-sidecar-and-declarations.md`
- `update-worktree-deps-and-ir016.md`

## 判定根拠サマリ

- **自律確定（284件）**: 既存契約・委譲裁量の範囲で確定できる `project knowledge`（48件）・`既存対策の更新`（140件）・`deferred` 移動（12件）・`rejected/duplicate` 廃棄（84件）を先行処理。
- **HITL 確定（28件）**: `REQ候補`（4件）・`Design候補`（10件）・`既存対策の更新`（13件）をすべて昇格へ確定し、既存 `deferred` 1件（`REQ-123-003`「15KB前後」表現）を完了済み単発リファクタ REQ のため実益なしとして prune した。
