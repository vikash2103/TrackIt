const { getBudgetRemaining } = require('../controllers/budgetController');

describe('getBudgetRemaining', () => {
  test('returns correct remaining when under budget', () => {
    expect(getBudgetRemaining(1000, 650)).toBe(350);
  });

  test('returns 0 when exactly at budget', () => {
    expect(getBudgetRemaining(1000, 1000)).toBe(0);
  });

  test('returns 0 when over budget (no negatives)', () => {
    expect(getBudgetRemaining(1000, 1200)).toBe(0);
  });

  test('returns 0 when totalBudget is 0', () => {
    expect(getBudgetRemaining(0, 500)).toBe(0);
  });

  test('handles decimal amounts correctly', () => {
    expect(getBudgetRemaining(500.50, 200.25)).toBeCloseTo(300.25);
  });

  test('returns full budget when nothing spent', () => {
    expect(getBudgetRemaining(1000, 0)).toBe(1000);
  });
});

describe('Budget category calculations', () => {
  const calculateCategoryPercentage = (spent, limit) => {
    if (!limit || limit <= 0) return 0;
    return Math.min(100, (spent / limit) * 100);
  };

  test('calculates 50% usage correctly', () => {
    expect(calculateCategoryPercentage(50, 100)).toBe(50);
  });

  test('caps at 100% even when overspent', () => {
    expect(calculateCategoryPercentage(150, 100)).toBe(100);
  });

  test('returns 0 when limit is 0', () => {
    expect(calculateCategoryPercentage(50, 0)).toBe(0);
  });

  test('returns 0 when nothing spent', () => {
    expect(calculateCategoryPercentage(0, 100)).toBe(0);
  });

  test('calculates 80% threshold correctly', () => {
    expect(calculateCategoryPercentage(80, 100)).toBe(80);
  });
});
