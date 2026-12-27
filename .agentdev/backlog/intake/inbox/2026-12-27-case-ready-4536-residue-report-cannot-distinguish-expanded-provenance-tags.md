---
id: 2026-12-27-case-ready-4536-residue-report-cannot-distinguish-expanded-provenance-tags
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-6 の draft 内部 ID 残存報告の実行と QG-2 判定での取扱い)
status: unreviewed
---

# draft-id-residue-report は展開済みの来歴タグ（AG-/TS-/RA-）と未展開の参照を区別せず、来歴タグの明記を求めた Case では常に warn になる

- **課題**: phase `draft-id-residue-report` は Issue 本文中の draft 内部 ID（TS-/AG-/RA-/CR-）を全件検出して warn とする。監督指示「TS-001 から TS-008 までのどの子が検証するかを明記」に従い Epic と子 Issue が来歴タグを本文展開付きで残した結果、106 件すべてが warn となり、親エージェントが全件について展開済みか否かを判別する必要があった。検出件数は投影状態の悪化を表さず、以後の同形式の Case でも同じになる。
- **期待する処分**: 次のいずれかを検討する（skill は「偽陽性に対する許可リストや免除台帳を設けず、親エージェントが QG-2 の記録に取扱いを残す」としており、許可リストの新設は選択肢に含めない）。(a) 検出 ID と同一行（または同一のリスト項目）に展開内容の標識（検証方法・合格条件・対象要件の本文）が存在するかを報告へ付加し、未展開の検出を分離して示す。(b) ID の接頭辞ごとの件数内訳を報告へ含め、QG-2 記録への転記を機械化する。
- **出典**: Root Case #4536（RU-0358）の case-ready STEP-6。`agentdev-workflow-case-ready` skill の `scripts/src/accept_definition_checks.ts`（phase draft-id-residue-report）と SKILL.md「draft 内部 ID 残存の報告専用呼び出し」。
- **実証根拠**: 2026-12-27 の case-ready 実行。(1) 最終本文 5 件での検出は 106 件（Epic 55・#4538 33・#4539 4・#4540 7・#4541 7。内訳 AG 66・RA 15・TS 25）で、終了カテゴリは needs-judgment。報告の `detail` は `issueBodyPaths`・`detections`・`detectionCount` のみで、展開の有無の情報を持たない。(2) 読取専用サブエージェントの独立検証は「AG-001〜009・TS-001〜008 は Epic と各子へ全文投影され、反例条件も維持」と報告し、未展開は 0 件だった。(3) 取扱いは Issue #4536 の QG-2 判定記録コメントに残した。
