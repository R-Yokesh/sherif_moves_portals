import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import "./App.css";

// Layouts
import AuthLayout from "./Layouts/AuthLayout";
import AdminLayout from "./Layouts/AdminLayout";

// Pages / Components
import Login from "./commonComponents/LoginFlow/Login";
import Dashboard from "./components/DashboardComp/Dashboard";
import Batches from "./components/BatchesComp/Batches";
import CreateBatch from "./components/BatchesComp/CreateBatch";
import EditBatch from "./components/BatchesComp/EditBatches";
import Payments from "./components/PaymentComp/Payments";
import BranchAdminList from "./components/BranchAdminComp/BranchAdminList";
import CreateBranchAdmin from "./components/BranchAdminComp/CreateBranchAdmin";
import MasterAssessment from "./components/MasterAssessmentComp/MasterAssessment";
import CreateAssessment from "./components/MasterAssessmentComp/CreateAssessment";
import EditAssessment from "./components/MasterAssessmentComp/EditAssessment";
import ViewAssessment from "./components/MasterAssessmentComp/ViewAssessment";
import VideoLibrary from "./components/VideoLibraryComp/Videolibrary";
import UploadVideo from "./components/VideoLibraryComp/UploadVideo";
import ViewUploadVideo from "./components/VideoLibraryComp/ViewUploadVideo";
import EditUploadVideo from "./components/VideoLibraryComp/EditUploadVideo";
import StudentsList from "./components/StudentComp/StudentsList";
import CreateBranch from "./components/BranchAdminComp/CreateBranch";
import TutorsList from "./components/TutuorComp/TutorsList";
import AddTutor from "./components/TutuorComp/AddTutor";
import EditTutor from "./components/TutuorComp/EditTutor";
import AdminProfile from "./commonComponents/Profile/AdminProfile";
import BatchDetails from "./components/BatchesComp/ViewBatch";
import SessionsList from "./components/SessionComp/SessionsList";
import EditSessions from "./components/SessionComp/EditSessions"
import StudentsDetails from "./components/StudentComp/StudentDetails";
import StudentLevelUpgrade from "./components/StudentComp/StudentLevelUpgrade";
import TutorDetails from "./components/TutuorComp/TutorDetails";

function AppContent() {
  const location = useLocation();

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(
    localStorage.getItem("isAdminLogin") === "true" && !!localStorage.getItem("token")
  );

  useEffect(() => {
    const checkAuth = () => {
      const isAdminLogin = localStorage.getItem("isAdminLogin") === "true";
      const hasToken = !!localStorage.getItem("token");
      setIsAdminAuthenticated(isAdminLogin && hasToken);
    };

    checkAuth();

    window.addEventListener("storage", checkAuth);
    return () => window.removeEventListener("storage", checkAuth);
  }, [location]);

  return (
    <Routes>
      {!isAdminAuthenticated ? (
        // ------------------ Public / Auth Routes ------------------
        <Route element={<AuthLayout />}>
          <Route path="/" element={<Login />} />
          {/* Redirect everything else to login when not authenticated */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      ) : (
        // ------------------ Protected Admin Routes ------------------
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/batches" element={<Batches />} />
          <Route path="/create-batch" element={<CreateBatch />} />
          <Route path="/edit-batch/:id" element={<EditBatch />} />
          <Route path="/batches/:id" element={<BatchDetails />} />

          {/* Assessment Routes */}
          <Route path="/assessments" element={<MasterAssessment />} />
          <Route path="/assessments/add-assessments" element={<CreateAssessment />} />
          <Route path="/assessments/edit-assessments/:id" element={<EditAssessment />} />
          <Route path="/assessments/view-assessment/:id" element={<ViewAssessment />} />

          {/* Branch Admin Routes */}
          <Route path="/branch" element={<BranchAdminList />} />
          <Route path="/create-branch-admin" element={<CreateBranchAdmin />} />
          <Route path="/create-branch" element={<CreateBranch />} />

          <Route path="/tutors" element={<TutorsList />} />
          <Route path="/add-tutors" element={<AddTutor />} />
          <Route path="/edit-tutors" element={<EditTutor />} />
          <Route path="/tutors/:tutor_id" element={<TutorDetails />} />

          {/* Video Library Routes */}
          <Route path="/video-library" element={<VideoLibrary />} />
          <Route path="/upload-video" element={<UploadVideo />} />
          <Route path="/view-upload-video" element={<ViewUploadVideo />} />
          <Route path="/edit-upload-video" element={<EditUploadVideo />} />

           <Route path="/students" element={<StudentsList />} />
           <Route path="/students/:student_id" element={<StudentsDetails />} />
           <Route path="/students/upgrade/:student_id" element={<StudentLevelUpgrade />}/>

           <Route path="/sessions" element={<SessionsList />} />
           <Route path="/edit-session/:id" element={<EditSessions />} />

          {/* Payment Route */}
          <Route path="/payments" element={<Payments />} />
          <Route path="/profile" element={<AdminProfile />} />

          {/* Redirect unknown admin paths to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      )}
    </Routes>
  );
}

function App() {
  return (
    <Router basename="/demo/admin">
      <AppContent />
    </Router>
  );
}

export default App;