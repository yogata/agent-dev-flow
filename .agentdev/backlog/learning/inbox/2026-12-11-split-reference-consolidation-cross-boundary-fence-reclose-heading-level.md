---
id: 2026-12-11-split-reference-consolidation-cross-boundary-fence-reclose-heading-level
created_at: 2026-12-11T00:41:00+09:00
source: case-close capture (PR #4418 の Findings/learning。Epic #4411 Wave-1 Issue #4413)
status: unreviewed
---

# 分割 reference の統合では、ファイル境界をまたぐコードフェンスを統合先で閉じ直し、節見出しの markdown レベルも統合先の階層へ再調整する

- **問題事象**: 分割 reference の統合では、コードフェンスが分割ファイル境界をまたぐ構造（旧 qg-4-viewpoints-6-9 終端の ``` ↔ 旧 viewpoints-1-5 冒頭）があり、統合先で閉じ直す必要があった。節見出しの markdown レベルも統合先の階層へ再調整が必要だった
- **発生局面**: 実装（Epic #4411 Wave-1 Issue #4413 の case-run、agentdev-quality-gates references の統合）
- **検知方法**: 統合作業中の統合先 Markdown 構造確認（フェンスの開閉対応と見出しレベルの実観測。PR #4418 本文 Findings/learning の記録）
- **根本原因**: 分割ファイルは各ファイル単位では自足せず境界をまたぐコードフェンス構造を含むため、単純連結すると統合先でフェンスが開いたまま・見出しレベルが不整合のままになる
- **自律対応内容**: 本実行では「## 完了条件（識別子中心）」を見出し H4 に落とし、フェンスを自前で閉じて解消した
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: 分割 Markdown ファイル群の統合・再構成では、単純連結ではなくフェンス開閉対応と見出しレベルの再調整を統合作業の確認項目にする
- **再発条件**: 分割ファイル境界をまたぐコードフェンスを含む Markdown を統合し、統合後のフェンス対応・見出しレベルの確認を省いた場合
- **予防策候補**: 統合後の Markdown でコードフェンスの開閉対応と見出しレベルの確認を統合手順に含める
- **想定反映先**: ドキュメント統合を行う workflow（スキル本文・references の統合手順）の注意書き候補
- **関連**: PR #4418、Issue #4413、Epic #4411、agentdev-quality-gates references（qg-4-viewpoints 系分割ファイルの統合）
- **タグ**: `#markdown` `#統合` `#ドキュメント`
