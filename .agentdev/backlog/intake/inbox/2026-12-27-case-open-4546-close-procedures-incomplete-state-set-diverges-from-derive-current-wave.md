---
id: 2026-12-27-case-open-4546-close-procedures-incomplete-state-set-diverges-from-derive-current-wave
created_at: 2026-12-27T21:29:00+09:00
source: case-open capture (Root Case #4546〔RU-0359〕の case-open。要件定義の申し送りの対象外発見を監督指示により新たな観測として登録)
status: unreviewed
---

# close-procedures.md の現在 Wave 特定の未完了状態集合（pending / blocked / failed）が deriveCurrentWave の非終端判定（pending のみ）と一致しない

- **課題**: `docs/designs/commands/case-close/references/close-procedures.md` の現在 Wave 特定は「実行構成の未完了状態（pending / blocked / failed）の子 Issue が属する Wave のうち Wave 番号昇順で最も若い Wave。未完了がいない場合は次 Wave」と記す。一方、実装 `src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` の `deriveCurrentWave` は非終端を pending のみとして数え、blocked / failed の行が残る Wave は完遂扱いになり得る。Design の未完了の定義と実装の非終端の定義が一致せず、同一の実行構成表に対して Design と実装で現在 Wave の判断が分かれる可能性がある。
- **期待する処分**: Design の状態集合を実装に合わせるか、実装を Design に合わせるかを決める。RU-0359 の AG-014（再試行の pending 戻しの実行主体と時点）と RU-0360（再試行の条件）の確定後に、blocked / failed の行を残す Wave の扱いを再評価する。
- **出典**: Root Case #4546（RU-0359）の case-open。要件定義の申し送りの対象外発見（監督指示により本 Case では修正せず登録のみ。RU-0359 の設計PR は同節の末尾へ squash merge 後確認の節を追加するのみで、当該行は変更しない）。
- **実証根拠**: baseline main 55af1c670（2026-12-27）。(1) `docs/designs/commands/case-close/references/close-procedures.md` 15 行。(2) `close_mechanical_steps.ts` 1448〜1451 行の docstring「現在 Wave は非終端（pending）行を含む最小 Wave 番号。全行が終端状態の場合は null」と 1468 行 `if (parsed.status !== "pending") stat.terminal += 1;`。(3) `src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md` 15 行「永続状態（非終端行を含む最小 Wave）から決定的に導出する（script の deriveCurrentWave）」。
