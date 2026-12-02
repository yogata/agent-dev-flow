---
id: 2026-12-02-migrate-design-reachability-path-note
created_at: 2026-12-02T14:30:00+09:00
source: Epic #4244 横断受入 AC-09 の残処置 (root 17 報告の監督判断事項 4、2026-12-02)
status: unreviewed
---

# migrate Design に v5.2.6 利用先の到達経路 (message 形式・-c 継続) の記述がない

- **課題**: migrate の Design 文書に、v5.2.6 利用先で実測された到達経路 (opencode の message 形式で実行し、工程 3 の HITL で停止後に `-c` 継続で完走する流れ) の記述がない。実機確認と対話完走は 2026-12-01〜02 に実施済みで、Design に経路が書かれていないため次回の利用者が同じ試行錯誤を繰り返し得る
- **期待する処分**: migrate の Design (または references) に対話実行の到達経路 (message 形式・HITL 停止と `-c` 継続) を追記する正規経路の更新を行う
- **出典**: root 17 の最終報告 (監督判断事項 4: AC-09 の残処置)、横断受入 AC-09 の評価記録
- **実証根拠**: v5.2.6 利用先で /agentdev/migrate を message 形式で実行し工程 3 の HITL で停止、`-c` 承認で完走 (2026-12-02、install-state の agentHosts が selectedAgents へ移行、check exit 0)。Design にこの経路の記述がないことを main の Design 文書で確認
- **関連**: RU-0333 (AC-09)、Issue #4321
