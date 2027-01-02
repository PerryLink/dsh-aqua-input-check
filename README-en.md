# dsh-aqua-input-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

Check aquaculture input logs for field completeness and withdrawal-period date arithmetic against a versioned rule pack (AQ-001…AQ-007), reporting exact row-and-field discrepancies for human review.

![dsh-aqua-input-check tool card](docs/assets/dsh-aqua-input-check-tool-card-2026-12-13.png)

## Overview

`dsh-aqua-input-check` is a local, read-only DeepSeek Harness (DSH) checker plugin for aquaculture record keepers and input administrators. It parses JSON/YAML farm input logs and evaluates `rules/aqua-input-check.yaml` across pond/species fields, dosages and usage dates, withdrawal periods before harvest, seedling quarantine certificates, allowed input categories, and batch ID uniqueness.

## Quick Start

### 1. Install the plugin

```bash
dsh plugin --profile <name> add dsh-aqua-input-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/AQ-001-unsafe.json`)*


### 2. Run with the bundled sample

Ask DeepSeek Harness in chat:

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

The plugin reads `samples/quickstart/input/AQ-001-unsafe.json` and returns matching findings (such as `AQ-001` missing pond and species) along with explicit `skipped` reasons.

![dsh-aqua-input-check quickstart example](docs/assets/quickstart.png)

## Core Capabilities

- **7 data-driven rules (AQ-001…AQ-007)**: Defined declaratively in `rules/aqua-input-check.yaml` so organizations can swap rule packs without touching TypeScript.
- **Withdrawal-period date arithmetic**: Validates `usedAt` formatting and future dates, and compares `harvestAt` against `usedAt + withdrawalDays` using only values recorded in the log—never assuming default withdrawal days.
- **Evidence-capped severities**: `derived-from-principle` rules cap at `warn`, and `institutional-configuration` rules cap at `info`, enforced by automated tests.
- **Explicit `skipped` reporting**: Unconfigured allowlists (such as `AQ-006` `values`) or missing prerequisite columns report `skipped` with reasons instead of passing silently.

## How It Works

Running purely locally as read-only ESM with zero network or LLM calls, the tool parses the input log, evaluates each active rule row by row, and emits structured `issues`, `skipped`, `warnings`, and a mandatory disclaimer.

![dsh-aqua-input-check workflow](docs/assets/dsh-aqua-input-check-flow-v5-light.svg)

## Commands, Tools & UI

| Tool | Risk Level | Purpose |
|---|---|---|
| `aqua_input_check` | R0 (Read-only) | Evaluates aquaculture input JSON/YAML logs against AQ-001…AQ-007 and returns a structured discrepancy report |

See [docs/configuration.md](docs/configuration.md) for the complete rule table, standards, and configuration keys.

## Configuration

Works out of the box with `rules/aqua-input-check.yaml`. Override `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, or `timeoutMs` (default `120000`) in `cordis.patch.yml`. Full schema details are in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Read-only & offline**: Never modifies source files, makes zero network calls, and invokes no external models.
- **Discrepancy reporting only**: Flags internal record inconsistencies for human reviewers; it does not certify food safety, regulatory compliance, or medication appropriateness.
- **Transparent citation provenance**: Rules without verbatim statutory excerpts are explicitly labeled `derived-from-principle` (capped at `warn`).

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node.js `>=24.9.0 <25 || >=26.13.1` · Offline read-only rule checker
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **7,147** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-aqua-input-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Convert Excel farm logs to JSON/YAML in chat before running `aqua_input_check`.
- Populate `AQ-006` `values` with your facility's approved `inputType` vocabulary to activate category checks.
- Install alongside other HSE checkers via [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack) (`./install-pack.sh --pack hse`).

## FAQ

**Q: Does `AQ-004` assume default withdrawal days when fields are blank?**
A: No. If `usedAt`, `harvestAt`, or `withdrawalDays` is missing or unparseable, `AQ-004` reports `skipped` rather than guessing.

**Q: Why is `AQ-006` skipped by default?**
A: No facility-specific `inputType` list is hardcoded; once you configure `values`, `AQ-006` activates automatically.

**Q: Does `AQ-007` flag duplicate batch IDs with different whitespace?**
A: Yes. Whitespace is ignored when checking batch ID uniqueness.

## Ecosystem & Interoperability

- Part of the `hse` domain pack in [dsh-check-pack](https://github.com/PerryLink/dsh-check-pack).
- Browse all 99 PerryLink DSH plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

`pnpm run check` executes `pnpm run typecheck && pnpm test && pnpm run check:citations && pnpm run check:readmes && pnpm run verify:self-contained && pnpm run check:lockfile`.

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
