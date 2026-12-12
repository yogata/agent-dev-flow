---
title: 委譲種別と委譲制約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 委譲種別（delegation_type 8 種）

> 本ファイルは ../delegation-contracts.md（サブエージェント委譲契約）へ構造分割された単一トピックの契約節である。移動は verbatim であり、節タイトルと契約文言は変更していない。契約の位置づけと適用範囲は親 Design を正とする。


delegation_type は参考分類であり、Command 本文での使用は任意である。
分類ラベルより、実際の入力範囲、副作用境界、返却内容を優先する。

| delegation_type | 用途 | 書き込み | 書き込み許可条件 |
|---|---|---:|---|
| `gate_check` | 完了判定、ガードレール充足確認、保存前/close前検査 | 禁止 | - |
| `semantic_review` | 文書、差分、REQ/Decision/Designの意味レビュー | 禁止 | - |
| `log_analysis` | テストログ、CIログ、review結果解析 | 禁止 | - |
| `classification` | 成果物 / 検出事項 / intake / learning の分類 | 禁止 | - |
| `extraction` | 候補、論点、未回収事項の抽出 | 禁止 | - |
| `draft_generation` | Issue本文、PR本文、レポート案などの草案生成 | 禁止 | - |
| `controlled_case_execution` | case-run から実行担当サブエージェントへの単一 Issue の実装実行委譲。既存の result 4状態（`completed-pr` / `blocked` / `failed` / `delegation-unavailable`）を使用する | 条件付き | case-run のみ |
| `step_execution` | case-auto からの構成工程（case-open / case-ready / case-run / case-close）の実行担当サブエージェント起動 | 許可 | case-auto からの工程委譲のみ。各工程のコマンド定義ガードレールに従う。委譲起動不能時の扱いは `delegation-unavailable` 状態として報告する（REQ-002-003/004）。起動手段、実行制御パラメータは AGENTS.md および references/<harness>.md 参照 |

※ step_execution の委譲起動手段（起動方法、実行制御パラメータ）は harness の責務として AGENTS.md および references/<harness>.md に配置する（REQ-002-002）。
委譲起動不能時は `delegation-unavailable` 状態として報告し、インラインフォールバックは harness 固有の実行制御として配布 Design から除外する（REQ-002-004）。

GitHub I/O を伴う委譲の Custom Tool 経路: 委譲先サブエージェントは GitHub Issue / PR 操作を Custom Tool（`agentdev_gh`）の操作契約経由で実行する。driver 経由で委譲された場合も同じ経路であり、起動手段（driver、実行制御パラメータ）の差異を Tool 操作契約の利用方式に反映しない。生 gh コマンドの直接実行（WRITE）は正規経路としない（custom-tool-contracts Design「迂回防止」）。

## 委譲制約（10）

case-auto の先行作業では、同じ対象 Issue の正式委譲と区別できる作業識別子を用いる。入力に固定基点・所有パス・依存インターフェース・個別試験を含める。副作用境界は別 worktree・別ローカルブランチ・許可範囲の編集と個別試験に限る。成果の受領は基点・コミット・変更パス・試験証跡を照合し、正式担当が個別に採否を判断する。運用順序と枠制御は [case-auto の並列実行設計](../../commands/case-auto/references/parallel-orchestration.md) が所有する。

| 制約 | 説明 |
|---|---|
| 対象を直接修正しない委譲（書き込み禁止型） | gate_check / semantic_review / log_analysis / classification / extraction / draft_generation は検査対象アーティファクトを変更せず、許可操作は read_files / inspect_content / return_evidence 等に限定する |
| 親コマンド最終判断 | サブエージェントは判断の入力を提供し、最終決定は親コマンドが行う（v2:ADR-0112 §4） |
| 中間成果扱い | サブエージェント出力は中間成果であり、親コマンドは一部を採用、修正、却下できる（v2:ADR-0112 §6） |
| 成果物本文の verbatim | Issue本文、PR本文、commit message、保存対象ファイル本文、テンプレート成果物はそのまま（verbatim）返す |
| 判定結果の圧縮 | 判定結果、調査過程、中間ログ、読解メモは要約、成果物パス、根拠、親判断事項、capture候補へ圧縮して返す |
| Script 優先 | 単純な決定的検査は Script 優先。非決定的処理（意味レビュー、分類、抽出等）にサブエージェント委譲を適用 |
| 同一 worktree 複数委譲（中断→回収）の記録併記 | 回収側は、回収 PR 本文の実行識別情報（DEL 識別子）と検証差分に、中断側委譲と回収側委譲の両方の記録を併記する。手順面は、委譲時最小契約・委譲種別・result 4 状態との整合の下で、case-run / orchestration 配布 skill references が本 Design を参照して記述する |
| 回収側完了扱い前の機械確認 | 回収側の完了扱いの前に、中断側で生成済みの成果物と回収側成果物の内容同一性を機械確認（diff 空）することを前置条件とする。重複 PR が発生した場合、機械確認が成立しない回収 PR を完了扱いとしない |
| 既存 fail 前提子 Issue の着手時再計測 | 委譲プロンプトまたは Issue 本文の前提記述が既存 fail の計測結果を含む子 Issue は、着手時に現行 main で再計測を前置する。再計測により起票前提の陳腐化を検知した場合、実行担当サブエージェントは前提の再評価を委譲元へ返し（blocked result または前提記録の修正）、陳腐化した前提で実装・検証を進めない。再計測の実行形態（テスト実行形態）は既存契約に従う |
| 委譲粒度（1 課題・1 小モジュール単位） | Subagent への委譲単位は 1 課題または 1 小モジュール（30〜50 ターン規模を目安）に分割し、1 委譲で複数課題・複数モジュールを扱わせない。委譲先が上限・停止で完了しなかった場合は残務を分割して回収側が再委譲する。返却形式と子セッションの生ログ非読戻しは [親セッション向け委譲結果サマリ](result-summary-and-fallback.md) に従う |

委譲粒度の制約は workflow 横断の委譲制約である。委譲単位の分割と残務の再委譲を case-auto の工程境界セッション Handoff と組み合わせる場合の手続の正は、case-auto Design「1工程1セッション Handoff と Subagent 粒度制限（REQ-125-012）」節とその参照ファイル（[stage-session-handoff.md](../../commands/case-auto/references/stage-session-handoff.md)）である。

