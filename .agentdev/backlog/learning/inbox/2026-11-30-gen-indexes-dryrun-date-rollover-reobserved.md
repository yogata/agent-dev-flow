---
id: 2026-11-30-gen-indexes-dryrun-date-rollover-reobserved
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。fix-4253/REPORT.md §4 (indexes-dryrun-*.txt)、launch-log.txt 13:09:49、qg4-4253/01-fix-reverify-report.md §6)
status: unreviewed
---

# 索引再生成 dry-run の WOULD UPDATE が generated_at の date rollover のみで再現する (非起因立証は stash + 純正 HEAD 再現で行う)

- **問題事象**: 差し戻し (DEL-4253-3) 後の索引再生成 dry-run で skill-projection-manifest.yaml への WOULD UPDATE 1 件が出たが、差分は generated_at の date のみ (date rollover、54 skills identical) で、traceability の変更は非起因だった。Wave-2 でも同種の観測がある既知挙動。計測 baseline: 2026-11-30、HEAD e06f2bd5f、generate_indexes.ts --root worktree --dry-run (WOULD UPDATE 1 件 = generated_at のみ)
- **発生局面**: case-close (差し戻し実行の索引 dry-run)
- **検知方法**: dry-run の diff 内容の確認 (generated_at の date のみであること)
- **根本原因**: 索引の generated_at が日を跨ぐと dry-run が WOULD UPDATE を報告する既知挙動
- **自律対応内容**: traceability 変更を stash して除去した HEAD 純正状態 (7e8b5b68a) で同一の WOULD UPDATE を再現して非起因を立証した。索引再生成は .opencode 投影 (配布物) の変更となるため実施せず記録のみ。正規鮮度ゲート (freshness・pre-push 索引鮮度チェック) は exit 0 で通過
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: dry-run の WOULD UPDATE は差分内容 (generated_at のみか) を確認する。非起因立証は stash による純正 HEAD 再現が有効
- **再発条件**: 索引の生成日時が日を跨ぐ状態で dry-run を実行した場合
- **予防策候補**: dry-run 判定基準に「generated_at のみの WOULD UPDATE は date rollover」と明記する
- **想定反映先**: 検証手順 (索引 dry-run の判定)、docs/knowledge
- **関連**: 2026-11-29-mechanical-generate-indexes-dryrun-date-drift.md (同趣旨の Wave-2 学び、再観測)、fix-4253/REPORT.md §4、launch-log.txt 13:09:49
- **タグ**: `#索引生成` `#dry-run` `#date-rollover`
