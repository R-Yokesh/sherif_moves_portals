import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt"; // Corrected import
import AddIcon from "@mui/icons-material/Add";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PersonRemoveOutlinedIcon from "@mui/icons-material/PersonRemoveOutlined";
import { useNavigate } from "react-router-dom";
import { GetAPI } from "../../ApiServices/ApiServices";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import UpgradeIcon from "@mui/icons-material/Upgrade"; // or ArrowUpward

/* ---------------- Styled Components ---------------- */

const StyledTableContainer = styled(TableContainer)`
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: none;
`;

const HeaderCell = styled(TableCell)`
  background-color: #ffe4c4;
  color: #1f2937;
  font-weight: 600;
  font-size: 14px;
  border-bottom: none;
`;

const StyledRow = styled(TableRow)`
  &:nth-of-type(even) {
    background-color: #f9fafb;
  }
  &:last-child td,
  &:last-child th {
    border: 0;
  }
`;

const ActionButton = styled(IconButton)`
  padding: 4px;
  margin: 0 2px;
  svg {
    font-size: 20px;
  }
`;

const StatusText = styled(Typography)(({ status }) => ({
  fontSize: "14px",
  fontWeight: 600,
  color: status === "Paid" ? "#10B981" : "#EF4444",
}));

/* ---------------- Main Component ---------------- */

const StudentsList = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Added missing states
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await GetAPI("/branches/students");
      setStudents(response.data || []);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(
    (student) =>
      student.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.mobile_no?.includes(searchTerm),
  );

  const totalEntries = filteredStudents.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(1);
  }, [totalPages]);

  return (
    <Box>
      <HeaderPart title="Students" />

      <Box p={4}>
        {/* Toolbar */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Box display="flex" gap={1.5} alignItems="center">
            <TextField
              size="small"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              sx={{
                width: 260,
                backgroundColor: "#fff",
                "& .MuiOutlinedInput-root": { borderRadius: "8px" },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            {/* <Button
              onClick={(e) => setAnchorEl(e.currentTarget)}
              variant="outlined"
              startIcon={<FilterListAltIcon />}
              sx={{
                height: "40px",
                textTransform: "none",
                borderRadius: "8px",
                borderColor: "#E5E7EB",
                color: "#6B7280",
                "&:hover": {
                  borderColor: "#FF9800",
                  backgroundColor: "rgba(255, 152, 0, 0.04)",
                },
              }}
            >
              Filters
            </Button> */}
          </Box>

          {/* Added Add Student Button as per image */}
          {/* <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => navigate("/admin/students/create")}
            sx={{
              color: "#F97316",
              borderColor: "#F97316",
              textTransform: "none",
              borderRadius: "50px",
              fontWeight: 600,
              px: 3,
              height: "40px",
              "&:hover": { borderColor: "#EA580C", backgroundColor: "rgba(249, 115, 22, 0.04)" },
            }}
          >
            Add Student
          </Button> */}
        </Box>

        {/* Table */}
        <StyledTableContainer component={Paper}>
          <Table aria-label="students table">
            <TableHead>
              <TableRow>
                <HeaderCell>Name</HeaderCell>
                <HeaderCell>Phone</HeaderCell>
                <HeaderCell>Branch</HeaderCell>
                <HeaderCell>Batch</HeaderCell>
                {/* <HeaderCell>Attendance %</HeaderCell> */}
                <HeaderCell>Payment Status</HeaderCell>
                <HeaderCell align="center">Action</HeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={30} sx={{ color: "#F97316" }} />
                  </TableCell>
                </TableRow>
              ) : paginatedStudents.length > 0 ? (
                paginatedStudents.map((student) => (
                  <StyledRow key={student.id}>
                    <TableCell sx={{ fontSize: "14px", fontWeight: 500 }}>
                      {student.student_name}
                    </TableCell>

                    <TableCell sx={{ fontSize: "14px", color: "#4B5563" }}>
                      {student.mobile_no}
                    </TableCell>

                    <TableCell sx={{ fontSize: "14px", color: "#4B5563" }}>
                      {student.branch_name}
                    </TableCell>

                    <TableCell sx={{ fontSize: "14px", color: "#4B5563" }}>
                      {student.batch_name}
                    </TableCell>

                    <TableCell>
                      <StatusText status={student.payment_status}>
                        {student.payment_status}
                      </StatusText>
                    </TableCell>

                    <TableCell align="center">
                      <Box display="flex" justifyContent="center">
                        <ActionButton
                          onClick={() =>
                            navigate(`/branches/students/${student.id}`)
                          }
                        >
                          <VisibilityOutlinedIcon sx={{ color: "#6B7280" }} />
                        </ActionButton>

                        {/* Level Upgrade */}
                        <ActionButton
                          onClick={() =>
                            navigate(`/students/upgrade/${student.id}`)
                          }
                        >
                          <UpgradeIcon sx={{ color: "#F97316" }} />
                        </ActionButton>
                      </Box>
                    </TableCell>
                  </StyledRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    align="center"
                    sx={{ py: 3, color: "#6B7280" }}
                  >
                    No students found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </StyledTableContainer>

        {/* Pagination Footer */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mt={3}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>
              Entries
            </Typography>
            <TextField
              select
              size="small"
              value={totalEntries === 0 ? 0 : rowsPerPage}
              disabled={totalEntries === 0}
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
    </Box>
  );
};

export default StudentsList;
