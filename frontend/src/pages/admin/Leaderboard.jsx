import { useState, useEffect } from "react";
import API from "../../api/axios";
import Loading from "../../components/Loading";
import { HiOutlineTrophy } from "react-icons/hi2";
import toast from "react-hot-toast";

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await API.get("/results/leaderboard");
        setLeaderboard(res.data.data);
      } catch (err) {
        toast.error("Failed to load leaderboard" + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <Loading />;

  const getMedal = (idx) => {
    if (idx === 0) return "🥇";
    if (idx === 1) return "🥈";
    if (idx === 2) return "🥉";
    return `#${idx + 1}`;
  };

  return (
    <div
      className="page-container"
      style={{ maxWidth: "800px", margin: "0 auto" }}
    >
      <div className="page-header" style={{ textAlign: "center" }}>
        <HiOutlineTrophy
          style={{ fontSize: "2.5rem", color: "var(--warning-color)" }}
        />
        <h1>Leaderboard</h1>
        <p>Top performers across all quizzes</p>
      </div>

      {leaderboard.length === 0 ? (
        <div
          className="card"
          style={{
            textAlign: "center",
            padding: "3rem",
            color: "var(--text-muted)",
          }}
        >
          <p>No quiz results yet. Be the first to take a quiz!</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                <th>Quizzes Taken</th>
                <th>Avg Score</th>
                <th>Best Score</th>
                <th>Total Points</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry, idx) => (
                <tr
                  key={entry._id}
                  style={idx < 3 ? { background: "var(--primary-light)" } : {}}
                >
                  <td
                    style={{
                      fontSize: idx < 3 ? "1.3rem" : "0.9rem",
                      textAlign: "center",
                    }}
                  >
                    {getMedal(idx)}
                  </td>
                  <td style={{ fontWeight: 600 }}>{entry.name}</td>
                  <td>{entry.totalQuizzes}</td>
                  <td>
                    <span
                      className={`badge ${entry.avgPercentage >= 80 ? "badge-easy" : entry.avgPercentage >= 50 ? "badge-medium" : "badge-hard"}`}
                    >
                      {entry.avgPercentage}%
                    </span>
                  </td>
                  <td>{entry.bestScore}%</td>
                  <td style={{ fontWeight: 600 }}>{entry.totalScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
