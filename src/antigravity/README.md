# src/antigravity/（Antigravity ホスト別接続領域）

Antigravity ホスト向けの接続を配置する領域である。ホスト接続領域の配置契約（公開入口、Tool 登録、plugin/hook、引数・結果・実行 context の変換）は、マルチホスト原本モデル Design（`docs/designs/foundations/multi-host-canonical-model.md`）を正とする。共通原本（業務契約・本文、template、Tool engine、guard 共通判定）は `src/common/` に配置されており、本領域は接続の配線のみを担う。

Antigravity の入口構成（`.agents/skills/`）は公開資料に基づく静的検討による。実機での確認項目と期待結果はマルチホスト運用ガイド（`docs/guides/multi-host-operations.md`）が提供する。

## 配置内容

| パス | 内容 |
|---|---|
| `skill-discovery/` | Skill 探索・読込と公開 command 入口の接続。共通原本の契約（`src/common/skills/agentdev-skill-resolution/`）へ、Antigravity 公開入口（`.agents/skills/`）と指定 workspace の束縛を行う接続。解決規則は共通原本側に置き、本領域では重複実装しない |
| `github/` | GitHub 接続 adapter。Custom Tool を登録できない Antigravity のために共通の agentdev_gh 操作契約（engine・VERIFY）を提供する接続。GitHub プラグインの tool 面は公開情報で確認できないため能力表が全操作を未確認として停止させ、実機確認後に能力表と対応付け（`antigravity-plugin-mapping.ts`）を更新して接続する。操作契約・fail-closed ゲートは共通 Tool engine が所有し、本領域は接続の配線のみを担う |
| `document-management.md` | 文書管理の接続指示。Antigravity 上で command を適用する際の workspace 確認・command 全文の適用・全条件適用・副作用前の拒否規則 |

## 公開入口

Antigravity の公開入口は `.agents/skills/` 配下のスキル投影である。公開9コマンド（req-define、backlog-auto、case-auto、phase 系5操作、migrate）は `agentdev-workflow-<業務名>` スキルを公開入口とする。入口は command 全文（`src/common/commands/agentdev/<業務名>.md`）と委譲先 Workflow Skill と無改変の引数を返す。

導入先への投影は installer が行う。入口投影 `.agents/skills/` は全4エージェントの共通配置であり、選択集合が空でない限り（配置前に空選択は拒否される）共通原本（`src/common/skills/`）の `agentdev-*` スキルがジャンクション投影される。Antigravity 接続領域（`.agents/agentdev/antigravity`）の接続投影は `-AgentHosts` で Antigravity が選択された場合に配置される。本領域は repo 内で検証可能な接続のみを配置する。GitHub 操作はホスト接続領域の adapter（`github/`）が共通の agentdev_gh 操作契約に接続するが、Antigravity の GitHub プラグインの tool 面は公開情報で確認できないため全操作が停止する。実機での能力確認は利用者が行い、確認後に能力表を更新して接続する（案内は共通案内スキル `agentdev-host-github-guidance`）。プラグイン利用不能時の停止と gh 経路への切替（`scripts/switch-github-route.ps1`）は Codex と同じ規則に従う。

## 拘束条件

- 本領域に共通業務 Workflow 本文・Capability Skill 本文・command 業務契約・template を重複配置しない（独立編集構造を持たない）
- 本領域の `.ts` は `src/common/`（共通原本）と `node:` 組込みモジュールのみを参照する。他ホスト接続領域（`src/opencode/`、`src/senpi/`、`src/codex/`）は参照しない（横断構造テストで固定）
- 業務名（req-define、case-auto 等）と引数の意味を維持し、表記が異なる場合は同じ Workflow Skill へ到達させる
- textlint の事前書き込み hook、gh 書き込み guard、配布境界 guard、third-party 取得機構の4種を本ホストへ登録しない（品質確認は既存の終了時ゲートを利用）

## テスト実行

```bash
bun test ./src/antigravity/   # cwd: repo root
```
