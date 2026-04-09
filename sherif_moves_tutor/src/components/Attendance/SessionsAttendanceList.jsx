import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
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
  CircularProgress,
  Typography,
} from "@mui/material";

import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import SearchIcon from "@mui/icons-material/Search";
import HowToRegIcon from "@mui/icons-material/HowToReg";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import { GetAPI } from "../../ApiServices/ApiServices";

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

const SessionsAttendanceList = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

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

  const getStatusColor = (status) => {
    if (status === "ended") return "#10B981";
    if (status === "ongoing") return "#3B82F6";
    if (status === "scheduled") return "#6B7280";
    return "#6B7280";
  };

  const getStatusDisplay = (status) => {
    if (status === "ended") return "Ended";
    return status?.charAt(0).toUpperCase() + status?.slice(1) || "Scheduled";
  };

  /* ---------------- API CALLS ---------------- */

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = () => {
    setLoading(true);
    setApiError(false);

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    GetAPI(
      "/tutor/attendance/sessions",
      (response) => {
        if (Array.isArray(response)) {
          const formatted = response.map((item) => ({
            id: item.id,
            batch: item.batch_name,
            date: formatDate(item.session_date),
            rawDateString: item.session_date,
            rawDate: new Date(item.session_date),
            time: `${formatTime(item.start_time)} - ${formatTime(item.end_time)}`,
            status: item.status,
            attendanceSubmitted: item.attendance_submitted,
          }));
          setSessions(formatted);
        } else if (response && response.data && Array.isArray(response.data)) {
          const formatted = response.data.map((item) => ({
            id: item.id,
            batch: item.batch_name,
            date: formatDate(item.session_date),
            rawDateString: item.session_date,
            rawDate: new Date(item.session_date),
            time: `${formatTime(item.start_time)} - ${formatTime(item.end_time)}`,
            status: item.status,
            attendanceSubmitted: item.attendance_submitted,
          }));
          setSessions(formatted);
        } else {
          setSessions([]);
          toast.error("Received invalid data format from server", toastConfig);
        }

        setLoading(false);
      },
      (error) => {
        setApiError(true);
        setSessions([]);

        if (error.response) {
          if (error.response.status === 401) {
            toast.error("Unauthorized. Please login again.", toastConfig);
          } else if (error.response.status === 404) {
            toast.error("API endpoint not found", toastConfig);
          } else {
            toast.error(
              error.response.data?.message || "Failed to fetch sessions",
              toastConfig,
            );
          }
        } else if (error.request) {
          toast.error(
            "No response from server. Please check your connection.",
            toastConfig,
          );
        } else {
          toast.error("Error setting up request", toastConfig);
        }

        setLoading(false);
      },
      headers,
    );
  };

  /* ---------------- Handle Attendance Click ---------------- */

  const handleMarkAttendance = (session) => {
    if (session.status !== "ended") {
      toast.info(
        "Attendance can only be marked after the session ends",
        toastConfig,
      );
      return;
    }

    navigate(`/attendance/${session.id}`);
  };

  const handleRetry = () => {
    fetchSessions();
  };

  /* ---------------- Filtering ---------------- */

  const filteredRows = useMemo(() => {
    return sessions.filter((row) =>
      Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    );
  }, [sessions, searchTerm]);

  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  return (
    <Box>
      <HeaderPart title="Sessions" />
      <ToastContainer {...toastConfig} />

      <Box p={3}>
        <Paper
          variant="outlined"
          sx={{
            borderRadius: "12px",
            border: "1px solid #E5E7EB",
            overflow: "hidden",
          }}
        >
          <Box p={2}>
            <Box display="flex" gap={2} mb={2} alignItems="center">
              <TextField
                size="small"
                placeholder="Search sessions..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                sx={{ width: 300 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              {apiError && (
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleRetry}
                  sx={{ color: "#F97316", borderColor: "#F97316" }}
                >
                  Retry
                </Button>
              )}
            </Box>

            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress sx={{ color: "#F97316" }} />
              </Box>
            ) : apiError ? (
              <Box
                display="flex"
                justifyContent="center"
                py={6}
                flexDirection="column"
                alignItems="center"
              >
                <Typography color="error" gutterBottom>
                  Failed to load sessions
                </Typography>
                <Button
                  variant="contained"
                  onClick={handleRetry}
                  sx={{ backgroundColor: "#F97316", mt: 2 }}
                >
                  Try Again
                </Button>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>Batch</StyledTableCell>
                      <StyledTableCell>Date</StyledTableCell>
                      <StyledTableCell>Time</StyledTableCell>
                      <StyledTableCell>Status</StyledTableCell>
                      <StyledTableCell align="center">Action</StyledTableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginatedRows.length > 0 ? (
                      paginatedRows.map((row) => {
                        // const canMarkAttendance = row.status !== "scheduled";
                        const canMarkAttendance = row.status === "ended";
                        const isAttendanceDone = row.attendanceSubmitted === 1;

                        return (
                          <StyledTableRow key={row.id}>
                            <StyledTableCell>{row.batch}</StyledTableCell>
                            <StyledTableCell>{row.date}</StyledTableCell>
                            <StyledTableCell>{row.time}</StyledTableCell>

                            <StyledTableCell>
                              <span
                                style={{
                                  color: getStatusColor(row.status),
                                  fontWeight: 600,
                                }}
                              >
                                {getStatusDisplay(row.status)}
                              </span>
                            </StyledTableCell>

                            <StyledTableCell align="center">
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<HowToRegIcon />}
                                onClick={() => handleMarkAttendance(row)}
                                disabled={!canMarkAttendance}
                                sx={{
                                  backgroundColor: canMarkAttendance
                                    ? "#F97316"
                                    : "#E5E7EB",
                                  color: canMarkAttendance ? "#fff" : "#9CA3AF",
                                  textTransform: "none",
                                  fontWeight: 500,
                                  fontSize: "12px",
                                  padding: "4px 12px",
                                  minWidth: "120px",
                                  "&:hover": {
                                    backgroundColor: canMarkAttendance
                                      ? "#EA580C"
                                      : "#E5E7EB",
                                  },
                                  "&.Mui-disabled": {
                                    backgroundColor: "#E5E7EB",
                                    color: "#9CA3AF",
                                  },
                                }}
                              >
                                {isAttendanceDone
                                  ? "View Attendance"
                                  : "Mark Attendance"}
                              </Button>
                            </StyledTableCell>
                          </StyledTableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <StyledTableCell colSpan={5} align="center">
                          {searchTerm
                            ? "No sessions match your search"
                            : "No sessions found"}
                        </StyledTableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {!loading && !apiError && totalEntries > 0 && (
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

                <NewPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalEntries={totalEntries}
                  entriesPerPage={rowsPerPage}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              </Box>
            )}
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default SessionsAttendanceList;
