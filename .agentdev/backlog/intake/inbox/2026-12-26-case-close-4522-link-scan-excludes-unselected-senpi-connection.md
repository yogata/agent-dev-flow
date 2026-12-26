---
id: 2026-12-26-case-close-4522-link-scan-excludes-unselected-senpi-connection
created_at: 2026-12-26T12:52:00+09:00
source: case-close capture (子 Issue #4522〔Epic #4518 / RU-0356〕の case-close。PR #4527 本文の Findings の回収と、merge 後の main の root での領域別の走査対象の突合から)
status: unreviewed
---

# link profile の走査対象は選択していない導入形態の接続を含まない。走査対象の一覧を領域表と突合する作業では配置選択の現状の注記が要る

- **課題**: main の root では Senpi を選択していないため (install-state.json の selectedAgents は opencode、codex、antigravity)、`.agents/agentdev/senpi` が配置されず、link profile の走査対象から外れる (走査 0 件)。link profile の合格は配置の完全性を主張しない設計 (配布依存境界 Design「配布テキスト成果物の対象モデル」節。配置先が選択に依存する行は選択した導入形態の配置先について比較する) のとおりだが、走査対象の一覧を領域表の行と突合する作業では、配置選択の現状 (どの接続が未配置か) の注記がないと「Senpi 接続の行が走査されていない」と読み誤る。
- **期待する処分**: 走査対象の一覧の領域別の突合を検証方法に使う Issue では、配置選択の現状を記録に含めることを検証方法に明記する。または checker の --json 出力に配置選択 (未配置の接続) の内訳を出すことを検討する。
- **出典**: PR #4527 本文の `## Findings/ Capture候補` の intake (1)。
- **実証根拠**: 子 Issue #4522 の case-close (2026-12-26)。merge 後の main (取り込み commit 6799fcc37) の root で親が領域別に集計したところ (2026-12-26 12:26 JST)、`.agents/agentdev/senpi` は 0 件、`.agents/agentdev/codex` は 7 件、`.agents/agentdev/antigravity` は 7 件だった (`.agents/agentdev/` 配下の directory は antigravity、codex、common のみ)。link profile は走査 984 件・違反 0 件で合格。完了記録コメント (Issue #4522) に配置選択の現状を注記した。
