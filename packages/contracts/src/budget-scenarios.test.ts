import { describe, expect, it } from 'vitest';
import {
  BudgetScenarioLinesInputSchema,
  DistributionMethodInputSchema,
  percentOf,
  spreadOverMonths,
  sumDecimals,
} from './budget-scenarios';

const EID = ['8', '8', '8', '8', '8', '8', '8', '8', '8', '8', '10', '10'];

describe('spreading a yearly amount over the fiscal months', () => {
  it('spreads equally when there is no method, the last month taking the paisa left over', () => {
    const months = spreadOverMonths('1000', null);
    expect(months).toEqual([
      '83.33',
      '83.33',
      '83.34',
      '83.33',
      '83.33',
      '83.34',
      '83.33',
      '83.33',
      '83.34',
      '83.33',
      '83.33',
      '83.34',
    ]);
    expect(sumDecimals(months)).toBe('1000.00');
  });

  it('follows the method’s percentages and always adds up to the amount exactly', () => {
    expect(spreadOverMonths('1200', EID)).toEqual([
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '96.00',
      '120.00',
      '120.00',
    ]);
    for (const amount of ['0.01', '0.0050', '1', '999999.9999', '123456789.1234']) {
      for (const ratios of [
        null,
        EID,
        ['100', ...Array(11).fill('0')],
        [...Array(11).fill('0'), '100'],
      ]) {
        const months = spreadOverMonths(amount, ratios);
        expect(months).toHaveLength(12);
        expect(sumDecimals(months)).toBe(sumDecimals([amount]));
        expect(months.every((m) => !m.startsWith('-'))).toBe(true);
      }
    }
  });

  it('gives nothing to a month whose percentage is 0', () => {
    const months = spreadOverMonths('500', ['50', '50', ...Array(10).fill('0')]);
    expect(months.slice(0, 2)).toEqual(['250.00', '250.00']);
    expect(months.slice(2).every((m) => m === '0.00')).toBe(true);
  });
});

describe('exact decimals', () => {
  it('add up without floating-point drift', () => {
    expect(sumDecimals(['0.1', '0.2'])).toBe('0.30');
    expect(sumDecimals(['1.0005', '2'])).toBe('3.0005');
    expect(sumDecimals([])).toBe('0.00');
  });

  it('take a percentage, rounded half up to four decimals', () => {
    expect(percentOf('1350000', '110')).toBe('1485000.00');
    expect(percentOf('100', '33.3333')).toBe('33.3333');
    expect(percentOf('0.0001', '50')).toBe('0.0001');
  });
});

describe('distribution methods', () => {
  const method = (ratios: unknown[]) =>
    DistributionMethodInputSchema.safeParse({ code: 'eid', name: 'Eid heavy', ratios });

  it('need twelve percentages that add up to exactly 100', () => {
    const ok = method(EID);
    expect(ok.success && ok.data.code).toBe('EID');
    expect(method(EID.slice(1)).error?.issues[0]?.message).toBe(
      'Give a percentage for each of the 12 months',
    );
    expect(method([...EID.slice(0, 11), '9.99']).error?.issues[0]?.message).toBe(
      'The months add up to 99.99%; they must add up to 100%',
    );
    expect(method([...EID.slice(0, 11), '-10']).success).toBe(false);
    expect(method(['8.3333', ...Array(11).fill('8.3333')]).success).toBe(false);
  });
});

describe('a scenario’s lines', () => {
  it('allow a budget head once per department and cost centre', () => {
    const head = '01a22be5-6644-7f46-bd0c-5500cc0c363f';
    const dept = '01a22be5-67a4-7c07-8e6d-0847af57b28e';
    const result = BudgetScenarioLinesInputSchema.safeParse({
      lines: [
        { budget_head_id: head, department_id: dept, amount: '10' },
        { budget_head_id: head, amount: '10' },
        { budget_head_id: head, department_id: dept, amount: '20' },
      ],
    });
    expect(result.error?.issues.map((i) => i.path.join('.'))).toEqual(['lines.2.budget_head_id']);
  });
});
