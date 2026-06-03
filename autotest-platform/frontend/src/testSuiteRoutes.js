const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const TestSuite = require('../models/TestSuite');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

// GET /api/test-suites?project=:id
router.get('/', asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.project) filter.project = req.query.project;
  if (req.query.type) filter.type = req.query.type;
  const suites = await TestSuite.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: { suites } });
}));

// GET /api/test-suites/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const suite = await TestSuite.findById(req.params.id).populate('createdBy', 'name email');
  if (!suite) { res.status(404); throw new Error('Suite not found'); }
  res.json({ success: true, data: { suite } });
}));

// POST /api/test-suites
router.post('/', asyncHandler(async (req, res) => {
  const { name, description, project, type, testCases, config } = req.body;
  const suite = await TestSuite.create({ name, description, project, type, testCases, config, createdBy: req.user._id });
  res.status(201).json({ success: true, message: 'Suite created', data: { suite } });
}));

// PUT /api/test-suites/:id
router.put('/:id', asyncHandler(async (req, res) => {
  const suite = await TestSuite.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!suite) { res.status(404); throw new Error('Suite not found'); }
  res.json({ success: true, message: 'Suite updated', data: { suite } });
}));

// DELETE /api/test-suites/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const suite = await TestSuite.findByIdAndDelete(req.params.id);
  if (!suite) { res.status(404); throw new Error('Suite not found'); }
  res.json({ success: true, message: 'Suite deleted' });
}));

// POST /api/test-suites/:id/test-cases — add a test case
router.post('/:id/test-cases', asyncHandler(async (req, res) => {
  const suite = await TestSuite.findById(req.params.id);
  if (!suite) { res.status(404); throw new Error('Suite not found'); }
  suite.testCases.push(req.body);
  await suite.save();
  res.status(201).json({ success: true, message: 'Test case added', data: { suite } });
}));

// DELETE /api/test-suites/:id/test-cases/:caseId
router.delete('/:id/test-cases/:caseId', asyncHandler(async (req, res) => {
  const suite = await TestSuite.findById(req.params.id);
  if (!suite) { res.status(404); throw new Error('Suite not found'); }
  suite.testCases = suite.testCases.filter((tc) => tc._id.toString() !== req.params.caseId);
  await suite.save();
  res.json({ success: true, message: 'Test case removed' });
}));

module.exports = router;
