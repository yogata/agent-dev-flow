# 反映ルート

## 反映ルート


```
promoted/ → backlog-review workflow → /agentdev/req-define → /agentdev/case-auto（内部 lifecycle）
```

- 採用済み成果物は backlog-review workflow（backlog-auto stage 3 駆動） が読み込み、RU 化後に `/agentdev/req-define` の明示入力として扱われる
- learning 由来で docs/knowledge/ への知識文書保存に分類された成果物は、backlog-review workflow（backlog-auto stage 3 駆動） の利用者承認後に docs/knowledge/ へ直接保存される。この経路では RU を生成せず、`/agentdev/req-define` の要件化経路を通らない（Project Knowledge の所有と workflow 利用の要件、backlog-review Design の知識文書保存手順を正とする）
- 採用済み成果物の形式要件は `references/disposition-and-artifact-schema.md` の「採用済み成果物スキーマ」参照
- `case-run` への直接受け渡しは禁止（`backlog-review` → `req-define` を経由すること）
