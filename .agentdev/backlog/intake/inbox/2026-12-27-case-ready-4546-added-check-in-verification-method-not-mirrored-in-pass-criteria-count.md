---
id: 2026-12-27-case-ready-4546-added-check-in-verification-method-not-mirrored-in-pass-criteria-count
created_at: 2026-12-27T22:45:00+09:00
source: case-ready capture (Root Case #4546〔RU-0359〕の case-ready。STEP-5 の投影判断と STEP-6 の QG-2 独立検証)
status: unreviewed
---

# 検証方法へ確認対象を追加したのに合格条件の件数 (「5 ファイル」) と反例条件の範囲が更新されず、追加対象を拾う条件がなかった

- **課題**: case-ready の投影判断で子 Issue の編集対象へ 6 件目のファイル (agentdev-epic-tracker の references/regex-and-merge-conflict.md) を追加し、検証方法へ「例外の明記を確認する」を加えたが、ドラフトの TS から引き写した合格条件「5 ファイルに実行主体と時点の記載があること」と反例条件「例外のない禁止文言が残る」はそのままだった。合格条件に 6 件目を拾う明示的な条件がなく、反例条件は範囲が示されないため、列挙外の 4 箇所 (対象外) とも矛盾する読み方ができた。
- **期待する処分**: case-ready の投影検査 (QG-2 判定または受入検査) へ「検証方法で列挙する確認対象の件数と合格条件の件数の一致」「検証方法の各確認が合格条件または反例条件のいずれかに対応していること」を確認する観点を加える候補。独立検証が指摘するまで気づかない状態を防ぐ。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/SKILL.md` STEP-5「Child Issue 本文は単独自足の execution contract…」、`templates/case-ready/root-case.md` の完了条件のコメント
- **実証根拠**: 2026-12-27 の case-ready 実行。#4552 の完了条件 1 について読取専用サブエージェントの独立検証が warn (TS-014 の「5 ファイル」・E5・反例条件の範囲) を検出。6 件目の明示的な合格条件を追加し、反例条件を配布物 4 ファイルへ範囲限定して更新した。
