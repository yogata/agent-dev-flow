---
id: 2026-12-26-case-close-4522-scan-count-differs-from-enumeration-by-tests-exclusion
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4522〔Epic #4518 / RU-0356〕の case-close。PR #4527 本文の Findings の回収から)
status: unreviewed
---

# checker CLI の走査件数と列挙件数の差は tests/ 配下の除外に由来する。--json 出力は件数のみで走査対象の一覧を返さない

- **課題**: checker CLI (check_distribution_boundary_cli.ts) の走査件数 (source profile 523 件) と checker の列挙 (collectTargets) の件数 (626 件) の差 103 件は tests/ 配下の除外に由来する。走査件数を突合する作業ではこの内訳の説明が要る。また CLI の引数は `--root`、`--profile`、`--json` のみで、`--json` 出力は ok、failures、stats、warnings、rules を返し、走査対象のファイル一覧を返さない (2026-12-26 の main 6799fcc37 で確認)。
- **期待する処分**: 検証方法に「走査対象の一覧を取る」と書く場合は、一覧を CLI 以外の手段 (checker の列挙の記述を領域別に複製した集計) で取ることと、走査件数と列挙件数の差 (tests/ 配下の除外分) の内訳を記録することを手順に明記する。または checker CLI に走査対象の一覧の出力を検討する。
- **出典**: PR #4527 本文の `## Findings/ Capture候補` の intake (2)。親の観測 (--json 出力の項目) を追加。
- **実証根拠**: 子 Issue #4522 の case-close (2026-12-26)。merge 後の main の root での親の集計 (2026-12-26 12:26 JST): source profile は領域別の総数が 626 件 (tests/ 配下 103 件を含む) で、tests/ 配下を除くと 523 件となり checker の走査 523 件と一致した。link profile は総数 1167 件 (tests/ 配下 183 件を含む) で、tests/ 配下を除くと 984 件となり checker の走査 984 件と一致した。CLI の --json 出力の鍵は ok、failures、stats、warnings、rules のみだった。
