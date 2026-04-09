import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { GetAPI } from "../../ApiServices/ApiServices";
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  TextField,
  CircularProgress,
  Alert,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import AddIcon from "@mui/icons-material/Add";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import UpcomingSessionIcon from "../../assets/images/USessionsIcon.svg";
import CompletedSessionIcon from "../../assets/images/CSessionIcon.svg";

import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

/* ---------------- Styled Table ---------------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#F6CFA5",
    fontWeight: 600,
    fontSize: "14px",
    padding: "12px 16px",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "14px",
    padding: "12px 16px",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(even)": { backgroundColor: "#fafafa" },
}));

/* ================================================= */

const ViewBatch = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [batchData, setBatchData] = useState(null);
  const [sessions, setSessions] = useState([]);

  const [tabValue, setTabValue] = useState(0);
  const [searchTerm] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(
    DEFAULT_ROWS_PER_PAGE || 10,
  );
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch batch details on component mount
  useEffect(() => {
    fetchBatchDetails();
  }, [id]);

  const fetchBatchDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("token");

      const response = await GetAPI(`/admin/batches/${id}`, {
        Authorization: `Bearer ${token}`,
      });

      if (response?.success) {
        setBatchData(response.data.batch);

        // Process sessions with batch tutor name
        const tutorName = response.data.batch?.tutor_name || "-";

        const processedSessions = response.data.sessions.map((session) => {
          const sessionDate = new Date(session.session_date);
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const status = sessionDate >= today ? "Active" : "Inactive";
          const type = response.data.batch?.mode || "Online";

          return {
            id: session.id,
            date: formatDate(session.session_date),
            time: formatTime(session.start_time),
            tutor: tutorName,
            type: type.charAt(0).toUpperCase() + type.slice(1),
            status: status,
            video: "-",
          };
        });

        setSessions(processedSessions);
      }
    } catch (error) {
      console.error("Fetch Batch Details Error:", error);
      setError(error.message || "Failed to fetch batch details");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .split("/")
      .join("/");
  };

  // Helper function to format time
  const formatTime = (timeString) => {
    if (!timeString) return "-";
    const [hours, minutes] = timeString.split(":");
    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Filter sessions based on selected tab
  const filteredSessions = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return sessions.filter((session) => {
      // Parse date from DD/MM/YYYY format
      const [day, month, year] = session.date.split("/");
      const sessionDate = new Date(`${year}-${month}-${day}`);
      sessionDate.setHours(0, 0, 0, 0);

      if (tabValue === 0) {
        // Upcoming tab
        return sessionDate >= today;
      } else {
        // Completed tab
        return sessionDate < today;
      }
    });
  }, [sessions, tabValue]);

  // Calculate counts for tabs
  const upcomingCount = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return sessions.filter((session) => {
      const [day, month, year] = session.date.split("/");
      const sessionDate = new Date(`${year}-${month}-${day}`);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate >= today;
    }).length;
  }, [sessions]);

  const completedCount = sessions.length - upcomingCount;

  // Pagination
  const totalPages = Math.ceil(filteredSessions.length / entriesPerPage);
  const paginatedData = filteredSessions.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage,
  );

  const TypeCell = ({ value }) => {
    const colors = {
      Online: "#008000",
      Offline: "#FF9800",
      Recorded: "#F44336",
    };
    return (
      <StyledTableCell sx={{ color: colors[value] || "#000", fontWeight: 600 }}>
        {value}
      </StyledTableCell>
    );
  };

  const StatusCell = ({ value }) => {
    const isActive = value === "Active";
    return (
      <StyledTableCell
        sx={{
          color: isActive ? "#008000" : "#FF0000",
          fontWeight: 600,
        }}
      >
        {value}
      </StyledTableCell>
    );
  };

  const handleEditSession = (sessionId) => {
    navigate(`/edit-session/${id}`, { state: { batchId: id } });
  };

  const handleDeleteSession = (sessionId) => {
    console.log("Delete session:", sessionId);
    // later you can call delete API here
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setCurrentPage(1);
  };

  if (loading) {
    return (
      <Box>
        <HeaderPart />
        <Box
          p={3}
          bgcolor="#f9fafb"
          minHeight="100vh"
          display="flex"
          justifyContent="center"
          alignItems="center"
        >
          <CircularProgress sx={{ color: "#F97316" }} />
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <HeaderPart />
        <Box p={3} bgcolor="#f9fafb" minHeight="100vh">
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Button
            variant="contained"
            onClick={() => navigate(-1)}
            sx={{
              backgroundColor: "#F97316",
              "&:hover": { backgroundColor: "#EA580C" },
            }}
          >
            Go Back
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <HeaderPart />
      <Box p={3} bgcolor="#f9fafb" minHeight="100vh">
        {/* Title */}
        <Typography variant="h6" fontWeight={700} color="#F97316" mb={2}>
          View Batch
        </Typography>

        <Paper
          variant="outlined"
          sx={{
            borderRadius: 3,
            border: "1px solid #E5E7EB",
            overflow: "hidden",
          }}
        >
          <Box p={3}>
            {/* Batch Info Card */}
            <Box
              sx={{
                backgroundColor: "#fff",
                borderRadius: 2,
                p: 2,
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 3,
                mb: 3,
              }}
            >
              <Box>
                <Typography fontWeight={600}>Batch Name</Typography>
                <Typography variant="body2" color="text.secondary">
                  {batchData?.batch_name || "-"}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Level</Typography>
                <Typography variant="body2">
                  {batchData?.level || "-"}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Frequency</Typography>
                <Typography variant="body2">
                  {batchData?.frequency || "-"}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Enrolled</Typography>
                <Typography variant="body2">
                  {batchData?.student_count
                    ? `${batchData.student_count}/${batchData.class_limit}`
                    : "-"}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Fees</Typography>
                <Typography variant="body2">
                  ₹{batchData?.fees || "0"}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Mode</Typography>
                <Typography
                  variant="body2"
                  sx={{ textTransform: "capitalize" }}
                >
                  {batchData?.mode || "-"}
                </Typography>
              </Box>
              <Box>
                <Typography fontWeight={600}>Tutor</Typography>
                <Typography variant="body2">
                  {batchData?.tutor_name || "-"}
                </Typography>
              </Box>
            </Box>

            {/* Tabs + Button */}
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
              flexWrap="wrap"
              gap={2}
            >
              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                sx={{
                  minHeight: 40,
                  "& .MuiTabs-indicator": {
                    backgroundColor: "#F97316",
                    height: 3,
                  },
                }}
              >
                <Tab
                  icon={
                    <img
                      src={UpcomingSessionIcon}
                      alt="Upcoming"
                      width={16}
                      height={16}
                    />
                  }
                  iconPosition="start"
                  label={`Upcoming (${upcomingCount})`}
                  sx={{
                    minHeight: 40,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "14px",
                    color: "#6B7280",
                    "&.Mui-selected": { color: "#F97316" },
                  }}
                />
                <Tab
                  icon={
                    <img
                      src={CompletedSessionIcon}
                      alt="Completed"
                      width={16}
                      height={16}
                    />
                  }
                  iconPosition="start"
                  label={`Completed (${completedCount})`}
                  sx={{
                    minHeight: 40,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "14px",
                    color: "#6B7280",
                    "&.Mui-selected": { color: "#F97316" },
                  }}
                />
              </Tabs>

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={() => {
                  navigate("/create-session");
                }}
                sx={{
                  borderRadius: "25px",
                  textTransform: "none",
                  borderColor: "#F97316",
                  color: "#F97316",
                  fontWeight: 600,
                  px: 3,
                  whiteSpace: "nowrap",
                  "&:hover": {
                    borderColor: "#EA580C",
                    backgroundColor: "rgba(249,115,22,0.05)",
                  },
                }}
              >
                Schedule Session
              </Button>
            </Box>

            {/* Table */}
            <TableContainer sx={{ borderRadius: 2, overflow: "auto" }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Date</StyledTableCell>
                    <StyledTableCell>Time</StyledTableCell>
                    <StyledTableCell>Tutor</StyledTableCell>
                    <StyledTableCell>Type</StyledTableCell>
                    <StyledTableCell>Status</StyledTableCell>
                    <StyledTableCell>Video</StyledTableCell>
                    <StyledTableCell>Action</StyledTableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedData.length === 0 ? (
                    <StyledTableRow>
                      <StyledTableCell colSpan={7} align="center">
                        No sessions found
                      </StyledTableCell>
                    </StyledTableRow>
                  ) : (
                    paginatedData.map((row, index) => (
                      <StyledTableRow key={row.id || index}>
                        <StyledTableCell>{row.date}</StyledTableCell>
                        <StyledTableCell>{row.time}</StyledTableCell>
                        <StyledTableCell>{row.tutor}</StyledTableCell>
                        <TypeCell value={row.type} />
                        <StatusCell value={row.status} />
                        <StyledTableCell>{row.video}</StyledTableCell>
                        <StyledTableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleEditSession(row.id)}
                            sx={{ color: "#F97316" }}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            onClick={() => handleDeleteSession(row.id)}
                            sx={{ color: "#EF4444" }}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </StyledTableCell>
                      </StyledTableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination Footer */}
            {filteredSessions.length > 0 && (
              <Box
                mt={3}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={2}
              >
                <Box
                  display="flex"
                  alignItems="center"
                  gap={1}
                  sx={{ fontSize: "14px", color: "#6B7280" }}
                >
                  <span>Entries</span>
                  <TextField
                    select
                    size="small"
                    value={entriesPerPage}
                    onChange={(e) => {
                      setEntriesPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    sx={{ width: 90 }}
                    SelectProps={{ native: true }}
                  >
                    <option value={5}>05</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </TextField>
                  <span>of {filteredSessions.length}</span>
                </Box>

                <NewPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              </Box>
            )}
          </Box>
        </Paper>

        {/* Back Button */}
        <Box textAlign="right" mt={3}>
          <Button
            variant="outlined"
            onClick={() => navigate(-1)}
            sx={{
              borderRadius: "25px",
              borderColor: "#F97316",
              color: "#F97316",
              fontWeight: 600,
              px: 4,
            }}
          >
            Back
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ViewBatch;
