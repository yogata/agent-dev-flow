---
id: 2026-12-08-skill-markdown-wording-pin-test-overcoupling-review
created_at: 2026-12-08T21:30:00+09:00
source: req-define 会話経由の intake capture (Epic #4389 再合意の req-define 2026-12-08 20:34 投入。利用者指示により保存した別件 intake。Root Case #4389 の対象外)
status: unreviewed
---

# スキル Markdown の文言・見出し・構成を縛る文言固定テストと本文の過剰結合の見直し (振る舞いテストへの整理)

- **課題**: 実行コア 4 スキル (agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree) 配下のテストのうち、スキル Markdown の語句・見出し・構成を固定する構造テスト (文言固定) が本文と過剰に結合している。Wave 3 の 2 本 (#4400 case-auto、#4401 case-close) は、残すべき規則と文言固定テストが要求する文言を守るとスキル別の配分に届かず、停止に至った
- **期待する変更**: 文言固定テストを振る舞いテストへ整理する (本文の語句ではなく、SKILL.md 単体で通常経路が読み下せること、参照先が実在すること、安全境界の行が残ることなど、保証したい性質を直接検証する)。あわせてテスト名・コメント中の用語を整理する
- **出典・実証根拠**: Root Case #4389 コメント 7514450782 の再相談事項 4 (「文言固定テストの要求文言を緩める、または QG-4 判断本文を agentdev-quality-gates へ正規所有移設する」) と「削除で到達させなかった理由 (2 本が独立に同じ結論)」、利用者判断の記録 Root Case #4389 コメント 7515734972 の「4. 別件として切り出す後続課題（intake 登録）」
- **スコープ注記**: Root Case #4389 (Phase 3b-1) の対象外。Phase 3b-1 完了後の検討項目
- **関連**: 同じ抽出元でもう 1 件 (QG-4 判断本文の配置) を別の intake item として保存
