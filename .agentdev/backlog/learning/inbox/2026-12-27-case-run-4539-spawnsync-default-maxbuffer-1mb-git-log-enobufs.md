---
id: 2026-12-27-case-run-4539-spawnsync-default-maxbuffer-1mb-git-log-enobufs
created_at: 2026-12-27T17:40:00+09:00
source: case-close capture (Issue #4539〔Epic #4536 / RU-0358 Wave 1〕の case-run (PR #4543) での観測から)
status: inbox
---

## 2026-12-27: spawnSync の既定 maxBuffer (1MB) は `git log --all --name-only` の履歴出力で ENOBUFS になる

- **問題事象**: 新設した IR 採番スクリプト alloc-ir-number.ts の履歴走査 (`git log --all --name-only`) が、実リポジトリ (main ec44c31aa 相当) で出力 1,048,706 文字に達し spawnSync の既定 maxBuffer (1MB) を超えて ENOBUFS で失敗した。失敗時は status が null・stderr が空で、原因が判定しにくい形で採番が停止した。テスト (一時 Git リポジトリ fixture) では再現しなかった。
- **発生局面**: case-run の実リポジトリ smoke (読み取り専用) の実行。
- **検知方法**: smoke の実行結果が採番を返さず停止したことから、spawnSync の error を確認して特定。
- **根本原因**: 履歴規模に依存して大きくなる出力を spawnSync の既定 maxBuffer のままで扱っていた。エラー原因を結果に保持していなかった。
- **自律対応内容**: maxBuffer を 256MB へ引き上げ、超過時は履歴取得失敗として推測せず fail-closed 停止する修正を同一 PR 内の分離コミット (894a287d1) として適用し、再実行で `{ ok: true, allocated: "IR-079", max: "78" }` を観測。エラー原因を GitResult に error フィールドとして保持し停止メッセージへ含めた。
- **ユーザー確認有無**: なし
- **REQ・Decision・Design影響**: なし (複製元 alloc-decision-number.ts への同様の修正は intake item `2026-12-27-case-run-4539-alloc-decision-number-spawnsync-maxbuffer-enobufs` として分離)
- **横展開観点**: git の履歴出力など規模に依存する出力を spawnSync で受けるスクリプトは明示的な maxBuffer と、error を結果に保持する fail-closed の停止メッセージを持つ。fixture テストでは再現しないため実リポジトリでの読み取り専用 smoke を検証に含める。
- **再発条件**: spawnSync の既定 maxBuffer のまま `git log --all --name-only` 等を出力するコマンドを扱う場合 (本リポジトリの履歴規模で 1MB 超過)。
- **予防策候補**: 採番スクリプト類の spawnSync 呼出しに maxBuffer の明示を規約化し、実リポジトリ smoke を採番スクリプトの検証項目に加える。
- **想定反映先**: `agentdev-decision-file-manager` skill (採番スクリプトのパターン)、`agentdev-quality-gates` skill (採番スクリプトの検証方法)
- **関連**: PR #4543 (HEAD 894a287d1)、Issue #4539、Epic #4536 (AG-008)、`src/common/skills/repo-agentdev-integrity/scripts/alloc-ir-number.ts`
- **タグ**: `#case-run` `#node` `#spawnSync` `#git`

---
