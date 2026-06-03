import { useState, useEffect, useCallback } from 'react';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
} from '../services/expenseService';
import { toast } from 'react-toastify';

export function useExpenses(month, year) {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getExpenses({ month, year });
      setExpenses(data.expenses || []);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to fetch expenses';
      setError(msg);
      console.error('[useExpenses] fetchExpenses:', msg);
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await getExpenseSummary(month, year);
      setSummary(data);
    } catch (err) {
      console.error('[useExpenses] fetchSummary:', err.response?.data?.message);
    }
  }, [month, year]);

  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, [fetchExpenses, fetchSummary]);

  const addExpense = async (form) => {
    try {
      const data = await createExpense(form);
      setExpenses(prev => [data.expense, ...prev]);
      await fetchSummary();
      toast.success('Expense added!');
      return data.expense;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to add expense';
      toast.error(msg);
      console.error('[useExpenses] addExpense:', msg);
      throw err;
    }
  };

  const editExpense = async (id, form) => {
    try {
      const data = await updateExpense(id, form);
      setExpenses(prev => prev.map(e => e._id === id ? data.expense : e));
      await fetchSummary();
      toast.success('Expense updated!');
      return data.expense;
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update expense';
      toast.error(msg);
      console.error('[useExpenses] editExpense:', msg);
      throw err;
    }
  };

  const removeExpense = async (id) => {
    try {
      await deleteExpense(id);
      setExpenses(prev => prev.filter(e => e._id !== id));
      await fetchSummary();
      toast.success('Expense deleted');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete expense';
      toast.error(msg);
      console.error('[useExpenses] removeExpense:', msg);
      throw err;
    }
  };

  return {
    expenses,
    summary,
    loading,
    error,
    addExpense,
    editExpense,
    removeExpense,
    refresh: fetchExpenses,
  };
}
