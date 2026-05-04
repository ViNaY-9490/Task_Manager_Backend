const ActivityLog = require('../models/ActivityLog');

const logActivity = async (data) => {
  return ActivityLog.create(data);
};

const getActivityLogs = async (filter = {}, page = 1, limit = 20) => {
  const logs = await ActivityLog.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  const total = await ActivityLog.countDocuments(filter);
  return { logs, total, page, pages: Math.ceil(total / limit) };
};

module.exports = { logActivity, getActivityLogs };