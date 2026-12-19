export type RuleVolatility = 'high' | 'medium' | 'low';
export type FindingSource = 'deterministic_rule' | 'semantic_llm';

export const VOLATILITY_FRESHNESS_DAYS: Readonly<Record<RuleVolatility, number>> = {
  high: 90,
  medium: 180,
  low: 365,
};

export interface ComplianceRuleMeta {
  readonly ruleId: string;
  readonly sourceCitation: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly lastVerifiedAt: string;
  readonly volatility: RuleVolatility;
}

export interface ComplianceFinding {
  readonly ruleId: string;
  readonly severity: 'blocker' | 'warning' | 'info';
  readonly message: string;
  readonly source: FindingSource;
  readonly sourceCitation: string;
}

export interface ComplianceDocument {
  readonly docId: string;
  readonly text: string;
  readonly fields: Readonly<Record<string, string | number | boolean>>;
}

export type RuleEvaluator = (doc: ComplianceDocument, meta: ComplianceRuleMeta) => ComplianceFinding | null;

export interface HybridComplianceRule {
  readonly meta: ComplianceRuleMeta;
  readonly requiredKeywords?: readonly string[];
  readonly forbiddenKeywords?: readonly string[];
  readonly evaluate?: RuleEvaluator;
}

export interface ComplianceCheckOptions {
  readonly asOfDate: string;
  readonly offlineOnly?: boolean;
  readonly remoteLlmAllowed?: boolean;
  readonly semanticSuggestions?: readonly Omit<ComplianceFinding, 'source'>[];
}

export interface ComplianceCheckReport {
  readonly schemaVersion: 'ComplianceResult/v2';
  readonly domain: 'aqua-input-check';
  readonly offlineOnlyEnforced: boolean;
  readonly disclaimer: string;
  readonly deterministicFindings: readonly ComplianceFinding[];
  readonly semanticFindings: readonly ComplianceFinding[];
  readonly freshnessWarnings: readonly string[];
  readonly passedDeterministicGate: boolean;
}

function daysBetween(laterIso: string, earlierIso: string): number {
  return Math.floor((Date.parse(`${laterIso}T00:00:00Z`) - Date.parse(`${earlierIso}T00:00:00Z`)) / 86_400_000);
}

export const DEFAULT_AQUA_INPUT_RULES: readonly HybridComplianceRule[] = [
  {
    meta: {
      ruleId: 'AQUA-PROHIBITED-01',
      sourceCitation: 'MARA Announcement No. 250 (Prohibited Aquaculture Drugs)',
      effectiveFrom: '2020-01-01',
      effectiveTo: '2027-12-31',
      lastVerifiedAt: '2026-04-01',
      volatility: 'medium',
    },
    forbiddenKeywords: ['chloramphenicol', 'malachite green', '氯霉素', '孔雀石绿'],
  },
  {
    meta: {
      ruleId: 'AQUA-WITHDRAWAL-02',
      sourceCitation: 'Veterinary Drug Withdrawal Period Standard',
      effectiveFrom: '2024-01-01',
      effectiveTo: '2027-12-31',
      lastVerifiedAt: '2026-04-01',
      volatility: 'medium',
    },
    evaluate: (doc, meta) => {
      const days = Number(doc.fields['withdrawalDaysRemaining'] ?? 0);
      if (days > 0) {
        return {
          ruleId: meta.ruleId,
          severity: 'blocker',
          message: `Harvest blocked: ${days} withdrawal days remaining.`,
          source: 'deterministic_rule',
          sourceCitation: meta.sourceCitation,
        };
      }
      return null;
    },
  },
];

export function runAquaInputComplianceV2(
  doc: ComplianceDocument,
  rules: readonly HybridComplianceRule[] = DEFAULT_AQUA_INPUT_RULES,
  options: ComplianceCheckOptions = { asOfDate: '2026-06-01' },
): ComplianceCheckReport {
  const offlineOnly = options.offlineOnly ?? false;
  if (offlineOnly && options.remoteLlmAllowed) {
    throw new Error('PII/offline guard violation: remoteLlmAllowed cannot be true when offlineOnly is enforced.');
  }
  const deterministicFindings: ComplianceFinding[] = [];
  const freshnessWarnings: string[] = [];
  const lower = doc.text.toLowerCase();

  for (const rule of rules) {
    const { meta } = rule;
    const maxDays = VOLATILITY_FRESHNESS_DAYS[meta.volatility];
    if (options.asOfDate < meta.effectiveFrom || options.asOfDate > meta.effectiveTo) {
      freshnessWarnings.push(`Rule ${meta.ruleId} is outside effective dates ${meta.effectiveFrom}..${meta.effectiveTo}.`);
    } else if (daysBetween(options.asOfDate, meta.lastVerifiedAt) > maxDays) {
      freshnessWarnings.push(`Rule ${meta.ruleId} exceeded ${maxDays}d ${meta.volatility}-volatility freshness budget.`);
    }
    for (const kw of rule.forbiddenKeywords ?? []) {
      if (lower.includes(kw.toLowerCase())) {
        deterministicFindings.push({
          ruleId: meta.ruleId,
          severity: 'blocker',
          message: `Prohibited aquaculture input detected: ${kw}`,
          source: 'deterministic_rule',
          sourceCitation: meta.sourceCitation,
        });
      }
    }
    for (const kw of rule.requiredKeywords ?? []) {
      if (!lower.includes(kw.toLowerCase())) {
        deterministicFindings.push({
          ruleId: meta.ruleId,
          severity: 'warning',
          message: `Missing required aquaculture record keyword: ${kw}`,
          source: 'deterministic_rule',
          sourceCitation: meta.sourceCitation,
        });
      }
    }
    if (rule.evaluate) {
      const custom = rule.evaluate(doc, meta);
      if (custom) deterministicFindings.push({ ...custom, source: 'deterministic_rule' });
    }
  }

  const semanticFindings: ComplianceFinding[] = (options.semanticSuggestions ?? []).map((s) => ({
    ...s,
    source: 'semantic_llm',
  }));

  return {
    schemaVersion: 'ComplianceResult/v2',
    domain: 'aqua-input-check',
    offlineOnlyEnforced: offlineOnly,
    disclaimer: 'Advisory compliance pre-check only; not an official agricultural inspection or legal ruling.',
    deterministicFindings,
    semanticFindings,
    freshnessWarnings,
    passedDeterministicGate: !deterministicFindings.some((f) => f.severity === 'blocker'),
  };
}
