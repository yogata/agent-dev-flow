id: 2026-11-29-verification-node-modules-ir016-reclaim-order
created_at: 2026-11-29T17:05:00+09:00
source: case-close capture（PR #4279 本文 Findings/learning・case-run DEL-4256-3 記録の回収＋case-close DEL-4244-W2-CLOSE-2 での再現確認）
status: unreviewed
---
検証用 node_modules は IR-016 に拾われる。cli を NG 0 で通すには「node_modules 回収 → cli 再実行」の順序が重要
**問題事象**: 検証のために worktree の package 配下へ作成した node_modules（特に `src/common/skills/repo-agentdev-integrity/scripts/node_modules` と `trusted-distribution-gate/node_modules`）は、integrity-engine cli（IR-016 copy projection 整合検査）が canonical 側のみに実在するファイルとして検出し 2400 件規模の違反になる（2026-11-29 実測・exit 1）。bun.lock は追跡対象のため `--frozen-lockfile` では変更新規作成なし（case-run の記録にある bun.lock 混入は frozen でない install 由来とみられる）。
- **発生局面**: QG-4 checker 実測・機械工程 gate（worktree で依存整備後の cli 実行・2026-11-29）
**検知方法**: cli 結果 IR-016 violations（node_modules/.bin 配下のパス）
**根本原因**: IR-016 の canonical↔copy projection 比較が gitignore に依存しない実在ファイル列挙で行われるため、検証用 node_modules が canonical 側の余分な実在として差し引かれる。
- **自律対応内容**: 検証に不要だった当該 2 ディレクトリを明示パスで回収（rmSync・wildcard 不使用）→ cli 再実行で OK 24 / violations 0 を確認。textlint-guard の node_modules・vendor と project-extensions の node_modules は IR-016 非該当で保持可能（プロジェクション対象外パスのため）。
- **ユーザー確認有無**: なし
**Decision/REQ/spec影響**: なし（既知学びの実測追認と順序の具体化）
- **横展開観点**: worktree で依存を整備して suite→cli を同一 run 内で実行する機械工程（case-close close_mechanical_steps の gate 順序: bun test の後に cli）では、cli が拾わない場所に依存を置くか、回収を前置する必要がある。
- **再発条件**: integrity scripts 配下に node_modules を作成した状態で cli を実行した場合。
- **予防策候補**: 機械工程の gate 順序に「検証用 node_modules の回収」ステップを入れる改善候補、または IR-016 列挙の gitignore フィルタ適用候補（対応要否は別途判断）。
- **想定反映先**: case-close 機械工程の手順接続、IR-016 の検査契約、worktree 構造的制約 Knowledge
**関連**: `.agentdev/backlog/intake/inbox/2026-11-25-ir016-rule-vs-copy-projection-actual-mismatch.md`（隣接）、`.agentdev/backlog/intake/inbox/2026-11-25-main-copy-projection-manifest-mismatch.md`（隣接）
**タグ**: `#IR-016` `#node_modules` `#回収順序` `#worktree` `#cli`
