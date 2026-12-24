---
title: Custom Tool 操作契約
status: accepted
created: 2026-08-24
updated: "2026-12-24"
---
<!-- ADF-COVERS(design): REQ-011-022, REQ-011-025, REQ-011-026, REQ-011-033 -->
<!-- ADF-COVERS(design): REQ-011-034, REQ-011-035（pr_create の対象識別契約と読戻し照合3項目。custom-tool-contracts「対象操作の境界（初期セット）」節対応） -->
<!-- ADF-COVERS(design): REQ-009-051, REQ-052-012, REQ-052-013, REQ-052-014, REQ-052-015 -->
<!-- ADF-COVERS(design): REQ-052-016, REQ-052-017（障害局面の書込み経路限定と診断手順分類の操作契約設計） -->
<!-- ADF-COVERS(design): REQ-052-018（issue_close の終了前提の Tool 実行境界設計） -->
<!-- ADF-COVERS(design): REQ-011-030, REQ-011-036, REQ-011-037, REQ-011-038, REQ-011-039, REQ-011-040, REQ-134-001, REQ-134-002, REQ-134-003, REQ-134-004, REQ-134-005, REQ-134-006, REQ-134-008, REQ-134-009 -->
<!-- ADF-COVERS(implementation): REQ-011-001, REQ-011-002, REQ-011-003, REQ-011-005, REQ-011-008, REQ-011-009, REQ-011-013, REQ-011-014, REQ-011-015, REQ-011-020, REQ-011-021, REQ-011-022, REQ-011-023, REQ-011-024, REQ-011-025, REQ-011-026, REQ-011-031, REQ-011-032, REQ-052-001, REQ-052-002, REQ-052-003, REQ-052-004, REQ-052-005, REQ-052-008, REQ-052-009, REQ-052-010, REQ-052-011 -->
<!-- ADF-COVERS(implementation): REQ-127-005 -->
<!-- ADF-COVERS(implementation): REQ-128-001（移管記録の現行化・移行期記述と draft 固有識別子の除去の実装対応） -->

# Custom Tool 操作契約

Git、GitHub、外部ソース（URL、Git リポジトリ等）からの取得等の構造化された副作用操作を担う Custom Tool の操作契約と失敗時動作を所有する
（REQ-052）。

本 Design は REQ 要件行を逐語複製しない。REQ 行は ID で参照し、Tool 操作契約の視点で再構成して記載する。

## 操作契約の構成要素

操作契約の構成要素に入力契約と失敗分類の厳格化を追加する。

入力契約（操作単位の定義）:
- 各操作は操作単位の入力フィールド定義（必須、任意、型）を持ち、操作の入力定義に存在しないフィールドを含む要求は副作用発生前に invalid-input で拒否する
- 必須フィールドの不足も副作用発生前に invalid-input で拒否し、問題となったフィールドまたは不足フィールドを特定できる情報（フィールド名を含む）を返す。検証結果は構造化されたエラー情報として操作スペックから engine へ返す
- 一つの flat schema に操作ごとの必須条件を文章だけで補う運用を解消する。公開される Tool スキーマは契約型（contracts.ts）に追従し、実行時 validator と矛盾しない。実行時検証が公開スキーマより厳密であることを妨げない。スキーマと validator の一致性（実行時受理集合が公開スキーマ許容集合に含まれること）はテストで検証する

失敗分類:
- GhToolFailureKind は invalid-input、operation-failed、verification-incomplete、enforcement-crashed、config-uninterpretable、path-unresolvable の6種を維持し、相互に集約しない
- runner と engine の間の実行応答は失敗クラス情報を持ち、外部操作の失敗（HTTP エラー、対象不在）と Tool / runner 自体の異常を engine が区別して分類する
- 入力契約違反は invalid-input とし、外部操作の失敗・検証未了・Tool 異常と同一分類に集約しない

runner 応答 before 契約（追跡軸保持 VERIFY の実行前状態接合）:
- issue_update、issue_reopen の追跡軸保持 VERIFY は、副作用後の読み戻しのみでは自己保持できない実行前状態を必要とするため、runner の成功応答 payload は実行前状態（before）を正規化済み導出値として含める。含める導出値は state、labels、role、closeReason とし、正規化規則は契約型（contracts.ts）と追跡スキーマ（tracking-schema.ts）の実装に従う
- runner と engine の間の内部契約を拡張する場合は、GitHub 版と Local 版へ同時に反映する。Local 版の実装が未完了の間は、最低限の型整合を維持し、当該操作の VERIFY は fail-closed で verification-incomplete として返ることを許容する

## 対象操作の境界（初期セット）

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

### issue_close の終了前提（Case Issue）

issue_close は、対象が Case Issue（case role の Issue）である場合、終了操作の前提として機械受理の判定記録を検証する。判定記録は case-close 機械工程が生成し、決定的な保存場所（メイン repo root の `.agentdev/close-acceptance/issue-{NNNN}.json`）に置かれる。Tool は呼出元の申告を受け取らず、自ら記録を読み取り、対象 Issue 番号と判定対象版（close 時点の対象を識別する版情報。様式はライフサイクル Design が所有）への束縛と判定内容（変更後の正規完了判定に基づく機械受理の成立）を検証してから副作用を実行する。記録が存在しない、読み取れない、対象 Issue または対象版と一致しない（過去の合格結果の再利用を含む）、判定が不成立のいずれかの場合は副作用を実行せず構造化失敗を返す（fail-closed、REQ-052-004 と同型）。追跡Issue（tracking role）の終了には本前提を適用しない。記録の保存場所はメイン repo root に固定し、Tool は worktree コンテキストから呼び出された場合も main repo root 側の保存場所へ解決する（呼出側の cwd に依存しない単一の決定的解決規則）。判定記録の様式・保存場所・回収は検証に伴う一時資材の取扱いと後片付け責任 Design が所有する。同一マシン上の呼出元による判定記録の偽造防止は本契約の対象外（事故的迂回と規律欠落の抑止を対象とする）とし、生 gh WRITE の迂回検出は REQ-052-002 の既存 Plugin/Hook guard が担う。

### pr_merge の一時的失敗の扱い

pr_merge は、gh のエラー出力が HTTP 5xx・レート制限による 403・429・要求送信前の接続失敗のいずれかを示す場合に限り再試行する（副作用が発生していないことが確定した失敗のみ。接続失敗では再試行の前の PR 状態読取で確定する）。レート制限による 403・429 の判別は応答の HTTP 状態と応答ヘッダを根拠とする（HTTP 429、x-ratelimit-remaining が 0 の 403、retry-after の指定を伴う 403 のいずれか。ヘッダ名は大文字小文字を区別せずに読む）。要求送信前の接続失敗は HTTP 応答を伴わない失敗として検出する（gh は要求送信前の接続失敗と応答待ち中の転送断を同じエラー出力に畳み込むため、送信前であることを出力から確定できない。再送の安全は再試行の前の PR 状態読取で担保する）。権限不足・認証失敗の 403、409・405、対象不在は再試行しない。応答 timeout は副作用の有無が確定しないため再送せず、PR の状態を読んで判定する。再試行は失敗の種類ごとに次の 2 系とし、回数・間隔の値は本 Design が所有する。(1) HTTP 5xx と要求送信前の接続失敗は間隔 5 秒で最大 5 回再試行する。(2) レート制限による 403・429 は、応答の retry-after で指定された待ち時間（応答に retry-after がない場合は 60 秒）を 1 回だけ待ってから試し直す。(2) の試し直しは pr_merge の操作ごとに合計 1 回までとし、(1) の回数と間隔に含めない。再試行の前には PR の状態を読み、既に merged の場合はマージ要求を再送せず VERIFY へ進む。状態読取に失敗した場合はマージ要求を再送せず構造化エラーを返す。VERIFY の merged 読戻しは伝播遅延を吸収する上限付きの再照合を行う（release_create と同型）。上限超過時は再試行不能の失敗として構造化エラーを返し、検証未了のまま成功を返さない（verification-incomplete）。再マージの禁止は case-close の停止条件として維持する。待ち時間の根拠は GitHub の公式文書（REST API の rate limits。レート制限の応答では retry-after で指定された秒数を待ち、指定がなければ x-ratelimit-reset まで、いずれもなければ少なくとも 1 分待つ）であり、retry-after がない場合の待ち時間は 60 秒とする。

### 本文のファイル入出力と sha256 照合

本文を入力とする書き込み操作（issue_create、issue_update、pr_create、pr_update、comment_create、comment_update、release_create）の本文は、ファイルパスの指定（body_file）でのみ受け取る。文字列の本文入力は公開入力契約に含めず、これを含む要求は副作用の発生前に入力契約違反（invalid-input）として拒否する（REQ-134-001、REQ-134-003）。本文ファイルの読み取りは engine が行い、GitHub 版・Local 版の runner とホスト接続領域の adapter は読み取り済みの本文を受け取る。パスの解決を runner や配布物が担わない。

パスの境界（REQ-134-002）: body_file と読取操作の出力先パスは、解決結果が次のいずれかの配下にある場合にのみ受理する。(1) Tool の実行コンテキストが示す作業ツリーのルート配下（Custom Tool は呼出コンテキストの worktree、adapter 経由は adapter が渡す作業ツリー。プロセスのカレントディレクトリには依存しない）、(2) 許可された一時領域であるメイン repo root 配下の `.agentdev/tmp/`（worktree から呼び出された場合もメイン repo root 側へ解決する。issue_close の終了前提の判定記録の保存場所と同一の解決規則）。`.agentdev/tmp/` 自体の配置規則は一時ファイルの配置規律（REQ-018-008）が所有し、本 Design は再定義しない。判定は許可ルートと対象の両方をシンボリックリンク・ジャンクションを解決した実パスで比較し（Windows では大文字小文字を区別しない）、領域外または解決不能のパスは path-unresolvable として副作用の発生前に拒否する。オペレーティングシステムの一時領域は許可しない。本境界は Tool の入出力パスに適用されるものであり、呼出側が受け取った本文ファイルを別の領域へ複製することを妨げない。境界の目的は事故的な迂回と規律欠落の抑止であり、同一マシン上の悪意ある呼出元の防御は対象外とする（作業ツリー内の任意ファイルは読み取り可能であるため、秘匿情報の漏洩に対するセキュリティ境界ではない。issue_close の終了前提と同じ限界）。本境界は新規の hard control であり、新規統制追加の原則（DEC-001 決定4）に基づく。7 条件のうち問題の条件は、本文の文字列引数の廃止と一体の予防として成立する（境界の不在それ自体は観測された問題ではない）。再評価の条件は、一時資材の 3 層分離（一時ファイル、工程間の引継ぎ、恒久証跡の保存先と寿命）の定義の確定によって許可された一時領域の見直しが必要になった時点、および境界が正規の呼出しを拒否したことが観測された時点とする。

本文ファイルの読み取り: 本文ファイルは UTF-8（BOM なし）のテキストであることを要求する。ファイルが存在しない、読み取れない、BOM を含む、UTF-8 として厳密に復号できない（不正なバイト列を含む）いずれかの場合は副作用の発生前に invalid-input として拒否する（REQ-134-003）。復号は不正なバイト列を検出する方式で行い、検出されずに置き換えられた文字を本文として送らない。

sha256 照合（REQ-134-004）: 本文を扱う書き込み操作の VERIFY は、送信した本文と読み戻した本文それぞれを改行正規化（CRLF を LF へ置換し、末尾の改行を除去する）した後の sha256 を比較し、一致した場合にのみ成功を返す。正規化の規則は本文を扱う 7 操作で同一とする。読み戻した本文が正規化後に送信本文と一致しない場合は verification-incomplete として成功を返さない。文字数・行数の比較では検出できない同数の文字置換も sha256 の不一致として検出する。pr_create の base・head の照合は「pr_create の読戻し照合」の規定のまま行う。

成功結果の sha256（REQ-134-005）: 本文を書き込んだ操作の成功結果に、照合に使用した正規化後の本文の sha256（16 進・小文字）を含める。呼出側はこの値を、原本ファイルに同一の正規化を施して独立に計算した値と機械的に比較する。比較はスクリプト等の機械的手段で行い、目視による一致判断に代替させない。期待値の入力を呼出元から受け取らず、Tool が送信本文から計算した値を返す。

読取操作の本文ファイル出力（REQ-134-006）: issue_read と pr_read は本文の出力先ファイルパスを任意の入力として受理する。指定時は読み取った本文の改行を LF に正規化して UTF-8（BOM なし）で当該ファイルへ保存し、成功結果に出力パスと出力本文（ファイルの内容そのもの）の sha256 を含め、本文全文を含めない（REQ-011-030）。出力先の書込みに失敗した場合は成功を返さない（外部への副作用は発生していない。operation-failed）。出力ファイルは呼出側が読み取るため、操作ごとに Tool が削除する一時ファイルには含めず、回収は呼出側の責務とする。

Comment 操作の本文: comment_create と comment_update の本文も body_file で受け取る。コメント本文の読み取りは comment_list のまま（本文を成功結果に含める）とする。コメント一覧（comment_list）の本文ファイル出力と comment_update の本文ファイルの作成方式は、本節の対象外とする。

公開スキーマ: body_file と読取操作の出力先パスは、操作の原本テーブル（operation-catalog.ts）、契約型（contracts.ts）、公開スキーマ（public-schema.ts）のすべてに追加する。公開スキーマの properties は手で記述され、追加のプロパティを許さない（`additionalProperties: false`）ため、公開スキーマへの追加を欠くと、Custom Tool を登録するホストの入力検査で要求が Tool の拒否に届く前に落とされる。

### Comment 操作の本文ファイル入出力

コメント一覧（comment_list）は、本文の出力先ディレクトリを任意の入力として受理する（REQ-134-008）。指定時はコメント 1 件を 1 ファイル（ファイル名は `{commentId}.md`）に、本文の改行を LF に正規化して UTF-8（BOM なし）で保存する。成功結果の各要素は commentId、createdAt、updatedAt、url、出力先のパス、出力した本文（ファイルの内容そのもの）の sha256 を含め、本文全文を含めない。出力先の指定がない場合は本文を成功結果に含む。「Comment 操作」の comment_list の各要素の規定は出力先を指定しない場合の規定であり、出力先を指定した場合は本節の規定を適用する。出力先への書込みに失敗した場合、および出力先ディレクトリが存在しない場合は成功を返さない（operation-failed）。出力先ディレクトリは作成しない。出力先ディレクトリと出力ファイルは「本文のファイル入出力と sha256 照合」節のパスの境界（REQ-134-002）に従い、領域外は副作用の発生前に path-unresolvable として拒否する。出力ファイルは呼出側が読み取るため、操作ごとに Tool が削除する一時ファイルには含めず、回収は呼出側の責務とする。

コメント更新（comment_update）の本文ファイルは、comment_list の本文ファイル出力で得た当該コメントのファイルを機械的に編集して作る（REQ-134-009）。コメント本文を文字列から再構成しない。更新対象の記録はコメントのヘッダで識別し、同じヘッダのコメントが複数ある場合は本文から当該の記録単位のものを特定する。commentId は本文ファイル出力の成功結果から取得する。コメントの ID を完了条件や Issue 本文に固定しない。「本文のファイル入出力と sha256 照合」節のコメント本文の読取りの規定（コメント一覧の本文ファイル出力を同節の対象外とする規定）は、出力先を指定しない場合の規定として本節と併せて読み、出力先を指定した場合は本節を適用する。

本文ファイルと読取操作の出力先は、一時資材の 3 層では実行内一時資材または工程間引継ぎ資材に当たる（REQ-118-010）。配置先は作業ツリー配下とメイン repo root の `.agentdev/tmp/` に限定され（REQ-134-002）、オペレーティングシステムの一時領域は使わない。作業ツリー内では、Tool が入出力するファイルを作業ツリーの `.agentdev/tmp/` 配下に置く（検証に伴う一時資材の取扱いと後片付け責任 Design「一時資材の 3 層と一時ファイルの回収」節）。「本文のファイル入出力と sha256 照合」節のパスの境界は、一時資材の層区分（REQ-118-010）によって変更しない。再評価は、境界が正規の呼出しを拒否したことが観測された時点に行う。

## ローカル版実装差し替え

ローカル版は同一の操作契約で Case ファイル読み書きを実装した Local 実装を提供する（REQ-011-006、DEC-004）。
Workflow は GitHub 版と Local 版の差を認識しない。

ローカル版の正規原本は `src/common/tools/agentdev-gh/local/` とし、通常版 `src/common/tools/agentdev-gh/` と同一の `agentdev-gh` 名で対応させる。
GitHub I/O の操作契約、VERIFY、失敗時動作、環境依存隠蔽、ローカル版実装差し替えの正規所有は本 Design が一元的に担う。
操作契約表と拡大手続き（PR 変更ファイル一覧取得、PR mergeable 状態取得）は「対象操作の境界（初期セット）」が所有する。gh 直接記述の検出スコープは IR-053（gh 直接記述検出）が所有する。Windows 環境依存の実装詳細（コンソールエンコーディング初期化、一時ファイル運用等）は Tool 内部に隠蔽し、Design では正規所有しない。本文のファイル入力（body_file）と読取操作の本文ファイル出力は「対象操作の境界（初期セット）」の「本文のファイル入出力と sha256 照合」節が正規所有する。
GitHub I/O 操作契約の implementation 対応（REQ-011-001、REQ-011-002、REQ-011-003、REQ-011-005、REQ-011-008、REQ-011-009、REQ-011-013、REQ-011-014、REQ-011-015）は本 Design の実装対応宣言が所有する。

## 迂回防止

Plugin / Hook（tool.execute.before 等）により、生 gh WRITE 等の正規経路迂回を検出・拒否できる。
禁止範囲（読み取り系の許容等を含む）は本 Design が所有する。

読み取り系の許容: agentdev_gh の読み取り操作が operation-failed（安全ページ上限到達等）で継続不能になった場合の contingency として、読み取り専用 gh CLI の手動実行（gh issue list --search 等、読取形式に限定）を許容する。書込み系（作成・更新・クローズ・merge・comment）の直接実行は許容しない（gh api の読取り・書込みの区分は後述の「gh api の副作用分類境界」に従う）。この許容に基づき、配布 reference（agentdev-issue-management/references/issue-operation-safety.md、agentdev-workflow-case-open/references/definition-pr-and-idempotency.md）における読取系 gh 直記述は IR-053 の例外パス（IR053_EXEMPT_PATHS）として登録する（REQ-095-003 の contingency 原則に基づく）。

gh api の副作用分類境界: 検出器（gh-write guard）の gh api に対する禁止範囲は次の分類に従う。(1) 明示的な書込みメソッド指定（--method / -X の POST・PATCH・PUT・DELETE）を含む gh api は書込みとして拒否する。(2) フィールド系・入力系オプション（-f/--raw-field、-F/--field、--input 等）を含み、かつ明示的な GET 指定を含まない gh api は暗黙 POST として書込みとして拒否する（gh CLI の既定動作: パラメータ追加時の既定メソッドは POST に切替わる）。(3) 明示的な GET 指定と併用するフィールド系オプションは読み取りとして許容する（gh CLI は --method GET 指定時パラメータをクエリ文字列として送る）。(4) 判定要素の解析が不能または曖昧な組合せは書込み側に分類して拒否する（検出器の over-block 許容・under-block 不許容の方針）。境界の変更による見逃しの増加を許容せず、変更前に拒否した書込みの各ケースが変更後も拒否されること（ケース単位の対応づけ。件数の比較では代替しない）と、許可対象の読取りが通過することの両方を検出器試験で証明する。検出器は本境界に従って実装し、検出器実装が境界を先行して決定しない。

respawn 検討（起動環境障害の contingency）: 起動環境障害（harness 内 spawnSync 失敗等）の劣化サイクル再発により、障害の持続で時間窓が枯渇する場合、読み取り系 gh CLI の手動実行に加えて、harness 再起動（respawn）による起動環境の再読込を contingency として検討対象とする。respawn の実行契機は劣化サイクルの定量観測（再発までの呼出数・再発局面）が根拠となり、respawn 後は軽量な読み取り操作での疎通確認を前置する。実行契機の判定基準と疎通確認の手順、および respawn で解消しない場合の縮退運用パターン（委譲前疎通確認・最小副作用単位分割と durable state 先行・write-proxy payload の標準配置・gh exit 66 恒常失敗時の bash gh 例外手順と証跡様式）は、配布 reference（agentdev-issue-management/references/issue-operation-safety.md）の「劣化サイクルの定量観測と縮退運用パターン」節が所有する。本 Design は contingency としての位置づけ（respawn は正規経路 `agentdev_gh` への復帰を前提とした検討対象であり、正規経路の代替としないこと）を記録する（REQ-052-015）。

Plugin / Hook の設定契約:

- 強制境界 Plugin の設定は環境変数経由で行う。gh-write-guard Plugin は `AGENTDEV_GH_WRITE_GUARD_CONFIG`（JSON、`enforcedTools` 一覧）を受け付け、未設定時は既定の強制対象で動作し、設定を解釈できない場合は対象副作用を実行せず fail-closed で拒否する（REQ-052-004）。gh-tool Plugin は `AGENTDEV_GH_REPO` で対象リポジトリを指定できる。リポジトリ解決に失敗した場合、failure detail には試行した解決手段（環境変数、gh repo view）、外部コマンドの終了コードと stderr の要因を診断情報として含め、環境変数設定による解決手続きへの導線を維持する（REQ-052-013）
- 正規経路の Custom Tool 名は `agentdev_gh`（GitHub Issue / PR 操作）である。配布物の実行手順はこれらのツール名を経由し、生 gh WRITE の直接実行を正規経路としない（REQ-011-021、REQ-052-010）

## v4 adapter 経由の harness 接続

Custom Tool の操作契約（本 Design 既有）は、v4 では Harness/Backend adapter 境界（ADF v4 実装責務境界 Design・DEC-073）を経由して harness へ接続する。現行の plugins/ による tool 登録配線（agentdev-gh-tool）がこの形態の OpenCode 実装例である。

adapter の追加は必要になった時点で行い、未使用 adapter を先回りして実装しない。種別契約の正は REQ-052、操作契約の正は本 Design、境界定義の正は responsibility-boundaries が所有する。

既存節（操作契約の構成要素・対象操作の境界・ローカル版実装差し替え・迂回防止）は不変とする。

### Codex・Antigravity の GitHub 接続

- Custom Tool を登録できない Codex・Antigravity では、ホスト接続領域の adapter が本 Design の操作契約を gh（既存の gh 用 runner）へ接続する。GitHub 実行経路は gh に固定されており、経路の選択・切替の仕組みを持たない。adapter には Tool と同じ VERIFY ならびに失敗時の意味を等しく適用し、操作前の承認と書込み後の読み戻しを維持する。
- 操作の前に gh CLI で対象リポジトリへの認証と必要な権限を確認し、不足する場合は操作せず失敗を返して利用者の判断まで停止する。操作の失敗は失敗として扱い、別の実行経路への暗黙の切替を行わない。
- adapter を新たな抽象層にせず、操作契約の正は本 Design、種別契約の正は REQ-052、境界定義の正は responsibility-boundaries とする。agentdev_gh の MCP サーバー化と ADF 独自の MCP 接続は行わない。

