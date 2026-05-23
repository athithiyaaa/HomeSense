import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { homeService } from "../services/homeService";
import { userService } from "../services/userService";
import { taskService } from "../services/taskService"; // 1. IMPORT TASK SERVICE
import "./Members.css";

const Members = () => {
  const navigate = useNavigate();

  // 1. REAL DATA STATES
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMembersData = async () => {
      try {
        // Get the logged-in user to know who is viewing the page
        const profile = await userService.getProfile();
        setCurrentUserId(profile._id);
        setCurrentUserRole(profile.role);

        // Fetch the home data AND all the tasks at the exact same time
        const [homeData, allTasks] = await Promise.all([
          homeService.getMyHome(),
          taskService.getTasks(),
        ]);

        // Map the real database members and calculate their REAL task stats
        const formattedMembers = homeData.members.map((m) => {
          // Find all tasks assigned to this specific member
          const memberTasks = allTasks.filter(
            (t) => t.assignedTo && t.assignedTo._id === m._id,
          );

          return {
            id: m._id,
            name: m.name,
            role: m.role,
            // Calculate real counts from the database!
            completedTasks: memberTasks.filter((t) => t.status === "completed")
              .length,
            pendingTasks: memberTasks.filter(
              (t) => t.status === "pending" || t.status === "in-progress",
            ).length,
          };
        });

        setMembers(formattedMembers);
      } catch (error) {
        console.error("Failed to load members:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMembersData();
  }, []);

  // 2. MINI AI: Workload Balancing Algorithm (Now running on REAL data!)
  const totalCompleted = members.reduce((sum, m) => sum + m.completedTasks, 0);
  const totalPending = members.reduce((sum, m) => sum + m.pendingTasks, 0);

  const generateAiInsights = () => {
    let insights = [];

    members.forEach((member) => {
      const pendingPercentage =
        totalPending === 0
          ? 0
          : Math.round((member.pendingTasks / totalPending) * 100);
      const contributionPercentage =
        totalCompleted === 0
          ? 0
          : Math.round((member.completedTasks / totalCompleted) * 100);

      if (pendingPercentage > 60 && members.length > 1) {
        const lightestLoadMember = members.reduce((prev, curr) =>
          prev.pendingTasks < curr.pendingTasks ? prev : curr,
        );
        insights.push(
          `⚖️ Workload Alert: ${member.name} is handling ${pendingPercentage}% of pending tasks. Consider reassigning some to ${lightestLoadMember.name}.`,
        );
      }

      if (contributionPercentage > 55 && members.length > 1) {
        insights.push(
          `🌟 Effort Recognition: ${member.name} has completed ${contributionPercentage}% of all household tasks historically.`,
        );
      }
    });

    if (insights.length === 0 && members.length > 0) {
      insights.push("✨ Your household workload is perfectly balanced!");
    }
    return insights;
  };

  const aiInsights = generateAiInsights();

  // 3. HANDLERS (Simulated for now, backend routes needed later for demote/kick)
  const handleRemoveMember = (id) => {
    if (
      window.confirm(
        "Are you sure you want to remove this member from the household?",
      )
    ) {
      setMembers(members.filter((m) => m.id !== id));
      // NOTE: We will need a backend route to make this permanent later!
    }
  };

  const handleToggleRole = (id, currentRole) => {
    const newRole = currentRole === "admin" ? "member" : "admin";
    setMembers(members.map((m) => (m.id === id ? { ...m, role: newRole } : m)));
    // NOTE: We will need a backend route to make this permanent later!
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (isLoading)
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading members...
      </div>
    );

  return (
    <div className="members-page">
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
            to="/tasks"
            className="btn-secondary"
            style={{ marginRight: "10px" }}
          >
            Tasks
          </Link>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <main className="members-container">
        <header className="members-header">
          <h2>Household Members</h2>
          <p>Manage your shared living space and view contribution insights.</p>
        </header>

        <section className="members-ai-panel">
          <h3>🤖 AI Workload Insights</h3>
          <ul>
            {aiInsights.map((insight, index) => (
              <li key={index}>{insight}</li>
            ))}
          </ul>
        </section>

        <section className="members-grid">
          {members.map((member) => {
            const contributionPct =
              totalCompleted === 0
                ? 0
                : Math.round((member.completedTasks / totalCompleted) * 100);

            return (
              <div key={member.id} className="member-card">
                <div className="member-header">
                  <div className="member-info">
                    <div className="avatar">{member.name.charAt(0)}</div>
                    <div>
                      <h3 style={{ margin: "0 0 5px 0" }}>
                        {member.name} {member.id === currentUserId && "(You)"}
                      </h3>
                      <span className={`role-badge ${member.role}`}>
                        {member.role}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="member-stats">
                  <div className="stat-row">
                    <span>Tasks Completed</span>
                    <strong>{member.completedTasks}</strong>
                  </div>

                  <div className="stat-row contribution-row">
                    <span>Historical Contribution</span>
                    <strong>{contributionPct}%</strong>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${contributionPct}%` }}
                    ></div>
                  </div>

                  <div className="stat-row" style={{ marginTop: "15px" }}>
                    <span>Pending Tasks</span>
                    <strong style={{ color: "#d4c5c7" }}>
                      {member.pendingTasks}
                    </strong>
                  </div>
                </div>

                {currentUserRole === "admin" && member.id !== currentUserId && (
                  <div className="admin-controls">
                    <button
                      className="btn-promote"
                      onClick={() => handleToggleRole(member.id, member.role)}
                    >
                      {member.role === "admin"
                        ? "Demote to Member"
                        : "Promote to Admin"}
                    </button>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemoveMember(member.id)}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
};

export default Members;
