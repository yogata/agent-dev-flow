---
id: 2026-12-24-case-close-4490-agentdev-gh-operation-count-20-stale-in-design-and-test-comment
created_at: 2026-12-24T15:26:45+09:00
source: case-close capture (Root Case #4490〔RU-0353〕の case-close。完了条件 3 の照合のための配布対象と Design の走査で検出)
status: unreviewed
---

# agentdev_gh の操作数「20操作」の記載が Design とテストの注釈の 2 箇所に残存している

- **課題**: agentdev_gh の操作カタログの現行は 22 操作で、Root Case #4490 で加わった `pr_close` と `pr_list` を含む（`src/common/tools/agentdev-gh/README.md` 31 行「22操作カタログ」、`src/common/tools/agentdev-gh/local/README.md`「contracts.ts の22操作」）。一方で次の 2 箇所は旧操作数の「20操作」のまま残っている。(1) `docs/designs/foundations/multi-host-canonical-model.md` 56 行「Custom Tool 操作契約（GhRunner 型、operation-catalog.ts の20操作）」。(2) `src/common/tools/agentdev-gh/tests/operation-catalog.test.ts` 5 行の注釈「原本テーブル自体の20操作完全列挙固定は contracts.test.ts」。2 箇所ともコードの動作には影響しない（Design の記述とテストの注釈）。影響は、Design と README の操作数が食い違い、読み手が Design から操作の境界を読むときに現行の操作数を誤ること。2 箇所は Root Case #4490 の Design 変更の対象外で、同 Case の完了条件には影響しない
- **期待する処分**: 修正対象の候補は、2 箇所の操作数を現行の 22 操作へ更新するか、操作数を本文に書かず `operation-catalog.ts` と README を参照する形へ変更すること。選択は intake pipeline の判断対象であり、本 item は候補の列挙のみを行う
- **出典**: `docs/designs/foundations/multi-host-canonical-model.md` 56 行、`src/common/tools/agentdev-gh/tests/operation-catalog.test.ts` 5 行、`src/common/tools/agentdev-gh/README.md` 31 行。Root Case #4490（RU-0353）の case-close
- **実証根拠**: baseline main 66182dd47c566e88a9d7bc6cb695c26dcd3bae8d（2026-12-24、ローカルの main = origin/main）。`docs/designs/foundations` と `src/common/tools/agentdev-gh` 配下を「20操作」で検索し、上記の 2 箇所だけが一致した。`src/common/tools/agentdev-gh/README.md` 31 行は「22操作カタログ」と記す
