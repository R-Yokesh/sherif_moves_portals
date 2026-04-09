import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useNavigate } from "react-router-dom"; // Add this import

import { GetAPI } from "../../ApiServices/ApiServices";

import BatchIcon from "../../assets/images/BatchIcon.svg";
import StudentIcon from "../../assets/images/StudentIcon.svg";
import TutorIcon from "../../assets/images/TutorIcon.svg";
import RevenueIcon from "../../assets/images/RevenueIcon.svg";
import UpcomingSessionIcon from "../../assets/images/UpcomingSessionIcon.svg";

import HeaderPart from "../../commonComponents/Header/HeaderPart";

const Dashboard = () => {
  const navigate = useNavigate(); // Add navigate hook
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [dashboardData, setDashboardData] = useState({
    total_batches: 0,
    total_students: 0,
    total_tutors: 0,
    total_revenue: "0",
    total_branch_admins: 0,
    total_sessions: 0,
    upcoming_sessions: [],
  });

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await GetAPI("/branches/dashboard", {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      });

      if (response?.success && response?.data) {
        setDashboardData(response.data);
      } else {
        throw new Error(response?.message || "Failed to fetch dashboard data");
      }
    } catch (err) {
      console.error("Dashboard API Error:", err);
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Date format helper
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
  };

  // Time format helper
  const formatTime = (start, end) => {
    const format = (time) => {
      const [h, m] = time.split(":");
      const date = new Date();
      date.setHours(h);
      date.setMinutes(m);

      return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    };

    return `${format(start)} - ${format(end)}`;
  };

  // Widgets data
  const widgets = [
    {
      label: "Total Batches",
      value: dashboardData.total_batches?.toString() || "0",
      icon: BatchIcon,
    },
    {
      label: "Students",
      value: dashboardData.total_students?.toString() || "0",
      icon: StudentIcon,
    },
    {
      label: "Tutors",
      value: dashboardData.total_tutors?.toString() || "0",
      icon: TutorIcon,
    },
    {
      label: "Revenue",
      value: `₹${parseFloat(
        dashboardData.total_revenue || 0
      ).toLocaleString("en-IN")}`,
      icon: RevenueIcon,
    },
  ];

  const handleRetry = () => {
    fetchDashboardData();
  };

  // Loading
  if (loading) {
    return (
      <Box>
        <HeaderPart title="Dashboard" />

        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="60vh"
        >
          <CircularProgress sx={{ color: "#F97316" }} />
        </Box>
      </Box>
    );
  }

  // Error
  if (error) {
    return (
      <Box>
        <HeaderPart title="Dashboard" />

        <Box p={3}>
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={handleRetry}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <HeaderPart title="Dashboard" />

      <Box p={2}>
        {/* Widgets */}
        <Box
          display="flex"
          gap={2}
          flexWrap="wrap"
          justifyContent="flex-start"
          mt={3}
        >
          {widgets.map((item, index) => (
            <Card
              key={index}
              elevation={1}
              sx={{
                borderRadius: 3,
                minWidth: 220,
                maxWidth: 260,
                flex: "1 1 220px",
                "&:hover": { boxShadow: 3 },
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={1}>
                  <img
                    src={item.icon}
                    alt={item.label}
                    width={26}
                    onError={(e) => (e.target.style.display = "none")}
                  />

                  <Typography color="text.secondary" fontSize={14}>
                    {item.label}
                  </Typography>
                </Box>

                <Typography
                  variant="h4"
                  fontWeight={600}
                  mt={1}
                  sx={{
                    color: item.label === "Revenue" ? "#008020" : "inherit",
                  }}
                >
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        {/* Quick Links */}
        <Box display="flex" gap={2} mt={3} mb={4} flexWrap="wrap">
          {/* Commented old links
          {["Create Batch", "Add Student", "Add Tutor"].map((text, index) => (
            <Button
              key={index}
              variant="outlined"
              sx={{
                borderRadius: 20,
                textTransform: "none",
                px: 3,
                borderColor: "#f97316",
                color: "#f97316",
                "&:hover": {
                  borderColor: "#ea580c",
                  backgroundColor: "rgba(249,115,22,0.04)",
                },
              }}
            >
              + {text}
            </Button>
          ))}
          */}
          
          {/* New Batch Listing Button */}
          <Button
            variant="outlined"
            onClick={() => navigate("/batches")}
            sx={{
              borderRadius: 20,
              textTransform: "none",
              px: 3,
              borderColor: "#f97316",
              color: "#f97316",
              "&:hover": {
                borderColor: "#ea580c",
                backgroundColor: "rgba(249,115,22,0.04)",
              },
            }}
          >
            Batch Listing
          </Button>

          {/* New Student Listing Button */}
          <Button
            variant="outlined"
            onClick={() => navigate("/students")}
            sx={{
              borderRadius: 20,
              textTransform: "none",
              px: 3,
              borderColor: "#f97316",
              color: "#f97316",
              "&:hover": {
                borderColor: "#ea580c",
                backgroundColor: "rgba(249,115,22,0.04)",
              },
            }}
          >
            Student Listing
          </Button>

          {/* Tutor button is hidden as requested - no need */}
        </Box>

        {/* Upcoming Sessions */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <img
                src={UpcomingSessionIcon}
                alt="calendar"
                width={22}
                onError={(e) => (e.target.style.display = "none")}
              />

              <Typography fontWeight={600}>Upcoming Sessions</Typography>
            </Box>

            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#ffe0b2" }}>
                    <TableCell>
                      <b>Batch</b>
                    </TableCell>
                    <TableCell>
                      <b>Date & Time</b>
                    </TableCell>
                    <TableCell>
                      <b>Tutor</b>
                    </TableCell>
                    <TableCell>
                      <b>Type</b>
                    </TableCell>
                    <TableCell>
                      <b>Status</b>
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {dashboardData?.upcoming_sessions?.length > 0 ? (
                    dashboardData.upcoming_sessions.map((row, index) => {
                      const type =
                        row.batch_mode === "online"
                          ? "Live Online"
                          : "Physical";

                      const status =
                        row.status === "scheduled"
                          ? "Scheduled"
                          : row.status;

                      return (
                        <TableRow key={index}>
                          <TableCell>{row.batch_name}</TableCell>

                          <TableCell>
                            <Typography fontSize={14}>
                              {formatDate(row.session_date)}
                            </Typography>

                            <Typography
                              fontSize={12}
                              color="text.secondary"
                            >
                              {formatTime(
                                row.start_time,
                                row.end_time
                              )}
                            </Typography>
                          </TableCell>

                          <TableCell>{row.tutor_name}</TableCell>

                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{
                                color:
                                  type === "Physical"
                                    ? "#AB6208"
                                    : type === "Live Online"
                                    ? "#008020"
                                    : "inherit",
                                fontWeight:
                                  type === "Live Online" ? 600 : 400,
                              }}
                            >
                              {type}
                            </Typography>
                          </TableCell>

                          <TableCell>
                            <Typography
                              variant="body2"
                              sx={{
                                color:
                                  status === "Live"
                                    ? "#008020"
                                    : "inherit",
                                fontWeight:
                                  status === "Live" ? 600 : 400,
                              }}
                            >
                              {status}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        align="center"
                        sx={{ py: 3 }}
                      >
                        No upcoming sessions found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;