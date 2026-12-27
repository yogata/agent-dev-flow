---
id: 2026-12-27-case-run-4539-alloc-decision-number-spawnsync-maxbuffer-enobufs
created_at: 2026-12-27T17:40:00+09:00
source: case-close capture (Issue #4539〔Epic #4536 / RU-0358 Wave 1〕の case-run。PR #4543 本文の Findings / Capture候補 の intake から回収)
status: unreviewed
---

# agentdev-decision-file-manager の alloc-decision-number.ts が spawnSync 既定 maxBuffer (1MB) のままである

- **課題**: `src/common/skills/agentdev-decision-file-manager/scripts/alloc-decision-number.ts` は、Issue #4539 で新設した `alloc-ir-number.ts` と同一の spawnSync 呼出し形を持ち、spawnSync の既定 maxBuffer (1MB) を明示的に引き上げていない。実リポジトリで `git log --all --name-only` の出力が 1MB を超えると ENOBUFS で採番が停止する可能性がある (本リポジトリでは IR 履歴走査で 1,048,706 文字を実測。PR #4543 では maxBuffer 256MB・超過時 fail-closed 停止の修正を alloc-ir-number.ts に適用済み)。複製元の alloc-decision-number.ts は Issue #4539 の変更対象外のため未対応のまま残っている。
- **期待する処分**: alloc-decision-number.ts への同様の maxBuffer 明示とエラー原因保持の適用候補。変更は正規経路 (要件化) での判断対象であり、本 item は差分の列挙のみを行う。
- **出典**: PR #4543 本文 `## Findings / Capture候補` の intake (実行担当 DEL-4539-1 記載)。Issue #4539、Epic #4536 (AG-008)。
- **実証根拠**: PR #4543 (HEAD 894a287d1) の分離コミット 894a287d1 で alloc-ir-number.ts は maxBuffer 256MB・履歴取得失敗時の error 保持を実装。修正前に実リポジトリ smoke で ENOBUFS (status null・stderr 空) を観測し、修正後に `{ ok: true, allocated: "IR-079", max: "78" }` を観測した旨が PR 本文に記載されている。
