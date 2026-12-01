---
id: 2026-12-01-design-finalize-candidates-pr-4296
created_at: 2026-12-01T13:35:00+09:00
source: case-close capture (Epic #4244 Wave-7 #4269 の case-close と横断受入、PR #4296。PR #4296 本文 Design確定候補節、Issue #4269 完了記録コメント 7300679850 の Design 棚卸し、Epic #4244 横断受入コメント 7300737601「監督・利用者の判断が必要なもの」)
status: unreviewed
---

# PR #4296 本文の Design 確定候補 7 件 (採否は正規経路へ引き継ぎ。neededForCompletion すべて「いいえ」)

- **課題**: PR #4296 本文の Design確定候補節の 7 件。(1) Design「ローカルIssue共通スキーマ」L166・L169 (重要): 無区切り作業ログの c01 束ね・旧形式エントリの冪等移行は AGENTS.md 最上位制約に従う本実装では達成されず、通常処理での移行を migrate へ集約する旨への Design 更新候補 (L170「旧形式移行を含む原子的書込み」の部分矛盾、L173 と case-schema/rules/headings.yaml の現行記述との整合を含む)。(2) REQ-099-008 との文言上の矛盾 (重要) の読み替えまたは文言明確化の確認対象。(3) install-state.json 旧 agentHosts 記録の移行先形式 (version-deltas.md 追加済み。selectedAgents の OpenCode/Senpi 選択は移行時にユーザー確認を伴う)。(4) 過去有限作業 REQ の区分の実測一覧 (REQ-112/113/115「Design の宣言整理後に削除可能」、REQ-116/125「現行有効な要求を含む」、REQ-117/123/124「削除不可」、各参照元列挙つき)。(5) prh 辞書 (default-prh.yml) への「正本→原本」置換規則の登録可否と訳語表への登録 (現行リポジトリに「正本」を検出語とする機構は存在しない。prh 用語置換の適用境界に従う判断が必要)。(6) Decision Lifecycle Design の部分置換記録様式 (本文冒頭散文のみの DEC-006 型と frontmatter 型の DEC-021/022/049/069 型が併存。形式統一は Design 変更を伴うため別判断)。(7) install-sync-common.ps1 の選択記録読み取りの現行 selectedAgents のみ対象への単純化の確定 (legacy ステータスの廃止。旧記録環境の選択確定は「配置検出 + 案内」と「install.ps1 前置検知」の 2 経路に分離)。補足: Wave-1 の 7 Issue は PR 本文なしのため Design 確定候補の記録なし (E-1/E-2 の集計では Wave-2〜7 で 26 件)。M1-r2 昇格済みの migrate Design 2 本は候補対象外
- **期待する処分**: 採否判断は req-define / phase-artifacts-update / Decision の受理の正規経路で行う (case-close STEP-3 で neededForCompletion すべて「いいえ」を確認済み。完了条件の成立に Design の更新を要するものは 0 件)
- **出典**: PR #4296 本文 Design確定候補節 (恒久記録)、Issue #4269 完了記録コメント 7300679850 (Design の棚卸しと昇格評価の証跡)、Epic #4244 横断受入コメント 7300737601
- **実証根拠**: D1 の棚卸し評価: 7 件とも neededForCompletion = いいえ、昇格済み 2 本 (docs/designs/skills/agentdev-workflow-migrate.md・docs/designs/commands/migrate.md、commit b632a546c) との矛盾なし。計測 baseline: 2026-12-01、main HEAD 6fae6173c
- **関連**: intake: 2026-12-01-design-finalize-candidates-pr-4295-4294.md・2026-12-01-design-finalize-candidates-pr-4292-4293.md・2026-11-30-design-finalize-candidates-pr-4290.md 等 (.agentdev/backlog/intake/inbox/、Wave-4〜6 の同種 intake)、2026-11-30-draft-designs-await-promotion-eval.md (migrate 2 本は本 PR で昇格済みのため当該 intake の draft 一覧からは外れる)、intake: 2026-12-01-design-finalize-candidates-pr-4279-unrecorded.md (Wave-2 の記録漏れ分)
