const asyncHandler = require('../utils/asyncHandler');
const workspaceService = require('../services/workspaceService');

const createWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.createWorkspace(req.body, req.user._id);
  res.status(201).json({ success: true, data: workspace });
});

const getUserWorkspaces = asyncHandler(async (req, res) => {
  const workspaces = await workspaceService.getWorkspacesForUser(req.user._id);
  res.status(200).json({ success: true, data: workspaces });
});

const addMember = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const { memberId, role } = req.body;
  const workspace = await workspaceService.addMember(workspaceId, req.user._id, memberId, role);
  res.status(200).json({ success: true, data: workspace });
});

module.exports = { createWorkspace, getUserWorkspaces, addMember };