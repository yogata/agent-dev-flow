---
id: 2026-12-27-case-ready-4536-acceptance-report-stdout-capture-corrupts-json-evidence
created_at: 2026-12-27T15:33:42+09:00
source: case-ready capture (Root Case #4536〔RU-0358〕の case-ready。STEP-1 の受入検査の報告 JSON を PowerShell のリダイレクトで保存した対応と、保存後の証跡確認)
status: unreviewed
---

# case-ready の受入検査の報告 JSON を PowerShell のリダイレクトで保存すると、既知の cp932 再解釈により JSON として解析不能な証跡になる。script は報告を標準出力でしか出さない

- **課題**: `accept_definition_checks.ts`（phase acceptance-checks）は報告 JSON を標準出力へ出す。Windows の PowerShell でリダイレクト演算子によりファイルへ保存すると、埋め込んだゲート（check_integrity）の stdout がコンソールコードページ（cp932）で再解釈され、UTF-8 の多バイト列の末尾バイトが後続のエスケープのバックスラッシュ（`\n`）を取り込み、報告 JSON 自体が解析不能になった。日本語の部分は文字化けし、証跡の可読性と機械利用性が失われた。skill は「検査証跡を同じ検査実行から保存し、同一条件の再実行を行わない」とするため、証跡の破壊は再実行で埋められない（受入検査の対象 worktree は STEP-7 で削除される）。既知事象（`docs/knowledge/windows-powershell-bulk-io-corruption.md` の項3・項4、AGENTS.md の Windows 環境のファイル入出力規律）が case-ready の証跡保存経路で再発した。
- **期待する処分**: 次のいずれかを検討する。(a) script が報告 JSON を `--output` 等のファイルパスへ直接書き出し（node の writeFileSync、UTF-8）、標準出力経由の保存を必須にしない。(b) `scripts/README.md` の入出力の説明へ、報告の保存は node の execFileSync（encoding utf8）と writeFileSync（utf8）で行い、PowerShell のパイプ・リダイレクトで保存しない旨を明記する。
- **出典**: Root Case #4536（RU-0358）の case-ready STEP-1。`agentdev-workflow-case-ready` skill の `scripts/src/accept_definition_checks.ts` と `scripts/README.md`。
- **実証根拠**: 2026-12-27 の case-ready 実行。(1) `.agentdev/tmp/4536/acceptance-report.json`（73120 バイト、BOM なし）は `JSON.parse` が失敗する（`Expected double-quoted property name in JSON at position 3683`）。文字化けの標識（縺・繧・螳・譁・繝）は 72 か所。埋め込み stdout の一部は `# integrity-engine 螳溯｡後Ξ繝昴・繝・n\\n- 螳溯｡梧律譎・ 2026-12-27T05:50:58.176Z` であり、`\n` のバックスラッシュが失われている。(2) 同ファイルの ASCII の数値は正規表現で読み取れた（check_integrity は exitCode 0、OK 24・NG 0・Warning 0・Error 0、走査 1031。overlap は exitCode 0。traceability は exitCode 2）。(3) 同一セッションで `[Console]::OutputEncoding` を UTF-8 に設定した後の native command の日本語出力（git log・git show）は文字化けしなかった。`.agentdev/tmp/` は git 管理対象外のため証跡はローカルにのみ存在する。
