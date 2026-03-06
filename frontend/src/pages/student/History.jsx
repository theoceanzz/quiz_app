import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import toast from "react-hot-toast";

const History = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/results/my?page=${page}&limit=10`);
        setResults(res.data.data);
        setPagination(res.data.pagination);
      } catch (err) {
        toast.error("Failed to load history" + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [page]);

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Quiz History</h1>
        <p>Review your past quiz attempts and scores</p>
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "1.1rem",
              marginBottom: "1rem",
            }}
          >
            You haven't taken any quizzes yet.
          </p>
          <Link to="/quizzes" className="btn btn-primary">
            Browse Quizzes
          </Link>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Quiz Title</th>
                  <th>Category</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Time Taken</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, idx) => (
                  <tr key={result._id}>
                    <td>{(page - 1) * 10 + idx + 1}</td>
                    <td style={{ fontWeight: 600 }}>
                      {result.quizId?.title || "Deleted Quiz"}
                    </td>
                    <td>
                      <span className="badge badge-primary">
                        {result.quizId?.category || "N/A"}
                      </span>
                    </td>
                    <td>
                      {result.score}/{result.totalQuestions}
                    </td>
                    <td>
                      <span
                        className={`badge ${result.percentage >= 80 ? "badge-easy" : result.percentage >= 50 ? "badge-medium" : "badge-hard"}`}
                      >
                        {result.percentage}%
                      </span>
                    </td>
                    <td>
                      {result.timeTaken > 0
                        ? `${Math.floor(result.timeTaken / 60)}m ${result.timeTaken % 60}s`
                        : "N/A"}
                    </td>
                    <td>{new Date(result.submittedAt).toLocaleDateString()}</td>
                    <td>
                      <Link
                        to={`/results/${result._id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
              >
                Previous
              </button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                (p) => (
                  <button
                    key={p}
                    className={p === page ? "active" : ""}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ),
              )}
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

export default History;
