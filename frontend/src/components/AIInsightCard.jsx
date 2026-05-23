import React from "react";
import "./AIInsightCard.css";

const AIInsightCard = ({ title, count, variant = "default", children }) => {
  return (
    <div className={`insight-card ${variant}-card`}>
      <div className="card-header">
        <h3>{title}</h3>
        {count !== undefined && <span className="badge-count">{count}</span>}
      </div>
      <div className="card-body">{children}</div>
    </div>
  );
};

export default AIInsightCard;
