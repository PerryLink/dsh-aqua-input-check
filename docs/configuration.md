# dsh-aqua-input-check 配置与规则参考

## 插件配置项（Schemastery `Config`）

在 `cordis.patch.yml` 或宿主配置中覆盖以下字段（定义于 `src/config.ts`）：

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/aqua-input-check.yaml` | 规则库文件路径（相对插件根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用项会显式列入 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注文本 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则一览（AQ-001…AQ-007）

| 规则 | 核对内容 | 严重级 | 依据类别 | 说明 |
|---|---|---|---|---|
| `AQ-001` | 塘口编号（`pondNo`）与养殖品种（`species`）至少填写一项 | `warn` | `derived-from-principle` | 仅核对是否填写 |
| `AQ-002` | 已填写 `inputName` 时同步记录投入量（`inputQty`）与使用日期（`usedAt`） | `warn` | `derived-from-principle` | 仅核对字段齐备 |
| `AQ-003` | `usedAt` 格式可解析（`YYYY-MM-DD` 或 `YYYY-MM-DD HH:mm`）且不晚于核对日 | `warn` | `derived-from-principle` | 不可解析或未来日期均单独报出 |
| `AQ-004` | 起捕日期（`harvestAt`）满足记录自身填写的休药期（`withdrawalDays`） | `warn` | `derived-from-principle` | 缺任一字段时记入 `skipped`，不假定默认天数 |
| `AQ-005` | 投苗记录填写苗种来源与检疫证号 | `warn` | `derived-from-principle` | 仅核对字段填写 |
| `AQ-006` | `inputType` 属于本机构配置的取值口径（`values`） | `info` | `institutional-configuration` | 出厂 `values` 为空，未配置时记入 `skipped` |
| `AQ-007` | 批次编号在同一记录表内唯一（忽略空白字符） | `warn` | `derived-from-principle` | 缺批次编号栏时记入 `skipped` |

## 依据标准与引文说明

- 《水产养殖质量安全管理规定》（AQ-001、AQ-002、AQ-005、AQ-007）。
- 《绿色食品 渔药使用准则》NY/T 755—2022（AQ-003、AQ-004）。
- 本机构养殖生产管理口径（AQ-006）。
- `derived-from-principle` 规则最高严重级封顶为 `warn`，`institutional-configuration` 规则最高封顶为 `info`；报告输出附带 `warnings` 数组与免责声明。
