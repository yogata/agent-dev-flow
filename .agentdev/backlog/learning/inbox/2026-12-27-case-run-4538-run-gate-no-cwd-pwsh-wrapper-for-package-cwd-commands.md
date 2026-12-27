---
id: 2026-12-27-case-run-4538-run-gate-no-cwd-pwsh-wrapper-for-package-cwd-commands
created_at: 2026-12-27T17:40:00+09:00
source: case-close capture (Issue #4538〔Epic #4536 / RU-0358 Wave 1〕の case-run (PR #4544) での観測から)
status: inbox
---

## 2026-12-27: run-gate 経由で package の cwd を要するコマンドは shell の cwd を変えて実行する

- **問題事象**: run-gate.ts の子プロセス起動に cwd 指定の引数がないため、scripts ディレクトリを cwd とする `bun run typecheck` を run-gate 経由で実行するには pwsh ラッパー (Set-Location + exit $LASTEXITCODE) が必要だった。README に cwd 制約の記載がなく手順の都度の再発見が生じた。兄弟単位 (#4539) の case-close では `bun --cwd <dir> run typecheck` 形式が usage を表示して終了コード 0 で終わる偽の pass (既存 learning `2026-12-26-case-close-4528-bun-cwd-run-script-prints-usage-exit-zero-false-pass` と同一事象。bun 1.3.x) になり、出力確認で検知してやり直した。
- **発生局面**: case-run の検証 (PR #4544) と case-close の QG-4 の gate の実行 (Issue #4539)。
- **検知方法**: PR #4544 の実行担当が手順の再発見を記録。#4539 の case-close 担当は出力に型検査結果が無いことで usage であることを特定。
- **根本原因**: run-gate.ts が cwd を引数で受けず、README に制約の記載がない。bun 1.3.x で `--cwd` を `run` の前に置いた形は usage 表示で終了コード 0 になる。
- **自律対応内容**: shell の作業ディレクトリを package のディレクトリへ変えて `bun run typecheck` を実行 (または pwsh ラッパー経由)。偽 pass の出力は上書き。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし (run-gate.ts への引数追加は intake item `2026-12-27-case-run-4538-run-gate-lacks-cwd-argument` として分離)
- **横展開観点**: run-gate 経由の gate では、package の cwd を要するコマンドは shell の cwd で指定し、`bun --cwd <dir> run` は使わない。gate は終了コードだけでなく出力に検査結果が含まれることを確認する。
- **再発条件**: run-gate 経由で `bun run <script>` を package の cwd で実行しようとして `bun --cwd` を使う場合。
- **予防策候補**: run-gate.ts の cwd 引数の追加、または README の cwd 制約の明記 (具体的な修正対象は intake 側で扱う)。
- **想定反映先**: `agentdev-workflow-case-run` skill (run-gate README)、`agentdev-quality-gates` skill (QG-4 の gate の実行形態)
- **関連**: `2026-12-26-case-close-4528-bun-cwd-run-script-prints-usage-exit-zero-false-pass` (learning inbox。同一の偽 pass)。PR #4544、PR #4543、Issue #4538、Issue #4539、Epic #4536
- **タグ**: `#case-run` `#bun` `#run-gate` `#false-pass`

---
