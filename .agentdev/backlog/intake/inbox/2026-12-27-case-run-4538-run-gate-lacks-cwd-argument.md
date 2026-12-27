---
id: 2026-12-27-case-run-4538-run-gate-lacks-cwd-argument
created_at: 2026-12-27T17:40:00+09:00
source: case-close capture (Issue #4538〔Epic #4536 / RU-0358 Wave 1〕の case-run。PR #4544 本文の Findings / Capture候補 の learning に記載された観測のうち、具体的な修正対象を intake として分離)
status: unreviewed
---

# run-gate.ts の子プロセス起動に cwd 指定の引数がない

- **課題**: `src/common/skills/agentdev-workflow-case-run/scripts/run-gate.ts` は子プロセスの cwd を指定する引数を持たず、scripts ディレクトリを cwd とする `bun run typecheck` 等は pwsh ラッパー (Set-Location + exit $LASTEXITCODE) 経由で実行する必要がある。run-gate の README に cwd 制約の記載がなく、每次の case-run で同じ手順の再発見が生じる。Epic #4536 では #4538 (PR #4544) の case-run と #4539 の case-close (`bun --cwd` 形式が usage 出力のみで型検査未実行になりやり直し) の 2 回で再発した。
- **期待する処分**: run-gate.ts への `--cwd` 相当の引数追加、または README への cwd 制約と pwsh ラッパー手順の明記の候補。既存 learning `2026-12-26-case-close-4528-bun-cwd-run-script-prints-usage-exit-zero-false-pass` と合わせて判断する。
- **出典**: PR #4544 本文 `## Findings / Capture候補` の learning (実行担当 DEL-4538-1 記載)。Issue #4538、Epic #4536。Issue #4539 の完了記録コメント 8115760271 (cond3-typecheck-v2 のやり直し記録)。
- **実証根拠**: PR #4544 本文 learning 記述。Issue #4539 の case-close で `bun --cwd` 形式が usage 出力のみで終了コード 0 となり、やり直して `bun run typecheck` を scripts dir の cwd で実行した旨が完了記録コメントに記載されている。
