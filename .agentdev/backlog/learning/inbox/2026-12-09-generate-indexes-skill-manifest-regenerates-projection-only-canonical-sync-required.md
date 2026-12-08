---
id: 2026-12-09-generate-indexes-skill-manifest-regenerates-projection-only-canonical-sync-required
created_at: 2026-12-09T01:30:00+09:00
source: case-close capture (PR #4410 の Findings/learning。Epic #4389 Wave 3 #4401)
status: unreviewed
---

# generate_indexes の skill_manifest は projection 側のみを更新するため、再生成後に canonical 側の同一値同期が IR-016 の前提になる

- **問題事象**: `generate_indexes.ts` 再生成は `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml`（projection 側）のみを書き換え、`src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml`（canonical 側）は更新しない。そのため再生成後に IR-016（canonical/projection 一致検査）を通すには、canonical 側を同一値へ同期する commit が別途前提になる。実例: PR #4410（#4401）で projection 側 generated_at 2026-12-06→2026-12-08 の再生成後、canonical 側を同一値へ同期する commit a24e0484c を作成して初めて一致した
- **発生局面**: PR #4410（#4401）の case-run 検証（索引 manifest 同期・commit a24e0484c「索引再生成に伴い manifest の canonical 側 generated_at を projection と同期する」）
- **検知方法**: IR-016（canonical/projection 一致検査）と generate_indexes `--dry-run` による差分確認
- **根本原因**: generate_indexes の skill_manifest 更新対象が projection 側のみに設計されており、canonical 側は同期対象外。計測日（generated_at）の再計算は projection 側でのみ起こるため、canonical に同一値を転記する操作が機構の外に残る
- **自律対応内容**: 対応済み（canonical 側同期を同一 PR の commit で実施。merge 後 main で IR-016 関係検査は findings 0）
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし（既知の canonical/projection 双側管理の運用知見。機構変更の提案には含めない）
- **横展開観点**: worktree での generate_indexes 再生成を含む検証運用では「projection 側再生成 → canonical 側同一値同期 → IR-016 確認」を 1 セットとして実施する。bilingual 補足: bun install 副産物（node_modules・bun.lock）が IR-016 の copy projection 検査に引っかかる点は既存 entry `2026-12-08-worktree-bun-install-deps-are-cleanup-targets-including-projection` に記録済みのため本 entry では扱わない
- **再発条件**: worktree または main で generate_indexes を実行したあと、projection 側の manifest 変化（generated_at 等）に気づかず canonical 側を同期せずに push した場合
- **予防策候補**: generate_indexes 実行手順に「canonical 側 skill-projection-manifest.yaml の同期確認」を後置チェックとして明記する。skill_manifest collector の canonical 側更新を機構に含める提案は learning-promote で評価する
- **想定反映先**: learning-promote workflow、skill-projection-manifest 同期手順を扱う Design・references
