---
id: 2026-12-28-case-ready-4566-draft-implementation-path-verify-with-git-ls-files
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。実行契約の確定時に要件ドラフトの RA・TS の実装パスの誤りを検出した運用から)
status: inbox
---

## 2026-12-28: 要件ドラフトの RA・TS の実装パスは AG と一致しているとは限らない。case-ready は子 Issue へ展開する前に git ls-files で実在を確認し、訂正注記は確認に用いたコマンド結果を根拠に書く

- **問題事象**: 要件ドラフトの RA-004（responsibility・ownership_hints）と TS-007・TS-009（検証方法）が `src/common/skills/repo-agentdev-integrity/scripts/rules/ir-063.ts`・`scripts/rules/ir-071.ts` を実装パスとして記し、AG-007・AG-009 は正しい `rules/ir-063.ts`・`rules/ir-071.ts` を記していた。case-open は所有ファイルの内容の前提一致を確認したがパスの実在を機械確認せず、Root Case 本文へ「ir-071.ts のパスは RA-004 の scripts/rules/ir-071.ts が正」と誤った訂正注記を追記した。
- **発生局面**: case-ready（実行契約の確定。子 Issue の主な変更対象・実現方針・検証方法への RA・TS の展開）。
- **検知方法**: `git ls-files src/common/skills/repo-agentdev-integrity/rules/ir-063.ts src/common/skills/repo-agentdev-integrity/rules/ir-071.ts` が両パスを返し、`git ls-files src/common/skills/repo-agentdev-integrity/scripts/rules/` が `rules.test.ts`・`untracked-residue.test.ts` のみを返したことによる。
- **根本原因**: req-define のドラフト生成で AG と RA・TS のパスが別々に書かれ、保存前のパス実在確認がないこと。case-open の所有ファイル確認が内容の前提一致に限られ、訂正注記の根拠（コマンド結果）を本文へ残さなかったこと。
- **自律対応内容**: 子 Issue #4570 と Epic #4566 の本文へ `rules/` 配下を実在パスとして明記し、ドラフトの `scripts/rules/` 配下の記載が誤りであることを「後続への引継ぎ事項」へ記録した。検索はパスを限定しない `git grep` のため検証方法への影響はない。軽微判断として判定根拠コメントへ記録した。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 要件ドラフトのパスは鵜呑みにしない。case-open と case-ready は ownership_hints・responsibility・検証方法に含まれるリポジトリ内パスを `git ls-files` で実在確認してから本文へ展開する。他工程の記事を訂正するときは、誤りと正の根拠（コマンドと結果）を本文へ併記する。
- **再発条件**: req-define が RA・TS へ実装パスを手書きする Case。
- **予防策候補**: req-define の保存前検証と case-open の所有ファイル確認へパスの実在確認を加える（intake に登録した）。
- **想定反映先**: `agentdev-workflow-req-define` references、`agentdev-workflow-case-open` references
- **関連**: Root Case #4566、子 Issue #4570、intake `2026-12-28-case-ready-4566-req-define-draft-path-drift-ra-ts-scripts-rules-vs-rules`
- **タグ**: `#case-ready` `#req-define` `#実行契約`
