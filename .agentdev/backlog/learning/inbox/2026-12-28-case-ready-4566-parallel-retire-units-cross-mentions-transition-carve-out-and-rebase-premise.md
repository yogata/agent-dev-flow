---
id: 2026-12-28-case-ready-4566-parallel-retire-units-cross-mentions-transition-carve-out-and-rebase-premise
created_at: 2026-12-28T23:20:00+09:00
source: case-ready capture (Root Case #4566〔RU-0361〕の case-ready。QG-2 独立検証の non-blocking 所見を契約修正で解消した運用から)
status: inbox
---

## 2026-12-28: 削除対象の REQ 文書同士が参照し合う並列 RETIRE 単位は、子の残存条件に遷移を明記し、後続単位の検証前提に rebase を明記し、全体評価を Epic の完了条件で保持する

- **問題事象**: 要件ドラフトの test_strategy は 3 REQ（REQ-117・REQ-113・REQ-123）の RETIRE を 1 変更で行う前提で書かれ、operation_units は独立（`depends_on: []`）の並列単位へ分割された。削除対象の `docs/requirements/REQ-123.md` 12 行が文書単位で「REQ-117」に言及し、`docs/requirements/REQ-117.md` 22 行が行 ID（REQ-113-001/002・REQ-113）で言及するため、REQ-117 を削除する #4568 の TS-002（「REQ-117 への参照が … のみに残ること」）は単独のブランチで到達不能になり、REQ-113 を削除する #4569 は rebase 前のブランチで IR-067（行 ID の存在確認）が REQ-113-001 のファントム引用で strict fail する。
- **発生局面**: case-ready（実行構成の確定後の QG-2 独立検証。観点は必須受け入れ義務の欠落・縮小・反転、対象範囲の狭め込み、完了条件の到達可能性・前提矛盾）。
- **検知方法**: QG-2 独立検証（読取専用サブエージェント）が status warn・blocking 0・non-blocking 1 件として検出。親エージェントが `git grep` で相互言及を確認（REQ-123.md への REQ-117 の言及 1 件、REQ-117.md への REQ-113・REQ-123 の言及 1 件、REQ-113.md への言及 0 件）。
- **根本原因**: 単一変更前提で書かれた残存条件が、分割後には兄弟単位の削除対象ファイル内の言及を考慮していないこと。文書単位の言及（bare `REQ-NNN`）は IR-067 の正規表現の対象外で、行 ID の言及は後続単位の削除まで検出され続ける。
- **自律対応内容**: (1) #4568 の TS-002 の合格条件へ「同一 Wave の #4569 が削除する docs/requirements/REQ-123.md（12 行の文書単位の言及。行 ID の引用ではなく IR-067 の検出対象外。#4569 の merge で消える遷移）」を許容残存として明記し、反例条件へ「REQ-123.md 以外に REQ-117 への参照が残る」を追加した。(2) #4569 の実現方針へ「完了条件の検証（TS-001、TS-005 の REQ-113・REQ-123 分、品質検査）は #4568 の merge 後の main に rebase したブランチで行う。rebase 前の検証結果は合格判定に使わない（実装は並行して進められる）」を明記し、TS-001 の検証方法と合格条件へ rebase 前提を記載した。(3) Epic の競合リスクと検証義務の担当へ遷移を反映し、最終状態は Epic の TS-005 の全体評価（ドラフト TS-005 と同文）で保持した。マージ順序は #4568 → #4569（行 ID の言及を残す単位を後にする。逆順では #4569 の全量整合性チェックが IR-067 で fail する）。差分の独立検証は status pass（blocking 0・non-blocking 0）を返した。
- **ユーザー確認有無**: なし（軽微判断。子の部分評価の検証前提の明確化であり、合意済み義務の最終状態と評価点は不変。判定根拠コメントへ記録）。
- **REQ・Decision・Design影響**: なし。
- **横展開観点**: 複数 REQ を独立した並列単位で RETIRE するときは、分割後に兄弟単位の削除対象ファイル内の自単位の REQ への言及を grep する。行 ID の言及は後続単位の rebase 前提と全量整合性チェックへの影響として扱い、文書単位の言及は IR-067 の対象外であることを確認したうえで子の残存条件へ遷移として明記する。rebase 前提は pre-push（全量整合性チェック）が機械的に強制する。全体の最終状態は子に分割せず Epic の完了条件で保持する。
- **再発条件**: 削除対象同士が参照し合う複数 REQ を、依存関係のない並列単位へ分割するとき。
- **予防策候補**: case-ready の分割 STEP に兄弟単位の所有ファイルへの残存 grep と、遷移の明記・rebase 前提の記載・depends_on への反映の判別手順を加える（intake に登録した）。
- **想定反映先**: `agentdev-workflow-case-ready` references `readiness-and-cleanup.md`、`agentdev-workflow-case-run` references `execution-unit-construction.md`
- **関連**: Root Case #4566、子 Issue #4568・#4569、intake `2026-12-28-case-ready-4566-split-step-lacks-sibling-deletion-target-cross-mention-check`
- **タグ**: `#case-ready` `#QG-2` `#RETIRE` `#実行構成`
