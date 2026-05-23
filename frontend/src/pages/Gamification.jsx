import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import KarmaCard from "../components/KarmaCard";
import Leaderboard from "../components/Leaderboard";
import { gamificationService } from "../services/gamificationService";
import { userService } from "../services/userService";
import io from "socket.io-client";
import "../components/Gamification.css";

// Connect to the backend socket server
const socket = io("http://localhost:5000");

const Gamification = () => {
  const navigate = useNavigate();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // NEW: Error state to catch silent backend crashes
  const [errorMsg, setErrorMsg] = useState("");

  const fetchGamificationData = async () => {
    try {
      // Clear any previous errors
      setErrorMsg("");

      const [profile, boardData] = await Promise.all([
        userService.getProfile(),
        gamificationService.getLeaderboard(),
      ]);

      const formattedData = boardData.map((user) => ({
        id: user._id,
        name: user.name,
        karma: user.karmaPoints,
        isCurrentUser: user._id === profile._id,
        rank: user.rank,
      }));

      setLeaderboardData(formattedData);

      // Join the socket room for this specific household
      if (profile.home) {
        socket.emit("joinHome", profile.home);
      }
    } catch (error) {
      console.error("Failed to load gamification data:", error);
      // Catch the exact error message so we can see it on screen!
      setErrorMsg(
        error.message || "An unknown error occurred while fetching data.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Fetch immediately on load
    fetchGamificationData();

    // Listen for real-time updates from the backend!
    socket.on("leaderboardUpdated", () => {
      console.log("⚡ Real-time update triggered! Re-fetching leaderboard...");
      fetchGamificationData(); // Automatically update the UI
    });

    // Cleanup the socket connection when the user leaves the page
    return () => {
      socket.off("leaderboardUpdated");
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const currentUserData = leaderboardData.find((m) => m.isCurrentUser);

  return (
    <div className="gamification-page">
      <nav className="top-nav">
        <Link
          to="/dashboard"
          className="logo"
          style={{ textDecoration: "none" }}
        >
          HomeSense
        </Link>
        <div className="nav-buttons">
          <Link
            to="/dashboard"
            className="btn-secondary"
            style={{ marginRight: "10px" }}
          >
            Dashboard
          </Link>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <main className="gamification-container">
        <header className="gamification-header">
          <h2>Karma & Rewards</h2>
          <p>Turn household chores into a friendly competition.</p>
        </header>

        {/* --- ERROR TRAP --- */}
        {errorMsg && (
          <div
            style={{
              padding: "15px",
              backgroundColor: "#ffebee",
              color: "#c0392b",
              borderRadius: "8px",
              marginBottom: "20px",
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            🚨 Backend Error: {errorMsg}
          </div>
        )}

        {isLoading ? (
          <div
            className="loading-state"
            style={{ textAlign: "center", padding: "50px" }}
          >
            Loading your karma stats...
          </div>
        ) : (
          <div className="gamification-grid">
            <div className="left-column">
              {currentUserData && (
                <KarmaCard
                  userName={currentUserData.name}
                  karmaPoints={currentUserData.karma}
                />
              )}

              <div className="info-card">
                <h3>How to earn Karma</h3>
                <ul>
                  <li>🚀 High Priority Task (+20 pts)</li>
                  <li>✅ Medium Priority Task (+10 pts)</li>
                  <li>🧹 Low Priority Task (+5 pts)</li>
                  <li>
                    ⚡ <strong>Speed Bonus:</strong> Complete a task within 24
                    hours of creation (+5 pts)
                  </li>
                  <li>
                    ⚠️ <strong>Warning:</strong> Unchecking a completed task
                    deducts the points!
                  </li>
                </ul>
              </div>
            </div>

            <div className="right-column">
              <Leaderboard members={leaderboardData} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Gamification;
