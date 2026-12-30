---
id: 2026-12-31-new-file-diff-scope-collides-with-metadata
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証 round 2 R1 から一般化した学び)
status: inbox
---

# 差分スコープでも新規ファイルは全行が追加行になり、生成契約の必須メタデータ行と衝突する

- **学び（一般化）**: 検証手段を「差分追加行への grep」へ scope しても、Case が新規ファイルを作る場合はそのファイル全行が追加行になる。対象ファイルが生成契約で必須メタデータ（REQ-ID・docs/ パス等の構造化フィールド）を必ず含む種別（例: integrity rule の .ts〔IntegrityRule 型契約〕）であれば、差分スコープでも文字どおりの grep は到達不能。grep 対象はファイル種別と行種別（構造化メタデータ行の除外）まで限定して記述する。
- **発生局面**: case-ready STEP-6〔QG-2 観点 6 事前実行〕。RA-005〔ir-079.ts 新規作成を含む〕のゼロ汚染 grep を、phase 2a で差分スコープへ修正した後にも到達不能のままだった段階（verifier round 2 R1）。
- **検知方法**: 完了条件の grep 手段を、実装前提〔新規ファイル・生成契約の必須フィールド〕を含めて事前実行する（QG-2 観点 6）。
- **根本原因**: 「差分スコープで解決する」という一般化だけでは新規ファイルの全行追加を吸収できず、生成契約が必須とするメタデータ行との衝突が残る。スコープ設計は「差分」だけでなく「ファイル種別 × 行種別」まで分解が必要。
- **自律対応内容**: Epic #4629 本文の Case 横断完了条件の検証手段へ、対象限定〔Markdown 配布物本文 + .ts の散文コメント・integrity rule 実装の必須メタデータ行（relatedReqs・targetGlobs）・describe 名・fixture パスリテラル・使用例のファイルパス引数を対象外〕と決定的な仲裁手段〔check_distribution_boundary.ts --profile source（0 違反）〕を併記済み。
- **ユーザー確認有無**: なし（orchestrator 処置決定〔R1 採用〕に基づく検証手段の機械的修正のみ）
- **横展開観点**: 汚染/残留系の grep 検証は「スコープ（差分/状態）× ファイル種別 × 行種別」の 3 軸で記述する。生成契約が必須メタデータを持つファイル種別を Case が新規作成する場合は、grep に代わる決定的な仲裁手段（境界 checker 等）を併記する。
- **再発条件**: Case が必須メタデータを持つ生成物（integrity rule・engine 契約準拠 .ts 等）を新規作成し、汚染 grep を差分スコープのみで確定する場合。
- **予防策候補**: test_strategy 策定契約に「grep 対象は 3 軸（スコープ/ファイル種別/行種別）で明示」する検討。
- **想定反映先**: req-define Design（test_strategy 策定契約）への反映候補。判断は backlog-auto 経路で行う。
- **関連**: intake 2026-12-31-case-ready-ru0366-zero-pollution-vs-rule-metadata-tension、learning 2026-12-31-diff-scoped-pollution-grep、Root Case #4629。
- **タグ**: `#grep-scope` `#generated-artifact` `#verification-design`
