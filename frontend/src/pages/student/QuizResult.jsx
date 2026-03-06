import { useParams, useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import toast from "react-hot-toast";

const QuizResult = () => {
  const { id } = useParams();
  const location = useLocation();
  const [result, setResult] = useState(location.state?.resultData || null);
  const [loading, setLoading] = useState(!location.state?.resultData);

  useEffect(() => {
    if (!result) {
      const fetchResult = async () => {
        try {
          const res = await API.get(`/results/${id}`);
          const data = res.data.data;
          setResult({
            score: data.score,
            totalQuestions: data.totalQuestions,
            percentage: data.percentage,
            timeTaken: data.timeTaken,
            answers: data.answers,
            questions: data.quizId?.questions || [],
            quizTitle: data.quizId?.title || "Quiz",
          });
        } catch (err) {
          toast.error("Failed to load result") + err.message;
        } finally {
          setLoading(false);
        }
      };
      fetchResult();
    }
  }, [id, result]);

  if (loading) return <Loading />;
  if (!result)
    return (
      <div className="page-container">
        <p>Result not found.</p>
      </div>
    );

  const getScoreClass = () => {
    if (result.percentage >= 80) return "excellent";
    if (result.percentage >= 60) return "good";
    if (result.percentage >= 40) return "average";
    return "poor";
  };

  const getScoreMessage = () => {
    if (result.percentage >= 90) return "🎉 Outstanding!";
    if (result.percentage >= 80) return "🌟 Excellent!";
    if (result.percentage >= 60) return "👍 Good Job!";
    if (result.percentage >= 40) return "💪 Keep Trying!";
    return "📚 Study More!";
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div
      className="page-container"
      style={{ maxWidth: "800px", margin: "0 auto" }}
    >
      <div className="result-score">
        <div className={`score-circle ${getScoreClass()}`}>
          <span>{result.percentage}%</span>
          <span className="score-label">Score</span>
        </div>
        <h2 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>
          {getScoreMessage()}
        </h2>
        <p style={{ color: "var(--text-secondary)" }}>
          You scored <strong>{result.score}</strong> out of{" "}
          <strong>{result.totalQuestions}</strong> questions
          {result.timeTaken > 0 && (
            <>
              {" "}
              in <strong>{formatTime(result.timeTaken)}</strong>
            </>
          )}
        </p>
      </div>

      {result.questions && result.questions.length > 0 && (
        <div>
          <h3
            style={{
              fontSize: "1.15rem",
              fontWeight: 700,
              marginBottom: "1rem",
            }}
          >
            Answer Review
          </h3>
          {result.questions.map((question, idx) => {
            const answer = result.answers[idx];
            const isCorrect = answer?.isCorrect;
            const selectedIdx = answer?.selectedAnswer;

            return (
              <div
                key={idx}
                className="question-card"
                style={{
                  borderLeft: `4px solid ${isCorrect ? "var(--success-color)" : "var(--danger-color)"}`,
                }}
              >
                <h3 style={{ fontSize: "1rem" }}>
                  <span
                    style={{
                      color: isCorrect
                        ? "var(--success-color)"
                        : "var(--danger-color)",
                      marginRight: "0.5rem",
                    }}
                  >
                    {isCorrect ? "✓" : "✗"} Q{idx + 1}.
                  </span>
                  {question.questionText}
                </h3>
                <div className="options-list">
                  {question.options.map((option, optIdx) => {
                    let className = "option-item";
                    if (optIdx === selectedIdx)
                      className += isCorrect ? " correct" : " incorrect";

                    return (
                      <div
                        key={optIdx}
                        className={className}
                        style={{ cursor: "default" }}
                      >
                        <span className="option-marker">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{option}</span>
                        {optIdx === selectedIdx && (
                          <span
                            style={{
                              marginLeft: "auto",
                              fontSize: "0.8rem",
                              color: isCorrect
                                ? "var(--success-color)"
                                : "var(--danger-color)",
                              fontWeight: 600,
                            }}
                          >
                            {isCorrect ? "✓ Correct" : "✗ Wrong"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div
        style={{
          display: "flex",
          gap: "1rem",
          justifyContent: "center",
          marginTop: "2rem",
        }}
      >
        <Link to="/quizzes" className="btn btn-primary">
          Take Another Quiz
        </Link>
        <Link to="/history" className="btn btn-secondary">
          View History
        </Link>
      </div>
    </div>
  );
};

export default QuizResult;
