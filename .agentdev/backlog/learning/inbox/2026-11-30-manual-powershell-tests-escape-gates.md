---
id: 2026-11-30-manual-powershell-tests-escape-gates
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4283 本文 Findings/learning と .agentdev/tmp/case-close-4251/qg4/qg4-report-details.md 所見 E-1、Issue #4251 検証証拠コメント 7263632965)
status: unreviewed
---

# bun test と pre-push hook の対象外にある手動実行契約の PowerShell 試験 (.Tests.ps1) は検証で漏れやすい

- **問題事象**: 手動実行契約 (`pwsh -NoProfile -File`) の PowerShell 試験 (.Tests.ps1) は bun test の自動対象外かつ pre-push hook の対象外であり、#4251 の配布モデル変更で 3 本が陳腐化したまま case-run が完了申告し、case-close の独立検証で検出された。
- **発生局面**: case-run (実装) / case-close (レビュー・差し戻し)
- **検知方法**: case-close QG-4 独立検証サブエージェントが bun test の自動対象外の .Tests.ps1 を独立実行して立証
- **根本原因**: 試験行列の一部 (.Tests.ps1) が自動ゲート (bun test 正規 3 分割・pre-push hook) から構造的に漏れており、実行担当の検証計画に .Tests.ps1 の実行が含まれていなかった
- **自律対応内容**: QG-4 独立検証が 3 本を実行して陳腐化を立証。case-close が case-run へ差し戻し (DEL-4251-5)、実行担当が 3 本を現行投影モデルへ追随させ、再検証 (V7) が PASS 45/139/40・FAIL 0・exit 0 で支持
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: bun test 以外の実行契約 (.Tests.ps1 など) を持つ領域の変更では、自動ゲート対象外の試験行列を検証計画に明示的に含める
- **再発条件**: bun test で検出されない領域 (PowerShell/Pester など) の試験が存在する領域を実装変更した場合
- **予防策候補**: 実行担当の検証計画に「自動ゲート対象外の試験行列の一覧と実行」を前置手順として組み込む
- **想定反映先**: case-run の検証手順 (前置 gate)、配布系 skill の検証契約
- **関連**: PR #4283、Issue #4251 コメント 7263632965、.agentdev/tmp/case-close-4251/qg4/qg4-report-details.md (所見 E-1)。baseline: base commit `7e8d6a394`、計測日時 2026-11-30 (QG-4 独立検証 V1)、計測範囲 `pwsh -NoProfile -File` による installer-host-projection.Tests.ps1 (PASS 10 / FAIL 35)、stale-cleanup-behavior.Tests.ps1 (PASS 14 / FAIL 31)、install-check-mechanical-prerequisites.Tests.ps1 (PASS 6 / FAIL 0 のあと 262 行 throw で未完走)。修正後の実測は PASS 45/139/40・FAIL 0・exit 0 (V7)
- **タグ**: `#powershell` `#pester` `#検証漏れ` `#case-close`
