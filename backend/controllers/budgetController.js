const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const logger = require('../utils/logger');

// GET /api/budgets
const getBudget = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year = Number(req.query.year) || now.getFullYear();

    let budget = await Budget.findOne({ userId: req.user._id, month, year });

    if (!budget) {
      budget = {
        userId: req.user._id,
        month,
        year,
        categoryLimits: { food: 0, transport: 0, entertainment: 0, utilities: 0, shopping: 0, savings: 0, other: 0 },
      };
    }

    // Calculate spent per category
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await Expense.find({
      userId: req.user._id,
      date: { $gte: startDate, $lte: endDate },
    });

    const categoryMap = {
      Food: 'food', Transport: 'transport', Entertainment: 'entertainment',
      Utilities: 'utilities', Shopping: 'shopping', Savings: 'savings', Other: 'other',
    };

    const spentByCategory = {};
    expenses.forEach(e => {
      const key = categoryMap[e.category] || 'other';
      spentByCategory[key] = (spentByCategory[key] || 0) + e.amount;
    });

    const totalSpent = expenses.reduce((acc, e) => acc + e.amount, 0);
    const totalBudget = Object.values(budget.categoryLimits || {}).reduce((a, b) => a + b, 0);

    const categoryBreakdown = {};
    const limits = budget.categoryLimits || {};
    for (const key of Object.keys(limits)) {
      const limit = limits[key] || 0;
      const spent = spentByCategory[key] || 0;
      categoryBreakdown[key] = {
        limit,
        spent,
        remaining: Math.max(0, limit - spent),
        percentUsed: limit > 0 ? Math.min(100, (spent / limit) * 100).toFixed(1) : 0,
      };
    }

    res.json({
      success: true,
      budget: {
        ...(budget.toObject ? budget.toObject() : budget),
        totalBudget,
        totalSpent,
        totalRemaining: Math.max(0, totalBudget - totalSpent),
        percentUsed: totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100).toFixed(1) : 0,
        categoryBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/budgets
const setBudget = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.body.month) || now.getMonth() + 1;
    const year = Number(req.body.year) || now.getFullYear();
    const { categoryLimits } = req.body;

    if (!categoryLimits || typeof categoryLimits !== 'object') {
      res.status(400);
      throw new Error('categoryLimits object is required');
    }

    const sanitizedLimits = {
      food: Math.max(0, Number(categoryLimits.food) || 0),
      transport: Math.max(0, Number(categoryLimits.transport) || 0),
      entertainment: Math.max(0, Number(categoryLimits.entertainment) || 0),
      utilities: Math.max(0, Number(categoryLimits.utilities) || 0),
      shopping: Math.max(0, Number(categoryLimits.shopping) || 0),
      savings: Math.max(0, Number(categoryLimits.savings) || 0),
      other: Math.max(0, Number(categoryLimits.other) || 0),
    };

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, month, year },
      { categoryLimits: sanitizedLimits, updatedAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    );

    logger.info(`Budget set for ${req.user.email}: ${month}/${year}`);

    res.json({ success: true, budget });
  } catch (error) {
    next(error);
  }
};

// Helper exported for tests
const getBudgetRemaining = (totalBudget, totalSpent) => {
  if (totalBudget <= 0) return 0;
  return Math.max(0, totalBudget - totalSpent);
};

module.exports = { getBudget, setBudget, getBudgetRemaining };
