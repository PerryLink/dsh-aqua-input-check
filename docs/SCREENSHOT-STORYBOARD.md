# dsh-aqua-input-check 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场详情页与多语言 README 展示图的统一取景与脱敏口径（1440x900，浅色主题，全部使用自带合成样例）。

## 镜头 1：工具卡片与快速上手入口
- **现有素材**：`docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png`
- **展示重点**：`aqua_input_check` 工具卡片、R0 只读权限标识、7 条规则概览（`AQ-001`…`AQ-007`）。

## 镜头 2：自带样例首句试跑结果
- **现有素材**：`docs/assets/quickstart.png`
- **输入样例**：`samples/quickstart/input/AQ-001-unsafe.json`
- **提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **展示重点**：清晰呈现 `AQ-001`（塘口编号与养殖品种为空）命中行号与栏名、`skipped` 透明说明及免责声明。

## 镜头 3：离线只读核查流程图
- **现有素材**：`docs/assets/dsh-aqua-input-check-flow-v5-light.svg`
- **展示重点**：JSON/YAML 读取 → 字段归一化 → `AQ-001`…`AQ-007` 逐行核对与休药期日期算术 → `issues` / `skipped` / `warnings` 结构化输出。
