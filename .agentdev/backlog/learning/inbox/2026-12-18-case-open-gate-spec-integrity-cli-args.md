---
id: 2026-12-18-case-open-gate-spec-integrity-cli-args
created_at: 2026-12-18T13:20:00+09:00
source: case-open (Root Case #4467 設計PR #4468 の prepare_definition_pr 実行・STEP-4)
status: unreviewed
---

## 2026-12-18: case-open 機械工程の check_integrity gate spec の検証エンジン引数構成誤り

- **問題事象**: prepare_definition_pr.ts の初回実行で check_integrity gate spec に `--files <対象8ファイル>` を付けた構成で実行したところ、検証エンジン cli.ts が「--files / --base-ref / --declared-files require --workflow」を stderr へ出力し EXIT=1 で失敗した
- **発生局面**: 実装（case-open STEP-4 の機械工程。commit 315e26448 適用後の後段ゲート実行）
- **検知方法**: prepare_definition_pr の終了コード 1 と報告 JSON の check_integrity step fail、step detail の stderrTail
- **根本原因**: scripts/README.md に gate spec の組立例がなく、--files を「変更ファイルの明示指定」と誤解して --changed と併用した。cli.ts の契約では --files は --workflow（targeted docs guard）との組合せ専用で、--changed は単独で使う。commit 済み HEAD（clean tree）への --changed 実行は engine/runner.ts の selectRules が changedFiles 空集合で全 rule を選択するため全量検査として機能する（pre-push Step 1 と同一の実行形態）
- **自律対応内容**: 正規の救済経路（definition-pr-and-idempotency.md「冪等再実行」節。worktree が clean の再実行では後段ゲートは script 内で実行されないため、main root 実体から --root <worktree> 指定で代替実行し証拠を保存）で check_integrity（EXIT=0、全量 21 OK / 0 NG）と traceability check（EXIT=2、missing-design 0 件、missing-implementation 3 件・missing-verification 3 件〔REQ-034-051〜053〕、blocking 9 種 pass）を実行し継続した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし（--changed の正しい構成は既存契約の範囲内で到達可能。組立例の追加は将来の反映先候補として想定反映先に記録）
- **横展開観点**: case-ready 等の他の workflow が同様の gate spec を組み立てる場合も、検証エンジン cli.ts に対する 2 系統の実行形態（--changed 単独 = 差分検出・空集合時全量検査、--files + --workflow = targeted docs guard）を混同しない。既知引数契約の preValidateGateSpec は --files の nonEmpty のみ検査し、--workflow との組合せ必須は下位 checker 側の契約である点も共通
- **再発条件**: case-open / case-ready で prepare_definition_pr 系 script の gate spec を組み立てる際、scripts/README.md に組立例がなく、下位 checker（cli.ts）の引数契約を確認せずに直感で引数を選ぶ場合
- **予防策候補**: agentdev-workflow-case-open scripts/README.md に check_integrity と traceabilityGate の gate spec 組立例（既知入力型 KnownGateInvocation / KnownTraceabilityGateInput と下位 checker 引数契約の対応表）を追加する
- **想定反映先**: src/common/skills/agentdev-workflow-case-open/scripts/README.md（gate spec 組立例の追加）
- **関連**: src/common/skills/agentdev-workflow-case-open/scripts/src/prepare_definition_pr.ts、src/common/skills/repo-agentdev-integrity/scripts/cli.ts（L248-250）、src/common/skills/repo-agentdev-integrity/engine/runner.ts（selectRules L93-95）、Root Case #4467、設計PR #4468
- **タグ**: `#case-open` `#gate-spec` `#integrity-engine`

---
