# case-auto 子 task 中断回復プロトコル

case-auto 最大自走モードから起動した case-run 子 task（実行担当サブエージェント）がハーネスの bg task 機能で破棄された際の回復パスを解説する。
状態分類と各状態の回復手順の詳細は case-auto Design「子 task 中断回復パス」を正とし、command case-auto「子 task bg task 破棄検知時の回復」がその実行指示を記載する。
本ファイルは Design と command 本文が既に更新済みであることを前提とし、両者が依拠する設計原則（ライフサイクル分離）と拡張可能性（Epic Wave 並列委譲）の解説を担う。
references 単独の作成で本件を完了扱いしない。

## 通知欠落・中断から同じ Root を再開する

中断の検知と再開は 1工程1セッション Handoff に従う。工程境界をまたぐ継続はセッションをまたぎ、新しいセッションで再開入口（Root Case 指定）から再構成する。

実行を所有する監督から子 task の照合を求められたら、通常の再開プロトコルに合流する。起動時対象集合と、子 session・委譲識別子・Issue・PR・worktree の対応を確認する。同じ対象の子が稼働中か状態不明なら実行枠を保持する。子の終了や通知は成果物を照合する契機として扱う。中断を確認できた場合だけ、未完了箇所を再開する。親判断待ちでは既存の親判断解決を適用し、人間判断は既存の質問経路に載せる。

- case-open / case-revise は既存 Root Case と設計PR、および元の入力との対応を確認する。
- case-ready は設計PRの統合、実行単位ごとに作成済みの子 Issue、Epic 本文の反映を個別に確認する。Epic 本文への反映前に中断した場合も、親 Case と確定済み実行単位に対応する既存の子 Issue を確認して回収する。
- case-run は対象 Case・base・head で作成済みの実装PRを確認する。一致する PR と最終 HEAD に対応する検証証跡を回収し、未完了部分に状態別回復を適用する。
- case-close は対象 PR のマージ状態と取り込みコミット、Issue 終了、記録、後片付けを個別に照合する。マージ済みで記録が未反映なら記録・終了処理を継続する。

応答が途切れた書込みは、対象と期待する内容の一致を読み戻して既存処理を回収する。先行処理の終了を確認し、不足が確定した処理だけを再試行する。読取不能、複数候補、不一致が残る場合は既存の停止分類と再開入口を用いる。

## ライフサイクル分離原則

子 task の bg task 破棄は子 task のライフサイクル事象である。
子 task が作成中の成果物（commit、working tree 変更、PR）のライフサイクルとは独立に扱う。

サブエージェントが破棄されても成果物は worktree に残留する。
この残留前提が回復パスの出発点になる。
親ループ（case-auto）は破棄された子 task のライフサイクルを終結させつつ、残留する成果物を別途引き継ぐ。

子 task の状態（pending 戻し、blocked 報告等）と成果物の状態（PR 作成済み、未作成等）を別々に管理する。
bg task 破棄が子 task の成果物へ意図せぬ影響を与えることを、この分離によって防ぐ。

## 中断時回復プロトコル

中断検知後の状態分類と各状態の回復手順の詳細は case-auto Design「子 task 中断回復パス」を正とする。
本節はその概要と参照構造を示す。

中断検知は Wave 内子 task の bg task 破棄検知で始まる。
case-auto 親ループは当該子 task の worktree で `git status` を実行し、以下の3状態へ分類する。

| 状態 | 判定条件 | 回復手順の参照先 |
|---|---|---|
| (a) commit 済み、PR 未作成 | commit 履歴があるが PR が未作成 | case-auto Design「子 task 中断回復パス」節の状態 (a) 回復手順 |
| (b) 未コミット変更あり | worktree に未コミット変更が残留 | case-auto Design「子 task 中断回復パス」節の状態 (b) 回復手順 |
| (c) クリーン | commit 履歴も未コミット変更もない | 後述「状態 (c) の取扱い」 |

状態 (a) は rebase、push、PR 作成代行、`completed-pr` 記録、case-close 合流の順に進む。
PR 作成代行は case-auto 親ループの責務であり、子 task 側で再び委譲を起こさない。

回収側の記録規律（同一 worktree 複数委譲〔中断→回収〕の回収）: 契約の正は delegation-contracts Designdelegation-types-and-constraints.md「委譲制約」の回収側条項である。回収 PR の作成代行時は、PR 本文の実行識別情報（DEL 識別子）と検証差分に中断側委譲と回収側委譲の両方の記録を併記し、完了扱いの前に中断側で生成済みの成果物と回収側成果物の内容同一性を機械確認（diff 空）する。機械確認が成立しない回収 PR は完了扱いとしない（重複 PR 完了扱いの二重計上の防止）。手順面の詳細は `agentdev-workflow-case-run` references（delegation-and-result）「同一 worktree 複数委譲（中断→回収）の回収手順」を参照する。

状態 (b) は作業意図整合確認ステップを必須とする。
未コミット変更の帰属は安全上の懸念になるため、変更内容が子 task の case-run 作業意図（Issue の受け入れ条件、実装計画）と整合するかを確認する。
整合確認ができた場合のみ commit、push、PR 作成を代行する。
整合確認できない場合は当該子 task を `blocked` とし、「未コミット変更の帰属不明」として報告する。
未確認の変更を強制 commit しない。
強制 commit は帰属不明の変更を本流へ持ち込む原因になる。

状態 (c) は回復対象がないため回復処理をスキップし、当該子 task を pending へ戻す。

rebase で解消できないコンフリクトは Design が定めるコンフリクト解消モデル（3レベルエスカレーション）Level 2/3 へ委譲する。
bg task 破棄時の状態別回復とコンフリクト解消モデルは協調関係にあり、rebase 失敗を境に後者へ委譲する。


orchestration stage モデルへの復帰（接続規則）、対象別 stage 進行度再構成規則、stage 1 / 2 / 4 並列委譲の bg task 破棄回復、Epic Wave 並列委譲への拡張可能性の詳細は [stage-return-and-parallel-recovery.md](stage-return-and-parallel-recovery.md) を参照する。

## 前提と完了の扱い

本ファイルは以下を前提とする。

- Design case-auto「子 task 中断回復パス」が既に記述済みであること（Wave 1 成果物）
- command case-auto「子 task bg task 破棄検知時の回復」が既に実装済みであること（Wave 2 成果物）

references 単独の作成で本件を完了扱いしない。
Design と command 本文が更新済みであることを前提とし、本 references は分離原則と拡張可能性の解説のみを担う。

## See Also

- **stage モデルへの復帰と並列委譲の破棄回復**: [stage-return-and-parallel-recovery.md](stage-return-and-parallel-recovery.md)
- Design case-auto「子 task 中断回復パス」: 状態分類と各状態の回復手順の正
- command case-auto「子 task bg task 破棄検知時の回復」: 実行指示
- [capture-boundaries.md](capture-boundaries.md): キャプチャ境界、委譲可否 probe と Inability 記録
- [subagent-protocol.md](subagent-protocol.md): サブエージェント編集安全プロトコル
- [self-healing-and-errors.md](self-healing-and-errors.md): 自律修正ループ、CI 対応ループ、エラー回復
