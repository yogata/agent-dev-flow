# bun test フル suite 正規形（実行形態契約）: 構成確認と分割実行の枠組み

QG-4 Final Acceptance Gate の bun test フル suite 正規形のうち、正規ランナー構成確認（前置ステップ）と分割実行の枠組みを記載する。3 cwd 分割実行は qg-4-full-suite-cwd-split.md、保存済み検証証跡からの解析以降は qg-4-fail-analysis.md を参照する。親文書は qg-4-final-acceptance.md である。


`workflow_body_contract.test.ts` は配布 Skill 本文を複数回読み込んで検査する。同テストには明示的なタイムアウトを設定し、負荷確認では単体実行とフル suite の所要時間を分けて記録する。

full integrity suite 合格判定に用いる bun test フル suite の実行形態を、次のとおり正規形として確定する。本正規形の適用対象は、検証義務がリポジトリ全体の試験を要求する対象（試験範囲を安全に限定できない案件、利用者または正規契約による明示要求、正式リリースのリリース対象コミット）における QG-4 の full integrity suite 実行である。試験範囲を選択した case の検証にフル suite 正規形を一律適用せず、当該 case が要求する検証範囲の実行を正規の方法で行う。
本契約は QG-4 の実行形態要件であり、実行環境の前提（worktree 構造的制約、依存パッケージ未伝播）は `agentdev-git-worktree` の worktree 構造的制約を参照する。
フル suite の実行は「正規ランナー構成確認 → 分割実行」の順で行い、構成確認を最初の前置ステップとする。
対象リポジトリの構成は可変であるため、本契約は構成確認の結果に応じた分割実行の枠組みを定義する。

### 正規ランナー構成確認（前置ステップ）

フル suite 実行の最初に、対象リポジトリの正規ランナー構成を確認する。
確認対象は package.json の scripts 定義等、リポジトリが採用するテストランナーの構成である。
ランナー不一致（例: vitest 運用のリポジトリで bun test を直接実行）に起因する擬似 fail を予防する。

確認手順:

1. package.json の scripts 定義（test 関連）を読み、正規のテストランナーと実行形態を特定する
2. workspace 構成（root workspace projects の有無と収録範囲）を確認する
3. 特定した正規ランナーが bun test であるか判定する
4. bun test 以外の場合は正規ランナーに合わせた実行形態へ切り替え、その構成を実行記録へ明示する

### 分割実行の枠組み

フル suite は分割実行で網羅し、分割の単位は root workspace projects と未収録プロジェクト個別実行とする。

分割手順:

1. workspace 定義に収録される各プロジェクト（root workspace projects）を個別に実行する
2. workspace 定義に未収録のテスト配置（plugins、scripts 等）を個別に実行する
3. 各実行の対象は `./` prefix 付きで明示指定し、cwd はリポジトリルートに統一する
4. 全分割実行の和集合がリポジトリ内の全 test ファイルを網羅することを件数突合で確認する

本リポジトリ（agent-dev-flow）における bun test の具体形は次の「3 cwd 分割実行」とする。
