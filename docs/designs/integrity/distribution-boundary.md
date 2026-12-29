---
title: "配布依存境界"
status: accepted
created: "2026-08-11"
updated: "2026-12-28"
---
<!-- ADF-COVERS(implementation): REQ-002-027 -->
<!-- ADF-COVERS(implementation): REQ-009-045 -->
<!-- ADF-COVERS(implementation): REQ-029-001, REQ-029-002, REQ-029-003, REQ-029-004, REQ-029-005, REQ-029-006, REQ-029-007, REQ-029-008 -->
<!-- ADF-COVERS(design): REQ-029-010, REQ-029-011 -->
<!-- ADF-COVERS(design): REQ-029-001, REQ-029-002, REQ-029-003, REQ-029-004, REQ-029-005, REQ-029-006, REQ-029-007, REQ-029-008 -->
<!-- ADF-COVERS(design): REQ-031-032 -->
<!-- ADF-COVERS(design): REQ-009-009, REQ-009-045, REQ-050-010 -->

# 配布依存境界 Design

> **正規所有宣言**: 本 Design は REQ-029 が宣言する意味境界を検証するための意味モデル、分類、検出パイプライン、projection 契約、gate 契約に加え、ユーザーが確定した安定実装契約を一括して正規所有する。
> 関数署名と実装コードは実装詳細として本 Design に含めない。

## 目的

配布依存境界の検証モデルを確立する。正規所有する内容は、producer 内部依存と consumer 解決可能依存の区別、配布テキスト成果物の対象定義、決定的判定と未分類扱い、generic と template の許容、ベースラインと個別承認例外の区別、誤検出の抑制、検査エラーの意味、各 projection の検査契約、最終 gate の契約、公開前検査、安定実装契約である（REQ-029、REQ-010-060、DEC-014）。

## 配布テキスト成果物の対象モデル

境界は Markdown 本文に限定しない（REQ-029-002）。
配布対象のテキスト成果物（command 定義、skill 定義、template、script ソース、附属するテキスト形式の設定や README）すべてへ適用する。
テキストと判定可能な成果物とバイナリと判定される成果物を決定的に区別し、判定不能なエントリは unclassified として gate-not-passed 扱いとする。

配布物の判定基準: 配布物は、導入の公開入口 (installer の公開入口と、その実行時の依存として到達できるテキスト) と、いずれかの導入形態とエージェントの選択で入口として配置される配布単位と、入口から実行時の依存として到達できるテキストである。配布単位と公開入口の内部は tests/ 配下を除き、すべて検査対象に含める。tests/ 配下は、刺激文字列や fixture として配布依存の記述を意図的に持つため、全ての原本領域で同じ規則により検査対象外とする。領域表に現れない領域（`docs/` 配下など）のファイルは、いずれの導入形態でも配置されず、公開入口も配布単位も読まないため、配布物でない。

領域表: 原本の領域、導入形態別の配置先、検査対象の別は次のとおりとする。

| 原本の領域 | 導入形態別の配置先 | 検査対象 |
|---|---|---|
| 公開入口（`scripts/install.ps1` と、その実行依存 `scripts/consumer/common.ps1`、`install-sync-common.ps1`、`distribution-exclusion.ps1`、`src/common/VERSION`） | 配置されない（チェックアウト済みのプラグインリポジトリから導入先で実行される。`src/common/VERSION` は公開入口が実行時に読む配布版マーカーである） | 対象 |
| 共通 command（`src/common/commands/agentdev/`） | OpenCode を選択したとき `.opencode/commands/agentdev/`。Senpi、Codex、Antigravity を選択したとき `.agents/agentdev/common/commands/agentdev/` | 対象 |
| 共通 skill（`src/common/skills/agentdev-*/`） | 選択集合が空でないときは常に `.agents/skills/agentdev-*/` | 対象 |
| 共通 tool（`src/common/tools/agentdev-*/`。Local 実装 `tools/<name>/local/` を含む） | OpenCode を選択したとき `.opencode/tools/agentdev-*/`。Senpi、Codex、Antigravity を選択したとき `.agents/agentdev/common/tools/agentdev-*/`。Local 実装はローカル版の接続先（REQ-009-016） | 対象 |
| guard（`src/common/guards/`） | OpenCode と Senpi の書き込みガードの plugin が import して到達する。Senpi、Codex、Antigravity を選択したときは全体接続により `.agents/agentdev/common/guards/` にも存在する | 対象 |
| OpenCode 接続の plugin 原本（`src/opencode/plugins/agentdev-*/`） | OpenCode を選択したとき `.opencode/plugins/agentdev-*/` | 対象（repo-local plugin は consumer 配布投影の走査対象と監査期待対象から除外） |
| Senpi 接続、Codex 接続、Antigravity 接続（`src/senpi/`、`src/codex/`、`src/antigravity/`） | 各ホストを選択したときに `.agents/agentdev/<ホスト>/` | 対象 |
| 上記に列挙しない `src/common/` 配下の領域（repo-local skill、`src/common/README.md` など） | 入口として配置されず、公開入口も入口も import も読み取りもしない（`src/common/VERSION` は公開入口が実行時に読むため、公開入口の実行依存である）。Senpi、Codex、Antigravity を選択したときは全体接続（`.agents/agentdev/common/`）により導入先に物理的に存在する | 対象外 |

repo-local plugin 原本（除外基準カノンにより consumer 配布全経路から除外される plugin）は、source projection の原本検査対象には含めたまま、consumer 配布投影（link）の走査対象と監査期待対象から除外する。この除外リストは監査期待の独立性予約（I-004）どおり検査側が独立に保持し、除外基準カノンから導出しない。

`.opencode/plugins/` 直下の depth-1 の plugin loader shim は installer が生成する実ファイルであり、原本に対応するファイルを持たないため、領域表の「`.opencode/plugins/agentdev-*/`」には含めない。link profile はこれを走査しない。shim の本文は生成元である公開入口（`scripts/consumer/install-sync-common.ps1`）の検査で被覆する。

検査対象の除外（全ての原本領域の tests/ 配下、repo-local plugin の consumer 配布投影）は配布依存境界検査の走査対象からの除外（3 projection 共通）であり、manifest の監査期待対象（tests を含み、manifest 側は除外しない）には影響しない。除外判定は候補ツリーの原本パス（領域表の原本の領域基準の path segment 一致）で行い、link 投影では配置写像の前の段階で適用する。

3 つの実装の規則: installer の配置列挙、checker の走査列挙、公開前検査の監査期待値（manifest）は、それぞれが領域表の検査対象の領域をすべて含む。公開入口の行は、checker の走査列挙と manifest が含む（installer は配置しない）。3 つは互いを import せず、領域表との一致は領域単位の突合試験（`scripts/self/release/` 配下）で確かめる。試験は領域表の行を本節の表から読み、転記はしない。表が読めない場合は試験を不合格とする。

## 共有 detector の契約

共有 detector は副作用なし（side-effect-free）とし、複数経路から同一入力に対し同一判定を返す（DEC-014）。
detector の判定は保存・完了・release 経路の最終 gate が消費し、書込み前に検出結果を反映する adapter 経路は持たない。
本契約は本 Design が正規所有し、実装詳細は Epic が所有する。

## 検査エラーの意味

検査対象欠落、読込不能、未分類エントリ、adapter 起動失敗などの検査エラーはすべて gate-not-passed として扱う。
clean として通過させない（DEC-014 決定5）。

## projection の分離

次の 3 projection を分離して検査する。

- source projection: 共通原本 src/common/（commands/skills/tools/guards）とホスト接続領域の原本 src/opencode/plugins/、src/senpi/、src/codex/、src/antigravity/、および公開入口（scripts/install.ps1 とその実行依存）。列挙範囲は「配布テキスト成果物の対象モデル」節の領域表に従う。
- link projection: 本体リポジトリのジャンクション配置先（.opencode/** 配下と .agents/** 配下の入口投影・接続投影）。列挙範囲は「配布テキスト成果物の対象モデル」節の領域表に従う。導入先の配置は checker の link profile の対象外とする。導入先の配置は原本と同じ内容を参照するため内容は source projection で被覆され、配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う（DEC-014 決定6）。
- release projection: 公開対象版（公開する tag/commit）の Git tree を一時領域へ具体化した投影。内容は `git archive` と等価であり、producer は ZIP 等の配布アーカイブを生成・管理しない。

いずれかの projection で違反が残存する場合、全体を通過扱いにしない。

trust root / manifest の検証は projection スコープで実施し、projection を区別して扱う（REQ-050-012）。

## 最終 gate の契約

最終 gate は REQ-010-060 が宣言する ADF 所有の保存・完了・release 経路での最終保証であり、配布依存境界の機械強制の物理ブロックは pre-push の決定論的検証ゲート（repo-agentdev-integrity の 3 検査）が担う。
執筆・編集経路で動作する事前書き込み gate（fail-fast adapter）は持たない。
最終 gate を省略しない。release 経路の最終保証は、公開前の release projection 検査（「公開前検査」節）で実現する。

作成時予防と事後検知の両面運用: 配布物の新規作成を委譲する実行系（case-run の委譲 context）は、
配布物本文の記述規則（concrete-id・ADF-COVERS 宣言の本文直書き禁止、traceability sidecar への対応宣言
登録）を作成時の予防観点として実行担当サブエージェントへ引き渡す。最終 gate
（check_distribution_boundary --profile source 等）は事後検知として両立し、予防観点の引き渡しは
検知機構の代替にも検知機構の変更にもしない（REQ-031-032）。

最終 gate の checker（check_distribution_boundary）の CLI は、検査対象 root を `--root <パス>` で明示指定することを必須とする。`--root` の指定がない場合、`--root` の値が空文字列の場合、定義していないフラグを含む場合、位置引数を含む場合は検査を実行せず終了コード 2 で停止する。位置引数による root 指定と、カレントディレクトリへの黙示的な解決を持たない。公開仕様は `--root <パス>`、`--profile <値>`、`--json` とし、標準 API が受理する `--root=<パス>` 等の形式は公開仕様として保証しない。検査対象が 0 件に解決された場合（zero-targets）は検査を実施していない無効実行であり、合格とも違反検出とも扱わない。検査対象の projection が 0 件の場合は adapter-failure として終了コード 1 で報告し、failures の matched に `zero-targets:<projection>` を示す。除外規則で全件が除かれた場合は unclassified の検出（category は unclassified-entry）として報告し、matched に `[zero-targets:<projection>]` を示す。呼出し側は matched の `zero-targets:` の部分一致で両形式を無効実行として判別し、root と対象を確認して再実行する。引数の形式は checker CLI 冒頭の契約コメントと trusted-distribution-gate の README が出典である。

adapter-failure の対象は、検査対象の projection が 0 件の場合 (`zero-targets:<projection>`) に加え、junction の参照先の実パスが root 直下の原本の領域に含まれない配置 (`out-of-area-junction:<配置パス>`。判定単位は link profile が列挙する配置先である領域表の配置先ごとの実パスとする。全体接続 (`.agents/agentdev/common/` の `src/common/` への junction) は、その配下の列挙対象の実パスで判定し、接続単位そのものは out-of-area-junction としない)、参照先が存在しないか読めない junction (`broken-junction:<配置パス>`)、走査中に読めないディレクトリ (`unreadable-directory:<パス>`)、source profile で領域表の検査対象の行の原本の領域にファイルがない場合 (`missing-original-area:<領域>`) とする。いずれも検査を正当に実行できていない無効実行であり、終了コード 1 で報告し、違反 (concrete-id 等) と区別する。呼出し側は matched のこれらの接頭辞で無効実行を判別し、root と配置を確認して再実行する。link profile で配置先の junction がない配置は走査しない。checker は選択を知らないため、junction の不在を欠落とは扱わず、adapter-failure とはしない。link profile の合格は配置の完全性を主張しない。完全性は installer の check、dry-run、apply と検証エンジンの installed profile が担う。junction の参照先の実パスを解決できないが読める配置は、配置先のパスをそのまま走査し、除外を適用しない。`--root` の指定と走査で得た実パスは同じ規則で正規化して比較する。両辺を実絶対パスへ解決し (junction を解決する)、区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。root の表記 (絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字) によって検査対象と結果が変わらない。subst ドライブやネットワークドライブでは参照先の実パスの表記が root と食い違う場合がある。その場合は検査対象から黙って外れるのではなく out-of-area-junction として拒否され、誤合格とはならない。この性質は比較関数の単体試験で固定し、subst ドライブとネットワークドライブでの実行は測定対象外とする。

## 公開前検査

公開対象版は公開前に検査する。
検査対象は release projection とする（「projection の分離」節）。producer は ZIP 等の配布アーカイブを生成・管理しない。GitHub が自動生成する source archive は producer が生成・管理しない成果物であり、検査対象外とする。
違反が残存する場合は公開に進まず、公開を伴う成功経路を残さない（DEC-014 決定7、REQ-009-045）。

検査は Release 草稿（release_create）の作成後、公開（release_publish）の前に実行し、検査の不合格と検査エラーのいずれも公開を妨げる（fail-closed）。検査の判定条件は信頼済み候補側（trusted-distribution-gate）と統一し、長行、ADF-COVERS 宣言、blob URL、除外後 0 件の通過拒否を共通の判定条件とする。母集団からの除外は、全ての原本領域の tests/ 配下と、「配布テキスト成果物の対象モデル」節が定める repo-local plugin の consumer 配布投影（link）である。除外後の残りの検査対象には、Local 名などを理由とする免除を設けない。検査対象集合を実配布集合と照合し、欠落、余分な配置、内容不一致を個別に検出する。監査期待値（manifest）の対象は、領域表の検査対象の領域と公開入口（bootstrap）である。候補 tree のスクリプトを実行せずに検証する既存の境界を維持する（REQ-099-042）。

## 関連 Design と実装詳細の帰属

- 検出シグナル、正規表現、exemption 条件、severity、gate 実行経路の詳細: IR-059 と integrity-rule-catalog.md、rule-ownership.md、req-impact-map.md の同期更新で整理する。
- 各 projection の技術詳細（link 構成、install 手順）: runtime-package-boundary.md、integrity-contracts.md の各 UPDATE で反映する。
- 関数署名、実装コード、内部データ表現: Epic 実装詳細。本 Design は安定実装契約（モジュールパス、plugin パス、フック種別、公開前検査呼び出し点）のみを正規所有する。

## 参照分離（references/）

以下の節は references/ 配下の詳細仕様へ分離した。本書から参照される詳細仕様（遅延読み込み）。

- [producer と distribution の意味モデルと依存分類の許容](references/producer-distribution-model.md): producer と distribution の意味モデル、依存分類値、generic と template の許容
- [配布物本文の記述規則と residual 参照の処遇](references/distribution-text-rules.md): 配布物本文の記述規則と baseline 撤廃後の residual 参照の処遇区分
- [候補抽出から決定までのパイプライン](references/scan-pipeline.md): checker の走査契約と検出パイプラインの 4 段階
- [安定実装契約](references/stable-implementation-contract.md): 共有 module、配布 manifest の対象、公開前検査の呼び出し点の契約
- [配布物依存スキルの src 昇格](references/skill-src-promotion.md): 昇格基準と現行の境界
- [repo-local Plugin の配布除外と自己ホスト投影](references/repo-local-plugin-projection.md): repo-local Plugin の配布除外と自己ホスト投影対称性検査の機械検査契約
