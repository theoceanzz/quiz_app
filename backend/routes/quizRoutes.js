const express = require('express');
const router = express.Router();
const {
  createQuiz, getQuizzes, getQuizById,
  updateQuiz, deleteQuiz, submitQuiz, quizValidation
} = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getQuizzes)
  .post(authorize('admin'), quizValidation, createQuiz);

router.route('/:id')
  .get(getQuizById)
  .put(authorize('admin'), quizValidation, updateQuiz)
  .delete(authorize('admin'), deleteQuiz);

router.post('/:id/submit', authorize('student'), submitQuiz);

module.exports = router;
