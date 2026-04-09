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
  IconButton,
  Skeleton,
  Chip,
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { useNavigate, useParams } from "react-router-dom";
import StudentIcon from "../../assets/images/StudentInfoIcon.svg";
import AssessmentIcon from "../../assets/images/AssessmentHistoryIcon.svg";
import FeedbackIcon from "../../assets/images/FeedbackLogIcon.svg";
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
  const [levelProgress, setLevelProgress] = useState(null);
  const [batchHistory, setBatchHistory] = useState([]);

  useEffect(() => {
    fetchStudentProfile();
  }, [student_id]);

  const fetchStudentProfile = async () => {
    try {
      setLoading(true);
      const response = await GetAPI(`/branches/students/details/${student_id}`);

      // Check if response and response.data exist based on your provided JSON
      if (response && response.success && response.data) {
        const { 
          student_info, 
          assessment_history, 
          feedback_log, 
          level_progress, 
          batch_history 
        } = response.data;

        setStudentInfo(student_info);
        setAssessmentHistory(assessment_history || []);
        setFeedbackLog(feedback_log || []);
        setLevelProgress(level_progress || null);
        setBatchHistory(batch_history || []);
      }
    } catch (error) {
      console.error("Error fetching student profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="text" width={200} height={36} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={120} sx={{ mb: 3, borderRadius: "12px" }} />
        <Skeleton variant="rounded" height={200} sx={{ mb: 3, borderRadius: "12px" }} />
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

      {/* 1. Student Info */}
      <Card sx={{ borderRadius: "12px", mb: 3, border: "1px solid #E5E7EB" }} elevation={0}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Box component="img" src={StudentIcon} sx={{ width: 22 }} />
            <Typography fontWeight={600}>Student Info</Typography>
          </Box>

          {studentInfo ? (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={3}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Name</Typography>
                <Typography>{studentInfo.student_name || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Parent Contact</Typography>
                <Typography>{studentInfo.parental_number || "—"}</Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Attendance</Typography>
                <Typography sx={{ color: "#16A34A", fontWeight: 700 }}>
                  {studentInfo.attendance_percentage ? `${parseFloat(studentInfo.attendance_percentage).toFixed(0)}%` : "0%"}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Level</Typography>
                <Typography>{studentInfo.level || "—"}</Typography>
              </Grid>
            </Grid>
          ) : (
            <Typography color="#9CA3AF">Student info not available.</Typography>
          )}
        </CardContent>
      </Card>

      {/* 2. Level Progress - FIXED MAPPING */}
      <Card sx={{ borderRadius: "12px", mb: 3, border: "1px solid #E5E7EB" }} elevation={0}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Typography fontWeight={600}>Level Progress</Typography>
            {levelProgress && (
               <Chip 
                label={levelProgress.is_qualified ? "Qualified" : "In Progress"} 
                size="small" 
                sx={{ 
                  bgcolor: levelProgress.is_qualified ? "#DCFCE7" : "#FEF3C7", 
                  color: levelProgress.is_qualified ? "#166534" : "#92400E",
                  fontWeight: 600 
                }} 
              />
            )}
          </Box>

          {levelProgress ? (
            <Grid container spacing={3}>
              <Grid item xs={6} sm={2.4}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Current Level</Typography>
                <Typography fontWeight={600}>{levelProgress.level_name}</Typography>
              </Grid>
              <Grid item xs={6} sm={2.4}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Assessments</Typography>
                <Typography>{levelProgress.completed_assessments} / {levelProgress.total_assessments}</Typography>
              </Grid>
              <Grid item xs={6} sm={2.4}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Pending</Typography>
                <Typography color={levelProgress.pending_assessments > 0 ? "error" : "textPrimary"}>
                  {levelProgress.pending_assessments}
                </Typography>
              </Grid>
              <Grid item xs={6} sm={2.4}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Overall Score</Typography>
                <Typography sx={{ color: "#F97316", fontWeight: 700 }}>
                  {parseFloat(levelProgress.overall_percentage).toFixed(0)}%
                </Typography>
              </Grid>
              <Grid item xs={6} sm={2.4}>
                <Typography variant="caption" color="textSecondary" fontWeight={600}>Last Updated</Typography>
                <Typography variant="body2">{levelProgress.updated_at || "—"}</Typography>
              </Grid>
            </Grid>
          ) : (
            <Typography color="#9CA3AF" variant="body2">No level progress recorded yet.</Typography>
          )}
        </CardContent>
      </Card>

      {/* 3. Assessment History - Mapping to API keys */}
      <Card sx={{ borderRadius: "12px", mb: 3, border: "1px solid #E5E7EB" }} elevation={0}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Box component="img" src={AssessmentIcon} sx={{ width: 22 }} />
            <Typography fontWeight={600}>Assessment History</Typography>
          </Box>

          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #F3F4F6", borderRadius: "10px" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Date</TableCell>
                  <TableCell sx={headerStyle}>Assessment Title</TableCell>
                  <TableCell sx={headerStyle}>Rating (Avg)</TableCell>
                  <TableCell sx={headerStyle}>Score</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assessmentHistory.length > 0 ? (
                  assessmentHistory.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.assessment_title}</TableCell>
                      <TableCell>{row.average_rating} / 5</TableCell>
                      <TableCell sx={{ color: "#16A34A", fontWeight: 600 }}>
                        {row.score_percentage}%
                      </TableCell>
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

      {/* 4. Feedback Log */}
      <Card sx={{ borderRadius: "12px", border: "1px solid #E5E7EB" }} elevation={0}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Box component="img" src={FeedbackIcon} sx={{ width: 22 }} />
            <Typography fontWeight={600}>Feedback Log</Typography>
          </Box>

          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #F3F4F6", borderRadius: "10px" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Date</TableCell>
                  <TableCell sx={headerStyle}>Batch</TableCell>
                  <TableCell sx={headerStyle}>Rating</TableCell>
                  <TableCell sx={headerStyle}>Comments</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {feedbackLog.length > 0 ? (
                  feedbackLog.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.batch_name}</TableCell>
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
    </Box>
  );
};

export default StudentsDetails;