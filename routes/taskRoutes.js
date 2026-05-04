const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
  createTask,
  updateTask,
  getSmartQueue,
  deleteTask,
  parseTaskAI,
  summarizeTask,
} = require('../controllers/taskController');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

router.use(protect);

router.post(
  '/',
  validate([
    body('title').notEmpty().withMessage('Title is required'),
    body('project').notEmpty().withMessage('Project ID is required'),
  ]),
  createTask
);
router.put('/:id', updateTask);
router.get('/queue/:projectId', getSmartQueue);
router.delete('/:id', deleteTask);

// AI routes
router.post('/ai/parse', validate([body('text').notEmpty()]), parseTaskAI);
router.get('/ai/summarize/:id', summarizeTask);

module.exports = router;