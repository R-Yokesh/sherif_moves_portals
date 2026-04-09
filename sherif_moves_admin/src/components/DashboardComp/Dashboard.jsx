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
  TextField,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import BatchIcon from "../../assets/images/BatchIcon.svg";
import StudentIcon from "../../assets/images/StudentIcon.svg";
import TutorIcon from "../../assets/images/TutorIcon.svg";
import RevenueIcon from "../../assets/images/RevenueIcon.svg";
import UpcomingSessionIcon from "../../assets/images/UpcomingSessionIcon.svg";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { GetAPI } from "../../ApiServices/ApiServices";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    total_batches: 0,
    total_students: 0,
    total_tutors: 0,
    total_revenue: "0.00",
  });
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  
  // Pagination states for upcoming sessions
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------------- Fetch API ---------------- */
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await GetAPI("/admin/dashboard/stats");
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // fetch upcoming sessions separately
  useEffect(() => {
    const formatDate = (iso) => {
      const d = new Date(iso);
      const options = { weekday: "short", day: "numeric", month: "short" };
      return d.toLocaleDateString("en-US", options);
    };

    const formatTime = (timeStr) => {
      if (!timeStr) return "";
      const [h, m, s] = timeStr.split(":");
      let hour = parseInt(h, 10);
      const minute = m;
      const ampm = hour >= 12 ? "PM" : "AM";
      hour = hour % 12 || 12;
      return `${hour}:${minute} ${ampm}`;
    };

    const fetchSessions = async () => {
      try {
        setSessionsLoading(true);
        const res = await GetAPI("/admin/dashboard/upcoming");
        if (res.success && Array.isArray(res.data)) {
          const formatted = res.data.map((item) => ({
            batch: item.batch_name,
            date: formatDate(item.session_date),
            time: `${formatTime(item.start_time)} - ${formatTime(item.end_time)}`,
            tutor: item.tutor_name,
            type: item.batch_mode === "offline" ? "Physical" : "Live Online",
            status: item.status.charAt(0).toUpperCase() + item.status.slice(1),
          }));
          setSessions(formatted);
        }
      } catch (err) {
        console.error("Upcoming sessions fetch error:", err);
      } finally {
        setSessionsLoading(false);
      }
    };

    fetchSessions();
  }, []);

  // Reset to first page when total pages change
  const totalEntries = sessions.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);
  
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  // Get paginated sessions
  const paginatedSessions = sessions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  /* ---------------- Widget Config ---------------- */
  const widgets = [
    { label: "Total Batches", value: stats.total_batches, icon: BatchIcon },
    { label: "Students", value: stats.total_students, icon: StudentIcon },
    { label: "Tutors", value: stats.total_tutors, icon: TutorIcon },
    { 
        label: "Revenue", 
        value: `₹${parseFloat(stats.total_revenue).toLocaleString('en-IN')}`, 
        icon: RevenueIcon 
    },
  ];

  return (
    <Box>
      <HeaderPart title="Dashboard" />

      <Box p={2}>
        {/* Widgets */}
        <Box display="flex" gap={2} flexWrap="wrap" justifyContent="flex-start" mt={3}>
          {loading ? (
            <Box width="100%" display="flex" justifyContent="center" py={4}>
              <CircularProgress sx={{ color: "#f97316" }} />
            </Box>
          ) : (
            widgets.map((item, index) => (
              <Card
                key={index}
                elevation={1}
                sx={{
                  borderRadius: 3,
                  minWidth: 220,
                  maxWidth: 260,
                  flex: "1 1 220px",
                  transition: "0.3s",
                  "&:hover": { boxShadow: 3, transform: "translateY(-2px)" },
                }}
              >
                <CardContent>
                  <Box display="flex" alignItems="center" gap={1}>
                    <img src={item.icon} alt={item.label} width={26} />
                    <Typography color="text.secondary" fontSize={14}>
                      {item.label}
                    </Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    fontWeight={600}
                    mt={1}
                    sx={{ color: item.label === "Revenue" ? "#008020" : "#1E293B" }}
                  >
                    {item.value}
                  </Typography>
                </CardContent>
              </Card>
            ))
          )}
        </Box>

        {/* Quick Links */}
        <Box display="flex" gap={2} mt={3} mb={4} flexWrap="wrap">
          <Button
            variant="outlined"
            onClick={() => navigate("/batches")}
            sx={{ borderRadius: 20, textTransform: "none", px: 3, borderColor: "#f97316", color: "#f97316", fontWeight: 600 }}
          >
            + Batch Listing
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate("/students")}
            sx={{ borderRadius: 20, textTransform: "none", px: 3, borderColor: "#f97316", color: "#f97316", fontWeight: 600 }}
          >
            + Student Listing
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate("/tutors")}
            sx={{ borderRadius: 20, textTransform: "none", px: 3, borderColor: "#f97316", color: "#f97316", fontWeight: 600 }}
          >
            + Tutor Listing
          </Button>
        </Box>

        {/* Upcoming Sessions with Pagination */}
        <Card sx={{ borderRadius: 3, border: "1px solid #E5E7EB", boxShadow: "none" }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <img src={UpcomingSessionIcon} alt="calendar" width={22} />
              <Typography fontWeight={600} fontSize={18}>Upcoming Sessions</Typography>
            </Box>

            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: "#ffe4c4" }}>
                    <TableCell><b>Batch</b></TableCell>
                    <TableCell><b>Date & Time</b></TableCell>
                    <TableCell><b>Tutor</b></TableCell>
                    <TableCell><b>Type</b></TableCell>
                    <TableCell><b>Status</b></TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {sessionsLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <CircularProgress size={24} sx={{ color: "#f97316" }} />
                      </TableCell>
                    </TableRow>
                  ) : paginatedSessions.length > 0 ? (
                    paginatedSessions.map((row, index) => (
                      <TableRow key={index} sx={{ "&:nth-of-type(even)": { backgroundColor: "#f9fafb" } }}>
                        <TableCell sx={{ fontWeight: 500 }}>{row.batch}</TableCell>

                        <TableCell>
                          <Typography fontSize={14} fontWeight={600}>{row.date}</Typography>
                          <Typography fontSize={12} color="text.secondary">
                            {row.time}
                          </Typography>
                        </TableCell>

                        <TableCell>{row.tutor}</TableCell>

                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              color:
                                row.type === "Physical" ? "#AB6208" :
                                row.type === "Live Online" ? "#008020" :
                                "inherit",
                            }}
                          >
                            {row.type}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: row.status === "Live" ? "#008020" : "#6B7280",
                            }}
                          >
                            {row.status}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ color: "#6B7280" }}>
                        No upcoming sessions
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination Footer - Only show if there are sessions */}
            {totalEntries > 0 && (
              <Box display="flex" justifyContent="space-between" alignItems="center" mt={3}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>Entries</Typography>
                  <TextField
                    select
                    size="small"
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    sx={{ width: 70 }}
                    SelectProps={{ native: true }}
                  >
                    <option value={5}>05</option>
                    <option value={10}>10</option>
                    <option value={15}>15</option>
                    <option value={20}>20</option>
                  </TextField>
                  <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>
                    of {totalEntries}
                  </Typography>
                </Box>

                <NewPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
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