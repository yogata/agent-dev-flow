---
id: 2026-12-29-case-ready-4575-residue-report-token-boundary-matches-regex-literal-partial-id
created_at: 2026-12-29T05:47:02+09:00
source: case-ready capture (Root Case #4575〔RU-0362〕の case-ready。STEP-6 の draft 内部 ID 残存報告の実行と QG-2 判定での取扱い)
status: unreviewed
---

# draft-id-residue-report のトークン境界は直後の `[` を境界とみなすため、検証方法内の git grep パターンリテラル `（AG-00[1-9]` を ID `AG-00` として検出する

- **課題**: phase `draft-id-residue-report` の検出パターン（`(?<![A-Za-z0-9_-])(?:TS|AG|RA|CR)-\d+(?![A-Za-z0-9_-])`）は、一致の直後が `[` であっても境界と扱う。子 Issue #4585 の検証方法に検証コマンドとして書いた git grep パターンリテラル `（AG-00[1-9]`（REQ-118 の行末バッチラベルの検出用）が `AG-00` として 1 件検出され、親が偽陽性と判別する必要があった。検出 300 件のうち 299 件は展開済みの来歴タグ（intake `2026-12-27-case-ready-4536-residue-report-cannot-distinguish-expanded-provenance-tags` の既知の課題）で、1 件が本件の偽陽性である。
- **期待する処分**: 検証方法などのコマンド文字列内の正規表現リテラルを ID 検出から外すことを検討する（例: 一致の直後に `[` が続く場合を境界としない。またはコードスパン・コマンド引数の内部を検出対象外とする）。偽陽性に対する許可リストや免除台帳の新設は選択肢に含めない（skill の規定どおり）。
- **出典**: Root Case #4575（RU-0362）の case-ready STEP-6。`agentdev-workflow-case-ready` skill の `scripts/src/accept_definition_checks.ts`（`DRAFT_ID_TOKEN_PATTERN`、phase draft-id-residue-report）と `references/readiness-and-cleanup.md`「draft 内部 ID 残存の報告専用呼び出し」節。
- **実証根拠**: 2026-12-29 の case-ready 実行。残存報告（最終本文 11 件）は検出 300 件（AG 161・TS 110・RA 16・CR 13）で、id `AG-00` の 1 件の所在は #4585 の本文 66 行目 `git grep -n -E "（AG-00[1-9]" -- docs/requirements/REQ-118.md`。lookahead が `[` を英数字・アンダースコア・ハイフンのいずれでもないと扱うため `AG-00` が部分一致する。取扱いは Issue #4575 の QG-2 判定記録コメントに残した。
