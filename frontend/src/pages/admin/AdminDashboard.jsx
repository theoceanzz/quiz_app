import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import {
  HiOutlineUsers,
  HiOutlineClipboardList,
  HiOutlineChartBar,
  HiOutlineTrendingUp,
} from "react-icons/hi";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import toast from "react-hot-toast";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
);

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await API.get("/results/analytics");
        setAnalytics(res.data.data);
      } catch (err) {
        toast.error("Failed to load analytics") + err.message;
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <Loading />;

  const scoreLabels = ["0-19%", "20-39%", "40-59%", "60-79%", "80-100%"];
  const scoreCounts = [0, 0, 0, 0, 0];
  analytics?.scoreDistribution?.forEach((bucket) => {
    if (bucket._id === 0) scoreCounts[0] = bucket.count;
    else if (bucket._id === 20) scoreCounts[1] = bucket.count;
    else if (bucket._id === 40) scoreCounts[2] = bucket.count;
    else if (bucket._id === 60) scoreCounts[3] = bucket.count;
    else if (bucket._id === 80) scoreCounts[4] = bucket.count;
  });

  const barData = {
    labels: scoreLabels,
    datasets: [
      {
        label: "Number of Attempts",
        data: scoreCounts,
        backgroundColor: [
          "#ef4444",
          "#f97316",
          "#f59e0b",
          "#6366f1",
          "#22c55e",
        ],
        borderRadius: 6,
      },
    ],
  };

  const popularityData = {
    labels:
      analytics?.quizPopularity?.map((q) => q.title?.substring(0, 20)) || [],
    datasets: [
      {
        data: analytics?.quizPopularity?.map((q) => q.attempts) || [],
        backgroundColor: [
          "#6366f1",
          "#0ea5e9",
          "#22c55e",
          "#f59e0b",
          "#ef4444",
        ],
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of platform performance and analytics</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">
            <HiOutlineUsers />
          </div>
          <div className="stat-info">
            <h3>{analytics?.overview?.totalStudents || 0}</h3>
            <p>Total Students</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">
            <HiOutlineClipboardList />
          </div>
          <div className="stat-info">
            <h3>{analytics?.overview?.totalQuizzes || 0}</h3>
            <p>Total Quizzes</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning">
            <HiOutlineChartBar />
          </div>
          <div className="stat-info">
            <h3>{analytics?.overview?.totalAttempts || 0}</h3>
            <p>Total Attempts</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon danger">
            <HiOutlineTrendingUp />
          </div>
          <div className="stat-info">
            <h3>{analytics?.overview?.averageScore || 0}%</h3>
            <p>Average Score</p>
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
          gap: "1.5rem",
          marginBottom: "2rem",
        }}
      >
        <div className="card">
          <h3
            style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}
          >
            Score Distribution
          </h3>
          <div style={{ height: "250px" }}>
            <Bar data={barData} options={chartOptions} />
          </div>
        </div>
        <div className="card">
          <h3
            style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}
          >
            Most Popular Quizzes
          </h3>
          <div
            style={{
              height: "250px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {analytics?.quizPopularity?.length > 0 ? (
              <Doughnut
                data={popularityData}
                options={{ responsive: true, maintainAspectRatio: false }}
              />
            ) : (
              <p style={{ color: "var(--text-muted)" }}>No data yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
          }}
        >
          <h3 style={{ fontSize: "1rem", fontWeight: 700 }}>
            Recent Submissions
          </h3>
          <Link to="/admin/quizzes" className="btn btn-secondary btn-sm">
            Manage Quizzes
          </Link>
        </div>
        {analytics?.recentResults?.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Quiz</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {analytics.recentResults.map((r) => (
                  <tr key={r._id}>
                    <td>{r.userId?.name || "Unknown"}</td>
                    <td>{r.quizId?.title || "Deleted"}</td>
                    <td>
                      <span
                        className={`badge ${r.percentage >= 80 ? "badge-easy" : r.percentage >= 50 ? "badge-medium" : "badge-hard"}`}
                      >
                        {r.percentage}%
                      </span>
                    </td>
                    <td>{new Date(r.submittedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p
            style={{
              textAlign: "center",
              padding: "2rem",
              color: "var(--text-muted)",
            }}
          >
            No submissions yet
          </p>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
