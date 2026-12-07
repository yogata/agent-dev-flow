# adversarial-review 統合（case-run: adapter 委譲内・実行手続）

本ファイルは case-run adapter 委譲内の adversarial-review 統合のうち case-run 固有の適用内容のみを保持する。caller integration の共通実行手続（発動条件判定と review 呼出、結果反映、unresolved 処理の一般形、呼出失敗時取扱い、従来フロー、副作用境界と委譲契約）の原本は `agentdev-adversarial-review` が提供する adversarial-review caller integration の共通実行手続である。
case-run adapter 委譲内の正規原本は `agentdev-case-run-execution-adapter` Design「adversarial-review 統合（実装方針→review→結果反映）」節である。
挿入境界、委譲内実施、実装方針限定、blocked 遷移の契約は case-run command Design「adversarial-review 挿入境界（case-run: adapter 委譲内）」節が正であり、本ファイルは参照レベルに留める。

## 実装方針形成（case-run adapter 委譲内）

実行担当サブエージェントは委譲 prompt で指定された実行 command に従い、Issue 本文、受け入れ基準、Decision、REQ、Design、docs、repository context を再確認した上で実装方針を形成する。

実装方針の構成要素:

- 実装の全体構造（モジュール、ファイル構成、関数配置）
- 命名規則、データ構造の選択
- 実装の並び順、依存関係の整理
- 使用ライブラリ、ユーティリティの選択（既確定 Design 範囲内）
- テスト方針（test strategy 項目の検証手順の具体化）

実装方針は既確定 Issue 本文、REQ、Decision、Design を実現する内部選択に限定する。
新規要件の創出、既存 REQ/Decision/Design の変更、撤回、再解釈を含まない。
実装方針の生成、審査は case-run 本体（委譲元）ではなく adapter 委譲内の実行担当サブエージェント責務である。
実装方針は最初の実装変更（ファイル編集、コード生成等の不可逆処理）前に形成、確定する。

## 発動条件判定と review 呼出（case-run 固有の適用）

発動条件判定と review 呼出の共通手続は `agentdev-adversarial-review`（caller integration 共通実行手続「発動条件判定と review 呼出」）を参照する。case-run adapter 委譲内では、共通手続の正規操作は最初の実装変更（ファイル編集、コード生成等の不可逆処理）である。

case-run adapter 委譲内の skip 条件は、実装方針が自明（既確定 Design の機械的反映、単一ファイル編集等）で、実装方針の意味的決定（関数配置、命名、データ構造選択）が存在しないことである。

case-run adapter 委譲内で審議対象へ渡す実装方針の内容:

- 対象 Issue 番号、完了条件、受け入れ基準
- 形成した実装方針（構成要素、根拠、既確定 Issue/REQ/Decision/Design との対応）
- 想定失敗条件、技術領域、制約（review 戦略構成の入力）

## 結果反映（case-run 固有の適用）

結果反映の共通手続（accepted finding 反映の呼出元責務、再 review 条件、意味内容変更後の既存検証再実行）は `agentdev-adversarial-review`（caller integration 共通実行手続「結果反映」）を参照する。case-run adapter 委譲内では、反映は最初の実装変更の前に行う。

## blocked 遷移（case-run adapter 委譲内）

実行担当サブエージェントは adapter 委譲内で次のいずれかに該当する場合、最初の実装変更を行わず result を `blocked` として case-run へ返却する。

### 実装方針が既確定文書の変更を必要とする

実装方針が次のいずれかを必要とする場合、blocked へ遷移する。

- 既確定 Issue 本文の受け入れ基準、完了条件の変更
- 既存 REQ の要件行の追加、変更、撤回
- 既存 Decision の決定事項の変更、撤回
- 既存 Design の契約、手続き、責務の変更

これらは adapter 委譲内で解決せず、ユーザー判断、REQ 更新プロセス（req-define、再合意済み Definition 変更は case-revise → case-ready）、追跡Issue操作（`agentdev-issue-management` スキル。`agentdev_gh` issue_update）経由の Issue 本文更新等の正規経路へ引き渡すため blocked とする。

### 要件、仕様問題の検出

要件、仕様に次のいずれかを検出した場合、勝手に仕様変更、REQ 黙示変更、Decision 再解釈を行わず blocked へ遷移する。

- 要件の欠落（完了条件、受け入れ基準が不明確、実装不可能）
- 要件の矛盾（完了条件同士、完了条件と受け入れ基準、REQ 間の矛盾）
- 曖昧さ（用語、対象範囲、境界が複数解釈可能）
- 実現不可能な条件（技術的制約、リソース制約で実現困難）

### blocked 詳細本文の記録

blocked 詳細本文（検出理由、対象 REQ/Decision/Design、想定される修正方向等）は Issue コメントに SSoT として構造化して記録する（result 契約「SSoT」節、case-run STEP-S5（result 処理）参照）。
実行担当サブエージェントは blocked 遷移時に実装ファイル、PR、commit を残さず、worktree を実装前の状態に保つ。

unresolved な本質的争点またはユーザー判断事項が残る場合の一般形（後続の不可逆処理へ進まない、恒久的統制ゲート化しない）は `agentdev-adversarial-review`（caller integration 共通実行手続「unresolved 争点の残存」）を参照する。case-run adapter 委譲内では result を `blocked` として返却する。

## 参照契約

- 共通実行手続（発動条件判定と review 呼出、結果反映、unresolved 処理の一般形、呼出失敗時取扱い、従来フロー、副作用境界と委譲契約、参照契約）の原本は `agentdev-adversarial-review` が提供する adversarial-review caller integration の共通実行手続である。本ファイルは共通契約を再定義しない
- 挿入境界（委譲内実施、STEP-S4 投影、実装方針限定、blocked 遷移）は case-run command Design「adversarial-review 挿入境界（case-run: adapter 委譲内）」節、adapter 委譲内の内部手続き（実装方針形成、review 呼出、結果反映、blocked 遷移）の詳細は `agentdev-case-run-execution-adapter` Design「adversarial-review 統合（実装方針→review→結果反映）」節が正とする
