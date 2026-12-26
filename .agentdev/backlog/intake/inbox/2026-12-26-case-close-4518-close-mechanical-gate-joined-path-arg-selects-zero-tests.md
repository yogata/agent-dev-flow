---
id: 2026-12-26-case-close-4518-close-mechanical-gate-joined-path-arg-selects-zero-tests
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。終了判定の機械工程の 1 回目と 2 回目の失敗の原因の調査から)
status: unreviewed
---

# close_mechanical_steps の gate の位置引数に空白を含む 1 引数を渡すと bun test が試験を 0 件選択して終了コード 1 になる。--validate-input は通過し、報告に失敗明細は残らない

- **課題**: `close_mechanical_steps.ts` の integrityGates に、2 つの対象パスを 1 つの引数に連結した文字列 (`"./.opencode/plugins/ ./scripts/"`) を位置引数として渡すと、bun test は試験を 1 件も選択せずに終了コード 1 で終わる (fail-closed)。`--validate-input` と通常実行が行う gate 引数契約の事前検査は、既知の flag (`--root`、`--input` など) の値だけを検査し、位置引数は検査対象外のため、どちらも通過する。報告は gate の終了コードと stdout だけを保持し、失敗明細 (`Test filter "./.opencode/plugins/ ./scripts/" had no matches in --cwd=…`) は stderr にあるため報告からは読み取れない。終了コード 1 と報告だけでは、製品の試験の失敗と入力の誤りを区別できず、原因の特定に同じ引数での単独の再現が必要だった。
- **期待する処分**: gate の位置引数に空白を含む引数を検出して fail-closed とする検査を、`--validate-input` と通常実行の両方に加えるか否か。報告への stderr の保持は既存の intake (2026-12-25-case-close-4508-close-mechanical-report-keeps-stdout-only-no-test-counts) の対象であり、本項では重複して起案しない。
- **出典**: Root Case #4518 の case-close の終了判定の機械工程 (2026-12-26)。完了記録コメント 8084957047 の「終了判定の機械工程と Issue の close」の 1 回目と 2 回目。
- **実証根拠**: `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` の 407〜416 行 (`runValidateInputOnly`)、1692〜1694 行 (通常実行の事前検査)、1954〜1960 行 (`integrityResults[gate.name] = { exitCode: result.exitCode, stdout: result.stdout }`)。`src/common/skills/agentdev-artifact-validation/scripts/lib/gate-execution.ts` の 150〜164 行 (既知 flag の契約の一覧)、190〜204 行 (`preValidateGateSpecWithContracts` は既知 flag の値のみを検査し、未知 flag と位置引数は検査対象外)。1 回目の実行 (2026-12-26 13:55:24〜13:57:05 JST) と 2 回目 (14:01:46〜14:03:28 JST) は、`bun-test-split-3-root-guards` だけが終了コード 1、stdout は `bun test v1.3.6 (d530ed99)` の 1 行で、機械受理は違反コード `uncovered-failure-origin` で受理されなかった。実行前の `--validate-input` は 2 回とも ok true (13:54:32 JST、14:01:46 JST)。同じ 1 引数での単独の再現 (13:58:29 JST) は stderr に `Test filter "./.opencode/plugins/ ./scripts/" had no matches in --cwd=…` を出して終了コード 1 (52 ms)。2 つのパスを独立した引数にした 3 回目 (14:05:49〜14:10:25 JST) は 10 step すべて pass で終了コード 0。
