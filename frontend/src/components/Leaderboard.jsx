import React from "react";
import "./Gamification.css";

// Added "= []" to prevent React from crashing if data is missing
const Leaderboard = ({ members = [] }) => {
  // Ensure the array is sorted highest to lowest karma
  const sortedMembers = [...members].sort((a, b) => b.karma - a.karma);

  return (
    <div className="leaderboard-card">
      {/* Added inline styles to fix the overlapping text from your screenshot */}
      <h3 style={{ marginBottom: "5px", lineHeight: "1.2" }}>
        🏆 Household Leaderboard
      </h3>
      <p
        className="card-subtitle"
        style={{ marginTop: "0", marginBottom: "20px" }}
      >
        Who is carrying the most weight this month?
      </p>

      {/* Fallback if backend sends no data */}
      {members.length === 0 ? (
        <div
          style={{
            padding: "20px",
            textAlign: "center",
            color: "#818d92",
            fontStyle: "italic",
          }}
        >
          No leaderboard data found. Complete a task to get started!
        </div>
      ) : (
        <div className="leaderboard-list">
          {sortedMembers.map((member, index) => {
            // Tweak: Only grant MVP if they actually have points!
            const isTopPerformer = index === 0 && member.karma > 0;

            return (
              <div
                key={member.id}
                className={`leaderboard-row ${isTopPerformer ? "top-performer" : ""} ${member.isCurrentUser ? "current-user-row" : ""}`}
              >
                <div className="rank-badge">
                  {isTopPerformer ? "👑" : `#${index + 1}`}
                </div>

                <div className="member-details">
                  <span className="member-name">
                    {member.name} {member.isCurrentUser && "(You)"}
                  </span>
                  {isTopPerformer && <span className="mvp-tag">MVP</span>}
                </div>

                <div className="member-score">
                  <strong>{member.karma}</strong> pts
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
