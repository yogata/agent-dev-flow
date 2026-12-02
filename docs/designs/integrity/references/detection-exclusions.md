---
title: 検出対象除外と third-party Skill 境界
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 検出対象除外と third-party Skill 境界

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
- 監査記録・AUTOGEN に対する免除: 監査記録（audits/ 配下の Report）と AUTOGEN ブロックは、歴史記録・機械生成領域として該当検出の免除対象とする
- AUTOGEN retired 参照行領域の免除: AUTOGEN ブロック内の retired 参照行（機械生成領域として生成された索引行）は、retired 成果物残存検出の免除対象とする方針とする。機械生成領域への手動是正要求を行わない
- em-dash 導入時のゲート方針: em-dash（—）を配布文書へ導入する場合は、意図しない異言語文字・記号の混入を検出する既存 checker の許容更新（導入対象の明示）を同一 PR で行うことを方針とする。checker 実装自体の変更は別 Case の責務であり、本 Design は方針のみを所有する
- 検証エンジン cli.ts（docs-check）の typecheck 対象外範囲: 検証エンジン cli.ts の typecheck 対象は現行の対象範囲に限定し、配布 skill scripts 全体への対象拡張は行わない（対象拡張は本方針の対象外）。対象範囲の拡張判断は別途設計判断を要する
- traceability corpus の走査対象方針: traceability corpus の一次走査対象は、リポジトリ top-level `traceability/` 配下の YAML ファイル（component / package 単位 sidecar、`policy.yaml`）とする。sidecar と policy.yaml は対応関係と検証スコープの正規情報源であり、走査対象へ追加する拡張子は `.yaml` / `.yml` である。
- 走査対象外の例外: inline declaration（producer-only artifact の ADF-COVERS 宣言行）の走査対象拡張子は現行の `.md`、`.ts` を維持する。
- 完全性判定の根拠: inline declaration は producer-only serialization であり、対応関係の完全性判定は sidecar を正規情報源として行うため、inline 走査の拡張子制限が完全性判定を制限しない
- 宣言配置規約（対象外拡張子ファイルの対応宣言）: inline 宣言の走査対象は拡張子 .md / .ts の producer-only artifact のみであり（現行の走査対象方針を維持）、対象外拡張子のファイル（.ps1 等のスクリプト）の implementation / design 対応は top-level traceability/ 配下の sidecar へ宣言する。対象外拡張子ファイル内の ADF-COVERS 形式コメントは正規の対応宣言として扱わず、新規に配置しない。既存の対象外拡張子ファイル内の同形式コメントは sidecar 宣言への集約後に撤去する
IR-067 の docs/reports 免除と同一の位置づけであり


## third-party Skill 境界使用の扱い（skill-use-for-boundary 免除の代替扱い）

third-party Skill 3件（explainer、explainer-book、first-reader）の `.opencode/skills/` 配下に伴う境界検出の扱いを本節に定める（REQ-010-074）。

- 現行の扱い: third-party Skill は DEC-023 の取得機構（`src/third-party/skills.yaml` 宣言、agentdev_third_party 取得）で管理され、IR-058（distribution-untracked-skill-reference）の skills.yaml 宣言 carve-out と IR-068 の INSPECTION-TOLERATED 判定が検出器レベルの正規扱いを持つ。独立の免除登録は行わない
- 再取得時の再発受容: third-party Skill の再取得（third-party-sync）で検出違反が再発した場合は、コードレベルの豁免（検出器の正当使用例外パス追加）または個別修正と再取得時の再発受容（同内容の再検出は既知の実行環境差として扱い、都度の免除登録を行わない）のいずれかで処理する。免除レジストリの再設置は行わない
- 検出器の正当使用例外（IR-055 exempt path 等の checker 実装内パターン）を追加する場合は、本 Design「除外設定の文書化要件」に従い根拠を PR 本文へ記載する

