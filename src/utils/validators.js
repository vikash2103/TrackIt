export const validateExpenseForm = (form) => {
  const errors = {};

  if (form.amount === '' || form.amount === undefined || form.amount === null || isNaN(form.amount)) {
    errors.amount = 'Amount must be a valid number';
  } else if (Number(form.amount) <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }

  const validCategories = ['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Savings', 'Other'];
  if (!form.category) {
    errors.category = 'Category is required';
  } else if (!validCategories.includes(form.category)) {
    errors.category = `Category must be one of: ${validCategories.join(', ')}`;
  }

  if (!form.date) {
    errors.date = 'Date is required';
  } else {
    const d = new Date(form.date);
    if (isNaN(d.getTime())) errors.date = 'Invalid date';
  }

  if (form.description && form.description.length > 500) {
    errors.description = 'Description too long (max 500 chars)';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validateLoginForm = (form) => {
  const errors = {};
  if (!form.email) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Invalid email format';
  if (!form.password) errors.password = 'Password is required';
  else if (form.password.length < 6) errors.password = 'Password must be at least 6 characters';
  return { isValid: Object.keys(errors).length === 0, errors };
};

export const validateRegisterForm = (form) => {
  const errors = {};
  if (!form.name || form.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!form.email) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Invalid email format';
  if (!form.password) errors.password = 'Password is required';
  else if (form.password.length < 6) errors.password = 'Password must be at least 6 characters';
  if (form.password !== form.confirmPassword) errors.confirmPassword = 'Passwords do not match';
  return { isValid: Object.keys(errors).length === 0, errors };
};

export const getBudgetRemaining = (totalBudget, totalSpent) => {
  if (!totalBudget || totalBudget <= 0) return 0;
  return Math.max(0, totalBudget - totalSpent);
};

export const getBudgetPercent = (totalBudget, totalSpent) => {
  if (!totalBudget || totalBudget <= 0) return 0;
  return Math.min(100, (totalSpent / totalBudget) * 100);
};
