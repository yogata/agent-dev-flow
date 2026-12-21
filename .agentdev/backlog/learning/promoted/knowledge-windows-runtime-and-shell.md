# Windows 実行環境・PowerShell・Bash・GNU tar 固有の落とし穴

## 背景

Windows 環境での検証・スクリプト実行において、PowerShell・GNU tar・ProcessStartInfo・Bash 固有の挙動差に起因する失敗や文字化けが繰り返し観測された。

## 問題

PowerShell ConvertFrom-Json の暗黙 DateTime 変換、5.1 での pwsh7 必須スクリプト拒否、Bun.spawnSync input 無効、rmSync junction EFAULT、GNU tar ドライブ文字誤認、.cmd shim 引数喪失、git grep -E マルチバイト誤検出等が未知識化のまま分散している。

## 望ましい変更

これらの Windows/シェル固有の挙動と回避策を `docs/knowledge/` 配下の再利用可能な知識文書へ統合・整理する。

## 対象範囲

### 対象

- Windows 環境で動作するスクリプト、Pester 試験、Node/Bun テスト、シェル補助処理

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| project knowledge | `docs/knowledge/`（Windows 系知識文書群） | Windows ランタイム・シェル固有の落とし穴と回避策を統合記録 |
| 既存知識更新 | `docs/knowledge/windows-powershell-bulk-io-corruption.md` | ConvertFrom-Json・.Tests.ps1 ASCII 判定・node -e quoting 補足を追記 |

## 既存対策確認

- **確認結果**: 一部既存知識あり（不足領域の補完）
- **該当ファイル**: Windows 環境で動作するスクリプト、Pester 試験、Node/Bun テスト、シェル補助処理
- **ギャップ分類**: guardrail insufficiency
- **ギャップ詳細**: PowerShell ConvertFrom-Json の暗黙 DateTime 変換、5.1 での pwsh7 必須スクリプト拒否、Bun.spawnSync input 無効、rmSync junction EFAULT、GNU tar ドライブ文字誤認、.cmd shim 引数喪失、git grep -E マルチバイト誤検出等が未知識化のまま分散している。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 15件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: Windows 実行環境・PowerShell・Bash・GNU tar 固有の落とし穴（統合件数: 15件）
- **根拠**:
- `2026-11-30-cmd-shim-args-lost-processstartinfo.md`: Windows 環境で ProcessStartInfo から .cmd shim を起動すると ArgumentList が失われる問題と NTFS ハードリンク回避策は、PowerShell 試験 fixture 作成時の再利用可能知見である。
- `2026-11-30-powershell-convertfrom-json-iso8601-datetime.md`: PowerShellのConvertFrom-JsonがISO 8601日時文字列をDateTime型へ変換して文字列比較を壊す環境固有の落とし穴であり、知識文書として有用である。
- `2026-11-30-pwsh-test-stdout-cp932-mojibake.md`: pwshによる.Tests.ps1実行時のstdout日本語文字化けとASCII行数・exit codeによる証拠性判定はWindows検証環境固有の再利用可能知見である。
- `2026-12-02-bash-heredoc-length-limit.md`: bashツールのコマンド長上限で長いheredocが途中切断され不完全ファイルが生成されるハーネス固有制約であり、知識として保存すべきである。
- `2026-12-02-opencode-restart-background-task-loss.md`: OpenCodeサーバー再起動でin-memoryのbackground task参照が404になり完了通知が来ないという基盤特性と途中commit・停滞判定による回復知見は知識として有用である。
- `2026-12-04-agentdev-gh-issue-read-wrapped-body-fallback.md`: Windows 環境での agentdev_gh 長文応答の折り返し現象と読取専用 gh issue view による UTF-8 ファイル退避回収法は環境固有の再利用可能知見として project knowledge が適切である。
- `2026-12-04-complex-inline-node-e-scripts-break-in-powershell-quoting.md`: PowerShell 経由の node -e インライン実行での quoting 衝突を回避するため補助処理を .mjs ファイル化する指針は、Windows 実行環境の知識として project knowledge が適切である。
- `2026-12-08-git-grep-multibyte-byte-level-misdetection.md`: Windows Git Bash の git grep -E がマルチバイト文字クラスを byte-level 解釈して誤検出するため node 正規表現で代替する環境固有知見であるため。
- `2026-12-09-self-sync-check-requires-pwsh7-powershell-51-refuses-before-inspection.md`: scripts/self-sync.ps1 が #requires -Version 7.0 を持ち powershell 5.1 では未実行のまま exit 1 になるため pwsh に統一する環境知見であるため。
- `2026-12-13-windows-gnu-tar-drive-letter-in-spawnsync-git-archive.md`: Windows の GNU tar がドライブ文字をホスト名と誤解釈するため git worktree add --detach や zip、--force-local を使う環境固有知見であるため。
- `2026-12-15-wsl-bash-cannot-run-git-hooks-in-windows-gitdir-worktree.md`: WSL bash は Windows 形式 gitdir の worktree でフック検証できないため Git for Windows の bash を使う環境固有知見であるため。
- `2026-12-18-pr-4472-bun-spawnsync-input-option-broken-windows.md`: Windows 環境の bun 1.3.6 で Bun.spawnSync の input オプションが子プロセス stdin に渡らない環境固有不具合と node:child_process への回避策であり再利用価値が高いため。
- `2026-12-19-case-close-4476-bun-rmsync-junction-eFAULT.md`: bun 1.3.6 の rmSync が Windows の junction に対して EFAULT を返す環境固有制約であり、既存の node fs.rmdirSync や cmd /c rmdir の利用指針を補う知識として有用なため。
- `2026-12-20-case-close-4477-server-restart-background-continuation-not-found.md`: OpenCode server 再起動を挟むと既存子セッションの background task 参照が失われる一方、同期待ちでは継続可能という実行ハーネス固有の運用知見であるため。
- `2026-12-21-case-close-4483-gnu-tar-windows-drive-letter.md`: Windows 環境の GNU tar で C:/... 形式を渡すとホスト名と誤認して失敗する環境固有の落とし穴であるため。

### Intake 領域からの移管項目（learning-transfer）

- `2026-11-23-powershell-node-stdin-ufffd-corruption.md`: 具体的なコード修正対象はなく、Windows PowerShell stdin 経由の日本語破損に関する再発防止知見（既存 knowledge への追補候補）であるため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: chore
- **推奨ラベル**: documentation, windows
- **関連Issue**: なし
