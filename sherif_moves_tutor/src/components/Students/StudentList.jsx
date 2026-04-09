import React, { useState, useMemo, useEffect } from "react";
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
  IconButton,
  Typography,
  CircularProgress,
  Tooltip,
} from "@mui/material";

import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import studentListIcon from "../../assets/images/StudentListIcon.svg";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";

import { GetAPI } from "../../ApiServices/ApiServices";
import { useNavigate } from "react-router-dom";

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
  "&:nth-of-type(odd)": {
    backgroundColor: "#fff",
  },
  "&:nth-of-type(even)": {
    backgroundColor: "#fafafa",
  },
}));

/* ---------------- Component ---------------- */

const StudentList = () => {
  const navigate = useNavigate();

  const [studentsData, setStudentsData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------------- Fetch API ---------------- */

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    GetAPI("/tutor/batches/with-students", (response) => {
      if (response?.success) {
        const batches = response.data || [];
        const students = [];

        batches.forEach((batch) => {
          batch.students.forEach((student) => {
            students.push({
              id: student.id,
              name: student.student_name,
              level: student.level,
              batch: student.batch_name,
              attendance: "--",
              lastAssessment: "--",
              status: student.is_active ? "Active" : "Inactive",
            });
          });
        });

        setStudentsData(students);
      }
      setLoading(false);
    }, { Authorization: `Bearer ${localStorage.getItem("token")}` });
  };

  /* ---------------- Search Filter ---------------- */

  const filteredRows = useMemo(() => {
    return studentsData.filter((row) =>
      Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
  }, [studentsData, searchTerm]);

  /* ---------------- Pagination ---------------- */

  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  useEffect(() => { setCurrentPage(1); }, [searchTerm]);
  useEffect(() => { setCurrentPage(1); }, [rowsPerPage]);

  /* ---------------- Helpers ---------------- */

  const getStatusColor = (status) =>
    status === "Active" ? "#008020" : "#D93025";

  const handleView = (studentId) => {
    navigate(`/tutor/students/${studentId}`);
  };

  return (
    <Box>
      <HeaderPart title="Students" />

      <Box p={3}>
        <Paper
          variant="outlined"
          sx={{
            borderRadius: "12px",
            border: "1px solid #E5E7EB",
            overflow: "hidden",
            backgroundColor: "#fff",
          }}
        >
          {/* Title */}
          <Box
            px={2}
            py={2}
            display="flex"
            alignItems="center"
            gap={1}
            borderBottom="1px solid #E5E7EB"
          >
            <img src={studentListIcon} alt="Students" width={18} />
            <Typography fontWeight={600} fontSize="14px">
              Students List
            </Typography>
          </Box>

          <Box p={2}>
            {/* Search */}
            <Box display="flex" gap={2} mb={2}>
              <TextField
                size="small"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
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

            {/* Table */}
            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress sx={{ color: "#F97316" }} />
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <StyledTableCell>Name</StyledTableCell>
                      <StyledTableCell>Batch</StyledTableCell>
                      <StyledTableCell>Level</StyledTableCell>
                      <StyledTableCell>Status</StyledTableCell>
                      <StyledTableCell align="center">Action</StyledTableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginatedRows.length > 0 ? (
                      paginatedRows.map((row) => (
                        <StyledTableRow key={row.id}>
                          <StyledTableCell>{row.name}</StyledTableCell>
                          <StyledTableCell>{row.batch}</StyledTableCell>
                          <StyledTableCell>{row.level}</StyledTableCell>
                          <StyledTableCell
                            sx={{
                              color: getStatusColor(row.status),
                              fontWeight: 600,
                            }}
                          >
                            {row.status}
                          </StyledTableCell>

                          {/* ── Action ── */}
                          <StyledTableCell align="center">
                            <Tooltip title="View Profile">
                              <IconButton
                                size="small"
                                onClick={() => handleView(row.id)}
                                sx={{
                                  color: "#F97316",
                                  border: "1px solid #F97316",
                                  borderRadius: "6px",
                                  p: "4px 8px",
                                  "&:hover": {
                                    backgroundColor: "#FFF4ED",
                                  },
                                }}
                              >
                                <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </Tooltip>
                          </StyledTableCell>
                        </StyledTableRow>
                      ))
                    ) : (
                      <TableRow>
                        <StyledTableCell colSpan={5} align="center">
                          No students found
                        </StyledTableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Pagination */}
            {totalEntries > 0 && (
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
                    sx={{ width: 80 }}
                    SelectProps={{ native: true }}
                  >
                    <option value={5}>05</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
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

export default StudentList;