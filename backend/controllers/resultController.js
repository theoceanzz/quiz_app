const Result = require('../models/Result');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

// @desc    Get current user's results
// @route   GET /api/results/my
// @access  Private
const getMyResults = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [results, total] = await Promise.all([
      Result.find({ userId: req.user._id })
        .populate('quizId', 'title category difficulty timeLimit')
        .sort({ submittedAt: -1 })
        .skip(skip)
        .limit(limit),
      Result.countDocuments({ userId: req.user._id })
    ]);

    res.json({
      success: true,
      data: results,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get result by ID with full details
// @route   GET /api/results/:id
// @access  Private
const getResultById = async (req, res, next) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('quizId')
      .populate('userId', 'name email');

    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    // Only allow owner or admin to view
    if (result.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Get results for a specific quiz (admin)
// @route   GET /api/results/quiz/:id
// @access  Private/Admin
const getQuizResults = async (req, res, next) => {
  try {
    const results = await Result.find({ quizId: req.params.id })
      .populate('userId', 'name email')
      .sort({ percentage: -1 });

    const stats = {
      totalAttempts: results.length,
      averageScore: results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.percentage, 0) / results.length)
        : 0,
      highestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0,
      lowestScore: results.length > 0 ? Math.min(...results.map(r => r.percentage)) : 0
    };

    res.json({ success: true, data: { results, stats } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get overall analytics (admin)
// @route   GET /api/results/analytics
// @access  Private/Admin
const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalQuizzes, totalAttempts, recentResults] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Quiz.countDocuments(),
      Result.countDocuments(),
      Result.find()
        .populate('userId', 'name')
        .populate('quizId', 'title')
        .sort({ submittedAt: -1 })
        .limit(10)
    ]);

    // Average score across all results
    const avgScoreAgg = await Result.aggregate([
      { $group: { _id: null, avgPercentage: { $avg: '$percentage' } } }
    ]);

    // Score distribution
    const scoreDistribution = await Result.aggregate([
      {
        $bucket: {
          groupBy: '$percentage',
          boundaries: [0, 20, 40, 60, 80, 101],
          default: 'other',
          output: { count: { $sum: 1 } }
        }
      }
    ]);

    // Quiz popularity (most attempted)
    const quizPopularity = await Result.aggregate([
      { $group: { _id: '$quizId', attempts: { $sum: 1 }, avgScore: { $avg: '$percentage' } } },
      { $sort: { attempts: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'quizzes',
          localField: '_id',
          foreignField: '_id',
          as: 'quiz'
        }
      },
      { $unwind: '$quiz' },
      { $project: { title: '$quiz.title', attempts: 1, avgScore: { $round: ['$avgScore', 1] } } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          totalStudents: totalUsers,
          totalQuizzes,
          totalAttempts,
          averageScore: avgScoreAgg.length > 0 ? Math.round(avgScoreAgg[0].avgPercentage) : 0
        },
        scoreDistribution,
        quizPopularity,
        recentResults
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaderboard
// @route   GET /api/results/leaderboard
// @access  Private
const getLeaderboard = async (req, res, next) => {
  try {
    const leaderboard = await Result.aggregate([
      {
        $group: {
          _id: '$userId',
          totalQuizzes: { $sum: 1 },
          avgPercentage: { $avg: '$percentage' },
          totalScore: { $sum: '$score' },
          bestScore: { $max: '$percentage' }
        }
      },
      { $sort: { avgPercentage: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          totalQuizzes: 1,
          avgPercentage: { $round: ['$avgPercentage', 1] },
          totalScore: 1,
          bestScore: 1
        }
      }
    ]);

    res.json({ success: true, data: leaderboard });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMyResults,
  getResultById,
  getQuizResults,
  getAnalytics,
  getLeaderboard
};
