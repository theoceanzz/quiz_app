const { body, validationResult } = require("express-validator");
const Quiz = require("../models/Quiz");
const Result = require("../models/Result");

// Validation rules for quiz creation/update
const quizValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),
  body("description").optional().trim(),
  body("timeLimit")
    .isInt({ min: 1, max: 180 })
    .withMessage("Time limit must be 1-180 minutes"),
  body("questions")
    .isArray({ min: 1 })
    .withMessage("At least 1 question is required"),
  body("questions.*.questionText")
    .trim()
    .notEmpty()
    .withMessage("Question text is required"),
  body("questions.*.options")
    .isArray({ min: 2, max: 6 })
    .withMessage("Each question must have 2-6 options"),
  body("questions.*.correctAnswer")
    .isInt({ min: 0 })
    .withMessage("Correct answer index is required"),
  body("questions.*.explanation").optional().trim(),
  body("category").optional().trim(),
  body("difficulty")
    .optional()
    .isIn(["easy", "medium", "hard"])
    .withMessage("Difficulty must be easy, medium, or hard"),
];

// @desc    Create new quiz
// @route   POST /api/quizzes
// @access  Private/Admin
const createQuiz = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const quizData = {
      ...req.body,
      createdBy: req.user._id,
    };

    const quiz = await Quiz.create(quizData);
    res.status(201).json({ success: true, data: quiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all quizzes (with pagination, search, filter)
// @route   GET /api/quizzes
// @access  Private
const getQuizzes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
      ];
    }

    // Only show published quizzes to students
    if (req.user.role === "student") {
      filter.isPublished = true;
    }

    const [quizzes, total] = await Promise.all([
      Quiz.find(filter)
        .populate("createdBy", "name")
        .select("-questions.correctAnswer -questions.explanation")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Quiz.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: quizzes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz by ID
// @route   GET /api/quizzes/:id
// @access  Private
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate(
      "createdBy",
      "name",
    );
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    // Admin gets full quiz data (with correct answers)
    if (req.user.role !== "student") {
      return res.json({ success: true, data: quiz });
    }

    // Student: attach originalIndex, Fisher-Yates shuffle, then slice to questionsPerAttempt
    const allQuestions = quiz.questions.map((q, i) => ({
      ...q.toObject(),
      originalIndex: i,
    }));

    for (let i = allQuestions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allQuestions[i], allQuestions[j]] = [allQuestions[j], allQuestions[i]];
    }

    const n = quiz.questionsPerAttempt;
    const selected =
      n && n < allQuestions.length ? allQuestions.slice(0, n) : allQuestions;

    // Strip correct answers and explanations before sending to student
    const questions = selected.map(
      ({ correctAnswer, explanation, ...rest }) => rest,
    );

    const quizObj = quiz.toObject();
    return res.json({ success: true, data: { ...quizObj, questions } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quiz
// @route   PUT /api/quizzes/:id
// @access  Private/Admin
const updateQuiz = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    // Only the creator or admin can update
    if (
      quiz.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Not authorized to update this quiz",
        });
    }

    const updatedQuiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: updatedQuiz });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private/Admin
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    await Quiz.findByIdAndDelete(req.params.id);
    // Also delete associated results
    await Result.deleteMany({ quizId: req.params.id });

    res.json({ success: true, message: "Quiz deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz answers
// @route   POST /api/quizzes/:id/submit
// @access  Private/Student
const submitQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res
        .status(404)
        .json({ success: false, message: "Quiz not found" });
    }

    const { answers, startedAt } = req.body;

    if (!answers || !Array.isArray(answers)) {
      return res
        .status(400)
        .json({ success: false, message: "Answers array is required" });
    }

    // Timer validation - check if submission is within time limit
    if (startedAt) {
      const startTime = new Date(startedAt).getTime();
      const now = Date.now();
      const elapsed = (now - startTime) / 1000 / 60; // in minutes
      const buffer = 1; // 1 minute grace period for network delays

      if (elapsed > quiz.timeLimit + buffer) {
        return res.status(400).json({
          success: false,
          message: "Time limit exceeded. Your submission was too late.",
        });
      }
    }

    // Calculate score — only grade the questions that were actually served
    let score = 0;
    const processedAnswers = answers.map(
      ({ questionIndex, selectedAnswer }) => {
        const question = quiz.questions[questionIndex];
        if (!question)
          return { questionIndex, selectedAnswer, isCorrect: false };
        const isCorrect = selectedAnswer === question.correctAnswer;
        if (isCorrect) score++;
        return { questionIndex, selectedAnswer, isCorrect };
      },
    );

    const totalQuestions = processedAnswers.length;
    const percentage = Math.round((score / totalQuestions) * 100);

    // Calculate time taken
    let timeTaken = 0;
    if (startedAt) {
      timeTaken = Math.round(
        (Date.now() - new Date(startedAt).getTime()) / 1000,
      );
    }

    const result = await Result.create({
      userId: req.user._id,
      quizId: quiz._id,
      answers: processedAnswers,
      score,
      totalQuestions,
      percentage,
      timeTaken,
      startedAt: startedAt || new Date(),
      submittedAt: new Date(),
    });

    // Populate and return result with quiz details
    await result.populate("quizId", "title questions");

    res.status(201).json({
      success: true,
      data: {
        resultId: result._id,
        quizTitle: quiz.title,
        score,
        totalQuestions,
        percentage,
        timeTaken,
        answers: processedAnswers,
        questions: processedAnswers.map(
          ({ questionIndex }) => quiz.questions[questionIndex],
        ),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  quizValidation,
};
