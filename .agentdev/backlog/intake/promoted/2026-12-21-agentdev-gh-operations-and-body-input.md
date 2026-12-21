# agentdev_gh 操作追加（pr_close/pr_list/pr_read CI 状態）・長文ファイル渡し・Local runner 制約の解消

## 統合概要

- **統合件数**: 5件（HITL 対話確定による採用・統合）
- **要約**: operation-catalog.ts への pr_close / pr_list / pr_read CI 結果追加、長文本文のファイルパス渡し対応による転記誤り防止、設計 PR + 実装 PR を伴う Case での Local runner 構造制約の解消を行う。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-11-24-root-lacks-pr-close-operation.md` | medium | agentdev_gh操作不足 | `src/common/tools/agentdev-gh/operation-catalog.ts` |
| `2026-11-27-pr-read-lacks-ci-check-status.md` | medium | agentdev_gh操作不足 | `src/common/tools/agentdev-gh/operation-catalog.ts` |
| `2026-11-28-agentdev-gh-lacks-pr-list.md` | medium | agentdev_gh操作不足 | `src/common/tools/agentdev-gh/operation-catalog.ts` |
| `2026-11-28-issue-update-long-body-transcription-errors.md` | medium | agentdev_gh本文入出力品質 | - |
| `2026-12-02-local-runner-two-design-constraints.md` | medium | agentdev_gh 設計制約 | - |

## 各 item の詳細（元ファイル原文）

### 2026-11-24-root-lacks-pr-close-operation.md

- **判定理由**: operation-catalog.ts に PR を統合せずに閉じる pr_close 操作が依然存在せず、自律運用上の機能欠落が残っているため。

# agentdev_gh に PR を統合せずに閉じる操作がない

- **課題**: agentdev_gh に「PR を統合せずに閉じる」操作がない。生の `gh pr close` は write guard が設計上使えない。issue_close は閉じた証 (`.agentdev/close-acceptance/` の実物) を要求する。PR #4217 を閉じた際 (2026-11-24) は、root が理由のコメントを投稿したあと、閉じる操作を監督が実施した
- **期待する処分**: この操作が今後必要になった場合に、root が自力で閉じられる手段 (操作の追加、または閉じた証の正規の作り方) を検討する
- **出典**: root が発行した質問 que_20dec1d99001lJsnxDh3xyHgJ6 (2026-11-24 23:18) と PR #4217 のクローズ (2026-11-24)
- **実証根拠**: root の質問本文の報告 (閉じた証がないため issue_close は拒否、生の gh pr close は write guard で不可、受理記録の捏造や別経路の回避はしない)。PR #4217 は 2026-11-24T14:21:39Z に CLOSED になった (監督が `gh pr close 4217` を実行)

### 2026-11-27-pr-read-lacks-ci-check-status.md

- **判定理由**: operation-catalog.ts の pr_read に CI 検査結果の欄が依然なく、case-ready STEP-1 の正規経路での CI 確認が不能であるため。

# agentdev_gh の pr_read に CI 検査結果の欄がなく、case-ready STEP-1 の「設計PRの CI 結果の確認」を正規経路だけでは読み取れない

- **課題**: `src/common/skills/agentdev-workflow-case-ready/references/definition-acceptance.md` は設計PRの CI 結果と品質検査結果の確認を求め、CI の失敗時は merge しないとしている。一方で Custom Tool `agentdev_gh` の `pr_read` の出力に CI 検査結果の欄がない。GitHub I/O は `agentdev_gh` に限定されるため、CI を持つリポジトリでは case-ready が CI の失敗を読み取る経路がない
- **期待する処分**: `pr_read` または専用の読み取り操作に検査結果の要約を加えるか、case-ready の手順に CI 結果の確認手段を明記するかを判断する
- **出典**: Root Case #4227 の case-ready 実行（2026-11-27、設計PR #4228 の受入）
- **実証根拠**: (1) definition-acceptance.md の 22 行と 76〜78 行の規定。(2) 2026-11-27 に `pr_read`（#4228）を実行し、出力が title、body、state、mergeable、isDraft のみであること。(3) `src/common/tools/agentdev-gh/` 配下に statusCheck、checkRun、checks を含むファイルがないこと（grep による検索）。本リポジトリは `.github/` がなく CI を持たないため、今回は品質検査（acceptance-checks の機械ゲートと merge 後の pre-push ゲート）で判断し、影響は生じなかった

### 2026-11-28-agentdev-gh-lacks-pr-list.md

- **判定理由**: operation-catalog.ts に pr_list 操作が依然なく、PR 一覧取得が agentdev_gh 単体で完結できないため。

# `agentdev_gh` に PR 一覧を読む操作が無い

- **課題**: `operation-catalog.ts` に PR 一覧を読む操作が無い。Issue 一覧の `issue_list` はある。ある Case の設計PR を番号で探す処理は、`agentdev_gh` だけでは書けない。監督は委譲の文言で、読み取りに限り生の `gh pr list` を使う例外を認めて回避した。
- **期待する処分**: `pr_list` (番号・状態・head・base の一覧) を加える。または、読み取りに限る生の `gh` を例外として認めることを、正規の文書のどこに書くか決める。
- **出典**: yogata/reENC の Root Case #93 の case-ready への委譲 (DEL-93-case-ready-2)。監督が作成した委譲の文言と、reENC の Root の記録「`agentdev_gh` に PR 一覧操作がない」。観測は 2026-11-27。
- **実証根拠**: (1) 本リポジトリ (a55ce8fa0) の `src/common/tools/agentdev-gh/operation-catalog.ts` の操作は 20 件で、`pr_list` は無い。(2) reENC の配布物 5.2.6 の同じファイルの操作は 16 件で、`pr_list` は無い。

### 2026-11-28-issue-update-long-body-transcription-errors.md

- **判定理由**: 書き込み系操作でファイルパス指定による本文受け渡しを可能にし、長文の LLM 転記誤りを構造的に防止する改善候補であるため。

# `issue_update` で長い日本語の本文を置き換えるとき、文字の誤りで送り直しが起きる

- **課題**: `issue_update` は番号と本文を受け取り、本文のすべてを置き換える。実行する側は 180 行の本文を tool の引数へ写すことになる。1 回目と 2 回目の送信は文字の誤りを含んだ。読み戻しの差分で検出し、3 回目で一致した。GitHub の編集の履歴に修正前の版が残る。
- **期待する処分**: 書き込み系の操作が、本文をファイルのパスで受けられるようにする。または、手順に「本文はファイルから組み立てる」「送信後に読み戻して照合する」と明記する。
- **出典**: yogata/reENC の Issue #93 の本文の更新 (2026-11-28 01:39〜01:45 JST)。reENC の Root の記録。
- **実証根拠**: (1) GitHub の編集の履歴 (GraphQL の `userContentEdits`) によれば、Issue #93 の本文は 16:39:28Z、16:43:08Z、16:44:57Z の 3 回の編集がある。(2) reENC の Root の記録によれば、2 回目の送信では行 150 は元に戻ったが、行 169 に「設設計」という文字の重複が入っていた。3 回目は行 169 を元の文言へ戻して送り、意図した本文と完全に一致するまで突合を繰り返した。(3) 同じ頃に投稿した記録コメントの最後の行に「意意図」という重複があり、`comment_update` で直した (Root の記録)。

### 2026-12-02-local-runner-two-design-constraints.md

- **判定理由**: 設計 PR と実装 PR を伴う Case で Local runner の pr_create/pr_merge が構造的に失敗する制約の解消判断が必要なため。

# Local 実装の設計判断 2 件 (pr_merge の 1 Issue = 1 マージ結果制約、pr_read の state 判定)

- **課題**: Local 採用形態の実装に設計判断が 2 件残っている。(1) `pr_merge` が「1 Issue = 1 マージ結果」を制約として持つため、1 つの Issue に設計PR と実装PR の 2 つの PR が紐づく運用では 2 番目のマージ結果を扱えない。(2) `pr_read` の state 判定が「マージ結果セクションの存在 → merged」であるため、マージ済み Issue (設計PR のマージ結果が本文にある) で実装PR の `pr_create` の VERIFY が構造的に常に失敗する
- **期待する処分**: 2 件の制約を設計判断として明示的に受理するか、`pr_merge`・`pr_read` の契約を見直すかを正規経路 (Design 更新または新規 RU) で決める
- **出典**: root 17 の最終報告 (監督判断事項 5: AC-10 の残処置)、root 25 の最終報告 (Issue #4320 の対象外)
- **実証根拠**: AC-10 の評価 (L2 検証) で 9 命題の E2E を実測した際の観測 (2026-12-01〜02)。設計PR 付き Case で `pr_create` の VERIFY 失敗が構造的制約として記録された
- **関連**: RU-0333 (AC-10)、Issue #4320・#4321
