---
id: 2026-12-31-self-title-hit-exclusion-for-grep
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証 round 1 finding 4 から一般化した学び)
status: inbox
---

# grep 対象語が文書自身の題名と一致する場合は自己ヒットを除外した検証手段を書く

- **学び（一般化）**: 「Design の参照が N 箇所以外に 0 件」のような検証は、Design 自身の題名・フロントマター・参照節に対象語が必ず現れるため、素の grep では常に自己ヒットして 0 にならない。検証手段には「Design 自身のファイルを対象から除外する」または「grep した件数から自分自身のヒットを減算する」を明記する。題名と同じ語を検索するときは自己ヒットが構造的に発生する。
- **発生局面**: case-ready STEP-6〔QG-2 観点 6 事前実行〕。TS-009〔agentdev-adversarial-review Design への参照 0 件・申し送り 2 箇所以外〕の grep を現行 main で実行した段階。Design 自身の題名行（docs/designs/skills/agentdev-adversarial-review.md:2・:15）がヒットし 4 件となった。
- **検知方法**: 完了条件の grep 手段を確定済み成果物に対して事前実行し、期待値との差分を実測する（QG-2 観点 6）。
- **根本原因**: draft の test_strategy が grep の機械的な挙動（対象語 = 文書題名の部分一致）を考慮せずに「0 件」と記述した。
- **自律対応内容**: Epic #4629 本文の TS-009 行へ「Design 自身のファイルを grep 対象から除外〔自己参照を除外〕」を明記済み。事前実行の実測〔除外後 2 件 = 申し送り 2 箇所・期待値と一致〕で到達可能性を確認済み。
- **ユーザー確認有無**: なし（orchestrator 処置決定に基づく検証手段の機械的修正のみ）
- **横展開観点**: 「ある文書への参照が消えていること」を検証するとき、その文書自身は常にヒットする。検証手段の記述者は grep の対象集合から検証対象文書自身を除く操作を標準で伴うべき。
- **再発条件**: test_strategy が「特定文書への参照 0 件」を grep で検証する際、対象集合から当該文書自身を除外しない場合。
- **予防策候補**: req-define の test_strategy 策定契約に「参照除去系検証は対象文書自身の除外を明記」する検討。
- **想定反映先**: req-define Design（test_strategy 策定契約）への反映候補。判断は backlog-auto 経路で行う。
- **関連**: intake 2026-12-31-case-ready-ru0366-ts-threshold-grep-mismatch、Root Case #4629、docs/designs/skills/agentdev-adversarial-review.md。
- **タグ**: `#grep-scope` `#self-hit` `#verification-design`
