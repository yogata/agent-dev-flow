---
draft_type: req_draft
topic_slug: autogen-removal
status: draft
created_at: "2026-12-15T15:10:32+09:00"
---


# draft-data

```yaml
work_type: maintenance
scale: large
summary: |
  索引類自動生成機構（AUTOGEN ブロックの生成、鮮度検出、索引整合規則 IR-004 と IR-061）とその生成物を、稼働コード・設定・試験・現行文書から完全に除去する。新規 REQ-129 が到達状態を 7 行で定める。既存 REQ は、索引類自動生成に固有の要件行 7 件の取り取消し（REQ-010-011、REQ-010-059、REQ-059-002、REQ-059-003、REQ-061-037、REQ-117-011、REQ-123-004）と、4 行の言い換え（REQ-010-078、REQ-059-005、REQ-123-005、REQ-125-011）と、適用範囲と冒頭の宣言の整理を受ける。承認済み Decision 6 件（DEC-072、DEC-065、DEC-039、DEC-082、DEC-062、DEC-066）は、上位の契約によって無効となった条項の整理として同一 Decision 内で改訂し、新規 Decision は作成しない。取り消し行の参照残存の解消、トレーサビリティポリシーと sidecar の取り消し行の登録の除去、欠番の記録、REQ-129 行の検証の任意登録は Definition 変更に含める。実装（コード・試験・Design・設定・投影の除去と残存機能の保全、削除により宣言を失う行の任意登録、最終検証）は Definition PR の merge 後に単一の実装 PR で完了する。履歴記録領域（docs/reports/、.agentdev/backlog/）は対象外とする。本合意に含まれる既存の正規成果物への重要変更は、ドラフト保存より先に利用者へ事前通知した。承認済み Decision 6 件の直接改訂は、対論型レビューの後に利用者が明示的に承認した。
auto_gate:
  auto_ready: true
  unresolved_questions: []
  unresolved_conflicts: []
  out_of_repo_operations: []
  stop_reasons: []
agreed_items:
  - id: AG-001
    content: |
      索引類自動生成機構とその付属資産が、配布原本（src/ 配下）、投影（.opencode/ 配下）、設定、試験のいずれにも存在しない状態を到達状態とする。除去対象は次のとおりであり、実測の全文検索で列挙に漏れた資産を検出した場合は同じ基準で除去する。
      (1) 検証エンジン（src/common/skills/repo-agentdev-integrity/）。索引生成スクリプトの本体と分割モジュール（scripts/generate_indexes.ts、scripts/generate_indexes/ 配下）、AUTOGEN ブロック鮮度検出スクリプト（scripts/check_autogen_freshness.ts）、索引整合規則の実装と規則文書（rules/ir-004.ts、rules/ir-061.ts、docs/designs/integrity/rules/IR-004-req-index-actual-consistency.md、docs/designs/integrity/rules/IR-061-index-generation-consistency.md）、これらの試験（generate_indexes に係る test.ts と check_autogen_freshness.test.ts。ただし AG-004 (3) で移設する検証を除く）、scripts/tsconfig.json の対象エントリ、AUTOGEN 行マスクの lib 関数（buildAutogenLineMask）とその呼び出し、rules/index.ts の登録（登録数は 22 から 20 になる）と登録を説明するコメント、SKILL.md の該当記述、data/skill-projection-manifest.yaml の自動生成を前提とするヘッダ記述。
      (2) 配布スキルが持つ索引再生成 gate と鮮度検査の参照。agentdev-artifact-validation（既知の索引生成 gate 仕様、AUTOGEN 行マスク、書込み時引用識別子実在検証の AUTOGEN ブロック除外、エントリ存在確認のコメント、SKILL.md の AUTOGEN ブロック除外規則、該当する試験）、agentdev-workflow-case-open（Definition PR 準備 script の索引再生成 gate の入力欄・検証・実行、再生成の要否の入力欄 requiresIndexRegeneration、計測日収束 step、手順契約の references、該当する試験）、agentdev-workflow-case-ready（受入検査の索引再生成 gate 関連の入力欄と検査、autogen-regeneration-diff step、SKILL.md と references と scripts/package.json の説明、該当する試験）、agentdev-workflow-case-close（機械工程 script の AUTOGEN 再生成 step と計測日についての例外、scripts/README.md、references、該当する試験）、agentdev-workflow-case-run（SKILL.md、references/delegation-and-result.md の再生成 gate の記述）、agentdev-decision-file-manager（readme-views-and-checklist.md、related-reqs-management.md の索引類自動生成と未宣言検出の記述）、agentdev-quality-gates（case-run-pre-delegation-staleness-check.md の再生成前置）、agentdev-workflow-req-define（steps-requirement-development.md の影響マップの記述）、および case-open・case-ready・case-close の lib/gate-execution.ts による gate 実行体への転送。
      (3) 設定・導入・自己検証。.agentdev/extensions/skills/agentdev-workflow-case-close.yaml の索引類自動生成に関連する context 参照と step 定義、scripts/git-hooks/pre-push の索引鮮度検査 step（push 前検証は全量整合性検査と検証エンジンのテストスイート実行の 2 段になる）、.opencode/commands/repo/docs-check.md の鮮度検査と生成スクリプトの記述、scripts/install.ps1 の索引再生成に関するプローブ、scripts/self 配下の case-gate 共有 lib の特性試験資産のうち索引再生成 gate に関連する部分（scripts/self/case-gate-shared-lib-b1-1/ の characterization-lib.ts、gate-entry-probes.ts、characterization.test.ts、golden/characterization.json）。
      (4) 文書。AGENTS.md の機械強制の記述のうち索引鮮度チェック、README-INSTALL.md の push 前検証の説明のうち索引鮮度チェック、docs/guides/consumer-project-setup.md の Bun 前提スクリプトの列挙のうち削除する 2 つのスクリプト。
      除去にあたって、後方互換のための代替経路、移行の補助、無効化のみの残骸を残さない。docs/reports/ と .agentdev/backlog/ の履歴記録は対象外とし、変更しない。
  - id: AG-002
    content: |
      索引類自動生成の生成物と、生成物を保持していた文書を、次の末期状態にする。AUTOGEN ブロックは内容ごと削除し、静的な残置はしない。
      (1) 生成物を保持する 6 文書。docs/INDEX.md は自動生成の Decision 表と件数の記述を削除し、リンクの導線のみの文書にする。docs/requirements/INDEX.md は件数の記述と全件表を削除して表の説明を取り除き、「基準構造」と「過去版との関係」の節のみにする。docs/decisions/INDEX.md は自動生成の基本情報表・ステータス別ビュー・トピック別ビュー・関連REQ表等の全ブロックを削除し、ブロックを失って空になる節（ステータス別ビュー、関連 REQ）を取り除く。docs/designs/integrity/integrity-rule-catalog.md はルールインデックスの AUTOGEN ブロック（catalog-ir-entries）と自動生成の説明を削除する。docs/designs/integrity/rule-ownership.md は IR 別関連マッピングの AUTOGEN ブロック（rule-ownership-ir-crossref）と「IR 別関連マッピング（自動生成）」節を削除し、AUTOGEN と IR-061 に依存する説明（対応表の機械検証への移行の節を含む）を現在の姿に合わせて書き換える。docs/designs/responsibilities/req-impact-map.md は REQ から影響する規則への対応の AUTOGEN ブロック（req-impact-map-req-ir-crossref）と「影響マトリックス（Impact Matrix）」節と自動生成による同期の説明を削除する。
      (2) 索引類自動生成専用の Design 6 文書を物理削除し、docs/designs/INDEX.md の該当行を削除する。docs/designs/integrity/index-auto-generation.md、docs/designs/integrity/autogen-freshness-gate.md、docs/designs/integrity/references/active-generation-contracts.md、docs/designs/integrity/references/generation-rules.md、docs/designs/integrity/rules/IR-004-req-index-actual-consistency.md、docs/designs/integrity/rules/IR-061-index-generation-consistency.md。
      (3) 索引とカタログは手動管理とし、REQ・Decision・Design の追加と廃止の都度に更新する。data/skill-projection-manifest.yaml は手動更新に切り替え、ヘッダの自動生成の説明を手動更新の説明に替える。
      (4) 除去後の対象範囲に AUTOGEN の開始・終了マーカー（AUTOGEN:BEGIN、AUTOGEN:END）が残らない。
  - id: AG-003
    content: |
      索引類自動生成に言及する Design、guide、索引を現在の姿に合わせて更新する。Design は docs/designs 配下の全文検索で検出したすべての文書を対象とする（ドラフト作成時点の実測で 32 文書。うち索引類自動生成専用の 6 文書は AG-002 (2) で削除し、残る 26 文書を更新する）。領域は integrity（integrity-engine-plugin-architecture、local-verification-gates、test-impact-detection-gate、checker-execution-contracts、integrity-rule-catalog、rule-ownership、references 配下の catalog-rule-notes、docs-check-scope、detection-exclusions、規則文書 IR-067 と IR-071）、foundations（numbering-policy、patterns、document-model、runtime-execution-model）、responsibilities（req-impact-map）、quality（quality-gate-model）、skills（agentdev-artifact-validation）、commands（case-ready、case-open・case-close・case-run・case-auto の各 references）、workflows（references 配下の execution-unit-construction）、および docs/designs/INDEX.md にわたる。更新内容は、再生成 gate・鮮度検査・生成スクリプト・廃止する規則への依存を除くこと、削除する Design と規則文書へのリンクと参照を除くこと、整合性ルールの登録数の記述を登録実態（20 件）に合わせること、である。AGENTS.md、README-INSTALL.md、docs/guides/consumer-project-setup.md、.opencode/commands/repo/docs-check.md、.agentdev/extensions/skills/agentdev-workflow-case-close.yaml、scripts/git-hooks/pre-push、docs/knowledge/ 配下に言及があれば同じ基準で扱う。push 前検証は索引鮮度検査を除いた 2 段（全量整合性検査、検証エンジンのテストスイート実行）とし、配布物ゼロ汚染の機械強制は維持する。
  - id: AG-004
    content: |
      索引類自動生成の除去後も残存する機能を保全し、削除する資産への依存を解消する。
      (1) Decision 文書の本文表を読み取る共用関数 parseBodyTableArray は索引生成モジュールが所有するが、規則 IR-071（Decision の関連REQ宣言の検査、REQ-051-009）も利用している。削除前に src/common/skills/repo-agentdev-integrity/lib/ 配下（既存の Markdown 系の lib を優先）へ移設し、IR-071 の検査と試験が従来どおり成立するようにする。
      (2) AUTOGEN 行マスク（buildAutogenLineMask）とその呼び出し（ir-067.ts、agentdev-artifact-validation の check-req-row-existence.ts）、SKILL.md の AUTOGEN ブロック除外規則、該当する試験を除去する。AUTOGEN ブロックが消えるため除外は不要になる。
      (3) Decision テンプレートの関連REQ初期値の検証は、src/common/skills/repo-agentdev-integrity/scripts/tests/generate_indexes.test.ts が REQ-059-004 の検証対応として持つ。当該検証を同じディレクトリの templates_structure.test.ts へ移設し、REQ-059-004 の検証対応を失わない。移設に伴い、REQ-059-004 の検証対応宣言（ADF-COVERS(verification)）を移設先のファイル冒頭の宣言へ移す。
      (4) data/skill-projection-manifest.yaml は IR-068 と IR-016 の検査データとして存続させる。参照する検査のない generated_at フィールドを除去し、third_party_skills 等の既存の構造は変えない。
      (5) 配布原本の変更に伴う投影 copy（.opencode/skills/repo-agentdev-integrity/）を同じ変更で同期し、IR-016（投影と原本の一致）が成立するようにする。
  - id: AG-005
    content: |
      既存 REQ を索引類自動生成の除去後の姿に合わせて整合させる。
      (1) 次の 7 行を取り消す（要件表から行を除く）。REQ-010-011（索引・README・規則カタログ・文書地図の件数と一覧表の整合の検証。実装は生成器のみであり、残存する手動索引の検査は REQ-010-078 と REQ-010-003 が所有する）、REQ-010-059（AUTOGEN ブロック鮮度検出）、REQ-059-002（Decision 索引の関連REQ表の自動生成）、REQ-059-003（未宣言 Decision の機械検出。検出実装は IR-061 の一部であり除去される。後継を新設しない）、REQ-061-037（REQ 行追加を伴う Definition 保存での AUTOGEN 再生成の前置）、REQ-117-011（Definition PR 準備 script の計測日収束 step）、REQ-123-004（索引生成スクリプトの分割と自動生成インデックスの最新化。完了済み作業パッケージの行であり、skill 構造診断の残存資産の扱いの報告義務は REQ-123-006 が保持する）。
      (2) 次の 4 行は意味を保ちながら除去対象への依存を除く。REQ-010-078 は「検出は AUTOGEN 対象外の一覧についても実施可能であること」を除く。REQ-059-005 は「retired 中の Decision は未宣言検出（REQ-059-003）の対象外とし、復帰後は検出対象に包含されること。」を除く。REQ-123-005 は検証の列挙から索引生成スクリプトの実行と鮮度検出スクリプトを除く。REQ-125-011 は索引の自動生成および整合性検査についての文を、索引が単一の索引体系で維持され旧索引との二重維持を行わない旨に書き換える。
      (3) 適用範囲を取り消し行に合わせて整理する。REQ-010 は「索引と README と規則カタログと文書地図の整合性検証」を「手動管理の索引一覧と実ファイル配置の整合性検査」に置き換え、「AUTOGEN 鮮度検出」を除く。REQ-059 は「Decision 索引の関連REQ表の自動生成」と「未宣言検出」を除く。REQ-123 は「generate_indexes.ts の分割と generate_indexes.test.ts のスリム化」「skill 構造診断の残存資産の判定」「自動生成インデックスの最新化」を対象から除き、対象外の検査の列挙から鮮度検出スクリプトを除く。REQ-128 は Design 文書の索引の列挙から「自動生成の索引」を除く。
      (4) REQ-117 と REQ-123 のファイル冒頭の ADF-COVERS(design) 宣言から、取り消し行の ID とそれに続く区切りのカンマ（「REQ-117-011, 」と「REQ-123-004, 」）を除く。宣言の残りの部分は変えない。
      (5) 取り消しで生じた行連番の欠番を、agentdev-req-file-manager の references/numbering-and-validation.md「要件行の既知欠番の記録」表の末尾へ、行の取り取消しと同じ Definition 変更で追記する。追記する 7 行は次のとおりである（既存行の書式に合わせ、親 REQ 番号と欠番行番号は構成要素単位で記載する）。
      | 010（自己監査コマンド docs-check） | 011 | 索引、README、規則カタログ、文書地図の件数と一覧表が実ファイル配置と整合することを検証する行を、索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。生成を前提としない手動管理の索引一覧と実ファイル配置の整合は、手動管理の索引一覧の整合を定める行（行 078）が所有する | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する |
      | 010（自己監査コマンド docs-check） | 059 | AUTOGEN ブロックの鮮度を検出し再生成の要否を判定する行を、索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。後継行なし（鮮度検出の対象である生成物が存在しない） | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する |
      | 059（Decision と REQ の関連宣言管理） | 002 | Decision 索引の関連REQ表を Decision frontmatter から自動生成する行を、索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。関連 REQ 宣言の正は frontmatter の related_reqs を定める行（行 001）が引き続き所有する | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する |
      | 059（Decision と REQ の関連宣言管理） | 003 | 関連REQ宣言を持たない Decision を機械検出する行を、検出実装が索引整合規則の一部であったため索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。後継行なし（未宣言と空宣言の区別は行 001 が規定するが、機械検出は持たない） | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する。未宣言 Decision の機械検出の要請が再発した場合は検出先を再検討する |
      | 061（case-ready 実行契約） | 037 | REQ 行追加を伴う Definition 保存で AUTOGEN 対象 block の再生成を前置する行を、索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。後継行なし | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する |
      | 117（docs 整合・検査体系と機械工程の堅牢化） | 011 | Definition PR 準備 script の計測日収束 step を維持する行を、索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。後継行なし（計測日は生成物に固有の概念である） | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する |
      | 123（構造スリム化リファクタリング） | 004 | 索引生成スクリプトの分割と自動生成インデックスの最新化を定める行を、索引類自動生成機構の除去（2026-12-15 の Definition 変更）で取り消した。skill 構造診断の残存資産の扱いの報告義務は完了報告を定める行（行 006）が保持する | 索引類自動生成の完全除去 Case の完了条件による追記。記録先を行採番規律の正典とする判断は producer 側の保留中判断であり、暫定根拠付きで記録する。欠番レジストリ契約（numbering-policy「欠番の扱い」節）との分担整理時に再評価する |
  - id: AG-006
    content: |
      削除や廃止を主題にした新規 Decision は作成しない（Decision の作成不可条件）。承認済み Decision のうち、上位の契約（AGENTS.md 最上位制約 1 の後方互換を維持しない旨と 9 の Working Tree は現在の姿である旨、ならびに本合意）によって無効となった条項を、agentdev-decision-file-manager の accepted Decision の更新規則に定める「上位の契約と矛盾した無効条項の整理」（無効条項の除去、または現行規範に一致させる書き換え）と「非意味修正」（意味を変えない表記の修正、壊れたファイル参照の修正、履歴注記や関連リンクなどの補助情報の修正）として、単一 Decision 内の直接改訂により整理する。各改訂はそれぞれ 1 つの Decision の内部で完結する独立の整理であり、1 つの決定を複数の Decision にまたがって置き換える統合整理には当たらない。各 Decision の決定番号、status、承認記録、対象外の決定の意味は変えない。対象は次の 6 件であり、括弧内は分類である。
      - DEC-072（無効条項の整理）: 決定 1 の後段（生成・整合性検査スクリプトを単一体系へ更新する旨）と、結果の「索引生成・整合性ルールのテスト更新を伴う」を除く。
      - DEC-065（無効条項の整理）: 決定 3 の「ルールカタログは rules レジストリから自動生成し単一ソース化する」を「ルールカタログは rules レジストリを単一ソースとする」に書き換え、結果の「IR カタログ・ルール所有権マトリクス・索引は自動生成で再構成される」を除く。
      - DEC-039（無効条項の整理）: 背景の「採番・AUTOGEN グローバル直列化」を「採番のグローバル直列化」にする。決定 (2) の直列化単位を 5 種から 4 種にし、AUTOGEN 索引再生成と採番割当の「AUTOGEN とは別単位」の注記を除く。結果の「5 直列化単位」を「4 直列化単位」にする。
      - DEC-082（無効条項の整理と、frontmatter の関連情報に対する非意味修正）: 確認した事実の節の push 前検査の列挙から鮮度検出スクリプトと「3 検査」を除く。決定 2 の「（repo-agentdev-integrity の 3 検査）」を除く。結果の「IR カタログ・索引は自動生成で再構成される」を除く。維持条件の「3 検査」を除く。frontmatter の relations のうち DEC-066 を対象とする relates-to の reason から「（3 検査）」を除く（本文と同じ意味に合わせる補助情報の修正）。
      - DEC-062（非意味修正。削除により壊れる実装ファイルの参照の修正）: 影響の参照検査実装の列挙から generate_indexes を除く。
      - DEC-066（無効条項の整理）: 背景の「唯一の言及は index-auto-generation Design の実装オプション例示」を除く。
      改訂の承認根拠は、req-define の壁打ちにおいて対論型レビューの後に利用者が本 AG の内容（承認済み Decision 6 件の直接改訂と無効条項の整理）を明示的に承認したことである。承認の記録は Root Case Issue のコメントへ case-open 以降が Definition の保存より先に記録する（DEC-082 の前例）。改訂した過去版を無言で書き換えないため、改訂の対象と内容を Definition PR の本文へ明記する。各 Decision の frontmatter の updated は保存の時点で更新する。
  - id: AG-007
    content: |
      取り消す 7 行の ID は、Definition 変更の時点で現行文書とトレーサビリティ宣言から除く。対象とする編集は次のとおりで、すべて Definition Package の構成要素として設計 PR に含める。
      (1) Design の本文と冒頭の宣言。docs/designs/integrity/checker-execution-contracts.md は、冒頭の ADF-COVERS 宣言のうち REQ-061-037 を宣言する 2 行（implementation と design）と、「工程連動索引再生成前置との整合」節の REQ-010-059 に関する段落を除く。docs/designs/integrity/autogen-freshness-gate.md は「関連」節の REQ-010-059 の行を除く。docs/designs/integrity/index-auto-generation.md は冒頭の ADF-COVERS 宣言のうち REQ-010-011、REQ-059-002、REQ-059-003 を宣言する 3 行を除く。docs/designs/commands/case-open/references/script-invocation.md は機械工程の script 呼び出し契約の計測日収束（REQ-117-011）の bullet を除く。docs/designs/integrity/integrity-rule-catalog.md は冒頭の括弧内の REQ-010-011 を除く。docs/designs/responsibilities/req-impact-map.md は REQ-010-011 の参照 3 箇所を除く。
      (2) トレーサビリティポリシー（traceability/policy.yaml）。検証の任意登録から REQ-061-037 とその注釈行内の当該行番号、REQ-123-004 とその注釈行を除く。設計の任意登録から REQ-010-011 と REQ-010-059 と各注釈行を除く。
      (3) sidecar。traceability/agentdev-workflow-case-open.yaml の REQ-117-011（prepare_definition_pr.ts と prepare_definition_pr.test.ts の対応の 2 箇所）と、traceability/repo-agentdev-integrity.yaml の REQ-123-004（scripts/generate_indexes/ 配下のモジュールの実装対応の 11 箇所）を除く。
      (4) 欠番表への追記（AG-005 (5)）。
      これらは REQ 行の取り取消しと同じ Definition 変更として扱う。適用後、取り消し行の 7 ID が docs/（docs/reports/ を除く）、traceability/、.agentdev/extensions/ に 0 件であることを確認する。
  - id: AG-008
    content: |
      トレーサビリティ宣言を変更の前後で整合させ、対応を失ったままの要件行を残さない。
      (1) 新規 REQ-129 の各行は、恒久の検証コードを新設せず要件ドラフトの test_strategy の一回限りの実行に検証を依存するため、検証対応を任意とする行としてトレーサビリティポリシー（traceability/policy.yaml）の検証の任意登録へ登録する（REQ-128 の前例と同じ区分。Definition 変更に含める）。注釈は「任意維持 — 恒続的な検証手段の宣言なし（新設しない）。DEC-080 と DEC-067 決定 4 に従い恒久の検証コードを新設せず、検証は要件ドラフトの test_strategy（TS-001〜TS-009）の一回限りの実行に依存する（REQ-127、REQ-128 の前例と同じ区分）。資料区分 H」とする。設計対応は REQ-129 のファイル冒頭の ADF-COVERS(design) 宣言で持ち、実装対応の宣言は設けない。
      (2) 実装の変更で Design 文書や試験を削除した結果、対応宣言を失う存続要件行は、廃止に伴う任意登録として実装の変更と同じ PR で登録する（宣言が実在する間は登録しない）。対象は、対応宣言の全件（文書内の宣言、sidecar、導出分を含む）から削除対象ファイルをキーとする宣言を除いた差分で実測する。ドラフト作成時点の実測では、検証の任意登録が REQ-001-026、REQ-001-028、REQ-047-013、REQ-059-001、REQ-059-005、実装の任意登録が REQ-047-013、設計の任意登録が REQ-103-022 である。REQ-059-004 の検証対応は AG-004 (3) の移設により残るため登録しない。REQ-125-011、REQ-123-005、REQ-123-006、REQ-103-024、REQ-103-025 は削除後も宣言が残るため登録しない。実装時には coverage --req で当該行の当該軸の宣言が 0 件であることを確認してから登録する。注釈は、宣言元の Design 文書や試験の削除により宣言を失う旨と機構の除去と同一の変更である旨を、既存の廃止に伴う任意登録の注釈の書式で記す。
      (3) 削除するファイルをキーとする sidecar エントリを除く。ドラフト作成時点の実測では、traceability/req-125-large-design-index-split.yaml の ir-004.ts、ir-061.ts、generate_indexes_catalog.test.ts、generate_indexes_consumer_repo.test.ts の各エントリと、traceability/repo-agentdev-integrity.yaml の scripts/generate_indexes/ 配下のモジュールの 11 エントリと、削除する試験ファイルをキーとする検証対応のエントリの合計 17 件である。実測で追加検出した全件を対象とする。
      (4) policy.yaml の導出元の注釈に削除する試験名（check_autogen_freshness、generate_indexes、generate_indexes_catalog）が残る場合は除去する。
      (5) 変更の前後で traceability check の検出結果を対照し、変更に起因する増分がないことを確認する。
  - id: AG-009
    content: |
      実装の構成と最終検証を次のとおり定める。
      (1) 実装は Definition PR の merge 後に単一の実装 PR で完了する。途中の main に、配布スキルの一部だけが削除した生成器へ依存する状態を作らない（本リポジトリは self-hosting であり、本 Case 自身の完了工程がその状態で動く）。実装 PR の内部では、検証エンジン本体と生成物、配布スキルと設定、周辺文書、トレーサビリティ宣言の整理、最終検証の順に作業を分割できるが、merge は 1 回で行う。
      (2) 最終検証。除去対象の識別子の全文検索が履歴記録領域を除いて 0 件であること。検証エンジン（cli.ts）の全量実行が終了コード 0 であること。検証エンジンのテストスイートと、変更を受けた配布スキルの scripts のテストと型検査が合格すること。実装 branch の push で push 前検証が通ること。traceability check に変更に起因する増分がないこと。
      (3) 除去の根拠となった仮説（DEC-067 準拠。目的、仮説、対象範囲、維持条件、問題判明時の処置、再評価条件）は Root Case Issue と実装 PR の本文へ明示する。問題が判明した場合は Git 履歴から復元して再評価する。
artifact_actions:
  - id: ACT-REQ-001
    artifact: req
    operation: create
    target: "new:autogen-removal"
    source_items: [AG-001, AG-002, AG-003, AG-004, AG-005, AG-006, AG-007, AG-008, AG-009]
    content: |
      <!-- ADF-COVERS(design): REQ-129-001, REQ-129-002, REQ-129-003, REQ-129-004, REQ-129-005, REQ-129-006, REQ-129-007（除去の到達状態と境界の構造判断面。実装の構成、残存機能の保全の方法、実行単位の構成は本 REQ の記録と case_open_hints が保持する。REQ-116 型の covers 宣言） -->

      ## 目的

      AgentDevFlow の索引類自動生成機構（AUTOGEN ブロックの生成、鮮度の検出、生成物と生成元の整合を検査する規則 IR-004 と IR-061）と、その生成物を、稼働コード、設定、試験、現行文書から完全に除去した状態を定める。除去後の索引とカタログは手動管理とし、索引と実体の整合は既存の整合性検査が担う。
      準拠原則は DEC-067（仮説に基づく既存統制変更原則）である。仮説は「自動生成を除いても、手動管理の索引と既存の整合性検査で索引の整合を維持できる」であり、対象範囲は本 REQ の適用範囲が定めるとおりである。維持条件は、除去後も残る検証資産（規則 IR-071、投影 manifest による検査 IR-068、投影と原本の一致検査 IR-016、Decision テンプレートの検証）の保全と、既存の整合性検査と試験の通過である。問題が判明した場合は Git 履歴から復元して再評価する。再評価条件は、手動管理の索引と実体の不整合が検出された場合、または索引の更新忘れが繰り返し観測された場合とする。除去による保守費用とコンテキスト消費の削減の効果は測定していないため、実証済みとして扱わない。
      本 REQ は REQ-123（構造スリム化リファクタリング）と REQ-127、REQ-128（Design 文書の統合と現在の姿への合わせ込み）の後続に位置し、これらが残した索引類自動生成の資産と、DEC-072 決定 1 が示した索引体系の単一化のうち自動生成に依存する部分を完了させる。

      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-129-001 | 索引類自動生成機構とその付属資産（索引生成スクリプトとその分割モジュール、AUTOGEN ブロック鮮度検出、索引整合規則 IR-004 と IR-061 とその規則文書、保存・確定・完了の各工程が持つ索引再生成 gate と計測日収束処理、push 前検証の索引鮮度検査、拡張定義の gate 項目、導入系スクリプトと自己検証資産の入力契約、投影 copy）が、配布原本・投影・設定・試験のいずれにも存在しないこと。後方互換のための代替経路、移行の補助、無効化のみの残骸を残さないこと | 除去対象の識別子（AUTOGEN、generate_indexes、check_autogen_freshness、generateIndexes、requiresIndexRegeneration、buildAutogenLineMask、IR-004、IR-061）が、履歴記録領域を除く対象範囲の全文検索で 0 件であること | TS-001 |
      | REQ-129-002 | 索引類自動生成の生成物と、生成物を保持していた文書が、手動管理の索引とカタログとして成立すること。docs/INDEX.md はリンクの導線のみ、docs/requirements/INDEX.md は基準構造と過去版との関係の記述のみ、docs/decisions/INDEX.md は自動生成の表と空節を除いた手動管理の索引、整合性ルールカタログとルール所有権表と REQ 影響マップは自動生成ブロックとその説明を除いた本文、であること。索引類自動生成専用の Design 文書が存在せず、Design の索引に載っていないこと | 対象範囲に AUTOGEN の開始・終了マーカーが 0 件であり、Design の索引と docs/designs 配下の相対リンクの解決先に削除した文書が 0 件であること | TS-002 |
      | REQ-129-003 | 索引類自動生成に依存する記述が Design、guide、AGENTS.md、README-INSTALL.md、docs-check command、拡張定義、push 前検証に残っていないこと。整合性ルールの登録数の記述が登録実態と一致すること。push 前検証が索引鮮度検査を含まず、全量整合性検査と検証エンジンのテストスイート実行によって配布物ゼロ汚染を検査すること | 除去対象の識別子の全文検索が 0 件であり、push 前検証が索引鮮度検査を含まないこと | TS-003 |
      | REQ-129-004 | 索引類自動生成の除去後も、規則 IR-071 が担う Decision の関連REQ宣言の検査、Decision 作成時の関連REQ初期値の検証、スキル投影 manifest による検査（IR-068）、投影 copy と原本の一致検査（IR-016）が従来どおり成立すること。投影 manifest は手動管理され、参照する検査のない付帯フィールドを持たないこと | 検証エンジンの全量実行と検証エンジンの試験が合格し、投影 manifest に generated_at フィールドがなく、投影 copy と原本の差分がないこと | TS-004 |
      | REQ-129-005 | 索引類自動生成に固有の要件として取り消した 7 行への参照が現行文書とトレーサビリティ宣言に残っておらず、取り消しで生じた行番号の欠番が欠番として記録されていること。除去により対応宣言を失う存続要件行が対応を失ったまま放置されず、トレーサビリティポリシーの任意登録として扱われていること | 取り消した行の ID の全文検索が 0 件であり、欠番の記録に 7 件があり、トレーサビリティ検査の検出結果に変更に起因する増分がないこと | TS-005, TS-007, TS-008 |
      | REQ-129-006 | 承認済みの Decision に索引類自動生成に依存する条項が残っていないこと。各 Decision の決定番号と承認状態と承認記録が変わっていないこと | 変更の前後の差分が無効となった条項の整理の範囲と一致すること | TS-006 |
      | REQ-129-007 | 除去の完了後、全量整合性検査、検証エンジンのテストスイート、変更を受けた配布スキルの scripts の試験と型検査、push 前検証がすべて合格すること | 列挙した各検証が終了コード 0 で完了すること | TS-009 |

      ## 適用範囲

      - 対象: 索引類自動生成機構の実装、試験、規則と規則文書。生成物を保持する索引文書とカタログ。索引類自動生成専用の Design 文書。索引再生成 gate と鮮度検査を参照する配布スキルと command、push 前検証、拡張定義、導入系スクリプトと自己検証資産。AGENTS.md、README-INSTALL.md、guide、docs/knowledge の言及。投影 copy。トレーサビリティ宣言（inline の ADF-COVERS 宣言と traceability 配下の sidecar と policy）。索引類自動生成に固有の要件行の取り取消しと、無効となった条項を含む承認済み Decision。
      - 対象外: 履歴記録領域（docs/reports/、.agentdev/backlog/）の記述。残存する検査と規則の機能変更と、新規の恒久統制の追加（未宣言 Decision の機械検出の復活を含む）。索引の手動運用の見直し（索引項目の追加と統合）。配布パッケージの公開とリリース。

      ## 検証

      表の検証 ID は親 Case の要件ドラフトに定義する検証義務を指す。検証結果とその根拠は親 Case の記録から読み戻せるようにする。
  - id: ACT-REQ-002
    artifact: req
    operation: update
    target: docs/requirements/REQ-010.md
    target_area: "要件"
    source_items: [AG-005]
    content: |
      ## 要件

      | ID | 要件 |
      |---|---|
      | REQ-010-001 | docs-check は本体リポジトリ専用の自己監査 command とし、AgentDevFlow の配布対象から除外すること |
      | REQ-010-002 | docs-check は検査対象を直接修正せず、検出事項を報告として出力すること |
      | REQ-010-003 | docs-check の検査は機械的パターンマッチングで判定可能な範囲に限定し、意味判断、文脈解釈、推論を要する検査は inspect 系 command が担当すること |
      | REQ-010-004 | docs-check、inspect-docs、inspect-skills、inspect-promote の責務境界は重複しないこと |
      | REQ-010-005 | docs-check の検査層は全件検査、変更関連検査、影響範囲検査の3層であること |
      | REQ-010-006 | docs-check の検出事項は severity 分類（strict、heuristic、observation）で分類すること |
      | REQ-010-007 | docs-check は基準既知の検出事項と新規検出事項を区別できること。integrity 系検査は既知集合管理を廃止して全件を新規扱いで即時解消すること |
      | REQ-010-008 | docs-check は整合性検証基盤自身の artifact 変更時に、基盤自身の整合性を検証すること |
      | REQ-010-009 | docs-check の検査体系の個別規則、検出条件、誤検出を抑える方式の詳細は Design、skill、script、tests のいずれかが所有すること |
      | REQ-010-010 | docs-check の新規検査には対応する回帰テストが存在すること |
      | REQ-010-012 | 保存工程と完了工程での変更ファイル限定検査は、検出基盤の規則に違反する変更を検出した場合に工程を停止すること |
      | REQ-010-060 | self-hosting における AgentDevFlow 所有の保存・完了・release 経路は、配布境界検査の合格前に永続成果物を確定せず正常完了を報告せず、検査不能時は未合格として停止すること |
      | REQ-010-062 | テストは配布 checker と同種の整合性検証規則を独自実装せず、配布 checker が所有する規則から期待値を導出すること。構造変更時にテスト側のみが陳腐化する二重管理を行わないこと |
      | REQ-010-063 | docs-check の検査は SKILL.md の frontmatter id と Skill ディレクトリ名・物理 path の不一致、および Design frontmatter id と Design ファイルの物理 path の不一致を検出し、warn または error として報告すること（恒常検査契約）。配布 skill ごとに同名の Skill Design の存在を恒常的な不変条件として要求せず、skill rename に固有の旧名・新名間の対称性検査は rename を伴う変更に対してのみ実施すること |
      | REQ-010-064 | docs-check は公開 command 等の共通ポリシー識別子について、意味識別子の未定義参照、重複定義、および廃止済み Gxx 表記の残存在を検出すること |
      | REQ-010-065 | docs-check は実行時配布対象に残る未解決プレースホルダー（DEC-{N}、REQ-{...} 等）を検出すること。ただし正規テンプレート内の意図的なプレースホルダーは、対象種別と許容条件に従って誤検出しないこと |
      | REQ-010-068 | 新規検査クラスごとに、正常例、違反例、境界例、許容例、過去に発生した再現例を含む回帰テストが存在すること（REQ-010-010 準拠） |
      | REQ-010-069 | docs-check は docs 本文が引用する REQ 識別子の実在性を機械検査すること。テンプレート・例示のプレースホルダーは REQ-010-065 の許容条件に従って誤検出しないこと |
      | REQ-010-071 | 配布物の構造と参照の決定的整合性検査を配布 command と skill 全体へ適用すること。共通検査で代替できない構造と参照の検査は既存の責務を維持し、各検査クラスは REQ-010-068 の回帰テストを伴うこと |
      | REQ-010-073 | docs-check は docs/designs 配下の Markdown 本文内相対リンクの解決先実在を検査すること。監査履歴 Report（docs/reports/）のリンクは検査対象外とすること |
      | REQ-010-074 | docs-check の既知 delta は解消済み、残存、警告相当の区分で維持管理し、報告と終了コードは severity に従うこと。既知 delta は検出時点の解消管理とすること |
      | REQ-010-075 | 本体の保存、完了、品質検査から文章表層品質の共通自動検査を要求しないこと。導入先用の最終検査は docs-check に依存せず、履歴文脈、廃止語彙、旧パスと識別子に対する既存の整合性検査は維持すること |
      | REQ-010-076 | 変更ファイル限定検査は files_checked が空の場合を検査見逃しとして扱い、確認なく合格扱いとしないこと（検証モード問わず） |
      | REQ-010-077 | targeted docs guard の workflow プロファイル対象範囲は、当該 workflow で変更され得る docs 領域を網羅するか、代替検査指定（全ファイル対象プロファイル等）の運用として明記されていること。対象範囲の変更を含む case で files_checked 空（TARGET-EMPTY）を恒常運用として発生させないこと。guard 対象外領域の検査責務は配布依存境界 gate 等との責務分担として Design に明示すること。対象追加・運用明記の選定は fail-closed 意味論の維持と検査見逃しゼロを基準とすること |
      | REQ-010-078 | docs-check の検証対象に、手動管理の索引一覧（docs/README.md のガイド一覧を含む）と実ファイル配置の整合を含めること |
      | REQ-010-079 | docs-check は warning 総数の未解決残置を許容しないこと。warning の解消または検出対象からの明示的な除外判断を都度の判断記録として扱うこと |
      | REQ-010-082 | docs-check の lint_skills は、検証不通過（NG）と傾向管理（warning）を summary で区別して報告し、warning 存在時の運用（baseline によらず直接修正を累積して 0 件化を前提とした運用、git 管理外ローカルユーザースキルの環境差記録）を運用方針として確定して運用すること。warning の無視・抑制による隠蔽を行わないこと |
      | REQ-010-083 | docs-check は意図しない異言語文字混入（既知混入形の確定一致）を docs design 本文を含む走査対象で機械検出する検査ルールを持つこと |
      | REQ-010-084 | docs-check の恒常 checker は、リポジトリの未追跡かつ gitignore 管理対象外のファイル・ディレクトリを検出する検査を持つこと。承認一覧（ng-baseline）による恒久管理は行わず、検出は都度の解消または gitignore 対象化の明示判断で処理し、検査実行が承認を自動追加しないこと |
      | REQ-010-087 | docs-check の検証エンジンは、差分実行（--changed）および対象指定実行（--files、--rule）において、変更ファイルに対応する規則を漏れなく選択すること。規則の選択はレジストリへの登録順序と規則間の glob 添字に依存せず、ある規則の glob の照合に他の規則の glob の変換結果を使い回さないこと。対象外の規則を選択せず、選択結果の登録順序依存と選択漏れを検出する回帰試験を持つこと（REQ-010-010、REQ-010-068 準拠） |
  - id: ACT-REQ-003
    artifact: req
    operation: update
    target: docs/requirements/REQ-010.md
    target_area: "適用範囲"
    source_items: [AG-005]
    content: |
      ## 適用範囲

      - **対象**:
        - docs-check 自己監査 command の検査責務と配布境界、機械検出と意味診断の分離境界（docs-check 側）、検査層と severity 分類、検出事項の報告、整合性検証基盤自身の整合性検証、checker 詳細の委譲、回帰テスト、手動管理の索引一覧と実ファイル配置の整合性検査、保存工程と完了工程の変更ファイル限定検査、変更ファイル限定検査の files_checked 空時の検査見逃し扱い、self-hosting 配布境界検査、テストの checker 規則再実装禁止
        - 共通ポリシー意味識別子の整合性検査（未定義参照、重複定義、廃止済み Gxx 表記の残存検出、REQ-051-005）、実行時配布対象の未解決プレースホルダー検査（許容条件付き）、廃止語彙検査（歴史的識別子許容付き）、旧パス・削除済み名称検査、新規検査クラスの回帰テスト義務
      - docs/designs 相対リンク実在検査
        - 既知 delta の区分維持の報告反映
      - **対象外**:
        - 一時成果物（draft、RU、取り込み項目、学習エントリ、検出事項）の配置、ライフサイクル、構造化契約、draft type registry（REQ-008）
        - REQ と Design の健全性指標と分割予兆の定量定義（REQ-001）
        - IR 体系の実効性監査と存在条件厳格化（REQ-028、retired。恒常契約は DEC-013 と検出と診断コマンド群側移管行が所有）
        - 検出と診断コマンド群（inspect 系）、取り込みパイプライン（intake）、学習パイプライン（learning）、バックログ統合（backlog-review）の各責務（各分割先 REQ）
        - 要件定義プロセスの実行契約（REQ-004）、完了報告と成果物品質ゲート（REQ-007）
        - checker 個別ルール、検出シグナル定義、enum 値一覧、ルート表、誤検出抑制アルゴリズム、検出ロジック、スクリプト内部実装、個別検出事項の修正実行
        - 検出シグナルの正規表現、許容条件の判定実装、fixture 配置、checker 個別ルール（integrity 関連 Design と checker 実装が所有）、自然言語上の意味矛盾や責務分界の妥当性判断（意味診断は inspect 系）
  - id: ACT-REQ-004
    artifact: req
    operation: update
    target: docs/requirements/REQ-059.md
    target_area: "要件"
    source_items: [AG-005]
    content: |
      ## 要件

      | ID | 要件 |
      |---|---|
      | REQ-059-001 | Decision ファイルは frontmatter の標準フィールド（related_reqs）で関連 REQ 識別子を宣言的に保持すること。関連 REQ が存在しない Decision は空の宣言として明示すること |
      | REQ-059-004 | Definition 保存内部責務は Decision 作成時に要件doc（draft-data）で確定した関連 REQ を当該フィールドへ保存すること |
      | REQ-059-005 | retired Decision を現行ディレクトリへ復帰する場合、復帰時に related_reqs を必須とし、関連 REQ がない場合は空の宣言として明示すること。復帰操作の完了条件に related_reqs 宣言（空を含む）を含めること |
      | REQ-059-006 | Decision 本文および索引における retired REQ への言及は、歴史的説明として必要な言及は本文保持、現行契約参照と読める言及は現行 REQ への置換という基準に従って維持されること。判定は言及先が意思決定当時の根拠として引用されているか（歴史的説明）を基準とし、保持基準の詳細は Design（document-model）の文書ライフサイクル節が所有すること |
  - id: ACT-REQ-005
    artifact: req
    operation: update
    target: docs/requirements/REQ-059.md
    target_area: "適用範囲"
    source_items: [AG-005]
    content: |
      ## 適用範囲

      - **対象**: Decision frontmatter の関連REQ宣言、Definition 保存内部責務での保存
      - **対象外**: TIM（ADF-COVERS 宣言、成果物型、covers 関係）への Decision の組み込み、agentdev-traceability の API、関連の意味推測による自動確定
  - id: ACT-REQ-006
    artifact: req
    operation: update
    target: docs/requirements/REQ-061.md
    target_area: "要件"
    source_items: [AG-005]
    content: |
      ## 要件

      | ID | 要件 |
      |---|---|
      | REQ-061-001 | case-ready は設計PRが存在する場合、req-define で合意済みの意味内容に対する忠実な投影であること、整合性、必要な品質検査を確認すること |
      | REQ-061-002 | case-ready は人間に留保された判断（REQ-096-005）を必要としない場合、追加の人間承認を要求せず設計PRを自動的に確定・merge すること |
      | REQ-061-003 | case-ready は、Definition 受入、proposed Decision の受理、意味的不整合の処理において、人間に留保された判断（REQ-096-005）を新規に確定する必要がある場合、または既存の安全境界が要求する操作承認を要する場合に停止し HITL とすること。既存の正規契約から導出できる解消と委譲された裁量の範囲内の判断は自律確定すること。人間判断への移送の判定は語の使用（新しい Decision、意味変更、対象範囲の確定、意味的な不整合の解消）だけで行わず、当該判断が REQ-096-005 の留保事項に該当するか否かで行うこと。判断の難易度、確信度、評価器間の不一致、結果状態、唯一解でないことだけを理由として人間判断へ移送しないこと（REQ-096-003、REQ-096-004、REQ-096-006） |
      | REQ-061-004 | case-ready は Definition 確定後に canonical Definition を再取得し、それを基準として後続処理を行うこと。設計PR merge 後に後続処理が失敗した場合、merge を巻き戻さず canonical Definition を基準として再開すること |
      | REQ-061-005 | case-ready は req-define での採用合意済みの新規 Decision を proposed から accepted へ遷移させること |
      | REQ-061-006 | case-ready は canonical Definition 確定後に実行契約を確定すること（REQ-017 参照） |
      | REQ-061-007 | case-ready は canonical Definition 確定後に Standard / Epic を確定すること。Standard の場合 Root Case 自身を単一 execution unit とし、Epic の場合 Child Issue を作成し Root Case の実行構成（子 Issue、Wave、意味的依存、子状態を含む一つの表）を確定すること |
      | REQ-061-008 | case-ready は依存グラフの連結成分（必須依存のみをエッジとする）を Epic 候補の出発点とし、依存強度、Epic サイズ、機能的一貫性の3軸で最終 Issue 構成を自律生成し複数 Standard、複数 Epic、混在のいずれも作成できること |
      | REQ-061-009 | case-ready は単独根（1 operation_unit だけの連結成分）を Epic 化せず Standard flow として扱うこと |
      | REQ-061-010 | case-ready は Epic サイズ上限を実行安全境界として遵守すること。Wave 構成は Epic 内の子 Issue 間の意味的依存関係のみから導出し、実行時の並列数・同時実行上限を Wave サイズや Wave 構成判断に適用しないこと（並列数の数値の詳細は Design） |
      | REQ-061-011 | case-ready は無関係な operation_unit 群を単一 Epic へ機械的に集約しないこと |
      | REQ-061-012 | case-ready は Epic 構成推論の根拠を Epic の実行構成へ記録すること |
      | REQ-061-013 | case-ready は Epic 実行構成の表に各子 Issue の Wave 所属と前提（意味的依存）を明記すること |
      | REQ-061-014 | case-ready は Epic 分解時に既存オープン Issue とのスコープ重複を検知し重複する子 Issue 生成をスキップまたはユーザー確認すること |
      | REQ-061-015 | case-ready は完了条件と事前状態の記載を識別子中心とし変動しやすい実測値スナップショットは補助値とすること |
      | REQ-061-016 | case-ready は完了条件を Issue 本文に展開する前に最新状態を再確認し差異がある場合は最新状態を優先すること |
      | REQ-061-017 | case-ready は Issue 本文をファイル経由で扱い Markdown 行構造を保持すること（詳細は Design） |
      | REQ-061-018 | case-ready は構成確定後かつ GitHub Issue 作成前に構成検証（上限、依存維持、全割当）を実行し上限超過または構成不備を検出した場合停止すること |
      | REQ-061-019 | case-ready は子 Issue 確定時に同一 Wave 候補の子 Issue 間で主な変更対象（子 Issue が実行単位として所有する宣言）の重複を検出し、検出結果を実行・統合時の競合リスク情報として記録・引き渡すこと。ファイル重複のみを理由として Wave 分離を行わないこと。重複時の処置は変更対象分割・重複許容（衝突解消の担当とマージ順序の事前記録を含む）とし、実行上の一時直列化・変更対象の調整・merge 順序・rebase・衝突解消担当の判断に用いること。比較対象の主な変更対象が取得不能な子 Issue がある場合は比較を省略せず検出不能として報告すること |
      | REQ-061-020 | case-ready は canonical Definition 確定前に、対象 REQ が Decision frontmatter の関連REQ宣言（related_reqs）に含まれ、かつ status が proposed の Decision を評価対象として特定すること。特定は正規情報源のみを用い、本文の意味・文字列類似・周辺参照等の意味推測で補完しないこと。評価対象が 0 件の場合は処理を継続できること |
      | REQ-061-021 | case-ready は評価対象の各 proposed Decision について受理可否を評価し、req-define での合意内容と現行 REQ・Design・実装の状態から正規契約からの導出により受理可否を確定できる場合は既存ライフサイクル規則と承認記録形式に従って accepted への状態遷移を実行してから処理を継続すること。正規契約からの導出で確定できず人間に留保された判断となる場合はユーザー判断を求め、受理不能または判断情報が不足する場合は proposed のまま ready へ遷移せず停止理由を報告すること（確定権限の区分は REQ-096-003 参照） |
      | REQ-061-022 | case-ready は Decision 状態評価の再実行時に、既に accepted へ遷移済みの Decision に対して重複する状態遷移や承認記録を生成しないこと |
      | REQ-061-023 | case-ready は、対象要件行に、プロジェクトの採用した工程・成果物規約が要求する設計根拠対応（独立 Design 文書を必須とする採用の場合は Design 対応1件以上）が存在すること、およびトレーサビリティポリシー（traceability/policy.yaml）が有効であることを実行準備完了の必要条件として確認すること。設計根拠対応の欠落または verification policy の不正を検出した場合は実行準備完了としないこと。verification 対応の完全性は本ゲートの条件に含めず、case-run での対応作成・更新と case-close の最終完全性検査（REQ-021-018）が所有すること（REQ-021-024 と整合） |
      | REQ-061-024 | case-ready は実行準備条件を満たした場合に実行契約を確定済みとして Issue 本文へ反映し、実装開始を可能にすること |
      | REQ-061-025 | case-ready は成功後に draft / RU を削除すること。blocked、failed、中断した場合は draft / RU を保持すること |
      | REQ-061-026 | case-ready は draft / RU 削除後に main ブランチの作業ディレクトリとリモートの同期を確認し、不一致を検出した場合停止すること |
      | REQ-061-027 | case-ready は再実行時、merge 済み Definition、既存 Child Issue、既存実行構成を再利用し、不足分だけを処理すること（Root Case、設計PR、Child Issue、実行構成、Decision の受理記録を重複生成しない） |
      | REQ-061-028 | case-ready は設計PRの CI / 品質検査失敗時は実行準備完了とせず、既存 PR を保持したまま再実行可能であること |
      | REQ-061-029 | case-ready はトレーサビリティ完全性ゲートに付随する横断依存検査において、canonical Definition と未クローズ Case 群の主な変更対象を比較し、2 以上の Case 間で同一パスが重複する場合、警告として投入者に提示すること |
      | REQ-061-030 | case-ready は 2 以上の Case の対象要件行が同一共有領域（トレーサビリティポリシー、リポジトリルート直下の traceability/ 配下の対応関係データ sidecar 等）への登録・更新を含む場合、共有領域の正規成果物実ファイルの現行登録状態を機械的に読み取り、policy 不正または sidecar 内の重複等の check 検出結果とともに先行整備の選択肢を提示すること |
      | REQ-061-031 | case-ready の横断検査の警告は実行準備完了判定を変更しないこと（REQ-021-024、REQ-061-023 のゲート意味論は維持）。Epic 経路の Wave 内重複は REQ-061-019 の検出へ委譲し、二重検査としないこと |
      | REQ-061-032 | case-ready は設計PR / 設計修正PRを merge する前に agentdev_gh の pr_read で対象 Pull Request の Draft 状態（isDraft）を確認し、GitHub Draft PR を検出した場合は pr_merge を実行せず blocked として停止すること。blocked 理由には GitHub Draft PR が正規 lifecycle 外であり merge 不可であることを識別可能な情報を含め、draft 解除の自動実行や正規 Tool 外の操作による復旧を行わないこと |
      | REQ-061-033 | case-ready は canonical Definition 再取得時に traceability check を機械実行し、missing-design または verification policy の不正を検出した場合の case-open への差し戻し経路を明示的に扱うこと。トレーサビリティ完全性ゲート（REQ-061-023）の case-ready 所有を維持し、二重定義しないこと |
      | REQ-061-034 | case-ready は Definition 品質検査において、変更対象種別で ADF-COVERS 宣言を要求する実装成果物に宣言が付与されていることを確認する |
      | REQ-061-035 | case-ready は Definition 品質検査において、Definition 変更が docs 文言を期待する検証（リポジトリ内の検証用データを含む）に影響するかを確認する。影響を確認した場合の対応要否は case-open / case-ready Design が定義する Definition Package 構成の境界に従う |
      | REQ-061-036 | case-ready は公開 command ではなく内部 lifecycle 段階として case-auto の orchestration から駆動されること。単独の手動起動を公開 UX の標準としないこと |
      | REQ-061-038 | case-ready の Wave 構成は同一の意味的依存関係入力から決定的に導出され、実行上限の数値に依存しない同一構成を保つこと。検証において異なる実行上限を与えても Wave 構成が変化しないことを確認できること |
      | REQ-061-039 | case-ready の設計PR受入は、draft の宣言変更ファイル集合と pr_changed_files の実報告の差分検査（overlap 突合）を含むこと。スタック構造や宣言と実報告の乖離を検出した場合は警告し、隔離 worktree での差分再構成手順に従って救済すること。 |
      | REQ-061-040 | case-ready の draft / RU 削除（git rm）は、明示パス指定の commit（git commit -m "..." -- <path>、--only pathspec 形式）と同一ステップで完結させること（Form Zero）。commit 実行前に git status --short でステージ全体を確認し、自 Case 分以外のステージの存在を検出した場合は待機して再確認すること（共有 working tree における並走 Case のステージ混入に対する被害側防御） |
      | REQ-061-041 | case-ready は設計PR受入の忠実性確認において、req-define での最新合意内容との照合により必須受け入れ義務の欠落、縮小、反転を検出した場合は設計PRを merge しないこと |
      | REQ-061-042 | case-ready は実行契約・実行構成の確定において、対象要件行と受け入れ義務が各実行単位（Standard Case では対象 Case、Epic では各 Child 実行単位または Epic 横断最終検証義務）のいずれかに対応付けられていることを確認すること。対応先のない義務が存在する場合は投影不完全として実行準備完了へ遷移しないこと |
      | REQ-061-043 | case-ready は STEP-7 で draft / RU 削除に加え、設計PR merge 完結後の設計側 worktree・ローカル設計系ブランチの削除（agentdev-git-worktree の worktree 削除手順・squash merge 後の条件付き -D 判定を含むローカルブランチ削除手順に従う）を実行し、削除失敗時は警告表示して停止すること |
      | REQ-061-044 | workflow extension（.agentdev/extensions/skills/*.yaml）に acceptance_gates が宣言されている場合、Definition PR の merge 前に当該 acceptance_gates の内容を確認すること。acceptance_gates の確認を経ない merge を行わないこと。確認で acceptance_gates の欠落・不備を検出した場合は merge しないこと |
      | REQ-061-045 | coverage 確認の対象は新規要件行のみでなく既存要件行を含むこと。既存要件の検証行の退行（既存テスト・検証手段の喪失・除外）を、新規行の検証のみで合格としないこと |
      | REQ-061-046 | Definition PR の merge 直前に、branch HEAD（origin/main 取り込み済み）の状態で変更を伴う docs ファイル群の frontmatter updated を再実測し、設計PR 差分と一致することを確認してから merge すること。再実測を省略した merge を行わないこと |
      | REQ-061-047 | case-ready は Epic の Wave 構成において、子 Issue 間の意味的依存 DAG に必須依存エッジが存在しない場合はすべての子 Issue を同一 Wave に割り当てること（単一 Wave 前提）。Wave 割当は各子 Issue の Wave 番号が前提列 DAG における最長経路深さと一致するトポロジカルレベル割当として決定的に導出すること。依存エッジが存在する場合も、辺を保存しながらレベルを超えて分割する過剰な Wave 分割を行わないこと |
      | REQ-061-048 | case-ready は構成検証（決定的検証）に「Wave 割当とトポロジカルレベル割当（最小性）の一致」検査を含め、不一致を検出した場合は fail-closed で停止して Child Issue を作成しないこと。主題的近さ、ファイル重複、マージ順序の望ましさを Wave 分割の理由として採用した構成はこの検査で拒否されること。依存エッジ 0 件の子 Issue 集合から複数 Wave が生成される構成が機械検査で fail となる回帰条件を検証に含めること。Wave 構成判断の質問文・判断基準から主題的グルーピングを読み取れる文言を排除し、判断単位・質問形式の意味を変えない範囲で観測識別子（workflow、evaluationKind、questionId）の互換性を維持すること |
      | REQ-061-049 | case-ready は受入検査の標準出力・標準エラー・終了コード・対象版・実行条件を一回の実行から保存し、終了コードや証拠取得のみを目的とする同一条件の検査の全再実行を不要にすること |
      | REQ-061-050 | case-ready は既知の検査入力を既存入力型と下位検査の契約から固定生成し、必須項目・対象・パス・許容値・必須引数を高価な検査の開始前に検証すること。不正な入力では検査を開始せず拒否し、正当な入力では必要検査を実行すること |
      | REQ-061-051 | case-ready は受入検査の要約生成において、engine 報告 JSON の構造化警告結果（condition_a.warnings、detection_unavailable）を実件数どおり要約へ反映すること。要約の構造を報告 JSON 契約に合わせ、報告に存在しないフィールドの参照や unavailable 状態の 0 件誤表示をしないこと |
      | REQ-061-052 | case-ready は STEP-7 の canonical 再取得で fetch または ff-only merge が失敗した場合、ローカル main と origin/main の分岐の有無（ahead/behind の件数とコミット一覧）を検出し、その事実を報告 JSON の該当 step の detail に反映すること。分岐の解消は agentdev-git-worktree の squash merge 後分岐ハンドリング手順に従い、既存手順の処理分岐（完全重複・部分重複・独立変更）を変更しないこと。独立変更に該当する場合は自動 rebase・自動 reset を行わずユーザー判断を要求すること |
      | REQ-061-053 | case-ready の cleanup script は、removalPaths に指定された draft / RU が untracked のため git rm 対象から除外した場合（skippedPaths 記録時）に、その報告へ永続化漏れの可能性（保存時の git 永続化が未実施の疑い）を明示すること。REQ-061-040 の Form Zero 契約と cleanup の fail-closed 動作は変更しないこと |
      | REQ-061-054 | case-ready は受入検査において QG-2（Acceptance Criteria Coverage）の判定を実行し、判定の結果を工程の記録コメント（または報告 JSON）へ残すこと。観点6（数値閾値到達可能性検証）にはその案件が作る・変更する成果物との整合性の確認を含めること。判定が実行されなかった場合は case-ready を完了として扱わないこと |
      | REQ-061-055 | case-ready は、QG-2 の判定に先立って、入力として与えられた Issue 本文を読み取り、未展開の draft 内部 ID（TS-、AG-、RA-、CR- を接頭辞とする連番 ID）が残存する場合に、検出した ID と所在を報告すること |
      | REQ-061-056 | case-ready は、Epic が子 Issue を 1 件以上持つ場合に限り、受入検査における QG-2 の判定に先立って、その検証を Issue 本文の作成者とは別の読取専用サブエージェントへ委譲すること。委譲の入力は最新の合意済み draft（削除前）と作成済み Epic・子 Issue 本文の読み戻し結果の 2 点に限定し、委譲先の検証の観点は必須受け入れ義務の欠落・縮小・反転、対象範囲の勝手な狭め込み、完了条件の到達可能性・前提矛盾の 3 点に限定すること。QG-2 全観点の判定と最終の pass / fail の確定は親エージェントが行うこと。子 Issue を持たない Standard Case では委譲を行わず親エージェントが判定すること |
  - id: ACT-REQ-007
    artifact: req
    operation: update
    target: docs/requirements/REQ-117.md
    target_area: "要件"
    source_items: [AG-005]
    content: |
      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-117-001 | docs 正規成果物の機械的修正 4 件（REQ-108 表統合・REQ-060 用語現行化・REQ-010 行順序回復・numbering-policy 参照 ID 化）を完了させること。REQ-108-014..024 が REQ-108-013 と同一の表として解釈されること | docs-check（REQ 構造検査を含む）が pass し、4 ファイルの構造確認（表統合・用語現行化・連番順序・参照 ID 化）が合格すること | TS-001 |
      | REQ-117-002 | 配布物・Design 内の inline コードフェンス ラン奇数破損 3 箇所の表現修正（inline コードフェンス表示を含まない prose 表現への統一）と 9 箇所複製整合（Design 3・配布 reference 2・script JSDoc 3・REQ 行）、2 ラン複製 3 箇所の表現統一を完了させること | check_content_corruption が exit 0 となり、複製整合の表現統一が確認され、対象段落の意味が不変であること | TS-002 |
      | REQ-117-003 | IR-044 Design 候補行 11 行（REQ-001-062/067・REQ-008-058/059/060・REQ-010-009・REQ-014-012・REQ-034-031・REQ-061-035・REQ-094-006・REQ-103-013）の Design 的内容を正規所有 Design へ移管し、REQ 側を外部契約・状態要件の要約へ置換すること。cap 変更は行わない | 分離修正後の check_integrity で IR-044 warning 0 件・pre-demote warning total 58 以下・IR-055 の検出違反残置なし・missing-design の新規発生 0 件となること | TS-003 |
      | REQ-117-004 | main root 未追跡残存の確定処置（agentdev-gh テスト残骸 tmp-runner-cli-* の .gitignore 追加 + 物理削除 + テスト後クリーンアップ改善）を完了させること | check_integrity（IR-073 含む）main root 起点実行で untracked 残存起因 NG 0 件（exit 0）となり、テスト実行後の残骸再生成がないこと | TS-004 |
      | REQ-117-005 | traceability covers 区分外達成義務行（REQ-001-069・REQ-052-012 の missing-design、REQ-096-010/014/021/025/027/028/029/030 と REQ-113-001/002 の missing-implementation、REQ-113-001/002 の missing-verification）の解消を完了させること。REQ-096-028/029/030 は適用時に本文規範の実保持を確認すること | 対象行の現行実測分の解消後、traceability check（コーパス全体）で区分外達成義務行 0 件となり、付帯条件確認記録と REQ-113 実装の緑化実証が存在すること | TS-005 |
      | REQ-117-006 | traceability sidecar 重複パスキーの構造的予防として、check_integrity の malformed-declarations 検出への重複キー検出追加（raw parse・重複検出手段を含む）と sidecar 更新手順への重複キー事前統合ルール明記の二層を導入すること | 重複キーを含む sidecar に対する check が NG 検出する回帰テストが pass し、手順規定の存在と適用確認が記録されること | TS-006 |
      | REQ-117-007 | case-run scripts 配下に tsconfig.json と package.json を実追加し、case-run scripts 全体が型検査対象となる基盤を構成して typecheck gate へ組み込むこと。REQ-115-003 の確認条件（QG-4 の実行経路・検査対象集合を変化させない）を維持すること | case-run scripts 配下の typecheck が緑であり、gate 組込みが確認され、QG-4 の実行経路・検査対象集合が不変であること。型検査を実行できない場合（依存未解決等）は合格として扱わず、bun:test の正式な skip として表示されるか不合格となること | TS-007 |
      | REQ-117-008 | agentdev-workflow-phase-artifacts-update の description を top 層からの削減で 600 chars 以下へ収め、投影（src/common → .opencode）との同期を含めること。他 skill の description への全面的な一括変更は行わない | lint_skills（profile source・全件スキャン）で当該 skill の個別 NG 0 件・description 集約合計 20300 以下・投影同期が確認されること | TS-008 |
      | REQ-117-009 | REQ-039-007 行へ履歴検査成功/検査不能境界の明示的文言（コミット 0 は使用済み集合が空の検査成功であり履歴検査不能に該当しない。履歴検査不能は検査手段の失敗時を指し fail-closed で採番を確定せず理由を報告する）を追記すること | REQ-039-007 行の文言が手続正 integration-judgment.md と git 実挙動に整合し、既存文面の削除がないこと | TS-009 |
      | REQ-117-010 | 機械工程 script への入力検証専用入口（validateInput 分離入口。入力検証〔必須ゲート実行体の availability を含む〕のみを実行し副作用ステップへ到達しない）を新設し、scripts 契約（README 契約文）へ入口仕様を定義した上で install.ps1 の check を新設正規入口の呼出しへ切替えること | 入口が consumer の check モードから呼出可能で、ゲート実行体欠如在時に入力検証が fail-closed で検出され、副作用なし・仕様定義の存在・install.ps1 の正規入口呼出しが確認されること | TS-010 |
      | REQ-117-012 | checker・機械工程 script のパス引数に対する絶対パス標準を恒久契約化する（checker-execution-contracts への一般化規定追記、case-ready / case-open / case-close の機械工程手順 references への前置規律追記、checker 実行記録への解決先明記規律）。gate spec --input の flag 契約は変更しない | パス引数の解決基点と絶対パス標準の適用範囲が恒久契約で明文化され、記録規律が定義され、3 回の出現事例の再発条件が恒久規定で防止可能なこと | TS-012 |
      | REQ-117-013 | record-comments.ts applySection のセクション置換時における見出し直前空行保持を恒久修正する（置換・追記両分岐で連結前の before 末尾へ空行 1 行保証）。回帰検証を追加し、既存セクション構築・適用契約を不変とすること。投影同期を含める | 回帰テストが pass し、両分岐の空行保証・既存契約不変・投影同期が確認されること | TS-013 |
      | REQ-117-014 | agentdev-req-file-manager Design の REQ-ID 形式契約節の旧受理記述を DEC-062 の受理意味論（形式妥当性のみ・桁数上限なし・pad3/pad4 最小幅表示）へ現行化すること。numbering-policy との不矛盾・参照 ID 化との非干渉を維持する | canonical Design の受理記述と実装・DEC-062 の受理意味論が一致し、numbering-policy 委譲構造を介した参照の整合が維持されること | TS-014 |
      | REQ-117-015 | DEC-062 の受理例示表記の非意味文言整理（影響節の「旧4桁帯」を IR-067 の用語「旧4桁番号帯（v2 歴史帯）」へ統一）を境界条項つきで完了させること。IR-067 の旧4桁帯除外等の既存仕様を不変とする | 例示表記が受理意味論と整合し、IR-067 既存仕様が不変（diff で意味変化なし）で、境界条項の遵守記録が修正記録に含まれること | TS-015 |
  - id: ACT-REQ-008
    artifact: req
    operation: update
    target: docs/requirements/REQ-123.md
    target_area: "要件"
    source_items: [AG-005]
    content: |
      ## 要件

      | 要件ID | 要件 | 受け入れ条件 | 検証 |
      |---|---|---|---|
      | REQ-123-001 | trusted-distribution-gate の過剰防御と重複モジュールを解体すること。rules/ir-058.ts・rules/ir-059.ts・scripts/・.githooks/ 等から参照されるエクスポート・CLI 引数の外部契約棚卸しを先頭で実施すること。敵対的バイパス検知層（boundary-url-authority.ts・boundary-url-parser.ts・boundary-reconstruction.ts）を撤去し、通常のファイルパス・Markdownリンク・URL文字列の決定論的スキャンに必要な最小ロジックを distribution-boundary-detector.ts / boundary-pipeline.ts 側へ集約すること（外部参照なしは実行時に再確認）。過剰防御だけを検証する試験4ファイル（boundary-pipeline-evasion・boundary-span-overflow・boundary-gate-bounds・boundary-parser-bounds の各 .test.ts）を削除し、text-binary.ts と distribution-boundary-text-binary.ts を単一モジュール（text-binary.ts）へ統合してインポート元をすべて更新し、試験を29ファイルからドメイン別6〜8ファイルへ統合すること（目安: distribution-boundary・archive-builder・manifest・launcher〔bootstrap-report は統合可〕・git-blob-reader の各 test.ts。launcher-extra・launcher-regression・launcher-blockers・protected-paths-complete は必須ケースを統合先へ移して削除。代表ケースの選定は実行側の裁量） | 試験ファイルが6〜8ファイル構成であり、撤去3モジュールと指定4試験ファイルが存在せず、text-binary の重複が解消されており、ir-058/ir-059・CLI 引数の公開API面が変更されていないこと。src 側 bun test（trusted-distribution-gate 配下）、bunx tsc --noEmit（trusted-distribution-gate の tsconfig）、cli.ts 実行がすべて PASS すること | TS-001 |
      | REQ-123-002 | traceability 試験を契約ベースで3ファイルへ再編し、統合元14ファイルをすべて削除すること。統合先と残す観点: traceability_core.test.ts（統合元: traceability_declarations / links / sidecar / sidecar_duplicate_key / derivation / inventory / reuse。宣言・リンク・サイドカー解析〔重複キー異常系含む〕・派生・インベントリの基本契約）、traceability_diff_and_policy.test.ts（統合元: check / policy / relied_diff / impact / coverage。差分影響判定・ポリシー違反検知・カバレッジ算出の代表正常系・異常系）、traceability_workflow.test.ts（統合元: integration / workflow_integration。ワークフロー横断の代表E2Eシナリオ）。tim_declarations_contract.test.ts は check_test_impact.ts や他の試験と重複する静的宣言ピン検証を削り、TIM 契約が壊れたことだけを検知する最小構成（8,192バイト以下）へ圧縮すること。削除・リネームした試験ファイル名が宣言ファイル・サイドカー・check_test_impact.ts・設計書から参照されている場合はすべて更新すること | traceability 関連の試験が3ファイル構成で統合元14ファイルが存在せず、tim_declarations_contract.test.ts が8,192バイト以下であること。src 側 bun test（scripts 配下）と check_test_impact.ts（既存の実行方法に従う）が PASS すること | TS-002 |
      | REQ-123-003 | 50KBを超える巨大設計書3件をスリム化すること（ハブ化と重複排除）。docs/designs/foundations/system.md（目標15〜20KB）は operating-model・responsibility-boundaries・runtime-execution-model・durable-state-and-recovery の各 Design に既述の詳細仕様を重複排除して明示的な相対リンクへ置換し、システム全体像・主要コンポーネント境界・不変条件サマリー・基礎設計書へのナビゲーション表を残すこと。docs/designs/foundations/document-model.md（目標15〜20KB）は document-type-responsibilities・artifact-contracts との重複を洗い出し、種別ごとの個別仕様を responsibilities/ 側へ片寄せ（欠けている必須仕様があれば移管してから削除）し、全ドキュメント共通のフロントマター規約・ライフサイクル状態遷移・ディレクトリ配置原則・原本と投影の原則を残すこと。docs/designs/local/runtime-package-boundary.md（目標15KB前後）は 第1フェーズで簡素化した実態に合わせて廃止したパーサ詳細と敵対的回避のエッジケース記述を削除し、docs/designs/integrity/distribution-boundary.md との責務重複を解消し（帰属は DEC-014 と同 Design の帰属節による）、配布パッケージの物理構造・同梱許可/禁止パス規則・インストール境界契約のみを残すこと。文書契約（IR-070/067/044/062/064）を遵守し、見出し削除・統合に伴う節参照・リンク切れを grep と検査器で確認・修正すること。移管が必要な必須仕様は移管完了後に削除すること | system.md・document-model.md が各15〜20KB、runtime-package-boundary.md が15KB前後であること。check_knowledge_docs.ts と cli.ts が PASS し、IR-070/067/044/062/064 遵守と参照リンク切れなし（grep・検査器確認）が成立すること | TS-003 |
      | REQ-123-005 | 第1〜第4フェーズ完了後の最終一括検証を通過させること。check_knowledge_docs.ts、cli.ts、bunx tsc --noEmit（scripts と trusted-distribution-gate の両 tsconfig）、bun test（src 側 scripts と trusted-distribution-gate の両方）がすべて PASS かつエラー0件であること。git status --short が空であること | 列挙した全検証が Exit Code 0・エラー0件で完了し、git status --short が空であること | TS-006 |
      | REQ-123-006 | Phase ごとに独立したコミット（Conventional Commits 形式）を作成し、Phase 終了ごとに該当範囲の試験・型検査・整合性検査を実行してから次の Phase へ進むこと。完了報告に、skill 構造診断の残存資産の扱い（削除した場合は根拠、維持した場合は維持理由と参照箇所）、意図的に残した試験・設計記述があればその根拠、コミット履歴（git log --oneline a0c0384..HEAD）、変更前後の定量比較表、検証結果サマリー、判断ログを含めること（DEC-067 決定4） | Phase 数分の独立コミットが存在し各 Phase 終了時点で該当範囲の検証が PASS していること。完了報告に上記全項目が含まれること | TS-006, TS-007 |
  - id: ACT-REQ-009
    artifact: req
    operation: update
    target: docs/requirements/REQ-123.md
    target_area: "適用範囲"
    source_items: [AG-005]
    content: |
      ## 適用範囲

      - 対象: trusted-distribution-gate の実装・試験資産、traceability 試験（scripts/tests/）、巨大設計書3件と責務重複解消、Phase 別コミットと最終一括検証
      - 対象外: 旧構成との互換シム、廃止資産の再監視テスト、履歴パッチ単位の試験ファイル（*-gaps.test.ts・*-extra.test.ts・*-regression.test.ts 等）の新規作成。.agentdev/backlog/learning/inbox/・.agentdev/backlog/learning/deferred/ 等への、処理されないまま残るファイルの追加・残置。試験失敗や整合性チェック違反（IR-*・check_knowledge_docs.ts）のスキップ・無効化（test.skip・ルール緩和）による誤魔化し。配布境界検査の基本機能（開発用ファイル・内部参照の配布物混入検知、保護パス違反検知、アーカイブ生成検証）と IR-058 / IR-059 の実行契約の破壊
  - id: ACT-REQ-010
    artifact: req
    operation: update
    target: docs/requirements/REQ-125.md
    target_area: "要件"
    source_items: [AG-005]
    content: |
      ## 要件

      | ID | 要件 | 検証 |
      |---|---|---|
      | REQ-125-001 | 子から親への最終返却を、上限目安 1,500 文字以内の構造化サマリに制限する。親はサマリと該当ゲートに必要な証拠だけを参照して進行を判定できること。詳細は既存権限で参照できる場所に退避し、親への返却本文には参照のみを含めること | TS-014 |
      | REQ-125-002 | backlog-auto と複数 Issue の case-auto は、工程・投入の境界で安全に停止でき、新しいセッションから正規の永続状態を根拠に、未完了部分を重複なく継続できること。既存の工程順、完了条件、安全ゲートおよび一気通貫経路を維持すること | TS-002 |
      | REQ-125-003 | 小規模な確認は直接行い、並列委譲ではモデル提供者への瞬間的な起動集中を抑制しつつ、待機だけの往復をなくすこと。必要な委譲、独立した検証、並列実行の安全境界を維持すること | TS-003 |
      | REQ-125-004 | 対象の九つの SKILL.md 本文を、指定基線から本文合計が 50% 以上減るまで縮小すること。明示リンク先も含めて必須規範、禁止事項、ゲートを欠落なく保持し、詳細は該当する場合だけ参照すること | TS-004 |
      | REQ-125-005 | SKILL.md の description 予算、構造、配布物の投影・同期および整合性の検査を lint_skills で利用できること。lint_skills は個別ファイルの本文サイズの上限を検査しないこと | TS-004 |
      | REQ-125-006 | 定型の状態確認は読取専用の単発処理で構造化サマリとして得られ、既定出力は全件表示や切り詰め後の再読込を要しないこと。出力上限の目安は 10〜15 KB 以内とし、GitHub の書込み境界・読取時の確認規律を維持すること | TS-005 |
      | REQ-125-007 | OpenCode の生実行履歴を読み取り専用で利用し、改善前後で六つの指定指標を比較できること。観測のために不要な永続フィールドや独自 DB を追加しないこと | TS-006 |
      | REQ-125-008 | 品質ゲートと人間判断の境界を維持し、毎工程で細かな ToDo 更新を誘発しないワークフローとすること | TS-007 |
      | REQ-125-009 | 親オーケストレータ（case-auto と、case-auto から委譲された各工程のセッション）が直接実行する調査・検査は、対象パスが確定している単一ファイルの限定的確認、または一〜二回の軽量な状態確認コマンドに限定すること。複数ファイルの横断読込、広域検索、原因調査、複数ファイルの修正、マージ後検証一式はサブエージェントへ委譲して実行すること。単一ファイルの小規模確認や一〜二回のコマンドで完結する調査・検査のために新規のサブエージェントは起動しないこと。既存契約で必須の委譲・独立検証、環境制約時の親オーケストレータ直接書込みフォールバック（REQ-003-031）、親が保持する進行判断・永続化・外部システム更新・commit・push・merge・ユーザー確認（REQ-003-001）は維持すること | TS-001 |
      | REQ-125-010 | 親オーケストレータは、子セッションの生ログ（詳細な実行履歴）や、探索サブエージェントの調査対象となった生の本文・大量の検索結果を読み戻したり自ら収集したりしないこと。ゲートの進行判定は REQ-125-001 のとおりサマリと必要な証拠だけを参照して行い、参照先の確認はサマリに記録された参照（退避先のパス、PR の URL、テスト結果の件数など）に限ること。子の返却なしに起動不能や破棄を確定する場合は既存契約に従うこと | TS-003 |
      | REQ-125-011 | 大型設計文書は単一トピック単位へ分割し、探索入口の索引（INDEX.md）経由で必要部分のみ参照できる構造とすること。索引は単一の索引体系で維持され、旧索引との二重維持を行わないこと | TS-008 |
      | REQ-125-012 | case-auto は工程境界（case-open、case-ready、case-run、case-close）ごとに正規の永続状態へ進行を確定してセッションを終了し、次工程を新しいセッションから再開できる 1工程1セッションの引き継ぎ契約を備えること。Subagent への委譲単位は 1 課題または 1 小モジュールに分割し、長大セッションの累積を防止すること | TS-009 |
      | REQ-125-013 | 配布対象 SKILL.md 本文は、入口判定・必須手順・禁止事項・ゲート条件・発火条件リンクを保持した上で、例外処理・詳細例・長大表を references/ へ分離すること | TS-010 |
      | REQ-125-015 | 配布対象の SKILL.md と references/ の Markdown および commands/ 配下の Markdown のコンテキスト予算は、個別ファイルの行数やバイト数の数値上限によらず、削除可能性と入口統制の2つの構造によって維持すること。削除可能性は、プロンプト本文の文言をテストで固定せず、記述をいつでも削除・統合・縮小できる状態を指す。入口統制は、確率的・単発事象のプロンプトへのルール化を取り込み・昇格の段階で棄却することを指す。行数とサイズの数値上限を検査する統制を新設しないこと | TS-012 |
      | REQ-125-016 | 配布対象文書は責務に沿った構成とし、SKILL.md の入口判定、必須手順、禁止事項、停止条件、ゲート条件および適切な参照先を欠落なく維持すること。長い日本語段落は意味単位で改行し、スキルの分割先は親 SKILL.md の条件分岐表、コマンドの分割先はコマンドまたは既存消費入口から参照できること | TS-013 |
      | REQ-125-017 | ADF が実行する受入検査・整合性検査等の完全な標準出力と標準エラーを実行・判定中は Case に紐づく一時領域または Case 外の既存作業専用一時領域へ保存し、必要な結果と実行条件を対応付けて、親に生ログを流さず、親が既定で短い成否と失敗箇所を確認できること。表示の縮約によって終了コード、失敗、出力欠落または検査範囲を誤認しないこと。実行担当は一時資材を回収し、Case では既存 Issue または PR、Case 外では既存の適切な結果保存先に判定に必要な証拠を保持すること | TS-015 |
      | REQ-125-018 | 関連スキルは大型の設計・決定文書と一時証跡を、見出し・行番号を検索し範囲を指定して参照する手順を持つこと。長大な工程境界では一時 checkpoint ファイルを用い、2〜3 KB 以内を目安とする引き継ぎ情報を保持し、正規の永続状態から再開できること | TS-016 |
      | REQ-125-020 | プロンプトへ統制を追加する変更は、決定論的なコード・スクリプト・型・テストによる機械強制、ハーネス設定への委譲、不可逆リスクに限ったプロンプト記述の順で対策を選ぶこと。プロンプトへの注意書きの追加だけを対策とする変更を採用しないこと | TS-014 |
      | REQ-125-021 | プロンプトへ制約を追加する提案には、既存記述の簡素化・置換によってコンテキストの増大を抑える検討を伴わせること | TS-015 |
      | REQ-125-022 | learning pipeline と intake pipeline の取り込み・昇格の判定は、世の中の標準仕様、公式ガイドまたはモデルが既に保持する一般論の再記述や翻訳コピーをプロンプトやスキルへ追加する提案を棄却し、ADF 固有の契約と境界の差分のみを採用対象とすること。この棄却を分類と処分の判定基準に組み込み、注意書きの追加だけを対策とする変更としないこと | TS-001 |
      | REQ-125-023 | 実行コア 4 スキル（agentdev-workflow-case-auto、agentdev-workflow-case-run、agentdev-workflow-case-close、agentdev-git-worktree）は、通常経路が SKILL.md 単体で完結する構成とすること。references/ は特定条件でのみ読む例外手順・テンプレート・スキーマに限定し、連番による機械的な本文の分割ファイルを新設しないこと。配布物に存在しない文書への参照文言と、実行制御パラメータ（並列数上限・起動間隔・ポーリング間隔・再試行回数）の数値を本文に置かないこと。決定的な待機・再試行は当該操作を所有する Script または Custom Tool のコードが担い、不可逆な安全境界は SKILL.md の短い箇条書きとして維持すること | TS-002, TS-003, TS-004, TS-006 |
      | REQ-125-024 | 対象 4 スキルの SKILL.md と references/ 配下の Markdown について、指定基線（92 ファイル・606.6 KB）から合計 180 KB 以下（約 70% 以上の削減）・25 ファイル以下になるまで縮小すること。縮小にあたり必須規範、禁止事項、停止条件、ゲートを欠落なく保持すること | TS-001 |
      | REQ-125-025 | 準備・品質ゲート 3 スキル（agentdev-workflow-case-open、agentdev-workflow-case-ready、agentdev-quality-gates）は、通常経路が SKILL.md 単体で完結する構成とすること。references/ は特定条件でのみ読む例外手順・チェック観点・スキーマに限定し、連番による機械的な本文の分割ファイルを置かないこと。配布物に存在しない文書や節への参照文言を、鍵括弧や書式を問わず本文に置かないこと。禁止事項・停止条件・HITL 承認境界、および各 Gate の Gate レベルの合否基準（pass / warn / fail / partial を決める基準）は SKILL.md が持つこと | TS-002, TS-003, TS-004 |
      | REQ-125-026 | 準備・品質ゲート 3 スキルの SKILL.md と references/ 配下の Markdown について、指定基線（42 ファイル・298.2 KB）から合計 235,520 B（230 KiB）以下・15 ファイル以下になるまで縮小すること。縮小にあたり必須規範、禁止事項、停止条件、ゲートを欠落なく保持すること | TS-001 |
      | REQ-125-027 | 要求入口・バックログ駆動・診断の 4 スキル（agentdev-workflow-inspect-docs、agentdev-workflow-req-define、agentdev-workflow-backlog-auto、agentdev-workflow-learning-promote）の配下には、配布物に存在しない文書や節への参照文言（文書種別と書式を問わない）、`docs/` またはその配下のパス文字列、連番による機械的な本文の分割ファイルを置かないこと。適用プロジェクトの文書の各領域の場所は、その領域の配置を宣言する既存のスキルへの名レベル参照で特定できること。対象 4 スキルは、文書ルートを要件ファイル管理 Capability Skill（agentdev-req-file-manager）が宣言する要件領域（REQ ファイルの保存先ディレクトリ）の親ディレクトリとして、プロジェクト知識領域をその直下の `knowledge` ディレクトリとして一意に特定できること（知識領域の配置と保存契約の正は REQ-056 が定める）。パス文字列を分割したり `docs` の語で書き替えたりして 0 件に見せないこと | TS-001, TS-003, TS-007 |
      | REQ-125-028 | 要求入口・バックログ駆動・診断の 4 スキルの配布物は、統合由来の同一規則の重複記述を単一化し、反復する規則は単一原本への名レベル参照で示し、世の中の標準仕様・公式ガイドまたはモデルが既に保持する一般論の再記述を置かず、ADF 固有の契約と境界の差分のみを記述すること | TS-002 |
      | REQ-125-029 | 要求入口・バックログ駆動・診断の 4 スキルの縮小にあたり、必須規範、禁止事項、停止条件、HITL 承認境界、各 Gate の Gate レベルの合否基準、および取り込み・昇格経路の昇格の入口フィルタ（Anti-Bloat Gate）を欠落なく保持すること | TS-003 |
      | REQ-125-030 | 要求入口・バックログ駆動・診断の 4 スキルの配下にある Markdown ファイル（SKILL.md、references/ 配下、scripts/ 配下と tests/ 配下のものを含む）について、指定基線（89 ファイル）から合計 32 ファイル以下になるまで整理すること | TS-004 |
  - id: ACT-REQ-011
    artifact: req
    operation: update
    target: docs/requirements/REQ-128.md
    target_area: "適用範囲"
    source_items: [AG-005]
    content: |
      ## 適用範囲

      - 対象: docs/designs 配下の commands, workflows, foundations, responsibilities の Design 文書と references ディレクトリ配下の文書の本文。上記 4 領域と skills の間で重複している契約と規則（正規所有先と参照元の両方）。Design 文書の索引（docs/designs/INDEX.md、docs/INDEX.md）。Design 文書への参照を保持する文書（docs/designs 配下、docs/guides、README.md、AGENTS.md）。統合・削除したファイルへの参照の残存検査の対象（scripts 配下、.agentdev/extensions 配下）。トレーサビリティ宣言（inline の ADF-COVERS 宣言と traceability 配下の sidecar）。配布物のパス参照と検証コードの固定値。新規の要件行のトレーサビリティポリシー（traceability/policy.yaml）への登録。
      - 対象外: docs/designs の skills 配下の本文の簡素化（重複の解消における正規所有先と参照元としての修正を除く）。docs/designs の integrity 配下（rules 配下の個別ルール仕様書を含む）、local 配下、quality 配下の本文の簡素化と、これらを正規所有先・参照元とする重複の解消（統合・削除したファイルへの参照の付け替えを除く）。REQ-127 で改名・移動した後継の Design 文書の統合と改名。現行の責務境界から正規所有先を定められない重複と、正規所有の付け替え（責務境界の変更）を伴う統合（REQ-047-008）。監査履歴の Report と承認済み Decision の書き換え。基準の時点で索引に記載されていない既存の Design 文書の索引への記載。変更前から欠けていた既存の要件行の対応を、設計記述や検証コードの新規作成によって解決すること（設計 PR での任意登録と sidecar の復旧に限る）。配布物の機能変更（Design 文書の統合に伴うパス参照と検証コードの固定値の同期を除く）と、scripts 配下、.agentdev/extensions 配下への書き込み。Design 文書のバイト数・行数・ファイル数の上限の設定と、設計書の本文と構成を検証する新規の恒久テスト・恒久の検査器の追加（DEC-080 の準用を利用者が承認。DEC-067）。公開リリースの作成と公開。
  - id: ACT-DEC-001
    artifact: decision
    operation: update
    target: docs/decisions/DEC-072.md
    target_area: "決定"
    source_items: [AG-006]
    content: |
      ## 決定

      1. `docs/` の探索用索引ファイルを軽量な `INDEX.md` へ統一し、旧 `README.md` との二重維持は行わない。
      2. 大型設計文書は単一トピック単位の `references/` サブファイル等へ分割し、既存の分割禁止記述を撤廃する。
      3. `case-auto` は 1工程1セッション Handoff を標準の実行単位とし、各工程境界（`case-open`・`case-ready`・`case-run`・`case-close`）で正規の永続状態へ進行を確定してセッションを終了し、次工程を新規セッションで起動する。
  - id: ACT-DEC-002
    artifact: decision
    operation: update
    target: docs/decisions/DEC-072.md
    target_area: "結果、影響"
    source_items: [AG-006]
    content: |
      ## 結果、影響

      - 探索・読込時の初期コンテキストを最小化でき、セッション寿命の上限超過とトークン累積膨張を抑制できる。
      - `stage cursor` の新設禁止は維持し、Issue・Epic・PR の永続状態から次工程を再構成する。
  - id: ACT-DEC-003
    artifact: decision
    operation: update
    target: docs/decisions/DEC-065.md
    target_area: "決定"
    source_items: [AG-006]
    content: |
      ## 決定

      1. IR ルール体系を56個から24個のコア整合性ルールへ削減する。廃止32ルールの処分理由はカテゴリ分類
         （A: 旧世代監視、B: 記述スタイルへの過剰介入、C: 禁止用語・散文品質・鮮度・残骸監視）をもって
         決済記録とする。
      2. IR-072（req-updated-freshness）を廃止する。IR-073
         （untracked-residue）はルール登録を終了するが、未追跡ファイル検出の能力は検証エンジンの検査として
         REQ-010-084 の規定どおり維持する。IR-055・IR-059 は残存24が維持する。
      3. 検証エンジンをプラグイン型アーキテクチャ（IntegrityRule/IntegrityContext 型定義、1ルール1ファイル、
         単一走査の共有コンテキストキャッシュ、差分実行、warning 自動起票）へ再構築する。原本を src/ 配下に
         配置し .opencode/ 側を投影とする（repo-local・配布対象外は維持。REQ-002-020 の例外を定める）。
         ルールカタログは rules レジストリを単一ソースとする。
      4. textlint プロジェクト側設定・runtime Design・センチネル検査・決定的破損検査クラスを廃止し、本体
         リポジトリにおける文章表層品質の自動検査運用を終了する。agentdev-textlint-guard Plugin 本体は配布
         資産として維持し、DEC-047 の Plugin 製品としての決定（textlint 採用・版固定情報解決）は
         維持する。AGENTS.md の正規参照点記述を現行化する。
      5. IR-075（ir-file-size）を行数と UTF-8 バイト数の上限を検査する正規ルールとする。新規恒久統制として DEC-001 決定4 の7条件立証は次のとおり:
         再現する問題は巨大コマンド・スキルによるコンテキスト圧迫と指示遵守率低下（Lost in the Middle）、
         強制に値する被害は検証忘れ・投影忘れの定着、削除・統合・縮小では防げない理由は認知的制約は文書構造で
         しか制御できないこと、実行可能性は行数とバイト数の決定的検査で担保されること、単一の所有者は IR-075
         ルール定義、削減される旧機構はなし（既存行数ガイドの集約）、再評価条件は分割後の運用実測と
         references/ 利用状況の観察とする。
  - id: ACT-DEC-004
    artifact: decision
    operation: update
    target: docs/decisions/DEC-065.md
    target_area: "結果と影響"
    source_items: [AG-006]
    content: |
      ## 結果と影響

      REQ（新規収容REQ）が作業単位を所有し、REQ-010/053/036/002/047/050 の現行化を伴う。
      traceability/ YAML の参照切り、AGENTS.md・Design の参照除去を要する。
  - id: ACT-DEC-005
    artifact: decision
    operation: update
    target: docs/decisions/DEC-039.md
    target_area: "背景"
    source_items: [AG-006]
    content: |
      ## 背景

      v3 の authority・並行性規則は、case-auto 実行契約、per-Epic 単一書き手、自走対象外リスト、採番のグローバル直列化等に個別分散しており、tag/branch のオブジェクト別規則は Case 個別の限定逸脱記録に散在していた。並列実行の実績（v4 Foundation Case の実行）において、作成系操作の検出→作成の競合（TOCTOU）と worktree/git index の競合が運用対応として残っている。
  - id: ACT-DEC-006
    artifact: decision
    operation: update
    target: docs/decisions/DEC-039.md
    target_area: "決定"
    source_items: [AG-006]
    content: |
      ## 決定

      既存 Decision との差分として次を決定する。

      (1) 副作用を 4 分類（repo 内ファイル / GitHub Issue・PR・comment / remote branch・tag / repo 外）し、各分類の実行権限を分類単位ではなく「対象 × 操作 × 寿命」の格子で決める。tag は lifecycle role 別（baseline anchor / release / rc）に権威を定め、remote branch 削除は自 Case が作成した branch に限定し、既存 release tag は移動しない。repo 外操作（DB migration 実行、deploy/apply、クラウドリソース操作、外部SaaS 設定変更、課金、権限、認証情報、repo 外実データ操作、通知送信）は自走対象外とする。

      (2) 競合する共有書き込みの直列化単位を 4 種とする。merge/push: リポジトリ単位。Epic Issue 本文: per-Epic 単一書き手。採番割当: グローバル。worktree/git index: worktree 単位の隔離または直列化。局所直列化原則（当該競合と無関係な対象の並列を妨げない）を維持する。直列化の実行機構の所有は Tool 契約・実装段階が担い、本 Decision は単位の定義と原則を所有する。

      (3) 成果物作成操作は並行安全な冪等経路を要件とする。安定キー付き作列または作成経路の直列化のいずれかにより、検出→作成の競合（TOCTOU）による二重作成を防止する。verify-only closure の SSoT コメントヘッダ規約（DEL-{N}-{n} 形式）は現行の事実上の冪等キーとして位置づける。

      (4) 直列化違反・競合書き込みの検出時は、権威優先での解消または停止とし、意味的な自動マージを行わない。

      (5) 状態遷移 predicate 評価・冪等キー照合・依存解決・Wave scheduling の決定的所有は DEC-048 の決定的処理分類に従い、本 Decision は再列挙しない。意味判断（閉じた意味評価・開いた推論。要件解釈、block 判定等）は Skill が所有する。

      (6) 書き込み経路の統制点（Custom Tool、書込み guard）は fail-closed とし、助言的統合（検査・診断系）のみ fail-open を許す。

      (7) adapter execution の境界は DEC-073（Harness/Backend adapter 境界）が所有し、本 Decision は副作用分類経由で接続する。

      差し替え可能な I/O 境界は DEC-004 に従う。
  - id: ACT-DEC-007
    artifact: decision
    operation: update
    target: docs/decisions/DEC-039.md
    target_area: "結果、影響"
    source_items: [AG-006]
    content: |
      ## 結果、影響

      現行 case-auto/case-run の実行契約・単一書き手規則・冪等再実行は、本モデルの 4 直列化単位と冪等経路要件へ後続段階で整理される。tag/branch 運用の権威は lifecycle role 別サブ表により Case 個別の限定逸脱記録への散在から正規モデルへ集約される。
  - id: ACT-DEC-008
    artifact: decision
    operation: update
    target: docs/decisions/DEC-082.md
    target_area: "確認した事実"
    source_items: [AG-006]
    content: |
      ## 確認した事実

      - src/third-party/skills.yaml の宣言は空（skills: []）であり、宣言に基づく取得は行われていない。自己ホストの .opencode/skills/ には 3 件（explainer・explainer-book・first-reader）の取得記録（.agentdev-third-party.json、agentdev_third_party 経由、2026-10-01）と skill-projection-manifest.yaml の third_party_skills 登録が残る。
      - 配布物ゼロ汚染は pre-push（全量整合性検査、repo-agentdev-integrity のテストスイート）で決定論的に全量検査できており、IR-058・IR-059 の検出器は存続エンジン（trusted-distribution-gate）に実装済みである。
      - agentdev-textlint-guard は成熟した textlint CLI が存在する領域での自前実装であり、case-close・git-worktree・inspect-docs・workflow-lifecycle・repo-agentdev-integrity 等 10 箇所以上のスキル・スクリプトへ固有手順が波及している。
      - src/senpi/plugins/agentdev-guard-connection/ と src/senpi/tools/agentdev-third-party-tool/ は廃止対象を import しており、engine 削除後に残存すれば未解決参照となる。
  - id: ACT-DEC-009
    artifact: decision
    operation: update
    target: docs/decisions/DEC-082.md
    target_area: "決定"
    source_items: [AG-006]
    content: |
      ## 決定

      1. agentdev-textlint-guard Plugin（src/opencode/plugins/agentdev-textlint-guard/ 一式）を廃止する。日本語文章リントが必要なリポジトリでは、ADF 配布物ではなく標準の textlint CLI（.textlintrc）を都度利用し、代替の自前 Plugin を設けない。
      2. agentdev-distribution-boundary-guard Plugin（src/opencode/plugins/agentdev-distribution-boundary-guard/）と src/common/guards/distribution-boundary/ を廃止する。配布物ゼロ汚染の機械強制は既存の pre-push へ一本化する。執筆・編集経路で検出結果を反映する書込み前 gate 層を持たない。REQ-010-060 が宣言する最終保証 gate と保存・完了・release gate は維持する。
      3. agentdev-third-party 系統（src/opencode/plugins/agentdev-third-party-tool/、src/common/tools/agentdev-third-party/、src/third-party/、src/senpi/tools/agentdev-third-party-tool/）を廃止する。将来 third-party Skill を導入する場合も、ADF 内に独自取得機構を持たず、ホスト標準のプラグイン管理や npx skills add 等の既存ツールを利用する。機構廃止に伴い、skill-projection-manifest.yaml の third_party_skills 登録・IR-068 の exemption 分岐・detection-exclusions.md の管理節・取得記録（.agentdev-third-party.json）も除去する。IR-068 の走査範囲は ADF 管理スキル（agentdev-*/repo-*）へ限定する（将来のホスト標準手段による .agents/skills/ 等への導入を stale entry 検出の対象外とする。IR-068 の Design・ルール文書を合わせて現行化する）。自己ホストの .opencode/skills/ 配下にある取得済みスキル 3 件（explainer・explainer-book・first-reader）は利用者ローカル資産として存続させ、スキル本体は削除しない。
      4. src/senpi/plugins/agentdev-guard-connection/ は存続する gh 書込み接続（src/common/guards/gh-write/）のみへ縮小する。
      5. 後方互換性・移行シム・代替の自前機構は残さない（AGENTS.md 最上位制約 1・2・5・8）。廃止に伴う REQ・Design・Decision・traceability・配布スクリプト・投影の参照整合は同一変更で完結させる。
  - id: ACT-DEC-010
    artifact: decision
    operation: update
    target: docs/decisions/DEC-082.md
    target_area: "結果と影響"
    source_items: [AG-006]
    content: |
      ## 結果と影響

      - 検出の最終保証は不変である（IR-058・IR-059 は存続エンジンに実装済み）。変化するのは検出時機（書込み時の阻止から push 時の物理ブロック）のみである。
      - REQ-053（共通自動検査機構の非保持）、REQ-002（third-party 第三区分の解消）、REQ-029（宣言解決・版固定解決・通知文書の行廃止）、REQ-099（Tool 列挙・非移設列挙の現行化）、REQ-009（取得不実施行の廃止）、REQ-018（投影物検査許容の廃止）の現行化を伴う。REQ-097 は全行廃止によりファイルを削除する。
      - AGENTS.md・Design・スキル・スクリプト・README・traceability sidecar・policy.yaml から廃止系統への参照を除去する。
      - 文章表層品質と意味品質・成果物整合性の分離は REQ-053 と残存 IR 群が引き続き所有する。新規恒久統制を追加しない（統制の削減であり、DEC-001 決定4 の 7 条件立証の対象ではない）。
      - AGENTS.md の基本規則にある文章表層品質の参照語彙記述は削除・現行化する。
  - id: ACT-DEC-011
    artifact: decision
    operation: update
    target: docs/decisions/DEC-082.md
    target_area: "維持条件と再評価条件"
    source_items: [AG-006]
    content: |
      ## 維持条件と再評価条件

      - 維持条件: pre-push が配布物ゼロ汚染を決定論的に検査し続けること、gh-tool・gh-write-guard が現行契約どおり維持されること。
      - 再評価条件: pre-push のみで検出できない配布物汚染経路が再発・観測された場合、または ADF 配布物が新たな third-party 製パッケージへ依存する場合は、書込み前検査・版固定情報解決を再評価する。
  - id: ACT-DEC-012
    artifact: decision
    operation: update
    target: docs/decisions/DEC-082.md
    source_items: [AG-006]
    content: |
      本 action は docs/decisions/DEC-082.md の frontmatter の修正である。本文への追記は行わない。
      frontmatter の relations のうち target が DEC-066 で type が relates-to のエントリの reason を、次のとおり更新する。
      変更前: 配布物ゼロ汚染の機械強制を pre-push の決定論的検証ゲート（3 検査）へ一本化する
      変更後: 配布物ゼロ汚染の機械強制を pre-push の決定論的検証ゲートへ一本化する
      分類は承認済み Decision の非意味修正（履歴注記、関連リンク、日付などの補助情報の修正）であり、決定 2 の本文の修正（ACT-DEC-009）と同じ意味に合わせる。status、related_reqs、本文は変えない。frontmatter の updated は保存の時点で更新する。
  - id: ACT-DEC-013
    artifact: decision
    operation: update
    target: docs/decisions/DEC-062.md
    target_area: "影響"
    source_items: [AG-006]
    content: |
      ## 影響

      numbering-policy・document-model・patterns・req-file-manager 系の記述統一、参照検査実装
      （traceability・case-open/close scripts・integrity checker・textlint）の
      桁数一般化、artifact-validation lib と req-file-manager の抽出統一。
      IR-067 の旧4桁帯除外（設計要件4、v2 歴史帯）は本 Decision により変更しない。
      桁数上限の撤廃により、旧4桁番号帯（v2 歴史帯）の裸ID（例: REQ-0136-029）が受理層で形式妥当として通ることは
      意図された挙動である（受理は形式のみを検査し、実在性は IR-067・参照実在検査が扱う。本記述は
      将来のレビューで退行と誤読されないための明示）。
  - id: ACT-DEC-014
    artifact: decision
    operation: update
    target: docs/decisions/DEC-066.md
    target_area: "背景"
    source_items: [AG-006]
    content: |
      ## 背景

      DEC-063 により GitHub Actions CI は撤去され、検証はローカル実行が前提となった。AI エージェントの
      自己申告やコマンド実行忘れに依存しない決定論的な検証ゲートが不在である。Git Hook を定める
      Decision/REQ/Design は現存しない（2026-11-18 実測）。
  - id: ACT-DESIGN-001
    artifact: design
    operation: update
    target: docs/designs/integrity/checker-execution-contracts.md
    target_design:
      operation: update
      domain: integrity
      slug: checker-execution-contracts
    target_area: "工程連動索引再生成前置との整合"
    source_items: [AG-007]
    content: |
      ## 工程連動索引再生成前置との整合

      case-close は REQ 行 append を伴う Definition 変更のマージ (squash merge) 後、AUTOGEN 対象索引の再生成を標準工程として実行する。再生成は index-auto-generation Design の計測日導出規則 (対象ドキュメント群の最終コミット日付の最大値) に従い、autogen-freshness gate が同一 commit で失敗しないことを確認して完了とする。

      REQ 行 append を伴う工程（Definition 保存（case-ready / case-revise）の REQ 追記等）では、AUTOGEN 対象索引（docs/requirements/INDEX.md、req-health-metrics.md 計測例等）の同 commit 再生成を前置として実行する（工程連動再生成前置）。本前置は、case-run 前置 gate の AUTOGEN 索引再生成 前置 gate（PR 対象ファイルに AUTOGEN 生成元文書の変更を含む場合に再生成を委譲へ先行して強制する）と工程側前置として整合し、REQ 行 append 後の鮮度検査（check_autogen_freshness）が exit 0 となることを期待値とする。
  - id: ACT-DESIGN-002
    artifact: design
    operation: update
    target: docs/designs/integrity/autogen-freshness-gate.md
    target_design:
      operation: update
      domain: integrity
      slug: autogen-freshness-gate
    target_area: "関連"
    source_items: [AG-007]
    content: |
      ## 関連

      - SC-002（定期再生成、`docs/designs/integrity/index-auto-generation.md`、REQ-010 関連）
      - IR-061（索引類自動生成整合性、`docs/designs/integrity/rules/IR-061-index-generation-consistency.md`）
      - `/repo/docs-check`（repo-local、配布対象外）
  - id: ACT-DESIGN-003
    artifact: design
    operation: update
    target: docs/designs/commands/case-open/references/script-invocation.md
    target_design:
      operation: update
      domain: commands
      slug: case-open/references/script-invocation
    target_area: "機械工程の script 呼び出し契約（RU-0162）"
    source_items: [AG-007]
    content: |
      ### 機械工程の script 呼び出し契約（RU-0162）

      case-open STEP-4（実変更判定と設計PR作成）の機械工程（専用 worktree 作成、Definition branch 作成、REQ 行編集、generate_indexes、検証エンジン cli.ts（--changed）、traceability check、明示パス指定 stage・commit まで）は、工程別 script 1 回の呼び出しに束ねる。script はローカル決定的処理のみを担当し、GitHub I/O（Issue/PR 作成・マージ・クローズ）は Custom Tool agentdev_gh の境界を維持し、script 内で直接実行しない。

      - 入力 JSON: 対象 draft パス、Root Case 識別子、Definition branch 名など所定の入力一式を渡す
      - 報告 JSON: 実行結果（各処理の成否）、差分、警告、提案する Issue/PR 本文を stdout へ返す。提案本文の採否と報告内容の意味レビューはモデルが担当する
      - 終了コード: 成功は 0、要判断・失敗は非 0 を区別する。script は処理を省略せず、失敗時は途中結果とともに非 0 で終了する
      - 既存の品質ゲート（検証エンジン cli.ts（--changed）、traceability check、generate_indexes 差分検出）は script 内で実行し、省略しない
      - traceability gate を有効にする入力では、判定対象 REQ 集合（traceabilityReqIds）の存在と有効性を gate 実行前に検証する（REQ-030-028）。欠落・空・不整合入力は fail-closed で報告し、空配列への暗黙正規化で入力不備を隠蔽しない
      - REQ 追加を伴う Definition Package 生成時は、docs/INDEX.md 手動管理区間の件数記述の照合を初回の変更・検証範囲に含め（REQ-030-029）、REQ 行数由来の派生物が stage paths に事前包含できない場合は既存の事後突合 contingency 手順に従う
      - script の実装は inspect_cross_dependencies.ts と同じ作りに従う。ゲート実行体の解決と可用性検査、引数検査、--validate-input 相当の入力検査実行など反復可能な機械処理に限り、agentdev-artifact-validation が所有する共有 lib（supported lib interface 経由）を利用できる。工程固有のゲート選択・順序・実行条件・結果解釈は各工程の Design が所有し続け、横断的な共通基盤を新設しない
      - 意味判断（停止判断、deviation 分類、adversarial review、警告の重要度評価）はモデルが担当し続け、script は機械的に確定した手順のみを実行する
      - workflow skill 参照文面（references/*.md）は、LLM が bash コマンドを逐次実行する指示から script 呼び出しと報告 JSON 解釈へ置き換えて短縮する
      - 本契約は Definition 編集（DefinitionEdit による対象パス + 旧文完全一致置換）の script 適用について規定するものであり、新規 REQ/Decision ファイルの worktree 内前置作成（agentdev-git-worktree 標準手順 type=definition による前置作成、node writeFileSync による UTF-8 明示配置）を排除しない。前置作成済みファイルは script の冪等再利用（branch 確認済み worktree 再利用）と整合して扱う。前置作成の具体的手順は配布 reference（definition-pr-and-idempotency.md）の STEP-4 手順が所有する
      - DefinitionEdit の入力 JSON 組立後、各編集の newText の行構造（oldText から newText への行区切りの保全）を、oldText 末尾の行末改行の有無に依存しない方法で機械検証する事前確認を script 入力検証として経る。行区切りの連結など事前確認に不合格の編集を含む入力は fail-closed で拒否する。当該確認は適用後の verbatim 包含突合（REQ-030-027）を代替しない（REQ-030-030）
      #### artifact_actions 適用後の verbatim 包含突合（REQ-030-027）

      script 呼び出しによる Definition 適用の後、設計PR作成の前に、モデル側の受入検査として適用後成果物への突合を実行する。

      - 突合対象は、当該 Case の draft の artifact_actions のうち適用済みと扱う全 action の content とする。追記・置換の各 edit について、適用後ファイルを直接読み、合意済み content の各段落・各行が逐語的に存在することを機械的検索で確認する
      - 節見出しだけが適用され本文段落が欠落している状態、置換により既存記述が黙示的に欠落している状態は突合不成立とする
      - 突合不成立が判明した場合は設計PRを作成せず停止する（fail-closed）。欠落の再適用は DefinitionEdit の旧文完全一致契約の範囲で行い、冪等再実行の手順（適用済み工程の確認と不足分のみの再適用）と非競合とする
      - 突合成立後の PR 本文の検証記録は、適用後成果物への突合結果を根拠として記録する。適用予定内容の記述を適用済みの証拠として記録しない
      - verbatim 適用を主張する検証記録には、適用後成果物への包含突合（または edit 単位の再現確認）を伴う規律を、同型の適用系操作全般へ適用する

      #### 機械工程 script の実行前提の解決（REQ-029-014〜016）

      機械工程 script は producer 側の採番・構成の前提（REQ 行IDの桁数・書式、producer 固有ツールの存在、パス引数の環境形式）を埋め込み値として要求しない。実行前提は workflow 側で Project Extensions（`.agentdev/extensions/`）等のプロジェクト固有値から解決し、script へは明示入力として渡す。script 側の既定値に producer 前提を保持しない。

      - REQ 行IDの書式検証は桁数を固定しない許容書式（traceability checker 契約と同じ REQ-{NNNN}-{MMM} 形式）で行い、存在と有効性の検証（REQ-030-028 の規律）と組み合わせる
      - producer 固有のゲート（generate_indexes、検証エンジン cli.ts（--changed）、traceability-check 等）を必須とする場合、script は当該ゲート実行体の配布先での存在を検査してから起動する。欠落時は fail-closed で報告し、正規の代替経路（証跡化、手動相当手順、対照実行による悪化ゼロ件の機械証明）への切替を報告 JSON に含める。代替経路の履行なしに検査を省略して成功扱いとしない
      - 横断依存検査（inspect_cross_dependencies.ts）の `--root` 等のパス引数は、Windows と Unix 系 shell のパス形式の違い（Git Bash の `/c/...` 形式等）を検出または正規化して受け付ける。正規化不能な形式は検査不能（detection_unavailable）として通過させず、形式エラーとして報告し、形式の違いだけで検出不能とならない
      - 本節の規律は case-ready、case-close の機械工程 script 呼び出しにも同一に適用される（各 Design の既有の同一規律参照を維持する）

      #### 対象 REQ 行が0件の案件の正規の入力構成と前提の検証の順序（REQ-029-017）

      機械工程の入力構成と前提の検証の順序（全試験の前に案件の構成・入力の検証）を Design へ反映する。

      - 対象 REQ 行が0件の案件（Decision のみの作成・変更など）を正当な案件の構成として扱う。機械工程の入力検証に、REQ 行の変更を伴わない案件の正規の入力構成（対象の集合が空であることを明示したうえでの、全体を対象とする検査の mode）を加える。既存の代替経路（REQ-029-014〜016）は救済として維持し、正規の入力構成の追加をもって廃止しない
      - 検査の前提を、高価な全試験の前に確認する。機械工程の各 phase で、案件の構成と入力の前提の検証を全試験の起動より先に実行し、前提が満たされない失敗が早い段階で確定する順序にする。実行する検査の総数は減らさない（検査の省略ではなく、失敗を検出する順序の是正）
  - id: ACT-DESIGN-004
    artifact: design
    operation: update
    target: docs/designs/integrity/integrity-rule-catalog.md
    target_design:
      operation: update
      domain: integrity
      slug: integrity-rule-catalog
    target_area: "整合性ルールカタログ"
    source_items: [AG-007]
    content: |
      # 整合性ルールカタログ

      整合性検査の全ルールのスキーマ定義とルールインデックスを維持するカタログ（REQ-001-008）。
      各ルールの15フィールド詳細は [rules/](rules/) サブディレクトリの個別ファイル `IR-NNN-{slug}.md` に配置する（v2:REQ-0155-007 局所物理分離）。

      > **リポジトリローカル文脈**: 整合性検査は `/repo/docs-check` コマンドと `repo-agentdev-integrity` skill により実行されるリポジトリローカル自己監査である（REQ-001）。
      > AgentDevFlow の consumer 配布対象外。

      ## スキーマ

      | Field | 型 | 説明 |
      |-------|------|------|
      | rule_id | string | 一意識別子 (例: IR-001) |
      | description | string | ルールの説明 |
      | severity | enum | strict / heuristic / observation |
      | category | enum | document-drift / broken-reference / obsolete-structure / canonical-conflict / workflow-gap / integrity-rule-gap |
      | detection_method | string | 検出方法（正規表現、構造解析、存在確認等） |
      | affected_artifacts | list[str] | 対象アーティファクト種別 |
      | related_req | list[str] | 関連 REQ ID |
      | related_design | list[str] | 関連 Design ファイル |
      | gate_level | enum | full-audit / delta-guard / impact-guard |
      | false_positive_risk | string | 誤検知リスクと対策 |
      | regression_test | string | 回帰テストの有無、ID |
      | finding_route | enum | intake / intake+learning / req-define / learning / none |
      | triage_action | string | 新規検出時の対応アクション |
      | last_verified | date | 最終検証日 |

      ### IR 属性モデル（DEC-013）

      DEC-013 AG-009 により、`lifecycle_state`、`enforcement_mode`、`baseline_status` は現行 IR 属性から削除した。
      「現存 IR = 現行 = executable detector」を成立させ、`active+none` の恒久状態を禁止する。
      廃止済み IR の file-backed tombstone（IR-011 型）は AG-008 により物理削除し、`lifecycle_state: superseded` 等の表現を使わない。
      識別子の再利用禁止は `foundations/numbering-policy.md` が保持し、履歴性は Git で担保する。

      baseline による既知/新規分類（finding-baseline 分類）と恒久免除レジストリは撤廃済みである（REQ-010-074/079、Epic #4126 Phase 4）。
      検出違反は免除せず全件を新規扱いで報告し、対象ファイル側の直接修正で即時解消する。
      本カタログは baseline 分類を再定義しない。

      `severity` と `gate_level` は独立した属性とする（REQ-036-022）。
      IR lifecycle の代替とせず、実行可能 detector を持つ現行 IR の実行特性を表す。

      > **フィールド数**: 15 field から 12 field へ縮約した（`lifecycle_state`、`enforcement_mode`、`baseline_status` を削除）。
      > 本カタログ「メタ整合性」の `フィールド数 ≥ 15` は DEC-013 適用後の実態へ更新する。

      #### 機械検査／文章のみ分類と実装・試験パスの記載形式（B3-1）

      - IR 規則文書（rules/IR-NNN-*.md）は detection_method として機械検査／文章のみの分類を保持する。分類は全規則について先に確定し、未確定0件を記録した上で本契約を適用する
      - 機械検査に分類された規則の文書には、実装（checker）と試験（test）の正確なパスを機械検査可能な形式で記載する。パスの実在と、checker 出力に含まれる規則識別子（REQ-047-011）との一致を機械検査で確認できる
      - 文章のみに分類された規則には「文章のみ」分類を明記し、一律のパス記載を要求しない
      - 機械可読な定義として記述したものは、実行時の強制箇所が当該定義を消費する（検出用ビューとして独立所有を同期条件で明示したものはこの限りでない。agentdev-gh ローカル版 rules yaml と実行器の関係を含む。G-007 解消）

      ## regression_test フィールド運用方針

      IR-NNN（個別 integrity rule）の `regression_test` フィールドは以下の運用方針に従う。

      | 表記 | 使用場面 | 備考 |
      |---|---|---|
      | `(未実装)` | 回帰テストが未実装の場合 | 現状記載として優先。Design 原則（現在どう動作しているか）に整合 |
      | 空欄 | 回帰テストが適用外、または判定不能の場合 | 「(追加予定)」は使用しない |
      | （fixture や検証手続きの実体記述） | 回帰テストが実装済みの場合 | 実在するテストデータ、検証手続きを記述 |

      **禁止表記**: `(追加予定)`。
      将来実装計画を含み、Design 原則（現在設計、契約記述に限定）に対し境界ケース。
      既存 IR-025〜IR-051 で `(追加予定)` を使用している場合は `(未実装)` へ統一する。

      **新規 IR 作成時**: `regression_test` フィールドは原則 `(未実装)` で開始し、回帰テスト実装後に実体記述へ更新する。

      ## ルールインデックス

      各ルールの15フィールド詳細は [rules/](rules/) サブディレクトリの個別ファイル `IR-NNN-{slug}.md` を参照（v2:REQ-0155-007 局所物理分離、REQ-001-008）。
      catalog はスキーマ定義とインデックスを維持する。

      IR-059（distribution-reference-boundary）の canonical 参照は REQ-029 と `integrity/distribution-boundary.md` である。配布物参照境界の検出脈絡は REQ-029-001..008 と `integrity/distribution-boundary.md` が所有する。

      IR エントリ一覧は rules/index.ts のレジストリから `generate_indexes.ts` が自動生成する（SC-002 Phase C、IR-061、DEC-065 決定3）。
      直接編集は行わない（手編集は再生成により上書きされる）。

      <!-- AUTOGEN:BEGIN:id=catalog-ir-entries -->
      - [IR-001: 現行 REQ frontmatter id ↔ ファイル名](rules/IR-001-req-frontmatter-id-filename.md)
      - [IR-002: 現行 REQ 必須 frontmatter fields](rules/IR-002-req-required-frontmatter.md)
      - [IR-004: REQ index ↔ 現行 REQ 一致](rules/IR-004-req-index-actual-consistency.md)
      - [IR-007: Skill frontmatter name ↔ dir](rules/IR-007-skill-name-dir-match.md)
      - [IR-008: Skill references/ 存在](rules/IR-008-skill-references-existence.md)
      - [IR-013: 完了報告種別実在](rules/IR-013-variant-path-existence.md)
      - [IR-016: Source/projection 整合性](rules/IR-016-source-projection-integrity.md)
      - [IR-024: Command README ↔ 実体](rules/IR-024-command-readme-actual.md)
      - [IR-044: REQ/Design 境界違反検出](rules/IR-044-req-spec-boundary-violation-detection.md)
      - [IR-053: gh 直接記述検出](rules/IR-053-gh-direct-invocation-detection.md)
      - [IR-055: runtime-unresolved-reference（配布物内の導入先未解決参照検出）](rules/IR-055-runtime-unresolved-reference.md)
      - [IR-056: project-extensions-integrity](rules/IR-056-project-extensions-integrity.md)
      - [IR-058: distribution-untracked-skill-reference](rules/IR-058-distribution-untracked-skill-reference.md)
      - [IR-059: distribution-reference-boundary](rules/IR-059-distribution-reference-boundary.md)
      - [IR-061: 索引類自動生成整合性](rules/IR-061-index-generation-consistency.md)
      - [IR-062: skill/command パス参照実在](rules/IR-062-reference-path-existence.md)
      - [IR-063: common-policy-identifier-invariant](rules/IR-063-common-policy-identifier-invariant.md)
      - [IR-064: unresolved-placeholder](rules/IR-064-unresolved-placeholder.md)
      - [IR-067: referenced-req-row-existence](rules/IR-067-referenced-req-row-existence.md)
      - [IR-068: skill-projection-manifest](rules/IR-068-skill-projection-manifest.md)
      - [IR-070: design-frontmatter-required-keys](rules/IR-070-design-frontmatter-required-keys.md)
      - [IR-071: integrity-rule-related-req-existence](rules/IR-071-integrity-rule-related-req-existence.md)
      <!-- AUTOGEN:END -->
      ## メタ整合性

      本カタログ自体の整合性を以下で担保する:
      - 各ルールのフィールド数 ≥ 12（DEC-013 適用: `lifecycle_state`、`enforcement_mode`、`baseline_status` 削除）
      - 全ルールに related_req を持つ
      - gate_level が 3 層のいずれか
      - severity が strict/heuristic/observation のいずれか
  - id: ACT-DESIGN-005
    artifact: design
    operation: update
    target: docs/designs/responsibilities/req-impact-map.md
    target_design:
      operation: update
      domain: responsibilities
      slug: req-impact-map
    target_area: "同期更新が必要なケース"
    source_items: [AG-007]
    content: |
      ## 同期更新が必要なケース

      本ファイルの REQ → 影響する Rule IDs 対応（`req-impact-map-req-ir-crossref` AUTOGEN ブロック）は、IR 文書（`rules/IR-NNN-*.md`）の frontmatter / Field-Value 表の related_req から `generate_indexes.ts` が自動生成する（rule-ownership.md「対応表の機械検証への移行（B3-1）」と同一の生成経路。REQ-047-013）。

      - 新規 IR 追加・削除・関連 REQ 変更時: IR 文書の related_req を更新すれば本ブロックは次回の `generate_indexes.ts` 実行で自動追随する。本ブロックの直接編集は行わない
      - 手動の対応行列同期義務（新規 IR 追加時の本ファイル↔rule-ownership.md の双方向同期）は廃止した。rule-ownership.md 側の IR 別関連マッピング（`rule-ownership-ir-crossref`）も同一の IR 文書 frontmatter から生成される
      - IR の物理削除時（AG-008、現行の IR 登録モデルは DEC-013）: IR 文書の物理削除に伴い両 AUTOGEN ブロックから自動除外される。交叉参照の履歴は本ファイルの `## Retired cross-references` 節へ再配置する（この節のみ人手管理を維持する）

      各現行 REQ が影響する整合性ルールを記載するマップ。REQ とルールの対応関係の正は IR 文書の related_req であり、本ブロックはその逆方向導出ビューである。
  - id: ACT-DESIGN-006
    artifact: design
    operation: update
    target: docs/designs/responsibilities/req-impact-map.md
    target_design:
      operation: update
      domain: responsibilities
      slug: req-impact-map
    target_area: "IR → REQ 逆方向参照"
    source_items: [AG-007]
    content: |
      ## IR → REQ 逆方向参照

      本ファイル（REQ → 影響するルール/アーティファクト）と `../integrity/rule-ownership.md`（ルールドメイン → canonical REQ/Design）は逆方向の対応マップである。
      両者の整合性維持運用は前節「同期更新が必要なケース」に従う。

      個別 IR（IR-NNN）の対応 REQ / Design は `../integrity/rule-ownership.md` の AUTOGEN ブロック（`rule-ownership-ir-crossref`）が IR-* ファイルの frontmatter / Field/Value 表から自動生成する。
      本節は直接編集せず、`rule-ownership.md` の AUTOGEN ブロックを正とする。

      file-backed tombstone（IR-011 型）は物理削除する。
      廃止 IR の交叉参照は次節 `## Retired cross-references` へ再配置し、欠番管理は `../foundations/numbering-policy.md` が保持する。
conflict_resolutions:
  - id: CR-001
    conflict: |
      REQ-059-003（未宣言 Decision の機械検出）は検出実装を IR-061 に持つため、IR-061 の削除とともに能力が失われる。索引類自動生成の除去後も未宣言検出を残すか。
    resolution: |
      取り消す。入力計画は後方互換と代替シムを認めず、未宣言検出の IR-067 への移設は計画外のため、能力は失われるものとして REQ-059-002 と REQ-059-003 を取り消し、要件体系が現状を正確に反映するようにする。移設が必要になった場合は別の要求として取り上げる（対象外のフォローアップ候補）。利用者は設計判断を本合意に委任している。
  - id: CR-002
    conflict: |
      REQ-010-011（索引・README・規則カタログ・文書地図の件数と一覧表の整合の検証）は、生成器による再生成を主な実装とするが、手動索引の検査（REQ-010-078、エントリ存在確認）でも満たされる部分を含む。取り消すか残すか。
    resolution: |
      取り消す。行の主題は生成を前提とした件数と一覧表の整合であり、文書地図は廃止済み、残存する手動索引の検査は REQ-010-078 と REQ-010-003 が既に所有する。重複する所有を残さない。REQ-010 の適用範囲は残存行に合わせて書き換える。
  - id: CR-003
    conflict: |
      承認済み Decision は意味的に不変であり、意味変更は後継 Decision による置換が原則である。6 件の Decision に残る索引類自動生成の条項をどう扱うか。新規 Decision の作成は、削除・廃止を主題にした Decision の作成不可条件に当たる。
    resolution: |
      新規 Decision は作成しない。各条項を、上位の契約（AGENTS.md 最上位制約 1 と 9、ならびに本合意）によって無効となった条項の整理（無効条項の除去と現行規範に一致させる書き換え）と補助情報の修正に分類し、単一 Decision 内の直接改訂として実施する。承認根拠は、既存 REQ と Decision の更新・廃止・削除の設計判断を本合意に委任する利用者の実行指示と、対論型レビュー後に利用者が AG-006 を明示的に承認したことである。承認記録は Root Case Issue のコメントへ記録する（DEC-082 の前例）。Decision 番号と status と承認記録は変えない。各改訂は 1 つの Decision の内部で完結する独立の整理であり、規則が統合整理を求める「複数 Decision にまたがる部分置換」には当たらない。
  - id: CR-004
    conflict: |
      入力計画は REQ-059-004（Decision 作成時の関連 REQ の保存）の検証対応に言及していないが、その検証の宣言は削除対象の generate_indexes.test.ts が持つ。そのまま削除すると既存要件行の検証対応を失う。
    resolution: |
      計画に明記された範囲への小追加として、当該検証を templates_structure.test.ts へ移設して保全する。既存要件行の検証対応を失わせることは除去の目的に含まれないため。
  - id: CR-005
    conflict: |
      入力計画の対象一覧は docs/guides/ と README-INSTALL.md を列挙していないが、docs/guides/consumer-project-setup.md と README-INSTALL.md は削除するスクリプトと push 前検証の索引鮮度チェックに言及している。
    resolution: |
      ともに現行文書であるため、同じ基準（現行文書からの完全除去）で対象に含める。履歴記録領域は対象外のままとする。
  - id: CR-006
    conflict: |
      skill-projection-manifest.yaml の generated_at フィールドを残すか。入力計画は、IR-068 が必須としなければ削除するとしている。
    resolution: |
      削除する。実測では manifest を読むのは IR-068 と投影の検査のみで、generated_at を参照する検査はなく、自動生成をやめた後に更新日時を手動で維持する意味がない。
  - id: CR-007
    conflict: |
      実装を複数の実装 PR に分割するか、単一の PR で完了するか。分割した場合、生成器の削除と配布スキルの gate の削除の間に、一部のスキルだけが削除した生成器へ依存する途中状態が main に生じ得る（self-hosting のため本 Case 自身の完了工程がその状態で動く）。
    resolution: |
      単一の実装 PR で完了する。scale は large と判定し、実装 PR の内部で作業単位に分割する。Issue 階層は case-open が決定するが、単一 Issue を想定した分解情報を case_open_hints に渡す。
  - id: CR-008
    conflict: |
      削除により対応宣言を失う存続要件行の任意登録を Definition PR で行うか実装 PR で行うか。トレーサビリティポリシーは、宣言が実在する行は登録しないと定める。
    resolution: |
      実装 PR で行う。宣言の喪失は実装の変更（Design 文書と試験の削除）と同時に生じるため、廃止に伴う任意登録として同じ PR で登録する（REQ-010-071 等の前例）。Definition PR では取り消し行の登録の除去と REQ-129 行の検証の任意登録のみを行う。
  - id: CR-009
    conflict: |
      本合意は既存の正規成果物への重要変更を含む。要件行 7 件の取り取消し、承認済み Decision 6 件の直接改訂、要件行 4 行の言い換えと適用範囲の変更です。
    resolution: |
      重要変更の通知の規約に従い、変更する理由、変更の内容、想定される影響、確定している事項と未確認の事項を、ドラフト保存より先に利用者への実行出力として通知した。通知は承認の代替ではない。承認根拠は既存 REQ と Decision の更新・廃止・削除の設計判断を委任する利用者の実行指示と、対論型レビュー後に利用者が AG-006 を明示的に承認したこと（CR-003）である。未確認の事項（削除により宣言を失う行の最終集合、実測で確定する対象ファイル）は実装 PR の検証で確定する。
operation_units:
  - ou_id: OU-001
    target_req: REQ-129
    operation: create
    scale: large
    depends_on: []
    recommended_order: 1
    issue_policy: single
result: {}
test_strategy:
  - id: TS-001
    target_item: AG-001
    verification: |
      実装 PR の branch 上で、AG-001 (1) から (4) に列挙した資産のパスが存在しないことをファイルの存在確認で確かめる。対象範囲（src/、scripts/、.opencode/、.agentdev/extensions/、AGENTS.md、README-INSTALL.md、docs/ のうち docs/reports/ を除く、traceability/）に対して、除去対象の識別子（AUTOGEN、generate_indexes、check_autogen_freshness、generateIndexes、autogen-freshness、requiresIndexRegeneration、buildAutogenLineMask、IR-004、IR-061、index-auto-generation）を大文字小文字を区別しない全文検索で数える。除外するのは docs/reports/ と .agentdev/backlog/ のみとする。
    pass_criteria: |
      列挙した資産のパスがすべて存在せず、全文検索のヒットが 0 件であること。1 件でもパスの存在またはヒットがあれば不合格とする（反例）。履歴記録領域のヒットは数えない。
  - id: TS-002
    target_item: AG-002
    verification: |
      docs/INDEX.md、docs/requirements/INDEX.md、docs/decisions/INDEX.md、docs/designs/integrity/integrity-rule-catalog.md、docs/designs/integrity/rule-ownership.md、docs/designs/responsibilities/req-impact-map.md の 6 文書について、AUTOGEN:BEGIN と AUTOGEN:END のマーカーを検索し、見出しの一覧（行頭が # の行）を読んで AG-002 (1) の末期状態と突合する。削除した Design 6 文書のパスの不存在と、docs/designs/INDEX.md から該当行が除かれていることを確認する。docs/designs 配下の相対リンクの解決を検証エンジン（cli.ts）の全量実行で確認する。
    pass_criteria: |
      対象範囲の AUTOGEN マーカーが 0 件、各文書の見出し構成が AG-002 (1) と一致し、削除した文書へのリンクが 0 件で cli.ts が終了コード 0 であること。マーカーの残存、静的に残置されたブロック、削除した文書への解決しないリンクがあれば不合格とする。
  - id: TS-003
    target_item: AG-003
    verification: |
      AG-003 に挙げた Design、guide、AGENTS.md、README-INSTALL.md、docs-check command、拡張定義、push 前検証について、TS-001 と同じ識別子の全文検索と、整合性ルールの登録数の記述（20 以外の件数）の検索を行う。scripts/git-hooks/pre-push の本文を読み、索引鮮度検査の step がなく 2 段構成であることを確認する。AGENTS.md と README-INSTALL.md と docs-check command の該当箇所を読み、索引鮮度チェックへの言及がないことと配布物ゼロ汚染の機械強制の記述が残っていることを確認する。
    pass_criteria: |
      全文検索が 0 件、登録数の記述がすべて実態と一致し、push 前検証が 2 段で索引鮮度検査を含まないこと。残存する言及や索引鮮度検査の step があれば不合格とする。
  - id: TS-004
    target_item: AG-004
    verification: |
      検証エンジン（cli.ts）を全量実行し、IR-071、IR-068、IR-016、IR-067 の検出がないことを確認する。src/common/skills/repo-agentdev-integrity/scripts/ で bun test を実行し、parseBodyTableArray の移設先と IR-071 の試験、AUTOGEN 行マスクを除いた後の試験が合格することを確認する。templates_structure.test.ts に Decision テンプレートの関連REQ初期値の検証が移設され、coverage --req REQ-059-004 で REQ-059-004 の検証関係が確認できることを確かめる。skill-projection-manifest.yaml に generated_at がなく、投影 copy と原本の差分がないことを確認する。
    pass_criteria: |
      cli.ts が終了コード 0、bun test が全件合格、REQ-059-004 の検証関係が実在し、generated_at がなく投影の差分がないこと。いずれかの検出、試験の失敗、検証関係の喪失、投影の不整合があれば不合格とする。
  - id: TS-005
    target_item: AG-005
    verification: |
      docs/requirements/ の REQ-010、REQ-059、REQ-061、REQ-117、REQ-123、REQ-125、REQ-128 を読み、取り消した 7 行が要件表に存在しないこと、書き換えた 4 行の文言が AG-005 (2) と一致すること、適用範囲と冒頭の宣言が AG-005 (3)(4) と一致することを確認する。agentdev-req-file-manager の references/numbering-and-validation.md「要件行の既知欠番の記録」表に AG-005 (5) の 7 行の追記があることを確認する。書込み時引用識別子実在検証（check-req-row-existence）と検証エンジン（cli.ts）の全量実行を行う。
    pass_criteria: |
      すべての確認が成立し、check-req-row-existence が ok で、cli.ts が終了コード 0（IR-067 のエラー 0 件）であること。取り消し行の残存、文言の不一致、欠番表の欠落、参照エラーがあれば不合格とする。
  - id: TS-006
    target_item: AG-006
    verification: |
      docs/decisions/ の DEC-072、DEC-065、DEC-039、DEC-082、DEC-062、DEC-066 について、変更の前後の差分を読み、AG-006 に挙げた箇所だけが変わり、決定番号、status（accepted）、承認記録、対象外の決定の意味が変わっていないことを確認する。agentdev-decision-file-manager の承認済み Decision 直接編集チェックリスト（references/validation-and-consistency.md）の事前確認と事後確認を行う。承認記録が Root Case Issue のコメントに記録されていることを確認する。
    pass_criteria: |
      差分が AG-006 の範囲と一致し、チェックリストの全項目が成立すること。範囲外の変化、status の変化、決定の意味の変更と解釈できる条項の追加があれば不合格とする。
  - id: TS-007
    target_item: AG-007
    verification: |
      設計 PR の branch 上で、取り消した行の 7 ID（REQ-010-011、REQ-010-059、REQ-059-002、REQ-059-003、REQ-061-037、REQ-117-011、REQ-123-004）を docs/（docs/reports/ を除く）、traceability/、.agentdev/extensions/ で全文検索する。AG-007 に挙げた編集箇所を読んで反映を確認する。検証エンジン（cli.ts）の全量実行と traceability check を実行する。
    pass_criteria: |
      7 ID の検索が 0 件、編集箇所がすべて反映され、cli.ts が終了コード 0 で、traceability check に変更に起因する増分がないこと。1 件でも参照が残れば不合格とする。
  - id: TS-008
    target_item: AG-008
    verification: |
      変更前（基準コミット）と変更後で traceability check と coverage --req（対象行を指定）を実行して結果を対照する。traceability/policy.yaml に取り消し行の登録がなく、REQ-129 の各行の検証についての任意登録があり、宣言を失った存続行の登録があることを確認する。削除したファイルのパスをキーとする sidecar エントリが 0 件であることを確認する。
    pass_criteria: |
      検出結果に変更に起因する増分がなく（既知の検出結果の件数は増えない）、登録と除去が AG-008 と一致すること。変更に起因する missing-design、missing-verification、policy の不正、malformed-declarations があれば不合格とする。
  - id: TS-009
    target_item: AG-009
    verification: |
      実装 PR の branch 上で最終検証を実行する。検証エンジン（cli.ts）の全量実行、検証エンジンのテストスイート（bun test ./src/common/skills/repo-agentdev-integrity/scripts/）、変更を受けた配布スキルの scripts のテストと型検査（agentdev-workflow-case-open、agentdev-workflow-case-ready、agentdev-workflow-case-close、agentdev-artifact-validation、agentdev-decision-file-manager のうち tsconfig.json と package.json を持つ scripts）、TS-001 から TS-004 までの検証、traceability check の対照を実行する。実装 branch の push で push 前検証（2 段）が通り push がブロックされないことを確認する。Root Case Issue と実装 PR の本文に DEC-067 準拠の記載（目的、仮説、対象範囲、維持条件、問題判明時の処置、再評価条件）があることを確認する。
    pass_criteria: |
      すべてのコマンドが終了コード 0 で合格し、push 前検証が通り、本文の記載があること。1 つでも不合格やブロックがあれば不合格とする。
    on_failure: |
      fix-and-reverify（既定の処置）。ただし除去によって失われた検証能力のうち復元に新規の恒久統制を要するものは record-in-findings とし、対象外のフォローアップ候補として報告する（未宣言 Decision の機械検出が該当する）。新規の恒久統制を追加して検証を通さない。
realization_actions:
  - id: RA-001
    concern: |
      検証エンジン本体からの索引生成・鮮度検出・索引整合規則の除去と投影の同期
    responsibility: |
      索引類自動生成機構の実装と試験、規則の登録、AUTOGEN 行マスクの lib、SKILL.md、manifest のヘッダ記述を除去する。原本（src/common/skills/repo-agentdev-integrity/）と投影 copy（.opencode/skills/repo-agentdev-integrity/）を同じ変更で一致させる。parseBodyTableArray を lib/ 配下へ移設する。整合性ルールの登録数の記述を登録実態に合わせる。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/generate_indexes.ts と scripts/generate_indexes/ 配下（削除）"
      - "src/common/skills/repo-agentdev-integrity/scripts/check_autogen_freshness.ts と scripts/tests/check_autogen_freshness.test.ts（削除）"
      - "src/common/skills/repo-agentdev-integrity/scripts/tests/ の generate_indexes に係る test.ts（削除。Decision テンプレートの関連REQ初期値の検証は templates_structure.test.ts へ移設）"
      - "src/common/skills/repo-agentdev-integrity/rules/ir-004.ts、rules/ir-061.ts（削除）、rules/index.ts（登録の除去、22 から 20）、rules/ir-067.ts（AUTOGEN 行マスクの呼び出しの除去）"
      - "src/common/skills/repo-agentdev-integrity/lib/（AUTOGEN 行マスクの除去、parseBodyTableArray の移設先）"
      - "src/common/skills/repo-agentdev-integrity/scripts/tsconfig.json、SKILL.md、data/skill-projection-manifest.yaml"
      - ".opencode/skills/repo-agentdev-integrity/（投影 copy の同期）"
      - "正規所有 Design: docs/designs/integrity/integrity-engine-plugin-architecture.md、docs/designs/integrity/checker-execution-contracts.md"
    intent: |
      生成器と鮮度検出と索引整合規則を検証エンジンから取り除き、残る 20 規則の検査と IR-071・IR-068・IR-016 の検査が従来どおり成立する状態にする。
    verification_refs: [TS-001, TS-004, TS-009]
    source_items: [AG-001, AG-004]
  - id: RA-002
    concern: |
      生成物と索引類自動生成専用 Design の除去
    responsibility: |
      AG-002 (1) の 6 文書から AUTOGEN ブロックと周辺記述を内容ごと除く。索引類自動生成専用の Design 6 文書を物理削除し、docs/designs/INDEX.md の該当行を除く。索引とカタログを手動管理の文書として成立させる。
    ownership_hints:
      - "docs/INDEX.md、docs/requirements/INDEX.md、docs/decisions/INDEX.md"
      - "docs/designs/integrity/integrity-rule-catalog.md（catalog-ir-entries）"
      - "docs/designs/integrity/rule-ownership.md（rule-ownership-ir-crossref、「IR 別関連マッピング（自動生成）」節）"
      - "docs/designs/responsibilities/req-impact-map.md（req-impact-map-req-ir-crossref、「影響マトリックス（Impact Matrix）」節）"
      - "docs/designs/integrity/index-auto-generation.md、autogen-freshness-gate.md、references/active-generation-contracts.md、references/generation-rules.md、rules/IR-004-req-index-actual-consistency.md、rules/IR-061-index-generation-consistency.md（削除）"
      - docs/designs/INDEX.md
    intent: |
      生成物を現行文書から除き、索引とカタログを手動管理の文書として成立させる。
    verification_refs: [TS-002]
    source_items: [AG-002]
  - id: RA-003
    concern: |
      配布スキル・拡張定義・push 前検証・導入系 script から再生成 gate と鮮度検査を除くこと
    responsibility: |
      索引再生成 gate、鮮度検査、計測日収束 step とその入力契約、手順契約、試験を配布スキルから除く。拡張定義と push 前検証と docs-check command を現在の姿に合わせる。導入系 script と自己検証資産から索引再生成の入力契約を除く。
    ownership_hints:
      - "src/common/skills/agentdev-artifact-validation/（scripts/src/ 配下の gate 実行契約と markdown-structure、check-req-row-existence、check-entry-existence の各 script、SKILL.md、scripts/tests/）"
      - "src/common/skills/agentdev-workflow-case-open/（scripts/src/prepare_definition_pr.ts、scripts/lib/gate-execution.ts、references/definition-pr-and-idempotency.md、scripts/tests/）"
      - "src/common/skills/agentdev-workflow-case-ready/（scripts/src/accept_definition_checks.ts、scripts/lib/gate-execution.ts、SKILL.md、references/readiness-and-cleanup.md、scripts/package.json、scripts/tests/）"
      - "src/common/skills/agentdev-workflow-case-close/（scripts/src/close_mechanical_steps.ts、scripts/lib/gate-execution.ts、scripts/README.md、references/docs-and-design-promotion.md、scripts/tests/）"
      - "src/common/skills/agentdev-workflow-case-run/（SKILL.md、references/delegation-and-result.md）"
      - "src/common/skills/agentdev-decision-file-manager/references/（readme-views-and-checklist.md、related-reqs-management.md）"
      - src/common/skills/agentdev-quality-gates/references/case-run-pre-delegation-staleness-check.md
      - src/common/skills/agentdev-workflow-req-define/references/steps-requirement-development.md
      - ".agentdev/extensions/skills/agentdev-workflow-case-close.yaml"
      - "scripts/git-hooks/pre-push、scripts/install.ps1、scripts/self/ 配下"
      - ".opencode/commands/repo/docs-check.md"
    intent: |
      どの工程も索引の再生成と鮮度の確認に依存しないようにし、push 前検証を全量整合性検査とテストスイートの 2 段にする。配布物ゼロ汚染の機械強制は維持する。
    verification_refs: [TS-001, TS-003, TS-009]
    source_items: [AG-001, AG-003]
  - id: RA-004
    concern: |
      周辺文書の現在の姿への合わせ込み
    responsibility: |
      Design、guide、docs/knowledge、AGENTS.md、README-INSTALL.md の索引類自動生成への言及を除く。削除する Design と規則文書へのリンクと参照を除く。
    ownership_hints:
      - "AGENTS.md、README-INSTALL.md、docs/guides/consumer-project-setup.md"
      - "docs/designs/integrity/（integrity-engine-plugin-architecture.md、local-verification-gates.md、test-impact-detection-gate.md、checker-execution-contracts.md、integrity-rule-catalog.md、rule-ownership.md、references/ 配下の catalog-rule-notes.md、docs-check-scope.md、detection-exclusions.md、rules/ 配下の IR-067 と IR-071 の規則文書）"
      - "docs/designs/foundations/（numbering-policy.md、patterns.md、document-model.md、runtime-execution-model.md）"
      - docs/designs/responsibilities/req-impact-map.md
      - "docs/designs/quality/quality-gate-model.md、docs/designs/skills/agentdev-artifact-validation.md"
      - "docs/designs/commands/case-ready.md、docs/designs/commands/ 配下の case-open・case-close・case-run・case-auto の各 references、docs/designs/workflows/references/execution-unit-construction.md、docs/designs/INDEX.md"
      - "docs/knowledge/ 配下（言及がある場合）"
    intent: |
      現行文書が現在の姿だけを記述する。
    verification_refs: [TS-003]
    source_items: [AG-003]
  - id: RA-005
    concern: |
      実装に伴うトレーサビリティ宣言の整理
    responsibility: |
      削除したファイルの sidecar エントリを除く。宣言を失った存続要件行を廃止に伴う任意登録として traceability/policy.yaml へ登録する。policy.yaml の注釈に残る削除済み試験名を除く。変更の前後の traceability check の対照で増分がないことを確認する。
    ownership_hints:
      - "traceability/policy.yaml（検証の任意登録へ REQ-001-026、REQ-001-028、REQ-047-013、REQ-059-001、REQ-059-005、実装の任意登録へ REQ-047-013、設計の任意登録へ REQ-103-022。ドラフト作成時点の実測値であり実装時に確定）、traceability/req-125-large-design-index-split.yaml と traceability/repo-agentdev-integrity.yaml の削除ファイルをキーとするエントリ（実測で 17 件）"
      - "正規手順: src/common/skills/agentdev-traceability/（coverage --req による実測、check による対照）、src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md（手順 4.5 の参照追随）"
    intent: |
      削除によって対応宣言を失った要件行を対応のないまま放置せず、変更に起因するトレーサビリティ検査の増分を出さない。
    verification_refs: [TS-008]
    source_items: [AG-008]
  - id: RA-006
    concern: |
      Definition 変更に含める参照整合（policy・sidecar・欠番表・Design と REQ の冒頭の宣言）
    responsibility: |
      AG-007 の編集と REQ-129 行の検証の任意登録（AG-008 (1)）と欠番表への追記（AG-005 (5)）を、Definition Package の構成要素として設計 PR に含める。REQ 行の取り取消しと同じ Definition 変更として扱い、設計 PR 経由以外の適用経路を取らない。
    ownership_hints:
      - "traceability/policy.yaml（検証の任意登録から REQ-061-037 と REQ-123-004、設計の任意登録から REQ-010-011 と REQ-010-059 を除く各エントリと注釈行の除去。検証の任意登録の末尾へ REQ-129-001 から REQ-129-007 を追加）"
      - "traceability/agentdev-workflow-case-open.yaml（REQ-117-011 の 2 エントリ）"
      - "traceability/repo-agentdev-integrity.yaml（REQ-123-004 の 11 エントリ）"
      - "src/common/skills/agentdev-req-file-manager/references/numbering-and-validation.md（「要件行の既知欠番の記録」表への 7 行の追記）"
      - "docs/requirements/REQ-117.md と REQ-123.md（冒頭の ADF-COVERS(design) 宣言）"
      - "docs/designs/integrity/checker-execution-contracts.md と index-auto-generation.md（冒頭の ADF-COVERS 宣言）"
      - "正規手順: src/common/skills/agentdev-workflow-case-open/references/root-case-and-definition-package.md（手順 1.5、2、3、4.5、4.6）"
    intent: |
      取り消した要件行の参照と宣言を Definition 変更の時点で一括して解消し、設計 PR の push 前検証と case-ready の完全性ゲートを通過させる。
    verification_refs: [TS-005, TS-007, TS-008]
    source_items: [AG-005, AG-007, AG-008]
  - id: RA-007
    concern: |
      最終検証と記録
    responsibility: |
      ゼロ残存の全文検索、cli.ts、bun test、型検査、push 前検証、traceability check の対照を実行し、結果を Root Case Issue と実装 PR に記録する。DEC-067 準拠の記載を Root Case Issue と実装 PR の本文へ入れる。
    ownership_hints:
      - "src/common/skills/repo-agentdev-integrity/scripts/cli.ts、scripts/git-hooks/pre-push、src/common/skills/agentdev-traceability/scripts/（check.ts、coverage.ts）"
    intent: |
      除去の完了を機械的な検証で確定し、意思決定の根拠を Issue と PR から再構成できるようにする。
    verification_refs: [TS-009]
    source_items: [AG-009]
review_dispositions:
  - id: RD-001
    source_item: "入力計画の削除候補に挙げられていた語彙 registry の Design 文書（vocabulary-registry.md）"
    disposition: not_applicable
    reason_code: target_not_found
    reason: |
      入力計画の削除候補に挙げられていた語彙 registry の Design 文書（vocabulary-registry.md）は実在せず、REQ-124-003 の変更で参照が除かれている。削除対象は実在する 6 文書に確定した。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-002
    source_item: "入力計画 Phase 1.1 の移設先の選択肢（parseBodyTableArray を ir-071.ts へ移動する案）"
    disposition: rejected
    reason_code: alternative_not_selected
    reason: |
      入力計画 Phase 1.1 の移設先の選択肢のうち ir-071.ts への移動は採用しなかった。規則ファイルを薄く保ち、Markdown 表の読み取りを複数の呼び出し元から共有できる lib/ 配下への移設を採用した。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/rules/ir-071.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-003
    source_item: "未宣言 Decision の機械検出（REQ-059-003）を IR-067 へ移設する案"
    disposition: rejected
    reason_code: out_of_scope
    reason: |
      未宣言 Decision の機械検出（REQ-059-003）の IR-067 への移設は、入力計画の方針（後方互換と代替シムを残さない）の範囲外であり、新規の恒久統制の追加になる。能力は失われるものとして取り消し、必要になった場合は別の要求で取り上げる。
    evidence:
      path: src/common/skills/repo-agentdev-integrity/rules/ir-061.ts
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-004
    source_item: "入力計画の方針『歴史ログ（docs/reports/、.agentdev/backlog/）は対象外』"
    disposition: covered
    reason_code: adopted_as_constraint
    reason: |
      入力計画の方針である履歴ログの対象外は、AG-001 の対象外の規定と最終検証の除外範囲に反映した。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
  - id: RD-005
    source_item: "対論型レビュー（agentdev-adversarial-review）の STEP-8 での呼出（独立 2 系統の Reviewer）"
    disposition: not_applicable
    reason_code: review_call_failed
    reason: |
      対論型レビューの呼出は 2 回とも結果を回収できなかった。1 回目は審議中に実行基盤のタスクが消失してセッションの再開もできず、2 回目は結果の回収操作が中断された。利用不能として本欄に記録し従来フローを維持する。呼出失敗を理由に対象案を自動承認・自動棄却せず、既存の機械検査（旧文一致による組立証拠 38 件、証拠照合、YAML 読み戻し、REQ 行への境界シグナル語走査、未確定マーカー走査、対応宣言の実測）は省略していない。利用者の指示により再実行せずに保存する。代替自己反証は次のとおりである。(1) 却下案と却下理由。新規 Decision による置換は、削除・廃止を主題にした Decision の作成不可条件に抵触する。実装の複数 PR 分割は、生成器の削除と gate の削除の間に中途状態を生じる（CR-007）。未宣言検出の IR-067 への移設は、代替シムと新規の恒久統制になる（RD-003）。取り消し対象の行を注記付きで残すことは、現行要件に存在しない機構を要求させ続ける（AGENTS.md 最上位制約 9）。(2) 緩和策と適用。上記の機械検査に加え、言い換え 4 行の設計対応の事前確認（4 行とも設計対応の宣言が残ること）を適用した。独立レビューは後続工程で実行できる（case-open 以降のレビュー、または Definition PR のレビュー）。(3) unresolved な本質的争点の確認。自律判断の範囲では未解決の本質的争点はない（CR-001 から CR-009 で解消し、AG-006 は利用者が承認した）。独立レビュー未実施による見落としの可能性は、残留リスクとして残る。
    evidence:
      path: null
      section: null
      checked_at_commit: null
    related_removed_items: []
assembly_evidence:
  - {"target_file":"docs/requirements/REQ-010.md","target_content_sha256":"5092857444ce98aea5446ef3119297b0e71f65254f2a2fe44b7f068f7c02d8e0","check_scope":{"heading":"## 要件","start_line":17,"end_line":53},"execution_conditions":{"operation":"replace","old_text_sha256":"3d095fa42c40b47ad7d07673314f011156a2468bcabc53448373c4e1b4b039b5","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.352Z"}
  - {"target_file":"docs/requirements/REQ-010.md","target_content_sha256":"5092857444ce98aea5446ef3119297b0e71f65254f2a2fe44b7f068f7c02d8e0","check_scope":{"heading":"## 要件","start_line":17,"end_line":53},"execution_conditions":{"operation":"replace","old_text_sha256":"66fb73945f05e44feeed50b7ecdf3b54993bad7258965948d1472e13ed2e5330","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.355Z"}
  - {"target_file":"docs/requirements/REQ-010.md","target_content_sha256":"5092857444ce98aea5446ef3119297b0e71f65254f2a2fe44b7f068f7c02d8e0","check_scope":{"heading":"## 要件","start_line":17,"end_line":53},"execution_conditions":{"operation":"replace","old_text_sha256":"8e5417e994a91d147324f897ce93c8c4ed2fdae939c0b39497323b15ae4047fc","new_text_sha256":"45de659993009e1eee0f398b235f2cae5cbe5eb7638b115080b21b6a752ae319","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.356Z"}
  - {"target_file":"docs/requirements/REQ-010.md","target_content_sha256":"5092857444ce98aea5446ef3119297b0e71f65254f2a2fe44b7f068f7c02d8e0","check_scope":{"heading":"## 適用範囲","start_line":54,"end_line":69},"execution_conditions":{"operation":"replace","old_text_sha256":"21f85ed99dd4f76f734732ee09bf83574a2a966698e5a2b1dc59d23b900d46e8","new_text_sha256":"53ea1b24991ea59d134b6a414d3b5454fb932e56e6890e9ab7a84cd509098cea","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.358Z"}
  - {"target_file":"docs/requirements/REQ-010.md","target_content_sha256":"5092857444ce98aea5446ef3119297b0e71f65254f2a2fe44b7f068f7c02d8e0","check_scope":{"heading":"## 適用範囲","start_line":54,"end_line":69},"execution_conditions":{"operation":"replace","old_text_sha256":"b4d38dc52c4245c8db0d6ed304b67be8f54ac886b07f3ada56fd4349be78d6fb","new_text_sha256":"bc0da0e32091d505d169915ca983ebcf9ba1da76689eb43da50f90e7b00af402","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.359Z"}
  - {"target_file":"docs/requirements/REQ-059.md","target_content_sha256":"3ee06263e41d785e19d8b7ba9ec2f6fb1b742c43d0379b839fc56eddd04b10e2","check_scope":{"heading":"## 要件","start_line":14,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"ac72cbb3721ec0d94a01b4758b1b7b540c3063cb4909bb250c9e9906767dd4a5","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.361Z"}
  - {"target_file":"docs/requirements/REQ-059.md","target_content_sha256":"3ee06263e41d785e19d8b7ba9ec2f6fb1b742c43d0379b839fc56eddd04b10e2","check_scope":{"heading":"## 要件","start_line":14,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"68620581adb26b285689c643e6cf1cce209cef19b28784cba9dad8e7c2316f23","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.362Z"}
  - {"target_file":"docs/requirements/REQ-059.md","target_content_sha256":"3ee06263e41d785e19d8b7ba9ec2f6fb1b742c43d0379b839fc56eddd04b10e2","check_scope":{"heading":"## 要件","start_line":14,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"1962ef783b15ad122e3f8085b174069cfcf78f6d305b5cd87696657245b87f86","new_text_sha256":"4acfa927bce530d9602d386052077ac1c511057ca7fe66c169d809ffb9604934","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.362Z"}
  - {"target_file":"docs/requirements/REQ-059.md","target_content_sha256":"3ee06263e41d785e19d8b7ba9ec2f6fb1b742c43d0379b839fc56eddd04b10e2","check_scope":{"heading":"## 適用範囲","start_line":25,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"1f2fd55e91b119b30de8705fc615d89e1b99dba41c1d982ce8ad04dfc66a34a3","new_text_sha256":"bce555ec14f1e3c686b89c44a3af35370f31050a28db89fc310bfc19bb2fcd52","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.363Z"}
  - {"target_file":"docs/requirements/REQ-061.md","target_content_sha256":"2cc33322c5fad32224da4c4d8d26afe806bd9fd07d51ac6ae5e12a03b5a2f73f","check_scope":{"heading":"## 要件","start_line":16,"end_line":76},"execution_conditions":{"operation":"replace","old_text_sha256":"29f2c97e6e92d9170531f7d7e51541242b937650403b0b1b25abd2d745b13593","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.364Z"}
  - {"target_file":"docs/requirements/REQ-117.md","target_content_sha256":"8dd01fca8ebce2ecd76e5bc58a044359f94e24da7dd2528ce6870d2ea36e656b","check_scope":{"heading":"## 要件","start_line":14,"end_line":33},"execution_conditions":{"operation":"replace","old_text_sha256":"152b8e1ad605c192fcd10401085cbb73e5264d6d8d0859245f7c764bd1c0ced5","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.366Z"}
  - {"target_file":"docs/requirements/REQ-123.md","target_content_sha256":"151836a36df171466aa10877779be8923c10bee9f1a49770f6911e356d1cb18e","check_scope":{"heading":"## 要件","start_line":14,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"ec4603994015a7e5843207284a1e7358328fdb760e505590d8ab9a58b38bbaca","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.368Z"}
  - {"target_file":"docs/requirements/REQ-123.md","target_content_sha256":"151836a36df171466aa10877779be8923c10bee9f1a49770f6911e356d1cb18e","check_scope":{"heading":"## 要件","start_line":14,"end_line":24},"execution_conditions":{"operation":"replace","old_text_sha256":"a0021759fc7bd1c4383ea6eda291bdc2f7d7cfba7ede81f76fd075e597642583","new_text_sha256":"ae5acb21d4f277fec8ed78a956ee6810981faf2895a998714cf2ba353a64641b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.370Z"}
  - {"target_file":"docs/requirements/REQ-123.md","target_content_sha256":"151836a36df171466aa10877779be8923c10bee9f1a49770f6911e356d1cb18e","check_scope":{"heading":"## 適用範囲","start_line":25,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"eb17cf7d96e2952a9c039a2674e755ccb4d51fd00ea88fdd4700750bd689405d","new_text_sha256":"467fd5cdf05ef35073468e9e89e1124427f189bdea5b7c2f66ead57be0d379ae","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.371Z"}
  - {"target_file":"docs/requirements/REQ-123.md","target_content_sha256":"151836a36df171466aa10877779be8923c10bee9f1a49770f6911e356d1cb18e","check_scope":{"heading":"## 適用範囲","start_line":25,"end_line":29},"execution_conditions":{"operation":"replace","old_text_sha256":"af6cda0cb2a8c5a17cc9748a91559338ad443daac8ee1bb31c3089d21ded7647","new_text_sha256":"f72f9fdd709bdc2245564377f6634dd4dd3e258b630dca0fd02cbfddb5fa232d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.372Z"}
  - {"target_file":"docs/requirements/REQ-125.md","target_content_sha256":"ebdc995c76dab140c93f9093b6b64afe72e32991eec7c3e681cd20542d093a2c","check_scope":{"heading":"## 要件","start_line":12,"end_line":44},"execution_conditions":{"operation":"replace","old_text_sha256":"76e949dba9bd5d9f8a00becfee6fc643297b77c971a9bc3247bc78cdcc9d4d39","new_text_sha256":"e40f04c3c91592e23aee591cb3dd2563fa78848f2d38922254be88f1aa668f07","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.374Z"}
  - {"target_file":"docs/requirements/REQ-128.md","target_content_sha256":"4accdac412a2d3e4b3a5a240012264b8f4ac663ebd3cb7e11411ec31f40eada9","check_scope":{"heading":"## 適用範囲","start_line":24,"end_line":28},"execution_conditions":{"operation":"replace","old_text_sha256":"d8df05dfe0a9706eef132fff8b7a530d51b3723bfbc948895190590858500748","new_text_sha256":"a0ba8af8e6f571099818384d3ab8b878358099093d3af1a2d3e118d03b83d453","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.376Z"}
  - {"target_file":"docs/decisions/DEC-072.md","target_content_sha256":"f9cc6405756758f3ade78d297a36124a3bca2172b22aec22e0e5cdef87b7827c","check_scope":{"heading":"## 決定","start_line":16,"end_line":21},"execution_conditions":{"operation":"replace","old_text_sha256":"2f5f08f2756e8273046b24bd3eeb305bff1cfb63e1a1e79bb18549403b4a1d9e","new_text_sha256":"eb0d5884569b398e475b89e77a068c6c575a0064ff6a72fafc173102c4cfcd57","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.378Z"}
  - {"target_file":"docs/decisions/DEC-072.md","target_content_sha256":"f9cc6405756758f3ade78d297a36124a3bca2172b22aec22e0e5cdef87b7827c","check_scope":{"heading":"## 結果、影響","start_line":22,"end_line":27},"execution_conditions":{"operation":"replace","old_text_sha256":"4a95e7a063bb15184d6f2a4ddce75adefd6a996f57ceff73bbb677a5fccbea6f","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.379Z"}
  - {"target_file":"docs/decisions/DEC-065.md","target_content_sha256":"83cf8ef5446dda1db48b99104f938c6cedc55b1c980d369f606f3518c82c57d4","check_scope":{"heading":"## 決定","start_line":17,"end_line":39},"execution_conditions":{"operation":"replace","old_text_sha256":"9ffff95f67b8825d9414497f40fbd80505e589cbf79c8dca72be4f119434d25e","new_text_sha256":"e5d6846c52e1f171dea43a0bcdde1fb7cc2a2fed2aecdd81e0781f64966286f0","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.380Z"}
  - {"target_file":"docs/decisions/DEC-065.md","target_content_sha256":"83cf8ef5446dda1db48b99104f938c6cedc55b1c980d369f606f3518c82c57d4","check_scope":{"heading":"## 結果と影響","start_line":45,"end_line":50},"execution_conditions":{"operation":"replace","old_text_sha256":"856cd334f39c27097f6667b95b690cb27d47b01eea650fc134ca9079b119b4f7","new_text_sha256":"eb0d5884569b398e475b89e77a068c6c575a0064ff6a72fafc173102c4cfcd57","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":1,"removed":2},"executed_at":"2026-12-15T06:10:32.381Z"}
  - {"target_file":"docs/decisions/DEC-039.md","target_content_sha256":"dc251f1ffaab0502d813ddf2f64049fe56fd8b019abba40db5d77f9399451a75","check_scope":{"heading":"## 背景","start_line":28,"end_line":31},"execution_conditions":{"operation":"replace","old_text_sha256":"f3c5b32b2b631f0fbf9f807e5e02a68d75091b1b53f5e83b27e5187aa61bb09d","new_text_sha256":"4b93872f7487b5426549b4a62138696c65b6d17bad03ab2df81a7fc95b3c5b65","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.383Z"}
  - {"target_file":"docs/decisions/DEC-039.md","target_content_sha256":"dc251f1ffaab0502d813ddf2f64049fe56fd8b019abba40db5d77f9399451a75","check_scope":{"heading":"## 決定","start_line":32,"end_line":51},"execution_conditions":{"operation":"replace","old_text_sha256":"b51c0cc4faab3689e17be2d0f4459d08174fc6184ccd0daaca44be0a24d10997","new_text_sha256":"25f286e8384c6fadd76bae48139d22186339a9330a51226663fec60888a67b29","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.384Z"}
  - {"target_file":"docs/decisions/DEC-039.md","target_content_sha256":"dc251f1ffaab0502d813ddf2f64049fe56fd8b019abba40db5d77f9399451a75","check_scope":{"heading":"## 決定","start_line":32,"end_line":51},"execution_conditions":{"operation":"replace","old_text_sha256":"c49c97bc4c2524748a4aca82d4a34e301756361bb281ae8e78490d442b01db1a","new_text_sha256":"6ec8e7e239090a586326583cda736906eadca8b75894c5daf01e81b206a5f56b","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.385Z"}
  - {"target_file":"docs/decisions/DEC-039.md","target_content_sha256":"dc251f1ffaab0502d813ddf2f64049fe56fd8b019abba40db5d77f9399451a75","check_scope":{"heading":"## 結果、影響","start_line":52,"end_line":55},"execution_conditions":{"operation":"replace","old_text_sha256":"12f76defc43b4491ca9f16f3f8ad40346b928d03164a47283d1854437200e324","new_text_sha256":"5bfa2935f103465a8b17695977b4c48780f184b3b6e65b0aa35773f674df5c65","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.386Z"}
  - {"target_file":"docs/decisions/DEC-082.md","target_content_sha256":"662cbf1d01ffdba2722340642e47fb2ef820ca555cef8e5224669ae02bee3f9c","check_scope":{"heading":"## 確認した事実","start_line":41,"end_line":47},"execution_conditions":{"operation":"replace","old_text_sha256":"206006d546e6178129519a2d213eb63bb1b43a33b7c8ab33100a296a1d399393","new_text_sha256":"ff883e0336104ef573a7402b8e14eb6ba82f7ccc556aa797445726f2a607df49","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.387Z"}
  - {"target_file":"docs/decisions/DEC-082.md","target_content_sha256":"662cbf1d01ffdba2722340642e47fb2ef820ca555cef8e5224669ae02bee3f9c","check_scope":{"heading":"## 決定","start_line":48,"end_line":55},"execution_conditions":{"operation":"replace","old_text_sha256":"d8cfb43d098e2ec21ca878d25f3c9971464ef7449e3f316bb85a569972d6f509","new_text_sha256":"f5777878d846de353377399623b0e45a4720e021f20523145c48c371e4a83942","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.389Z"}
  - {"target_file":"docs/decisions/DEC-082.md","target_content_sha256":"662cbf1d01ffdba2722340642e47fb2ef820ca555cef8e5224669ae02bee3f9c","check_scope":{"heading":"## 結果と影響","start_line":60,"end_line":67},"execution_conditions":{"operation":"replace","old_text_sha256":"0704627e36f3e1957b47e798f031a6fe780192714b62d7195140f0ba9d03de6f","new_text_sha256":"52625d6d982c110284adc98ae043a65148e6fdef1c0afb01b67bb38ba191609d","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.391Z"}
  - {"target_file":"docs/decisions/DEC-082.md","target_content_sha256":"662cbf1d01ffdba2722340642e47fb2ef820ca555cef8e5224669ae02bee3f9c","check_scope":{"heading":"## 維持条件と再評価条件","start_line":68,"end_line":72},"execution_conditions":{"operation":"replace","old_text_sha256":"3b635846261af87257cd7984b61e3213c46f2ff4d06039a109ac5831d0f28d47","new_text_sha256":"4031385769095111cc180b67436626842d237be624108465676e8686be19e9ec","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.392Z"}
  - {"target_file":"docs/decisions/DEC-062.md","target_content_sha256":"07f8d10129a32b64819a0e81cd3e3d9260ab0d25954366e8c652618d08bd6e7a","check_scope":{"heading":"## 影響","start_line":42,"end_line":51},"execution_conditions":{"operation":"replace","old_text_sha256":"1634c9e83f495c01103fb7e763476e48232f9e53b7734fdd15479e79164f4ed2","new_text_sha256":"4d597ac921e506b348c43a258a9ae59cfeb0b8c5250452c26d12839a5b23fb30","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.393Z"}
  - {"target_file":"docs/decisions/DEC-066.md","target_content_sha256":"303bc5963a496faae4a82ccff93b1524a1cd87d0715e161027fc1c0212dcc922","check_scope":{"heading":"## 背景","start_line":15,"end_line":21},"execution_conditions":{"operation":"replace","old_text_sha256":"ba9eee66b5ac20f1b33b4ab8035f6491382b54d5f3eb8ea1ce2115624c2b87bb","new_text_sha256":"c579d3cb5ccb00d514ba6b8aa3dbaaac02443dc8bd8ac24463a43fcec67ebd8f","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":1,"removed":2},"executed_at":"2026-12-15T06:10:32.394Z"}
  - {"target_file":"docs/designs/integrity/checker-execution-contracts.md","target_content_sha256":"450a55408bc8186410516f95a51a17c17bcfc7880a3e5832e33a1a9c39e84336","check_scope":{"heading":"## 工程連動索引再生成前置との整合","start_line":71,"end_line":78},"execution_conditions":{"operation":"replace","old_text_sha256":"f41a374bc22c6c943dedca006bb9f4c11b3b1e8c7642f746d8e01d07cb96f094","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":2,"added":0,"removed":2},"executed_at":"2026-12-15T06:10:32.397Z"}
  - {"target_file":"docs/designs/integrity/autogen-freshness-gate.md","target_content_sha256":"8577b86d7df2d7d798d60643848fa3dd5755de87076aa472e734a8bbdcc962fc","check_scope":{"heading":"## 関連","start_line":81,"end_line":87},"execution_conditions":{"operation":"replace","old_text_sha256":"961a4ebc8e545cd79155d3498a07c5641665f17eece8e384f2d5011f856d9427","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.399Z"}
  - {"target_file":"docs/designs/commands/case-open/references/script-invocation.md","target_content_sha256":"fff7ae26be552a0b86ce8ea7a4ec85a269e5241e4e1e5d60175d80911ff2132a","check_scope":{"heading":"### 機械工程の script 呼び出し契約（RU-0162）","start_line":12,"end_line":53},"execution_conditions":{"operation":"replace","old_text_sha256":"4389dfdecce659b83de307dec548fa39b6dc539d75b31839e8e06188e5d93356","new_text_sha256":"e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":0,"removed":1},"executed_at":"2026-12-15T06:10:32.401Z"}
  - {"target_file":"docs/designs/integrity/integrity-rule-catalog.md","target_content_sha256":"d1622d40a48175a1bf5c9ed26316819e9746e3b617bc4e26ca921b9928098ff5","check_scope":{"heading":"# 整合性ルールカタログ","start_line":11,"end_line":119},"execution_conditions":{"operation":"replace","old_text_sha256":"d2d84fef757478ea41d6e6fc8d5d58a1d7e9aba7b8a9914c6060ded85b57dc12","new_text_sha256":"a691e7e76a390aea97f05aff7490d7a2f2453aacf43476953abf83c641501073","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.402Z"}
  - {"target_file":"docs/designs/responsibilities/req-impact-map.md","target_content_sha256":"b1b756bfb0550364d6d7aaddb7d559a003ec106b8e0d66cd497d6211d704224f","check_scope":{"heading":"## 同期更新が必要なケース","start_line":14,"end_line":23},"execution_conditions":{"operation":"replace","old_text_sha256":"e062ea2fc7b2312e01107c3b08bc9da474756a4cc3991e7ffa8fd10da17e7373","new_text_sha256":"9f826d6f105ca9013c806e48100dc88c3c98da7728afa233cfb304a7a9945362","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.404Z"}
  - {"target_file":"docs/designs/responsibilities/req-impact-map.md","target_content_sha256":"b1b756bfb0550364d6d7aaddb7d559a003ec106b8e0d66cd497d6211d704224f","check_scope":{"heading":"## 同期更新が必要なケース","start_line":14,"end_line":23},"execution_conditions":{"operation":"replace","old_text_sha256":"a80bc930324b93016be4b66a55beaac0f568c53c897dfffe53b922da6871bd27","new_text_sha256":"ee364cac03cf5242229b1079526fb88cfcf6b74147bbce3eef17b97fca9bdd76","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.406Z"}
  - {"target_file":"docs/designs/responsibilities/req-impact-map.md","target_content_sha256":"b1b756bfb0550364d6d7aaddb7d559a003ec106b8e0d66cd497d6211d704224f","check_scope":{"heading":"## IR → REQ 逆方向参照","start_line":64,"end_line":74},"execution_conditions":{"operation":"replace","old_text_sha256":"520ecdc6fe8419efcaeba43b8bfa875fc6804ebab8d8b9d82665deba7fa46282","new_text_sha256":"eca2122171ce6fffde3b35deea3b07f2e50a3b8948b4c675cd565885315172a2","expected_old_count":1},"checker":{"name":"assemble-draft-section","version":"0.3.0","settings":{"heading_match":"exact-after-normalization","old_text_count_check":true}},"result_affecting_references":{"heading_match_rule":"search-target-area.ts compatible: normalizeTargetArea + exact match only + code-fence and HTML-comment aware scan","scan_scope":"target section only"},"checks_summary":{"pre":{"count":3,"all_ok":true},"post":{"count":3,"all_ok":true}},"diff_compact":{"changed_lines_count":1,"added":1,"removed":1},"executed_at":"2026-12-15T06:10:32.408Z"}
case_open_hints:
  epic_needed: false
  decomposition: |
    SPLIT 予兆の意味評価は次のとおりである。補助情報として、生成ドラフトの要件行数は 7、関心分類は除去対象の領域（検証エンジンと生成物、配布スキルと設定、周辺文書、トレーサビリティ宣言、Decision、検証）で、成果物種別はコードと試験、Design、REQ、Decision、トレーサビリティ宣言である。関心対象と成果物種別の混在を検出したが、すべてが索引類自動生成機構の完全除去という単一の目的に従属し、分割すると CR-007 の途中状態が生じるため、SPLIT しないと評価した。
    実装は単一 Issue・単一 PR を想定する（CR-007）。PR 内の作業単位は、検証エンジン本体と生成物と Design の削除（RA-001、RA-002）、配布スキルと拡張定義と push 前検証と導入系 script（RA-003）、周辺文書（RA-004）、トレーサビリティ宣言の整理（RA-005）、最終検証（RA-007）であり、最終検証以外は並行して進められる。Definition PR は RA-006 を構成要素として含める。REQ-129 の番号はドラフト作成時点の最大番号の次であり、適用時の採番衝突検査で確定する。DEC-067 準拠の記載（目的、仮説、対象範囲、維持条件、問題判明時の処置、再評価条件）を Root Case Issue と実装 PR の本文へ入れる。6 件の承認済み Decision の直接改訂の承認記録を Root Case Issue のコメントへ入れる（DEC-082 の前例）。
  wave_hints: []
```

# summary

合意内容の概要は draft-data の summary のとおりである。work_type は maintenance（既存の機構を除去し、新規の機能を追加しない）、scale は large（変更が検証エンジン、配布スキル、設定、文書、トレーサビリティ宣言にわたる）と判定した。case-auto の前に利用者が確認する要点は次の 4 点である。
1. 取り消す要件行 7 件のうち、REQ-059-002 と REQ-059-003（Decision 索引の関連REQ表の自動生成と未宣言 Decision の機械検出）と REQ-010-059（AUTOGEN ブロック鮮度検出）は、後継を持たない能力の喪失である。
2. 承認済み Decision 6 件の改訂は、上位の契約によって無効となった条項の整理として同一 Decision 内で行う。承認根拠は、設計判断を委任する利用者の実行指示と、対論型レビュー後に利用者が AG-006 を明示的に承認したことである。
3. 入力計画に明記されていない追加として、REQ-059-004 の検証対応を templates_structure.test.ts へ移設して保全すること、docs/guides と README-INSTALL.md の言及を対象に含めること、実装を単一の実装 PR で完了することがある。
4. 対論型レビュー（STEP-8）の結果は回収できず、ドラフトは独立レビューの指摘を反映しないまま保存している（RD-005 に記録）。機械検査と設計対応の事前確認は実施済みである。独立レビューは後続工程での実行を推奨する。
