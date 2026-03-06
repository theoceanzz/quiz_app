import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import {
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlinePlus,
  HiOutlineEye,
  HiOutlineEyeOff,
} from "react-icons/hi";
import toast from "react-hot-toast";

const ManageQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/quizzes?page=${page}&limit=10`);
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
  }, [page]);

  const handleDelete = async (id, title) => {
    if (
      !window.confirm(
        `Are you sure you want to delete "${title}"? This will also remove all associated results.`,
      )
    )
      return;

    try {
      await API.delete(`/quizzes/${id}`);
      toast.success("Quiz deleted successfully");
      fetchQuizzes();
    } catch (err) {
      toast.error("Failed to delete quiz") + err.message;
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div
        className="page-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "start",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <h1>Manage Quizzes</h1>
          <p>Create, edit, and manage your quizzes</p>
        </div>
        <Link to="/admin/create-quiz" className="btn btn-primary">
          <HiOutlinePlus /> New Quiz
        </Link>
      </div>

      {quizzes.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "1.1rem",
              marginBottom: "1rem",
            }}
          >
            No quizzes created yet.
          </p>
          <Link to="/admin/create-quiz" className="btn btn-primary">
            <HiOutlinePlus /> Create Your First Quiz
          </Link>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Questions</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((quiz) => (
                  <tr key={quiz._id}>
                    <td style={{ fontWeight: 600, maxWidth: "250px" }}>
                      {quiz.title}
                    </td>
                    <td>
                      <span className="badge badge-primary">
                        {quiz.category || "General"}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${quiz.difficulty}`}>
                        {quiz.difficulty}
                      </span>
                    </td>
                    <td>{quiz.questions?.length || 0}</td>
                    <td>{quiz.timeLimit} min</td>
                    <td>
                      {quiz.isPublished !== false ? (
                        <span
                          style={{
                            color: "var(--success-color)",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <HiOutlineEye /> Live
                        </span>
                      ) : (
                        <span
                          style={{
                            color: "var(--text-muted)",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <HiOutlineEyeOff /> Draft
                        </span>
                      )}
                    </td>
                    <td>{new Date(quiz.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Link
                          to={`/admin/edit-quiz/${quiz._id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <HiOutlinePencil />
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(quiz._id, quiz.title)}
                        >
                          <HiOutlineTrash />
                        </button>
                      </div>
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

export default ManageQuizzes;
