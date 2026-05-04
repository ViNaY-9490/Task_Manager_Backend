const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { getNotifications, markAsRead, getActivityLogs } = require('../controllers/notificationController');

router.use(protect);

router.get('/', getNotifications);
router.put('/:id/read', markAsRead);
router.get('/activity', getActivityLogs);

module.exports = router;