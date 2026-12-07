---
id: case-ready-acceptance-gate-spec-target-empty
created_at: 2026-12-06
source: case-auto (Case #4383、stage 2 case-ready の STEP-1 受入検査。PR #4385)
status: 未処理
---

# 設計修正PR の受入検査で gate 指定を先行実行の入力から踏襲すると、Design 変更 0 件の PR で design-save が TARGET-EMPTY になる

## 観測

Root Case #4383 (Phase 3a、RU-0342) の再合意による設計修正PR #4385 (差分は `docs/requirements/REQ-124.md` の 2 行のみ、Design 変更 0 件) の case-ready STEP-1 受入検査で、`accept_definition_checks.ts` (phase `acceptance-checks`) の入力の integrityGates に `targeted-docs-guard-design-save` を含めて実行した。

`targeted-docs-guard-design-save` が TARGET-EMPTY (files_checked 空、unchecked_reasons は `docs/requirements/REQ-124.md (out-of-profile)` の 1 件) で failure 終了し、非ゼロ終了の integrity gate があるため後続の 3 ゲート (overlap 突合、AUTOGEN 再生成差分、traceability check) は実行されず、受入検査は blocked となった。PR の欠陥ではなかった。

`docs/designs/integrity/targeted-docs-guard-implementation.md` の TARGET-EMPTY 確認手順に従い、Design 変更が 0 件であることと、変更ファイルが req-save guard (files checked 1、failures 0) と全量整合性 (NG 0) で検査済みであることを確認し、design-save を無効分類として記録して gate 指定から除いて再実行したところ、全 step が pass した (証拠: `.agentdev/tmp/case-ready-phase3a/amend-target-empty-confirmation.json`、`amend-accept-checks.summary.json` (1 回目)、`amend-accept-checks-run2.summary.json` (再実行))。

## 原因

- gate 指定を PR の変更領域から導出せず、Design 変更を含む先行の設計PR #4384 で使った入力を踏襲した。
- design-save プロファイルの対象 (Design 文書) が PR に存在しない場合に gate が不要であることを、入力組立時に確認しなかった。

## 再発防止

- acceptance-checks の入力を組むときは `git diff --name-only <merge-base>...HEAD` の変更領域から gate を選ぶ (REQ 変更のみなら req-save のみ、Design 変更があるときだけ design-save を加える)。
- TARGET-EMPTY が出たら合格扱いにせず確認手順に従い、無効分類として記録してから gate 指定を是正する。
