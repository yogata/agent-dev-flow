---
name: agentdev-workflow-phase-tasks-create
description: "phase-tasks-create command workflow。工程初回に参考テーマを形成する実装本体。上流成果物がなくても異常とせず、採用規約の解決を利用して参考候補を帰納的に調整し、既存のテーマ識別・手修正・未決事項を保存して必要な参考候補だけを加える。候補を正式な要求や工程完了の判断へ自動昇格しない。USE FOR: phase-tasks-create 実行時の対象解決、上流不存在の扱い、採用規約4状態の解決利用、帰納的候補調整、次工程初回形成の必須事項保持。DO NOT USE FOR: テーマの追加・具体化・分割・統合・廃止の更新操作（agentdev-workflow-phase-tasks-update）、正規成果物への反映（agentdev-workflow-phase-artifacts-update）、遷移操作（agentdev-workflow-phase-transition）。"
---

# phase-tasks-create workflow スキル

phase-tasks-create command の workflow 実装本体である。
工程初回に参考テーマを形成し、テーマ原本（`.agentdev/project/themes.md`）への初回形成を実行する制御構造を所有する。
候補は参考であり、正式な要求や工程完了の判断へ自動昇格しない。

phase-tasks-create command は公開 interface（入出力契約・ガードレール）と本スキルへの dispatch のみを持ち、本スキルが workflow 実装本体を提供する。

## 入力

- phase-tasks-create command から渡される形成指示（自然言語。工程目的、対象範囲、既知制約、対象が次工程か初回工程かの情報を含む）
- 現在の会話コンテキスト

## 出力

- テーマ初回形成の結果（形成・追加分のテーマ識別と一覧、参考候補と既知の必須事項の区別、上流不存在時の対応の明示）
- 対象解決不能の場合は候補と不足の報告（テーマ原本への書込みは行わない）

本操作はテーマ原本と未決記録への追加・更新を行う操作であり、保存先の一覧には保存したファイルを含める。対象解決不能で保存しない場合は保存しない旨を報告する。機械検証を実行していない場合はその旨を報告する。返却時点で裏で継続している処理はない。

完了報告の必須要素の規律は、`agentdev-workflow-lifecycle` スキル「共通報告・Decision・自律確定規約」節「完了報告の必須要素」を一次情報源として参照する。採用・採用根拠の判断自体は既存の採用根拠の規律が担い、この報告は判断を代理確定しない。

## 副作用

- テーマ原本（`.agentdev/project/themes.md`）と未決記録（`.agentdev/project/issue-log.md`）への追加・更新
- 領域契約文書（`.agentdev/project/README.md`）の非破壊実体化（下記「領域契約文書の非破壊実体化」）
- identity（`.agentdev/project/identity.yaml`）の値の確定（操作実行時に正規状態から解決して確定する）

## workflow model（STEP model 対象外）

工程一覧のラベルは順序ラベルであり resume point ではない。
詳細は [workflow-model-detail.md](references/workflow-model-detail.md) を参照。

## 対象の特定と再開

操作対象の取組・対象版・現在工程は既存の正規状態から特定する。

- `identity.yaml` の実ファイルから現在の対象を復元する。同一取組の再開では確定した対象版・現在工程を維持する
- 別取組へ、別版の工程や未決テーマを無条件に引き継がない
- 対象を一意に解決できない場合は、テーマ原本への書込みを実行せず、候補と不足を報告する

## 上流不存在の扱い

初回工程に有効な上流成果物が存在しない場合も異常としない。

- 利用者が明示した目的・対象範囲・既知制約と参考テーマとの対応を提示する。根拠付きの非該当・未確認を提示できる場合はそれを代替として示す
- 既知制約間の未決の衝突は未決として表示し（issue-log.md への記録を含む）、参考候補を必須要求へ自動昇格させない


## 採用規約の解決の利用・帰納的候補調整の分割先

採用規約の解決の利用、帰納的候補調整とその限界、初回形成と更新先行の扱いは references/inductive-adjustment.md を参照する。

## 領域契約文書の非破壊実体化

保存（テーマ原本への初回形成の書込み）を実行する操作では、保存の前に領域契約文書（`.agentdev/project/README.md`）の有無を確認し、存在しない場合のみ Capability Skill `agentdev-phase-theme-collaboration` の配布テンプレート（`.agents/skills/agentdev-phase-theme-collaboration/templates/project-readme.md`）から実体化する。

- 実体化は既存の領域契約文書を上書きしない。既存の場合は現行内容を維持し、再編や値の追加を行わない
- 実体化の内容はテンプレートと一致させる。テンプレート更新を既存の実体へさかのぼって適用しない
- 領域契約文書が不在であることを、操作の検査失敗として扱わない。実体化は保存を伴う操作に限定され、保存前に別経路での作成を要求しない
- 対象の取組・対象版・現在工程が一意に解決できない場合は従来どおり形成を実行せず、候補と不足を報告する。実体化を理由に対象解決の規律を緩めない
- 実体化した場合は完了報告の保存先の一覧に含める

## 次工程の初回形成

対象が工程遷移後の次工程である場合は、次の規律を追加する。

- 前工程までの既知の必須事項（前置工程の既知義務・未決事項）を欠落させずに保持する
- 既知の必須事項と新しい参考候補を区別して提示する
- 成果物構成や粗い検討作業の参考案も提示できる。候補を正式な要求や工程完了の判断へ自動昇格しない

## Capability Skill 連携

本スキルは次の Capability Skill を名レベルで参照する。

- `agentdev-phase-theme-collaboration`: テーマ一覧の導出・旧新対応の解決・未決連携（決定的処理 script）
- `agentdev-adopted-conventions`: 採用規約の解決（4状態の機械的解決）

## 共通制約

- 正規成果物（Decision、REQ、Design 等）を直接更新しない（テーマ原本は `.agentdev/project/` 配下の domain state である）
- 領域契約文書（`.agentdev/project/README.md`）を既存の場合は上書きしない（不在時の初回保存での配布テンプレート実体化を含め、非破壊に維持する）
- 対象を一意に解決できない場合はテーマ原本へ書込まず、候補と不足を報告する
- 別取組へ、別版の工程や未決テーマを無条件に引き継がない
- 未採用の自己生成案を採用済み慣行として扱わず、新しい義務や完了基準を作らない
- ユーザー合意が必要な設計判断を代理確定しない
- 本操作は単独で起動でき、他の工程操作や遷移操作を前置しない
- decision 成果物の役割と原本の優先度（source-of-truth priority）への参照規律は、`agentdev-workflow-lifecycle` スキル「共通報告・Decision・自律確定規約」節「decision 成果物の役割と原本の優先度への参照」を一次情報源として参照する（定義本文は複製しない）
- 参考候補を必須要求・工程完了判断へ自動昇格しない
- テーマと Issue・成果物の一対一対応を強制しない
- GitHub 版・Local 版のいずれの正規利用経路から起動された場合も、同じ契約で実行する（テーマ原本は両版共通の domain state 配置に保存する）
- 変更駆動で確定した正規成果物と有効な合意は、参考候補の帰納的調整で現行版の正規成果物から再読み出しして利用できる（工程駆動で参照する時点の現行版を使い、古い状態を保持しない）

## See Also

- **phase-tasks-create command**: 本スキルの呼出元（公開 interface・ガードレール・dispatch を所有）
- **agentdev-workflow-phase-tasks-update**: テーマ更新 workflow（追加・具体化・分割・統合・廃止の独立操作）
- **agentdev-phase-theme-collaboration**: テーマ原本の管理と決定的処理（Capability Skill）
- **agentdev-adopted-conventions**: 採用規約の決定的解決（Capability Skill）
- **agentdev-workflow-phase-transition**: 工程遷移 workflow（次工程の初回形成は遷移の記録から独立する）
