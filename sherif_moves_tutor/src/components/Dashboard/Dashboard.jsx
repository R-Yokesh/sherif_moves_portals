import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  CircularProgress,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import Pagination from "../../commonComponents/Pagination/NewPagination";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";

// Assets
import AssignedBatchIcon from "../../assets/images/DashboardIcon1.svg";
import UpcomingSessionIcon from "../../assets/images/UpcomingSessionIcon.svg";
import UpcomingSessionIcon1 from "../../assets/images/DashboardIcon2.svg";
import StudentIcon from "../../assets/images/DashboardIcon3.svg";

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [sessionLoading, setSessionLoading] = useState(false);

  // Configure toast options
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

  // Format Date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { weekday: "short", day: "numeric", month: "short" };
    return date.toLocaleDateString("en-US", options);
  };

  // Format Time
  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [hours, minutes] = timeStr.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Check if session date is today
  const isToday = (dateString) => {
    const today = new Date();
    const sessionDate = new Date(dateString);
    return sessionDate.toDateString() === today.toDateString();
  };

  // Fetch Dashboard Data
  useEffect(() => {
    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    GetAPI(
      "/tutor/dashboard",
      (response) => {
        if (response.success) {
          setDashboardData(response.data);
        } else {
          console.error(response.message);
          toast.error(
            response.message || "Failed to load dashboard data",
            toastConfig,
          );
        }
        setLoading(false);
      },
      headers,
    );
  }, []);

  // Start Session API call
  const startSession = (sessionId) => {
    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    setSessionLoading(true);

    PostAPI(
      {
        url: "/session/start",
        data: {
          session_id: sessionId,
        },
        headers: headers,
      },
      (response) => {
        setSessionLoading(false);
        console.log("Full response from /api/session/start:", response);

        if (response && response.appId) {
          console.log("Session started successfully:", response);
          toast.success("Session started successfully!", toastConfig);

          navigate(`/live-sessions/${sessionId}`, {
            state: {
              sessionId: sessionId,
              sessionData: response,
            },
          });
        } else {
          toast.error(
            response?.message || "Failed to start session",
            toastConfig,
          );
        }
      },
    );
  };

  // Transform Sessions
  const getSessions = () => {
    if (!dashboardData?.sessions) return [];

    const sortedSessions = [...dashboardData.sessions].sort(
      (a, b) => new Date(b.session_date) - new Date(a.session_date),
    );

    return sortedSessions.map((session) => {
      let type = "Online";

      if (session.mode?.toLowerCase() === "offline") {
        type = "Offline";
      } else if (session.mode?.toLowerCase() === "pre_record") {
        type = "Pre-Recorded";
      }

      let statusColor = "#008020"; // default green (Online)

      if (type === "Offline") {
        statusColor = "#AB6208"; // brown/orange
      } else if (type === "Pre-Recorded") {
        statusColor = "#F97316"; // darker amber
      }
      const todaySession = isToday(session.session_date);

      let action = "";
      let active = false;

      if (type === "Offline") {
        action = "Take Attendance";
        active = true;
      } else if (type === "Pre-Recorded") {
        action = "View Session";
        active = true;
      } else {
        action = "Start Session";
        active = todaySession;
      }
      return {
        id: session.id,
        batch: session.batch_name,
        batchId: session.batch_id, // ADD THIS (CRITICAL FIX)
        date: formatDate(session.session_date),
        time: `${formatTime(session.start_time)} - ${formatTime(session.end_time)}`,
        type,
        action,
        active,
        isOffline: type === "Offline",
        isPreRecord: type === "Pre-Recorded",
        rawSession: {
          ...session,
          batchId: session.batch_id, // ensure consistency
        },
        statusColor,
      };
    });
  };

  const sessions = getSessions();
  const totalEntries = sessions.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);
  const paginatedSessions = sessions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  // Button Action Handler
  const handleActionClick = (session) => {
    if (session.isOffline) {
      navigate(`/attendance/${session.id}`);
    } else if (session.isPreRecord) {
navigate("/session-details", {
  state: { sessionData: session.rawSession },
});
    } else if (session.active) {
      startSession(session.id);
    } else {
      toast.info("This session is not available yet", toastConfig);
    }
  };

  if (loading) {
    return (
      <Box>
        <HeaderPart title="Dashboard" />
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="80vh"
        >
          <CircularProgress sx={{ color: "#F97316" }} />
        </Box>
      </Box>
    );
  }

  const widgets = [
    {
      label: "Assigned Batches",
      value: dashboardData?.assigned_batch_count || 0,
      icon: AssignedBatchIcon,
      borderColor: "#f97316",
    },
    {
      label: "Upcoming Sessions",
      value: dashboardData?.active_session_count || 0,
      icon: UpcomingSessionIcon1,
      borderColor: "#0ea5e9",
    },
    {
      label: "Students",
      value: dashboardData?.total_student_count || 0,
      icon: StudentIcon,
      borderColor: "#16a34a",
    },
  ];

  return (
    <Box>
      <HeaderPart title="Dashboard" />

      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {/* Loading Overlay for Session Start */}
      {sessionLoading && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            bgcolor: "rgba(255,255,255,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <CircularProgress sx={{ color: "#F97316" }} />
          <Typography sx={{ ml: 2 }}>Starting session...</Typography>
        </Box>
      )}

      <Box p={3}>
        {/* Greeting */}
        <Box display="flex" justifyContent="space-between" mb={3}>
          <Typography fontSize={18}>
            Hello,{" "}
            <span style={{ color: "#f97316", fontWeight: 600 }}>
              {dashboardData?.tutor?.tutor_name || "Tutor"}
            </span>{" "}
            😇
          </Typography>
          <Typography fontSize={14}>
            You earned <b style={{ color: "#f97316" }}>3 Badges</b>
          </Typography>
        </Box>

        {/* Summary Cards */}
        <Box display="flex" gap={2} flexWrap="wrap" mb={4}>
          {widgets.map((item, index) => (
            <Card
              key={index}
              sx={{
                borderRadius: 3,
                flex: "1 1 260px",
                minWidth: 250,
                borderLeft: `4px solid ${item.borderColor}`,
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={1}>
                  <img src={item.icon} alt="" width={28} />
                  <Typography fontSize={14} color="text.secondary">
                    {item.label}
                  </Typography>
                </Box>
                <Typography
                  variant="h4"
                  fontWeight={600}
                  mt={1}
                  sx={{ color: item.borderColor }}
                >
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Sessions Table */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <img src={UpcomingSessionIcon} width={22} alt="" />
              <Typography fontWeight={600}>Upcoming Sessions</Typography>
            </Box>

            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#fcd9b6" }}>
                    <TableCell>
                      <b>Batch</b>
                    </TableCell>
                    <TableCell>
                      <b>Date & Time</b>
                    </TableCell>
                    <TableCell>
                      <b>Type</b>
                    </TableCell>
                    <TableCell>
                      <b>Action</b>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedSessions.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.batch}</TableCell>
                      <TableCell>
                        <Typography fontSize={14}>{row.date}</Typography>
                        <Typography fontSize={12} color="text.secondary">
                          {row.time}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          sx={{
                            color: row.statusColor,
                            fontWeight: 500,
                          }}
                        >
                          {row.type}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant={row.active ? "outlined" : "contained"}
                          disabled={
                            !row.active && !row.isOffline && !row.isPreRecord
                          }
                          onClick={() => handleActionClick(row)}
                          sx={{
                            borderRadius: "10px",
                            textTransform: "none",
                            px: 3,
                            fontWeight: 500,
                            backgroundColor:
                              !row.active && !row.isOffline
                                ? "#E5E7EB"
                                : row.isOffline
                                  ? "#f97316"
                                  : "transparent",
                            borderColor: "#f97316",
                            color:
                              !row.active && !row.isOffline
                                ? "#6B7280"
                                : row.isOffline
                                  ? "#fff"
                                  : "#f97316",
                            "&:hover": {
                              backgroundColor:
                                !row.active && !row.isOffline
                                  ? "#E5E7EB"
                                  : row.isOffline
                                    ? "#ea580c"
                                    : "#fff7ed",
                            },
                          }}
                        >
                          {row.action}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            {totalEntries > 0 && (
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mt={3}
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography fontSize={14}>Entries</Typography>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={5}>05</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={20}>20</option>
                  </select>
                  <Typography fontSize={14}>of {totalEntries}</Typography>
                </Box>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalEntries={totalEntries}
                  entriesPerPage={rowsPerPage}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;
