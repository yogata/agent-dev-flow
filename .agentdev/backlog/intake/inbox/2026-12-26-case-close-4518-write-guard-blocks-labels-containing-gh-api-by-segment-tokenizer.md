---
id: 2026-12-26-case-close-4518-write-guard-blocks-labels-containing-gh-api-by-segment-tokenizer
created_at: 2026-12-26T14:35:00+09:00
source: case-close capture (Root Case #4518〔RU-0356、Epic〕の case-close。GitHub の読取経路と write guard の挙動の確認から)
status: unreviewed
---

# agentdev-gh-write-guard は行を `;`、`|`、`&` で分割してから `gh api` を含むセグメントを引用符解析するため、gh を実行しないコマンドでも `gh api` という文字列が残れば `gh api ambiguous` で block される

- **課題**: gh write guard の判定器 (`detectGhWriteCommand`) は、行を複合シェル構文 (`&&`、`||`、`;`、`|`、単発 `&`) で分割し、`\bgh\s+api\b` に当たるセグメントについて `gh api` より後ろの文字列を引用符解析する。分割は引用符の内側も区切るため、`gh api` のあとに閉じ引用符だけが残るセグメント (例: ラベルの文字列 `"--- test expectations for plain gh api"`) や、`gh api` を含む検索パターンの引用符が閉じないセグメントは「引用符が閉じていない」として rule `gh api ambiguous` で block される。block されたコマンドは gh を実行していない (git log、ファイル属性の表示、試験ファイルの文字列検索のみ)。一方、現行の判定器で method 未指定の単独の `gh api <path>` (`--jq` 付き、PowerShell の複合行を含む) を評価すると allow になった。`docs/knowledge/gh-write-guard-and-api-alternatives.md` は「method 未指定の gh api 呼び出しを、読み取り用途であってもブロックする」と記載しており、現行の実装の挙動 (単独の method 未指定は許容、引用符解析による over-block で拒否) と対応がとれていない。
- **期待する処分**: (1) `gh` をコマンド語として含むセグメントだけを解析する、分割の前に引用符を考慮するなど、ラベルや検索パターン中の `gh api` による over-block を減らすことの要否 (README は over-block を許容する方針)。最少限、コマンドのラベルや検索パターンに `gh api` という文字列を書かない運用を knowledge に記載するか否か。(2) knowledge の記述を現行の実装の挙動に合わせて更新するか否か。稼働中の plugin が起動時の読み込みのままである場合は現行の実装と挙動が異なる可能性があり、確認していない。
- **出典**: Root Case #4518 の case-close (2026-12-26)。write guard の挙動を確認するための読み取り専用のコマンドの block と、判定器の直接評価。
- **実証根拠**: `src/common/guards/gh-write/gh-command-detector.ts` の 84〜85 行 (`GH_API_COMMAND_RE` と `GH_API_SEGMENT_SPLIT_RE`)、126〜145 行 (`classifyGhApiArgs`。method 未指定かつ field 入力なしは read)、160〜191 行 (`tokenizeSegmentArgs`。閉じられていない引用符は unterminated)、197〜211 行 (`detectGhApiBoundary`。unterminated は rule `gh api ambiguous` で block)。`src/opencode/plugins/agentdev-gh-write-guard/plugin.ts` の 98〜109 行 (フックは判定器の block を GuardBlockError に変換する)。2026-12-26 14:30 JST 頃の bash ツールの実行が `rule=gh api ambiguous command="--- test expectations for plain gh api"` で block され、コマンド全体が実行されなかったこと (副作用なし)。判定器を直接呼んだ評価 (2026-12-26 14:29 JST、main 466ef987a): `gh api repos/<owner>/<repo>/issues/4518`、`--jq` 付き、`--method GET` 付き、PowerShell の複合行 (`$raw = gh api ...; $j = $raw | ConvertFrom-Json; ...`)、`gh issue view 4518 --json state,stateReason,closedAt` はいずれも allow。`docs/knowledge/gh-write-guard-and-api-alternatives.md` の 11 行。同日の close 後に Issue の状態を読み取るために `gh api` を実行しようとしたコマンドも同じ rule で block されたが、block の判定対象になったセグメントは記録していない。
