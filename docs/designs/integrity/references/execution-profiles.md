---
title: 実行プロファイルと Workflow ツールマトリックス
status: accepted
created: "2026-12-03"
updated: "2026-12-26"
---

# 実行プロファイルと Workflow ツールマトリックス

> 本ファイルは ../integrity-contracts.md（整合性契約）から分離した単一トピックの詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## Workflow × 使用ツールマトリックス

本セクションは全 workflow の使用検査ツールを肯定表現で一元管理する SSoT であり、各 workflow Design から参照される。
case-ready/case-revise（Definition 保存の内部責務）/case-run/case-close の各コマンドは対象ファイル種別に応じた最小監査範囲を定義し、case-run/case-close は永続文書更新を契機に検査する。

| workflow | 検証エンジン cli.ts --workflow（targeted docs guard。明示対象指定） | 検証エンジン cli.ts（IR-056 として統合） | 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） | test_strategy |
|---|---|---|---|---|
| case-ready / case-revise | ✓（REQ/Decision/Design files） | — | — | — |
| case-open | — | — | — | — |
| case-run | ✓（docs/** 変更時、--workflow case-run） | ✓（src/common/{commands,skills}/** 変更時、IR-056） | — | ✓（Issue 完了条件検証） |
| case-close | ✓（PR files、--workflow case-close） | ✓（src/common/{commands,skills}/** 変更時、IR-056） | — | ✓（QG-4 完了条件確認） |
| req-define | — | — | ✓（全体監査、検証手順） | — |
| /repo/docs-check | ✓ | ✓ | ✓（全体監査） | — |

全セル肯定表現（✓ または —）を使用する（REQ-010-002, REQ-010-003 準拠）。
検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） 列は req-define と /repo/docs-check のみ ✓ とし、他 workflow は — で「使用しない」を暗黙表現する。

参照元 workflow Design 一覧（各 Design から本マトリックス表を参照）:

- [commands/case-open.md](../../commands/case-open.md)
- [commands/case-ready.md](../../commands/case-ready.md)
- [commands/case-revise.md](../../commands/case-revise.md)
- [commands/case-run.md](../../commands/case-run.md)
- [commands/case-close.md](../../commands/case-close.md)

## 実行プロファイル分離

検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） は3つの実行 profile（source/installed/release）を取り、原本検査、配置後検査、公開前検査（release projection の検査）を区別する。
各 profile における配布依存境界検査の契約（source/installed/release projection の分離、検査エラーの gate-not-passed 扱い、release profile の公開前検査における違反残存時の成功経路非保持）は `integrity/distribution-boundary.md` が正規所有する（DEC-014 決定5..7）。

### CLI

```text
bun run 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） --profile source
bun run 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） --profile installed
bun run 検証エンジン cli.ts（旧 check_integrity.ts は rules レジストリへ分割統合、DEC-065 決定3） --profile release
```

`--profile` 未指定時は `source` とする。
`release` は検査対象の指定を必須とする。
各 profile と検査対象の指定は report（JSON / Markdown）へ記録する。

### source profile

原本（`src/common/` と各ホスト接続領域（`src/opencode/`、`src/senpi/`、`src/codex/`、`src/antigravity/`）、docs、repo-local checker/tests）を直接検査する。各ホスト接続領域は選択対象となるエージェントの原本であり、欠落している場合は NG にする。

- `.opencode/commands/agentdev/`、`.agents/skills/agentdev-*` が存在しないことを NG にしない（worktree 等）
- 原本ディレクトリや必須ファイルが欠落している場合は NG
- 配布依存境界検査（check_distribution_boundary）の source profile の列挙範囲は、配布依存境界 Design「配布テキスト成果物の対象モデル」節の領域表の原本の領域とする。全ての原本領域で tests/ 配下を検査対象外とする。junction の参照先が原本の領域に含まれない配置、参照先が存在しないか読めない junction、走査中に読めないディレクトリ、原本の領域の欠落は adapter-failure として報告する
- source/projection 一致検査、IR-058（distribution-untracked-skill）、broken-junction、junction-scan-coverage は対象外。report へ `ProfileScope` info として明示する
- runtime 参照検査は原本を直接対象とし、配置先からの fallback によって欠落を隠さない（`resolvePathWithFallback` は source profile 既定の挙動を保つ）

### installed profile

原本（`src/common/` と各ホスト接続領域）と、導入先で選択したエージェントの配置先（`.opencode/`、`.agents/skills/`、`.agents/agentdev/`）を比較し、配置漏れを検出する。Senpi の配置先は接続投影 `.agents/agentdev/senpi` と入口投影 `.agents/skills/` へ集約され、トップレベルの `.senpi/` は比較対象に含めない。比較対象は導入先の .agentdev/install-state.json の選択の記録（`selectedAgents`）に従わせる。選択したエージェントごとに `projection_missing`、`projection_extra`、`content_mismatch` を報告する。選択されていないエージェントの配備物の欠落は NG にしないが、選択されていないエージェントの配置先に ADF の管理資産（`agentdev-*`、`.agents/agentdev/`）が残っている場合は `projection_extra` として報告する。利用者の資産は余分な管理資産に含めない。

- 選択したエージェントの配置先ごとに原本と配置先を対応づける。`cmdDir` は OpenCode を選択した場合に `.opencode/commands/agentdev` へ、Codex・Antigravity を選択した場合に `.agents/agentdev/common/commands/agentdev` へ直接解決し、原本 fallback を無効化する。選択していない配置先の command ディレクトリは要求しない。
- 次を NG として報告する: `projection_missing`（原本に有て配置先に無い）、`projection_extra`（配置先に有て原本に無い、`repo-*` repo-local skill は除く）、`content_mismatch`（原本と配置先で内容が異なる）、`broken_junction`（配置先の junction/symlink が解決不能）、`missing_required_dir`（原本必須ディレクトリ欠落）
- 配置先が存在しない場合は NG とし、原本 fallback だけで成功扱いにしない
- Windows junction は `realpath` で実体を比較する（健康な junction で `content_mismatch` が発火しないようにする）

### release profile

公開対象版（公開する tag/commit）の Git tree を release projection として検査する。tree の内容は `git archive` と等価であり、ADF は ZIP 等の配布アーカイブを生成・管理しない。本 profile は archive の展開と install を伴わない tree 検査であり、候補 tree のスクリプトを実行せず、checker（`repo-agentdev-integrity`）は host 側のものを使う。
検査の実行時点は Release 草稿（release_create）の作成後、公開（release_publish）の前であり、違反残存時は公開に進まず、検査エラーも公開を妨げる（fail-closed）。判定条件は信頼済み候補側と統一する。
本検査に選択の軸は存在せず、release projection は全エージェントの配布対象を含む。選択ごとの欠落・余分な配置・内容不一致の検出は導入先の install / check / dry-run が担う。
検査契約の原本は `integrity/distribution-boundary.md`「公開前検査」節であり、公開経路の呼び出し点は `scripts/self/release/trusted-distribution-gate.ps1`（Git OID 指定）である。

### 検出力回帰マトリクス（§7.7.1）

profile 分離によって検出力が低下していないことを保証するため、意図的 violation を各 profile へ投入し、期待する NG が必ず発生することを照合する。
このマトリクスは必須ゲートであり、いずれかのセルで期待 NG が発生しない場合は検出器の変更を完了扱いにしない。

## IR-020 移管に伴う追記（2026-11-15）

IR-020（基準既知（baseline-known）と新規 finding の区別）は本 Design へ移管して廃止した（Epic #4054、RU-0278）。のちに baseline 機構自体が撤廃された（Epic #4126 Phase 4、REQ-010-074/079）。IR-020 が担っていた「baseline 既知と新規 finding の区別」は、移管先節の撤廃に伴い現行では管理対象外である（検出違反は全件を新規扱いで直接修正する）。IR-020 は独立の機械検出を持たず、検出器名義は IR-055（checkRuntimeUnresolvedReference）と共用であったため、本移管に伴う検出器変更はない（annotateIrIds の IR-020 名義除去は検出挙動不変の参照整理である）。IR-020 本文が基準集合として参照していた旧パス記述は移管対象から除外した。旧基準集合（ng-baseline.json・ir-055-baseline.json）は baseline 機構の撤廃（REQ-010-074/079、Epic #4126 Phase 4）に伴い削除済みであり、現行に基準集合は存在しない。検出違反は全件を新規扱いで直接修正する。
