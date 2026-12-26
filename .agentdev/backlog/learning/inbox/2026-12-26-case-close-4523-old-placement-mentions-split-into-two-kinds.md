---
id: 2026-12-26-case-close-4523-old-placement-mentions-split-into-two-kinds
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4523〔Epic #4518 / RU-0356〕の case-close。PR #4526 本文の Findings の回収から)
status: inbox
---

## 2026-12-26: Design 内の「旧配置の列挙」は対象外を述べる記述と現行配置の例の 2 種に分かれる。検索結果の分類基準を取扱い手順に明記すると再判定が安定する

- **問題事象**: 子 Issue #4523 の完了条件 2 の文字列検索 (`.opencode/skills/agentdev-`、`.senpi/skills/agentdev-` 等 6 種) の結果を分類するとき、docs 内 Design の「旧配置の列挙」には、(a) 対象外を述べる記述 (写像しない旨。配布依存境界 Design の相互参照パス解決規則) と、(b) 現行配置の例としての記述 (document-model.md の用語表等) の 2 種がある。どちらも文字列にはヒットするが、合格条件の例外「旧配置が配置対象外であることを述べる記述を除く」に当たるかどうかが記述ごとに異なる。
- **発生局面**: case-run の検索結果の取扱いと、case-close の QG-4 判定での文字列検索の再実行 (独立検証)。
- **検知方法**: 実行担当の検索結果の分類と、独立検証 (D4) の再検索の突合。
- **根本原因**: 検索で見つけた記述を「対象外を述べる記述」か「残存」か判定する基準が、検索結果の取扱い手順に明記されていない。
- **自律対応内容**: 各記述が配置対象外であることを述べているか、現行の配置対象として挙げているかで分類した。独立検証の再検索では、検索範囲 (Design 5 文書、配布 references、trusted-distribution-gate 配下、rules 3 ファイル) のヒットは docs/designs/integrity/distribution-boundary.md の 86 行目の 1 件のみで、対象外を述べる記述だった。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 文字列検索を検証方法に使う完了条件では、ヒットした記述の分類基準 (その記述が配置対象外であることを述べているか、現行の配置対象として挙げているか) を検索結果の取扱い手順へ明記すると再判定が安定する。
- **再発条件**: Design に旧配置への言及が、対象外の説明として残る場合。
- **予防策候補**: agentdev-workflow-case-run の references の検索結果の取扱い、または agentdev-quality-gates の references/qg-4-final-acceptance.md の文字列検査の記載に、分類基準を明記する。
- **想定反映先**: `agentdev-workflow-case-run` skill の references、`agentdev-quality-gates` skill の references/qg-4-final-acceptance.md
- **関連**: なし
- **タグ**: `#case-close` `#string-search` `#design`

---
