# case-revise 再入ライフサイクル・子 Issue 再開・merge 後検証条件による close 停止の解消

## 統合概要

- **統合件数**: 6件（HITL 対話確定による採用・統合）
- **要約**: case-revise からの case-ready 再入時の Root Case 状態遷移、policy.yaml の artifact_actions 登録手順、verify-only failed 子 Issue の case-close 再開経路、issueNumber と reqDraft の整合検査、merge 後検証条件のみを持つ Case の close 手順、squash merge 後 QG-4 不合格時の対処手順を確立する。

## 構成 item と根拠一覧

| 元 item | 優先度 | クラスタ | 根拠 / 対象箇所 |
|---|---|---|---|
| `2026-12-21-case-close-4480-case-ready-reentry-root-state-undefined.md` | high | case-revise・再入ライフサイクル | `Root Case #4480` |
| `2026-12-21-case-close-4480-case-revise-policy-yaml-registration-step-missing.md` | high | case-revise・再入ライフサイクル | `PR #4489 (1bd31ada0), traceability/policy.yaml` |
| `2026-12-21-case-close-4480-failed-child-case-close-resume-route-missing.md` | high | case-auto・子Issue再開・状態更新 | `Root Case #4480, PR #4489` |
| `2026-12-21-case-close-4480-issue-number-input-not-bound-to-req-draft.md` | medium | case-auto・子Issue再開・状態更新 | `Root Case #4480, PR #4489` |
| `2026-12-06-case-close-merge-only-acceptance-condition-blocks-premerge-close.md` | medium | 単独: merge後検証条件によるcase-close停止構造 | `src/common/skills/agentdev-workflow-case-close/` |
| `2026-12-21-case-close-4482-post-merge-qg4-failure-handling-gap.md` | medium | case-run・case-close 検証手順 | `Issue #4482, PR #4487` |

## 各 item の詳細（元ファイル原文）

### 2026-12-21-case-close-4480-case-ready-reentry-root-state-undefined.md

- **判定理由**: case-revise からの case-ready 再入時における Root Case の正規状態遷移と工程記録先が lifecycle / case-ready に未定義である。

# case-ready の再入（case-revise から）における Root Case の正規状態と次工程の記録先が定義されていない

- **課題**: case-revise による Definition 再合意のあとに case-ready を再入したとき、Root Case の正規状態をどう表現するか（実行中の running のままか、ready へ戻すか）と、再入した工程の記録をどこへ残すかが定義されていない。Epic 本文の進行状況には次工程の欄がなく、lifecycle に running から ready への遷移はない
- **期待する処分**: case-ready 再入時の Root Case の正規状態の扱い（running を維持するか、遷移を定義するか）と、再入の工程記録の記録先（新規コメントか、既存の記録コメントへの追記か）を workflow lifecycle と case-ready に明記する方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、case-ready 再入の工程記録コメント 7904601246 の Capture 候補 2）
- **実証根拠**: コメント 7904601246 の 38 行目（Capture 候補 2）と 66 行目（推奨アクション: 次工程 case-close へ進行。Root Case の正規状態は running のまま）。この Case では case-revise と case-ready（再入）の工程記録を Root Case #4480 への新規コメント 7904601246 として投稿し、Root Case の正規状態は running のまま次工程へ進んだ

### 2026-12-21-case-close-4480-case-revise-policy-yaml-registration-step-missing.md

- **判定理由**: case-revise の保存対象と artifact_actions に traceability/policy.yaml が含まれず、verification 軸の任意登録を表現する手順がない。

# case-revise に traceability/policy.yaml への登録の手順がない（保存実体の委譲先と artifact_actions が REQ・Decision・Design に限定される）

- **課題**: 再合意した Definition 変更に traceability/policy.yaml への登録（verification 軸の任意登録など）を含む場合、case-revise の保存実体の委譲先は REQ / Decision / Design の 3 種で、artifact_actions の artifact も req・decision・design に限定されるため、policy.yaml への登録を表現する場所がない。先行例では PR #4387 が 2 ファイルを変更している
- **期待する処分**: case-revise の保存実体と artifact_actions に traceability/policy.yaml を含めるか、含めない場合は登録を要件doc の作業項目として同じ PR に含める運用を正規文書に明記するかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 1〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 1。同 PR は要件doc の AG-001 に全文を記録した作業項目として policy.yaml への登録（REQ-133-003・007・008 の 3 行と根拠のブロックコメント 1 行）を同じ PR に含めた（差分は REQ-133.md が +3 / -1、policy.yaml が +4 / -0）

### 2026-12-21-case-close-4480-failed-child-case-close-resume-route-missing.md

- **判定理由**: verify-only closure で QG-4 不合格・failed になった子 Issue を case-revise 後に case-close から再開する経路と所管が未定義。

# failed の子 Issue から case-close を再開する経路と、実行構成表の failed を pending へ戻す操作の所管が定められていない（case-run を再実行しない再開の場合）

- **課題**: case-auto の SKILL.md は stage 間の収束で failed を後続不能確定として扱い、Issue 入力について closed は再実行せず報告すると定めるが、failed の子 Issue の case-close を再開する入口と、実行構成表の failed を pending へ戻す操作の所管を定めない。子 Issue が「リポジトリのファイル変更なし」を契約とする verify-only closure で QG-4 不合格により failed になった場合、解消が Definition の再合意（req-define から case-revise、case-ready）で行われると case-run の再実行を伴わないため、どの工程が再開を担うかが定まらない
- **期待する処分**: failed の子 Issue の case-close 再開の入口（再開の判断主体、投入する工程、実行構成表の failed から pending への戻しの実施主体と時点）を case-auto または case-close のいずれかに正規の手順として記載する。case-run のやり直しで完了した子の戻しを扱う既存の intake `2026-12-21-case-close-4480-retried-child-needs-reset-before-closing` と併せて扱う
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 3〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 3。case-revise が関連文書（case-revise の references、req-file-manager の save-procedure.md、case-auto の SKILL.md）を読み、該当する手順の記載がないことを確認した記録がある。この Case では、子 Issue #4484 と #4485 が QG-4 不合格で停止したあと（停止記録コメント 7899403548 と 7899419310）、Definition の再合意と設計修正PR #4489 の merge を経て、2026-12-21 18:39 JST 以降の再開で監督が case-close を投入し直し、実行構成表の行を `reflect.ts reset` で failed から pending へ戻してから closing へ進めた（#4484 の完了記録コメント 7908468638。Design に手順の規定がないため監督が承認した）

### 2026-12-21-case-close-4480-issue-number-input-not-bound-to-req-draft.md

- **判定理由**: case-auto で Issue 番号と要件ドラフトを併用入力した際に両者の対象要件を照合する契約がなく、不整合を機械検出できない。

# Issue 番号の入力が要件ドラフトと結び付かない（指定された Root Case と要件doc を照合する契約がない）

- **課題**: case-auto の入力解決は Issue 番号・URL 入力を要件doc 入力より優先すると定めるが、指定された Root Case と要件doc を照合する契約はない。両者を別々に指定したとき、食い違っていても機械には検出できない
- **期待する処分**: Root Case 本文の対象要件と要件doc の対象要件を照合する手順を case-auto の入力解決へ加えるか、入力を一つに絞るかの方針判断
- **出典**: case-close capture（Root Case #4480 の case-close〔Epic クローズ〕、設計修正PR #4489 本文の Findings / Capture候補 4〔req-define から申し送られた契約上の空白〕）
- **実証根拠**: 設計修正PR #4489（取込 commit `1bd31ada0ebdebf0f4b5861f530ee34bfe8b8780`）本文の Findings / Capture候補 4。同 PR では要件doc の AG-004 と Root Case 本文の対象要件を目視で突合した

### 2026-12-06-case-close-merge-only-acceptance-condition-blocks-premerge-close.md

- **判定理由**: merge後のみ検証可能な完了条件を持つ単独Caseがpre-merge判定工程で完了阻止になる構造的ギャップが残るため採用する。

# merge 後の main でのみ検証できる完了条件がある Case で、merge 前の完了判定工程が close を許可しなくなる構造

- **課題**: 完了条件に merge 後の main でのみ検証できる項目がある Case では、case-close の merge 前の完了判定工程 (close_mechanical_steps.ts の phase pre-merge) が必ず close 不許可となり、workflow の手順に merge を先行させる正規経路がない。Root Case 単独 (親 Epic なし) の構成で merge 後に main で判定工程を再実行する経路は、Epic 最終 close 構成 (worktreeRoot == main root、対象 PR は merge 済み) として機械工程の側には用意されているが、手順の本文に Root Case 単独への適用として明文でない
- **期待する処分**: 次のいずれかを判断する。(a) case-ready の完了条件の作成規則で、merge 後のみ検証できる項目を完了条件に入れる場合の取り扱い (検証タイミングの明記、別扱いなど) を定める。(b) case-close に merge 後の main での判定工程の再実行を正規経路として明記する
- **出典**: Root Case #4377 の case-close (STEP-5)。Issue #4377 の検証証拠の記録コメント 7439967192 と対応記録コメント 7439974436
- **実証根拠**: AC-009 (配布・投影・文書の同期) の検証方法と合格条件は、ローカル投影 `.agents/skills/` の junction の列挙と、main での self-sync の apply 後の -Mode check (廃止 15 スキルの orphaned junction の除去) を含む。merge 前の判定工程 (2026-12-05 23:01:51 - 23:08:44 JST、検証ヘッド `65dbbb6d8`) は 12 step 中 pass 11、fail 1 (final-acceptance-evaluation、AC-009 の 1 条件) で isCloseOperationPermitted は false だった。PR #4379 の merge は利用者承認 (2026-12-05 20:44) に基づいて先行した。merge 後に main root で判定工程を再実行し (worktreeRoot == repoRoot、branch main)、permitted=true と終了判定記録 accepted=true (targetRevision 2026-12-05T15:01:46Z) を生成して Issue を閉じた
- **関連**: learning `2026-11-29-mechanical-generate-indexes-dryrun-date-drift.md` (isCloseOperationPermitted を扱う既存の学び)。intake `2026-12-05-main-checkout-copy-projection-junction-divergence.md` (merge 後の main の投影に関する既存の記録)

### 2026-12-21-case-close-4482-post-merge-qg4-failure-handling-gap.md

- **判定理由**: case-close 契約に squash merge 後の STEP-5 以降で QG-4 不合格が判明した場合の対処手順が定められていない。

# case-close の契約に、マージ後に QG-4 不合格が判明した場合の扱いがない

- **課題**: case-close の工程契約は「QG-4 不合格・検査不能時はマージせず停止し、ユーザー判断を求める」ことを前提とする。squash merge の後に STEP-5 以降で不合格が判明した場合の扱い（取り込み commit の revert の要否、修正 PR で進めるか、実行構成表の子状態、記録様式、停止理由分類）を定めていない。Root Case #4480 Wave-1 #4482 では、マージと完了条件 6 件の確定の後に新規ルールの識別子の採番規則違反が判明した。case-close は完了条件 1 を未達へ戻して停止記録を残し、実行結果状態 failed で監督の判断を待つ形で対応した
- **期待する処分**: マージ後不合格の扱いを case-close の契約へ明記するか、明記不要と判断するか。新規の状態や工程を増やさず、既存の停止記録・差し戻し・実行構成表の仕組みで表現できるかを含めて判断する
- **出典**: case-close capture（Root Case #4480 Wave-1 #4482 の case-close、Issue #4482 の停止記録コメント 7892588639）
- **実証根拠**: PR #4487 は 2026-12-21 03:23:23 JST に squash merge 済み（取り込み commit `9063de55a0cafdd37a27cfc611e51e839f0bb7bc`）。`.agents/skills/agentdev-workflow-case-close/SKILL.md`「不可逆な安全境界」は「QG-4 不合格・検査不能時はマージせず停止し、ユーザー判断を求める」とのみ定める。case-close の SKILL.md と references/、`.agents/skills/agentdev-quality-gates/references/qg-4-final-acceptance.md` を `revert`、`マージ後`、`merge 後`、`取り込み後`、`マージ済み` で検索すると、マージ後の環境での検証実施（targeted docs guard の `--files`、merge 後の main HEAD 上での重複行実検査、マージ後のみ確認可能な項目の本文反映、マージ済み PR の再マージ禁止）の記載のみで、マージ後の不合格の扱いの記載はない
- **経過（2026-12-21 の case-close 再開時に追記）**: 是正の方法は利用者から委任を受けた監督が代理で回答し、取り込み commit を revert せず main への修正 PR で改番する方法で確定した。以降の case-close は修正 PR を QG-4 で再判定して進めている。マージ後に QG-4 不合格が判明した場合の扱いは、契約上まだ定められていない
