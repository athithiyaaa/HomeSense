import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import HomeSetup from "./pages/HomeSetup";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Members from "./pages/Members";
import Insights from "./pages/Insights";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Gamification from "./pages/Gamification"; // 1. Import the new page
import Analytics from "./pages/Analytics";
import Calendar from "./pages/Calendar";
import Conflicts from "./pages/Conflicts";
import SnapTask from "./pages/SnapTask";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home-setup" element={<HomeSetup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/members" element={<Members />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/gamification" element={<Gamification />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/conflicts" element={<Conflicts />} />
        <Route path="/snap-task" element={<SnapTask />} />
      </Routes>
    </Router>
  );
}

export default App;
