const asyncHandler = require('../utils/asyncHandler');
const projectService = require('../services/projectService');

const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body, req.user._id);
  res.status(201).json({ success: true, data: project });
});

const getProjectsByWorkspace = asyncHandler(async (req, res) => {
  const projects = await projectService.getProjectsByWorkspace(
    req.params.workspaceId,
    req.user._id
  );
  res.status(200).json({ success: true, data: projects });
});

module.exports = { createProject, getProjectsByWorkspace };