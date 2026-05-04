const Project = require('../models/Project');
const Workspace = require('../models/Workspace');
const ApiError = require('../utils/ApiError');

const createProject = async (projectData, userId) => {
  const workspace = await Workspace.findById(projectData.workspace);
  if (!workspace) throw new ApiError(404, 'Workspace not found');

  const isMember = workspace.owner.equals(userId) ||
    workspace.members.some((m) => m.user.equals(userId));
  if (!isMember) throw new ApiError(403, 'You are not a member of this workspace');

  projectData.createdBy = userId;
  const project = await Project.create(projectData);
  return project;
};

const getProjectsByWorkspace = async (workspaceId, userId) => {
  const workspace = await Workspace.findById(workspaceId);
  if (!workspace) throw new ApiError(404, 'Workspace not found');

  const isMember = workspace.owner.equals(userId) ||
    workspace.members.some((m) => m.user.equals(userId));
  if (!isMember) throw new ApiError(403, 'Access denied');

  return Project.find({ workspace: workspaceId });
};

module.exports = { createProject, getProjectsByWorkspace };