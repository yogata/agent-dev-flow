---
id: 2026-12-08-case-close-typecheck-preexisting-5-errors-latent-without-bun-install
created_at: 2026-12-08T18:40:20+09:00
source: case-close capture (PR #4404 の Findings/learning。Epic #4389 Wave 2 #4394)
status: deferred
moved_at: 2026-12-21
---

# case-close scripts の typecheck 既存 5 件エラーは bun install 未済環境では潜伏する

- **問題事象**: case-close scripts の typecheck は noUncheckedIndexedAccess の regex capture group で既存 5 件エラーを保持していた。bun install が済んでいない環境では typecheck が実行されないため潜伏する

- **発生局面**: PR #4404 (#4394) の typecheck 検証

- **教訓**: 完了条件の typecheck が pass 条件になる場合は bun install を前提に初回実行し、エラーは null ガードで解消する (as any / @ts-ignore 禁止維持)
