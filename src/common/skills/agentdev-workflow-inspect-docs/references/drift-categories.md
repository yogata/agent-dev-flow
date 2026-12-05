# 状態乖離 DRIFT カテゴリの詳細（Design・Decision）

> **文脈**: 本ファイルは docs 横断診断（`agentdev-workflow-inspect-docs` の公開知識節）のカテゴリのうち、状態乖離 DRIFT の 2 カテゴリ（Design 状態乖離 DRIFT、Decision 状態乖離 DRIFT）の判定基準と横断スキャン詳細を定義する。
> カテゴリ一覧とルーティングの入口は [diagnostic-categories.md](diagnostic-categories.md) である。

## Design 状態乖離 DRIFT

draft Design のうち、実装・検証との整合を評価できる段階に達したにもかかわらず状態評価されないままのものを検出する。
単なる draft Design の存在は異常とみなさない。
本観点は正規の観点レジストリへ登録済みであり、レジストリの schema と配置先の正は `agentdev-doc-diagnostics` Design「観点レジストリ」節、extension 経由で参照。

### 判定基準

| 項目 | 内容 |
|------|------|
| 対象 | Design ファイル群のうち frontmatter `status: draft` の Design |
| 対象要件 | 当該 Design の `ADF-COVERS` の implementation 宣言がカバーする REQ。Case 特定の粒度は REQ ファイル単位の近似を含み、行レベルの正規記録先が確定した場合は行レベル判定へ昇格する。REQ ファイル単位近似は同一 REQ ファイルの別行実装完了による誤報告性格を含むため、finding に近似判定である旨を明示する |
| 評価可能段階の到達 | 対象 REQ を実装・検証した Case が完了済み（Issue クローズ済みまたは PR マージ済み）であること。Case 完了状態の取得源は、ローカル版ではローカルIssue共通スキーマに基づく永続ファイル（role: case、終端 `status: closed`。物理パスの正規記述は `agentdev-doc-diagnostics` Design「Design 状態乖離 DRIFT 診断観点」節に正がある）、GitHub 版では Custom Tool 操作契約経由の読み取りとする。診断は読み取りと報告のみ |
| 乖離条件 | 評価可能段階に達しているにもかかわらず frontmatter `status` が draft ままであること。対応記録コメント等に見送り記録（見送り理由・再評価契機）が存在する場合は乖離と判定せず、該当記録の文脈（再評価契機を含む）を finding へ添付する。この文脈提示が再評価契機の消費者契約となる |
| 判定分離 | 単なる draft の存在は指摘しない。経過時間（frontmatter `updated` からの日数）を判定根拠に使わない。時間ベースの draft 放置検出と判定基準を分離し、同一判定を重複保持しない |
| baseline | 適用起点は本診断の実装以降に完了した Case とし、実装前の歴史的完了 Case に遡って適用しない |
| 対象外 | Decision の状態乖離（proposed Decision の受理評価漏れ）。frontmatter `status: accepted`、status なしの Design |

### 横断スキャン観点

- Design ファイル群から frontmatter `status: draft` の Design を収集する（`accepted`、status なしは対象外）
- 各 draft Design の `ADF-COVERS` の implementation 宣言から対象 REQ を抽出する
- 対象 REQ を実装・検証した Case の完了状態を Case 完了状態の取得源から確認する（時間は参照しない）
- 対応記録コメント等の見送り記録（見送り理由・再評価契機）の有無を確認する
- frontmatter `updated` からの経過日数は判定に使用しない（時間ベース放置検出との判定分離を保持する）

### ルーティング先

判定基準の原本は `agentdev-doc-diagnostics` Design「Design 状態乖離 DRIFT 診断観点」節であり、本カテゴリは docs 横断診断の意味診断として直接判定する。
検出は DRIFT カテゴリの finding として報告し、推奨アクションは case-close の Design 状態評価（棚卸し制）への差し戻しを提示する。
finding には REQ ファイル単位近似である旨を明示し、見送り記録存在時は該当記録の文脈を添付する。
診断は読み取りと報告のみとし、Design の status・frontmatter を直接変更しない。

## Decision 状態乖離 DRIFT

frontmatter `status: proposed` の Decision のうち、関連 REQ の実装 Case が進行しているにもかかわらず受理評価されないままのものを検出する。
単なる proposed Decision の存在は異常とみなさない。
本観点は正規の観点レジストリへ登録済みであり、レジストリの schema と配置先の正は `agentdev-doc-diagnostics` Design「観点レジストリ」節、extension 経由で参照。

### 判定基準

| 項目 | 内容 |
|------|------|
| 対象 | Decision ファイル群のうち frontmatter `status: proposed` の Decision |
| 関連 REQ | 当該 Decision の frontmatter `related_reqs` 宣言（Decision 成果物のローカルメタデータ）が示す REQ。Case 特定の粒度は REQ ファイル単位の近似であり、finding に近似判定である旨を明示する。トレーサビリティの covers 対応関係、`agentdev-traceability` の API は使用しない |
| Case 進行の取得源 | 関連 REQ の実装 Case が進行していること（完了 Case が存在する、またはオープンな実装 Case が存在する）の判定は、ローカル版ではローカルIssue共通スキーマに基づく永続ファイル（role: case、完了 Case は終端 `status: closed`。物理パスの正規記述は `agentdev-doc-diagnostics` Design「Decision 状態乖離 DRIFT 診断観点」節に正がある）、GitHub 版では Custom Tool 操作契約経由の読み取りとする。診断は読み取りと報告のみ |
| 乖離条件 | 関連 REQ の実装 Case が進行しているにもかかわらず、受理評価されないまま frontmatter `status` が proposed ままであること |
| 判定分離 | 単なる proposed の存在は指摘しない（新規作成直後で Case 未着手の Decision は指摘対象外）。経過時間を判定根拠に使わない。Design 状態乖離 DRIFT 診断とは観点として分離し、判定基準（対象成果物種別、対象 status、Case 状態条件）を混用しない |
| baseline | 適用起点は本診断の実装以降に進行した Case とし、実装前の Case（移行期間中に開かれた Case を含む）に遡って適用しない |
| 対象外 | frontmatter `status: accepted` の Decision、related_reqs に実装 Case 進行と紐づく REQ がない proposed Decision |

### 横断スキャン観点

- Decision ファイル群から frontmatter `status: proposed` の Decision を収集する（`accepted` 等、proposed 以外は対象外）
- 各 proposed Decision の frontmatter `related_reqs` 宣言から関連 REQ を抽出する（トレーサビリティの covers 対応関係は使用しない）
- 関連 REQ の実装 Case の進行状態を Case 進行の取得源から確認する（時間は参照しない）
- 完了 Case またはオープンな実装 Case が存在する proposed Decision を DRIFT 候補として検出する

### ルーティング先

判定基準の原本は `agentdev-doc-diagnostics` Design「Decision 状態乖離 DRIFT 診断観点」節であり、本カテゴリは docs 横断診断の意味診断として直接判定する。
検出は DRIFT カテゴリの finding として報告し、推奨アクションは case-open の Decision 状態評価への差し戻しを提示する。
finding には REQ ファイル単位近似である旨を明示する。
診断は読み取りと報告のみとし、Decision の status・frontmatter を直接変更しない。
