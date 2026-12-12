---
id: 2026-12-13-epic-4440-designs-inline-code-paths-not-existing
created_at: 2026-12-13T06:48:00+09:00
source: case-close capture (Epic #4440 の最終受入。要件定義時点の分離候補 (AG-012)。Issue #4440)
status: unreviewed
---

# Design 文書のインラインコード内に実在しないパスらしき文字列が 25 箇所ある (旧名を含まないもの。棚卸し要)

- **課題**: docs/designs 配下の Design 文書のインラインコード内に、リポジトリに実在しないパスらしき文字列が残る。Epic #4440 の相対リンクの定義 (REQ-127-001、AG-002) はコードブロックとインラインコードを検査対象外とし、旧名を含まない実在しないパスは本変更の対象外だった
- **期待する処分**: 実在しないパスを棚卸しし、現行の所在へ付け替えるか、説明だけを残す。基準ディレクトリが異なる相対パス、実行時に生成されるファイルへの参照、プレースホルダーは誤検出として除外する
- **出典**: 要件ドラフト (commit c43eb70ee の `.agentdev/drafts/req-draft-docs-designs-structure-normalization.md`) AG-012、Epic #4440 本文「対象外」、Issue #4440 の case-close の Capture
- **実証根拠**: HEAD `83fbefd4b` で一回限りの計測を実施した。規則: docs/designs 配下の .md 186 ファイルについて、コードブロック内の行とコードブロック外のインラインコードから、docs/ src/ scripts/ traceability/ .agentdev/ .opencode/ .agents/ 等で始まり既知の拡張子で終わる具体パスを抽出し、大文字小文字を区別して実在を確認した。抽出 201 箇所のうち実在しないものは 25 箇所 (ファイルとパスの組は 23、18 ファイル)。すべてインラインコード内で、コードブロック内は 0 箇所、旧名を含むものは 0 箇所。内訳の例: `scripts/rules/rules.test.ts` が 10 箇所・9 ファイル (integrity/rules 配下の IR 文書。検証エンジンの scripts ディレクトリ基準の相対パスの可能性)、`.agentdev/backlog/inspect/promoted/auto-promote-log.md` が 2 箇所 (disposition-stage.md。実行時に生成されるファイル)、`docs/requirements/REQ-NNN.md` (IR-071。プレースホルダー)、`.opencode/skills/agentdev-req-file-manager/templates/doc_requirement.md` (req-analysis.md L118)、`docs/designs/skills/agentdev-gh-cli.md` (custom-tool-contracts.md L134)、`.opencode/skills/repo-agentdev-integrity/scripts/lib/distribution-boundary.ts` と `.opencode/plugins/distribution-boundary-guard.ts` (distribution-boundary.md L157-L158)。多いファイルは IR-044 (4 箇所)、disposition-stage.md、distribution-boundary.md、IR-063、IR-071 (各 2 箇所)。ディレクトリへの参照、バックスラッシュ区切りのパス、拡張子なしのパスは計測対象外
- **関連**: REQ-127-001、Issue #4440、既存 intake item `2026-12-05-case-close-reference-relative-link-full-audit.md`
