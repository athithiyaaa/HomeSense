import React from "react";
import "./SuggestionList.css";

const SuggestionList = ({ items, emptyMessage = "No new suggestions." }) => {
  if (!items || items.length === 0) {
    return <p className="empty-suggestion">{emptyMessage}</p>;
  }

  return (
    <div className="suggestion-list-wrapper">
      {items.map((item) => (
        <div key={item.id} className="suggestion-item">
          <div className="suggestion-title-row">
            <h4>{item.title}</h4>
            {item.badge && (
              <span className={`status-badge ${item.badge.variant}`}>
                {item.badge.text}
              </span>
            )}
          </div>

          <p className="suggestion-desc">{item.description}</p>

          {item.actions && item.actions.length > 0 && (
            <div className="suggestion-actions">
              {item.actions.map((action, index) => (
                <button
                  key={index}
                  className={`btn-action ${action.variant || "primary"}`}
                  onClick={action.onClick}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default SuggestionList;
