const Notification = require('../models/Notification');
const { getIO } = require('../config/socket');

const createNotification = async (data) => {
  if (!data.user) return null; // No user to notify
  const notification = await Notification.create(data);
  try {
    const io = getIO();
    io.to(`user:${data.user.toString()}`).emit('notification', notification);
  } catch (err) {
    console.error('Socket emission failed:', err.message);
  }
  return notification;
};

const getUserNotifications = async (userId, page = 1, limit = 20) => {
  const notifications = await Notification.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  const total = await Notification.countDocuments({ user: userId });
  return { notifications, total, page, pages: Math.ceil(total / limit) };
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { read: true },
    { new: true }
  );
  return notification;
};

module.exports = { createNotification, getUserNotifications, markAsRead };