const express = require('express');
const router = express.Router();
const { getTestRuns, getTestRun, createTestRun, cancelTestRun, getStats } = require('../controllers/testRunController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/stats', getStats);
router.route('/').get(getTestRuns).post(createTestRun);
router.route('/:id').get(getTestRun);
router.put('/:id/cancel', cancelTestRun);

module.exports = router;
