---
title: 委譲時最小契約
status: accepted
created: "2026-12-03"
updated: "2026-12-03"
---

# 委譲時最小契約

> 本ファイルは ../delegation-contracts.md（サブエージェント委譲契約）へ構造分割された単一トピックの契約節である。移動は verbatim であり、節タイトルと契約文言は変更していない。契約の位置づけと適用範囲は親 Design を正とする。


委譲時の最小契約は v2:ADR-0112 §5 に従い以下の要素を中心に記述する。
`delegation_type` と `on_result` は必須 envelope ではなく、必要な場合のみ参考ラベルまたは親側の扱いとして記述する。

```yaml
inputs:
  scope:
    - {対象ファイル、Issue、PR、ログ、成果物パスなど}
  constraints:
    - {参照してよい基準、読んでよい範囲、除外対象}
side_effect_boundary:
  allowed:
    - read_files
    - inspect_content
    - classify_candidates
    - return_summary
    - return_evidence
    - return_artifact_body_when_requested
  forbidden:
    - file_write
    - issue_pr_update
    - commit
    - push
    - user_confirmation
output_contract:
  status: pass | warn | fail | partial
  summary: {判定結果の要約}
  evidence:
    - {根拠ファイル、行、ログ、観測事実}
  artifact_body: {成果物本文がある場合のみverbatimで返す}
  parent_decision_required:
    - {親エージェントが判断・保存・確認すべき事項}
  side_effects: none
capture_handoff:
  intake_candidates:
    - {具体的な修正候補。保存は親エージェントが判断する}
  learning_candidates:
    - {再発防止知見候補。保存は親エージェントが判断する}
```

`side_effect_boundary` に `read_only` のような包括値（blanket value）を使用せず、許可する操作を具体名で列挙すること。

### 実装委譲の受領側検査情報候補（output_contract）

実装作業の委譲（case-run から実行担当サブエージェントへの委譲）では、受領側（case-run / case-auto）が契約完了検査（3点ゲート: 4状態 result 必須＋状態別必須欄。completed-pr は commit hash・PR URL、blocked・failed・delegation-unavailable は停止理由と再開情報〔SSoT 記録先を含む〕）を実行するため、委譲応答にこれらの情報候補を含める。
output_contract の status 値（pass | warn | fail | partial）は委譲時最小契約の一般形であり、実装委譲の result 4状態契約（completed-pr / blocked / failed / delegation-unavailable、lifecycle-state-machine.md が正規所有）とは別契約として区別する。
委譲時最小契約の骨格（inputs、side_effect_boundary、output_contract、capture_handoff）は変更しない。

### structured_context の SSoT 抽出制約

- 委譲 prompt に含める structured_context の作業内容・purpose は、委譲先 Issue 本文の概要または正規 REQ から抽出する。
  親セッションの会話コンテキスト由来の推定・波及解釈を注入しない（REQ-017-019）。
- 委譲 prompt 生成時に、対象 Issue 番号と対象成果物パスの突合を行い、不一致の場合は委譲を開始しない。
- case-run / case-auto は、正典から導出可能な補助情報（対象一覧・操作サマリ等）を委譲 prompt へ含める場合、当該補助情報を正典と機械突合可能な形式で記述する。対象集合（対象ファイル、対象 REQ、対象成果物パス等）は正典から機械的に列挙できる形を維持する（REQ-017-020）。
- 委譲 prompt 生成時に、正典から導出した補助情報を正典と突合する。突合で不一致を検出した場合、当該補助情報を委譲 prompt から除去するか、正典に一致する内容へ置換してから委譲を開始する。
- 委譲を受けた実行側は、補助情報と正典の不一致を検出した場合、正典を優先し、補助情報を根拠とした対象判断・本文更新・実行継続を行わない。不一致の検出自体を親エージェントへ報告する（REQ-017-020）。

### 検証用一時資材の作成・報告義務

実行委譲（case-run から実行担当サブエージェントへの委譲）の委譲時最小契約は、一時的な資材の取扱いに関する次の義務を含む。所有契約の正は検証に伴う一時資材の取扱いと後片付け責任 Design が担い、本節は委譲契約への接続のみを定める（RU-0270 で節の内容を再構成。節の見出しは既存の安定参照を維持する）。

- 委譲先は、許可された範囲（既存の配置規則と権限に従う標準的な一時領域への作業専用領域、リポジトリ内の作業領域、許可された外部環境）で一時資材を作成・利用し、利用終了時に安全条件（当該作業が作成した専用資材であることの確認、回収対象範囲の特定、正式な成果物・必要な証拠・他の作業や利用者が管理する資材の保護、既存の副作用・承認境界への適合）が成立する範囲で回収する。継続利用する資材は引継ぎ事項として報告する
- 長大な調査メモ、全ファイル一覧、生ログ、git diff 全文、詳細検査表は、既存権限に従い `.agentdev/` 配下の一時/成果物ファイルまたは追跡 Issue コメントへ退避し、返却サマリにはパスまたは URL のみを載せる。書込み禁止型では退避を親の許可された操作とし、子に権限を追加しない
- 委譲先は、検証結果に加え、必要な後片付けの実施結果、確認根拠、未処理事項（未回収・確認不能・引継ぎ）を既存の報告経路で委譲元へ返す
- 必要な副作用が許可範囲を超える場合は既存の停止・判断経路を利用し、許可範囲を独断で拡張しない。許可境界の正は REQ-003（委譲時の判断・承認・副作用境界）が、安全条件と配置規則の詳細は検証に伴う一時資材の取扱いと後片付け責任 Design が所有する
- 予見された検証環境の必要条件が実行契約へ反映されている場合、委譲先はその条件で検証を開始する。実行時に初めて判明した追加的な環境条件への対応も委譲先の責務とする

