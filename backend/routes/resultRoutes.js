const express = require('express');
const router = express.Router();
const {
  getMyResults, getResultById, getQuizResults,
  getAnalytics, getLeaderboard
} = require('../controllers/resultController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.get('/my', getMyResults);
router.get('/leaderboard', getLeaderboard);
router.get('/analytics', authorize('admin'), getAnalytics);
router.get('/quiz/:id', authorize('admin'), getQuizResults);
router.get('/:id', getResultById);

module.exports = router;
