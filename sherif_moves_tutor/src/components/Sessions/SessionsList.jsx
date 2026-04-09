import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
  Button,
  IconButton,
  CircularProgress,
  Typography,
} from "@mui/material";

import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import HowToRegIcon from "@mui/icons-material/HowToReg"; // Added for Attendance icon

import upcomingIcon from "../../assets/images/UpcomingSessionsIcon.svg";
import completedIcon from "../../assets/images/CompletedSessionsIcon.svg";
import videoIcon from "../../assets/images/VideoIcon.svg";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import { PostAPI } from "../../ApiServices/ApiServices";

/* ---------------- Styled Table ---------------- */
const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#F4CDA5",
    fontWeight: 600,
    fontSize: "14px",
    padding: "14px 16px",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "14px",
    padding: "12px 16px",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(odd)": { backgroundColor: "#fff" },
  "&:nth-of-type(even)": { backgroundColor: "#fafafa" },
}));

const SessionsList = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  const token = localStorage.getItem("token");

  // Toast Configuration matching Dashboard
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

  /* ---------------- Helpers ---------------- */

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB");
  };

  const formatTime = (time) => {
    if (!time) return "";
    const [hour, minute] = time.split(":");
    const h = parseInt(hour, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12}:${minute} ${ampm}`;
  };

  const isToday = (dateString) => {
    const today = new Date();
    const sessionDate = new Date(dateString);
    return sessionDate.toDateString() === today.toDateString();
  };

  /* ---------------- API CALLS ---------------- */

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = () => {
    const headers = { Authorization: `Bearer ${token}` };
    const payload = { from_date: "", to_date: "", type: "" };

    PostAPI({ url: "/tutor/sessions", data: payload, headers }, (response) => {
      if (response.success) {
        const formatted = response.data.sessions.map((item) => ({
          id: item.id,
          batch: item.batch_name,
          batchId: item.batch_id,
          date: formatDate(item.session_date),
          rawDateString: item.session_date,
          rawDate: new Date(item.session_date),
          time: `${formatTime(item.start_time)} - ${formatTime(item.end_time)}`,
          type:
            item.mode === "online"
              ? "Online"
              : item.mode === "offline"
                ? "Offline"
                : "Pre-Recorded",
          isOffline: item.mode === "offline",
        }));
        setSessions(formatted);
      }
      setLoading(false);
    });
  };

  // Start Session API call (Exactly like Dashboard)
  const startSession = (sessionId) => {
    const headers = { Authorization: `Bearer ${token}` };
    setSessionLoading(true);

    PostAPI(
      {
        url: "/session/start",
        data: { session_id: sessionId },
        headers: headers,
      },
      (response) => {
        setSessionLoading(false);
        // Matching Dashboard's check for response.appId
        if (response && response.appId) {
          toast.success("Session started successfully!", toastConfig);

          navigate(`/live-sessions/${sessionId}`, {
            state: {
              sessionId: sessionId,
              sessionData: response, // Passing full response like Dashboard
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

  // Handle Action (Logic mirrored from Dashboard)
  const handleActionClick = (session) => {
    if (session.isOffline) {
      // Logic for Offline sessions (Attendance)
      navigate(`/attendance/${session.id}`);
    } else {
      // Logic for Online sessions
      if (isToday(session.rawDateString)) {
        startSession(session.id);
      } else {
        toast.info("This session is not available yet", toastConfig);
      }
    }
  };

  const handleViewSession = (session) => {
    navigate("/session-details", {
      state: { sessionData: session },
    });
  };

  /* ---------------- Filtering ---------------- */

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  const upcomingSessions = sessions.filter((s) => s.rawDate >= todayDate);
  const completedSessions = sessions.filter((s) => s.rawDate < todayDate);

  const activeSessions = tabValue === 0 ? upcomingSessions : completedSessions;

  const filteredRows = useMemo(() => {
    return activeSessions.filter((row) =>
      Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    );
  }, [activeSessions, searchTerm]);

  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  const getTypeColor = (type) => {
    switch (type) {
      case "Online":
        return "#008020";
      case "Pre-Recorded":
        return "#EA580C";
      case "Offline":
        return "#AB6208";
      default:
        return "#000";
    }
  };

  return (
    <Box>
      <HeaderPart title="Sessions" />
      <ToastContainer {...toastConfig} />

      {/* Loading Overlay (Matches Dashboard style) */}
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
        <Paper
          variant="outlined"
          sx={{
            borderRadius: "12px",
            border: "1px solid #E5E7EB",
            overflow: "hidden",
          }}
        >
          <Box sx={{ borderBottom: "1px solid #E5E7EB", px: 2 }}>
            <Tabs
              value={tabValue}
              onChange={(e, v) => {
                setTabValue(v);
                setCurrentPage(1);
              }}
              sx={{ "& .MuiTabs-indicator": { backgroundColor: "#F97316" } }}
            >
              <Tab
                icon={<img src={upcomingIcon} width={16} alt="" />}
                iconPosition="start"
                label="Upcoming"
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  "&.Mui-selected": { color: "#F97316" },
                }}
              />
              <Tab
                icon={<img src={completedIcon} width={16} alt="" />}
                iconPosition="start"
                label="Completed"
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  "&.Mui-selected": { color: "#F97316" },
                }}
              />
            </Tabs>
          </Box>

          <Box p={2}>
            <Box display="flex" gap={2} mb={2}>
              <TextField
                size="small"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                sx={{ width: 250 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress sx={{ color: "#F97316" }} />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>Batch</StyledTableCell>
                      <StyledTableCell>Date</StyledTableCell>
                      <StyledTableCell>Time</StyledTableCell>
                      <StyledTableCell>Type</StyledTableCell>
                      <StyledTableCell align="center">Action</StyledTableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedRows.length > 0 ? (
                      paginatedRows.map((row) => {
                        const todaySession = isToday(row.rawDateString);
                        const canStart = row.isOffline || todaySession;

                        return (
                          <StyledTableRow key={row.id}>
                            <StyledTableCell>{row.batch}</StyledTableCell>
                            <StyledTableCell>{row.date}</StyledTableCell>
                            <StyledTableCell>{row.time}</StyledTableCell>
                            <StyledTableCell>
                              <span
                                style={{
                                  color: getTypeColor(row.type),
                                  fontWeight: 600,
                                }}
                              >
                                {row.type}
                              </span>
                            </StyledTableCell>
                            <StyledTableCell align="center">
                              <IconButton
                                size="small"
                                title="View Details"
                                onClick={() => handleViewSession(row)}
                              >
                                <VisibilityOutlinedIcon fontSize="small" />
                              </IconButton>

                              {tabValue === 0 && (
                                <IconButton
                                  size="small"
                                  sx={{
                                    ml: 1,
                                    filter: canStart
                                      ? "none"
                                      : "grayscale(100%)",
                                    opacity: canStart ? 1 : 0.5,
                                    cursor: canStart
                                      ? "pointer"
                                      : "not-allowed",
                                  }}
                                  onClick={() => handleActionClick(row)}
                                >
                                  {row.isOffline ? (
                                    <HowToRegIcon
                                      sx={{ color: "#f97316" }}
                                      fontSize="small"
                                    />
                                  ) : (
                                    <img
                                      src={videoIcon}
                                      width={18}
                                      alt="Start Session"
                                    />
                                  )}
                                </IconButton>
                              )}
                            </StyledTableCell>
                          </StyledTableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <StyledTableCell colSpan={5} align="center">
                          No sessions found
                        </StyledTableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Box
              px={1}
              py={2}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box display="flex" alignItems="center" gap={1}>
                <span>Entries</span>
                <TextField
                  select
                  size="small"
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  SelectProps={{ native: true }}
                  sx={{ width: 80 }}
                >
                  <option value={5}>05</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={20}>20</option>
                </TextField>
                <span>of {totalEntries}</span>
              </Box>
              {totalEntries > 0 && (
                <NewPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalEntries={totalEntries}
                  entriesPerPage={rowsPerPage}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              )}
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default SessionsList;
