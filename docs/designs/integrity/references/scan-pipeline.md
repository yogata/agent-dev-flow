---
title: "候補抽出から決定までのパイプライン"
status: accepted
created: "2026-12-29"
updated: "2026-12-29"
---

<!-- 親: docs/designs/integrity/distribution-boundary.md から参照される詳細仕様（遅延読み込み）。 -->

# 候補抽出から決定までのパイプライン

走査契約: checker の走査判定は isDirectory() に加えて isSymbolicLink() を併用し、link profile (`.opencode/**`、`.agents/**` 配下) の junction (directory symlink) をディレクトリとして走査対象に含める。走査の意味論は次のとおりである。(1) junction 経由の走査は link projection の検査であり、参照先 source projection (src 側原本) との重複検出は link profile / source profile の区別表示により回避する。(2) junction 参照先の配布対象外ファイル (テスト・開発用 scripts 等) は link projection の検査対象外とする。(3) 循環参照防止のため走査済み実パスの追跡を行う。(4) source profile の列挙範囲は「配布テキスト成果物の対象モデル」節の領域表の原本の領域 (src/common/commands/agentdev/、src/common/skills/ の agentdev-*、src/common/tools/ の agentdev-*、src/common/guards/、src/opencode/plugins/ の agentdev-*、src/senpi/、src/codex/、src/antigravity/、公開入口の scripts/install.ps1 と scripts/consumer/ 配下の実行依存 3 ファイルと src/common/VERSION) とする。(5) link profile の列挙範囲は同節の領域表の配置先のうち本体リポジトリに存在するもの (.opencode/commands/agentdev/、.agents/skills/ の agentdev-*、.opencode/tools/ の agentdev-*、.opencode/plugins/ の agentdev-*、.agents/agentdev/common/ 配下の commands/agentdev、skills の agentdev-*、tools の agentdev-*、guards、.agents/agentdev/senpi/、.agents/agentdev/codex/、.agents/agentdev/antigravity/) とする。link profile は本体リポジトリの root を指定する場合に限る。導入先では junction の参照先は導入先の root の内側に解決されるが、その root 基準の相対パスが原本の領域に一致しないため checker の除外の判定が働かない。選択ごとの配置の検証は installer の check、dry-run、apply と検証エンジンの installed profile が担う。link profile で配置先の junction がない配置は走査しない。checker は選択を知らず、link profile の合格は配置の完全性を主張しない。(6) `--root` の指定と走査で得た実パスは、同じ規則で正規化してから比較する。両辺を実絶対パスへ解決し (junction を解決する)、区切りを統一する。大文字小文字の正規表記は解決によって揃うことを前提とせず、Windows では全ての成分の大文字小文字を区別せずに比較し、POSIX では区別する。root の表記 (絶対パス、任意の成分の大文字小文字の違い、末尾の区切り、相対パス、区切り文字) によって検査対象と結果が変わらない。junction の参照先が原本の領域に含まれるかの判定にも同じ比較を使う。(7) junction の参照先の実パスが root 直下の原本の領域に含まれない配置 (判定単位は link profile が列挙する配置先である領域表の配置先ごとの実パスとする。全体接続 (`.agents/agentdev/common/` の `src/common/` への junction) は、その配下の列挙対象の実パスで判定し、接続単位そのものは out-of-area-junction としない)、参照先が存在しないか読めない junction、走査中に読めないディレクトリ、source profile で領域表の検査対象の行の原本の領域にファイルがない場合は、検査を正当に実行できない条件として adapter-failure として報告する (「最終 gate の契約」節)。

検出パイプラインは次の 4 段階で構成する。
各段階で副作用を発生させない。

1. 候補抽出: 配布テキスト成果物から依存候補を抽出する。
2. 解決: 候補を consumer 環境の仮定で解決試行する。
3. 分類: 解決結果に基づき consumer-resolvable、generic-or-template、producer-internal、unclassified のいずれかへ分類する。
4. 決定: 分類結果に基づき gate 合格または gate-not-passed を決定する。
