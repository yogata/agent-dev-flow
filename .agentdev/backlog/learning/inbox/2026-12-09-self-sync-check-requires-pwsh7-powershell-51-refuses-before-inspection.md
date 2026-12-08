---
id: 2026-12-09-self-sync-check-requires-pwsh7-powershell-51-refuses-before-inspection
created_at: 2026-12-09T02:30:00+09:00
source: case-close capture (Epic #4389 受入測定 SSoT コメント 7523900088 の learning 候補。Epic #4389 Wave 4 #4396)
status: unreviewed
---

# scripts/self-sync.ps1 は #requires -Version 7.0 を持ち、Windows PowerShell 5.1 (powershell) では検査未実行のまま起動拒否される

- **問題事象**: 受入条件 4 の検査 (`scripts/self-sync.ps1 -Mode check`) を `powershell -File` 形式で記載すると、Windows PowerShell 5.1 環境では `#requires -Version 7.0` により ScriptRequiresUnmatchedPSVersion で起動拒否され、検査を実行しないまま exit 1 で終了する。この exit 1 を「検査の失敗」と混同すると、実際には検査が未実行であることが隠れる
- **発生局面**: verify-only closure (Epic #4389 Wave 4 #4396 の受入測定)。実行担当と case-close の独立再検証の双方で同事象を観測
- **検知方法**: SSoT コメント (7523900088) の「実行しない検証の範囲と根拠」への起動拒否の記録と退避保存。case-close の検証差分 (7524309435) でも再確認
- **根本原因**: self-sync.ps1 自体の `#requires -Version 7.0` は正規の制約である一方、検査の実行形式を委譲プロンプト等に `powershell` と書くと物理的に満たせない環境で検査の未実行が失敗と区別できなくなる
- **自律対応内容**: 実行形式を `pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/self-sync.ps1 -Mode check` へ変更して同一検査を実行し合格を確認 (pwsh 7.6.10)。起動拒否の記録は run-gate 退避先に保存した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: pwsh 必須のスクリプト (self-sync・install.ps1 系) の検証実行は `pwsh` を使うこと。pwsh 不在環境での exit 1 は「検査の失敗」ではなく「検査未実行」と区別して扱う
- **再発条件**: 委譲プロンプト・手順書に `powershell -File scripts/self-sync.ps1` 形式で検査実行を記載した場合
- **予防策候補**: 検証手順の実行形式を pwsh に統一する規約の明文化、または self-sync.ps1 の起動時の実行形式警告メッセージ
- **想定反映先**: learning-promote workflow (昇華判断)、docs/knowledge (pwsh 実行形式の既知事項)、委譲プロンプト作成時の注意事項
- **関連**: #4396、SSoT コメント 7523900088、検証差分コメント 7524309435
- **タグ**: `#pwsh` `#powershell-version` `#self-sync` `#verify-only-closure`
