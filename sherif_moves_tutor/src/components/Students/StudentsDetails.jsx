import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  IconButton,
  Skeleton,
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { useNavigate, useParams } from "react-router-dom";

import StudentIcon from "../../assets/images/StudentInfoIcon.svg";
import AssessmentIcon from "../../assets/images/AssessmentHistoryIcon.svg";
import FeedbackIcon from "../../assets/images/FeedbackLogIcon.svg";
import AddFeedbackLogModal from "../../commonComponents/PopupModals/AddFeedbackLogModal";

import { GetAPI } from "../../ApiServices/ApiServices";

const headerStyle = { background: "#E7C49F", fontWeight: 600 };

const EmptyRow = ({ colSpan, label }) => (
  <TableRow>
    <TableCell colSpan={colSpan} align="center" sx={{ color: "#9CA3AF", py: 3 }}>
      {label}
    </TableCell>
  </TableRow>
);

const StudentsDetails = () => {
  const navigate = useNavigate();
  const { student_id } = useParams();

  const [loading, setLoading] = useState(true);
  const [studentInfo, setStudentInfo] = useState(null);
  const [assessmentHistory, setAssessmentHistory] = useState([]);
  const [feedbackLog, setFeedbackLog] = useState([]);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    fetchStudentProfile();
  }, [student_id]);

  const fetchStudentProfile = () => {
    setLoading(true);
    GetAPI(
      `/tutor/students/${student_id}`,
      (response) => {
        if (response?.success && response?.data) {
          const { student_info, assessment_history, feedback_log } = response.data;
          setStudentInfo(student_info);
          setAssessmentHistory(assessment_history || []);
          setFeedbackLog(feedback_log || []);
        }
        setLoading(false);
      },
      { Authorization: `Bearer ${localStorage.getItem("token")}` }
    );
  };

  const handleFeedbackAdded = () => {
    setOpenModal(false);
    fetchStudentProfile();
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="text" width={200} height={36} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={120} sx={{ mb: 3, borderRadius: "12px" }} />
        <Skeleton variant="rounded" height={200} sx={{ mb: 3, borderRadius: "12px" }} />
        <Skeleton variant="rounded" height={200} sx={{ borderRadius: "12px" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, background: "#F9FAFB", minHeight: "100vh" }}>

      <Typography sx={{ color: "#F97316", fontWeight: 600, fontSize: "22px", mb: 2 }}>
        Students Profile
      </Typography>

      <Box display="flex" alignItems="center" gap={1} mb={3}>
        <IconButton
          size="small"
          onClick={() => navigate(-1)}
          sx={{ border: "1px solid #E5E7EB", width: 28, height: 28 }}
        >
          <ArrowBackIosNewIcon sx={{ fontSize: 14 }} />
        </IconButton>
        <Typography sx={{ fontSize: 14, color: "#6B7280" }}>Students /</Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Students Profile</Typography>
      </Box>

      {/* Student Info */}
      <Card sx={{ borderRadius: "12px", mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Box component="img" src={StudentIcon} sx={{ width: 22 }} />
            <Typography fontWeight={600}>Student Info</Typography>
          </Box>

          {studentInfo ? (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Name</Typography>
                <Typography color="#6B7280">{studentInfo.student_name || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Gender</Typography>
                <Typography color="#6B7280">{studentInfo.gender || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Parent Contact</Typography>
                <Typography color="#6B7280">{studentInfo.parental_number || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Attendance</Typography>
                <Typography sx={{ color: "#16A34A", fontWeight: 600 }}>
                  {studentInfo.attendance_percentage != null
                    ? `${parseFloat(studentInfo.attendance_percentage).toFixed(0)}%`
                    : "—"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Batch</Typography>
                <Typography color="#6B7280">{studentInfo.batch_name || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Level</Typography>
                <Typography color="#6B7280">{studentInfo.level || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Payment Status</Typography>
                <Typography
                  sx={{
                    color: studentInfo.payment_status === "Paid" ? "#16A34A" : "#D93025",
                    fontWeight: 600,
                  }}
                >
                  {studentInfo.payment_status || "—"}
                </Typography>
              </Grid>
              {/* <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Sessions Attended</Typography>
                <Typography color="#6B7280">
                  {studentInfo.attended_sessions} / {studentInfo.total_sessions}
                </Typography>
              </Grid> */}
            </Grid>
          ) : (
            <Typography color="#9CA3AF">Student info not available.</Typography>
          )}
        </CardContent>
      </Card>

      {/* Assessment History */}
      <Card sx={{ borderRadius: "12px", mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Box component="img" src={AssessmentIcon} sx={{ width: 22 }} />
            <Typography fontWeight={600}>Assessment History</Typography>
          </Box>

          <TableContainer component={Paper} sx={{ borderRadius: "10px" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Batch</TableCell>
                  <TableCell sx={headerStyle}>assessment title</TableCell>
                  <TableCell sx={headerStyle}>Score</TableCell>
                  <TableCell sx={headerStyle}>Comments</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assessmentHistory.length > 0 ? (
                  assessmentHistory.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>{row.batch_name}</TableCell>
                      <TableCell>{row.assessment_title} {row.year}</TableCell>
                      <TableCell sx={{ color: "#16A34A", fontWeight: 600 }}>
                        {row.score_percentage}%
                      </TableCell>
                      <TableCell>{row.questions_summary || "—"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <EmptyRow colSpan={4} label="No assessment history found" />
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Feedback Log */}
      <Card sx={{ borderRadius: "12px" }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" mb={2}>
            <Box display="flex" alignItems="center" gap={1}>
              <Box component="img" src={FeedbackIcon} sx={{ width: 22 }} />
              <Typography fontWeight={600}>Feedback Log</Typography>
            </Box>
            <Button
              variant="outlined"
              onClick={() => setOpenModal(true)}
              sx={{
                borderColor: "#F97316",
                color: "#F97316",
                textTransform: "none",
                borderRadius: "8px",
              }}
            >
              + Add Feedback
            </Button>
          </Box>

          <TableContainer component={Paper} sx={{ borderRadius: "10px" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Batch</TableCell>
                  <TableCell sx={headerStyle}>Date</TableCell>
                  <TableCell sx={headerStyle}>Rating</TableCell>
                  <TableCell sx={headerStyle}>Comments</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {feedbackLog.length > 0 ? (
                  feedbackLog.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.batch_name}</TableCell>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.rating}</TableCell>
                      <TableCell>{row.comments || "—"}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <EmptyRow colSpan={4} label="No feedback given yet" />
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

<AddFeedbackLogModal
  open={openModal}
  handleClose={handleFeedbackAdded}
  studentId={student_id}
  batchId={studentInfo?.batch_id}
  studentName={studentInfo?.student_name}  
/>
    </Box>
  );
};

export default StudentsDetails;