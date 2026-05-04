const Workspace = require('../models/Workspace');
const ApiError = require('../utils/ApiError');

const createWorkspace = async (workspaceData, userId) => {
  workspaceData.owner = userId;
  workspaceData.members = [{ user: userId, role: 'admin' }];
  const workspace = await Workspace.create(workspaceData);
  return workspace;
};

const getWorkspacesForUser = async (userId) => {
  return Workspace.find({
    $or: [{ owner: userId }, { 'members.user': userId }],
  });
};

const addMember = async (workspaceId, userId, memberId, role = 'member') => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw new ApiError(404, 'Workspace not found');

  const isAdmin = workspace.owner.equals(userId) ||
    workspace.members.some(
      (m) => m.user.equals(userId) && m.role === 'admin'
    );
  if (!isAdmin) throw new ApiError(403, 'Only admins can add members');

  if (workspace.members.some((m) => m.user.equals(memberId))) {
    throw new ApiError(400, 'User is already a member');
  }

  workspace.members.push({ user: memberId, role });
  await workspace.save();
  return workspace;
};

module.exports = { createWorkspace, getWorkspacesForUser, addMember };