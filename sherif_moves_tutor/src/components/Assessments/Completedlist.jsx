import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  CircularProgress,
  Avatar,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import {
  Visibility as ViewIcon,
  CheckCircleOutline as CheckIcon,
  CalendarToday as CalendarIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { GetAPI } from "../../apiServices/ApiServices";

const PRIMARY = "#F97316";

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#2E3646",
    color: "#fff",
    fontWeight: 600,
    fontSize: "14px",
    padding: "10px 14px",
    whiteSpace: "nowrap",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
    color: "#1E293B",
    padding: "12px 14px",
    whiteSpace: "nowrap",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(odd)": { backgroundColor: "#F0FDF4" },
  "&:nth-of-type(even)": { backgroundColor: "#fff" },
  "& td": { borderBottom: "1px solid #F1F5F9" },
  "&:hover": { backgroundColor: "#DCFCE7", transition: "background 0.2s" },
}));

const CompletedList = () => {
  const navigate = useNavigate();
  const [completedList, setCompletedList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    GetAPI("/tutor/assessments/completed", (res) => {
      setLoading(false);
      if (res?.success) setCompletedList(res.data || []);
      else toast.error(res?.message || "Failed to fetch completed assessments");
    });
  }, []);

  const handleView = (item) => {
    navigate("/view-assessment", { state: { assessment: item } });
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" py={8}>
        <CircularProgress sx={{ color: PRIMARY }} />
      </Box>
    );
  }

  if (!completedList.length) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        py={10}
        gap={2}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: "50%",
            bgcolor: "#F0FDF4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CheckIcon sx={{ fontSize: 40, color: "#22C55E" }} />
        </Box>
        <Typography variant="h6" fontWeight={700} color="#1E293B">
          No Completed Assessments
        </Typography>
        <Typography variant="body2" color="#94A3B8">
          Submitted assessments will appear here.
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer
      component={Paper}
      sx={{ borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "none" }}
    >
      <Table>
        <TableHead>
          <TableRow>
            <StyledTableCell>Sno</StyledTableCell>
            <StyledTableCell>Student</StyledTableCell>
            <StyledTableCell>Batch</StyledTableCell>
            <StyledTableCell>Assessment Title</StyledTableCell>
            <StyledTableCell>Total Questions</StyledTableCell>
            {/* <StyledTableCell>Avg. Rating</StyledTableCell> */}
            <StyledTableCell>Completed On</StyledTableCell>
            <StyledTableCell>Status</StyledTableCell>
            <StyledTableCell>Action</StyledTableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {completedList.map((item, index) => (
            <StyledTableRow key={`${item.batch_id}_${item.assessment_id}_${item.student_id}`}>
              <StyledTableCell>{index + 1}</StyledTableCell>
              <StyledTableCell>
                <Box display="flex" alignItems="center" gap={1.5}>
                  <Typography variant="body2" fontWeight={600} color="#1E293B">
                    {item.student_name || "—"}
                  </Typography>
                </Box>
              </StyledTableCell>
              <StyledTableCell>{item.batch_name || "—"}</StyledTableCell>
              <StyledTableCell>
                <Typography variant="body2" fontWeight={600} color="#1E293B">
                  {item.assessment_title || "—"}
                </Typography>
              </StyledTableCell>
              <StyledTableCell>
                <Typography variant="body2" color="#64748B">
                  {item.total_questions || 0} questions
                </Typography>
              </StyledTableCell>
              {/* <StyledTableCell>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Typography variant="body2" fontWeight={700} color={PRIMARY}>
                    ★ {item.avg_rating ? Number(item.avg_rating).toFixed(1) : "—"}
                  </Typography>
                  <Typography variant="body2" color="#94A3B8">/ 5</Typography>
                </Box>
              </StyledTableCell> */}
              <StyledTableCell>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <CalendarIcon sx={{ fontSize: 14, color: "#94A3B8" }} />
                  <Typography variant="body2" color="#64748B" fontSize={12}>
                    {formatDate(item.last_updated)}
                  </Typography>
                </Box>
              </StyledTableCell>
              <StyledTableCell>
                <Chip
                  label="Completed"
                  size="small"
                  sx={{
                    bgcolor: "#F0FDF4",
                    color: "#16A34A",
                    fontWeight: 700,
                    fontSize: 11,
                    border: "1px solid #86EFAC",
                  }}
                />
              </StyledTableCell>
              <StyledTableCell>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<ViewIcon sx={{ fontSize: 16 }} />}
                  onClick={() => handleView(item)}
                  sx={{
                    borderColor: "#22C55E",
                    color: "#16A34A",
                    fontSize: "12px",
                    textTransform: "none",
                    borderRadius: "20px",
                    px: 2,
                    fontWeight: 700,
                    "&:hover": { borderColor: "#16A34A", bgcolor: "#F0FDF4" },
                  }}
                >
                  View
                </Button>
              </StyledTableCell>
            </StyledTableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default CompletedList;