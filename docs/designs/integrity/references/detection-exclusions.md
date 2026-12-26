---
title: 検出対象除外
status: accepted
created: "2026-12-03"
updated: "2026-12-26"
---

# 検出対象除外

> 本ファイルは ../checker-execution-contracts.md（checker 実行契約と検出基盤規則）から分離した単一トピックの詳細である。契約の位置づけと適用範囲は親 Design を正とする。

## 検出対象除外規定

- 検出対象除外の正規所有は本 Design とする。checker 実装は本 Design の列挙に従い、列挙外の除外を独自に追加しない
- 除外は対象ファイル単位とし、根拠（ルール自己参照、履歴参照領域、検出原理上の技術的除外）を文書化する。
広域 glob による検出回避と検出無効化を許容しない（NG 隠蔽禁止、integrity-contracts と同一規定）
- targeted docs guard は frontmatter または配置ディレクトリに基づく Design 判定を行い、非 Design ファイル
（歴史記録ファイル等）の Design README 登録候補誤検出を抑止する
- 歴史記録ファイル（docs/designs/integrity/audits/ 等）は DEC-013 AG-008 適用範囲の
残存参照判定の対象外とする

検出対象除外の正規列挙を次のとおり確定する。

- node_modules 系: git 管理外ディレクトリ（`node_modules/` 等）はスキャン対象から除外する
- frontmatter 信号キー: `audit_for` を検出制御用の正規信号キーとして列挙する。このキーを持つファイルは監査記録としての免除規定に従う
- 監査記録に対する免除: 監査記録（audits/ 配下の Report）は、歴史記録として該当検出の免除対象とする
- em-dash 導入時のゲート方針: em-dash（—）を配布文書へ導入する場合は、意図しない異言語文字・記号の混入を検出する既存 checker の許容更新（導入対象の明示）を同一 PR で行うことを方針とする。checker 実装自体の変更は別 Case の責務であり、本 Design は方針のみを所有する
- 検証エンジン cli.ts（docs-check）の typecheck 対象外範囲: 検証エンジン cli.ts の typecheck 対象は現行の対象範囲に限定し、配布 skill scripts 全体への対象拡張は行わない（対象拡張は本方針の対象外）。対象範囲の拡張判断は別途設計判断を要する
- traceability corpus の走査対象方針: traceability corpus の一次走査対象は、リポジトリ top-level `traceability/` 配下の YAML ファイル（component / package 単位 sidecar、`policy.yaml`）とする。sidecar と policy.yaml は対応関係と検証スコープの正規情報源であり、走査対象へ追加する拡張子は `.yaml` / `.yml` である。
- 走査対象外の例外: inline declaration（producer-only artifact の ADF-COVERS 宣言行）の走査対象拡張子は現行の `.md`、`.ts` を維持する。
- 完全性判定の根拠: inline declaration は producer-only serialization であり、対応関係の完全性判定は sidecar を正規情報源として行うため、inline 走査の拡張子制限が完全性判定を制限しない
- 宣言配置規約（対象外拡張子ファイルの対応宣言）: inline 宣言の走査対象は拡張子 .md / .ts の producer-only artifact のみであり（現行の走査対象方針を維持）、対象外拡張子のファイル（.ps1 等のスクリプト）の implementation / design 対応は top-level traceability/ 配下の sidecar へ宣言する。対象外拡張子ファイル内の ADF-COVERS 形式コメントは正規の対応宣言として扱わず、新規に配置しない。既存の対象外拡張子ファイル内の同形式コメントは sidecar 宣言への集約後に撤去する
- 検証エンジン自身の実行時出力: `.agentdev/integrity/` 配下（全量整合性検査など検証エンジンが書き出す非永続の検証レポート。git 管理対象外）は走査対象から除外する。検査対象アーティファクトと検査の出力を分離し、前回の実行結果が次回の走査対象に混入しないようにするためである
- 依存整備の副産物（copy 投影と原本の一致検査）: copy 投影と原本のファイル集合・内容の比較から、依存整備の副産物として生じる git 管理外のパス（`node_modules/` 配下、ignore 対象の `bun.lock` など）を除外する。ここで除外する git 管理外とは未追跡であり ignore の規則に合致するパスを指す。ignore の規則に合致していても追跡済みのファイルと、未追跡で ignore の規則に合致しないファイルは比較対象に含める。管理外の判定は git 自身の除外解決に従い、checker は独自の名前リストを追加しない。判定できない場合は除外せず全件を比較する
