---
id: 2026-11-30-old-layout-refs-install-selfsync-docs
created_at: 2026-11-30T14:55:00+09:00
source: case-close capture (Epic #4244 Wave-3 #4253/#4254/#4268 の case-close、PR #4286/#4287/#4285。PR #4286 本文 stale-reference 節、PR #4287 本文 integration 節)
status: unreviewed
---

# 旧配置の説明・検出の言及が scripts/install.ps1・scripts/self-sync.ps1 と docs/guides 2 件に残存 (PR #4286/#4287 で維持)

- **課題**: PR #4286 の stale-reference に記録のとおり、編集しなかった領域の旧パス参照が残存している。(1) scripts/install.ps1 (42、224 行) と scripts/self-sync.ps1 (38 行) の旧配置の説明・検出メッセージ (兄弟 #4254 の変更対象予定だったが PR #4287 も drift 検知のホスト別化を実施したうえで「旧配置の説明・検出の言及は維持」として未処理)。(2) docs/guides/consumer-project-setup.md と docs/guides/multi-host-operations.md の「旧配置を作成しない」契約の説明 (現行契約の記述として意図的に残すと PR #4286 で判定済み)
- **期待する処分**: (1) install.ps1・self-sync.ps1 の旧配置説明・検出メッセージの是正要否の判断、(2) docs/guides 2 件は意図的残存の記録として維持 (是正不要の可能性)
- **出典**: PR #4286 本文 stale-reference 節 (行番号付き一覧)、PR #4287 本文 integration 節 (scripts/install.ps1・self-sync.ps1 は兄弟が変更しておらず旧配置の言及は維持)
- **実証根拠**: PR #4286 本文の stale-reference 一覧。PR #4287 実装内容で install.ps1/self-sync.ps1 はホスト別 drift 検知を追加したが旧配置の言及は維持。計測 baseline: 2026-11-30、PR #4286/#4287 merge 後 main
- **関連**: 2026-11-30-opencode-skills-path-reference-follow-up.md (Wave-2 由来のパス参照追随)、2026-11-30-host-root-copy-projection-stale-imports.md (copy 投影側の旧配置 import)
