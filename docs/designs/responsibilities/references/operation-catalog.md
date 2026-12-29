---
title: 操作カタログ（対象操作の境界（初期セット））
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/responsibilities/custom-tool-contracts.md から参照される詳細仕様（遅延読み込み）。 -->

<!-- ADF-COVERS(design): REQ-011-022, REQ-011-025, REQ-011-026, REQ-011-033 -->
<!-- ADF-COVERS(design): REQ-011-034, REQ-011-035（pr_create の対象識別契約と読戻し照合3項目。custom-tool-contracts「対象操作の境界（初期セット）」節対応） -->

# 操作カタログ（対象操作の境界（初期セット））

操作カタログを以下の22操作として定義する。

- 基本操作: issue_create、issue_read、issue_update、issue_close、pr_create、pr_read、pr_merge、pr_changed_files、pr_mergeable、pr_update、pr_close、pr_list
- 追跡Issue操作: issue_list、issue_reopen
- Release 操作: release_create、release_list、release_read、release_publish。Release 草稿作成（release_create）はタグ名、タイトル、本文、prerelease を入力とする WRITE であり、作成後の読み戻しでタグ対応・draft 状態・prerelease を VERIFY し、本文は「本文のファイル入出力と sha256 照合」節の照合を行う。Release 一覧読取（release_list）と Release 読み戻し（release_read）は READ であり、タグと Release の対応確認用に正規化して返す。Release 公開（release_publish）はタグ名と公開承認の根拠（承認した HITL 質問 ID・回答の記録参照）を入力とする WRITE であり、対象 Release の draft 解除のみを行い（タイトル・本文・prerelease を変更しない）、作成後の読み戻しで draft=false・published_at を VERIFY する。承認根拠の検証は Tool 境界では構造検査（必須・非空・形式）までとし、参照された承認記録の実在・承認済み確認は呼出元 workflow の責務とする（Tool は実行機構であり、判断・承認の所有者は Workflow／利用者側）。release_create の入力契約には公開モード（draft の解除、publish 相当のフィールド）を含めず、契約外の公開指定フィールドを含む要求は副作用発生前に入力契約違反として拒否する
- Comment 操作: comment_create、comment_list、comment_update、comment_delete。Comment は Issue と Pull Request の会話コメントを同一の論理リソースとして扱う。comment_list の各要素は commentId、body、createdAt、updatedAt、url を返す。comment_update と comment_delete は commentId を対象識別子として使用する。commentId の公開型は文字列とし、GitHub 実装は数値コメント id を文字列化する
- 廃止済み操作: issue_comment（body あり＝追加、body なし＝読取の二重モード）は正規操作カタログから除去済みであり、ADF 内部の呼出元は Comment 操作への移行が完了している。GitHub 版・Local 版のいずれの実装にも issue_comment は存在せず、廃止は確定している
- pr_create の入力契約・対象識別契約: Pull Request 作成の公開入力契約は GitHub Draft PR を生成する入力（draft）を含まない。契約外の draft フィールドを含む要求は副作用発生前に REQ-011-028 の入力契約違反として拒否する（REQ-011-031）。Draft 状態は pr_read による観測対象であり、作成・更新操作での指定・変更の対象としない。作成対象の Case（Issue）は公開入力契約による明示的な対象識別（対象番号の指定）で解決する。Local 実装は対象を最新Caseの推測で解決せず、対象識別を欠く要求は副作用発生前に入力契約違反として拒否する。GitHub 実装は対象識別を受理するが PR 作成の対象解決には使用せず、対象は head branch で特定する（受理条件差は本 Design が宣言する例外であり、pr_merge の commitHash と同一の形式。両版の公開契約の同一性は維持する）
- pr_create の読戻し照合: 成功確認（VERIFY）は作成時送信値と読戻し値の一致を base・head・body の3項目すべてで必須とし、各項目の不一致は成功確認を拒否する。読戻しに必要な取得情報（base・head・body の取得、head の短縮形式〔branch 名〕と完全形式〔owner:branch〕等の物理表現の正規化を含む）は runner 実装が取得し、比較は正規化後の論理値で行う
- pr_read の拡張: 成功結果に Pull Request 本文（body）と Pull Request の Draft 状態を表す boolean（isDraft）を含む。GitHub backend は対象 Pull Request の実際の Draft 状態を isDraft に写像し、Local backend は false を返す（REQ-011-032）。本文の出力先ファイルの指定を受けた場合は成功結果に本文全文を含めず、出力した本文の sha256 を含める（「本文のファイル入出力と sha256 照合」節。REQ-011-030、REQ-134-006）。本文の論理的な範囲はローカル版の物理写像（ローカルIssue共通スキーマ Design）に従い、読み取りと更新が round-trip 可能な同一の論理範囲（ローカル版ではマージ前確認・Design確定候補・Findings / Capture候補の3セクション群の直列化）とする
- pr_update: title と body を対象とする項目単位の部分更新操作。指定されていない項目は保持し、更新後は読み戻しによって要求値の反映を確認する。ローカル版では Pull Request タイトルの正をマージ前確認セクション内の PR タイトル行とし、pr_update の title は同行を置換する
- pr_close と pr_list: Pull Request を統合せずに閉じる pr_close は WRITE であり、閉じた後に読み戻して対象 Pull Request の state が closed であることを VERIFY する（REQ-011-036）。Pull Request 一覧の pr_list は READ であり、issue_list と同じ完全一覧・安全上限・絞り込みの規律に従う（REQ-011-037）。Pull Request の reopen 操作はカタログに含めない
- pr_read の CI 検査結果: pr_read の成功結果に対象 Pull Request の CI 検査結果（各検査の名前と結論の一覧、および成功・失敗・保留・検査なしの別による集約）を含める（REQ-011-038）。GitHub backend は GitHub の検査結果をこの正規化へ写像し、Local backend は検査なし（一覧は空、集約は none）を返す。CI 検査結果は時間変化し得る READ 値であり、連続読取の一致を要求しない。検査なしは失敗として扱わない
- Pull Request の単位とマージ結果: pr_read・pr_update・pr_merge・pr_close の対象は単一の Pull Request であり、その state は対象自身の状態から判定する（REQ-011-039）。pr_merge のマージ結果は統合した Pull Request ごとに記録し、記録から対象の Pull Request を一意に特定できるものとする（REQ-011-040）。GitHub backend は Pull Request を head ブランチで特定し、Local backend の物理写像はローカルIssue共通スキーマ Design が定める
- pr_merge の入力契約: pr_merge はローカル版の取り込み確認情報として commitHash（文字列、任意フィールド）を受理する。ローカル版では必須として検証し（実在確認）、GitHub 版では受理してマージ動作には使用しない
- issue_update の部分更新不変条件: 変更を要求していない追跡Issue軸（role）を保持する。VERIFY の照合対象は追跡軸の完全一致と要求通常ラベルの包含とし、確認時点での第三者による通常ラベル追加を不変条件違反として失敗扱いにしない
- issue_reopen の追跡Issue取扱い: 再オープンによって role と通常ラベルを保持する。追跡状態の再オープン遷移（クローズ済み→検討中）は本文の状態保持節の更新として呼出側が行い、Tool は追跡状態遷移を機械適用しない。Case Issue には追跡状態遷移を適用しない。既に open の追跡Issueへの再オープンは要求的状態の確認をもって冪等に成功とする

VERIFY 適用（READ / WRITE 分離）:
- WRITE 操作（issue_create、issue_update、issue_close、issue_reopen、comment_create、comment_update、comment_delete、pr_create、pr_update、pr_merge、pr_close、release_create、release_publish）: 副作用そのものを読み戻し、要求した状態の反映と保持対象不変条件の維持を確認する。Comment WRITE は対象 Comment の存在・本文で判定し、Issue / Pull Request の open / closed 状態を成功証拠として使用しない
- READ 操作（issue_read、issue_list、comment_list、pr_read、pr_list、pr_changed_files、pr_mergeable、release_list、release_read）: 取得結果の構造と契約上必要な意味的整合性を確認する。時間変化し得る値（mergeable、isDraft 等）について連続読取の一致を要求せず、取得時点の状態を正規化して返す。pr_mergeable は単一読取の正規化結果を返し、直後の再読取との一致確認を行わない

一覧完全性:
- issue_list、pr_list と comment_list は Tool 内部で必要なページをすべて取得し、完全一覧として返す。上位層は GitHub API のページングを指定しない
- フィルタ可能な軸（state、labels 等）はサーバ側絞り込みクエリへ推送し、安全上限への到達可能性を低減する。上限値は本 Design のパラメータとして定義する
- issue_list の search 指定はサーバ側絞り込み推送の対象である（REQ-011-033）。search 指定時は search/issues エンドポイント（q=repo:{owner}/{repo} is:issue state:{state} {search} in:title label:...）へ切替え、クライアント側 title フィルタ（title.includes）は Local 版のみの実現手段とする。search 未指定時は従来どおり list 系クエリの完全走査とする
- 物理写像差異の宣言（REQ-011-024）: GitHub 版 in:title は tokenized 照合であり substring と異なり前方部分文字列照合（例: 「REQ-012」で「REQ-0122」を拾う）が成立しない場合がある。重複回避検索の呼出側は検索キー選定でこの差を考慮する。Local 版は includes() を維持し同一観測契約とする
- 運用注意: GitHub search index の更新遅延（作成直後の Issue が検索に現れるまで秒〜分程度かかる可能性）、search API rate limit（30 req/min）。安全上限（10ページ×100件）の意味は変更しない
- 安全上の上限によって完全取得できない場合は再試行可能な失敗（operation-failed）として扱い、不完全な一覧を完全な成功結果として返さない。呼出側の回避手順（期間分割等）は各 workflow 文書が定める

失敗分類の判定規則:
- 存在しない対象（Issue 番号、commentId、PR 番号）への操作は、入力が構造的に有効であれば operation-failed とする（存在性は入力妥当性ではない）
- runner 実行時の外部操作失敗（gh / GitHub API の HTTP エラーを含む）は operation-failed に分類し、Tool / runner 自体の異常終了のみを enforcement-crashed に分類する
- WRITE 実行後に読み戻し確認を完了できない場合は verification-incomplete とする

GitHub版 / Local版等価性:
- 両版は操作名、入力構造、出力構造（pr_read の isDraft を含む）、Comment 識別概念（commentId の役割と公開型）、Issue の論理状態遷移、READ / WRITE の成功意味、失敗の意味を同値とする
- 物理写像に起因する値域差異（ローカル版追跡Issueの通常ラベル非許容。issue-tracking Design の値域定義に従う）と、role: case の状態モデルに起因する受理条件差（ローカル版 case の再オープン拒否。ローカルIssue共通スキーマ Design の状態遷移に従う）、および Local 版が GitHub Draft PR に相当する状態を持たないことによる isDraft の値差異（Local 版は常に false。REQ-011-032）は、本 Design が例外として明示する
- pr_merge の入力契約に起因する受理条件差（ローカル版は commitHash を取り込み確認情報として必須検証〔実在確認〕し、GitHub 版は受理してマージ動作に使用しない。「pr_merge の入力契約」の宣言に対応）は、本 Design が例外として明示する
- Pull Request の状態と CI 検査結果の値差異（Local 版は Draft 状態を持たず isDraft は false。Local 版は CI を持たず CI 検査結果は検査なし。Local 版の Pull Request の closed はマージ前確認セクション内の PR 状態行で表現する）は、本 Design が例外として明示する
- Release 操作（release_create、release_list、release_read、release_publish）は GitHub 接続専用とし、Local 版は構造化失敗（operation-failed。ローカル環境では GitHub Release 相当の状態を持たない旨を詳細に含む）を返す。失敗分類は既存の値域を維持する。この例外は本 Design が明示する

操作カタログの完全列挙（22操作）は契約テストで固定し、対象外機能の追加を検出する。

- 操作の模擬追加で、原本1箇所の更新だけで全利用側へ反映されることを確認する。実装内部の変更箇所の数は合格基準としない
- 危険な操作が追加されないこと・操作種別・互換性の独立外部契約検査は現行のまま維持する
- ローカル版 rules yaml（frontmatter・headings・labels・status）は操作用スキーマの記述にとどまらず、実行器が実行時に消費する機械可読定義として運用する
- 操作一覧と定型入力検査の原本は `src/common/tools/agentdev-gh/operation-catalog.ts` の `GH_TOOL_OPERATION_DEFINITIONS` 単一テーブルである。操作名称・副作用分類・入力フィールド宣言・not-a-record 様式を原本テーブルで所有し、`GH_TOOL_OPERATIONS` / `GH_TOOL_OPERATION_CATALOG` / 公開スキーマの enum と説明文 / specs の共通入力検査を派生させる。specs 登録（buildRequest / parseSuccess / verify の操作固有実装）は自動派生不可能な差分実装として原本テーブルの対象外である。共通入力検査の detail メッセージ文言は原本の定型形式へ正規化するが、機械契約（error code / field 名）は不変とする
- ローカル版 rules yaml の実行時消費範囲（required フィールド、id パターン、role enum、forbidden フィールド、comment_seq minimum）は前書きの値域・必須・パターンの正である。`LocalIssueFrontmatter` の TS 型はコンパイル時契約として残置する。forbidden フィールド混入と required: true フィールド欠落の読取拒否（fail-closed）を実行時に強制する
