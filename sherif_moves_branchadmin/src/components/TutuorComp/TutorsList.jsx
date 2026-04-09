import React, { useState, useEffect, useMemo } from "react";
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
  Pagination,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";

// Icons
import SearchIcon from "@mui/icons-material/Search";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import AddIcon from "@mui/icons-material/Add";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PersonRemoveOutlinedIcon from "@mui/icons-material/PersonRemoveOutlined";

import { GetAPI } from "../../ApiServices/ApiServices";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

/* ---------------- Styled Components ---------------- */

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

/* ---------------- Main Component ---------------- */

const TutorsList = () => {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const response = await GetAPI("/branches/tutors");
      // Mapping based on your API response body: { success: true, data: [...] }
      setTutors(response.data || []);
    } catch (error) {
      console.error("Error fetching tutors:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Filter Logic ---------- */
  const filteredTutors = useMemo(() => {
    return tutors.filter((tutor) =>
      tutor.tutor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tutor.contact_number?.includes(searchTerm)
    );
  }, [searchTerm, tutors]);

  /* ---------- Pagination Logic ---------- */
  const indexOfLastItem = currentPage * rowsPerPage;
  const indexOfFirstItem = indexOfLastItem - rowsPerPage;
  const currentItems = filteredTutors.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(filteredTutors.length / rowsPerPage);

  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(1);
  }, [currentPage, totalPages]);

  return (
    <Box>
      <HeaderPart title="Tutors" />
      <Box p={4}>
        {/* Title */}

        {/* Toolbar */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" gap={2}>
            <TextField
              size="small"
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              sx={{
                width: 280,
                "& .MuiOutlinedInput-root": { borderRadius: "8px", backgroundColor: "#fff" },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#9CA3AF" }} />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="outlined"
              startIcon={<FilterAltOutlinedIcon />}
              sx={{
                borderColor: "#E5E7EB",
                color: "#4B5563",
                textTransform: "none",
                borderRadius: "8px",
              }}
            >
              Filters
            </Button>
          </Box>

          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={() => navigate("/add-tutor")}
            sx={{
              textTransform: "none",
              borderRadius: "50px",
              borderColor: "#F97316",
              color: "#F97316",
              fontWeight: 600,
              px: 3,
            }}
          >
            Add Tutor
          </Button>
        </Box>

        {/* Table */}
        <TableContainer
          component={Paper}
          sx={{ borderRadius: "12px", border: "1px solid #E5E7EB", boxShadow: "none" }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <HeaderCell>Name</HeaderCell>
                <HeaderCell>Branch</HeaderCell>
                <HeaderCell>contact number</HeaderCell>
                {/* <HeaderCell>Specialization</HeaderCell>
                <HeaderCell>Assigned Batches</HeaderCell> */}
                <HeaderCell>Status</HeaderCell>
                <HeaderCell align="center">Actions</HeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={30} sx={{ color: "#F97316" }} />
                  </TableCell>
                </TableRow>
              ) : currentItems.length > 0 ? (
                currentItems.map((tutor) => (
                  <StyledRow key={tutor.id}>
                    <TableCell sx={{ fontSize: "14px", fontWeight: 500 }}>
                      {tutor.tutor_name}
                    </TableCell>
                    <TableCell sx={{ fontSize: "14px", color: "#4B5563" }}>
                      {tutor.branch_name}
                    </TableCell>
                    <TableCell sx={{ fontSize: "14px", color: "#4B5563" }}>
                      {tutor.contact_number}
                    </TableCell>
                    {/* <TableCell sx={{ fontSize: "14px", color: "#6B7280" }}>
                      --
                    </TableCell> */}
                    {/* <TableCell sx={{ fontSize: "14px", color: "#6B7280" }}>
                      --
                    </TableCell> */}
                    <TableCell 
                      sx={{ 
                        fontSize: "14px", 
                        fontWeight: 600, 
                        color: tutor.is_active ? "#10B981" : "#EF4444" 
                      }}
                    >
                      {tutor.is_active ? "Active" : "Inactive"}
                    </TableCell>
                    <TableCell align="center">
                      <Box display="flex" justifyContent="center">
                        <ActionButton onClick={() => navigate(`/tutors/${tutor.id}`)}>
                          <VisibilityOutlinedIcon sx={{ color: "#9CA3AF" }} />
                        </ActionButton>
                        {/* <ActionButton>
                          <EditNoteIcon sx={{ color: "#F97316" }} />
                        </ActionButton>
                        <ActionButton>
                          <PersonRemoveOutlinedIcon sx={{ color: "#EF4444" }} />
                        </ActionButton> */}
                      </Box>
                    </TableCell>
                  </StyledRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3, color: "#9CA3AF" }}>
                    No tutors found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination Footer */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mt={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>Entries</Typography>
            <TextField
              select
              size="small"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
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
            <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>
              of {filteredTutors.length}
            </Typography>
          </Box>

          <Pagination
            count={Math.ceil(filteredTutors.length / rowsPerPage)}
            page={currentPage}
            onChange={(e, val) => setCurrentPage(val)}
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-root": { border: "1px solid #E5E7EB" },
              "& .Mui-selected": { backgroundColor: "#F97316 !important", color: "#fff" },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default TutorsList;