---
id: 2026-12-24-case-ready-4500-oracle-wait-and-continuation-hook
created_at: 2026-12-24T20:47:00+09:00
source: case-ready capture (Root Case #4500〔RU-0354〕の case-ready。QG-2 独立検証の委譲先の完了を待機中に観測)
status: unreviewed
---

# 読取専用サブエージェントの完了待機中に continuation が親エージェントを繰り返し起こす

- **課題**: case-ready の QG-2 独立検証の委譲では、親エージェントはサブエージェントの完了通知を受け取ってから結果を回収する。完了通知を待つ間、汎用の continuation（todo continuation）が親を複数回起こし、親は通知が来るまで待機中の応答を繰り返した。Root Case #4500 の case-ready では、委譲先の最終メッセージは 2026-12-24 11:21 UTC に完成していたが、完了通知は 11:34 UTC の時点ではまだ到着せず、その後に到着した（本文修正の書込みは 11:42 UTC）。待機中の親の挙動（完了通知まで QG-2 の判定と ready 遷移を行わないこと、準備のできた作業だけを進めること）は workflow には書かれていない。
- **期待する処分**: 候補は 2 つ。(1) case-ready の STEP-6 の委譲手順に、完了通知を受け取るまで QG-2 の判定と ready 遷移を行わず、待機中は本文の修正や削除を伴う操作をしない旨を明記する、(2) 現行どおり親の判断に委ねる。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: `src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md` の STEP-6 節（Epic の子 Issue 分割時のみの QG-2 独立検証委譲）。
- **実証根拠**: Root Case #4500 の case-ready（2026-12-24）。委譲先 session の最終メッセージの開始時刻は 11:21:13 UTC。11:27 UTC と 11:34 UTC の session 情報では委譲先に完了を示す変化がなく、親は continuation を複数回受けた。この間に親は QG-2 に依存しない準備作業（横断依存検査の実行、判定記録の作成、削除入力の作成）だけを進めた。
