---
id: 2026-12-13-distribution-exclusion-verdict-must-enumerate-install-forms
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入で回収。Issue #4442、Issue #4440)
status: unreviewed
---

# 配布対象外の判定は導入形態 (通常版・ローカル版) と物理的な到達経路を区別して結論する

- **問題事象**: Issue #4442 の case-close で、`src/common/tools/agentdev-gh/local/case-schema/case-file.md` と検証エンジンのテストの docs/designs 参照について「実際の配布規則上いずれも配布対象外」と結論した。Epic #4440 の最終受入での再検証で、通常版の配布物には含まれないことは正しいが、ローカル版 (`-LocalMode`) では Custom Tool の接続先が Local 実装ツリーのため case-file.md が導入先から読める状態になることが判明した。通常版でも tools の junction がディレクトリ単位のため物理的には解決できる
- **発生局面**: 検証（case-close での条件の検証。利用者の AUTOGEN 再生成の事前承認に基づく監督判断の条件「配布対象外かを実際の配布規則で検証し、対象なら開発用参照を配布物に残さないこと」への対応）
- **検知方法**: Epic #4440 の case-close の実行指示（監督の投入文）に「case-file.md 参照の配布有無の確認結果も返す」と示され、独立検証で正規情報源 (REQ-009-016、REQ-009-020、runtime-package-boundary Design、distribution-boundary Design) と配布スクリプトの列挙を確認した
- **根本原因**: 「配布対象外」を通常版の同期・インストールの配布物 (管理配置物の列挙) についてだけ判定し、ローカル版の接続と junction の物理的な到達性を判定の対象に含めていなかった。Design の対象モデルは `tools/<name>/local/` を 3 projection 共通で除外しており、checker はこの状況を検出しない
- **自律対応内容**: 結論を補正した (通常版の配布物には含まれない。ローカル版の接続ツリーには含まれる。配布依存境界 Design の対象モデルの外)。Epic #4440 の変更は既存参照の名称置換で参照の行数は 3 → 3 のため、新規の混入には当たらない。ローカル版の扱いは intake inbox へ分離した
- **ユーザー確認有無**: なし（利用者の AUTOGEN 再生成の事前承認に基づく監督判断の条件検証、および case-close の実行指示〔監督の投入文〕による再確認）
- **REQ・Decision・Design影響**: なし（ローカル版で接続される領域の扱いは intake inbox の課題として分離済み）
- **横展開観点**: 「配布対象外」「検査対象外」を結論するときは、通常版の導入、ローカル版の導入、junction・接続投影による物理的な到達の 3 つを並記して、どれについて言っているかを明示する
- **再発条件**: 配布対象の判定を 1 つの導入形態または checker の走査結果だけで行う場合
- **予防策候補**: 配布対象外の結論には版 (通常版・ローカル版) と根拠となった規則の行を併記する
- **想定反映先**: agentdev-workflow-case-close の条件の検証の記録様式、distribution-boundary Design の対象モデル節
- **関連**: Issue #4440、Issue #4442、Issue #4442 の工程記録（判断変更）コメント 7658067451、intake inbox の `2026-12-13-epic-4440-local-mode-connected-tree-docs-designs-refs-outside-boundary-model.md`
- **タグ**: `#配布境界` `#検証の網羅` `#case-close`
