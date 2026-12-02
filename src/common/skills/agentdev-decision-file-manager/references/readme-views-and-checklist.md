# README 分類ビューと整合性検証（readme-views-and-checklist）

> 本 reference は `agentdev-decision-file-manager` の [validation-and-consistency.md](validation-and-consistency.md) から分割し、「README 分類ビューの運用」と「ステータス変更時の README 整合性検証」の詳細を所有する。

## README 分類ビューの運用

`docs/decisions/README.md` に以下の分類ビューを設ける:

- **現行基準ビュー（Current Baseline View）**: 現行の基準Decision（`docs/decisions/<DEC-*>.md`）の基本情報テーブル（番号、タイトル、ステータス、作成日）
- **廃止履歴ビュー（Retired/ Historical View）**: retired Decision（各 retired/ ディレクトリ配下、運用上移動された場合）のテーブル（番号、タイトル、retired時ステータス、引き継ぎ先）。物理削除が第一選択肢
- **状態別ビュー（Status View）**: ステータス別の分類（proposed/ accepted/ superseded）
- **主題別ビュー（Topic View）**: 対象領域別の分類
- **意思決定マップ（Decision Map）**: Decision間の関係性（supersedes/ relates-to）
- **関連REQ（Related REQ）**: 各Decisionが関連するREQ番号

**関連REQ/ 意思決定マップ（Related REQ/ Decision Map）の構成ルール**:
- REQ本文に記載された Related Decisions などの基準情報から構成する
- README.md の情報は分類ビューであり、Decision本文のSSoTではない
- Decision本文を更新した場合は README.md の該当箇所も更新する

**README.md の更新タイミング**:
- Decision CREATE 時: 全ビューに反映
- Decision UPDATE（ステータス変更）時: 状態別ビュー（Status View）を更新
- Decision frontmatter の `related_reqs`/`relations` を更新する APPEND/UPDATE 時: 意思決定マップ/ 関連REQ を更新する（関連REQ ビューは generate_indexes 経由の AUTOGEN 再生成で反映する）

## ステータス変更時の README 整合性検証

Decision の `status` を変更した場合、`docs/decisions/README.md` の全ビューが実ファイルと一致していることを検証する。
ステータス変更と README 更新が同一変更内で行われないと、README と実ファイルの不整合が発生する。

### 検証対象ビュー

| ビュー | 検証内容 |
|---|---|
| 現行基盤ビュー | 変更後 status が `accepted` の場合のみ現行基盤ビューに掲載。`superseded`/`deprecated` に遷移した場合は現行基盤ビューから除外されていること |
| 状態別ビュー（superseded） | `superseded` の Decision が「置き換え済み」セクションに掲載され、`superseded by DEC-MMM` が明記されていること |
| 状態別ビュー（deprecated） | `deprecated` の Decision が「非推奨」セクションに掲載され、deprecation 理由が明記されていること |
| トピック別ビュー | トピック分類は status によらず維持（歴史的参照のため）。ただし status 表記がある場合は実ファイルと一致 |
| 意思決定マップ | `superseded-by`/`supersedes` のリレーションが正しく記載されていること |

### 検証手順

1. Decision frontmatter の `status` を読み取る
2. `docs/decisions/README.md` の各ビューを照合し、実ファイルと一致しているか確認する
3. 不整合を検出した場合、ステータス変更と README 更新を同一変更（同一 PR、同一コミット群）で実施する
4. 整合性確認を保存前の検証ステップに組み込む（Definition 保存内部責務（case-ready / case-revise）での Decision status 変更時）

### 共起必須項目

| status 遷移 | frontmatter 必須項目 | README 必須反映 |
|---|---|---|
| `accepted` → `superseded` | `superseded_by: DEC-MMM` | superseded セクションへ移動、`superseded-by` リレーション明記、現行基盤ビューから除外 |
| `accepted` → `deprecated` | （deprecation 理由を本文に明記） | deprecated セクションへ移動、deprecation 理由を簡潔に明記、現行基盤ビューから除外 |
| `proposed` → `accepted` | （更新日時のみ） | 現行基盤ビューに掲載、accepted セクションに掲載 |
