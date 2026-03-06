import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import {
  HiOutlineClock,
  HiOutlineQuestionMarkCircle,
  HiOutlineMagnifyingGlass,
} from "react-icons/hi2";
import toast from "react-hot-toast";

const QuizList = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const navigate = useNavigate();

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9 });
      if (search) params.append("search", search);
      if (difficulty) params.append("difficulty", difficulty);

      const res = await API.get(`/quizzes?${params}`);
      setQuizzes(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error("Failed to load quizzes") + err.message;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuizzes();
    // eslint-disable-next-line
  }, [page, difficulty]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchQuizzes();
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Available Quizzes</h1>
        <p>Choose a quiz to test your knowledge</p>
      </div>

      <form className="search-bar" onSubmit={handleSearch}>
        <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
          <HiOutlineMagnifyingGlass
            style={{
              position: "absolute",
              left: "0.75rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            type="text"
            className="form-control"
            placeholder="Search quizzes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "2.25rem" }}
          />
        </div>
        <select
          className="form-control"
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {loading ? (
        <Loading />
      ) : (
        <>
          {quizzes.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem",
                color: "var(--text-muted)",
              }}
            >
              <p style={{ fontSize: "1.1rem" }}>No quizzes found</p>
            </div>
          ) : (
            <div className="card-grid">
              {quizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="quiz-card"
                  onClick={() => navigate(`/quizzes/${quiz._id}`)}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "start",
                    }}
                  >
                    <h3>{quiz.title}</h3>
                    <span className={`badge badge-${quiz.difficulty}`}>
                      {quiz.difficulty}
                    </span>
                  </div>
                  <p>{quiz.description || "No description available"}</p>
                  <div className="quiz-meta">
                    <span>
                      <HiOutlineQuestionMarkCircle />{" "}
                      {quiz.questions?.length || "?"} questions
                    </span>
                    <span>
                      <HiOutlineClock /> {quiz.timeLimit} min
                    </span>
                    <span>{quiz.category}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
              >
                Previous
              </button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                .slice(
                  Math.max(0, page - 3),
                  Math.min(pagination.pages, page + 2),
                )
                .map((p) => (
                  <button
                    key={p}
                    className={p === page ? "active" : ""}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === pagination.pages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default QuizList;
