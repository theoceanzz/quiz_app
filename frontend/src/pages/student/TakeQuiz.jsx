import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Timer from "../../components/Timer";
import Loading from "../../components/Loading";
import toast from "react-hot-toast";

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  // startedAt is set when the student CONFIRMS and starts the quiz
  const [startedAt, setStartedAt] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const submittingRef = useRef(false); // prevent double-submit on auto-submit
  const questionIndicesRef = useRef([]); // maps position → originalIndex

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await API.get(`/quizzes/${id}`);
        setQuiz(res.data.data);
        setAnswers(new Array(res.data.data.questions.length).fill(null));
        // Store originalIndex for each served question (for submit mapping)
        questionIndicesRef.current = res.data.data.questions.map(
          (q, i) => q.originalIndex ?? i,
        );
      } catch (err) {
        toast.error("Failed to load quiz") + err.message;
        navigate("/quizzes");
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id, navigate]);

  const handleStart = () => {
    setStartedAt(new Date().toISOString()); // record exact start time
    setConfirmed(true);
  };

  const handleSelectAnswer = (questionIndex, optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = useCallback(
    async (currentAnswers) => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);

      try {
        const answersToSubmit = currentAnswers || answers;
        const formattedAnswers = answersToSubmit.map(
          (selectedAnswer, index) => ({
            questionIndex: questionIndicesRef.current[index] ?? index,
            selectedAnswer: selectedAnswer !== null ? selectedAnswer : -1,
          }),
        );

        const res = await API.post(`/quizzes/${id}/submit`, {
          answers: formattedAnswers,
          startedAt,
        });

        toast.success("Quiz submitted successfully!");
        navigate(`/results/${res.data.data.resultId}`, {
          state: { resultData: res.data.data },
        });
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to submit quiz");
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [answers, id, navigate, startedAt],
  );

  // useCallback ensures handleTimeUp gets the latest handleSubmit
  const handleTimeUp = useCallback(() => {
    toast("⏰ Time is up! Auto-submitting...", { duration: 3000 });
    handleSubmit(answers);
  }, [handleSubmit, answers]);

  if (loading) return <Loading text="Loading quiz..." />;
  if (!quiz) return null;

  // Pre-quiz confirmation screen
  if (!confirmed) {
    return (
      <div className="page-container">
        <div
          className="card"
          style={{
            maxWidth: "600px",
            margin: "2rem auto",
            textAlign: "center",
          }}
        >
          <h2 style={{ marginBottom: "1rem" }}>{quiz.title}</h2>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            {quiz.description}
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "2rem",
              marginBottom: "2rem",
              color: "var(--text-secondary)",
            }}
          >
            <div>
              <strong
                style={{
                  display: "block",
                  fontSize: "1.5rem",
                  color: "var(--text-primary)",
                }}
              >
                {quiz.questions.length}
              </strong>
              Questions
            </div>
            <div>
              <strong
                style={{
                  display: "block",
                  fontSize: "1.5rem",
                  color: "var(--text-primary)",
                }}
              >
                {quiz.timeLimit}
              </strong>
              Minutes
            </div>
            <div>
              <strong
                style={{
                  display: "block",
                  fontSize: "1.5rem",
                  color: "var(--text-primary)",
                  textTransform: "capitalize",
                }}
              >
                {quiz.difficulty}
              </strong>
              Difficulty
            </div>
          </div>
          <div className="alert alert-error" style={{ textAlign: "left" }}>
            ⚠️ Once you start, the timer will begin. You cannot pause or restart
            the quiz.
          </div>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              marginTop: "1.5rem",
            }}
          >
            <button
              className="btn btn-secondary"
              onClick={() => navigate("/quizzes")}
            >
              Go Back
            </button>
            <button className="btn btn-primary btn-lg" onClick={handleStart}>
              Start Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const answeredCount = answers.filter((a) => a !== null).length;
  const progress = (answeredCount / quiz.questions.length) * 100;
  const unansweredIndices = answers
    .map((a, i) => (a === null ? i + 1 : null))
    .filter(Boolean);

  return (
    <div className="page-container">
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>{quiz.title}</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Question {currentQuestion + 1} of {quiz.questions.length} &middot;{" "}
            {answeredCount} answered
          </p>
        </div>
        <Timer
          duration={quiz.timeLimit}
          onTimeUp={handleTimeUp}
          isActive={confirmed}
        />
      </div>

      {/* Progress bar */}
      <div className="quiz-progress">
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question */}
      <div className="question-card">
        <h3>
          <span
            style={{ color: "var(--primary-color)", marginRight: "0.5rem" }}
          >
            Q{currentQuestion + 1}.
          </span>
          {question.questionText}
        </h3>
        <div className="options-list">
          {question.options.map((option, idx) => (
            <div
              key={idx}
              className={`option-item ${answers[currentQuestion] === idx ? "selected" : ""}`}
              onClick={() => handleSelectAnswer(currentQuestion, idx)}
            >
              <span className="option-marker">
                {String.fromCharCode(65 + idx)}
              </span>
              <span>{option}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div className="question-nav">
        <button
          className="btn btn-secondary"
          onClick={() => setCurrentQuestion((prev) => prev - 1)}
          disabled={currentQuestion === 0}
        >
          ← Previous
        </button>

        {/* Question dot navigator */}
        <div
          style={{
            display: "flex",
            gap: "0.35rem",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {quiz.questions.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentQuestion(idx)}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "6px",
                border: `1px solid ${idx === currentQuestion ? "var(--primary-color)" : "var(--border-color)"}`,
                background:
                  answers[idx] !== null
                    ? "var(--primary-color)"
                    : idx === currentQuestion
                      ? "var(--primary-light)"
                      : "var(--card-bg)",
                color: answers[idx] !== null ? "#fff" : "var(--text-primary)",
                cursor: "pointer",
                fontSize: "0.75rem",
                fontWeight: 600,
                fontFamily: "inherit",
              }}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {currentQuestion === quiz.questions.length - 1 ? (
          <button
            className="btn btn-success"
            onClick={() => {
              if (unansweredIndices.length > 0) {
                toast.error(
                  `Please answer all questions before submitting. Unanswered: Q${unansweredIndices.join(", Q")}.`,
                  { duration: 4000 },
                );
                return;
              }
              handleSubmit();
            }}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Quiz"}
          </button>
        ) : (
          <button
            className="btn btn-primary"
            onClick={() => setCurrentQuestion((prev) => prev + 1)}
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
};

export default TakeQuiz;
