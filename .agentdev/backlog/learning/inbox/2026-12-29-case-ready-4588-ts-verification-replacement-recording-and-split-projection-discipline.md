---
id: 2026-12-29-case-ready-4588-ts-verification-replacement-recording-and-split-projection-discipline
created_at: 2026-12-29T15:45:00+09:00
source: case-ready capture (Epic #4588〔RU-0363〕の case-ready STEP-6 で、QG-2 独立検証（読取専用サブエージェント）がドラフト TS-007 の検証方法の読替えと、TS を 4 子へ分割展開した際の前提の複製・合格条件の厳しさの不揃いを検出し、監督判断の記録と本文修正で解消したこと)
status: inbox
---

## 2026-12-29: ドラフト TS の検証方法を前提実測に合わせて読み替える場合は読替えの内容と監督決定の有無を Epic へ明記し、TS を複数子へ分割展開する際は文書群固有の前提を複製せず Epic と子で合格条件の厳しさを揃える

- **問題事象**: ドラフト TS-007 の検証方法「分離で移動した節名を git grep し、docs/designs 配下に残存する参照が 0 件であることを確認する」は、case-open で観測した節名言及 6 箇所が残存するため字義どおりは到達不能であった。case-ready は Issue 群で「4 親へのアンカー付きリンク 0 件 + docs/designs 配下の相対リンク解決」へ読み替えたが、その読替えを TS-007 の投影として明示的に記録せず、Epic の引継ぎ事項と intake にのみ根拠を残したため、監督決定である旨が Issue 本文から読み取れなかった。あわせて、TS-007 を Wave 2 の 4 子へ共通文言で展開した際に、#4598 担当の sidecar 確認が #4596 に複製され、traceability check の合格条件が Epic（新規 0 件）と子（完全一致・解消 0 件）で厳しさが分かれた。
- **発生局面**: case-ready STEP-4/5（Epic と子 Issue 本文の展開）→ STEP-6（QG-2 独立検証）。
- **検知方法**: QG-2 判定に先立つ読取専用サブエージェントの独立検証（観点 1 必須受け入れ義務の欠落・縮小・反転、観点 2 対象範囲の狭め込み、観点 3 完了条件の到達可能性・前提矛盾）が reduction 1 件と scope_narrowing 1 件（同根。warn⇔fail の分岐）、軽微 2 件、改善候補 1 件を検出した。
- **根本原因**: (1) ドラフトの test_strategy が前提実測の結果に合わなくなった時点の読替えを、「後続への引継ぎ事項」の記載で代用し、test_strategy からの読替えとして独立に記録しなかった。(2) 複数子へ同じ TS を分割展開する際に、文書群固有の前提を共通テンプレートに入れたまま全子へ展開した。(3) 同じ検査の合格条件を Epic と子で別々に作り、突合しなかった。
- **自律対応内容**: (1) 監督へ質問し、読替えを承認する監督決定を取得した（RU-0363 の範囲は RU 指名の 5 ファイルと後回しの INDEX.md に限り、本 Case は親のパスと見出し文言を保って分離するため TS-007 の検証方法は REQ-128-005 の機械基準であると読み替える。言及の言い換えは未達）。Epic 本文の「実行構成」（要件ドラフトの test_strategy からの読替え（監督決定））、「後払いされる対応作成義務」（箇所のファイルと行を列挙）、「後続への引継ぎ事項」と、Wave 2 の 4 子の完了条件へ読替えの内容と監督決定を記録した。(2) #4596 から #4598 担当の sidecar 確認を除去した。(3) 4 子の traceability check の合格条件を Epic と同じ「基準点にない識別子が 0 件。解消は由来を記録して不合格に数えない」へ揃えた。(4) #4590 の TS-002 へ case-auto.md の差分範囲の機械確認（numstat 2 / 2）を追加した。
- **ユーザー確認有無**: あり（監督が読替えを承認し、監督決定として記録するよう指示）。
- **REQ・Decision・Design影響**: なし（Issue 本文の記録規律であり、正規成果物の変更はない）。
- **横展開観点**: ドラフトの test_strategy を case-ready で読み替えるすべての Case。読替えは (a) どの TS の検証方法・合格条件・反例条件を読み替えたか、(b) 理由、(c) 監督決定の有無、(d) 未達として残す箇所の一覧を Epic の実行構成へ独立の段落として書き、子の完了条件へ同じ文言を入れる。TS を複数子へ分割する場合は文書群固有の前提を子ごとに組み立て、Epic と子で同じ検査の合格条件を突合してから投稿する。独立検証は読み替えの記録漏れを検出する有効な手段であった。
- **再発条件**: ドラフト作成後に前提実測で TS の検証方法が到達不能と判明し、Issue 本文で別の検証方法に置き換える場合。置き換えを引継ぎ事項や intake のみで記録する場合。TS を共通テンプレートで複数子へ展開する場合。
- **予防策候補**: (1) case-ready の Epic 本文へ「test_strategy からの読替え」節をテンプレート化し、読替え 0 件でも「読替えなし」と明記する。(2) TS の分割展開を機械組立にする（文書群固有の前提を子ごとに注入する）。(3) Epic と子で同じ検査の合格条件を grep で突合する前置確認を case-ready の手順へ入れる。
- **想定反映先**: `agentdev-workflow-case-ready` SKILL.md STEP-4（test strategy への反映）・STEP-5（子 Issue 本文）、references `readiness-and-cleanup.md` STEP-6 節、`agentdev-workflow-templates` templates `case-ready/root-case.md`。
- **関連**: Epic #4588、子 #4590〜#4599、QG-2 判定記録コメント（8176994347）、intake `2026-12-29-case-open-4588-references-split-moved-section-name-references-location.md`、learning `2026-12-29-case-ready-4588-epic-body-child-label-precheck-and-readback-raw-byte-compare.md`。
- **タグ**: `#case-ready` `#qg-2` `#test-strategy` `#epic` `#independent-verification`
