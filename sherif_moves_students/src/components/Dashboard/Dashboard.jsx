import React, { useState, useEffect } from "react";
import { Box, Paper, Typography, LinearProgress, Link, CircularProgress } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SchoolIcon from "@mui/icons-material/School";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import boyImg from "../../assets/images/DashboardStudentImg.svg";
import YourBadgesIcon from "../../assets/images/YourBadgesIcon.svg";
import UpcomingSessionIcon from "../../assets/images/UpcomingSessionIcon.svg";
import PreRecordVideoModal from "../../commonComponents/PopupModals/PreRecordVideoModal";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [openVideoModal, setOpenVideoModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);

  const toastConfig = {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    theme: "light",
  };

  /* ---------------- Helpers ---------------- */

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { weekday: "short", day: "numeric", month: "short" };
    return date.toLocaleDateString("en-US", options);
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  const isFutureSession = (dateString) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sessionDate = new Date(dateString);
    sessionDate.setHours(0, 0, 0, 0);
    return sessionDate > today;
  };

  /* ---------------- API CALLS ---------------- */

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = () => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    GetAPI("/student/dashboard", (response) => {
      if (response.success) {
        setDashboardData(response.data);
      } else {
        toast.error(response.message || "Failed to fetch dashboard data", toastConfig);
      }
      setLoading(false);
    }, headers);
  };

  const joinSession = (sessionId) => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    setSessionLoading(true);
    PostAPI(
      {
        url: "/session/join",
        data: { session_id: sessionId },
        headers: headers,
      },
      (response) => {
        setSessionLoading(false);
        if (response && response.appId) {
          toast.success("Joining live session...", toastConfig);
          navigate(`/online-live`, {
            state: {
              sessionId: sessionId,
              sessionData: response,
            },
          });
        } else {
          toast.error(
            response?.message || "Failed to join session. It might not be active.",
            toastConfig
          );
        }
      }
    );
  };

  /* ---------------- Logic ---------------- */

  const getSessions = () => {
    if (!dashboardData?.sessions) return [];

    const sortedSessions = [...dashboardData.sessions].sort((a, b) => {
      return new Date(b.session_date) - new Date(a.session_date);
    });

    return sortedSessions.map((session, index) => {
      const sessionNumber = String(sortedSessions.length - index).padStart(2, "0");
      const isCompleted = session.is_completed === 1;
      const isLocked = isFutureSession(session.session_date);

      let type = "Online";
      if (session.mode === "offline") type = "Offline";
      else if (session.mode === "pre_record") type = "Pre-Recorded";

      let statusColor = "#2E7D32";
      if (type === "Offline") statusColor = "#AB6208";
      else if (type === "Pre-Recorded") statusColor = "#F97316";

      return {
        id: sessionNumber,
        sessionId: session.id,
        mode: session.mode,           // raw mode value for click logic
        type: type,
        date: formatDate(session.session_date),
        startTimeRaw: formatTime(session.start_time),
        time: `${formatTime(session.start_time)}–${formatTime(session.end_time)}`,
        statusColor: isLocked ? "#9CA3AF" : statusColor,
        align: index % 2 === 0 ? "left" : "right",
        progress: isCompleted ? 100 : 0,
        completedText: isCompleted ? "100% Completed" : null,
        showView: isCompleted,
        isActive: session.is_active,
        isLocked: isLocked,
        // pass full session for modal usage
        rawSession: session,
      };
    });
  };

  const handleSessionClick = (item) => {
    if (item.isLocked) {
      toast.info("This session is not available yet.", toastConfig);
      return;
    }

    // Offline or Pre-Recorded → open modal
    if (item.mode === "offline" || item.mode === "pre_record") {
      setSelectedSession(item);
      setOpenVideoModal(true);
      return;
    }

    // Online → join live session
    if (item.mode === "online") {
      joinSession(item.sessionId);
    }
  };

  const handleCloseModal = () => {
    setOpenVideoModal(false);
    setSelectedSession(null);
  };

  if (loading) {
    return (
      <Box sx={{ backgroundColor: "#ffffff", minHeight: "100vh" }}>
        <HeaderPart title="Dashboard" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <CircularProgress sx={{ color: "#F97316" }} />
        </Box>
      </Box>
    );
  }

  const sessions = getSessions();
  const levelProgress = dashboardData
    ? Math.round((dashboardData.completed_sessions / dashboardData.total_sessions) * 100)
    : 0;

  return (
    <Box sx={{ backgroundColor: "#ffffff", minHeight: "100vh" }}>
      <HeaderPart title="Dashboard" />
      <ToastContainer />

      {/* Loading Overlay */}
      {sessionLoading && (
        <Box
          sx={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            bgcolor: "rgba(255,255,255,0.7)",
            display: "flex", justifyContent: "center", alignItems: "center",
            zIndex: 9999,
          }}
        >
          <CircularProgress sx={{ color: "#F97316" }} />
          <Typography sx={{ ml: 2, fontWeight: 500 }}>Connecting to Live Class...</Typography>
        </Box>
      )}

      <Box p={3}>
        <Box sx={{ display: "flex", gap: 3, flexWrap: { xs: "wrap", md: "nowrap" } }}>
          {/* LEFT SECTION */}
          <Box sx={{ flex: { xs: "1 1 100%", md: "0 0 60%" } }}>
            <Box
              sx={{
                position: "relative",
                backgroundColor: "#3EB547",
                borderRadius: "10px",
                p: 5,
                color: "#fff",
                mt: 5,
              }}
            >
              <Typography fontSize="16px" fontWeight="500">
                {dashboardData?.batch?.batch_name}, {dashboardData?.batch?.level}
              </Typography>
              <Box
                component="img"
                src={boyImg}
                alt="student"
                sx={{ position: "absolute", right: -20, top: -45, height: "260px" }}
              />
            </Box>

            <Box mt={6}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <Box
                  component="img"
                  src={UpcomingSessionIcon}
                  alt="sessions"
                  sx={{ width: 24, height: 24 }}
                />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Sessions
                </Typography>
              </Box>

              <Box
                sx={{
                  maxHeight: "450px",
                  overflowY: "auto",
                  pr: 2,
                  "&::-webkit-scrollbar": { width: "6px" },
                  "&::-webkit-scrollbar-thumb": { background: "#ccc", borderRadius: "10px" },
                }}
              >
                {sessions.map((item) => (
                  <Box
                    key={item.id}
                    sx={{
                      display: "flex",
                      flexDirection: item.align === "right" ? "row" : "row-reverse",
                      alignItems: "center",
                      justifyContent: "center",
                      mt: 1,
                      mb: 5,
                      textAlign: item.align === "right" ? "left" : "right",
                    }}
                  >
                    {/* Session Number Box */}
                    <Box
                      onClick={() => handleSessionClick(item)}
                      sx={{
                        width: 85,
                        height: 85,
                        borderRadius: "24px",
                        background: item.isLocked
                          ? "#E5E7EB"
                          : "linear-gradient(180deg, #66BB6A 0%, #3EB547 100%)",
                        boxShadow: item.isLocked
                          ? "none"
                          : "inset 0px -4px 0px rgba(0,0,0,0.2), inset 0px 4px 4px rgba(255,255,255,0.4), 0px 10px 20px rgba(0,0,0,0.1)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: item.isLocked ? "#9CA3AF" : "#fff",
                        fontSize: "32px",
                        fontWeight: "800",
                        mx: 4,
                        cursor: item.isLocked ? "not-allowed" : "pointer",
                        transition: "all 0.2s ease-in-out",
                        "&:hover": { transform: item.isLocked ? "none" : "scale(1.05)" },
                      }}
                    >
                      {item.id}
                    </Box>

                    {/* Metadata */}
                    <Box sx={{ width: "240px", opacity: item.isLocked ? 0.6 : 1 }}>
                      <Typography fontSize="14px" fontWeight="500" sx={{ color: item.statusColor }}>
                        ● {item.type}
                      </Typography>
                      <Typography fontSize="14px" color="#555" fontWeight="500">
                        {item.date} • {item.time}
                      </Typography>

                      {item.completedText && (
                        <Box sx={{ display: "flex", alignItems: "center", mt: 0.5, gap: 0.5 }}>
                          <CheckCircleIcon sx={{ fontSize: 16, color: "#2E7D32" }} />
                          <Typography fontSize="12px" fontWeight="600" color="#2E7D32">
                            {item.completedText}
                          </Typography>
                          {item.showView && (
                            <Link
                              href="#"
                              sx={{
                                ml: 1,
                                color: "#F97316",
                                fontWeight: "700",
                                textDecoration: "none",
                                fontSize: "12px",
                              }}
                            >
                              View
                            </Link>
                          )}
                        </Box>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>

          {/* RIGHT SECTION */}
          <Box sx={{ flex: { xs: "1 1 100%", md: "0 0 40%", p: 2 } }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Paper sx={{ p: 2, borderRadius: "20px" }}>
                <Typography fontWeight="600" mb={2}>
                  Your Badge(s)
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box component="img" src={YourBadgesIcon} sx={{ width: 75, height: 75 }} />
                  <Typography fontSize="13px" color="#666">
                    Earn badges by completing your classes
                  </Typography>
                </Box>
              </Paper>

              <Paper sx={{ p: 2, borderRadius: "20px" }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <TrendingUpIcon sx={{ mr: 1, color: "#F97316" }} />
                  <Typography fontWeight="600">Level Progress</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={levelProgress}
                  sx={{
                    height: 8,
                    borderRadius: 5,
                    backgroundColor: "#FFF7ED",
                    "& .MuiLinearProgress-bar": { backgroundColor: "#F97316" },
                  }}
                />
                <Typography mt={1} fontWeight="600" fontSize="14px">
                  {levelProgress}%
                </Typography>
              </Paper>

              <Paper sx={{ p: 2, borderRadius: "20px" }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <SchoolIcon sx={{ mr: 1, color: "#4CAF50" }} />
                  <Typography fontWeight="600">Tutor</Typography>
                </Box>
                <Typography fontWeight="600">
                  {dashboardData?.batch?.tutor_name || "N/A"} -{" "}
                  {dashboardData?.batch?.batch_name}
                </Typography>
              </Paper>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Modal — passes selected session data */}
      <PreRecordVideoModal
        open={openVideoModal}
        handleClose={handleCloseModal}
        session={selectedSession}
        batchData={dashboardData?.batch}
      />
    </Box>
  );
};

export default Dashboard;