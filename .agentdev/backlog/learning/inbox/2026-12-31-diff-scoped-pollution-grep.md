---
id: 2026-12-31-diff-scoped-pollution-grep
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証 round 2 R1 から一般化した学び)
status: inbox
---

# 配布物ゼロ汚染の grep 検証は状態スコープでなく差分追加行スコープで記述する

- **学び（一般化）**: 既存成果物に既に存在する違反〔例: rules/*.ts の REQ-ID 96 ヒットが main で受容済み〕を「現在状態での 0 件」 grep で検証すると、過去に受容された状態まで遡って不合格になり、検証手段として機能しない。検証の意味は「この Case の変更が新しい汚染を持ち込んでいないこと」であり、grep 対象は差分追加行（git diff の + 行）へ scope する。状態でなく差分。
- **発生局面**: case-ready STEP-6〔QG-2 観点 6・数値閾値到達可能性の事前実行〕。RA-007〔Phase3 正本語彙 0 件〕の完了条件 grep を現行 main で実行した段階。
- **検知方法**: 完了条件の grep 手段を確定済み成果物に対して事前実行し、閾値との到達可能性を実測する（QG-2 観点 6 の手順そのものが検知手段）。
- **根本原因**: 「汚染 0 件」を状態記述として draft に書くと、既存の受容済み違反と新規違反を区別できない。ゼロ汚染制約の本質は持ち込み禁止であり、状態の完全除去ではない。
- **自律対応内容**: Epic #4629 本文の Case 横断完了条件の検証手段を「Case の差分追加行に対する grep〔対象: Markdown 配布物本文 + .ts の散文コメント・必須メタデータ行等は対象外〕」へ修正済み（#4629 issue_update・sha256 照合済み）。
- **ユーザー確認有無**: なし（case-auto 内部 lifecycle。orchestrator 処置決定〔R1 採用〕に基づく検証手段の機械的修正のみ）
- **横展開観点**: 「0 件」系の完了条件を書くときは、必ず「何のスコープの 0 件か」（差分追加行/現在状態/新規ファイル）を伴って記述する。既存違反が受容済みの領域では状態スコープの grep は最初から到達不能。
- **再発条件**: REQ・REQ Unit の test_strategy に「汚染/旧呼称/残留 0 件」を状態記述で書き、既存の受容済み違反が存在する領域へ適用する場合。
- **予防策候補**: req-define の test_strategy 策定契約に「0 件系検証手段はスコープ（差分/状態）の明示を必須化」する検討。
- **想定反映先**: req-define Design（test_strategy 策定契約）への反映候補。判断は backlog-auto 経路で行う。
- **関連**: intake 2026-12-31-case-ready-ru0366-zero-pollution-vs-rule-metadata-tension、learning 2026-12-31-new-file-diff-scope-collides-with-metadata、Root Case #4629。
- **タグ**: `#zero-pollution` `#grep-scope` `#verification-design`
