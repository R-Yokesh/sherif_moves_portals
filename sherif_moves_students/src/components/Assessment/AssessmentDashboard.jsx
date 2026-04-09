import React, { useState, useEffect } from "react";
import {
  Box, Typography, TextField, Paper, IconButton, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  CircularProgress, InputAdornment, Avatar, Badge, Tooltip
} from "@mui/material";
import { 
  Search as SearchIcon, 
  Visibility as ViewIcon,
  NotificationsNone as BellIcon,
  Person as TutorIcon
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { GetAPI } from "../../apiServices/ApiServices";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

const PRIMARY_COLOR = "#F97316";

const ScoreGauge = ({ month, percentage }) => (
  <Paper elevation={0} sx={{ 
    p: 3, textAlign: 'center', borderRadius: '16px', border: '1px solid #F1F5F9',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, flex: 1,
    minWidth: '200px', bgcolor: "#fff"
  }}>
    <Box sx={{ position: 'relative', display: 'inline-flex' }}>
      <CircularProgress variant="determinate" value={100} size={130} thickness={5} sx={{ color: '#F8FAFC' }} />
      <CircularProgress
        variant="determinate"
        value={percentage}
        size={130}
        thickness={5}
        sx={{
          color: PRIMARY_COLOR,
          position: 'absolute',
          left: 0,
          [`& .MuiCircularProgress-circle`]: { strokeLinecap: 'round' },
        }}
      />
      <Box sx={{
        top: 0, left: 0, bottom: 0, right: 0,
        position: 'absolute', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>{month}</Typography>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>{percentage}%</Typography>
      </Box>
    </Box>
  </Paper>
);

const AssessmentDashboard = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    GetAPI("/student/results", (json) => {
      setLoading(false);
      if (json?.success) setAssessments(json.data);
    });
  }, []);

  const monthlyScores = [
    { month: "Jan", score: 87 },
    { month: "Feb", score: 77 },
    { month: "Mar", score: 22 },
    { month: "April", score: 37 },
  ];

  const handleView = (item) => {
    navigate(`/view-assessment`, { 
        state: { 
            assessment: {
                batch_id: item.batch_id,
                assessment_id: item.assessment_id,
                student_id: item.student_id 
            } 
        } 
    });
  };

  const filteredData = assessments.filter(a => 
    a.assessment_title.toLowerCase().includes(search.toLowerCase()) ||
    a.batch_name.toLowerCase().includes(search.toLowerCase()) ||
    a.rated_by_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box sx={{ bgcolor: "#FBFCFD", minHeight: "100vh" }}>
     <HeaderPart title={"Assessments"} />


      <Box sx={{ p: 4 }}>
        {/* Search */}
        <TextField
          placeholder="Search assessment, batch or tutor..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 400, mb: 4, "& .MuiOutlinedInput-root": { borderRadius: "12px", bgcolor: "#fff" } }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" color="disabled" /></InputAdornment>,
          }}
        />

        {/* Top Gauges Section */}
        {/* <Typography variant="subtitle1" fontWeight={800} color="#1E293B" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          📊 Performance Overview
        </Typography>
        <Box display="flex" gap={3} mb={6} sx={{ overflowX: 'auto', pb: 1 }}>
          {monthlyScores.map((data) => (
            <ScoreGauge key={data.month} month={data.month} percentage={data.score} />
          ))}
        </Box> */}

        {/* Table Section */}
        <Typography variant="subtitle1" fontWeight={800} color="#1E293B" sx={{ mb: 2 }}>
          📝 Assessment History
        </Typography>
        <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: "16px", overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#FFF7ED" }}>
                <TableCell sx={{ fontWeight: 800, color: "#9A3412" }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 800, color: "#9A3412" }}>Assessment & Batch</TableCell>
                <TableCell sx={{ fontWeight: 800, color: "#9A3412" }}>Tutor</TableCell>
                <TableCell sx={{ fontWeight: 800, color: "#9A3412" }} align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} align="center" sx={{ py: 10 }}><CircularProgress size={30} sx={{ color: PRIMARY_COLOR }} /></TableCell></TableRow>
              ) : filteredData.length === 0 ? (
                <TableRow><TableCell colSpan={4} align="center" sx={{ py: 10 }}><Typography color="textSecondary">No assessment results found.</Typography></TableCell></TableRow>
              ) : filteredData.map((row, index) => (
                <TableRow key={index} sx={{ "&:nth-of-type(even)": { bgcolor: "#FAFAFA" }, "&:hover": { bgcolor: "#FFF7ED66" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#64748B" }}>
                    {new Date(row.completed_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={800} color="#1E293B">{row.assessment_title}</Typography>
                    <Typography variant="caption" fontWeight={600} color="#64748B" sx={{ display: 'block' }}>{row.batch_name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                        {/* <Avatar sx={{ width: 24, height: 24, bgcolor: "#E2E8F0", color: "#475569" }}><TutorIcon sx={{ fontSize: 16 }} /></Avatar> */}
                        <Typography variant="body2" fontWeight={700} color="#334155">{row.rated_by_name || "N/A"}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View Details">
                        <IconButton 
                          size="small" 
                          onClick={() => handleView(row)}
                          sx={{ 
                            bgcolor: "#F1F5F9", 
                            color: "#475569",
                            "&:hover": { bgcolor: PRIMARY_COLOR, color: "#fff" } 
                          }}
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default AssessmentDashboard;