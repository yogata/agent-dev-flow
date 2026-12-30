---
id: 2026-12-30-case-close-4600-pr-body-heading-left-as-template-marker
created_at: 2026-12-30T11:20:00+09:00
source: case-close capture (Epic #4600〔RU-0364〕の case-close で、実装 PR #4614 の本文先頭の見出しが PR 本文テンプレートの見出し標識「PR本文テンプレート適用」のままだったことの観測。監督指示により登録のみで処理は backlog-auto に委ねる)
status: unreviewed
---

# 実行担当が作成した作業 PR の本文先頭の見出しが PR 本文テンプレートの見出し標識「PR本文テンプレート適用」のまま残る（PR #4614）

- **課題**: case-run の実行担当が PR 本文テンプレート（`src/common/skills/agentdev-workflow-templates/templates/pr_desc.md`）を適用して PR を作成する際、本文先頭の見出しを置き換えずにテンプレートの見出し標識のまま投稿する場合がある。Epic #4600 の実装 PR #4614 では本文 1 行目が「# PR本文テンプレート適用」のままだった。PR のタイトル、squash commit の件名、本文の各節（概要・実行識別情報・実装内容・完了条件・テスト結果・検証差分・Findings）は正常で、merge と close 判定への影響はない。
- **実証根拠**: `gh pr view 4614 --json body` の 1 行目 =「# PR本文テンプレート適用」。同じ Epic の PR #4612 は「# docs(guides): learning capture 入口の旧表記を現行化」、PR #4613 は「# [Epic #4600] Wave-1: scripts 配下の廃止済み機構の残渣の除去を適用・検証（TS-011、RA-002・003）」であり、3 PR のうち 1 件だけ標識が残った。Epic #4600 の stage3 記録コメント 8206251017 の Findings に挙げられた事項。
- **影響**: merge・検証・close 判定への影響はない。影響は PR 一覧と merge 後の履歴から本文を読む利用者が、見出しから PR の概要を読み取れない点にある。
- **期待する処置**: backlog-review で、(1) case-run の実行担当が PR 本文を書く手順（pr_create 前の本文作成）で、テンプレート先頭の見出しを PR の件名へ置き換えることを必須と明記する、(2) 何もしない（見出しは体裁上の軽微な残存で、テンプレート側の注記で済ませる）、のいずれかを判断する。個別の修正は行っていない（PR は merge 済み）。
- **出典**: Epic #4600 の case-close（実装 PR #4612・#4613・#4614 の merge 状態と本文の照合）。実装 PR #4614（merge 済み、main `f05f04a31`）。
