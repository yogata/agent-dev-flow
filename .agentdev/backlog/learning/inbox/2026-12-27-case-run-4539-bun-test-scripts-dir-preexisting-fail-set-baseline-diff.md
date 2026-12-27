---
id: 2026-12-27-case-run-4539-bun-test-scripts-dir-preexisting-fail-set-baseline-diff
created_at: 2026-12-27T17:40:00+09:00
source: case-close capture (Issue #4539〔Epic #4536 / RU-0358 Wave 1〕の case-run (PR #4543) での観測から)
status: inbox
---

## 2026-12-27: bun test を scripts dir から直接実行した場合の既存 fail は baseline との fail 集合突合で由来分けできる

- **問題事象**: 検証エンジンの試験スイートを `bun test ./` (cwd = scripts dir) で実行すると 995 pass / 32 fail (1032 tests / 35 files) となった (基線: main ec44c31aa 相当 + PR #4543 の 3 新規ファイル。bun 1.3.x)。fail の内訳は relied-diff CLI 18 件、pre-push・フック関連 6 件、TS-007/008 allocation round-trip 5 件、配布テキスト物理ラベル 1 件、相対 import 解決 1 件、依拠版解決 1 件。正規形 (cwd = repo root、`bun test ./src/common/skills/repo-agentdev-integrity/scripts/`) では 0 fail。
- **発生局面**: case-run の検証 (PR #4543)。
- **検知方法**: suite 実行の fail 件数から、baseline (origin/main 相当・3 新規ファイル退避) を同一条件で実行し fail 行の集合を時間表記を正規化して突合 (テスト名集合の差分ゼロ) することで本変更由来が 0 件と判定。
- **根本原因**: 実行形態 (cwd とパス指定) が正規形と異なることによる実行形態由来の fail。QG-4 の「fail 由来分類」の実行形態由来に該当する。
- **自律対応内容**: 正規形で再実行して 0 fail を確認し、正規形以外の実行結果は合格根拠にせず、fail 集合突合の記録を残した。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 正規形以外の実行形態で fail が出た場合は、同じ実行形態で baseline を実行して fail 集合 (テスト名集合) を突合すれば変更由来と実行形態由来を機械的に分けられる。ただし合格根拠は正規形の実行結果のみとする。
- **再発条件**: bun test を正規形以外の cwd・パス指定で実行する場合。
- **予防策候補**: 委譲プロンプトと run-gate の README に正規形 (cwd = repo root、`./` prefix) を明記し、正規形以外の実行を gate に使わない。
- **想定反映先**: `agentdev-quality-gates` skill (QG-4 の fail 由来分類)、`agentdev-workflow-case-run` skill (実行担当委譲契約)
- **関連**: PR #4543、Issue #4539、Epic #4536、`2026-12-26-case-ready-4528-traceability-exit-code-zero-requires-scoped-req` (実行形態に起因する別の例)
- **タグ**: `#case-run` `#bun-test` `#fail由来分類` `#実行形態`

---
