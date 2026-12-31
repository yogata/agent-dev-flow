---
id: 2027-01-01-case-ready-4656-child-row-status-open-outside-persisted-status-enum
created_at: 2027-01-01T04:00:00+09:00
source: case-close capture (Root Case #4656 の子 Issue #4659 の case-close 事前確認。監督からの指摘に由来。Root Case 本文と epic-tracker の子状態値契約、tracking-table.ts の parseStatusCell を読み合わせて確認した)
status: unreviewed
---

# Root Case #4656 の実行構成表の子 Issue 行の状態列が `open` になっており、epic-tracker の永続状態 4 値の外である（parseStatusCell は null を返し、機械更新と Wave 集計の対象から漏れる）

- **課題**: Root Case #4656 本文の実行構成表で、子 Issue #4659 と #4660 の行の状態列が `open` になっている。epic-tracker の契約は子状態を `pending` / `completed` / `blocked` / `failed` の 4 値のみとし（`scripts/README.md`「契約」節、`tracking-table.ts` の `parseStatusCell`）、case-ready は子 Issue 行の初期 status を原則 `pending` とする（case-ready SKILL.md 79 行）。`open` は GitHub Issue の state であり永続 status ではない。`parseStatusCell` は `open` を null として返すため、`applyEpicChildStatusUpdates` は当該行を `row-not-found` として更新せず、`deriveCurrentWave` の Wave 統計からも除外される。
- **実証根拠**: Issue #4656 本文 115〜117 行（`| 1 | #4658 | なし | completed |`、`| 1 | #4659 | なし | open |`、`| 1 | #4660 | … | open |`。updatedAt 2026-12-31T18:02:51Z 時点の本文）。#4658 の行は #4658 の case-close で `completed` へ更新された（Issue コメント 8262266961）。`src/common/skills/agentdev-epic-tracker/scripts/lib/tracking-table.ts` 31〜37 行（4 値以外は null）。`src/common/skills/agentdev-workflow-case-close/scripts/src/close_mechanical_steps.ts` 1479〜1505 行の `applyEpicChildStatusUpdates`（readChildStatus が null なら `row-not-found` で skip）と 1453〜1476 行の `deriveCurrentWave`（parse 結果が null の行を集計から除外）。
- **検知方法**: Issue #4659 の case-close の事前確認で Root Case 本文を読み、監督から指摘を受けた。
- **根本原因**: 未確定（推定）。実行構成表の作成時に GitHub Issue の state（`open`）を永続 status として書き込んだ可能性がある。#4658 の行も作成時は `open` で、#4658 の case-close が自行のみを `completed` へ更新したため残存が顕在化していない可能性がある。起因工程（case-open の Root Case 本文の作成、または case-ready の実行構造確定）の調査が必要。本 capture では起因を特定していない。
- **自律対応内容**: 本セッションでは実行構成表を修正していない。監督指示は「#4659 の case-close の完了時に #4659 を `completed` へ、#4660 を `pending` へ同一書き込みで修正する」であったが、#4659 の case-close は PR #4662 の merge 前で停止したため未実施。機械工程入力の `epicChildStatusUpdates` は `open` の行を更新できないため、実行構成表の更新は文字列置換で行うことを確認した。
- **ユーザー確認有無**: あり（監督が `open` が規定外値であることを指摘し、intake 保存を指示した。修正是非・修正箇所は本 capture では判断していない）
- **REQ・Decision・Design影響**: あり（epic-tracker の子状態値契約と case-open・case-ready の実行構成表の作成手順の整合。判断は backlog-review で行う）
- **横展開観点**: 実行構成表の状態列に GitHub Issue の state（`open` / `closed`）を書くと、永続 status（`pending` / `completed` / `blocked` / `failed`）と混同する。状態列の値を書き込み時に 4 値で検証する仕組みがない。子 Issue の case-close は自行の行のみを更新するため、誤った値は他行に残存する
- **再発条件**: Root Case の実行構成表を作成・更新する工程が状態列へ `open` を書いたとき。子 Issue の case-close が自行のみを更新して他行を残したときに残存する
- **予防策候補**: (a) 実行構成表の作成・更新時に全行の状態列が 4 値のいずれかであることを検証する checker を case-open・case-ready・case-close へ追加する、(b) case-close の機械工程が `open` など 4 値外の状態列を検出したら fail-closed で停止する検出を加える（`open` を `pending` へ読み替える互換は設けない）
- **想定反映先**: `agentdev-workflow-case-open` references（Root Case 本文の作成）、`agentdev-workflow-case-ready` references（実行構造確定）、`agentdev-epic-tracker` references（child-state-values）
- **関連**: Root Case #4656、子 Issue #4658・#4659・#4660、Issue コメント 8262266961（#4658 の完了記録）、intake `2027-01-01-case-close-4659-mechanical-traceability-gate-blocks-child-with-deferred-verification-obligation`
- **タグ**: `#epic-tracker` `#case-open` `#case-ready` `#execution-table` `#status-enum` `#case-close`
