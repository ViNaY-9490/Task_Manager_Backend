const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { createProject, getProjectsByWorkspace } = require('../controllers/projectController');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

router.use(protect);

router.post(
  '/',
  validate([
    body('name').notEmpty().withMessage('Project name is required'),
    body('workspace').notEmpty().withMessage('Workspace ID required'),
  ]),
  createProject
);
router.get('/workspace/:workspaceId', getProjectsByWorkspace);

module.exports = router;