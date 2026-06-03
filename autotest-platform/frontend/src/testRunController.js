const asyncHandler = require('express-async-handler');
const TestRun = require('../models/TestRun');
const TestSuite = require('../models/TestSuite');
const Project = require('../models/Project');
const testExecutionService = require('../services/testExecutionService');
const logger = require('../utils/logger');

// @desc    Get all test runs for a project
// @route   GET /api/test-runs?project=:id
// @access  Private
const getTestRuns = asyncHandler(async (req, res) => {
  const { project, suite, status, limit = 20, page = 1 } = req.query;
  const filter = {};

  if (project) filter.project = project;
  if (suite) filter.testSuite = suite;
  if (status) filter.status = status;

  const total = await TestRun.countDocuments(filter);
  const runs = await TestRun.find(filter)
    .populate('triggeredBy', 'name email')
    .populate('testSuite', 'name type')
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((Number(page) - 1) * Number(limit));

  res.json({
    success: true,
    data: {
      runs,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    },
  });
});

// @desc    Get single test run
// @route   GET /api/test-runs/:id
// @access  Private
const getTestRun = asyncHandler(async (req, res) => {
  const run = await TestRun.findById(req.params.id)
    .populate('triggeredBy', 'name email avatar')
    .populate('testSuite', 'name type config')
    .populate('project', 'name color');

  if (!run) {
    res.status(404);
    throw new Error('Test run not found');
  }

  res.json({ success: true, data: { run } });
});

// @desc    Trigger a new test run
// @route   POST /api/test-runs
// @access  Private
const createTestRun = asyncHandler(async (req, res) => {
  const { projectId, suiteId, environment = 'development', branch = 'main' } = req.body;

  const suite = await TestSuite.findById(suiteId).populate('testCases');
  if (!suite) {
    res.status(404);
    throw new Error('Test suite not found');
  }

  const project = await Project.findById(projectId);
  if (!project) {
    res.status(404);
    throw new Error('Project not found');
  }

  // Create run record
  const run = await TestRun.create({
    project: projectId,
    testSuite: suiteId,
    triggeredBy: req.user._id,
    triggerType: 'manual',
    status: 'queued',
    environment,
    branch,
    summary: {
      total: suite.testCases.filter((tc) => tc.isActive).length,
    },
  });

  logger.info(`Test run ${run._id} queued for suite: ${suite.name}`);

  // Emit real-time event
  const io = req.app.get('io');
  io.to(`project-${projectId}`).emit('test-run-started', {
    runId: run._id,
    suiteName: suite.name,
    status: 'queued',
  });

  // Execute tests asynchronously
  testExecutionService
    .executeTestSuite(run._id, suite, project, io)
    .catch((err) => logger.error(`Test execution error: ${err.message}`));

  res.status(201).json({
    success: true,
    message: 'Test run queued successfully',
    data: { run },
  });
});

// @desc    Cancel a running test run
// @route   PUT /api/test-runs/:id/cancel
// @access  Private
const cancelTestRun = asyncHandler(async (req, res) => {
  const run = await TestRun.findById(req.params.id);
  if (!run) {
    res.status(404);
    throw new Error('Test run not found');
  }

  if (!['queued', 'running'].includes(run.status)) {
    res.status(400);
    throw new Error('Cannot cancel a completed test run');
  }

  run.status = 'cancelled';
  run.completedAt = new Date();
  await run.save();

  const io = req.app.get('io');
  io.to(`project-${run.project}`).emit('test-run-cancelled', { runId: run._id });

  res.json({ success: true, message: 'Test run cancelled', data: { run } });
});

// @desc    Get test run statistics
// @route   GET /api/test-runs/stats
// @access  Private
const getStats = asyncHandler(async (req, res) => {
  const { projectId, days = 30 } = req.query;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const filter = { createdAt: { $gte: since } };
  if (projectId) filter.project = projectId;

  const stats = await TestRun.aggregate([
    { $match: filter },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgDuration: { $avg: '$duration' },
      },
    },
  ]);

  const dailyTrend = await TestRun.aggregate([
    { $match: filter },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        total: { $sum: 1 },
        passed: { $sum: { $cond: [{ $eq: ['$status', 'passed'] }, 1, 0] } },
        failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({ success: true, data: { stats, dailyTrend } });
});

module.exports = { getTestRuns, getTestRun, createTestRun, cancelTestRun, getStats };
