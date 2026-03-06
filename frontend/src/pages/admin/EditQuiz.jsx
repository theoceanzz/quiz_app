import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import { HiOutlinePlus, HiOutlineTrash } from "react-icons/hi";
import toast from "react-hot-toast";

const EditQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await API.get(`/quizzes/${id}`);
        setFormData(res.data.data);
      } catch (err) {
        toast.error("Failed to load quiz") + err.message;
        navigate("/admin/quizzes");
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id, navigate]);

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
        {
          questionText: "",
          options: ["", "", "", ""],
          correctAnswer: 0,
          explanation: "",
        },
      ],
    });
  };

  const removeQuestion = (idx) => {
    if (formData.questions.length <= 1)
      return toast.error("Minimum 1 question required");
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== idx),
    });
  };

  const addOption = (qIdx) => {
    if (formData.questions[qIdx].options.length >= 6) return;
    const questions = [...formData.questions];
    questions[qIdx] = {
      ...questions[qIdx],
      options: [...questions[qIdx].options, ""],
    };
    setFormData({ ...formData, questions });
  };

  const removeOption = (qIdx, optIdx) => {
    const questions = [...formData.questions];
    if (questions[qIdx].options.length <= 2) return;
    const options = questions[qIdx].options.filter((_, i) => i !== optIdx);
    let correctAnswer = questions[qIdx].correctAnswer;
    if (correctAnswer >= options.length) correctAnswer = 0;
    questions[qIdx] = { ...questions[qIdx], options, correctAnswer };
    setFormData({ ...formData, questions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put(`/quizzes/${id}`, {
        title: formData.title,
        description: formData.description,
        timeLimit: parseInt(formData.timeLimit),
        category: formData.category,
        difficulty: formData.difficulty,
        questions: formData.questions,
        isPublished: formData.isPublished,
        questionsPerAttempt: formData.questionsPerAttempt
          ? parseInt(formData.questionsPerAttempt)
          : null,
      });
      toast.success("Quiz updated successfully!");
      navigate("/admin/quizzes");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update quiz");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading text="Loading quiz..." />;
  if (!formData) return null;

  return (
    <div
      className="page-container"
      style={{ maxWidth: "900px", margin: "0 auto" }}
    >
      <div className="page-header">
        <h1>Edit Quiz</h1>
        <p>Update the quiz details and questions</p>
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
              value={formData.description || ""}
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
                value={formData.category || ""}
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
                placeholder={`All (${formData.questions?.length})`}
                value={formData.questionsPerAttempt || ""}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) =>
                  setFormData({ ...formData, isPublished: e.target.checked })
                }
              />
              Published (visible to students)
            </label>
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
                  />
                  <input
                    className="form-control"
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
                >
                  <HiOutlinePlus /> Add Option
                </button>
              )}
            </div>

            <div className="form-group">
              <label>Explanation (optional)</label>
              <textarea
                className="form-control"
                value={question.explanation || ""}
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
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/admin/quizzes")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditQuiz;
