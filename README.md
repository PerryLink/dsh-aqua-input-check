# dsh-aqua-input-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

核对水产养殖投入品记录的字段齐备与休药期日期算术，按版本化规则包（AQ-001…AQ-007）逐行输出“哪一行、哪一栏、差什么”的复核差异清单。

![dsh-aqua-input-check 工具卡片](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-aqua-input-check` 是面向水产养殖场记录员与投入品管理员的 DeepSeek Harness（DSH）纯本地核查插件。它只读解析 JSON/YAML 格式的养殖投入品记录表（含表头与逐行投入品记录），依据随包规则包 `rules/aqua-input-check.yaml` 核对塘口与品种填写、投入量与使用日期、休药期与起捕间隔、苗种来源与检疫证号、投入品类型口径以及批次编号唯一性，为人工审核提供清晰可追溯的差异定位。

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### 2. 使用自带样例试跑

在 DeepSeek Harness 对话中直接输入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

插件将读取自带样例 `samples/quickstart/input/AQ-001-unsafe.json`，返回命中条目（如 `AQ-001` 塘口编号与养殖品种为空）以及未执行规则的 `skipped` 说明。

![dsh-aqua-input-check 快速上手示例](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **7 条数据化规则（AQ-001…AQ-007）**：规则定义在 `rules/aqua-input-check.yaml` 中，替换规则包即可切换核查口径，无需修改插件代码。
- **日期与休药期算术校验**：校验 `usedAt` 格式及是否晚于核对日，并按记录自身填写的 `usedAt`、`harvestAt` 与 `withdrawalDays` 核对起捕间隔，绝不假定默认休药期天数。
- **证据驱动的严重级封顶**：原则性条款推导（`derived-from-principle`）封顶 `warn`，本机构配置（`institutional-configuration`）封顶 `info`，每条规则均标注来源依据类型。
- **空清单不静默通过**：缺少必要字段或未配置机构口径（如 `AQ-006` 的 `values`）时显式列入 `skipped` 并说明原因，避免将空差异误读为“无问题”。

## 工作原理

插件为纯 ESM 本地只读工具，无网络请求、不调用外部模型：读取输入记录后，按规则包逐行扫描对应字段并计算日期算术，最后输出包含 `issues`、`skipped`、`warnings` 与免责声明的结构化报告。

![dsh-aqua-input-check 工作流程图](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## 命令、工具与界面

| 工具名 | 风险等级 | 作用 |
|---|---|---|
| `aqua_input_check` | R0（只读） | 读取水产养殖投入品 JSON/YAML 记录，运行 AQ-001…AQ-007 并返回结构化核对报告与解析提示 |

7 条规则详情、依据标准与参数配置见 [docs/configuration.md](docs/configuration.md)。

## 配置

开箱即用，默认加载随包 `rules/aqua-input-check.yaml`。可在 `cordis.patch.yml` 中按需覆盖 `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes` 与 `timeoutMs`（默认 `120000`）。完整配置与规则参数表见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **只读不改原件**：仅读取用户指定的 JSON/YAML 材料，不写入磁盘、不联网、不调用模型。
- **仅作记录自洽核对**：报告仅列材料内部可指认的字段与日期差异，不判定养殖合规性、水产品安全可食性或用药恰当性，也不作行政处罚结论。
- **引文透明分级**：未取得逐字原文的条款在规则包中如实标明并归类为 `derived-from-principle`（最高 `warn`），不以转述冒充逐字引文。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node.js `^24.22.3 || >=26.13.1` · 纯本地只读规则核查
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**7,147**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-aqua-input-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 若原始台账为 Excel，可在对话中先转成 JSON/YAML 再交给 `aqua_input_check` 核对。
- 为 `AQ-006` 配置本机构允许的 `inputType` 取值清单（`values`），即可启用投入品类型口径校验。
- 如需批量部署包括本插件在内的 HSE 安全与应急核查套件，可通过 [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) 运行 `./install-pack.sh --pack hse`。

## FAQ

**Q：休药期记录缺少起捕日期或休药天数时会报错还是自动估算？**
A：`AQ-004` 不会假定任何默认休药天数，当 `usedAt`、`harvestAt`、`withdrawalDays` 三者未同时齐备且可解析时，该条会如实记入 `skipped`。

**Q：为什么 `AQ-006` 默认没有报出投入品类型异常？**
A：因为出厂规则库不预置具体机构的投入品类型清单（`values` 默认为空），在配置好本机构取值口径前 `AQ-006` 会自我报告为 `skipped`。

**Q：同一批次有多笔投入品记录会触发 `AQ-007` 吗？**
A：`AQ-007` 核对批次编号列是否重复（忽略空白字符），请勿将行号列当作批次编号列使用。

## 生态与互操作

- 属于 [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) 的 `hse`（安全与应急）分域成员之一。
- 浏览全部 99 个 PerryLink 插件请见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

`pnpm run check` 将依次执行 `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`。

本仓库采用 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
