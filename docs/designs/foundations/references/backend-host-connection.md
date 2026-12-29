---
title: バックエンド×ホスト接続構成
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/foundations/multi-host-canonical-model.md から参照される詳細仕様（遅延読み込み）。 -->

# バックエンド×ホスト接続構成

- 接続境界（seam）は Custom Tool 操作契約（GhRunner 型、operation-catalog.ts の20操作）に限定する。GitHub 実装と Local 実現の差し替えモデル（DEC-004、REQ-009-015/020）を両ホストへ適用し、新たなバックエンド抽象層と GitHub 互換ローカルサーバを導入しない（REQ-009-035）。
- Custom Tool を登録できないホストでは、ホスト接続領域の adapter が、engine が消費する既存の runner 契約（gh CLI の GitHub 実装と Local 実装が同じ境界で差し替わる契約）を既存の gh 用 runner で実装してつなぐ。GitHub 実行経路の選択・切替の仕組みは設けない。第2の backend 抽象層は追加しない。ワークフローは共通の操作契約のみを参照し、adapter には Tool と同じ VERIFY ならびに失敗時の意味を等しく適用する。agentdev_gh を参照する配布スキルを新ホストの動作保証から除外しない（REQ-099-023、REQ-011-001、REQ-011-005、REQ-011-008）。
- ローカルIssueの採番・状態写像・読み書きは共通の操作契約と検証 engine に接続し、ホスト別重複を実装しない。
- 選択したバックエンドに接続し、同じ Tool 名で両バックエンドを同時有効化しない（REQ-009-037 の同居対象外と、Custom Tool の Local 実現への差し替えは同居に非ずの既存解釈を維持）。

- agentdev-gh のホスト間接続について、共通処理（Tool engine への変換、入力検査、契約解釈）とホスト固有処理（OpenCode・Senpi 各自の登録、権限、実行文脈、失敗処理）を区別する。共通処理は共通原本領域が所有し、ホスト固有処理は各ホスト接続領域が所有する
- 同等試験の共通判定部分は共通側へ移設し、接続差の試験は各ホストが保持する。公開契約が両ホストで同一に保たれること（現行の主要接続試験の水準を下げないこと）、共通契約の検証とホスト固有の検証の区別、共通エンジンの試験と接続試験の目的の区別の文書化、重複していた管理箇所の削減を確認する。実ホストでの実測は要求しない（実施計画の前提条件1）
- 試験の目的区別（共通エンジン試験と接続試験）: 共通エンジンの試験（`src/common/` 配下。Tool 操作契約・fail-closed ゲート・VERIFY・バックエンド実装、および両ホストの登録 surface 経由で同一となる共通判定〔読み戻し検証、物理ラベル写像、終了経路、能力欠落の fail-closed。移設先は `src/common/tools/agentdev-gh/tests/four-combination-shared.ts`、`src/common/tools/agentdev-gh/tests/missing-capability-shared.ts`〕）と接続試験（`src/opencode/`・`src/senpi/` 配下。登録 surface の構築、実行 context 形の変換、ホスト向け投影パスの解決）を区別する。共通判定の本体は共通側 helper へ一元化し、各ホスト試験は接続差の検証のみを保持する
- 両ホストのツール説明（description）は共通原本の定数（`AGENTDEV_GH_TOOL_DESCRIPTION`）を単一参照とし、公開スキーマ（各 `REQUEST_PROPERTY_SCHEMA`）と併せて各ホストの契約テストが原本同一参照を固定する（J-001 型のツール説明・試験条件の二重保守による更新漏れの再発防止構造）

## Codex・Antigravity の GitHub 接続と保証範囲

- OpenCode・Senpi 向けの Tool 契約、バックエンド構成、既存 guard と検証水準を維持する。新ホストの GitHub 操作は、既存の Tool 契約と共通 engine を再利用して共通の agentdev_gh 操作契約に接続する。ホスト接続領域の adapter は既存の gh 用 runner を使う。
- Codex と Antigravity の GitHub 操作は共通の agentdev_gh 操作契約と既存の gh 用 runner に固定する。ホスト接続領域の adapter は gh 経路を呼び、ホストの GitHub プラグイン経路と経路の選択・切替の仕組みを実装しない。GitHub 操作の失敗は失敗として扱い、別の実行経路への暗黙の切替を行わない。既存の操作契約、入力検証、書込み後の読戻し照合と失敗の意味を維持する。
- gh 経路では gh CLI の既存の認証を使い、別途 PAT を要求しない。対象リポジトリへの認証と必要な権限を操作前に確認する。認証または権限が不足する場合は GitHub 操作を停止して構造化失敗を返す。結果が不明な操作をまたいで再開する場合は再開前に GitHub の状態を照合し、Issue、PR、コメント等の重複作成を防ぐ。照合で操作対象が一意に確定できた場合はその対象で処理を継続し、行われていないと確定できた場合は実行し、複数の候補が見つかる場合や照合できない場合は書き込まず停止して利用者の判断を求める。ホストごとの GitHub 操作手順を Markdown へ再実装せず、新たなバックエンド抽象層、GitHub 互換ローカルサーバ、agentdev_gh の MCP サーバー化、ADF 独自の MCP 接続を導入しない。
- 新ホストへ gh 書込み禁止 guard を移さない。終了時の品質ゲートは OpenCode 用 plugin に依存する検査を持たないため、選択したホストにかかわらず同一の必須検査を実施し、失敗を成功として扱わない。ワークフローの開始と GitHub 操作の接続は、OpenCode の併用と展開元を前提としない。未確認の能力は実証済みとせず、Antigravity の仕様検討は公開情報に限定する。
