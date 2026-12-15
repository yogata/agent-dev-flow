# 意思決定記録（Decision）

意思決定記録（Decision）のインデックス。
現行 Decision は `DEC-NNN`（3桁ゼロ埋め）のIDを使用し、過去版の ADR は tag `v2.11.0` と `v2:ADR-*` 表記で区別する（AG-010）。

## 現行 Decision

基本原則、管理方式、リリース条件は DEC-001 を基準とする。
個別 REQ/Design は憲章の原則へ照らして位置づく。
DEC-010、DEC-018、DEC-036、DEC-037、DEC-041、DEC-064、DEC-070 は欠番であり、対応する Decision ファイルは存在しない。DEC-010 は DEC-076 が、DEC-036 は DEC-073 が、DEC-037 は DEC-074 が、DEC-041 は DEC-075 が、DEC-070 は DEC-077 が、それぞれ現行内容として統合した後継 Decision を保持する。DEC-064 は実験前提に基づく既存統制変更原則の採用に関する判断であったが、現行の判断実体は DEC-067（仮説に基づく既存統制変更原則）が部分置換・継承しており、ファイルはスリム化整理で削除された。削除後の参照解決は Git 履歴で行う。



- [利用者向け要約（charter.md）](../guides/charter.md)

> この README は分類ビューであり、Decision 本文のSSoTではない（AG-014）。
> 基準は各 Decision ファイルである（REQ-001）。

## トピック別ビュー

> トピック別ビューは主要 Decision の選択掲載（話題ごとの導線）であり、全 Decision を網羅する一覧ではない。全 Decision の網羅一覧の正は、`docs/decisions/` 配下の各 Decision ファイルである。トピックへの掲載・非掲載はこの方針に従って判断する。

### 憲章・基本原則

- [DEC-001](DEC-001.md)（AgentDevFlow 憲章、hard governance の限定、新規統制追加原則）
- [DEC-009](DEC-009.md)（ADR から Decision への正規成果物モデル移行）
- [DEC-076](DEC-076.md)（Command / Workflow Skill / Capability Skill 責務3層分化と1:N分割原則）
- [DEC-032](DEC-032.md)（ADF 責務の三層モデルと Project Contract の論理ビュー・情報寿命モデル）

### 配布基盤・ソースモデル

- [DEC-004](DEC-004.md)（差し替え可能な I/O 境界）
- [DEC-006](DEC-006.md)（inspect 3-command 構成への正規化、extension 検査の3層責務分離）
- [DEC-012](DEC-012.md)（Extension を file-kind から workflow/capability responsibility へ再編）
- [DEC-014](DEC-014.md)（配布依存境界の多層 enforcement、IR-059 範囲と enforcement 経路の変更）
- [DEC-016](DEC-016.md)（導入系スクリプトの副作用ゼロ原則、provisioning 責務の利用者移転）
- [DEC-021](DEC-021.md)（scripts 公開入口の2本固定と安定契約、公開入口の構造境界と入口名の安定性）
- [DEC-023](DEC-023.md)（third-party Skill の分離管理と取得機構の導入、第三区分所有境界と参照点集約）
- [DEC-073](DEC-073.md)（意味判断・決定的実装・実行基盤の責務境界）
- [DEC-047](DEC-047.md)（textlint の共通実行基盤と依存の版固定）

### ワークフロー・委譲契約

- [DEC-003](DEC-003.md)（req_draft ソフトコントラクト原則）
- [DEC-008](DEC-008.md)（case-auto の限定的親判断解決、bounded parent decision resolution）
- [DEC-011](DEC-011.md)（STEP resume point と会話記憶非依存）
- [DEC-019](DEC-019.md)（一般処理の標準API委譲とADF固有意味論の所有境界、YAML 構文解析・再帰ファイル探索・CLI 引数解析の標準 API 委譲）
- [DEC-020](DEC-020.md)（GitHub Issue 共通管理単位の採用、追跡Issueと Case Issue の役割分離と論理スキーマ一元管理）
- [DEC-024](DEC-024.md)（変更誘発境界リスク分析の導入と検証契約への投影、case-specific risk を品質プロセスの第一級入力とする原則）
- [DEC-035](DEC-035.md)（v4 Quality / Verification / Evidence / Gate モデルへの分解、検査と証跡の品質境界）
- [DEC-038](DEC-038.md)（永続状態の配置と再構成）
- [DEC-039](DEC-039.md)（副作用の権限、冪等性、並行性）
- [DEC-075](DEC-075.md)（Wave 構成純度と実行並列上限の単一所有）
- [DEC-042](DEC-042.md)（case-auto 最大並列維持と同期逐次フォールバック禁止）
- [DEC-050](DEC-050.md)（マージ済みリモートブランチの削除と操作安全性）
- [DEC-053](DEC-053.md)（工程・成果物モデル）
- [DEC-055](DEC-055.md)（公開経路、内部工程、有限実行）
- [DEC-056](DEC-056.md)（移行時の意味保存と検証）
- [DEC-061](DEC-061.md)（パッチリリースと公開承認）

### 整合性・IR 体系

- [DEC-013](DEC-013.md)（IR 登録モデルの簡素化、tombstone 廃止 + lifecycle/enforcement/baseline_status 除去）
- [DEC-074](DEC-074.md)（変更・証拠・影響範囲の対応付け）
- [DEC-067](DEC-067.md)（仮説に基づく既存統制変更原則）

Decision Map（現行 Decision と過去版 ADR の履歴上の関連）。

| Decision | 関係 | 対象 | 説明 |
|-----|------|------|------|
| DEC-003 | relates-to | v2:ADR-0124 | req_draft ソフトコントラクトに関する過去版の決定 |
| DEC-004 | relates-to | v2:ADR-0130 | 差し替え可能な I/O 境界に関する過去版の決定 |
| DEC-006 | relates-to | v2:ADR-0135 | Project Extensions Architecture に関する過去版の決定（inspect-extensions 廃止後の責務移管先） |
| DEC-008 | relates-to | DEC-001 | case-auto 自走境界（決定4）の適用範囲内で bounded parent decision resolution を確定 |
| DEC-008 | relates-to | v2:ADR-0112, v2:ADR-0138 | case-auto 判断委譲に関する過去版合意履歴 |
| DEC-009 | relates-to | v2:ADR-* | ADR から Decision への正規成果物モデル移行。過去版参照は v2:ADR-* のまま維持（AG-010） |
| DEC-012 | relates-to | DEC-006 | 本 Decision 本文が宣言する関連（file-kind から workflow/capability responsibility への再編における前提）であり、frontmatter 上の関係宣言が欠けていた既存不整合の解消 |
| DEC-012 | relates-to | DEC-073 | Project Extensions を標準プロセス置換ではなく semantic extension point とする決定(2) をもって本 Decision の再編方針が v4 で拡張されたことを示す関連 |
| DEC-013 | relates-to | DEC-001 | 新規統制追加原則（決定4）との整合。本 Decision は lifecycle/enforcement の削除と新規存在条件の導入を伴う |
| DEC-013 | relates-to | DEC-006 | 意味検査移管（RU-IR-007）は DEC-006 の適用範囲拡張ではなく REQ-010-003/004、REQ-036-006〜016 の一般原則の適用 |
| DEC-013 | relates-to | DEC-009 | 旧 IR 状態モデル行群の RETIRE（詳細は DEC-013 本文・再配置記録参照）は DEC-009 CR-001（ADR→Decision 移行の ID 変更例外）の適用外、欠番維持 |
| DEC-014 | relates-to | DEC-001 決定4 | 配布依存境界の多層 enforcement に対する新規統制追加原則の7条件立証 |
| DEC-014 | relates-to | DEC-006 | DEC-006 の inspect 3-command 正規化と IR-056 の Project Extensions 検査分離を維持しつつ、IR-059 の範囲と経路を変更する後続決定。DEC-006 全体を置換しない |
| DEC-014 | relates-to | DEC-013 | IR 存在条件モデルに従い、IR-059 の範囲変更を本 Decision で確定 |
| DEC-051 | relates-to | DEC-075 | 子 Issue の開始条件（依存充足ゲート）と stage 3 の投入制御は DEC-051 が、Wave 構成純度と実行並列上限の単一所有は DEC-075 が所有する |
| DEC-062 | relates-to | DEC-001, DEC-009 | 現行 corpus の ID 形式記述（意味的不変）を参照する受理上限撤廃の新規決定。既存 ID・参照の改番は行わない |
| DEC-068 | relates-to | DEC-016 | 導入系スクリプトのプロビジョニングとネットワークアクセスを行わない決定を維持し、構成移行との責務を分ける |
| DEC-068 | relates-to | DEC-056 | 意味保存と検証の原則と整合する、将来の構成変更に対する移行手段の選択を定める |
| DEC-078 | relates-to | DEC-065 | 決定5 の IR-075 の執行時期と報告水準を部分置換する |
| DEC-078 | relates-to | DEC-001 | 段階的執行が決定4 の新規統制の7条件を満たすことを立証する |

## 過去版の履歴基盤

次の v2:ADR-01XX 群は tag `v2.11.0` 時点のアーキテクチャ基盤である（AG-010）。
過去版は `v2:ADR-*` 表記で区別し、本文は tag を参照する。
`v2:DEC-*` は生成しない。
現行 Decision との関係は上記 Decision Map に示す。

### tag v2.11.0 基盤ビュー

| ADR番号 | タイトル | ステータス | 作成日 |
|---------|---------|-----------|--------|
| v2:ADR-0101 | AgentDevFlow プラグイン名前空間の統一 | accepted | 2026-06-08 |
| v2:ADR-0102 | 実行時 / 編集時 関心分離 | accepted | 2026-06-08 |
| v2:ADR-0103 | 文書種別責務境界 | accepted | 2026-06-08 |
| v2:ADR-0104 | 実行時独立性 | accepted | 2026-06-08 |
| v2:ADR-0105 | OpenCode ソース・プロジェクション分離 | accepted | 2026-06-08 |
| v2:ADR-0106 | リポジトリローカルツールのための /repo/* 名前空間 | accepted | 2026-06-08 |
| v2:ADR-0107 | コマンド・スキル・テンプレート・スクリプト責任分界の正式定義 | accepted | 2026-06-08 |
| v2:ADR-0108 | オーケストレーションスキル作成基準の導入 | accepted | 2026-06-08 |
| v2:ADR-0109 | Epic Issue 本文を実行順序 SSoT とする設計 | accepted | 2026-06-08 |
| v2:ADR-0110 | DOC-MAP 採用判断 | accepted | 2026-06-08 |
| v2:ADR-0112 | サブエージェント委譲の一般化と委譲時最小契約 | accepted | 2026-06-10 |
| v2:ADR-0114 | case-run 実行責務の外部実行バックエンド委譲 | accepted | 2026-06-16 |
| v2:ADR-0123 | Design ライフサイクルと design-save の導入 | accepted | 2026-06-18 |
| v2:ADR-0124 | req_draft ソフトコントラクト原則: LLM推論消費・厳格スキーマなし | accepted | 2026-06-19 |
| v2:ADR-0125 | case-auto Wave 内並列子Issue実行モデル | accepted | 2026-06-20 |
| v2:ADR-0127 | case-auto 構成工程の委譲によるスケーラビリティ確立 | accepted | 2026-06-21 |
| v2:ADR-0128 | case-run の実行モデル: 実行担当サブエージェント委譲 | accepted | 2026-06-21 |
| v2:ADR-0129 | 複数 execution_unit 並列実行モデル | accepted | 2026-06-23 |
| v2:ADR-0130 | `agentdev-gh-cli` を差し替え可能な I/O 境界として確立 | accepted | 2026-06-23 |
| v2:ADR-0131 | ローカル版導入方式を link mode へ統一し生成方式を廃止 | accepted | 2026-06-23 |
| v2:ADR-0132 | コンフリクト解消モデル（3レベルエスカレーションと責務割当） | accepted | 2026-06-24 |
| v2:ADR-0134 | 配布物依存スキルの src 昇格方針 | accepted | 2026-07-03 |
| v2:ADR-0135 | Project Extensions Architecture | accepted | 2026-07-04 |
| v2:ADR-0136 | 配布物の harness 実行制御分離 | accepted | 2026-07-12 |
| v2:ADR-0137 | case-auto における case-run インライン実行（多重委譲回避） | accepted | 2026-07-16 |
| v2:ADR-0138 | case-auto オーケストレーション制御の AgentDevFlow 側集約 | accepted | 2026-07-19 |
| v2:ADR-0139 | REQ/Design 意味分類と正規所有モデル | accepted | 2026-07-22 |

v2 の superseded / deprecated ADR（v2:ADR-0111、v2:ADR-0113、v2:ADR-0126）および v2.11.0 以前に物理削除された v2:ADR-0001〜0023 の詳細は tag v2.11.0 を参照のこと。
