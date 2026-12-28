---
id: 2026-12-29-case-ready-4575-req-define-decomposition-ou-count-exceeds-case-ready-epic-child-cap
created_at: 2026-12-29T05:47:02+09:00
source: case-ready capture (Root Case #4575〔RU-0362〕の case-ready。STEP-5 の実行構造確定で 11 の operation_units を 10 子へ収めるため監督への質問が必要になったこと)
status: unreviewed
---

# req-define の case_open_hints の分解案には子 Issue 数の上限がなく、case-ready STEP-5 の Epic サイズ上限（10 子・ハード制約）を超過しても case-ready まで検出されない

- **課題**: `agentdev-workflow-req-define` が要件ドラフトの case_open_hints に書く分解案（operation_units）に子 Issue 数の上限がない。`agentdev-workflow-case-ready` の STEP-5 は 1 Epic あたりの子 Issue 数の上限 10 をハード制約とし、超過時は fail-closed で停止して Child Issue を作成しない。RU-0362 では分解案が OU-001〜OU-011 の 11 単位で、case-ready で 11 子を作成できず、監督への質問（2 単位の統合）が必要になった。上限超過は req-define の段階では検出されず、case-ready の STEP-5 で初めて表面化する。
- **期待する処分**: 次のいずれかを検討する。(a) req-define の case_open_hints の分解案に case-ready の Epic サイズ上限を前提として反映し、超過する場合は分解の段階で統合案を示す。(b) case-ready の STEP-5 に上限超過時の統合規則（どの単位を統合するかの決定的基準）を定める。現行は監督判断で OU-008（REQ-021）と OU-010（REQ-111）を統合した（依存なし・単編集の 2 単位）。
- **出典**: Root Case #4575（RU-0362）の case-ready STEP-5。`agentdev-workflow-case-ready` SKILL.md「Epic サイズ上限（実行安全境界）」（77 行）と STEP-5 の fail-closed 規定（78 行）。`agentdev-workflow-req-define` の SKILL.md と references に Epic サイズ上限への言及がない（`Epic サイズ|子 Issue 数|上限 10|分解案` で grep して 0 件）。
- **実証根拠**: 要件ドラフトの case_open_hints は `OU-001〜OU-011 は対象 REQ ファイルごとの独立した docs 編集で、変更対象ファイルの重なりはない`、wave_hints は `Wave 1: OU-001〜OU-011（依存なし）`。case-ready は質問で「Epic 10 子: OU-008+OU-010 統合」の回答を得て #4584 に両方の OU ID と TS-012・TS-014 を持たせた。統合の理由は Epic #4575 本文の「case_open_hints との乖離」に記録した。
