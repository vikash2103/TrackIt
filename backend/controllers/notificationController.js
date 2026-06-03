const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendPushToUser } = require('../services/pushNotificationService');
const logger = require('../utils/logger');

// POST /api/notifications/subscribe
const subscribe = async (req, res, next) => {
  try {
    const { endpoint, keys } = req.body;

    if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
      res.status(400);
      throw new Error('Invalid push subscription object');
    }

    await User.findByIdAndUpdate(req.user._id, {
      pushSubscription: { endpoint, keys },
    });

    logger.info(`Push subscription saved for user ${req.user.email}`);

    res.json({ success: true, message: 'Push subscription saved' });
  } catch (error) {
    next(error);
  }
};

// POST /api/notifications/unsubscribe
const unsubscribe = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { pushSubscription: null });

    res.json({ success: true, message: 'Push subscription removed' });
  } catch (error) {
    next(error);
  }
};

// POST /api/notifications/send — manual push trigger (testable via Postman)
const sendNotification = async (req, res, next) => {
  try {
    const { title, body, data } = req.body;

    if (!title || !body) {
      res.status(400);
      throw new Error('Title and body are required');
    }

    const result = await sendPushToUser(req.user._id, title, body, data || {});

    // Save to DB regardless of push success
    const notification = await Notification.create({
      userId: req.user._id,
      message: body,
      type: 'info',
    });

    res.json({ success: true, notification, push: result });
  } catch (error) {
    next(error);
  }
};

// GET /api/notifications
const getNotifications = async (req, res, next) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ sentAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false,
    });

    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/:id/read
const markRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true }
    );

    res.json({ success: true, message: 'Marked as read' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/read-all
const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = { subscribe, unsubscribe, sendNotification, getNotifications, markRead, markAllRead };
