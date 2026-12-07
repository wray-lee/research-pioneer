<div align="center">

# 🔭 Research Pioneer

### **Turn a raw dataset and question into ranked, one-equation candidate effects — before touching confirmatory tests**

*Freeze Baseline → Check Residuals → Probe + Controls → Ablate Ladder → Inventory Confounds → Name Decider*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Claude Code](https://img.shields.io/badge/Claude_Code-Skill-blueviolet?logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJ3aGl0ZSI+PHBhdGggZD0iTTEyIDJMMyA3djEwbDkgNSA5LTVWN2wtOS01eiIvPjwvc3ZnPg==)](https://docs.anthropic.com/en/docs/claude-code)
[![Multi-Harness](https://img.shields.io/badge/Works_with-Claude_%7C_Codex_%7C_Agy_%7C_Agents-0ea5e9)]()
[![Install with bunx](https://img.shields.io/badge/Install_with-bunx_|_npx-success?logo=bun)](https://bun.sh)
[![Platform](https://img.shields.io/badge/Platform-Win%20%7C%20Mac%20%7C%20Linux-brightgreen)]()

<br/>

**[English](README.md)** | **[简体中文](README.zh-CN.md)** | **[日本語](README.ja.md)**

<br/>

<p align="center">
  <img src="assets/architecture.svg" alt="Research Pioneer Architecture" width="100%" />
</p>

</div>

---

## Why Research Pioneer?

When exploring a new dataset with an open question (*"what might actually be going on in this data?"*), teams usually fall into one of two traps: either spending weeks hand-crafting mechanism models in the dark, or throwing a black-box neural net / GBDT at the problem and mistaking feature importances for scientific explanations.

**Research Pioneer** gives your coding agent a disciplined middle path. It runs a fast, **exploratory-only pass** that uses a flexible model strictly as a **residual probe** on top of a frozen null baseline—locating where real signal lives, checking it against leak and attribution controls, stripping it down to the smallest one-equation model, and handing you a falsifying test before you ever unblind your held-out split.

### Four Ground Rules

- **Speed over polish**: Throwaway scripts, small fits, one seed first. Spend engineering effort only on candidates that survive.
- **Closed test split**: Any held-out / test split stays strictly locked for the entire pass (if none exists, one is locked before Step 1).
- **Honest denominator**: Every model, ablation, and comparison run—including nulls—is recorded in the final denominator table.
- **Convergence before scores**: Check optimizer status, gradient norm, and boundary hits before reading any CV number.

---

## How a Pioneer Pass Works

<p align="center">
  <img src="assets/workflow.svg" alt="Research Pioneer 6-Step Workflow" width="100%" />
</p>

### 1. Freeze a Null Baseline
Fit the strongest baseline model that omits the target effect (independent factors, no interaction, no history) on a **grouped CV split** over the unit of independence (subject, site, or batch). Freeze per-fold predictions and verify an `f = 0` pass through the exact same scoring pipeline matches within `1e-4`.

### 2. Describe Residuals Cheaply
Tabulate or plot `observed − baseline` per subgroup with the simplest nonparametric estimator (group means, empirical or survival curves). Often the real lead already shows up right here.

### 3. Probe the Residual (With Two Universal Control Classes)
Fit a zero-initialized flexible probe (`baseline * exp(f)` or `baseline + f`) on the same grouped CV folds—picking the simplest architecture that exposes the axis you want to localize (trees for tabular features, causal attention over recurrent states for temporal moments). Treat probe internals as **ablation pointers, never as explanations**, and test every lead against:

| Control Class | What it checks | What failure means |
|:---|:---|:---|
| **Negative & Leak Controls** | Within-group shuffled inputs + tiny boundary perturbations | The apparent gain is noise or immediate target leakage. |
| **Attribution & Specificity Controls** | Group-only offsets, index/time-only inputs, and structure perturbations | The effect belongs to a simpler level or design confound rather than the candidate input. |
| **Synthetic Positive Control** | Injects a plausible synthetic effect into baseline-simulated data (run if the probe looks weak) | Prevents mistaking an underpowered pass for a true null. |

### 4. Ablate Down the Ladder
Strip capacity one rung at a time—complexity, nonlinearity, linear basis, input channels, fine structure—until CV gain drops. Keep the **smallest one-equation model** whose unit-level CI overlaps the probe's score.

### 5. Inventory Confounds & 6. Name the Decider
List every collinear design factor (cohort, session, date, batch, instrument, group assignment) that a probe cannot break, then write down the **concrete falsifying observation** and **quantitative rival predictions** needed to separate each candidate from its rivals before unblinding any held-out data.

---

## What You Get Back

Every run finishes with one concise report in your working language containing:
1. Data summary, grouped CV split, frozen baseline, and what stayed closed.
2. **Ranked candidate table** (equation, overall & subgroup CV gain with unit CI, control scores, confounds, and decider)—or a verified null / inconclusive call.
3. **Full denominator table** of every fit run with convergence status.
4. **Clear recommendation**: which candidate (equation, data rule, comparison) to freeze for mechanism modeling or a preregistered test, and what to drop.

---

## Quick Start

### 1. Install (`bunx` or `npx`)

Install cleanly into your skills directory in one command—no `.git` history or doc clutter:

**With `bunx` (Recommended):**
```bash
bunx github:wray-lee/research-pioneer
```

**Or with `npx`:**
```bash
npx github:wray-lee/research-pioneer
```

<details>
<summary><b>Install for other tools or a custom folder</b></summary>

```bash
# OpenAI Codex (~/.codex/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness codex

# Antigravity / Gemini CLI (~/.gemini/config/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness agy

# Shared cross-agent folder (~/.agents/skills/research-pioneer)
bunx github:wray-lee/research-pioneer --harness agents

# All four locations at once
bunx github:wray-lee/research-pioneer --harness all

# Custom path
bunx github:wray-lee/research-pioneer --path /custom/path/to/skills/research-pioneer
```
</details>

Then reload plugins in Claude Code (or restart your session):

```
/reload-plugins
```

### 2. Usage

```bash
# Invoke directly with a dataset and question
/research-pioneer Probe residuals on data/cohort.parquet to see what drives late drift after baseline adjustment

# Or simply ask during exploration:
"Use research-pioneer to check what might be in this dataset before we build a mechanistic model."
```

---

## Repository Structure

```
research-pioneer/
├── SKILL.md              # 6-step exploratory probing & ablation protocol
├── install.ts            # Multi-harness installer source (TypeScript)
├── install.js            # Compiled CLI entrypoint for bunx / npx
├── tsconfig.json         # TypeScript compiler config
├── package.json          # CLI bin & build configuration
├── LICENSE               # MIT License
├── assets/               # Architecture & workflow diagrams
│   ├── architecture.svg
│   └── workflow.svg
├── README.md             # English documentation
├── README.zh-CN.md       # 简体中文文档
└── README.ja.md          # 日本語ドキュメント
```

---

## License

Distributed under the [MIT License](LICENSE).

<div align="center">
<sub>Built for <a href="https://docs.anthropic.com/en/docs/claude-code">Claude Code</a>, <a href="https://github.com/openai/codex">Codex</a>, and <a href="https://geminicli.com">Antigravity / Gemini CLI</a> · Probe fast, ablate honestly, keep test splits closed 🔭</sub>
</div>
