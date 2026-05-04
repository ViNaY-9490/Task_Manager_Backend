// This service is used by taskService; can be extended for global queue
const taskService = require('./taskService');

const getProjectQueue = async (projectId, userId, statusFilter) => {
  return taskService.getSmartQueue(projectId, userId, statusFilter);
};

module.exports = { getProjectQueue };