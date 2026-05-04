const Task = require('../models/Task');
const Project = require('../models/Project');
const Workspace = require('../models/Workspace');
const ApiError = require('../utils/ApiError');
const activityService = require('./activityService');
const notificationService = require('./notificationService');

const checkMembership = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) throw new ApiError(404, 'Project not found');
  const workspace = await Workspace.findById(project.workspace);
  if (!workspace) throw new ApiError(404, 'Workspace not found');
  const isMember = workspace.owner.equals(userId) ||
    workspace.members.some((m) => m.user.equals(userId));
  if (!isMember) throw new ApiError(403, 'Not a member of this workspace');
  return { project, workspace };
};

const createTask = async (taskData, userId) => {
  const { project, workspace } = await checkMembership(taskData.project, userId);
  taskData.createdBy = userId;
  const task = await Task.create(taskData);
  await activityService.logActivity({
    user: userId,
    action: 'created_task',
    entityType: 'Task',
    entityId: task._id,
    details: `Task "${task.title}" created`,
    workspace: workspace._id,
  });
  return task;
};

const updateTask = async (taskId, updateData, userId) => {
  const task = await Task.findById(taskId);
  if (!task) throw new ApiError(404, 'Task not found');

  const { project, workspace } = await checkMembership(task.project, userId);

  const oldStatus = task.status;
  const oldAssignee = task.assignedTo;

  Object.assign(task, updateData);
  await task.save();

  // Log status change
  if (updateData.status && updateData.status !== oldStatus) {
    await activityService.logActivity({
      user: userId,
      action: 'status_changed',
      entityType: 'Task',
      entityId: task._id,
      details: `Status changed from ${oldStatus} to ${updateData.status}`,
      workspace: workspace._id,
    });
    await notificationService.createNotification({
      user: task.assignedTo || task.createdBy,
      message: `Task "${task.title}" status changed to ${updateData.status}`,
      type: 'status_changed',
      relatedEntity: { entityType: 'Task', entityId: task._id },
    });
  }

  // Log assign change
  if (updateData.assignedTo && !oldAssignee?.equals(updateData.assignedTo)) {
    await activityService.logActivity({
      user: userId,
      action: 'assigned_task',
      entityType: 'Task',
      entityId: task._id,
      details: `Task assigned to user ${updateData.assignedTo}`,
      workspace: workspace._id,
    });
    if (updateData.assignedTo) {
      await notificationService.createNotification({
        user: updateData.assignedTo,
        message: `You have been assigned task "${task.title}"`,
        type: 'task_assigned',
        relatedEntity: { entityType: 'Task', entityId: task._id },
      });
    }
  }

  return task;
};

const getSmartQueue = async (projectId, userId, filters = {}) => {
  await checkMembership(projectId, userId);
  const filter = { project: projectId, ...filters };

  // Use static method to get sorted tasks
  const tasks = await Task.getSmartQueue(filter);

  // Adjust priority for blocking dependencies
  const allTasks = await Task.find({ project: projectId }).select('dependencies');
  const blockingCountMap = {};
  allTasks.forEach((t) => {
    t.dependencies.forEach((depId) => {
      const depStr = depId.toString();
      blockingCountMap[depStr] = (blockingCountMap[depStr] || 0) + 1;
    });
  });

  // Recalculate scores on the fly (optional)
  const enhancedTasks = tasks.map((task) => {
    const extraPoints = (blockingCountMap[task._id.toString()] || 0) * 5;
    return {
      ...task.toObject(),
      adjustedPriorityScore: Math.min(task.priorityScore + extraPoints, 100),
    };
  });

  // Sort by adjusted score
  enhancedTasks.sort((a, b) => b.adjustedPriorityScore - a.adjustedPriorityScore);
  return enhancedTasks;
};

const deleteTask = async (taskId, userId) => {
  const task = await Task.findById(taskId);
  if (!task) throw new ApiError(404, 'Task not found');
  const { workspace } = await checkMembership(task.project, userId);
  await activityService.logActivity({
    user: userId,
    action: 'deleted_task',
    entityType: 'Task',
    entityId: task._id,
    details: `Task "${task.title}" deleted`,
    workspace: workspace._id,
  });
  await task.deleteOne();
  return { message: 'Task removed' };
};

module.exports = { createTask, updateTask, getSmartQueue, deleteTask };