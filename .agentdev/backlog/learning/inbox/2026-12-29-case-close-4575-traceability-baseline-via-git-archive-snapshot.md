---
id: 2026-12-29-case-close-4575-traceability-baseline-via-git-archive-snapshot
created_at: 2026-12-29T08:38:00+09:00
source: case-close capture (Root Case #4575〔RU-0362〕Epic の最終 case-close。監督から「traceability の未達の行は要件定義時点 fcc3246b4 より増えていないことを確かめる」指示を受け、detached worktree を作らずに baseline 比較を行ったこと)
status: inbox
---

## 2026-12-29: traceability check の baseline 比較は git archive のスナップショットへ --root を向けることで detached worktree なしで行える。checker 本体は main 側から起動し、識別子集合の差分で比較する

- **問題事象**: Epic の最終 case-close で、traceability check の missing-implementation / missing-verification が要件定義時点 (fcc3246b4) より増えていないことの確認が必要になった。QG-4 reference の pre-existing fail の baseline 再現確認は detached worktree による比較を標準手順としているが、worktree を新規に作成すると依存パッケージ (node_modules) が未伝播で、重い検証を重ねず他の作業ツリーに触れないという監督指示にも反する副作用があった。
- **発生局面**: case-close (QG-4 の traceability check の横断 durable state 前提手順、baseline 比較)。
- **検知方法**: 監督指示の条件 (他の作業ツリー・他の工程の資材に触れない、重い検証を重ねない) と detached worktree 標準手順の副作用を突合したことで、worktree を作らない代替手順の必要性を認識。
- **根本原因**: traceability check の checker (`src/common/skills/agentdev-traceability/scripts/`) は import が node: 組み込みと相対参照のみで外部依存がなく、`--root` に指定したディレクトリ配下の正規成果物 (docs/・src/・traceability/) を読むだけで git リポジトリを要求しない。baseline の比較に必要なのは当該 commit の追跡ファイルのスナップショットのみであり、`.git` や node_modules は不要である。
- **自律対応内容**: `git archive --format=tar -o <tar> <baseline commit>` で tar を作り `.agentdev/tmp/<case>/` 配下の空ディレクトリへ展開し (tar 終了コード 0、REQ 文書 82 件・traceability/policy.yaml・src の実在を確認)、main 側の checker を `--root C:/.../<snapshot>` で起動して baseline の check 結果を取得した。main の結果 (pass 10 / fail 2 / missing-implementation 36 / missing-verification 27 / missing-design 0) と baseline (同数) の識別子集合を sorted 配列で比較し、added 0 / removed 0 / identical true を機械確認した。tar は展開後に削除した。重い検証 (bun test フル suite・typecheck) とは並行せず、checker 単独の実行として扱った。
- **ユーザー確認有無**: なし。
- **REQ・Decision・Design影響**: なし (QG-4 reference の「worktree root 起点で完全性が確定できない場合は main 側 root で check を再実行し... 時系列を確認してから完了阻止を判断する」前提手順の範囲内で、main 側 checker の `--root` 指定による読取系実行として実施)。
- **横展開観点**: 読取系 checker の baseline 比較 (traceability check・coverage・配布依存境界など git や node_modules に依存しない checker) は `git archive` のスナップショットで足りる。bun test のように cwd や node_modules に依存する検証の baseline 再現には適用できない (その場合は detached worktree 標準手順)。スナップショットは `.agentdev/tmp/` 配下 (gitignore 対象、traceability の走査除外ディレクトリ) に置くことで main の走査結果を汚染しない。
- **再発条件**: 過去 commit を baseline とした読取系 checker の再現確認が必要で、worktree の新規作成が副作用になる場合。
- **予防策候補**: QG-4 reference の baseline 再現確認に、読取系 checker に限る `git archive` スナップショットによる比較を補足手順として明記する。
- **想定反映先**: `agentdev-quality-gates` references `qg-4-final-acceptance.md` (traceability check の横断 durable state 前提手順)、`agentdev-git-worktree` references `worktree-stash-procedures.md` (baseline 比較手順)
- **関連**: Root Case #4575、commit fcc3246b4 / a8acd2c57、`src/common/skills/agentdev-traceability/scripts/README.md` (走査対象除外規定)
- **タグ**: `#case-close` `#traceability` `#baseline` `#ワークアラウンド`
