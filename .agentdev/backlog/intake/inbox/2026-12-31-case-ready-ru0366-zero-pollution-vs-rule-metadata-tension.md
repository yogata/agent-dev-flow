---
id: 2026-12-31-case-ready-ru0366-zero-pollution-vs-rule-metadata-tension
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証 round 2 残件 R1 で実観測した規範間の緊張関係。本 Case 内では検証手段の対象限定で運用解決済みであり、規範レベルの恒久修正の判断は backlog-auto に委ねる)
status: unreviewed
---

# 配布物ゼロ汚染（最上位制約 10）と integrity rule 実装の必須メタデータは文字どおり両立しない

- **課題**: AGENTS.md 最上位制約 10〔配布物ゼロ汚染: src/ のコマンド・スキル・スクリプト等に REQ-ID・docs/ 参照を 1 文字も混入させない〕を、integrity rule 実装（IR-079 の rules/ir-079.ts）へ文字どおり適用すると実装不能になる。IntegrityRule 型契約（src/common/skills/repo-agentdev-integrity/…/engine/types.ts:49 `relatedReqs: string[]`、:54 `targetGlobs: string[]`）は必須フィールドとして REQ-ID〔例: REQ-010-073〕と docs/designs/ 配下の targetGlobs を要求する。既存 rules/*.ts には REQ-ID・docs/ パスが 96 ヒットあり main で受容済み。R1 処置として、ゼロ汚染 grep の対象を「Markdown 配布物（SKILL.md・references/*.md・templates・README）と .ts の散文コメントの差分追加行」へ限定し、integrity rule 実装の必須メタデータ行（relatedReqs・targetGlobs）・describe 名・fixture パスリテラル・使用例のファイルパス引数を対象外とした。
- **実証根拠**: QG-2 独立検証 round 2 R1（verifier 実測）と check_distribution_boundary.ts --profile source exit 0〔0 違反〕の実測。ir-077.ts:22-23・ir-078.ts:23-24 の relatedReqs・targetGlobs 実装例。
- **検知方法**: 完了条件の検証手段（差分追加行 grep）を確定済み成果物・実装前提に対して事前実行する QG-2 観点 6 の手順。
- **根本原因**: 最上位制約 10 の「配布物」の対象が、構造化メタデータ（engine 型契約が必須とする relatedReqs・targetGlobs 等）と散文本文（SKILL.md 本文・references 本文・コメント）を区別せず「src/ 配下全体」を指して読める。
- **自律対応内容**: Epic #4629 本文の Case 横断完了条件の検証手段へ対象限定を明記し、決定的な仲裁手段〔check_distribution_boundary.ts --profile source（0 違反）〕を併記済み。AGENTS.md 自体は本 Case では変更しない。
- **ユーザー確認有無**: なし（orchestrator 処置決定〔R1 採用〕に基づく検証手段の機械的修正のみ。AGENTS.md 側の例外明記は利用者判断事項）
- **REQ・Decision・Design影響**: なし（AGENTS.md・REQ・Decision・Design は本 Case では変更しない。運用の恒久化〔ゼロ汚染 grep の対象限定の規範化〕は backlog-auto で判断）
- **横展開観点**: ゼロ汚染 grep を実装する検証（検証義務の grep 手段）は、対象をファイル種別（Markdown 配布物・.ts の散文コメント）と行種別（構造化メタデータ行を除外）まで限定して記述する（learning 2026-12-31-new-file-diff-scope-collides-with-metadata も参照）。配布境界 checker（check_distribution_boundary.ts）が意味境界の決定的仲裁手段として併用可能。
- **再発条件**: 最上位制約 10 を文字どおり grep 手段へ変換し、構造化メタデータを持つ .ts 生成物〔integrity rule・実装必須フィールド〕を対象に含める場合。
- **予防策候補**: AGENTS.md 最上位制約 10 への例外明記（「engine 型契約が必須とする構造化メタデータ行は対象外」等）の検討、またはゼロ汚染検証の標準手段を check_distribution_boundary.ts と差分追加行 grep〔Markdown 本文 + 散文コメント〕へ統一する手順化の検討。いずれも利用者判断事項。
- **想定反映先**: AGENTS.md（最上位制約 10）または REQ・Design（配布物ゼロ汚染の検証契約）への反映候補。判断は backlog-auto 経路で行う。
- **関連**: AGENTS.md、src/common/skills/repo-agentdev-integrity/（engine/types.ts・rules/ir-077.ts・rules/ir-078.ts）、src/common/skills/repo-agentdev-integrity/trusted-distribution-gate/check_distribution_boundary.ts、Root Case #4629、.agentdev/tmp/case-ready-4629/qg2-independent-verification.md。
- **タグ**: `#zero-pollution` `#integrity-rule-metadata` `#norm-tension` `#case-ready`
