import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { GetAPI } from "../../ApiServices/ApiServices";

import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import FilterModal from "../../commonComponents/popupmodals/FiltersModal";

/* ---------- Styled Components ---------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#FFD9B0",
    color: "#000",
    fontWeight: 600,
    fontSize: "14px",
    padding: "12px 16px",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "14px",
    padding: "10px 16px",
    color: "#333",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(odd)": { backgroundColor: "#ffffff" },
  "&:nth-of-type(even)": { backgroundColor: "#f7f7f7" },
}));

/* ---------- Component ---------- */

const Batches = () => {
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  const [anchorEl, setAnchorEl] = useState(null);
  const [student, setStudent] = useState(null);
  const [batch, setBatch] = useState(null);

  /* ---------- Fetch API ---------- */

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const response = await GetAPI("/admin/batches", {
        Authorization: `Bearer ${token}`,
      });

      if (response?.success) {
        setBatches(response.data || []);
      }
    } catch (error) {
      console.error("Fetch Batches Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  /* ---------- Format & Sort Data ---------- */

  const formattedRows = useMemo(() => {
    // 1. Create a copy and sort by ID descending (Latest first)
    // If your API provides 'created_at', use: b.created_at.localeCompare(a.created_at)
    const sortedData = [...batches].sort((a, b) => b.id - a.id);

    return sortedData.map((item) => {
      let status = "Draft";
      if (item.is_active === 1) status = "Active";
      if (item.is_active === 0) status = "Completed";

      return {
        id: item.id,
        batch: item.batch_name,
        level: item.level,
        frequency: item.frequency || "-",
        fees: `₹${item.fees}`,
        enrolled: "-",
        status,
      };
    });
  }, [batches]);

  /* ---------- Search ---------- */

  const filteredRows = useMemo(() => {
    return formattedRows.filter((row) =>
      row.batch.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [formattedRows, searchTerm]);

  /* ---------- Pagination ---------- */

  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages]);

  return (
    <Box>
      <HeaderPart title="Batches" />

      {/* Search & Create Button */}
      <Box
        px={2}
        py={2}
        display="flex"
        alignItems="center"
        justifyContent="space-between"
      >
        {/* Left Side - Search */}
        <TextField
          size="small"
          placeholder="Search"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          sx={{ width: 260, backgroundColor: "#fff" }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        {/* Right Side - Create Button */}
        <Button
          variant="contained"
          onClick={() => navigate("/create-batch")} 
          sx={{
            backgroundColor: "#FF9800",
            textTransform: "none",
            borderRadius: "8px",
            px: 2.5,
            height: "40px",
            "&:hover": {
              backgroundColor: "#FB8C00",
            },
          }}
        >
          + Create Batch
        </Button>
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        sx={{
          borderRadius: "12px",
          mx: 2,
          width: "auto",
          boxShadow: "none",
          border: "1px solid #e0e0e0",
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell>Batch</StyledTableCell>
              <StyledTableCell>Level</StyledTableCell>
              <StyledTableCell>Frequency</StyledTableCell>
              <StyledTableCell>Fees</StyledTableCell>
              {/* <StyledTableCell>Enrolled</StyledTableCell> */}
              {/* <StyledTableCell>Status</StyledTableCell> */}
              <StyledTableCell align="center">Action</StyledTableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={24} sx={{ color: "#FF9800" }} />
                </TableCell>
              </TableRow>
            ) : paginatedRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  No Data Found
                </TableCell>
              </TableRow>
            ) : (
              paginatedRows.map((row) => (
                <StyledTableRow key={row.id}>
                  <StyledTableCell sx={{ fontWeight: 500 }}>
                    {row.batch}
                  </StyledTableCell>
                  <StyledTableCell>{row.level}</StyledTableCell>
                  <StyledTableCell>{row.frequency}</StyledTableCell>
                  <StyledTableCell>{row.fees}</StyledTableCell>
                  {/* <StyledTableCell>{row.enrolled}</StyledTableCell> */}

                  {/* <StyledTableCell
                    sx={{
                      fontWeight: 600,
                      color:
                        row.status === "Active"
                          ? "#1E8E3E"
                          : row.status === "Completed"
                            ? "#6B7280"
                            : "#F97316",
                    }}
                  >
                    {row.status}
                  </StyledTableCell> */}

                  <StyledTableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => navigate(`/batches/${row.id}`)}
                    >
                      <VisibilityOutlinedIcon
                        fontSize="small"
                        sx={{ color: "#6B7280" }}
                      />
                    </IconButton>

                    {/* <IconButton
                      size="small"
                      disabled={row.status === "Completed"}
                    >
                      <EditOutlinedIcon fontSize="small" sx={{ color: row.status === "Completed" ? '#D1D5DB' : '#FF9800' }}   onClick={() => navigate(`/edit-batch/${row.id}`)} />
                    </IconButton> */}
                  </StyledTableCell>
                </StyledTableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Entries Display */}
      <Box
        px={2}
        py={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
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
          <span>of {totalEntries}</span>
        </Box>

        {totalEntries > 0 && (
          <NewPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        )}
      </Box>

      {/* Filter Modal */}
      <FilterModal
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        selectedStudent={student}
        setSelectedStudent={setStudent}
        selectedBatch={batch}
        setSelectedBatch={setBatch}
        onApply={() => setAnchorEl(null)}
        onReset={() => {
          setStudent(null);
          setBatch(null);
        }}
      />
    </Box>
  );
};

export default Batches;
