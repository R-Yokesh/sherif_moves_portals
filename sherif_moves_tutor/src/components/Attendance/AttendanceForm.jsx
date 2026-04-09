import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Radio,
  RadioGroup,
  FormControlLabel,
  TextField,
  Button,
  CircularProgress,
} from "@mui/material";

import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";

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

// Memoized student row component to prevent unnecessary re-renders
const StudentRow = React.memo(({ 
  student, 
  attendanceData, 
  onStatusChange, 
  onNotesChange,
  isFinalized 
}) => {
  return (
    <StyledTableRow>
      <StyledTableCell>{student.name}</StyledTableCell>

      {/* Present */}
      <StyledTableCell align="center">
        <RadioGroup
          value={attendanceData?.status || ""}
          onChange={(e) => onStatusChange(student.id, e.target.value)}
        >
          <FormControlLabel
            value="present"
            control={
              <Radio
                disabled={isFinalized}
                sx={{
                  "&.Mui-checked": {
                    color: "#F97316",
                  },
                  "&.Mui-disabled": {
                    color: "#888888",
                  },
                }}
              />
            }
            label=""
          />
        </RadioGroup>
      </StyledTableCell>

      {/* Absent */}
      <StyledTableCell align="center">
        <RadioGroup
          value={attendanceData?.status || ""}
          onChange={(e) => onStatusChange(student.id, e.target.value)}
        >
          <FormControlLabel
            value="absent"
            control={
              <Radio
                disabled={isFinalized}
                sx={{
                  "&.Mui-checked": {
                    color: "#F97316",
                  },
                  "&.Mui-disabled": {
                    color: "#888888",
                  },
                }}
              />
            }
            label=""
          />
        </RadioGroup>
      </StyledTableCell>

      {/* Late */}
      <StyledTableCell align="center">
        <RadioGroup
          value={attendanceData?.status || ""}
          onChange={(e) => onStatusChange(student.id, e.target.value)}
        >
          <FormControlLabel
            value="late"
            control={
              <Radio
                disabled={isFinalized}
                sx={{
                  "&.Mui-checked": {
                    color: "#F97316",
                  },
                  "&.Mui-disabled": {
                    color: "#888888",
                  },
                }}
              />
            }
            label=""
          />
        </RadioGroup>
      </StyledTableCell>

      {/* Notes */}
      <StyledTableCell>
        <TextField
          size="small"
          placeholder="Enter here"
          value={attendanceData?.notes || ""}
          onChange={(e) => onNotesChange(student.id, e.target.value)}
          disabled={isFinalized}
          fullWidth
          inputProps={{ maxLength: 150 }}
          sx={{
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: '#888888',
              },
              '&:hover fieldset': {
                borderColor: isFinalized ? '#888888' : '#F97316',
              },
            },
          }}
        />
        <Typography 
          variant="caption" 
          sx={{ 
            display: 'block', 
            textAlign: 'right',
            color: attendanceData?.notes?.length === 150 ? '#F97316' : '#9CA3AF',
            mt: 0.5,
            fontSize: '11px'
          }}
        >
          {attendanceData?.notes?.length || 0}/150
        </Typography>
      </StyledTableCell>
    </StyledTableRow>
  );
});

const AttendanceForm = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sessionData, setSessionData] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState({});
  const [isFinalized, setIsFinalized] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  // Toast Configuration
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

  /* ---------------- Helper Functions ---------------- */
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const formatTime = (time) => {
    if (!time) return "";
    const [hour, minute] = time.split(":");
    const h = parseInt(hour, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12}:${minute} ${ampm}`;
  };

  const capitalizeStatus = (status) => {
    if (!status) return "";
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  /* ---------------- Fetch Session Data ---------------- */
  useEffect(() => {
    if (sessionId) {
      fetchSessionData();
    }
  }, [sessionId]);

  const fetchSessionData = () => {
    setLoading(true);
    
    const headers = { 
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    GetAPI(
      `/api/tutor/attendance/session/${sessionId}`,
      (response) => {
        if (response && response.session && response.students) {
          // Set session info
          setSessionData(response.session);
          
          // Set is_finalized flag
          setIsFinalized(response.is_finalized === 1);
          
          // Set students
          const studentsList = response.students.map(student => ({
            id: student.student_id,
            name: student.student_name
          }));
          
          setStudents(studentsList);
          
          // Initialize attendance data with values from API
          const initialAttendance = {};
          response.students.forEach(student => {
            initialAttendance[student.student_id] = {
              status: student.status ? student.status.toLowerCase() : "",
              notes: student.notes || ""
            };
          });
          
          setAttendanceData(initialAttendance);
        } else {
          toast.error("Invalid response format from server", toastConfig);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching session data:", error);
        
        if (error.response) {
          if (error.response.status === 401) {
            toast.error("Unauthorized. Please login again.", toastConfig);
          } else if (error.response.status === 404) {
            toast.error("Session not found", toastConfig);
          } else {
            toast.error(error.response.data?.message || "Failed to fetch session data", toastConfig);
          }
        } else if (error.request) {
          toast.error("No response from server. Please check your connection.", toastConfig);
        } else {
          toast.error("Error setting up request", toastConfig);
        }
        
        setLoading(false);
      },
      headers
    );
  };

  /* ---------------- Optimized Handlers with useCallback ---------------- */
  const handleStatusChange = useCallback((studentId, status) => {
    if (isFinalized) return; // Prevent changes if finalized
    
    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status: status,
      },
    }));
  }, [isFinalized]);

  const handleNotesChange = useCallback((studentId, notes) => {
    if (isFinalized) return; // Prevent changes if finalized
    if (notes.length > 150) return;

    setAttendanceData((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notes: notes,
      },
    }));
  }, [isFinalized]);

  const handleSubmit = () => {
    if (isFinalized) {
      toast.info("This attendance has already been finalized", toastConfig);
      return;
    }

    // Validate that all students have a status selected
    const missingStatus = students.some(
      student => !attendanceData[student.id]?.status
    );

    if (missingStatus) {
      toast.error("Please mark attendance for all students", toastConfig);
      return;
    }

    setSubmitting(true);

    // Format attendance data according to the required schema
    const formattedAttendance = {
      students: students.map(student => ({
        student_id: student.id,
        status: capitalizeStatus(attendanceData[student.id]?.status || "Absent"),
        notes: attendanceData[student.id]?.notes || null
      }))
    };

    const headers = { 
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    PostAPI(
      {
        url: `/api/tutor/attendance/session/${sessionId}/submit`,
        data: formattedAttendance,
        headers: headers
      },
      (response) => {
        setSubmitting(false);
        
        if (response && (response.success || response.message || response.status === "success")) {
          toast.success("Attendance submitted successfully!", toastConfig);
          
          setTimeout(() => {
            navigate("/attendance");
          }, 1500);
        } else {
          toast.error(response?.message || "Failed to submit attendance", toastConfig);
        }
      },
      (error) => {
        setSubmitting(false);
        console.error("Error submitting attendance:", error);
        
        if (error.response) {
          toast.error(error.response.data?.message || "Failed to submit attendance", toastConfig);
        } else if (error.request) {
          toast.error("No response from server. Please check your connection.", toastConfig);
        } else {
          toast.error("Error submitting attendance", toastConfig);
        }
      }
    );
  };

  const handleCancel = () => {
    navigate("/attendance");
  };

  /* ---------------- Pagination ---------------- */
  const totalEntries = students.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return students.slice(start, start + rowsPerPage);
  }, [students, currentPage, rowsPerPage]);

  // Format session display
  const sessionDisplay = useMemo(() => {
    return sessionData ? 
      `Session ${sessionData.id} | ${formatDate(sessionData.session_date)} | ${formatTime(sessionData.start_time)}-${formatTime(sessionData.end_time)}` 
      : "Loading...";
  }, [sessionData]);

  if (loading) {
    return (
      <Box>
        <HeaderPart title="Attendance" />
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
          <CircularProgress sx={{ color: "#F97316" }} />
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <HeaderPart title="Attendance" />
      <ToastContainer {...toastConfig} />

      {/* Loading Overlay for submission */}
      {submitting && (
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
          <Typography sx={{ ml: 2 }}>Submitting attendance...</Typography>
        </Box>
      )}

      {/* Finalized Banner */}
      {/* {isFinalized && (
        <Box 
          sx={{ 
            backgroundColor: "#FEF3C7", 
            border: "1px solid #FCD34D",
            borderRadius: "8px",
            p: 2,
            mb: 3,
            mx: 3
          }}
        >
          <Typography color="#92400E" fontWeight={500}>
            This attendance has been finalized and cannot be modified.
          </Typography>
        </Box>
      )} */}

      <Box p={3}>
        {/* ---------------- Batch Info ---------------- */}
        <Paper
          variant="outlined"
          sx={{
            borderRadius: "12px",
            border: "1px solid #888888",
            p: 3,
            mb: 3,
          }}
        >
          <Typography fontWeight={600} mb={2}>
            Batch Info
          </Typography>

          <Box display="grid" gridTemplateColumns="1fr 1fr 2fr" gap={4}>
            <Box>
              <Typography fontSize={13} color="#6B7280">
                Batch
              </Typography>
              <Typography fontWeight={500}>
                {sessionData?.batch_name || "Batch A"}
              </Typography>
            </Box>

            <Box>
              <Typography fontSize={13} color="#6B7280">
                Level
              </Typography>
              <Typography fontWeight={500}>
                {sessionData?.level || "Intermediate"}
              </Typography>
            </Box>

            <Box>
              <Typography fontSize={13} color="#6B7280">
                Session
              </Typography>
              <Typography fontWeight={500}>
                {sessionDisplay}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* ---------------- Attendance Table ---------------- */}
        <Paper
          variant="outlined"
          sx={{
            borderRadius: "12px",
            border: "1px solid #888888",
            overflow: "hidden",
          }}
        >
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <StyledTableCell width="30%">Student Name</StyledTableCell>
                  <StyledTableCell align="center">Present</StyledTableCell>
                  <StyledTableCell align="center">Absent</StyledTableCell>
                  <StyledTableCell align="center">Late</StyledTableCell>
                  <StyledTableCell>Notes</StyledTableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {paginatedRows.length > 0 ? (
                  paginatedRows.map((student) => (
                    <StudentRow
                      key={student.id}
                      student={student}
                      attendanceData={attendanceData[student.id]}
                      onStatusChange={handleStatusChange}
                      onNotesChange={handleNotesChange}
                      isFinalized={isFinalized}
                    />
                  ))
                ) : (
                  <TableRow>
                    <StyledTableCell colSpan={5} align="center">
                      No students found for this session
                    </StyledTableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* ---------------- Pagination ---------------- */}
          {totalEntries > 0 && (
            <Box px={2} py={2} display="flex" justifyContent="space-between" alignItems="center">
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
        </Paper>

        {/* ---------------- Buttons ---------------- */}
        <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
          <Button
            variant="outlined"
            onClick={handleCancel}
            disabled={submitting}
            sx={{
              textTransform: "none",
              borderColor: "#888888",
              color: "#6B7280",
              fontWeight: 500,
              px: 4,
              "&:hover": {
                borderColor: "#D1D5DB",
                backgroundColor: "#F9FAFB",
              },
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={submitting || students.length === 0 || isFinalized}
            sx={{
              textTransform: "none",
              backgroundColor: isFinalized ? "#888888" : "#F97316",
              color: isFinalized ? "#9CA3AF" : "#fff",
              fontWeight: 500,
              px: 4,
              boxShadow: "none",
              "&:hover": {
                backgroundColor: isFinalized ? "#888888" : "#EA580C",
                boxShadow: "none",
              },
              "&.Mui-disabled": {
                backgroundColor: "#888888",
                color: "#9CA3AF",
              },
            }}
          >
            {isFinalized ? "Attendance Finalized" : (submitting ? "Submitting..." : "Submit Attendance")}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default AttendanceForm;