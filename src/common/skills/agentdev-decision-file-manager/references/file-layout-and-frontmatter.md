# ファイル配置規約

## ファイル配置規約


```
docs/decisions/
├── README.md          # Decisionインデックス
└── DEC-NNN.md
```

各Decisionファイルのfrontmatter:

```yaml
---
id: DEC-NNN
title: 意思決定タイトル
status: proposed | accepted | deprecated | superseded
superseded_by: DEC-MMM  # status: superseded の場合のみ
related_reqs: [REQ-NNNN, ...]  # 関連 REQ が存在しない場合は []（空宣言）。未宣言（フィールド欠落）は正規状態ではない
created: YYYY-MM-DD
updated: YYYY-MM-DD
---
```

**README.md の役割**: 全Decisionの一覧表示、分類ビュー（Status View/ Topic View/ Decision Map/ Related REQ）、Decision間の相互参照マップ。
**README.md は分類ビューであり、Decision本文の唯一の情報源（SSoT）ではない**。
