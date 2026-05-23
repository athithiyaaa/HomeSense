import React from "react";
import "./ConflictCard.css";

const ConflictCard = ({ conflict, onResolve, onIgnore }) => {
  return (
    <div className="conflict-card">
      {/* Warning Header */}
      <div className="conflict-card-header">
        <div className="warning-title">
          <span className="warning-icon">⚠️</span>
          <h3>Schedule Overlap Detected</h3>
        </div>
        <div className="conflict-meta">
          <span className="meta-badge time">🕒 {conflict.overlapTime}</span>
          <span className="meta-badge location">📍 {conflict.location}</span>
        </div>
      </div>

      <p className="warning-text">{conflict.warning}</p>

      {/* Conflicting Tasks Display */}
      <div className="task-clash-container">
        <div className="clashing-task">
          <span
            className={`priority-indicator ${conflict.tasks[0].priority}`}
          ></span>
          <div className="clash-details">
            <h4>{conflict.tasks[0].title}</h4>
            <span>Assigned to: {conflict.tasks[0].assignedTo}</span>
          </div>
        </div>

        <div className="clash-divider">
          <span>VS</span>
        </div>

        <div className="clashing-task">
          <span
            className={`priority-indicator ${conflict.tasks[1].priority}`}
          ></span>
          <div className="clash-details">
            <h4>{conflict.tasks[1].title}</h4>
            <span>Assigned to: {conflict.tasks[1].assignedTo}</span>
          </div>
        </div>
      </div>

      {/* AI Resolution Area */}
      <div className="resolution-area">
        <div className="ai-suggestion">
          <strong>🤖 AI Suggestion:</strong> {conflict.suggestion}
        </div>
        <div className="resolution-actions">
          <button className="btn-ignore" onClick={() => onIgnore(conflict.id)}>
            Ignore Warning
          </button>
          <button
            className="btn-resolve"
            onClick={() => onResolve(conflict.id)}
          >
            Auto-Reschedule
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConflictCard;
