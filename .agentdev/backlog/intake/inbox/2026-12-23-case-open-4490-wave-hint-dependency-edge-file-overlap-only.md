---
id: 2026-12-23-case-open-4490-wave-hint-dependency-edge-file-overlap-only
created_at: 2026-12-23T23:55:59+09:00
source: case-open capture (Root Case #4490〔RU-0353〕の case-open。draft の case_open_hints と execution-unit-construction.md の依存エッジ規定の突合で検出)
status: unreviewed
---

# draft の case_open_hints に根拠がファイル重複のみの依存辺がある

- **課題**: draft `.agentdev/drafts/req-draft-agentdev-gh-body-file-sha256-and-catalog-expansion.md`（RU-0353）の `case_open_hints` で、U2 の `depends_on: ["U1"]` の唯一の根拠がファイル重複である（wave hint に「U1 と U2 は操作の原本テーブル、契約型、公開スキーマを同じ変更で触れるため並列に置かない。」と明示）。一方 `docs/designs/workflows/references/execution-unit-construction.md` は依存エッジを必須依存のみと定め、ファイル重複は依存ヒント（実行・統合時の競合リスク信号）であり Wave 構成判断へ接続する信号ではないと定める。U2 の操作（pr_close、pr_list、pr_read の CI 検査結果）は本文入力を取らず、U1 の成果を必要としない。影響は、構成規則と矛盾する hint が case-open に依存グラフの再導出を強いることで、hint に従う消費者は不要な直列化をする。今回の case-open は構造を再導出した（辺 U3→U1、U3→U2、U4→U1。Wave 1 = U1・U2、Wave 2 = U3・U4。ファイル重複は競合リスク情報として記録）。AG-010 が実行単位の分解は case-open が決定し draft は参考情報と定めるため、処理が block されることはなかった。
- **期待する処分**: 修正対象の候補は、req-define 側の `case_open_hints` 向けガイダンス（`depends_on` は必須依存のみを出し、ファイル重複は競合 hint として表現する）または execution-unit-construction.md への明示的な注記の追加。選択は intake pipeline と req-define の判断対象であり、本 item は候補の列挙のみを行う。
- **出典**: draft `.agentdev/drafts/req-draft-agentdev-gh-body-file-sha256-and-catalog-expansion.md` の `case_open_hints` ブロック（1025-1059 行）。Root Case #4490（RU-0353）の case-open。
- **実証根拠**: baseline main a3eb9583a31773ee6493ef1184cb3d2eaeb786f0（2026-12-23）。draft 1042 行に U2 の `depends_on: ["U1"]`、1058 行に wave hint 文言「U1 と U2 は操作の原本テーブル、契約型、公開スキーマを同じ変更で触れるため並列に置かない。」。`docs/designs/workflows/references/execution-unit-construction.md` 23 行「エッジには**必須依存のみ**を含める」、36-41 行に依存ヒント（1. 変更ファイル重複、2. 同一ファイル行近接）は競合リスク信号であり Wave 構成判断に接続する信号ではない旨、41 行に「ファイル重複のみを理由とした Wave 分離は行わず」。draft 80 行〔AG-010〕に「実行単位の分解は case-open が決定し、この draft は分解の参考情報を示す」。関連: RU-0359 は case_open_hints の整合検査不在（Root Case #4467 由来）を同一主題の関連 item として含む。
