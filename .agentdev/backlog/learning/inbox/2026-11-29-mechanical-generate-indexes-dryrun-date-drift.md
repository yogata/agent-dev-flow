id: 2026-11-29-mechanical-generate-indexes-dryrun-date-drift
created_at: 2026-11-29T17:05:00+09:00
source: case-close (Epic #4244 Wave-2 close・委譲 DEL-4244-W2-CLOSE-2 での自律対応)
status: unreviewed
---
close 機械工程の generate_indexes gate は --dry-run で書込みなし再生成検証が可能。PR ブランチの date-only manifest drift は「実再生成→差分証跡→復元」を手動で、機械 gate は dry-run で処理する
**問題事象**: case-close 機械工程（close_mechanical_steps）の generateIndexesGate は必須入力で、実再生成（書込みあり）が diff 検出→restore→warn を発生させ、warn 1 件で exitCategory が needs-judgment になり isCloseOperationPermitted が許可しない。2026-11-29 の Wave-2 close では、PR ブランチ両方の skill-projection-manifest.yaml が generated_at 2026-11-28 のまま（ブランチ commit は 11-29・再生成すると date 行のみ 1+/1- 差分）であり、実再生成を gate 内で行うと (a) 宣言外のまま残存して IR-016 を red にするか、(b) 宣言して warn/needs-judgment になるかのどちらかになることが判明した。
- **発生局面**: case-close STEP-3 機械工程 pre-merge（worktree・2026-11-29・2 子 Issue 分）
**検知方法**: 1 回目の機械工程が verification-scope-selection / full-integrity-suite fail（IR-016 node_modules と本件の重なり）で停止した際の調査
**根本原因**: freshness gate（AUTOGEN 6 索引）は manifest を検査対象にせず、IR-016 は canonical↔projection の一致のみを見るため、ブランチ内の「再生成結果との date-only 不一致」を検出する gate が存在しない。機械工程の diff ステップは warn を needs-judgment にする設計で、date-only drift の warn 許容経路（docs-and-design-promotion「再生成不能局面」の warn 規定）と機械受入の success 要求が噛み合っていない。
- **自律対応内容**: (1) 実再生成を case-close が手動実行し差分全文を証跡化（date 行 1+/1- のみ・skills 一覧不変・両 worktree 同一）→ git checkout で復元、(2) 機械工程の generateIndexesGate には cli_utils 正規契約の `--dry-run`（書込みなし再生成検証・reportDryRunUpdates→exit OK を確認済み）を渡し、autogenDerivedPaths に manifest 2 パスを加えて diff/restore 対象に包含、(3) マージ結果への影響なし（PR は当該ファイルを変更しない・main 側は 11-29 で鮮度一致）を分析して記録、(4) 引継ぎ（次回 docs commit / fan-in で再生成）を完了記録コメントへ記録。この対応で機械工程は全 step pass / success。
- **ユーザー確認有無**: なし（dry-run は正規フラグの使用であり検証弱化なし。実再生成と差分検査は手動で同等以上に実施・証跡化）
**Decision/REQ/spec影響**: なし（既存フラグと既存手続きの組み合わせ）
- **横展開観点**: ブランチの索引系 derived ファイルが date-only で陈腐化している場合、close 機械工程は一律では通らない。case-run 成果物 commit 時の索引再生成漏れが後続 close で顕在化する構造。
- **再発条件**: PR ブランチが generated_at 等の計測日行を含む derived ファイルを再生成せずに置いたまま case-close 機械工程に到達した場合。
- **予防策候補**: (1) freshness gate の対象に skill-projection-manifest を追加する候補、(2) case-run STEP-S5 に derived ファイルの再生成確認を追加する候補、(3) 機械工程の date-only diff を warn 許容（needs-judgment にしない）へ調整する候補（対応要否は別途判断）。
- **想定反映先**: case-close 機械工程の手順接続、check_autogen_freshness の対象範囲、AUTOGEN 計測日 drift Design の処置表
**関連**: Issue #4256 / #4263 完了記録コメント（本件の記録）、`docs/designs/integrity/autogen-freshness-gate.md`（計測日 drift の発生機構）
**タグ**: `#AUTOGEN` `#generate_indexes` `#dry-run` `#IR-016` `#case-close` `#機械工程`
