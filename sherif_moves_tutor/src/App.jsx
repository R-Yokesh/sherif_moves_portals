import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

// Layouts
import AuthLayout from "./layouts/AuthLayout";
import TutorLayout from "./layouts/TutorLayout";

// Auth
import Login from "./components/LoginFlow/Login";

// Tutor Pages
import Dashboard from "./components/Dashboard/Dashboard";
import SessionsList from "./components/Sessions/SessionsList";
import SessionDetails from "./components/Sessions/SessionDetails";
import StudentList from "./components/Students/StudentList";
import BatchesList from "./components/Batches/BatchesList";
import LiveSessions from "./components/LiveSessions/LiveSessions";
import SessionsAttendanceList from "./components/Attendance/SessionsAttendanceList";
import AttendanceForm from "./components/Attendance/AttendanceForm";
import Profile from "./components/Profile/Profile";
import { SessionLockProvider } from "./context/SessionLockContext";
import AssessmentList from "./components/Assessments/AssessmentList";
import AddAssessment from "./components/Assessments/AddAssessment";
import ViewAssessment from "./components/Assessments/ViewAssessmentDetails";
import ResumeDraftForm from './components/Assessments/ResumeDraftForm';
import BatchDetails from "./components/Batches/BatchDetails";
import StudentsDetails from "./components/Students/StudentsDetails";

function AppContent() {
  const location = useLocation();

  const [isTutorAuthenticated, setIsTutorAuthenticated] = useState(
    localStorage.getItem("isTutorLogin") === "true" &&
    !!localStorage.getItem("token")
  );

  useEffect(() => {
    const checkAuth = () => {
      const isTutorLogin = localStorage.getItem("isTutorLogin") === "true";
      const hasToken = !!localStorage.getItem("token");

      setIsTutorAuthenticated(isTutorLogin && hasToken);
    };

    checkAuth();

    window.addEventListener("storage", checkAuth);

    return () => window.removeEventListener("storage", checkAuth);
  }, [location]);

  return (

    <Routes>
      {!isTutorAuthenticated ? (
        // ---------------- PUBLIC ROUTES ----------------
        <Route element={<AuthLayout />}>
          <Route path="/" element={<Login />} />

          {/* Redirect everything else to login */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      ) : (
        // ---------------- PROTECTED TUTOR ROUTES ----------------
        <Route element={<TutorLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/sessions" element={<SessionsList />} />
          <Route path="/session-details" element={<SessionDetails />} />


          <Route path="/live-sessions/:sessionId" element={<LiveSessions />} />

          <Route path="/batches" element={<BatchesList />} />
          <Route path="/batch-details" element={<BatchDetails />} />


          <Route path="/students" element={<StudentList />} />
          <Route path="/tutor/students/:student_id" element={<StudentsDetails />} />


          <Route path="/assessments" element={<AssessmentList />} />
          <Route path="/add-assessments" element={<AddAssessment />} />
          {/* <Route path="/view-assessment/:student_id" element={<ViewAssessmentDetails />} /> */}

          <Route path="/resume-assessment" element={<ResumeDraftForm />} />
          <Route path="/view-assessment" element={<ViewAssessment />} />


          <Route path="/attendance" element={<SessionsAttendanceList />} />
          <Route path="/attendance/:sessionId" element={<AttendanceForm />} />

          <Route path="/profile" element={<Profile />} />

          {/* Redirect unknown routes to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      )}
    </Routes>
  );
}

function App() {
  return (
    <Router basename="/demo/tutor">
      <SessionLockProvider>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
        />
        <AppContent />
      </SessionLockProvider>
    </Router>
  );
}

export default App;