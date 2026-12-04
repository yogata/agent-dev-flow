---
id: 2026-12-05-qg4-buntest-split1-path-zero-match
created_at: 2026-12-05T03:50:00+09:00
source: case-close capture (PR #4374 の Findings/learning。Epic #4368 最終 Wave)
status: unreviewed
---

# QG-4 bun test フル suite 正規形の分割①対象パスが tests を含まず 0 件マッチになる（src canonical と .opencode 投影の収録範囲乖離）

- **問題事象**: QG-4 bun test フル suite 正規形の分割①対象パス（`.opencode/skills/repo-agentdev-integrity/scripts/`）は、worktree・main root のいずれの環境でも tests を含まないため 0 件マッチになる
- **発生局面**: CI/検証（case-run の QG-4 bun test フル suite 正規形・3 分割実行）
- **検知方法**: bun test 分割①の実行で test ファイル 0 件（zero-target を合格と扱わず構成確認として記録）
- **根本原因**: src canonical 側（integrity suite 実体は src 側 43 test ファイル）と `.opencode` 投影の収録範囲の乖離により、投影に tests 未配置。正規形の対象パスと投影収録範囲の不一致の可能性
- **自律対応内容**: zero-target を合格と扱わず構成確認として記録し、代替の file-level split（1208 pass / 0 fail、36 files）で検証を実施。worktree・main root 両環境で同一の構成的状態であることも確認（環境差でない）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（正規形の対象パスと投影収録範囲の整合確認は今後の判断対象）
- **横展開観点**: 分割対象パスが投影で tests を含まない場合、zero-target の合格扱いをせず構成確認として記録する
- **再発条件**: QG-4 正規形の分割①を worktree または main root で実行する場合（恒常的に再現する構成的状態）
- **予防策候補**: 正規形の対象パスと投影収録範囲の整合を確認し、分割①の対象パスを tests の実体が存在する場所（src 側）に合わせるか、投影の収録範囲を見直す
- **想定反映先**: agentdev-quality-gates の bun test フル suite 正規形（qg-4-final-acceptance.md）・repo-agentdev-integrity の投影構成
- **関連**: PR #4374（Epic #4368）、`.opencode/skills/repo-agentdev-integrity/scripts`、src canonical 側 43 test ファイル
- **タグ**: `#qg4` `#bun-test` `#正規形` `#投影収録範囲`
