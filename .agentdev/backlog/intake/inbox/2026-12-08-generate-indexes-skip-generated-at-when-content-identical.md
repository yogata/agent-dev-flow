---
id: 2026-12-08-generate-indexes-skip-generated-at-when-content-identical
created_at: 2026-12-08T08:40:00+09:00
source: case-close capture (Epic #4389 Wave-1 子 #4392 の case-close PR #4399 本文・監督指示によりユーザー承認済みの別件 intake。判断 3-2)
status: unreviewed
---

# generate_indexes が内容不变時に skill-projection-manifest.yaml の generated_at を更新しない恒久対策

- **課題**: `generate_indexes.ts` の実再生成が、内容が 1 行も変わらないときでも `.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` の `generated_at` 計測日行だけを更新する（date-only drift）。この date-only drift が残った状態で case-close 機械工程（close_mechanical_steps）の autogen-regeneration-diff / generate_indexes gate に到達すると、diff が一律 warn となり exitCategory が needs-judgment になり isCloseOperationPermitted が許可しないため、毎回「実再生成 → 差分証跡化 → git checkout 復元 → gate は `--dry-run` + `autogenDerivedPaths`」の手動運用（判断 3 前例運用）で肩代わりする必要がある。2026-11-29 の Wave-2 close 前例に続き、本 Case（Epic #4389）でも Wave 1（#4391・#4393 の decision 3 適用）と #4392 の pre-merge / post-merge 双方の gate で同一運用を適用した（差分は常に `generated_at` 1 行のみの 1+/1- で完全特定）
- **期待する変更**: 再生成結果が既存内容と同一（計測日行を除いて差分なし）のときは `generated_at` を書き換えない。計測日行以外に差分があるときは現行どおり全行（`generated_at` 含む）を更新する。これにより date-only drift の発生自体をなくし、case-close 機械工程の手動前例運用と learning/intake の反発を解消する
- **出典・実証根拠**: learning inbox `2026-11-29-mechanical-generate-indexes-dryrun-date-drift.md`（発生機構と根本原因の分析）、Epic #4389 コメント 7498119634（判断 3: 案1 前例運用の承認と恒久修正の intake 化判断 3-2）・7498663260（Wave 1 decision 3 適用記録）・7499557020（#4392 クローズ記録・post-merge での同一運用）、証跡 `.agentdev/tmp/phase3b1/case-close-w1/decision3-regenerate-diff-20261208-074759.txt` と `.agentdev/tmp/phase3b1/case-close-4392/post-merge/post-merge-regenerate-diff.txt`（いずれも git 報告変更パス 1 件・差分 `generated_at` 1 行のみ）
- **スコープ注記**: 本修正は Epic #4389 の対象範囲外（別件）であり、本 Case では実装していない。`backlog-auto` の intake 系統（intake-promote → backlog-review）が本 item を処理する
- **関連**: PR #4399 本文「検証差分」行の索引鮮度記録、`docs/designs/integrity/autogen-freshness-gate.md`（計測日 drift の発生機構）、case-close 機械工程の autogen-regeneration-diff ステップ
