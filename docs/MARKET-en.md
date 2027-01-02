# Aquaculture Input Check (dsh-aqua-input-check)

A local, read-only DeepSeek Harness (DSH) checker plugin for aquaculture record keepers and input administrators. It evaluates JSON/YAML farm input logs against a versioned rule pack (`AQ-001`…`AQ-007`) across pond and species fields, dosages and usage dates, withdrawal-period harvest intervals, seedling quarantine certificates, allowed input categories, and batch ID uniqueness—returning an exact row-and-column discrepancy list for human review.

## When to Use

- Pre-harvest self-checks on aquaculture feeding and medication logs to spot missing fields, future usage dates, or insufficient withdrawal intervals.
- Verifying seedling quarantine certificate numbers, pond/species fields, and batch ID uniqueness without missing blank cells or duplicates.
- Enforcing facility-specific `inputType` allowlists (`AQ-006`) with explicit `skipped` reporting until configured.

## Try This First After Install

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Runs directly against `samples/quickstart/input/AQ-001-unsafe.json` with zero setup and reports both findings and `skipped` reasons.

## Core Capabilities

- **7 Data-Driven Rules (`AQ-001`…`AQ-007`)**: Defined in `rules/aqua-input-check.yaml`; swap rule packs via `rulesFile` without changing code.
- **Withdrawal-Period Date Arithmetic**: Compares `harvestAt` against `usedAt + withdrawalDays` strictly from recorded values—never assuming default withdrawal days.
- **Evidence-Capped Severities & Explicit Skips**: `derived-from-principle` caps at `warn` and `institutional-configuration` caps at `info`; missing columns or unconfigured allowlists report `skipped`.
- **Offline & Read-Only**: Registers the `R0` read-only tool `aqua_input_check` with zero disk writes, network requests, or external model calls.

## Scope & Boundaries

- Reports only verifiable in-file field and date discrepancies in JSON/YAML logs. It does not certify food safety, regulatory compliance, or medication appropriateness; final judgment remains with human reviewers.
