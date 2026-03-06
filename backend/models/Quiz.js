const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, "Question text is required"],
    trim: true,
  },
  options: {
    type: [String],
    required: [true, "Options are required"],
    validate: {
      validator: function (v) {
        return v.length >= 2 && v.length <= 6;
      },
      message: "A question must have between 2 and 6 options",
    },
  },
  correctAnswer: {
    type: Number,
    required: [true, "Correct answer index is required"],
    min: 0,
  },
  explanation: {
    type: String,
    trim: true,
    default: "",
  },
});

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Quiz title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    timeLimit: {
      type: Number,
      required: [true, "Time limit is required"],
      min: [1, "Time limit must be at least 1 minute"],
      max: [180, "Time limit cannot exceed 180 minutes"],
    },
    questions: {
      type: [questionSchema],
      validate: {
        validator: function (v) {
          return v.length >= 1;
        },
        message: "A quiz must have at least 1 question",
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      trim: true,
      default: "General",
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    questionsPerAttempt: {
      type: Number,
      default: null, // null = use all questions
      min: [1, "questionsPerAttempt must be at least 1"],
    },
  },
  {
    timestamps: true,
  },
);

// Index for search
quizSchema.index({ title: "text", description: "text", category: "text" });

module.exports = mongoose.model("Quiz", quizSchema);
