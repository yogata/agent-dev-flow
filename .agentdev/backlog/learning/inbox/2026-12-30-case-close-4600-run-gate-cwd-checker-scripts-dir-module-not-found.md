---
id: 2026-12-30-case-close-4600-run-gate-cwd-checker-scripts-dir-module-not-found
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-run で、checker の scripts ディレクトリを cwd にして run-gate.ts を起動し Module not found になったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: inbox
---

## 2026-12-30: run-gate.ts を checker の scripts ディレクトリを cwd にして起動すると相対パスの計算を誤り Module not found になる。起動前に Test-Path で起動パスを確認する

- **問題事象**: run-gate.ts を checker の scripts ディレクトリを cwd にして起動すると、相対パスの計算を誤り Module not found になる（子 #4611 の case-run 検証。Epic #4600 の stage3 記録コメント 8206251017 の Findings）。
- **発生局面**: case-run の検証で run-gate.ts を起動したとき（cwd と起動パスの組が起動仕様と異なる場合）。
- **検知方法**: 起動時の Module not found のエラー出力。
- **根本原因**: run-gate.ts の起動は cwd とスクリプトの相対パスの組を起動仕様どおりに指定する必要があるが、checker の scripts ディレクトリを cwd にすると相対パスが解決できない。
- **自律対応内容**: 起動前に Test-Path で起動パスの実在を確認してから起動した。運用上の対応で、run-gate.ts の変更はしていない。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なしと判断する。
- **横展開観点**: run-gate.ts を起動するすべての検証。
- **再発条件**: checker の scripts ディレクトリを cwd にして run-gate.ts を相対パスで起動する場合。
- **予防策候補**: (1) run-gate の起動仕様に cwd と起動パスの組を明記する。(2) 何もしない（起動前の Test-Path 確認で済む）。
- **想定反映先**: `agentdev-workflow-case-run` の検証手順（run-gate の起動仕様）。
- **関連**: 子 Issue #4611、Epic #4600 の stage3 記録コメント 8206251017。
- **タグ**: `#run-gate` `#cwd` `#module-not-found` `#case-run`
