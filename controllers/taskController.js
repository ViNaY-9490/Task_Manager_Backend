const asyncHandler = require('../utils/asyncHandler');
const taskService = require('../services/taskService');
const aiService = require('../services/aiService');

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.body, req.user._id);
  res.status(201).json({ success: true, data: task });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.body, req.user._id);
  res.status(200).json({ success: true, data: task });
});

const getSmartQueue = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const filters = {};
  if (req.query.status) filters.status = req.query.status;
  if (req.query.assignedTo) filters.assignedTo = req.query.assignedTo;
  const tasks = await taskService.getSmartQueue(projectId, req.user._id, filters);
  res.status(200).json({ success: true, data: tasks });
});

const deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.params.id, req.user._id);
  res.status(200).json({ success: true, data: result });
});

// AI endpoint: parse natural language to task JSON
const parseTaskAI = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ success: false, message: 'Text is required' });
  const parsed = await aiService.parseTaskFromText(text);
  res.status(200).json({ success: true, data: parsed });
});

// AI endpoint: summarize task
const summarizeTask = asyncHandler(async (req, res) => {
  const task = await require('../models/Task').findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  const summary = await aiService.summarizeTask(task);
  res.status(200).json({ success: true, data: { summary } });
});

module.exports = { createTask, updateTask, getSmartQueue, deleteTask, parseTaskAI, summarizeTask };