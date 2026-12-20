# REQ / Decision 保存詳細手順

Definition 保存内部責務が req-define のドラフトを REQ / Decision ファイルとして保存する際の詳細手順を定義する。
親エージェントは保存、インデックス更新、commit、push、ユーザー指示待ちを担当する。
サブエージェントへ委譲する場合は検査、分類、候補抽出のみを依頼する。

## 分類ゲート検査

CREATE 対象 REQ の要件テーブルに、既存成果物への反映作業のみを表す行が残っていないか検査する。

- 反映作業とは、既存成果物への更新、削除、移動、名称変更、廃止、置換、参照修正、インデックス修正、整合性修正そのものを記述する行を指す。
- 要件行の述語が「更新する」「削除する」「移動する」「改名する」「廃止する」「置換する」「修正する」だけを表し、変更後に満たすべき振る舞い、制約、状態を含まない場合は反映作業のみと判定する。
- 検出時は保存を停止し、該当行、判定理由、推奨移送先を報告する。
- 推奨移送先は対象 REQ / Decision / Design 等への UPDATE / APPEND、または後続 Case の変更対象とする。
- 報告後はユーザー指示を待つ。単純な続行指示のみでは保存へ進まない。分類結果に対する明示的な判定変更指示がある場合のみ保存へ進む。

## 文書分類適合確認

REQ / Decision 保存前に、対象ドキュメントの種別が document-model Design（extension 経由で参照）の Document Classification Policy に適合していることを確認する。
適合しない場合は保存を停止し、理由を報告する。
適合確認はファイル全体ではなく記述単位で行う。単一ファイルが複数の関心を持つ場合、所有範囲、拘束の必要性、文書種別、寿命を記述単位で判定し、ファイル単位の判定結果は記述単位判定の集約として導出する。
既存の文書種別責務（Knowledge の環境知識・作業記録、guide の手順、Report 等の非規範情報）に整合する記述は、分類不能を理由に REQ へ誘導しない。規範を成立させる必要がある場合のみ REQ 経路を採る。

## REQ ファイル操作

ドラフトに複数の `req-operation` と `target-req` のペアが含まれる場合は、各ペアを順次処理する。
Definition 保存内部責務が扱う operation type は REQ 操作（`create` / `append` / `update`）のみとする。
Design 操作（`artifact: design`、operation `create` / `append` / `update`）は `target_design` フィールドで識別され、Design 保存内部責務が消費するため Definition 保存内部責務の対象外とする。

- CREATE: テンプレートを適用し、最大 REQ 番号 + 1 で `docs/requirements/REQ-{NNNN}.md` に保存する。生成後、`doc_requirement.md` の必須セクションと frontmatter 必須フィールドを確認する。
- APPEND: 既存 REQ ファイルの要件テーブルに行を追加し、frontmatter `updated` を更新する。
  - 廃止宣言（retire 宣言）の APPEND を行う場合は、既存 REQ ファイルから同種の宣言行を検索し、precedent として書式（理由、移行先、吸収有無）を機械的に再利用する。対象 REQ 番号と理由のみ差し替え、REQ 間で宣言表記を統一する。推奨運用（必須ではない）。
- UPDATE: 既存 REQ ファイルの目的、要件、適用範囲の該当セクションを更新し、frontmatter `updated` を更新する。
- バルク UPDATE: 各 REQ ファイルに UPDATE を順次実行し、全 UPDATE 後に REQ 番号重複と frontmatter 一貫性を一括検証する。
- SPLIT 検出時: 保存可能範囲を実行し、SPLIT 対象は完了報告で follow-up として明示する。
- 検出事項の作成: requirements review の検出事項を `.agentdev/drafts/requirements-review-finding-{topic-slug}.md` に作成する。
- REQ 再構成候補: REQ 体系上の歪みを検知した場合、REQ 再構成 intake を `.agentdev/backlog/intake/inbox/req-restructure/` に保存する。

## Decision ファイル操作と related_reqs 初期保存

Definition 保存内部責務が Decision を CREATE する場合、frontmatter の標準フィールド `related_reqs` に、要件doc（draft-data）の該当 Decision 対象操作で確定した関連 REQ を決定的に保存する。

- 関連 REQ が確定している Decision: `related_reqs: [REQ-NNNN, ...]` 形式で保存する。
- 関連 REQ が存在しない Decision: `related_reqs: []`（空宣言）として作成する。フィールド自体を省略しない（未宣言は正規状態ではなく機械検出の対象）。
- フィールド規約の原本は patterns.md Design「Decision frontmatter 関連REQ宣言（related_reqs）規約と承認記録形式」、操作・採番手順は `agentdev-decision-file-manager` を参照する。
- UPDATE 時: 関連 REQ の変更（要件再構成、Decision の置換・再確認）は `related_reqs` フィールド更新として扱う（status 遷移とは独立に更新できる）。
- 検証: REQ 識別子形式（`REQ-{NNNN}`）、実在 REQ の指先確認（`docs/requirements/` または `docs/requirements/retired/`）、空宣言と未宣言の区別。
- accepted 遷移時は「## 承認記録」セクションを本文末尾へ追記する（形式の正規所有は patterns.md Design「承認記録セクション形式」）。

## 書込み時引用識別子実在検証

REQ / Decision の初回作成・増分更新の保存では、書込み直前の適用後本文に対して、`agentdev-artifact-validation` の公開検証契約（書込み時引用識別子実在検証、`check-req-row-existence`）を実行する。

- 検証対象は書込み本文（適用後の REQ / Decision 本文）である。本文・表中に引用する要件行 ID（桁数を固定しない許容書式）が docs/requirements の要件行テーブルに実在することを検査する
- 同じ変更で REQ の要件行テーブルを作成・更新する場合は、その REQ ファイルの適用後本文を `files` に併せて渡す。検査は同じ変更で作成される参照先を含む適用後状態で評価され、参照先の保存順序だけを理由に不合格にならない
- `ok: false` の場合は保存を完了扱いにしない。`missing` の内容（実在しない要件行 ID と箇所）を修正対象として報告し、修正後に再検証する
- 検証の実行結果は保存操作の報告に含める

## 保存後の再取得・整合確認

保存操作が成功した後、保存結果を正規ファイルから再取得し、採用内容、既存の有効内容、識別子、必要な参照関係、索引、状態規則を照合する。

- 本節の照合は既存の検査を構成要素として含む。「インデックス、ハブ更新」節の README 整合確認と「書込み時引用識別子実在検証」節の引用識別子実在検証は、この照合の構成要素である
- 照合では、意図した変更が正規ファイルに反映されていること、既存の有効内容に意図しない消失・変更が残っていないこと、必要な参照関係と索引、状態規則（frontmatter 必須フィールド、Decision の初期状態等）に不整合が残らないことを確認する
- 照合で意図した変更の未反映、意図しない消失・変更、参照不整合を検出した場合は修正して再照合する。修正できない場合は保存を完了扱いにせず、検出内容と不足を報告する
- 保存操作の成功だけを保存の完了根拠としない。この照合で意図した変更の反映と既存内容の意図しない消失・破壊が無いことを確認できて初めて保存を完了とする

## 中断・部分失敗後の再実行

書込み前、一部書込み後、保存後・検証前の各段階での中断、および同一入力の再投入では、実際の正規状態から成立済み・未成立・保留を再構成し、未成立部分のみを継続する。

- 再構成の根拠は実ファイルの現在状態である。REQ / Decision ファイルの存在と内容、REQ 番号の採番状態（最大 REQ 番号）、README 索引への登録有無、frontmatter の状態から、どの保存操作が成立し、どの操作が未成立かを判定する
- 成立済みの変更を重複適用しない。採用済み内容を消失させず、誤った採番（REQ 番号の重複・欠番）を行わず、未検証のまま保存を完了扱いにしない
- 一部書込み後に中断した場合は、書込み済みファイルの内容を正規状態として読み込み、残る未成立部分の操作だけを実行する。成立済みの作成・追記を取り消して最初からやり直す形の再実行は採用済み内容の消失を生むため行わない
- 再構成で成立・未成立を判定できない部分は保留して、判定に必要な情報の不足を報告する。判定できない部分を成立済みまたは未成立と決めつけない
- 再実行時は「リモート同期と hash 検証」節の手順から再開し、pull 後の `git rev-parse HEAD` の hash 確認で正規状態を確定してから、未成立部分の保存と検証を継続する

## 局所矛盾防止

保存完了後、draft-meta を使って、保存後に残る既知の矛盾を検出可能な範囲で防止する。

- 語彙の不整合
- 責務の重複、欠落
- 実行時コマンド境界の矛盾

SPLIT や REQ 再構成候補を検出した場合は、inspect-docs workflow（backlog-auto stage 1 駆動）の REQ 構造レビュー検出事項として扱う。
本工程では保存可能範囲を実行し、完了報告の follow-up として明示する。
この検査は保存時の局所的な矛盾防止であり、inspect-docs workflow（backlog-auto stage 1 駆動）の全体意味レビューの代替ではない。

## インデックス、ハブ更新

1. CREATE 時は `docs/requirements/INDEX.md` に新規行を追加する。
2. APPEND / UPDATE 時は `docs/requirements/INDEX.md` の該当 REQ title 列を frontmatter 値に合わせて更新する。
3. CREATE 時は `docs/INDEX.md` に新規リンクを REQ 番号順の正しい位置へ挿入する。
4. APPEND / UPDATE 時はタイトル変更がある場合のみ `docs/INDEX.md` の該当 REQ リンクテキストを更新する。
5. 両ファイルの更新後、`agentdev-req-file-manager` の整合性チェック自動修正手順に従って検証する。

## リモート同期と hash 検証

1. `git pull --ff-only` を実行する。
2. fast-forward できない場合はエラーで中止する。
3. pull 後の `git rev-parse HEAD` を取得し、ドラフト読込時の hash と一致することを確認する。
4. 一致する場合は保存を継続する。
5. 一致しない場合はリモート変更検出メッセージを表示し、ドラフト読込からやり直す。

## RU パス保存禁止

docs 永続文書に RU パスを記録しない。
RU は一時成果物であり、削除は case-ready 成功後にのみ実行する。blocked / failed / 中断時は保持する。
