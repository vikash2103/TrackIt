import { describe, test, expect } from 'vitest';
import {
  validateExpenseForm,
  validateLoginForm,
  validateRegisterForm,
  getBudgetRemaining,
  getBudgetPercent,
} from './validators';

describe('validateExpenseForm', () => {
  test('valid expense passes', () => {
    const result = validateExpenseForm({ amount: 50, category: 'Food', date: '2026-05-01' });
    expect(result.isValid).toBe(true);
    expect(Object.keys(result.errors)).toHaveLength(0);
  });

  test('rejects amount = 0', () => {
    const { isValid, errors } = validateExpenseForm({ amount: 0, category: 'Food', date: '2026-05-01' });
    expect(isValid).toBe(false);
    expect(errors.amount).toMatch(/greater than 0/);
  });

  test('rejects negative amount', () => {
    const { isValid, errors } = validateExpenseForm({ amount: -5, category: 'Food', date: '2026-05-01' });
    expect(isValid).toBe(false);
    expect(errors.amount).toBeDefined();
  });

  test('rejects missing category', () => {
    const { isValid, errors } = validateExpenseForm({ amount: 20, date: '2026-05-01' });
    expect(isValid).toBe(false);
    expect(errors.category).toMatch(/required/);
  });

  test('rejects invalid category', () => {
    const { isValid, errors } = validateExpenseForm({ amount: 20, category: 'InvalidCat', date: '2026-05-01' });
    expect(isValid).toBe(false);
    expect(errors.category).toBeDefined();
  });

  test('rejects missing date', () => {
    const { isValid, errors } = validateExpenseForm({ amount: 20, category: 'Food' });
    expect(isValid).toBe(false);
    expect(errors.date).toBeDefined();
  });

  test('rejects description over 500 chars', () => {
    const { isValid, errors } = validateExpenseForm({
      amount: 20, category: 'Food', date: '2026-05-01',
      description: 'a'.repeat(501),
    });
    expect(isValid).toBe(false);
    expect(errors.description).toBeDefined();
  });
});

describe('validateLoginForm', () => {
  test('valid login passes', () => {
    const result = validateLoginForm({ email: 'a@b.com', password: 'pass123' });
    expect(result.isValid).toBe(true);
  });

  test('rejects invalid email', () => {
    const { isValid, errors } = validateLoginForm({ email: 'notanemail', password: 'pass123' });
    expect(isValid).toBe(false);
    expect(errors.email).toBeDefined();
  });

  test('rejects short password', () => {
    const { isValid, errors } = validateLoginForm({ email: 'a@b.com', password: 'abc' });
    expect(isValid).toBe(false);
    expect(errors.password).toBeDefined();
  });
});

describe('validateRegisterForm', () => {
  test('valid registration passes', () => {
    const result = validateRegisterForm({ name: 'Vikash', email: 'a@b.com', password: 'pass123', confirmPassword: 'pass123' });
    expect(result.isValid).toBe(true);
  });

  test('rejects mismatched passwords', () => {
    const { isValid, errors } = validateRegisterForm({ name: 'Vikash', email: 'a@b.com', password: 'pass123', confirmPassword: 'pass456' });
    expect(isValid).toBe(false);
    expect(errors.confirmPassword).toBeDefined();
  });

  test('rejects short name', () => {
    const { isValid, errors } = validateRegisterForm({ name: 'V', email: 'a@b.com', password: 'pass123', confirmPassword: 'pass123' });
    expect(isValid).toBe(false);
    expect(errors.name).toBeDefined();
  });
});

describe('getBudgetRemaining', () => {
  test('calculates remaining correctly', () => {
    expect(getBudgetRemaining(1000, 650)).toBe(350);
  });

  test('returns 0 when over budget', () => {
    expect(getBudgetRemaining(1000, 1200)).toBe(0);
  });

  test('returns 0 when budget is 0', () => {
    expect(getBudgetRemaining(0, 500)).toBe(0);
  });
});

describe('getBudgetPercent', () => {
  test('calculates 65% correctly', () => {
    expect(getBudgetPercent(1000, 650)).toBe(65);
  });

  test('caps at 100%', () => {
    expect(getBudgetPercent(1000, 1200)).toBe(100);
  });

  test('returns 0 when budget is 0', () => {
    expect(getBudgetPercent(0, 500)).toBe(0);
  });
});
