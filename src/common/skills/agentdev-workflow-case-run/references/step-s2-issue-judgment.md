# STEP-S2: Issue 抽出・確認・判定（step-s2-issue-judgment）

> 本 reference は references/single.md「STEP-S2」の詳細実装である。

## STEP-S2: Issue 抽出・確認・判定

### Purpose

対象 Issue の実行に必要な情報を抽出し、実行契約の消費境界を適用する。

### Input Resolution

1. SSoT 再構成: Issue 本文（要件doc、受け入れ基準、execution contract セクション）、`docs/decisions/INDEX.md` と関連 Decision 本文
2. identifier 保持: Issue番号
3. 最小 scalar: なし
4. runtime artifact: なし

### Preconditions

- STEP-S1 で single 実行モードが確定している

### Procedure

- Issue本文から要件docと受け入れ基準を抽出する（べき等性: worktree とブランチが既に存在する場合、STEP-S3 の作成処理をスキップする）。`agentdev-workflow-req-define` のチェックボックス品質基準で検証する
- 関連Decision特定: `docs/decisions/INDEX.md` を読み込み、関連Decisionがあれば個別に読み込み、実装がDecisionの決定事項に矛盾しないことを確認する
- **実装開始境界の判断照合**: 実装に必要な確定事項（execution contract、関連Decision、確定済み Design）、未決事項（Issue 本文・draft の未解決質問、保留された判断）、採用判断（Issue 本文の Execution Contract セクションに投影された実現面の変更方針〔realization_actions 由来の既確定契約〕、採用済み所見・外部検討の受理記録）を正規情報から照合する。同じ有効な判断・依存条件に基づいて実行を進められる部分と保留すべき部分（未決に依存する部分）を区別し、保留部分を無断で解決しない。工程駆動で形成・反映済みの正規成果物と変更駆動で確定した要件docのいずれの入力でも同一の照合を行い、工程駆動の操作・遷移を前置必須とせず、Issue を全作業へ一律に要求しない。GitHub 版・Local 版のいずれの I/O 経路でも Custom Tool `agentdev_gh` の同一操作契約（issue_read、comment_list、pr_read）で照合対象を読み取るため、同一の要求が成立する。照合結果（継続部分・保留部分の区別）は STEP-S4 の委譲へ引き渡す
- work_type 判定: `agentdev-workflow-lifecycle` に従い bugfix/feature/maintenance/docs_chore を判定する（scale は全 work_type に standard/large を設定可、workflow_route は Definition 構成から都度導出し保存しない）
- **作業起点・PR base**: worktree の作成元と PR の base は main を参照する
- **工程間構造化文脈の初期文脈利用**: 前工程（case-open、case-auto 等）から構造化文脈が引き継がれている場合、前工程で確定した事項を初期文脈として利用し、同じ情報をゼロから探索、再構築することを原則としない。独立検証、鮮度確認、矛盾検出、正規成果物との整合確認を目的とする再確認は維持する。手動起動等で構造化文脈が引き継がれていない場合は、durable state（Issue 本文、要件doc、REQ/Decision/Design）から入力解決を行う（形式と制約は `agentdev-workflow-lifecycle` スキルの工程間構造化文脈引き継ぎ参照）
- **execution contract 消費境界**: 完了条件、test strategy、必須品質統制を実行契約として扱う。不足・曖昧さ・矛盾・実現不能を検出した場合は自律補完せず blocked とする。test strategy を新規設計せず記録済み項目を実行する。必須品質統制の適用要否を再判断しない。work_type/scale/Issue structure を再分類して実行契約を変更しない
- **前置ゲートでの採用根拠照合**: 委譲の前置として、実装対象が依拠する正規成果物（REQ、Decision、Design）の採用状態を、利用者の明示判断または有効な正規決定という既存の採用基準に照合して扱う。Issue 実行の作業継続指示、エージェントによる提案や具体化の存在、形式的に受理された採用指定を、利用者に留保された仕様判断の採用根拠として扱わない。明示採用された範囲を超えて関連する別候補や未決の設計事項を一括して確定せず、採用対象・内容・範囲が一意に解決できない部分は確認対象として保留する。照合結果が既存の採用基準に適合しない正規成果物に実装が依拠する場合は、新たな独立判断工程を設けず、既存の blocked 正規再開経路（人間に留保された判断の新規確定が必要な場合は req-define、再合意済みの場合は case-revise）へ従い blocked として報告する。本照合は既存の関連Decision 確認と execution contract 消費境界適用の一部として実施し、前置 gate 群に新たな gate を追加しない
  - runtime-only 判断の維持: worktree 状態確認、QG-3 前置 staleness check、実 diff 検査、実装結果・test 実行結果は case-run の安全検査として維持する
  - blocked 遷移と正規再開経路: 完了条件の不足・曖昧さ・矛盾・実現不能、scope-affecting impact candidate の発見、関連 Decision への適合確認で新たな拘束の必要性検出、必須品質統制の追加変更必要性、Issue metadata・構造・実態の矛盾検出時は blocked とし、差異・判断事項を Issue コメントと PR 本文へ報告する。case-run は Issue 本文を単独で書き換えず、Root Case 指定による正規再開経路（経路解決は Root Case の正規状態、Epic 実行構成、既存成果物、実行の生存状況の照合で行う。人間に留保された判断の新規確定が必要な場合は req-define、再合意済みの場合は case-revise）に従う
  - 新旧 Issue 互換運用: execution contract 必須セクション（Execution Contract セクション、必須品質統制セクション）存在有無で新旧 Issue を識別する（presence-based 判定）。必須セクション不存在の legacy Issue は、新契約項目欠落のみを理由に一律 blocked にしない
  - 完了条件の検証義務と検証手段の分離読取: 完了条件ごとの検証義務（何を証明する必要があるか、どの範囲で成立する必要があるか、いかなる反例が存在すれば不合格か）と検証手段（証明に用いる具体的なテスト、検索、実行等）を区別して読み取り、区別を保持したまま STEP-S4 の委譲へ渡す。検証義務が記録されず手段のみの完了条件、または手段が特定できず義務のみの完了条件は、実行契約の不足として blocked 対象とする（必須セクション不存在の legacy Issue への適用は新旧互換運用に従う）
  - 受け入れ義務の投影完全性確認: 実行契約に投影された受け入れ義務の消費時、親に存在する受け入れ義務が当該実行単位へ未投影であることが判明した場合は、その未投影のみを理由に当該義務を非該当扱いにせず、親の横断最終検証義務として保持されているかを確認するか、投影不完全として blocked 報告する。対応付け自体の正規所有は case-ready の実行契約確定工程であり、case-run は消費時の未投影義務の非該当扱い防止と確認・報告のみを行う
  - 未決依存の保留と実行継続の区別（前置）: 実行契約に未決判断に依存する部分（保留）と依存しない部分の区別が含まれる場合、依存する部分を保留として扱い、不足している判断と対象範囲を明示した上で委譲プロンプトへ引き渡す（adapter の構造化文脈 open_items 経由）。依存しない部分は他の実行条件を満たす限り実行を継続し、未決事項の存在だけを理由に依存しない作業を停止しない。保留は完了条件の達成判定対象から当該部分を分離するものであり、当該部分を達成済みとして消費しない
  - work_type/scale 確認の縮約: work_type 確認は再分類ではなく metadata 整合確認へ縮約して維持する

### Result

- 要件doc・受け入れ基準抽出済み、関連Decision確認済み、確定事項・未決事項・採用判断の照合済み（実行進行部分・保留部分の区別）、work_type metadata 整合確認済み、execution contract 消費境界適用済み

### Evidence

- Issue 本文読取結果、関連Decision 一覧、消費境界判定結果（blocked 時はその理由）

### Completion Verification

- 抽出情報が Issue 本文と一致し、実行契約の消費原則適用判断が記録されていること

### Resume-Idempotency

- Issue 本文からの抽出は読取のみで副作用を持たない。再実行時は同一の抽出結果になる
