const { getBudgetRemaining } = require('../controllers/budgetController');

// Mock Expense model for unit tests
const validateExpenseInput = (data) => {
  const errors = [];
  if (!data.amount || isNaN(data.amount)) errors.push('Amount must be a number');
  if (Number(data.amount) <= 0) errors.push('Amount must be greater than 0');
  if (!data.category) errors.push('Category is required');
  const validCategories = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Savings', 'Other'];
  if (data.category && !validCategories.includes(data.category)) {
    errors.push(`Category must be one of: ${validCategories.join(', ')}`);
  }
  return { isValid: errors.length === 0, errors };
};

describe('Expense Validation', () => {
  test('valid expense passes validation', () => {
    const result = validateExpenseInput({
      amount: 50.00,
      category: 'Food',
      date: '2026-05-01',
      description: 'Lunch',
    });
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('rejects amount of 0', () => {
    const result = validateExpenseInput({ amount: 0, category: 'Food' });
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Amount must be greater than 0');
  });

  test('rejects negative amount', () => {
    const result = validateExpenseInput({ amount: -10, category: 'Transport' });
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Amount must be greater than 0');
  });

  test('rejects missing category', () => {
    const result = validateExpenseInput({ amount: 25 });
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('Category is required');
  });

  test('rejects invalid category', () => {
    const result = validateExpenseInput({ amount: 25, category: 'InvalidCat' });
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toMatch(/Category must be one of/);
  });

  test('rejects non-numeric amount', () => {
    const result = validateExpenseInput({ amount: 'abc', category: 'Food' });
    expect(result.isValid).toBe(false);
  });
});

describe('Push Notification Threshold', () => {
  const shouldTriggerAlert = (spent, limit) => {
    if (limit <= 0) return false;
    return (spent / limit) * 100 >= 80;
  };

  test('triggers at exactly 80%', () => {
    expect(shouldTriggerAlert(80, 100)).toBe(true);
  });

  test('triggers above 80%', () => {
    expect(shouldTriggerAlert(90, 100)).toBe(true);
  });

  test('triggers at 100%', () => {
    expect(shouldTriggerAlert(100, 100)).toBe(true);
  });

  test('does not trigger below 80%', () => {
    expect(shouldTriggerAlert(79, 100)).toBe(false);
  });

  test('does not trigger when limit is 0', () => {
    expect(shouldTriggerAlert(50, 0)).toBe(false);
  });
});
