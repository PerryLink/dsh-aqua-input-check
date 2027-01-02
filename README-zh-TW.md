# dsh-aqua-input-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

核對水產養殖投入品記錄的欄位齊備與停藥期日期算術，按版本化規則包（AQ-001…AQ-007）逐行輸出「哪一行、哪一欄、差什麼」的複核差異清單。

![dsh-aqua-input-check 工具卡片](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## 簡介

`dsh-aqua-input-check` 是面向水產養殖場記錄員與投入品管理員的 DeepSeek Harness（DSH）純本地核查外掛。它唯讀解析 JSON/YAML 格式的養殖投入品記錄表（含表頭與逐行投入品記錄），依據隨包規則包 `rules/aqua-input-check.yaml` 核對塘口與品種填寫、投入量與使用日期、停藥期與起捕間隔、苗種來源與檢疫證號、投入品類型口徑以及批次編號唯一性，為人工審核提供清晰可追溯的差異定位。

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. 使用自帶範例試跑

在 DeepSeek Harness 對話中直接輸入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

外掛將讀取自帶範例 `samples/quickstart/input/AQ-001-unsafe.json`，回傳命中條目（如 `AQ-001` 塘口編號與養殖品種為空）以及未執行規則的 `skipped` 說明。

![dsh-aqua-input-check 快速上手範例](docs/assets/quickstart.png)

## 核心能力

- **7 條資料化規則（AQ-001…AQ-007）**：規則定義在 `rules/aqua-input-check.yaml` 中，替換規則包即可切換核查口徑，無需修改外掛程式碼。
- **日期與停藥期算術校驗**：校驗 `usedAt` 格式及是否晚於核對日，並按記錄自身填寫的 `usedAt`、`harvestAt` 與 `withdrawalDays` 核對起捕間隔，絕不假定預設停藥期天數。
- **證據驅動的嚴重級封頂**：原則性條款推導（`derived-from-principle`）封頂 `warn`，本機構配置（`institutional-configuration`）封頂 `info`，每條規則均標註來源依據類型。
- **空清單不靜默通過**：缺少必要欄位或未配置機構口徑（如 `AQ-006` 的 `values`）時顯式列入 `skipped` 並說明原因，避免將空差異誤讀為「無問題」。

## 工作原理

外掛為純 ESM 本地唯讀工具，無網路請求、不呼叫外部模型：讀取輸入記錄後，按規則包逐行掃描對應欄位並計算日期算術，最後輸出包含 `issues`、`skipped`、`warnings` 與免責聲明的結構化報告。

![dsh-aqua-input-check 工作流程圖](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## 命令、工具與介面

| 工具名 | 風險等級 | 作用 |
|---|---|---|
| `aqua_input_check` | R0（唯讀） | 讀取水產養殖投入品 JSON/YAML 記錄，執行 AQ-001…AQ-007 並回傳結構化核對報告與解析提示 |

7 條規則詳情、依據標準與參數配置見 [docs/configuration.md](docs/configuration.md)。

## 配置

開箱即用，預設載入隨包 `rules/aqua-input-check.yaml`。可在 `cordis.patch.yml` 中按需覆蓋 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 與 `timeoutMs`（預設 `120000`）。完整配置與規則參數表見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **唯讀不改原件**：僅讀取使用者指定的 JSON/YAML 材料，不寫入磁碟、不連網、不呼叫模型。
- **僅作記錄自洽核對**：報告僅列材料內部可指認的欄位與日期差異，不判定養殖合規性、水產品安全可食性或用藥恰當性，也不作行政處罰結論。
- **引文透明分級**：未取得逐字原文的條款在規則包中如實標明並歸類為 `derived-from-principle`（最高 `warn`），不以轉述冒充逐字引文。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純本地唯讀規則核查）

## 擴展與進階

- 若原始台帳為 Excel，可在對話中先轉成 JSON/YAML 再交給 `aqua_input_check` 核對。
- 為 `AQ-006` 配置本機構允許的 `inputType` 取值清單（`values`），即可啟用投入品類型口徑校驗。
- 如需批次部署包括本外掛在內的 HSE 安全與應急核查套件，可透過 `dsh-check-pack` 執行 `./install-pack.sh --pack hse`。

## FAQ

**Q：停藥期記錄缺少起捕日期或停藥天數時會報錯還是自動估算？**
A：`AQ-004` 不會假定任何預設停藥天數，當 `usedAt`、`harvestAt`、`withdrawalDays` 三者未同時齊備且可解析時，該條會如實記入 `skipped`。

**Q：為什麼 `AQ-006` 預設沒有報出投入品類型異常？**
A：因為出廠規則庫不預置具體機構的投入品類型清單（`values` 預設為空），在配置好本機構取值口徑前 `AQ-006` 會自我報告為 `skipped`。

**Q：同一批次有多筆投入品記錄會觸發 `AQ-007` 嗎？**
A：`AQ-007` 核對批次編號欄是否重複（忽略空白字元），請勿將行號欄當作批次編號欄使用。

## 生態與互操作

- 屬於 `dsh-check-pack` 的 `hse`（安全與應急）分域成員之一。
- 瀏覽全部 PerryLink 外掛請見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run check
```

`pnpm run check` 將依序執行 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`。

本倉庫採用 [Apache-2.0](LICENSE) 授權條款開源。
