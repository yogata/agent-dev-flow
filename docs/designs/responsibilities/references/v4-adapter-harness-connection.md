---
title: v4 adapter 経由の harness 接続
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/responsibilities/custom-tool-contracts.md から参照される詳細仕様（遅延読み込み）。 -->

# v4 adapter 経由の harness 接続

Custom Tool の操作契約（本 Design 既有）は、v4 では Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）を経由して harness へ接続する。現行の plugins/ による tool 登録配線（agentdev-gh-tool）がこの形態の OpenCode 実装例である。

adapter の追加は必要になった時点で行い、未使用 adapter を先回りして実装しない。種別契約の正は REQ-052、操作契約の正は本 Design、境界定義の正は responsibility-boundaries が所有する。

既存節（操作契約の構成要素・対象操作の境界・ローカル版実装差し替え・迂回防止）は不変とする。

## Codex・Antigravity の GitHub 接続

- Custom Tool を登録できない Codex・Antigravity では、ホスト接続領域の adapter が本 Design の操作契約を gh（既存の gh 用 runner）へ接続する。GitHub 実行経路は gh に固定されており、経路の選択・切替の仕組みを持たない。adapter には Tool と同じ VERIFY ならびに失敗時の意味を等しく適用し、操作前の承認と書込み後の読み戻しを維持する。
- 操作の前に gh CLI で対象リポジトリへの認証と必要な権限を確認し、不足する場合は操作せず失敗を返して利用者の判断まで停止する。操作の失敗は失敗として扱い、別の実行経路への暗黙の切替を行わない。
- adapter を新たな抽象層にせず、操作契約の正は本 Design、種別契約の正は REQ-052、境界定義の正は responsibility-boundaries とする。agentdev_gh の MCP サーバー化と ADF 独自の MCP 接続は行わない。
