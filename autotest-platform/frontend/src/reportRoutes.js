// reportRoutes.js
const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const TestRun = require('../models/TestRun');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  const { project, days = 30 } = req.query;
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const filter = { createdAt: { $gte: since }, status: { $in: ['passed', 'failed'] } };
  if (project) filter.project = project;

  const runs = await TestRun.find(filter)
    .sort({ createdAt: -1 })
    .populate('testSuite', 'name type')
    .populate('project', 'name color')
    .populate('triggeredBy', 'name');

  res.json({ success: true, data: { reports: runs } });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const run = await TestRun.findById(req.params.id)
    .populate('testSuite', 'name type config')
    .populate('project', 'name color technology')
    .populate('triggeredBy', 'name email');
  if (!run) { res.status(404); throw new Error('Report not found'); }
  res.json({ success: true, data: { report: run } });
}));

module.exports = router;
