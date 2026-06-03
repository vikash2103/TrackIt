import api from './api';

export const getExpenses = async (params = {}) => {
  const { data } = await api.get('/expenses', { params });
  return data;
};

export const createExpense = async (expenseData) => {
  const { data } = await api.post('/expenses', expenseData);
  return data;
};

export const updateExpense = async (id, expenseData) => {
  const { data } = await api.put(`/expenses/${id}`, expenseData);
  return data;
};

export const deleteExpense = async (id) => {
  const { data } = await api.delete(`/expenses/${id}`);
  return data;
};

export const getExpenseSummary = async (month, year) => {
  const { data } = await api.get('/expenses/summary', { params: { month, year } });
  return data;
};

export const getBudget = async (month, year) => {
  const { data } = await api.get('/budgets', { params: { month, year } });
  return data;
};

export const setBudget = async (budgetData) => {
  const { data } = await api.post('/budgets', budgetData);
  return data;
};
