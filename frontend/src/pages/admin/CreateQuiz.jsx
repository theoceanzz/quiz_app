import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi";
import toast from "react-hot-toast";

const emptyQuestion = {
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: "",
};

const CreateQuiz = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    timeLimit: 10,
    category: "General",
    difficulty: "medium",
    questionsPerAttempt: "",
    questions: [{ ...emptyQuestion, options: [...emptyQuestion.options] }],
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQuestionChange = (qIdx, field, value) => {
    const questions = [...formData.questions];
    questions[qIdx] = { ...questions[qIdx], [field]: value };
    setFormData({ ...formData, questions });
  };

  const handleOptionChange = (qIdx, optIdx, value) => {
    const questions = [...formData.questions];
    const options = [...questions[qIdx].options];
    options[optIdx] = value;
    questions[qIdx] = { ...questions[qIdx], options };
    setFormData({ ...formData, questions });
  };

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        { ...emptyQuestion, options: [...emptyQuestion.options] },
      ],
    });
  };

  const removeQuestion = (idx) => {
    if (formData.questions.length <= 1) {
      toast.error("Quiz must have at least 1 question");
      return;
    }
    const questions = formData.questions.filter((_, i) => i !== idx);
    setFormData({ ...formData, questions });
  };

  const addOption = (qIdx) => {
    const questions = [...formData.questions];
    if (questions[qIdx].options.length >= 6) {
      toast.error("Maximum 6 options per question");
      return;
    }
    questions[qIdx] = {
      ...questions[qIdx],
      options: [...questions[qIdx].options, ""],
    };
    setFormData({ ...formData, questions });
  };

  const removeOption = (qIdx, optIdx) => {
    const questions = [...formData.questions];
    if (questions[qIdx].options.length <= 2) {
      toast.error("Minimum 2 options required");
      return;
    }
    const options = questions[qIdx].options.filter((_, i) => i !== optIdx);
    // Adjust correctAnswer if needed
    let correctAnswer = questions[qIdx].correctAnswer;
    if (correctAnswer >= options.length) correctAnswer = 0;
    questions[qIdx] = { ...questions[qIdx], options, correctAnswer };
    setFormData({ ...formData, questions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    if (!formData.title.trim()) {
      toast.error("Title is required");
      setLoading(false);
      return;
    }
    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i];
      if (!q.questionText.trim()) {
        toast.error(`Question ${i + 1} text is required`);
        setLoading(false);
        return;
      }
      if (q.options.some((o) => !o.trim())) {
        toast.error(`All options in question ${i + 1} must be filled`);
        setLoading(false);
        return;
      }
    }

    try {
      await API.post("/quizzes", {
        ...formData,
        timeLimit: parseInt(formData.timeLimit),
        questionsPerAttempt: formData.questionsPerAttempt
          ? parseInt(formData.questionsPerAttempt)
          : null,
      });
      toast.success("Quiz created successfully!");
      navigate("/admin/quizzes");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create quiz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="page-container"
      style={{ maxWidth: "900px", margin: "0 auto" }}
    >
      <div className="page-header">
        <h1>Create New Quiz</h1>
        <p>Design a quiz for your students</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <h3
            style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}
          >
            Quiz Details
          </h3>
          <div className="form-group">
            <label>Title</label>
            <input
              name="title"
              className="form-control"
              placeholder="e.g., JavaScript Fundamentals"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              className="form-control"
              placeholder="Brief description of the quiz..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "1rem",
            }}
          >
            <div className="form-group">
              <label>Time Limit (minutes)</label>
              <input
                name="timeLimit"
                type="number"
                className="form-control"
                min="1"
                max="180"
                value={formData.timeLimit}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <input
                name="category"
                className="form-control"
                placeholder="e.g., Programming"
                value={formData.category}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select
                name="difficulty"
                className="form-control"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="form-group">
              <label>Questions per Attempt</label>
              <input
                name="questionsPerAttempt"
                type="number"
                className="form-control"
                min="1"
                placeholder={`All (${formData.questions.length})`}
                value={formData.questionsPerAttempt}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {formData.questions.map((question, qIdx) => (
          <div
            key={qIdx}
            className="card"
            style={{
              marginBottom: "1rem",
              borderLeft: "4px solid var(--primary-color)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
              }}
            >
              <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>
                Question {qIdx + 1}
              </h3>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeQuestion(qIdx)}
              >
                <HiOutlineTrash /> Remove
              </button>
            </div>

            <div className="form-group">
              <label>Question Text</label>
              <textarea
                className="form-control"
                placeholder="Enter your question..."
                value={question.questionText}
                onChange={(e) =>
                  handleQuestionChange(qIdx, "questionText", e.target.value)
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Options</label>
              {question.options.map((option, optIdx) => (
                <div
                  key={optIdx}
                  style={{
                    display: "flex",
                    gap: "0.5rem",
                    marginBottom: "0.5rem",
                    alignItems: "center",
                  }}
                >
                  <input
                    type="radio"
                    name={`correct-${qIdx}`}
                    checked={question.correctAnswer === optIdx}
                    onChange={() =>
                      handleQuestionChange(qIdx, "correctAnswer", optIdx)
                    }
                    title="Mark as correct answer"
                    style={{ cursor: "pointer" }}
                  />
                  <input
                    className="form-control"
                    placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                    value={option}
                    onChange={(e) =>
                      handleOptionChange(qIdx, optIdx, e.target.value)
                    }
                    required
                    style={{ flex: 1 }}
                  />
                  {question.options.length > 2 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeOption(qIdx, optIdx)}
                      style={{ padding: "0.4rem" }}
                    >
                      <HiOutlineTrash />
                    </button>
                  )}
                </div>
              ))}
              {question.options.length < 6 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => addOption(qIdx)}
                  style={{ marginTop: "0.25rem" }}
                >
                  <HiOutlinePlus /> Add Option
                </button>
              )}
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  marginTop: "0.5rem",
                }}
              >
                ◉ Select the radio button next to the correct answer
              </p>
            </div>

            <div className="form-group">
              <label>Explanation (optional)</label>
              <textarea
                className="form-control"
                placeholder="Explain the correct answer..."
                value={question.explanation}
                onChange={(e) =>
                  handleQuestionChange(qIdx, "explanation", e.target.value)
                }
                style={{ minHeight: "60px" }}
              />
            </div>
          </div>
        ))}

        <div
          style={{
            display: "flex",
            gap: "1rem",
            justifyContent: "space-between",
            marginTop: "1rem",
          }}
        >
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={addQuestion}
          >
            <HiOutlinePlus /> Add Question
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Quiz"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateQuiz;
