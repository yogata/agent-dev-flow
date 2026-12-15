---
id: 2026-12-15-case-close-4461-case-ready-git-tests-flaky-5s-timeouts
created_at: 2026-12-15T23:17:00+09:00
source: case-close capture (Root Case #4461、PR #4463 本文「Findings/ Capture候補 / intake」の stage 3 初回実行の不安定観察と、case-close 機械工程 1 回目・2 回目の失敗)
status: unreviewed
---

# case-ready scripts の実 Git 操作を伴う試験が、bun の既定 5 秒 timeout で間欠的に失敗する

- **課題**: case-ready scripts の試験 suite が不安定である。stage 3 の初回実行で 1 失敗（失敗名は未 capture、以後 5 回連続で合格）。case-close の pre-merge 機械工程の 1 回目と 2 回目では `accept_definition_checks_git.test.ts` の 2 試験が bun の既定 5 秒 timeout で失敗した（git clone の停止を伴う）。単独実行では branch と base のいずれも 20 回連続で合格した
- **期待する処分**: (1) 当該試験の timeout 依存の解消（実 git 操作を伴う試験に個別 timeout を設定するか、模擬に置き換えるかの判断）、(2) 失敗時の失敗名とメッセージの capture を gate ログに残す運用。`2026-12-15-case-close-4461-targeted-docs-guard-adjacent-tests-5s-timeouts.md`（targeted docs guard の直後に発生する件）と併せて扱う
- **出典**: PR #4463 本文「Findings/ Capture候補 / intake」。Root Case #4461 の case-close 機械工程 1 回目・2 回目（exit 1）
- **実証根拠**: 機械工程の gate ログ（workflow-case-ready-scripts-tests の stderr に timeout を示す行。case-close の tmp 掃除で削除）。単独 loop 実行は branch と base で各 20 / 20 合格。3 回目と再発行実行（targeted docs guard を最後に実行する順序）では 59 pass / 0 fail。既存 inbox 記録 `2026-12-01-load-dependent-flaky-list-additions-w6.md` は accept_definition_checks の実 Git 試験を負荷依存 flaky の追加候補に挙げている
