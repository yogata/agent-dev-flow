---
id: 2026-11-30-design-finalize-candidates-pr-4282
created_at: 2026-11-30T09:01:00+09:00
source: case-close capture (Epic #4244 Wave-2 #4251/#4252/#4257 の case-close、PR #4283/#4282/#4281/#4284。PR #4282 本文「Design確定候補」、Issue #4252 検証証拠コメント 7264471916 の Design 棚卸し)
status: unreviewed
---

# PR #4282 本文の Design 確定候補 4 件 (採否は req-define と phase-artifacts-update の正規経路)

- **課題**: PR #4282 本文に Design 確定候補 4 件が未保存のまま記録されている。case-close の Design 棚卸しでは「Design 確定候補は未保存で、採否は req-define と phase-artifacts-update の正規経路で判断する」と記録された。候補の原文は PR 本文:
  1. 「検査対象の除外領域」の原本側 tests/ の免除範囲: canonical-tree の tests/ 配下 (src/common/**/tests/ と src/opencode/**/tests/ の両方) に統一し、除外判定は 3 projection 共通で共通原本パス基準に行う。link projection では各列挙エントリを canonical 実パス (junction 参照先) に解決してから判定
  2. 依存生成成果物 (vendor/、導入時生成の engine bundle と kuromoji 辞書) を配布境界走査の除外対象に追加 (node_modules と対)
  3. Stage A の配布集合突合: expected (canonical 配布 manifest) と actual (runner が処理した配布集合) の 2 経路突合で欠落・余分な配置・内容不一致を個別検出し、終了コード 2 (missing/extra) と 3 (digest) に対応付け
  4. 長行拒否: スキャン予算超過行は分類前に拒否 (long-line category、gate-not-passed)
- **期待する処分**: req-define と phase-artifacts-update の正規経路での採否判断 (candidates の昇格判断は本 capture では行わない)
- **出典**: PR #4282 本文「Design確定候補」(「<!-- 【任意】 -->」節)、Issue #4252 検証証拠コメント 7264471916 (Design の棚卸し)
- **実証根拠**: 候補 1 は DEL-4252-4 で実装をこの規定に整合させた経緯の記録。候補 2〜4 は対論型レビューで決定した実装方針の記録
