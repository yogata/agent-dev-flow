---
id: 2026-12-06-capture-evidence-tmp-path-dangling-after-case-close-cleanup
created_at: 2026-12-06T00:49:30+09:00
source: case-close capture (Root Case #4377 の STEP-6-6 の掃除、2026-12-06)
status: unreviewed
---

# Capture で inbox へ回収したエントリが一時領域の証跡パスを引用していると、case-close の tmp 掃除で証跡を参照できなくなる

- **問題事象**: PR #4379 本文の「Findings / Capture候補」から回収した inbox エントリ 4 件 (intake 1 件、learning 3 件) が、実証根拠や関連として `.agentdev/tmp/4377/` 配下のローカル証跡のパスを引用していた。case-close の STEP-6-6 で当該 Case の tmp を掃除したため、これらのパスは参照できなくなった。intake `2026-12-05-case-close-preexisting-broken-links-docs-designs-51.md` は「一覧は .agentdev/tmp/4377/work/verify-result.md」としており、壊れた相対リンク 51 件の一覧はローカル証跡にしかなかった
- **発生局面**: case-close (Root Case #4377、STEP-6-6)
- **検知方法**: 掃除後に `.agentdev/backlog/` を `.agentdev/tmp/4377` で検索し、引用されているパスの実在を確認した
- **根本原因**: case-run は PR 本文の Capture候補にローカル証跡のパスを書き、case-close の Capture はそれを inbox へ転記する。Capture に証跡を GitHub 側へ転記する規則がなく、STEP-6-6 の掃除にも inbox からの参照の確認がない。掃除の判断時に inbox エントリによる参照を確認していなかった
- **自律対応内容**: 一覧を失った intake 1 件の実証根拠に、証跡が削除されたことと再抽出が必要なことを追記した。learning 3 件は本文に事象の記述があり、変更していない
- **ユーザー確認有無**: なし
- **Decision/REQ/spec影響**: なし
- **横展開観点**: Case ごとに同じことが起きる。`docs/designs/workflows/context-budget-execution.md` は、回収後も判定を理解できる必要な証拠を Issue・PR に保持することを求めている。Capture候補に一覧などの証跡が必要な場合は PR 本文へ転記してから書く
- **再発条件**: PR 本文の Capture候補が `.agentdev/tmp/` 配下のパスを実証根拠として挙げ、case-close が当該 Case の tmp を掃除する場合
- **予防策候補**: (1) case-run の PR 本文の Capture候補に、後続で必要な証跡 (一覧など) を本文へ転記する規則を加える。(2) case-close の STEP-6-6 に、掃除の前に inbox から `.agentdev/tmp/<Case>/` への参照を検索する手順を加える
- **想定反映先**: agentdev-workflow-case-run (PR 本文の Capture候補の記述規律)、agentdev-workflow-case-close (STEP-6-4 と STEP-6-6)
- **関連**: Root Case #4377、PR #4379、PR #4380、learning `2026-12-05-case-ready-issue-body-reemission-cjk-corruption.md` (参照されなくなった learning 3 件のうちの 1 件)
- **タグ**: `#case-close` `#case-run` `#capture` `#tmp-cleanup`
