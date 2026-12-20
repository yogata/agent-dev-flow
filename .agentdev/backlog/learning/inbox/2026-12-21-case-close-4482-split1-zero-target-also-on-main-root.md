---
id: 2026-12-21-case-close-4482-split1-zero-target-also-on-main-root
created_at: 2026-12-21T04:07:00+09:00
source: case-close capture (Root Case #4480 Wave-1 #4482 の case-close、マージ後検証で検出)
status: unreviewed
---

## 2026-12-21: bun test 分割①の zero-target は main root でも起こる（worktree の環境差ではない）

- **問題事象**: PR #4487 本文は、QG-4 文書の bun test 3 分割のうち分割①（投影 `./.opencode/skills/repo-agentdev-integrity/scripts/`）が test 0 件で終了コード 1 になることを「worktree の junction 環境差」として記録した。取り込み後の main root でも同じパスは test 0 件で終了コード 1（`The following filters did not match any test files`）だった。baseline: main `9063de55a`、bun 1.3.6
- **発生局面**: case-run の検証記録（PR 本文）と、case-close のマージ後検証
- **検知方法**: マージ後検証で文書の正規形のパスをそのまま実行して終了コード 1 を確認した
- **根本原因**: 配置（投影）は tests を配布しないため、配置のパスには test ファイルがない。環境によらない構造である。Epic #4480 の完了条件 2 も「bun test の copy 投影（.opencode/skills/repo-agentdev-integrity/scripts/）が対象 0 件・終了コード 1 となる構造的性質を検証の記録に残し、合格判定に含めない」と記載している。既存の intake 2 件と同一の事象
- **自律対応内容**: 有効な起動形（push 前検証の Step 2 と同じ `./src/common/skills/repo-agentdev-integrity/scripts/`）で再実行して 1055 tests / 0 fail を確認した
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: zero-target を環境差と断定する前に、既存の intake・learning を引き、main root でも同じパスを確認する。文書の正規形のパスが終了コード 1 で 0 件のときは無効実行として扱い、合格にも不合格にも数えない
- **再発条件**: bun test の対象パスが test ファイルを含まないとき。終了コードだけを見て環境差と説明するとき
- **予防策候補**: なし（構造の是正は既存の intake で扱う）
- **想定反映先**: なし
- **関連**: intake: 2026-12-19-case-close-4476-bun-test-split1-zero-target-structural.md、intake: 2026-12-08-bun-test-zero-targets-filter-path-points-to-testless-projection.md、learning: 2026-12-08-bun-test-filter-zero-targets-exit-1-is-not-pass.md（いずれも .agentdev/backlog/ 配下）
- **タグ**: `#bun-test` `#zero-target` `#QG-4`

---
