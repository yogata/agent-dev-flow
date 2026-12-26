---
id: 2026-12-26-case-ready-4528-skill-projection-manifest-header-comment-says-opencode-entry-projection
created_at: 2026-12-26T21:16:00+09:00
source: case-ready capture (Root Case #4528〔RU-0357〕の case-ready。設計PR #4529 の受入前の独立レビュー (読取専用サブエージェント) の所見のうち、この Case の対象外の残存として指摘されたもの)
status: unreviewed
---

# skill-projection-manifest.yaml のヘッダーコメントは入口投影を .opencode/skills の junction と記述し、IR-068 の実装 (.agents/skills) と一致しない

- **課題**: 検証エンジンの検査データ `src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` のヘッダーコメント (1〜17 行目) は、「src 側スキル集合と .opencode 投影スキル集合の突合検査」「投影（.opencode/skills junction）の契約は docs/designs/local/runtime-package-boundary.md が正規所有する」「投影比較は junction 環境（.opencode/skills に非 repo-* ディレクトリが存在する場合）のみ実施し、worktree では info で skip する」と記述する。一方、IR-068 の実装 (`rules/ir-068.ts`) の入口投影は `.agents/skills` であり (18 行目の定数)、ホスト別の複製入口投影 `.opencode/skills/agentdev-*` は配置しない。コメントは実装の変更 (入口投影の `.agents/skills` への統一) に追随していない。Root Case #4528 では IR-068 Design の affected_artifacts の投影入口を `.agents/skills/*` へ更新したが、この検査データのコメントは対象外だった。同ファイルは copy 投影 (`.opencode/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml`) の対象であるため、訂正する場合は両側へ同じ変更を写し取る。
- **期待する処分**: ヘッダーコメントの入口投影の記述を現行の実装 (`rules/ir-068.ts` の定数と IR-068 Design の affected_artifacts) に合わせる。あわせて「junction 環境でのみ実施し worktree では info で skip する」旨の記載が実装の skip 条件 (入口投影に非 repo-* エントリが存在しない環境で skip) と一致するかを確認する。この Case の対象外のため、処理先は backlog の判断に委ねる。
- **出典**: `src/common/skills/repo-agentdev-integrity/data/skill-projection-manifest.yaml` の 1〜17 行目、`src/common/skills/repo-agentdev-integrity/rules/ir-068.ts` の 3〜18 行目と 102 行目以降、`docs/designs/integrity/rules/IR-068-skill-projection-manifest.md` の affected_artifacts。
- **実証根拠**: 2026-12-26 の main (設計PR #4529 の受入時点) の manifest の 3〜4 行目「src 側スキル集合と .opencode 投影スキル集合の突合検査」、9 行目「投影（.opencode/skills junction）の契約は …」、16〜17 行目「投影比較は junction 環境（.opencode/skills に非 repo-* ディレクトリが存在する場合）のみ実施し、worktree（junction 未伝播、REQ-018）では info で skip する」。`ir-068.ts` の 18 行目は `const ENTRY_PROJECTION_SKILLS_REL = ".agents/skills";`。独立レビューの所見「範囲外の残存」として指摘された。
