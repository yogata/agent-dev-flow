---
title: マルチホスト原本モデル（共通原本とホスト別接続の分離）
status: accepted
created: 2026-10-02
updated: 2026-12-06
---
<!-- ADF-COVERS(design): REQ-099-001, REQ-099-002, REQ-099-003, REQ-099-004, REQ-099-005, REQ-099-006, REQ-099-007, REQ-099-008, REQ-099-009, REQ-099-010, REQ-099-011, REQ-099-012, REQ-099-013, REQ-099-014, REQ-099-015, REQ-099-016, REQ-099-017, REQ-099-018, REQ-099-019, REQ-099-020, REQ-099-021, REQ-099-022, REQ-099-023, REQ-099-024, REQ-099-026, REQ-099-027, REQ-099-028, REQ-099-029, REQ-099-030, REQ-099-031, REQ-099-034, REQ-099-035, REQ-099-036, REQ-099-037, REQ-099-038, REQ-099-039, REQ-099-040, REQ-099-042, REQ-099-043 -->
<!-- ADF-COVERS(design): REQ-002-007, REQ-002-008, REQ-002-009, REQ-002-019, REQ-002-045, REQ-002-047（REQ-002-047 の配備形態面。配布依存境界の検査モデル面は runtime-package-boundary.md が維持） -->
<!-- ADF-COVERS(design): REQ-009-015, REQ-009-016, REQ-009-019, REQ-009-020, REQ-009-036, REQ-009-040, REQ-009-042（link 元原本・installer 配置対象選択面。実行手順詳細は runtime-package-boundary.md・install-script-usability.md が維持） -->
<!-- ADF-COVERS(design): REQ-018-001（構造系テスト fallback の fallback 先を共通原本へ更新する面） -->

# マルチホスト原本モデル（共通原本とホスト別接続の分離）

## 目的

ADF 共通原本（src/common/）とホスト別接続領域（src/opencode/、src/senpi/、src/codex/、src/antigravity/）の配置契約、投影モデル、バックエンド×ホスト接続構成、guard 編集解釈の分離を定義する。REQ-099（マルチホスト併存）の実現構造を所有し、意思決定の原本は「ADF 共通原本とホスト接続領域の分離」Decision が所有する。

## 共通原本領域の配置契約（src/common/）

- 共通の Workflow Skill、Capability Skill、Command の業務契約・本文、template、共有可能な Tool engine（agentdev_gh の GitHub 実装と Local 実現）、guard の共通判定を配置する。
- 共通原本は host 非依存とし、配布物の harness 非依存性（harness 分離モデル Design）に従う。ホスト名、起動 API、実行制御パラメータを本文に固定しない。
- ホスト別コピーの業務手順を独立編集する構造を持たない。両ホストの公開入口は同じ業務契約を参照する。

## ホスト接続領域の配置契約（src/opencode/、src/senpi/、src/codex/、src/antigravity/）

- 公開入口（Command の薄い接続）、Tool 登録、plugin/hook または extension、引数・結果・実行 context の変換を配置する。
- ホスト固有の起動 API、category／agent 選定、通知・継続・取消の扱い、品質実行入口は、限定された実行設定・reference に集約する。
- ホスト接続領域の `.ts` は共通原本（`src/common/`）、自領域の相対参照、`node:` 組込みモジュールのみを参照し、他のホスト接続領域を参照しない（領域間の非参照境界）。ホスト接続領域の列挙は git 管理対象の 4 領域（`src/opencode/`、`src/senpi/`、`src/codex/`、`src/antigravity/`）を正とし、git 非追跡の領域は列挙対象外とする。横断構造テスト（接続試験）がこの非参照境界と参照する領域への fixture 拒否を検査する。
- OpenCode 用 plugin/hook の原本は src/opencode/plugins/ 配下（REQ-002-045）。他ホスト用は当該ホスト接続領域に同等の位置づけで配置する。

### Codex・Antigravity の配布接続

- Codex・Antigravity のホスト接続領域は文書管理、コマンド、スキルの公開接続を所有する。ホスト非依存の業務・安全・品質の原本は src/common/ に保ち、両ホストの業務原本を複製しない。
- Senpi と同様にスキル名を入口とし、呼出し対応表で業務名と引数を共通コマンド契約に写す。対応スキルに重複していない入力契約、編集範囲等も入口で適用する。
- 配布実行面の .opencode/ 参照を用途・適用ホスト別に記録する。ホスト固有の参照は接続に閉じ、共通実行に必要な参照は共通原本または選択ホストの接続先へ解決する。既存 OpenCode 専用参照は必要な範囲に限って維持する。
- 既存能力と要求される契約の対応をホスト別に記録する。ADF から取り込んだ機能は対応根拠を明示し、ホストに同等機能がある場合は不足と判断した理由を添える。

## 投影モデルと installer 対象選択

投影の形態は junction 投影（`src/common/skills/agentdev-*` → `.agents/skills/agentdev-*`）と copy 投影（repo-local 原本の実ファイルコピー）の2系統がある。スキルの入口投影は4エージェント（OpenCode、Senpi、Codex、Antigravity）の共通配置 `.agents/skills/` へ統一し、ホスト別の複製入口投影（`.opencode/skills/agentdev-*`、`.senpi/skills/agentdev-*`）は配置しない。4エージェントはいずれも `.agents/skills/` を読めることを前提とする。この前提の実機確認の範囲は「新ホスト対応の検証」節と REQ-099-024 の保証範囲に従い、本節の記述はこの前提を超える保証をしない。copy 投影は repo-local・配布対象外の原本（repo-agentdev-integrity 等、`repo-*` carve-out 対象）に適用し、原本と投影の両方を git 管理する。copy 投影の整合は IR-016（ファイル集合・内容一致）と IR-068（skill-projection-manifest.yaml の copy_projections 登録突合）が検査する（DEC-065 決定3、REQ-002-020 の限定例外）。

- installer（scripts/install.ps1、scripts/self-sync.ps1）は単一公開入口と check/dry-run/apply を維持する。対象リポジトリへ導入・同期する場合は、配置対象を OpenCode、Senpi、Codex、Antigravity の4エージェントから選び、各エージェントの単独と空でない全組み合わせを指定できる。全てを外した空の選択は選択肢に含めない。OpenCode のみ、Senpi のみ、両方の既存選択と明示指定による変更は同じ意味で保つ。Codex・Antigravity は、利用者が選んだリポジトリに選択したホストのみ投影する。ホーム全域への投影は行わない。新ホスト間および既存ホストとの管理境界を分離する。
- 選択の入力と解決は scripts/install.ps1 および scripts/self-sync.ps1 が担う。OpenCode と Senpi は `-Hosts`（`none`、`opencode`、`senpi`、`both`）、Codex と Antigravity は `-AgentHosts`（`none`、`codex`、`antigravity`、`both`）で受け付け、両者を1つの選択集合へ解決する。`-Hosts none` は OpenCode・Senpi を選ばない指定であり、Codex・Antigravity だけを選ぶ指定を可能にする。両方とも `none` の空の選択は拒否する。scripts/install.ps1 の新規導入では対話ウィザードで4エージェントを個別に問う。非対話で起動して選択が省略された場合は指定方法を案内し、更新や self-sync で省略された場合は記録された選択（または配置検出、未配置の本体リポジトリは OpenCode のみ）を維持する。更新でどちらかの引数だけを指定した場合は、省略された引数のエージェント群は記録された選択を維持し、指定された引数のエージェント群だけを置き換える。新規導入でどちらかの引数だけを指定した場合は、もう片方の引数の指定方法を案内する。
- 選択の集合は成功した適用の後に導入先の .agentdev/install-state.json へ記録し、check、dry-run、apply で共有する。記録は4エージェントの選択集合1つ（空でない `selectedAgents`）を基準とし、Codex と Antigravity の選択を個別に含む。check と dry-run は記録を変更しない。同じ選択の再実行で配置に差を出さない。記録が読めないまたは値が不正な場合は選択を推定せず、明示選択を求めて停止する。
- 選択の記録がない既存導入では、接続投影（OpenCode の `.opencode/`、Senpi の `.agents/agentdev/senpi`、Codex の `.agents/agentdev/codex`、Antigravity の `.agents/agentdev/antigravity`）と、既存の記録に残っている Codex・Antigravity の選択（`agentHosts`）から選択を補助的に判定し、確定できる選択は保持する。入口投影 `.agents/skills/` は4エージェントの共通配置であり、どのホストが選択されているか確定できないため、選択判定の材料に含めない。確定できない場合は選択を推定せず、明示選択を案内して停止する。記録に選択がある場合は記録を基準とし、配置からの推定で選択を置き換えない。
- エージェントの切替は管理対象の配置だけを変更する。切替の dry-run が示した内容を apply が反映し、その後の check に合格する。原本、利用者の設定とスキル、残すエージェントの資産を保持する。チェックアウト版で除去するのは管理リンクと installer が生成した補助ファイルに限る。記録にない配布コピー、記録から変わっている配布コピー、所有を確認できない資産は保持して処理結果に衝突を示し、apply を正常終了させず、選択の記録を更新しない。
- 入口投影 `.agents/skills/` は4エージェント（OpenCode、Senpi、Codex、Antigravity）の共通配置であり、選択が空でない限り配置する。同じリポジトリを開いた選択外のホストからも共通スキルが見えることを許容する。接続投影（`.opencode/`、`.agents/agentdev/senpi`、`.agents/agentdev/codex`、`.agents/agentdev/antigravity`）は選択されたホストごとに配置し、選択から外れたホストの接続投影を除去する。`.agents/agentdev/common` は Codex または Antigravity が選択に残る限り保持する共有配置であり、Senpi を選択している場合も Senpi 接続モジュールの依存先として配置する。Senpi・Codex・Antigravity のすべてを選択から外して切り替えたときは、依存するホストがなくなった `.agents/agentdev/common` を除去する。
- 選んだエージェントの配置に必要な資産と依存を検査する。配置検査と各エージェントでの実行確認は区別する。
- Codex・Antigravity を選択した導入では、command 本文、Skill 探索の共通 lib、agentdev_gh の engine と gh 用 runner、ホスト接続領域の adapter も、導入先リポジトリの .agents/agentdev/（AgentDevFlow が所有する配置先。共有スキルの配置先 .agents/skills/ とは別の領域）配下へ原本の src/ と同じ相対構造（common/ と codex/・antigravity/ を兄弟とする構成）で配置する。ホスト接続領域のモジュールはこの配下で相対 import を解決し、展開元のリポジトリと OpenCode の配置先に依存しない。Skill 探索の adapter は command 本文の root を展開元リポジトリの src/common/commands/agentdev に固定せず、導入先の .agents/agentdev/common/commands/agentdev から解決する。チェックアウト版では管理リンクで配置する。
- 共通原本への投影は同一 ADF 版に整合させる。ホスト別の管理範囲を分離し、片方の更新・除去は他方を壊さない。repo-local 資産（.agentdev/extensions/**）とユーザー設定（AGENTS.md の harness 選定記述等）を書込み対象から保護する。再実行は冪等とし、不要な登録を増やさない。
- CLI 未導入でも配置可能とし、配置検査と実行環境の診断を区別する。OmO 版は診断・互換確認にのみ使用する。
- 投影の編集境界は次の4点とする。(1) 利用プロジェクトでは、すべての投影を直接編集しない。(2) ジャンクション投影は自己ホスト開発でも編集しない（原本である src/ 配下のみを編集する）。(3) copy 投影は、原本を変更する自己ホストの Case だけが、原本と同一内容を同じ変更内で写し取り、投影を独自には編集しない（作業用 worktree でも同じ変更内で写し取る。全量整合性検査の pre-push が worktree root で IR-016 を検査するため）。(4) merge 後の main での同期は逸脱の修復用とする。

## バックエンド×ホスト接続構成

詳細は [references/backend-host-connection.md](references/backend-host-connection.md) を参照（遅延読み込み）。

## guard 編集解釈の分離

- guard の共通判定は共通原本側が所有し、ホスト接続側は当該ホストの編集操作（write/edit/patch 等）の意味論を解釈して共通判定へ接続する。入力キーの機械的な変更だけで編集意味論を同一と扱わない。
- 拒否時に副作用を発生させず、正常操作を正しく許可し、検査不能を成功扱いしない（fail-closed）。配布用と ADF 自己ホスト用の適用範囲を維持する。

## 存在チェックと能力検証の分離（横断原則）

対象の選択（存在チェック）と対象の能力確認（期待する機能・契約の充足）を別のチェックとして構成する。
能力検証に不合格の場合は暗黙のフォールバックをせず、明示的な失敗として停止する（fail-closed）。
エラーメッセージには復旧手順を含める。選択ロジック（runner・実行経路の差し替え等）を検証するテストには
「対象が存在しない」「存在するが能力不足」の両ケースを含める。guard 分離節（存在チェックと整合性検証の分離）と同型の横断原則である。

## Command 対応表

- 両ホストで業務名（req-define、case-auto 等）と引数の意味を維持する。表記が異なる場合は対応表を提供し、展開テストで同じ Workflow Skill への到達を確認する。

## 新ホスト対応の検証

- 新ホストの配布原本・投影を既存の配布境界検査と標準整合性チェックの対象とし、公開入口は既存の業務名・引数・全ガードを維持していることを照合する。導入先で選択したエージェントの集合ごとに、配置と依存の検査が働くことを確認する。
- 適用先向け案内に、ホスト別の導入選択、エージェント別の起動方法、文書管理、スキル名による入口と引数、入口条件、終了時品質ゲートを利用者が確認する手順と期待結果を記載する。各ホストで Release を含む全公開ワークフローと必要な内部工程を完走できることをホスト単位で判定し、実機検証の実施者と結果を記録する。Antigravity は実行担当による実機検証を行わず、利用者が確認する。公開資料、静的検証、利用者による動作確認の証拠を区別する。
- 検証範囲は、導入先リポジトリの選択と、「Codex・Antigravity の GitHub 接続と保証範囲」が定める新ホストの保証・非移設の境界に従う。

## 関連

- REQ-099（マルチホスト併存）: 成果定義の正規所有者
- Decision「ADF 共通原本とホスト接続領域の分離」（DEC-049）: 意思決定の原本
- harness-separation-model.md: harness 分離原則、配布物の harness 非依存性
- runtime-package-boundary.md、install-script-usability.md: link mode・installer 実行詳細
- distribution-boundary.md: 配布依存境界の検査モデル
