---
id: 2026-12-31-case-ready-ru0366-check-entry-existence-doc-comment-legacy-name
created_at: 2026-12-31T00:30:00+09:00
source: case-ready capture (Root Case #4629〔RU-0366〕の QG-2 独立検証 round 2 での out-of-scope 新規観測。AG-004 の合意 5 箇所に含まれず TS-004 の grep パターンでも検出されない箇所の事実記録。修正は本 Case の対象外であり、恒久修正の処理は backlog-auto に委ねる)
status: unreviewed
---

# check-entry-existence.ts:2 の注釈に旧呼称「README のエントリ存在確認スクリプト」が残存

- **課題**: src/common/skills/agentdev-artifact-validation/scripts/src/check-entry-existence.ts の 2 行目注釈に旧呼称「README のエントリ存在確認スクリプト」が残存している。AG-004 の合意対象 5 箇所（SKILL.md 検証契約一覧・使用例・scripts/README.md 一覧・case-revise 2 ファイル）に含まれず、TS-004 の grep パターン〔「README エントリ存在」「README entry 存在」〕でも検出されない（「README のエントリ存在」は「README エントリ存在」と字面が異なる）。
- **実証根拠**: QG-2 独立検証 round 2 の out-of-scope 観測（verifier capture_handoff・ファイル本文読取: check-entry-existence.ts:2 `README のエントリ存在確認スクリプト`）。
- **検知方法**: 呼称統一義務の対象ファイルのコメント・注釈レベルの本文確認（grep パターンでは部分一致しない差異の視認）。
- **根本原因**: AG-004 が Markdown 配布物の 5 箇所を対象にした際、.ts の注釈行を対象に含めておらず、TS-004 の grep パターンも注釈の表記揺れ（「の」挿入）を捕捉しない。
- **自律対応内容**: なし（本 Case の対象外。修正は本 Case では行わない）
- **ユーザー確認有無**: なし（out-of-scope 観測の intake 登録のみ）
- **REQ・Decision・Design影響**: なし（AG-004 の合意範囲は Markdown 5 箇所であり、範囲追加は req-define 再合意事項）
- **横展開観点**: 呼称統一義務は .ts 注釈・コメントへも及ぶ可能性を draft 策定時に確認すべき。grep パターンは表記揺れ〔「の」挿入等〕を捕捉できないため、正規呼称の定義と正規化比較（表記ゆれ許容）の検討候補。
- **再発条件**: 配布 SKILL の旧呼称統一義務を Markdown 5 箇所で確定し、.ts 注釈を対象外とした場合。grep が完全一致の字面で検出する場合。
- **予防策候補**: 呼称統一系の義務策定時に、対象ファイル種別（.md・.ts 注釈）と検出パターンの表記揺れ許容を明示する手順の検討。
- **想定反映先**: req-define（呼称統一義務の対象範囲確定）または agentdev-artifact-validation Design への反映候補。判断は backlog-auto 経路で行う。
- **関連**: src/common/skills/agentdev-artifact-validation/scripts/src/check-entry-existence.ts、child Issue #4633、Root Case #4629、.agentdev/tmp/case-ready-4629/qg2-verifier-output.md。
- **タグ**: `#check-entry-existence` `#legacy-name` `#out-of-scope-observation` `#case-ready`
