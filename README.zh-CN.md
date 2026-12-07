<div align="center">

# 🔭 Research Pioneer

### **在动手搭机理模型和做验证实验之前，快速把数据集里的真实信号“探”出来并简化成单公式候选**

*冻结基线 → 看残差 → 灵活模型探针 + 对照组 → 逐级消融 → 列出混杂 → 定出判决实验*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/支持工具-Claude_%7C_Codex_%7C_Agy_%7C_Agents-0ea5e9)]()
[![通过 bunx 安装](https://img.shields.io/badge/%E5%AE%89%E8%A3%85%E6%96%B9%E5%BC%8F-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Research Pioneer 工作原理" width="100%" />
</p>

</div>

---

## 🌟 为什么需要 Research Pioneer？

面对一份新数据和“里面到底藏着什么规律”这种开放问题时，最容易踩两个坑：要么一上来花几周盲写复杂机理模型；要么直接丢给树模型或神经网络，然后把 Feature Importance 当成科学解释。

**Research Pioneer** 走的是中间那条更扎实的路：它做一轮**纯探索性（Exploratory-only）快筛**——先冻结零假设基线，再用灵活模型去**探测残差**里到底哪里还有结构，接着过一遍防泄漏和归因对照组，最后一级一级把多余复杂度砍掉，只留下一条能解释信号的**最小单公式候选**和下一步判决实验，全程不碰保留的测试集。

### 四条铁律

- **快比好看重要**：先写一次性脚本、跑小拟合、单随机种子起步；等候选真的活下来，再谈工程化。
- **测试集全程锁死**：保留的测试集（held-out / test split）在整轮探索期间严禁打开；如果原本没有划分，第 1 步前先锁好划分规则。
- **分母必须老实**：跑过的所有模型、消融和对照（包括阴性结果）全部记入汇总表，绝不挑好的报。
- **先看收敛再看分**：读任何指标前，先检查优化器状态、梯度范数和边界碰撞情况。

---

## 🔄 六步探索流程

<p align="center">
  <img src="assets/workflow.svg" alt="Research Pioneer 六步流程" width="100%" />
</p>

### 1. 冻结零假设基线（Null Baseline）
按独立性单位（被试、站点或批次）划分**分组交叉验证（Grouped CV）**，拟合不含目标效应的最强基线模型（只有独立因子，没有交互项也没有历史项）。冻结各折预测值，并确认 `f = 0` 时走同一套评估代码的结果偏差在 `1e-4` 以内。

### 2. 低成本看残差分布
用最简单的非参数方法（分组均值、经验分布或生存曲线）把每个子群的 `observed − baseline` 列出来。很多时候真正的线索在这一步就已经看出来了。

### 3. 用灵活模型探测残差，并过两类通用对照
在同一套分组 CV 折上叠加一个零初始化探针（`baseline * exp(f)` 或 `baseline + f`）。选最简单、且结构能把你要定位的轴暴露出来的模型（比如表格特征用树模型，定位历史时刻用带因果注意力的循环状态）。记住：**探针内部权重只是做消融的路标，不是机制解释**。每个候选必须过以下对照：

| 对照类别 | 检查什么 | 过不了说明什么 |
|:---|:---|:---|
| **阴性与泄漏对照** | 组内打乱输入 + 破坏即时目标泄漏的微扰边界 | 所谓的提升只是噪声，或者存在目标泄漏。 |
| **归因与特异性对照** | 纯分组偏移、纯索引/时间输入、打碎假设结构的扰动 | 信号其实来自更低层级的规律或实验设计混杂，而不是你猜的变量。 |
| **合成阳性对照** | 如果探针表现弱，往基线仿真数据里注入一个合理效应再跑一次 | 分清“真的没信号”还是“数据检验力不够（underpowered）”。 |

### 4. 顺着阶梯往下消融（Ablate）
每次只剥掉一层能力——模型复杂度、非线性、线性基、输入通道、精细结构——直到 CV 提升明显掉下来，把幸存部分替换成**跨独立单元置信区间与探针重叠的最小单公式**。

### 5. 盘点混杂因素 & 6. 写明“一锤定音”的判决观测
列出所有跟候选共线、探针拆不开的设计因素（队列、场次、日期、批次、仪器、分组分配），然后直接写出能把候选与竞争假说拆开的**具体判决观测**以及**定量预测差异**，全程不提前偷看测试集。

---

## 📦 最后你会拿到什么？

每次运行会用你的工作语言输出一份清晰报告：
1. 数据概况、分组 CV 划分、冻结基线，以及严格保持关闭的数据集；
2. **候选效应排序表**（单公式、整体与子群 CV 提升及单元置信区间、阴性/泄漏/归因对照、混杂因素、判决观测），或经过验证的阴性 / 结论未定说明；
3. **完整分母表**：记录跑过的每一次拟合及其收敛状态；
4. **明确建议**：在打开测试集前，建议冻结哪条候选（公式、数据规则、对比口径）去做机理建模或预注册检验，以及哪些方向可以直接放弃。

---

## 🚀 快速上手

### 1. 一行命令洁净安装（`bunx` 或 `npx`）

直接安装到 skills 目录，不留 `.git` 或无关文件：

**使用 `bunx`（推荐）：**
```bash
bunx github:wray-lee/research-pioneer
```

**或者用 `npx`：**
```bash
npx github:wray-lee/research-pioneer
```

<details>
<summary><b>安装到其他工具或指定目录</b></summary>

```bash
# 安装到 OpenAI Codex (~/.codex/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness codex

# 安装到 Antigravity / Gemini CLI (~/.gemini/config/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness agy

# 安装到跨工具共享目录 (~/.agents/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness agents

# 一次性安装到上面全部 4 个位置
bunx github:wray-lee/research-pioneer --harness all

# 安装到自定义目录
bunx github:wray-lee/research-pioneer --path /custom/path/to/skills/research-pioneer
```
</details>

装好后在 Claude Code 里重载插件（或重启会话）：

```
/reload-plugins
```

### 2. 日常使用

```bash
# 直接指定数据集和探索问题
/research-pioneer 对 data/cohort.parquet 做一轮残差探测，看看基线修正后后期漂移是什么引起的

# 或者在探索数据时直接调用：
"用 research-pioneer 看看这份数据里到底藏着什么线索，再决定要不要建机理模型。"
```

---

## 📁 仓库结构

```
research-pioneer/
├── SKILL.md              # 6 步残差探测与消融协议
├── install.ts            # 多工具安装脚本源码（TypeScript）
├── install.js            # 编译后的 bunx / npx 入口文件
├── tsconfig.json         # TypeScript 编译配置
├── package.json          # CLI 与构建配置
├── LICENSE               # MIT 开源协议
├── assets/               # 架构图与流程图
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## 📄 开源协议

基于 [MIT License](LICENSE) 开源。

<div align="center">
<sub>适用于 <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a>、<a href="https://github.com/openai/codex">Codex</a> 与 <a href="https://geminicli.com">Antigravity / Gemini CLI</a> · 快速探测、老实消融、锁死测试集 🔭</sub>
</div>
