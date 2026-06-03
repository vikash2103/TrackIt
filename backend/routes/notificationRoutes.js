const express = require('express');
const router = express.Router();
const {
  subscribe,
  unsubscribe,
  sendNotification,
  getNotifications,
  markRead,
  markAllRead,
} = require('../controllers/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/subscribe', subscribe);
router.post('/unsubscribe', unsubscribe);
router.post('/send', sendNotification);
router.get('/', getNotifications);
router.patch('/read-all', markAllRead);
router.patch('/:id/read', markRead);

module.exports = router;
