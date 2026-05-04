const asyncHandler = require('../utils/asyncHandler');
const notificationService = require('../services/notificationService');
const activityService = require('../services/activityService');

const getNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const data = await notificationService.getUserNotifications(req.user._id, page, limit);
  res.status(200).json({ success: true, data });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user._id);
  if (!notification) return res.status(404).json({ success: false, message: 'Notification not found' });
  res.status(200).json({ success: true, data: notification });
});

const getActivityLogs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const filter = {};
  if (req.query.workspace) filter.workspace = req.query.workspace;
  const data = await activityService.getActivityLogs(filter, page, limit);
  res.status(200).json({ success: true, data });
});

module.exports = { getNotifications, markAsRead, getActivityLogs };