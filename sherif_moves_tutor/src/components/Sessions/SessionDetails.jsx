import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  IconButton,
  CircularProgress,
  Chip,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";
import SessionInfoIcon from "../../assets/images/SessionInfoIcon.svg";

const SessionDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [showPlayer, setShowPlayer] = useState(false);
  const videoRef        = useRef(null);
  const videoSectionRef = useRef(null);  // ref for smooth scroll target

  const token = localStorage.getItem("token");

  const toastConfig = {
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "light",
  };

  useEffect(() => {
    const { sessionData: passedSessionData } = location.state || {};
    if (passedSessionData) {
      fetchSessionDetails(
        passedSessionData.id,
        passedSessionData.batchId || passedSessionData.batch_id
      );
    } else {
      toast.error("Session data not found", toastConfig);
      navigate("/sessions");
    }
  }, [location]);

  // Reset player on unmount
  useEffect(() => {
    return () => setShowPlayer(false);
  }, []);

  // Force play once <video> element is mounted in DOM
  useEffect(() => {
    if (showPlayer && videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay blocked by browser — user can tap play manually
      });
    }
  }, [showPlayer]);

  const fetchSessionDetails = (sessionId, batchId) => {
    setLoading(true);
    const headers = { Authorization: `Bearer ${token}` };

    GetAPI(
      `/tutor/sessions/${batchId}/${sessionId}`,
      (response) => {
        if (response.success) {
          setSessionData(response.data);
        } else {
          toast.error(response.message || "Failed to fetch session details", toastConfig);
          navigate("/sessions");
        }
        setLoading(false);
      },
      headers
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTimeRange = (startTime, endTime) => {
    if (!startTime || !endTime) return "";
    const fmt = (time) => {
      const [hour, minute] = time.split(":");
      const h = parseInt(hour, 10);
      const ampm = h >= 12 ? "PM" : "AM";
      return `${h % 12 || 12}:${minute} ${ampm}`;
    };
    return `${fmt(startTime)} - ${fmt(endTime)}`;
  };

  const isToday = (dateString) => {
    const today = new Date();
    const sessionDate = new Date(dateString);
    return sessionDate.toDateString() === today.toDateString();
  };

  const startSession = () => {
    const headers = { Authorization: `Bearer ${token}` };
    setSessionLoading(true);

    PostAPI(
      { url: "/session/start", data: { session_id: sessionData.id }, headers },
      (response) => {
        setSessionLoading(false);
        if (response && response.appId) {
          toast.success("Session started successfully!", toastConfig);
          navigate(`/live-sessions/${sessionData.id}`, {
            state: { sessionId: sessionData.id, sessionData: response },
          });
        } else {
          toast.error(response?.message || "Failed to start session", toastConfig);
        }
      }
    );
  };

  const handleStartSession = () => {
    if (sessionData.mode === "offline") {
      navigate(`/attendance/${sessionData.id}`);
    } else {
      isToday(sessionData.session_date)
        ? startSession()
        : toast.info("This session is not available yet", toastConfig);
    }
  };

  const handleViewStudentList = () => {
    navigate("/students", {
      state: {
        batchId: sessionData.batch_id,
        sessionId: sessionData.id,
        sessionDate: sessionData.session_date,
      },
    });
  };

  // Smooth scroll to video player card
  const handleScrollToVideo = () => {
    videoSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "live":      return { bg: "#DCFFE4", color: "#16A34A" };
      case "completed": return { bg: "#E5E7EB", color: "#6B7280" };
      case "scheduled": return { bg: "#FFF4E5", color: "#F97316" };
      default:          return { bg: "#E5E7EB", color: "#6B7280" };
    }
  };

  // ── Derived flags ──────────────────────────────────────────────────────
  const isPreRecord = sessionData?.mode === "pre_record";
  const isOffline   = sessionData?.mode === "offline";

  const video         = sessionData?.video || {};
  const videoUrl      = video.url         || "";
  const thumbnailUrl  = video.thumbnail   || "";
  const videoTitle    = video.title       || "Pre-Recorded Session";
  const videoDesc     = video.description || "";
  const videoDuration = video.duration    || "";

  // Show "View Video Details" button only when there's an actual video
  const hasVideo = isPreRecord && !!videoUrl;
  // ───────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress sx={{ color: "#F97316" }} />
      </Box>
    );
  }

  if (!sessionData) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography>No session data available</Typography>
        <Button
          variant="contained"
          onClick={() => navigate("/sessions")}
          sx={{ mt: 2, bgcolor: "#F97316" }}
        >
          Back to Sessions
        </Button>
      </Box>
    );
  }

  const statusColors = getStatusColor(sessionData.status);

  return (
    <Box sx={{ p: 3, background: "#fff", minHeight: "100vh" }}>
      <ToastContainer {...toastConfig} />

      {/* Loading overlay */}
      {sessionLoading && (
        <Box
          sx={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
            bgcolor: "rgba(255,255,255,0.7)",
            display: "flex", justifyContent: "center", alignItems: "center",
            zIndex: 9999,
          }}
        >
          <CircularProgress sx={{ color: "#F97316" }} />
          <Typography sx={{ ml: 2 }}>Starting session...</Typography>
        </Box>
      )}

      {/* Page Title */}
      <Typography sx={{ color: "#F97316", fontWeight: 600, fontSize: "22px", mb: 2 }}>
        Sessions Details
      </Typography>

      {/* Breadcrumb */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
        <IconButton
          size="small"
          onClick={() => navigate("/sessions")}
          sx={{ border: "1px solid #E5E7EB", width: 28, height: 28 }}
        >
          <ArrowBackIosNewIcon sx={{ fontSize: 14 }} />
        </IconButton>
        <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>Sessions /</Typography>
        <Typography sx={{ fontSize: "14px", fontWeight: 600 }}>
          {isOffline ? "Offline" : isPreRecord ? "Pre-recorded" : "Sessions Details"}
        </Typography>
      </Box>

      {/* Session Info Card */}
      <Card
        sx={{
          borderRadius: "12px",
          border: "1px solid #E5E7EB",
          boxShadow: "none",
          mb: isPreRecord || isOffline ? 3 : 0,
        }}
      >
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box component="img" src={SessionInfoIcon} alt="session-info" sx={{ width: 30, height: 30 }} />
              <Typography sx={{ fontWeight: 600, fontSize: "16px" }}>Session Info</Typography>
            </Box>
          </Box>

          <Grid container columnSpacing={8} rowSpacing={3}>
            {/* Column 1 */}
            <Grid item xs={12} md={4}>
              <Typography fontWeight={600}>Batch</Typography>
              <Typography color="#6B7280">{sessionData.batch_name || "N/A"}</Typography>

              <Box mt={3}>
                <Typography fontWeight={600}>Session Type</Typography>
                <Typography
                  sx={{
                    color:
                      sessionData.mode === "online"
                        ? "#16A34A"
                        : sessionData.mode === "offline"
                        ? "#AB6208"
                        : "#A85507",
                  }}
                >
                  {sessionData.mode === "online"
                    ? "Online"
                    : sessionData.mode === "offline"
                    ? "Offline"
                    : sessionData.mode === "pre_record"
                    ? "Pre-Recorded"
                    : "N/A"}
                </Typography>
              </Box>

              <Box mt={3}>
                <Typography fontWeight={600}>Date</Typography>
                <Typography color="#6B7280">{formatDate(sessionData.session_date)}</Typography>
              </Box>
            </Grid>

            {/* Column 2 */}
            <Grid item xs={12} md={4}>
              <Typography fontWeight={600}>Level</Typography>
              <Typography color="#6B7280">{sessionData.level || "N/A"}</Typography>

              <Box mt={3}>
                <Typography fontWeight={600}>Chapter</Typography>
                <Typography color="#6B7280">{sessionData.chapter || "Not specified"}</Typography>
              </Box>

              <Box mt={3}>
                <Typography fontWeight={600}>Session Time</Typography>
                <Typography color="#6B7280">
                  {formatTimeRange(sessionData.start_time, sessionData.end_time)}
                </Typography>
              </Box>

              {isPreRecord && videoDuration && (
                <Box mt={3}>
                  <Typography fontWeight={600}>Duration</Typography>
                  <Typography color="#6B7280">{videoDuration}</Typography>
                </Box>
              )}
            </Grid>

            {/* Column 3 */}
            <Grid item xs={12} md={4}>
              <Typography fontWeight={600}>Tutor</Typography>
              <Typography color="#6B7280">{sessionData.tutor_name || "N/A"}</Typography>

              <Box mt={3}>
                <Typography fontWeight={600}>Students Enrolled</Typography>
                <Typography color="#6B7280">{sessionData.student_count || 0}</Typography>
              </Box>

              {sessionData.recording_url && (
                <Box mt={3}>
                  <Typography fontWeight={600}>Recording URL</Typography>
                  <Typography
                    component="a"
                    href={sessionData.recording_url}
                    target="_blank"
                    sx={{
                      color: "#F97316",
                      textDecoration: "none",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    View Recording
                  </Typography>
                </Box>
              )}
            </Grid>
          </Grid>

          {/* Buttons */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 5 }}>

            {/* View Video Details — only when pre_record AND video URL exists */}
            {hasVideo && (
              <Button
                variant="outlined"
                onClick={handleScrollToVideo}
                sx={{
                  borderColor: "#F97316",
                  color: "#F97316",
                  borderRadius: "8px",
                  textTransform: "none",
                  px: 3,
                  "&:hover": { borderColor: "#F97316", backgroundColor: "rgba(249,115,22,0.04)" },
                }}
              >
                View Video Details
              </Button>
            )}

            <Button
              variant="outlined"
              onClick={handleViewStudentList}
              sx={{
                borderColor: "#F97316",
                color: "#F97316",
                borderRadius: "8px",
                textTransform: "none",
                px: 3,
                "&:hover": { borderColor: "#F97316", backgroundColor: "rgba(249,115,22,0.04)" },
              }}
            >
              View Student List
            </Button>

            {(sessionData.status === "live" ||
              (sessionData.mode === "online" && isToday(sessionData.session_date))) && (
              <Button
                variant="contained"
                onClick={handleStartSession}
                sx={{
                  background: "#F97316",
                  borderRadius: "8px",
                  textTransform: "none",
                  px: 3,
                  "&:hover": { background: "#EA580C" },
                }}
              >
                {sessionData.mode === "offline" ? "Take Attendance" : "Start Live Session"}
              </Button>
            )}
          </Box>
        </CardContent>
      </Card>

      {/* ── Pre-recorded Video Player ────────────────────────────────────── */}
      {isPreRecord && (
        <Card
          ref={videoSectionRef}
          sx={{ borderRadius: "12px", border: "1px solid #E5E7EB", boxShadow: "none", overflow: "hidden" }}
        >
          {/* Card header */}
          <Box
            sx={{
              display: "flex", alignItems: "center", gap: 1,
              px: 3, py: 1.5, borderBottom: "1px solid #F3F4F6",
            }}
          >
            <Box sx={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#16A34A" }} />
            <Typography fontSize="13px" fontWeight={600} color="#374151">
              Pre-recorded Session
            </Typography>
          </Box>

          {/* Player area */}
          <Box sx={{ background: "#000" }}>
            {/* Title + description */}
            {(videoTitle || videoDesc) && (
              <Box sx={{ px: 2, py: 1.5, background: "#111" }}>
                {videoTitle && (
                  <Typography fontSize="15px" fontWeight={700} color="#fff">
                    {videoTitle}
                  </Typography>
                )}
                {videoDesc && (
                  <Typography fontSize="12px" color="rgba(255,255,255,0.6)" mt={0.4}>
                    {videoDesc}
                  </Typography>
                )}
              </Box>
            )}

            {/* Thumbnail → click to play */}
            {!showPlayer ? (
              <Box
                onClick={() => videoUrl && setShowPlayer(true)}
                sx={{
                  position: "relative", width: "100%", height: "420px",
                  cursor: videoUrl ? "pointer" : "default",
                  background: "#000",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                {thumbnailUrl ? (
                  <Box
                    component="img"
                    src={thumbnailUrl}
                    alt={videoTitle}
                    sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: "100%", height: "100%",
                      background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
                    }}
                  />
                )}

                {/* Dark overlay */}
                <Box sx={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)" }} />

                {/* Play button */}
                {videoUrl && (
                  <Box
                    sx={{
                      position: "absolute",
                      width: 72, height: 72, borderRadius: "50%",
                      background: "rgba(0,0,0,0.65)",
                      backdropFilter: "blur(4px)",
                      border: "2px solid rgba(255,255,255,0.3)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "transform 0.2s, background 0.2s",
                      "&:hover": { transform: "scale(1.1)", background: "#F97316" },
                    }}
                  >
                    <Box
                      sx={{
                        width: 0, height: 0,
                        borderTop: "14px solid transparent",
                        borderBottom: "14px solid transparent",
                        borderLeft: "22px solid #fff",
                        ml: "4px",
                      }}
                    />
                  </Box>
                )}

                {/* No video fallback */}
                {!videoUrl && (
                  <Typography sx={{ position: "absolute", color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
                    No video available
                  </Typography>
                )}
              </Box>
            ) : (
              <Box sx={{ width: "100%", height: "420px", background: "#000" }}>
                <video
                  ref={videoRef}
                  src={videoUrl}
                  controls
                  style={{ width: "100%", height: "100%", display: "block", objectFit: "contain" }}
                />
              </Box>
            )}
          </Box>
        </Card>
      )}

      {/* ── Offline notice ──────────────────────────────────────────────── */}
      {isOffline && (
        <Card
          sx={{
            borderRadius: "12px",
            border: "2px dashed #F97316",
            boxShadow: "none",
            background: "linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 100%)",
          }}
        >
          <CardContent
            sx={{
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              minHeight: "240px", gap: 2, px: 4, py: 5,
            }}
          >
            <WifiOffIcon sx={{ fontSize: 56, color: "#F97316", opacity: 0.85 }} />
            <Typography fontSize="20px" fontWeight={700} color="#92400E" textAlign="center">
              This is an Offline Session
            </Typography>
            <Typography fontSize="14px" color="#B45309" textAlign="center" maxWidth={420}>
              This session takes place in person and does not have a video recording.
              Please attend at your scheduled venue and time.
            </Typography>
            <Box
              sx={{
                mt: 1, px: 3, py: 1,
                borderRadius: "12px",
                backgroundColor: "#FED7AA",
                border: "1px solid #F97316",
              }}
            >
              <Typography fontSize="13px" fontWeight={600} color="#92400E">
                📍 Scheduled: {formatDate(sessionData.session_date)}&nbsp;|&nbsp;
                {formatTimeRange(sessionData.start_time, sessionData.end_time)}
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default SessionDetails;