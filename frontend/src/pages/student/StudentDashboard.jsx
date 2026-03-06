import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import {
  HiOutlineClipboardDocumentList,
  HiOutlineChartBar,
  HiOutlineTrophy,
  HiOutlineClock,
} from "react-icons/hi2";
import toast from "react-hot-toast";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentResults, setRecentResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [resultsRes, quizzesRes] = await Promise.all([
          API.get("/results/my?limit=5"),
          API.get("/quizzes?limit=1"),
        ]);

        const results = resultsRes.data.data;
        setRecentResults(results);

        const totalQuizzes = quizzesRes.data.pagination.total;
        const quizzesTaken = resultsRes.data.pagination.total;
        const avgScore =
          results.length > 0
            ? Math.round(
                results.reduce((sum, r) => sum + r.percentage, 0) /
                  results.length,
              )
            : 0;
        const bestScore =
          results.length > 0
            ? Math.max(...results.map((r) => r.percentage))
            : 0;

        setStats({ totalQuizzes, quizzesTaken, avgScore, bestScore });
      } catch (err) {
        toast.error("Failed to load dashboard data" + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Welcome back, {user?.name} 👋</h1>
        <p>Here's your learning progress at a glance</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">
            <HiOutlineClipboardDocumentList />
          </div>
          <div className="stat-info">
            <h3>{stats?.totalQuizzes || 0}</h3>
            <p>Available Quizzes</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">
            <HiOutlineChartBar />
          </div>
          <div className="stat-info">
            <h3>{stats?.quizzesTaken || 0}</h3>
            <p>Quizzes Taken</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning">
            <HiOutlineTrophy />
          </div>
          <div className="stat-info">
            <h3>{stats?.bestScore || 0}%</h3>
            <p>Best Score</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon primary">
            <HiOutlineClock />
          </div>
          <div className="stat-info">
            <h3>{stats?.avgScore || 0}%</h3>
            <p>Average Score</p>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
            Recent Results
          </h2>
          <Link to="/history" className="btn btn-secondary btn-sm">
            View All
          </Link>
        </div>

        {recentResults.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "2rem",
              color: "var(--text-muted)",
            }}
          >
            <p>
              No quizzes taken yet. <Link to="/quizzes">Browse quizzes</Link> to
              get started!
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recentResults.map((result) => (
                  <tr key={result._id}>
                    <td>{result.quizId?.title || "Deleted Quiz"}</td>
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
                    <td>{new Date(result.submittedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={{ textAlign: "center" }}>
        <Link to="/quizzes" className="btn btn-primary btn-lg">
          <HiOutlineClipboardDocumentList /> Browse Quizzes
        </Link>
      </div>
    </div>
  );
};

export default StudentDashboard;
