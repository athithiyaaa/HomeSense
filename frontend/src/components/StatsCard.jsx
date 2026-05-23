import React from "react";
import "./StatsCard.css";

const StatsCard = ({
  label,
  value,
  subtext,
  isHighlight = false,
  isTrend = false,
}) => {
  return (
    <div className={`stats-card ${isHighlight ? "highlight-card" : ""}`}>
      <span className="stats-label">{label}</span>

      {/* If it's a highlight card (like MVP), make the text slightly smaller so names fit */}
      <span className={`stats-value ${isHighlight ? "text-medium" : ""}`}>
        {value}
      </span>

      {/* If it's a trend, give it the special pill background */}
      <span className={`stats-subtext ${isTrend ? "trend-up" : ""}`}>
        {subtext}
      </span>
    </div>
  );
};

export default StatsCard;
