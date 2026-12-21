# 長文日本語本文の転記誤り防止・分割上限・原本機械抽出手順の更新

## 背景

Issue・PR・Epic・DefinitionEdit における長文日本語の LLM 手転写で誤字・欠損・接続リセットが多数再発した。

## 問題

ツール引数への手転写に依存する手順や、6,000字超の一括送信、文字数/行数比較のみの確認が欠陥の原因となっている。

## 望ましい変更

原本ファイル直読・機械抽出（`oldText`/`newText`）・6,000字以下分割・投稿後の改行正規化済みバイト一致比較を標準手順化する。

## 対象範囲

### 対象

- `agentdev-issue-management`、`agentdev-workflow-case-open`、`agentdev-workflow-case-ready`、委譲テンプレート

### 対象外

- 既存の決定済み恒久契約（REQ/Decision/Design）の根幹を変更する仕様改定（別途 HITL 項目で扱う）

## 反映先候補

learning-promote は実現先を確定しない。以下は req-define の変更影響分析・実現方法決定に参照される情報候補であり、req-define が最終的に選択、修正できる。

| 種別 | パス | 変更内容 |
|---|---|---|
| 配布skill | `src/common/skills/agentdev-issue-management/` | 投稿後の CRLF/末尾改行正規化バイト比較・分割基準を明記 |
| 配布skill | `src/common/skills/agentdev-workflow-case-open/` | `DefinitionEdit` の機械抽出・verbatim 突合を明記 |

## 既存対策確認

- **確認結果**: 既存対策あり
- **該当ファイル**: `agentdev-issue-management`、`agentdev-workflow-case-open`、`agentdev-workflow-case-ready`、委譲テンプレート
- **ギャップ分類**: guardrail insufficiency / fix gap
- **ギャップ詳細**: ツール引数への手転写に依存する手順や、6,000字超の一括送信、文字数/行数比較のみの確認が欠陥の原因となっている。

## 制約

- Anti-Bloat Gate に従い、単なる注意書きの追加のみではなく機械検査・手順の構造化・知識文書への整理を優先する。
- 配布領域（`src/` 配下）へ REQ-ID や `docs/` 相対パスを混入させない（配布物ゼロ汚染）。

## 受け入れ条件

- [ ] 統合された 10件の知見・ギャップが該当ドキュメント／手順／知識文書へ反映されていること
- [ ] 既存対策との重複や矛盾が生じていないこと
- [ ] 整合性検査および関連テストが通過すること

## 元learning item / 根拠

- **要約**: 長文日本語本文の転記誤り防止・分割上限・原本機械抽出手順の更新（統合件数: 10件）
- **根拠**:
- `2026-11-24-large-body-transcription-readback-hash.md`: 長文日本語をツール引数へ手転写する際の誤字・意味反転が複数波で再発しており、ファイル起点渡しまたはローカル原本とのハッシュ/byte 照合の徹底が必要である。
- `2026-11-25-large-body-single-send-split-to-comments.md`: 大型本文の単一送信による接続断を防ぐため、字数上限と PR コメント等への分割基準をテンプレート・委譲契約へ明記する必要がある。
- `2026-11-27-agentdev-gh-large-body-connection-failure-split.md`: agentdev_gh の大型本文書込み（10,893字で連続失敗・5,716字以下で成功）の実測に基づき、分割上限（6,000字以下）を本文・委譲テンプレートへ組み込む必要がある。
- `2026-11-30-long-japanese-text-transcription-errors.md`: 長い日本語本文のツール引数手転写による誤字・文字化けが複数波で再発しており、ファイル起点渡しまたは原本との byte 比較検証の標準化が必要である。
- `2026-11-30-long-jp-transcription-readback-w3.md`: Wave-3 でも長文日本語の転写誤字が再発し読み戻し byte 比較で検出されたため、ファイル直接投稿と原本照合の運用を手順へ定着させる必要がある。
- `2026-12-01-epic-body-post-from-created-file-not-memory.md`: Epic本文更新時に構築済み原本ファイルを読まず記憶から再構成して節を欠損させたため、file直読と投稿後byte一致確認の手順徹底が必要である。
- `2026-12-15-definition-edit-oldtext-machine-extraction-over-manual-transcription.md`: case-open / case-ready / case-revise の DefinitionEdit 入力組立手順に oldText の実ファイル機械抽出と一意性確認を明記すべきため。
- `2026-12-15-definition-newtext-verbatim-drift-caught-at-case-ready.md`: DefinitionEdit の newText も機械抽出とし、case-open / case-ready の適用後 verbatim 突合を行単位・全件・HEAD 実測へ固定すべきため。
- `2026-12-19-case-close-4476-epic-body-same-length-kanji-substitution.md`: 文字数・行数比較では同字数の漢字置換を検出できないため、agentdev-issue-management の VERIFY 手順に投稿後のバイト一致比較を常設する必要があるため。
- `2026-12-20-case-close-4477-gh-body-readback-trailing-newline-normalize.md`: 取得経路差による末尾改行の有無が byte 比較の誤不一致を生むため、agentdev-issue-management の読み戻し比対手順に CRLF→LF・末尾改行除去を明記する必要があるため。
- **再発条件**: 対象作業（worktree 整備、sidecar 更新、長文投稿、QG-4 検証、委譲制御等）を実施する際
- **横展開可能性**: AgentDevFlow 開発全般および配布先プロジェクトでの運用で広く再発し得る

## 推奨Issue分類

- **分類**: fix
- **推奨ラベル**: enhancement, documentation
- **関連Issue**: なし
