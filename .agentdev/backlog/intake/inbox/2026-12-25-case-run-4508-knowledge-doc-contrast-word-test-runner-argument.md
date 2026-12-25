---
id: 2026-12-25-case-run-4508-knowledge-doc-contrast-word-test-runner-argument
created_at: 2026-12-25T20:25:00+09:00
source: case-run capture (Root Case #4508〔RU-0355〕の Wave 1 の子 Issue #4511 の PR 本文「Findings/ Capture候補」の intake 候補を親が登録)
status: unreviewed
---

# windows-bun-test-spawn-timeout-classification.md の影響範囲確認の文言に、現行契約で対比の前提が弱い「テストランナーへの引数」が残る

- **課題**: 「timeout 引上げ修正（RA-012 等）の影響範囲確認には、テストランナーへの引数のみでなくテストファイル内に固定記述された timeout 値の包含確認を含める」という文言は、コマンドライン引数の timeout とテストファイル内の固定値を対比している。コマンドラインの `--timeout` を非正規化した現行契約では対比の前提が弱まっているが、観測例の文言であり、子 Issue #4511 の訂正対象（再実行の手順）ではなかったため同 Issue では変更していない。
- **期待する処分**: 同文書の文言を現行の実行形態契約（テスト単位の timeout は試験側で明示指定する）に整合させる。判断は backlog-review に委ねる。反映先候補は `docs/knowledge/windows-bun-test-spawn-timeout-classification.md`。
- **出典**: PR #4514 本文「Findings/ Capture候補」の intake。
- **実証根拠**: `docs/knowledge/windows-bun-test-spawn-timeout-classification.md` の 20 行（「テストランナーへの引数のみでなく」）。観測日は 2026-12-25、main は c3c72e945。
