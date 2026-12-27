---
id: 2026-12-28-case-close-4546-last-verified-field-exists-only-in-integrity-rule-designs
created_at: 2026-12-28T02:40:00+09:00
source: case-close capture (Epic #4546 / RU-0359 の最終 case-close での観測から)
status: inbox
---

## 2026-12-28: last_verified は integrity rule Design の Field 表固有であり command / skill Design の frontmatter には存在しない

- **問題事象**: Design 確定 (実装との突き合わせ) の指示で「last_verified を更新」という指示を受けたが、対象の command / skill Design 6 冊に当該フィールドが存在せず、指示どおりのファイル更新ができなかった。
- **発生局面**: case-close STEP-3 (docs 検証・Design 確定)。
- **検知方法**: 対象 6 冊の frontmatter 実読と `git grep -n last_verified -- docs/`。
- **根本原因**: `last_verified` は docs/designs/integrity/integrity-rule-catalog.md の Field 表が定義する integrity rule Design (IR-*.md) の項目であり、command / skill Design の frontmatter 仕様 (title / status / created / updated) にはない。先例 commit 86cb5866c の「last_verified を更新」も IR Design が対象であった。
- **自律対応内容**: 無権限な新フィールドの追加は行わず (Design frontmatter 仕様の変更になるため)、突き合わせ結果を Issue の完了記録コメントへ記録し、フィールド導入の要否を intake へ登録した。
- **ユーザー確認有無**: なし (最終報告で監督へ通知)
- **REQ・Decision・Design影響**: なし
- **横展開観点**: 「last_verified を更新」の指示は、対象が IR Design か command / skill Design かを先に確認する。後者にはフィールドがなく、Design 確定の証跡は Issue コメントが正である。
- **再発条件**: command / skill Design を対象に last_verified の更新を指示する場合。
- **予防策候補**: なし (フィールド導入は intake → backlog 判断)。
- **想定反映先**: `agentdev-design-file-manager` skill (Design frontmatter のフィールド説明)
- **関連**: Issue #4546、intake `2026-12-28-case-close-4546-command-skill-designs-have-no-last-verified-field`
- **タグ**: `#case-close` `#Design` `#frontmatter`

---
