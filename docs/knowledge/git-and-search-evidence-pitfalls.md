---
title: git status・検索 glob・証拠 grep パターンの落とし穴
created: 2026-12-22
updated: 2026-12-22
---

# git status・検索 glob・証拠 grep パターンの落とし穴

## 知識内容

git 状態確認と証拠検索には、実行環境とツール仕様由来の落とし穴がある。次の規律で扱う。

1. **git status の stale stat**: index 書換えと外部書込みの混在時、git status が working tree 変更を空表示することがある。変更確認の前に `git update-index --refresh` を前置する。
2. **除外 glob の評価順序**: 検索ツールの glob 評価は後方優先である。除外 glob を肯定 glob の前に置くと除外が無効化されるため、除外 glob は肯定 glob の後に配置する。
3. **前置文脈 grep パターン**: 数値を含む語句の証拠 grep は、より長い数値への部分一致誤マッチを防ぐため前置文脈を含むパターンで設計する。

## 適用条件

- git status の表示が実変更と一致しない疑いがある場合（index 書換えと外部書込みの混在環境）。
- 検索ツールに include/exclude glob を併用して指定する場合。
- 数値を含む語句を証拠 grep で照合する場合。

## 適用対象

- 検証時の git working tree 状態確認手順。
- 検索ツールの glob 指定と証拠 grep パターン設計。
- 本知識は git 状態確認・検索指定・grep パターン設計に限定する。

## 根拠

- learning entry `2026-12-03-git-status-stale-stat-hides-working-tree-changes`: index 書換えと外部書込みの混在時に git status が変更を空表示した観測と update-index --refresh 前置手順。
- learning entry `2026-12-19-case-close-4476-search-exclude-glob-after-include-glob`（Case #4476）: 検索ツールの glob 評価順序（後方優先）により、除外 glob を肯定 glob の前に置くと除外が無効化される観測。
- learning entry `2026-12-01-evidence-grep-wording-variants-prefix-context`: 数値を含む語句の証拠 grep で、より長い数値へ部分一致する誤マッチを防ぐ前置文脈パターン設計の観測。

## 関連知識

- [grep 0 件基準の機械検査と旧語の字面引用の衝突を避ける執筆規約](grep-zero-criteria-legacy-term-quotation.md)（grep による 0 件証明の隣接規律）。
- [Windows Git Bash 経由 checker 観測の規律（終了コード・出力分離・パス形式・0件合格の区別）](windows-checker-observation-discipline.md)（Windows Git Bash 経由の検索・観測環境の隣接規律）。
