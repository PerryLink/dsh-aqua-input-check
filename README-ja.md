# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

水産養殖の投入資材記録における項目網羅性と休薬期間の日付計算を、バージョン管理されたルールパック（AQ-001…AQ-007）で行単位に点検し、「どの行・どの列・何が不足しているか」の差分一覧を出力します。

![dsh-aqua-input-check ツールカード](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## 概要

`dsh-aqua-input-check` は、水産養殖場の記録担当者および資材管理者向けの DeepSeek Harness（DSH）ローカル読み取り専用チェックプラグインです。JSON/YAML 形式の投入資材記録を読み取り、同梱の `rules/aqua-input-check.yaml` に基づいて養殖池・魚種、投入量・使用日、休薬期間と出荷間隔、種苗検疫証番号、投入品区分の許容値、ロット番号の一意性を検証します。

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. 同梱サンプルで試す

DeepSeek Harness のチャットで次のように入力します：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

プラグインは同梱サンプル `samples/quickstart/input/AQ-001-unsafe.json` を読み込み、検出項目（例：`AQ-001` の養殖池番号・魚種の欠落）および未実行ルールの `skipped` 理由を返します。

![dsh-aqua-input-check クイックスタート例](docs/assets/quickstart.png)

## 主な機能

- **7 つのデータ駆動ルール（AQ-001…AQ-007）**：ルールは `rules/aqua-input-check.yaml` に宣言されており、コードを変更せずにルールパックを差し替えられます。
- **休薬期間の日付算術チェック**：`usedAt` の書式や未来日を確認し、記録に記載された `usedAt`・`harvestAt`・`withdrawalDays` のみで出荷間隔を照合します（既定の休薬日数は仮定しません）。
- **根拠に基づく重大度上限**：原則由来（`derived-from-principle`）は `warn` 上限、組織設定（`institutional-configuration`）は `info` 上限に自動制約されます。
- **明示的な `skipped` 報告**：必須列の欠落や未設定の許容リスト（例：`AQ-006` の `values`）は、無言で通過させず理由付きで `skipped` に記録します。

## 仕組み

純粋な ESM のローカル読み取り専用ツールとして動作し、ネットワーク通信や外部モデル呼び出しを行いません。入力記録を読み込み、各ルールを行単位で評価し、`issues`・`skipped`・`warnings` と免責事項を含む構造化レポートを出力します。

![dsh-aqua-input-check ワークフロー図](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## コマンド・ツール・UI

| ツール名 | リスクレベル | 役割 |
|---|---|---|
| `aqua_input_check` | R0（読み取り専用） | 水産養殖投入品 JSON/YAML 記録に対して AQ-001…AQ-007 を実行し、構造化差分レポートを返却 |

7 ルールの詳細、根拠基準、パラメータ設定は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

同梱の `rules/aqua-input-check.yaml` でそのまま動作します。必要に応じて `cordis.patch.yml` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定値 `120000`）を上書きできます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **読み取り専用・完全オフライン**：指定された JSON/YAML ファイルを読み取るのみで、ディスク書き込み・通信・外部モデル呼び出しは行いません。
- **記録の整合性確認のみ**：ファイル内の項目および日付の差分のみを報告し、法令遵守、食品の可食性、投薬の妥当性、行政処分は判定しません。
- **透明な出典分類**：逐語引用がない規定は `derived-from-principle`（上限 `warn`）として明示されます。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（オフライン読み取り専用）

## 拡張と応用

- 元の台帳が Excel の場合は、チャット上で JSON/YAML に変換してから `aqua_input_check` に渡してください。
- `AQ-006` の `values` に組織で許可された `inputType` 一覧を設定すると、区分チェックが有効化されます。
- HSE 安全・緊急点検パック一式をまとめて導入するには `dsh-check-pack` の `./install-pack.sh --pack hse` を利用できます。

## FAQ

**Q：休薬期間チェックで出荷日や休薬日数が空欄の場合、自動的に推測しますか？**
A：いいえ。`AQ-004` は既定の休薬日数を仮定せず、`usedAt`・`harvestAt`・`withdrawalDays` が揃っていない場合は `skipped` として報告します。

**Q：`AQ-006` が既定で問題を報告しないのはなぜですか？**
A：工場出荷時は組織固有の投入品区分リスト（`values`）が空のため、設定されるまで `AQ-006` は自ら `skipped` を報告します。

**Q：空白文字の違いだけで重複しているロット番号も `AQ-007` で検出されますか？**
A：はい。`AQ-007` は空白文字を無視してロット番号の一意性を検証します。

## エコシステムと相互運用性

- `dsh-check-pack` の `hse`（安全・緊急）ドメインパックの一部です。
- PerryLink プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run check
```

`pnpm run check` は `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile` を順次実行します。

本リポジトリは [Apache-2.0](LICENSE) ライセンスで公開されています。
