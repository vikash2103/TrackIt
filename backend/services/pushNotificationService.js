// Observer Pattern — budget threshold events trigger push notifications
const webpush = require('web-push');
const Notification = require('../models/Notification');
const User = require('../models/User');
const logger = require('../utils/logger');

// Configure VAPID
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY &&
    !process.env.VAPID_PUBLIC_KEY.startsWith('PLACEHOLDER')) {
  webpush.setVapidDetails(
    process.env.VAPID_EMAIL || 'mailto:vikash@trackit.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

// Observer registry — subscribers to budget events
const observers = [];

const subscribe = (observerFn) => {
  observers.push(observerFn);
};

const notify = async (event) => {
  for (const observer of observers) {
    try {
      await observer(event);
    } catch (err) {
      logger.error(`Observer error: ${err.message}`);
    }
  }
};

// Budget threshold observer
const budgetThresholdObserver = async ({ userId, category, percentUsed, spent, limit }) => {
  if (percentUsed < 80) return;

  const type = percentUsed >= 100 ? 'budget_exceeded' : 'budget_alert';
  const message = percentUsed >= 100
    ? `⚠️ Budget exceeded for ${category}! Spent $${spent.toFixed(2)} of $${limit.toFixed(2)}.`
    : `🔔 ${category} budget at ${Math.round(percentUsed)}%! Spent $${spent.toFixed(2)} of $${limit.toFixed(2)}.`;

  // Save notification to DB
  const notification = await Notification.create({
    userId,
    message,
    type,
    category,
    percentUsed,
  });

  // Send push notification if user has subscription
  const user = await User.findById(userId);
  if (user && user.pushSubscription && user.pushSubscription.endpoint) {
    const payload = JSON.stringify({
      title: type === 'budget_exceeded' ? 'Budget Exceeded!' : 'Budget Alert',
      body: message,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      data: { category, percentUsed },
    });

    try {
      await webpush.sendNotification(user.pushSubscription, payload);
      logger.info(`Push sent to user ${userId} for ${category} (${Math.round(percentUsed)}%)`);
    } catch (pushError) {
      logger.warn(`Push failed for user ${userId}: ${pushError.message}`);
      // If subscription expired, clear it
      if (pushError.statusCode === 410) {
        await User.findByIdAndUpdate(userId, { pushSubscription: null });
      }
    }
  }

  return notification;
};

// Register default observer
subscribe(budgetThresholdObserver);

// Check budget thresholds for a user after expense change
const checkBudgetThresholds = async (userId, expenses, budget) => {
  if (!budget) return;

  const categoryMap = {
    Food: 'food',
    Transport: 'transport',
    Entertainment: 'entertainment',
    Utilities: 'utilities',
    Shopping: 'shopping',
    Savings: 'savings',
    Other: 'other',
  };

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  // Filter expenses for current month/year
  const monthExpenses = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() + 1 === budget.month && d.getFullYear() === budget.year;
  });

  // Calculate spent per category
  const spentByCategory = {};
  monthExpenses.forEach(e => {
    const key = categoryMap[e.category] || 'other';
    spentByCategory[key] = (spentByCategory[key] || 0) + e.amount;
  });

  // Check each category limit
  for (const [key, limit] of Object.entries(budget.categoryLimits)) {
    if (!limit || limit <= 0) continue;
    const spent = spentByCategory[key] || 0;
    const percentUsed = (spent / limit) * 100;

    if (percentUsed >= 80) {
      await notify({
        userId,
        category: key.charAt(0).toUpperCase() + key.slice(1),
        percentUsed,
        spent,
        limit,
      });
    }
  }
};

// Send custom push notification
const sendPushToUser = async (userId, title, body, data = {}) => {
  const user = await User.findById(userId);
  if (!user || !user.pushSubscription || !user.pushSubscription.endpoint) {
    return { sent: false, reason: 'No subscription' };
  }

  const payload = JSON.stringify({
    title,
    body,
    icon: '/icons/icon-192x192.png',
    data,
  });

  try {
    await webpush.sendNotification(user.pushSubscription, payload);
    return { sent: true };
  } catch (err) {
    logger.error(`sendPushToUser error: ${err.message}`);
    if (err.statusCode === 410) {
      await User.findByIdAndUpdate(userId, { pushSubscription: null });
    }
    return { sent: false, reason: err.message };
  }
};

module.exports = {
  checkBudgetThresholds,
  sendPushToUser,
  subscribe,
  notify,
};
