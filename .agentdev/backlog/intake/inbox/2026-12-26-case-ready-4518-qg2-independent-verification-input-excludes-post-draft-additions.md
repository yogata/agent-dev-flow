---
id: 2026-12-26-case-ready-4518-qg2-independent-verification-input-excludes-post-draft-additions
created_at: 2026-12-26T06:36:00+09:00
source: case-ready capture (Root Case #4518〔RU-0356〕の case-ready。STEP-6 の QG-2 独立検証の委譲結果と親の判断から)
status: unreviewed
---

# QG-2 独立検証の入力が draft と Issue 本文の 2 点に限定されるため、draft 保存後に追加された完了条件の位置づけが決まらない

- **課題**: QG-2 独立検証の委譲入力は「最新の合意済み draft (削除前)」と「作成済み Epic・子 Issue 本文の読み戻し結果」の 2 点に限定される。draft の保存後に case-open の起票時で監督指示により追加された完了条件 (Root Case #4518 では「検査に渡すパスを変えても挙動が同じであること」) は、draft にはない完了条件として独立検証に検出される。委譲先は「欠落・縮小・反転・対象外項目の持ち込みのいずれでもないが、合意原本の外の根拠に依存する」と報告し、妥当性の判定を親に委ねた。この類型 (原本の外で合意された追加) をどう突合し、どこに根拠を残すかの規定が case-ready の手順にない。
- **期待する処分**: 次のいずれかを case-ready の STEP-6 で決める。(1) draft 保存後に追加された合意条件は、出典 (監督指示の日付と記録場所) を QG-2 判定の記録へ残すことで受理する、(2) 委譲入力に追加条件の出典を含めてよいようにする、(3) draft へ追加条件を反映してから case-open を起票する運用にする。選択は backlog-review に委ねる。
- **出典**: `src/common/skills/agentdev-quality-gates/references/qg-2-acceptance-criteria-coverage.md` の「委譲接続点」節、`src/common/skills/agentdev-workflow-case-ready/references/readiness-and-cleanup.md` の STEP-6「Epic の子 Issue 分割時のみの QG-2 独立検証委譲」節。
- **実証根拠**: Root Case #4518 の case-ready (2026-12-26)。独立検証の返却は status pass で、候補の 1 件 (E-3) がこの類型だった。親は、追加条件の出典が case-open 起票時の Root Case 本文 (更新前。sha256 の先頭 12 桁は 7e1e555365e9) に記録された 2026-12-26 の監督指示であることを確認し、厳格化 (縮小ではない) として受理した。
