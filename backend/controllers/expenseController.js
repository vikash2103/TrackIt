const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const { checkBudgetThresholds } = require('../services/pushNotificationService');
const logger = require('../utils/logger');

// GET /api/expenses
const getExpenses = async (req, res, next) => {
  try {
    const { month, year, category, limit = 100, page = 1 } = req.query;

    const query = { userId: req.user._id };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: startDate, $lte: endDate };
    }

    if (category) query.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Expense.countDocuments(query);
    const expenses = await Expense.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: expenses.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      expenses,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/expenses
const createExpense = async (req, res, next) => {
  try {
    const { amount, category, date, description } = req.body;

    if (!amount || amount <= 0) {
      res.status(400);
      throw new Error('Amount must be greater than 0');
    }

    if (!category) {
      res.status(400);
      throw new Error('Category is required');
    }

    const expense = await Expense.create({
      userId: req.user._id,
      amount: Number(amount),
      category,
      date: date ? new Date(date) : new Date(),
      description: description || '',
    });

    logger.info(`Expense created: ${req.user.email} - ${category} - $${amount}`);

    // Check budget thresholds after new expense
    const now = new Date(expense.date);
    const budget = await Budget.findOne({
      userId: req.user._id,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });

    if (budget) {
      const allExpenses = await Expense.find({ userId: req.user._id });
      await checkBudgetThresholds(req.user._id, allExpenses, budget);
    }

    res.status(201).json({ success: true, expense });
  } catch (error) {
    next(error);
  }
};

// PUT /api/expenses/:id
const updateExpense = async (req, res, next) => {
  try {
    const { amount, category, date, description } = req.body;

    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    if (amount !== undefined) {
      if (Number(amount) <= 0) {
        res.status(400);
        throw new Error('Amount must be greater than 0');
      }
      expense.amount = Number(amount);
    }
    if (category) expense.category = category;
    if (date) expense.date = new Date(date);
    if (description !== undefined) expense.description = description;

    await expense.save();

    logger.info(`Expense updated: ${expense._id}`);

    // Re-check budget thresholds
    const now = new Date(expense.date);
    const budget = await Budget.findOne({
      userId: req.user._id,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });

    if (budget) {
      const allExpenses = await Expense.find({ userId: req.user._id });
      await checkBudgetThresholds(req.user._id, allExpenses, budget);
    }

    res.json({ success: true, expense });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!expense) {
      res.status(404);
      throw new Error('Expense not found');
    }

    await expense.deleteOne();

    logger.info(`Expense deleted: ${req.params.id}`);

    res.json({ success: true, message: 'Expense deleted' });
  } catch (error) {
    next(error);
  }
};

// GET /api/expenses/summary — aggregated stats
const getExpenseSummary = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const targetMonth = Number(month) || now.getMonth() + 1;
    const targetYear = Number(year) || now.getFullYear();

    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59);

    const summary = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const totalSpent = summary.reduce((acc, s) => acc + s.total, 0);

    // Daily breakdown for chart
    const dailyBreakdown = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          amount: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      month: targetMonth,
      year: targetYear,
      totalSpent,
      byCategory: summary.map(s => ({
        category: s._id,
        total: s.total,
        count: s.count,
        percentage: totalSpent > 0 ? ((s.total / totalSpent) * 100).toFixed(1) : 0,
      })),
      dailyBreakdown: dailyBreakdown.map(d => ({
        day: d._id,
        amount: d.amount,
      })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, getExpenseSummary };
