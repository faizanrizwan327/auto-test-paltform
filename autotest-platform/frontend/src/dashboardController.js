const asyncHandler = require('express-async-handler');
const Project = require('../models/Project');
const TestSuite = require('../models/TestSuite');
const TestRun = require('../models/TestRun');

// @desc    Get dashboard overview stats
// @route   GET /api/dashboard
// @access  Private
const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [projects, totalSuites, recentRuns, runStats, dailyTrend] = await Promise.all([
    Project.find({ $or: [{ owner: userId }, { 'members.user': userId }] }),
    TestSuite.countDocuments(),
    TestRun.find({ createdAt: { $gte: thirtyDaysAgo } })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('testSuite', 'name type')
      .populate('project', 'name color'),
    TestRun.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          avgDuration: { $avg: '$duration' },
        },
      },
    ]),
    TestRun.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          total: { $sum: 1 },
          passed: { $sum: { $cond: [{ $eq: ['$status', 'passed'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const stats = {
    passed: 0, failed: 0, running: 0, queued: 0, cancelled: 0, avgDuration: 0,
  };
  runStats.forEach((s) => {
    stats[s._id] = s.count;
    if (s._id === 'passed') stats.avgDuration = Math.round(s.avgDuration || 0);
  });
  const total = stats.passed + stats.failed;
  stats.passRate = total > 0 ? Math.round((stats.passed / total) * 100) : 0;

  res.json({
    success: true,
    data: {
      overview: {
        totalProjects: projects.length,
        totalSuites,
        totalRuns: total,
        passRate: stats.passRate,
        avgDuration: stats.avgDuration,
      },
      runStats: stats,
      recentRuns,
      dailyTrend,
      projects: projects.slice(0, 5),
    },
  });
});

module.exports = { getDashboard };
