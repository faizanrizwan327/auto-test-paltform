const asyncHandler = require('express-async-handler');
const Project = require('../models/Project');
const TestSuite = require('../models/TestSuite');
const TestRun = require('../models/TestRun');

// @desc    Get all projects for user
// @route   GET /api/projects
// @access  Private
const getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({
    $or: [{ owner: req.user._id }, { 'members.user': req.user._id }],
    status: { $ne: 'archived' },
  })
    .populate('owner', 'name email avatar')
    .sort({ updatedAt: -1 });

  res.json({ success: true, data: { projects } });
});

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar');

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const suiteCount = await TestSuite.countDocuments({ project: project._id });
  const recentRuns = await TestRun.find({ project: project._id })
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('testSuite', 'name type');

  res.json({
    success: true,
    data: { project, suiteCount, recentRuns },
  });
});

// @desc    Create project
// @route   POST /api/projects
// @access  Private
const createProject = asyncHandler(async (req, res) => {
  const { name, description, technology, framework, repository, color, tags, settings } = req.body;

  const project = await Project.create({
    name,
    description,
    technology,
    framework,
    repository,
    color,
    tags,
    settings,
    owner: req.user._id,
  });

  await project.populate('owner', 'name email avatar');

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: { project },
  });
});

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this project');
  }

  const updated = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate('owner', 'name email avatar');

  res.json({ success: true, message: 'Project updated', data: { project: updated } });
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this project');
  }

  // Cascade delete test suites and runs
  await TestSuite.deleteMany({ project: project._id });
  await TestRun.deleteMany({ project: project._id });
  await project.deleteOne();

  res.json({ success: true, message: 'Project and all related data deleted' });
});

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private
const addMember = asyncHandler(async (req, res) => {
  const { userId, role = 'developer' } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  const alreadyMember = project.members.some((m) => m.user.toString() === userId);
  if (alreadyMember) {
    res.status(400);
    throw new Error('User is already a member');
  }

  project.members.push({ user: userId, role });
  await project.save();

  res.json({ success: true, message: 'Member added', data: { project } });
});

module.exports = { getProjects, getProject, createProject, updateProject, deleteProject, addMember };
