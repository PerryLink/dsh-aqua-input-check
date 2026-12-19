import { describe, it, expect } from 'vitest';
import { runAquaInputComplianceV2 } from '../src/v2-compliance-v2.js';

describe('dsh-aqua-input-check v2 compliance', () => {
  it('flags prohibited drugs and active withdrawal period via hybrid rules', () => {
    const res = runAquaInputComplianceV2(
      { docId: 'AQ-1', text: 'Batch log mentions malachite green dip.', fields: { withdrawalDaysRemaining: 5 } },
      undefined,
      {
        asOfDate: '2026-06-01',
        semanticSuggestions: [{ ruleId: 'SEM-1', severity: 'info', message: 'Verify pond label.', sourceCitation: 'LLM' }],
      },
    );
    expect(res.schemaVersion).toBe('ComplianceResult/v2');
    expect(res.passedDeterministicGate).toBe(false);
    expect(res.deterministicFindings.every((f) => f.source === 'deterministic_rule')).toBe(true);
    expect(res.semanticFindings[0]?.source).toBe('semantic_llm');
  });
});
