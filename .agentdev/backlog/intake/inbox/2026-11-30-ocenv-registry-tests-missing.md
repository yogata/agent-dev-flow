---
id: 2026-11-30-ocenv-registry-tests-missing
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。qg4-4268/00-verification-report.md 所見 2・3、Issue #4268 検証証拠コメント 7269871689 の所見 (1))
status: unreviewed
---

# ocenv の REG_EXPAND_SZ の %VAR% 展開と HKCU\Environment キー不在 (exit 3) の直接試験がない

- **課題**: scripts/self/supervisor-bridge/ocenv のうち、(1) REG_EXPAND_SZ の %VAR% 展開は実レジストリ取得が必要なため模擬 shim 経路では直接試験されず DESIGN NOTES で仕様固定している (列挙対象の「名前の扱い」自体は試験 7・8 で被覆)、(2) HKCU\Environment キー不在 (exit 3) の直接試験がなく、試験 10 は列挙模擬の exit 7 で確認。キー不在と powershell 異常終了は同一の fail-closed 経路 (ENUM_STATUS 非ゼロ → exit 1) を共有するため経路は被覆されるが、exit 3 の値そのものを固定する試験はない
- **期待する処分**: 実レジストリを必要とする領域の試験網羅方針の判断 (実レジストリ試験の付加、または DESIGN NOTES による仕様固定の範囲明確化)
- **出典**: qg4-4268/00-verification-report.md 所見 2・3 (PR #4285 の独立検証の所見)、Issue #4268 検証証拠コメント 7269871689 の所見 (1)
- **実証根拠**: qg4-4268/00 §1 (c) の試験対応表 (RU-0331 AC-3 の実 Windows 名扱いで REG_EXPAND_SZ が直接試験対象外) と §6 所見 3 (exit 3 固定試験不在)。計測 baseline: 2026-11-30、HEAD 810c01562
- **関連**: 2026-11-30-design-finalize-candidates-pr-4285.md (ocenv の機構)
