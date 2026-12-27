---
id: 2026-12-27-case-open-4546-integrity-skill-changed-description-omits-head-fallback-and-full-run-on-zero-files
created_at: 2026-12-27T21:29:00+09:00
source: case-open capture (Root Case #4546〔RU-0359〕の case-open。要件定義の申し送りの対象外発見を監督指示により新たな観測として登録)
status: unreviewed
---

# repo-agentdev-integrity の SKILL.md の `--changed` の説明は HEAD 差分へのフォールバックと変更 0 件時の全規則実行を記載せず、cli.ts の動作とずれている

- **課題**: `src/common/skills/repo-agentdev-integrity/SKILL.md` 13 行目（`.opencode/skills/repo-agentdev-integrity/SKILL.md` は copy 投影）は差分実行を「ステージング変更に対応するルールのみ実行し、対象外のみの変更は即時 Exit 0」と説明する。実装の `scripts/cli.ts` は、staged が空のとき `git diff --name-only HEAD` へフォールバックし（getChangedFiles）、`engine/runner.ts` の selectRules は変更ファイル 0 件のとき全規則を選択する。help テキスト（cli.ts 142〜144 行）はフォールバックを記載するが、SKILL.md は記載しない。commit 後の worktree では全規則実行になり、未 commit の編集が残ると差分実行へ変わるという実態が SKILL.md から読み取れない。
- **期待する処分**: SKILL.md の `--changed` の説明を cli.ts の help と実装（HEAD 差分フォールバック、変更 0 件時の全規則実行、非対象のみの変更の即時 Exit 0 が成立する条件）に合わせる。既存の intake item `2026-12-26-case-open-4518-check-integrity-changed-mode-sees-zero-files-after-commit.md` は case-open 手順側の課題を扱い、本 item は SKILL.md の説明の側を扱う。
- **出典**: Root Case #4546（RU-0359）の case-open。要件定義の申し送りの対象外発見（監督指示により本 Case では修正せず登録のみ。RU-0359 の AG-006 により case-open の Design は `--changed` を指定せず全量実行を使う）。
- **実証根拠**: baseline main 55af1c670（2026-12-27）。(1) `src/common/skills/repo-agentdev-integrity/SKILL.md` 13 行。(2) `src/common/skills/repo-agentdev-integrity/scripts/cli.ts` 142〜144 行（help）、193〜202 行（getChangedFiles）、252〜254 行（changedFiles の選択）。(3) `src/common/skills/repo-agentdev-integrity/scripts/engine/runner.ts` 93〜95 行（`if (changedFiles.length === 0) { return { selected: [...rules], skipped: [], nonTargetOnly: false }; }`）。(4) 同 script の全量実行（`--root` 指定）の報告は「実行モード: full」「走査ファイル: 1062 件、変更ファイル: 0 件」「実行ルール: 23 件（skip 0 件）」（Case #4546 の case-open で 78ca75a3f に対して実行）。
