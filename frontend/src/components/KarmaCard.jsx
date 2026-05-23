import React from "react";
import "./Gamification.css";

const KarmaCard = ({ userName, karmaPoints }) => {
  // Simple logic to determine a user's "Tier" based on points
  const getTier = (points) => {
    if (points >= 1000) return { name: "Household Hero", color: "#b9a394" }; // Taupe
    if (points >= 500) return { name: "Pro Contributor", color: "#586a6a" }; // Dark Teal
    return { name: "Helpful Roommate", color: "#818d92" }; // Slate
  };

  const tier = getTier(karmaPoints);
  const nextTierGoal =
    karmaPoints < 500 ? 500 : karmaPoints < 1000 ? 1000 : 2000;
  const progressPercentage = Math.min((karmaPoints / nextTierGoal) * 100, 100);

  return (
    <div className="karma-card">
      <div className="karma-header">
        <h3>Your Karma</h3>
        <span className="tier-badge" style={{ backgroundColor: tier.color }}>
          {tier.name}
        </span>
      </div>

      <div className="karma-score-display">
        <span className="karma-number">{karmaPoints}</span>
        <span className="karma-label">pts</span>
      </div>

      <div className="karma-progress-container">
        <div className="progress-text">
          <span>Progress to next tier</span>
          <span>
            {karmaPoints} / {nextTierGoal}
          </span>
        </div>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill"
            style={{
              width: `${progressPercentage}%`,
              backgroundColor: tier.color,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default KarmaCard;
