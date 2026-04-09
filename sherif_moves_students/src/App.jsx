import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import StudentLayout from "./layouts/StudentLayout";

// Pages
import Login from "./components/LoginFlow/Login";
import Dashboard from "./components/Dashboard/Dashboard";
import Profile from "./components/Profile/Profile";
import Payments from "./components/Payments/Payments";
import OnlineLive from "./components/Dashboard/OnlineLive";
import Schedule from "./components/Schedule/Schedule";
import Assessment from "./components/Assessment/AssessmentDashboard";
import ViewAssessment from "./components/Assessment/viewAssessment";
import { SessionLockProvider } from "./context/SessionLockContext";

function AppContent() {
  const location = useLocation();

  const [isStudentAuthenticated, setIsStudentAuthenticated] = useState(
    localStorage.getItem("isStudentLogin") === "true" &&
      !!localStorage.getItem("token")
  );

  useEffect(() => {
    const checkAuth = () => {
      const isStudentLogin =
        localStorage.getItem("isStudentLogin") === "true";
      const hasToken = !!localStorage.getItem("token");

      setIsStudentAuthenticated(isStudentLogin && hasToken);
    };

    checkAuth();

    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, [location]);

  return (
    <Routes>
      {!isStudentAuthenticated ? (
        // ---------------- Public Routes ----------------
        <Route element={<AuthLayout />}>
          <Route path="/" element={<Login />} />

          {/* Redirect everything to login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      ) : (
        // ---------------- Protected Student Routes ----------------
        <Route element={<StudentLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/online-live" element={<OnlineLive />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/view-assessment" element={<ViewAssessment />} />

          {/* Redirect unknown routes to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      )}
    </Routes>
  );
}

function App() {
  return (
    <Router basename="/demo/student">
      <SessionLockProvider>
        <AppContent />
      </SessionLockProvider>
    </Router>
  );
}

export default App;