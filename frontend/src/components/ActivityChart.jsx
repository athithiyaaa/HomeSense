import React from "react";
import "./ActivityChart.css";

const ActivityChart = ({ title, subtitle, data }) => {
  // Automatically calculate the highest value to scale the chart dynamically
  const maxActivity = Math.max(...data.map((d) => d.count), 1); // fallback to 1 to prevent division by zero

  return (
    <div className="activity-chart-wrapper">
      <h3>{title}</h3>
      {subtitle && <p className="chart-subtitle">{subtitle}</p>}

      <div className="css-bar-chart">
        {data.map((item, index) => {
          const barHeight = (item.count / maxActivity) * 100;

          return (
            <div key={index} className="chart-column">
              <div className="bar-value">
                {item.count > 0 ? item.count : ""}
              </div>
              <div className="bar-track">
                <div
                  className="bar-fill"
                  style={{ height: `${barHeight}%` }}
                ></div>
              </div>
              <div className="bar-label">{item.day || item.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityChart;
