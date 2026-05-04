const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const { createWorkspace, getUserWorkspaces, addMember } = require('../controllers/workspaceController');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

router.use(protect);

router.post(
  '/',
  validate([body('name').notEmpty().withMessage('Workspace name is required')]),
  createWorkspace
);
router.get('/', getUserWorkspaces);
router.post('/:workspaceId/members', addMember);

module.exports = router;