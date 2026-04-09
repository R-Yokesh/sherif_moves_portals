import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import InvoiceModal from "../../commonComponents/popupmodals/InvoiceModal";
import FilterModal from "../../commonComponents/popupmodals/FiltersModal";
import { GetAPI } from "../../ApiServices/ApiServices";

/* ---------- Styled Components ---------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#FFD9B0", // Peach Header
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
  "&:nth-of-type(even)": {
    backgroundColor: "#f7f7f7",
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

/* ---------- Component ---------- */

const Payments = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const [student, setStudent] = useState(null);
  const [batch, setBatch] = useState(null);

  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------- API Integration ---------- */
  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await GetAPI("/branches/payments");
      if (response.success) {
        setPayments(response.data || []);
      }
    } catch (error) {
      console.error("Error fetching payments:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Helper: Format Date ---------- */
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB"); // Returns DD/MM/YYYY
  };

  const handleFilterClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  /* ---------- Search & Sort Logic (LATEST ON TOP) ---------- */
  const filteredRows = useMemo(() => {
    // 1. Sort by ID Descending (Newest first)
    const sorted = [...payments].sort((a, b) => b.id - a.id);

    // 2. Filter by search term
    return sorted.filter((row) =>
      row.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.batch_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, payments]);

  /* ---------- Pagination ---------- */
  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleOpenInvoice = (row) => {
    setSelectedInvoice(row);
    setInvoiceOpen(true);
  };

  return (
    <Box>
      <HeaderPart title="Payments" />

      {/* Search & Filter Section */}
      <Box px={2} py={2} display="flex" alignItems="center" gap={1.5}>
        <TextField
          size="small"
          placeholder="Search Student or Batch"
          value={searchTerm}
          onChange={handleSearch}
          sx={{ width: 260, backgroundColor: "#fff" }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        {/* <Button
          onClick={handleFilterClick}
          variant="outlined"
          startIcon={<FilterListAltIcon />}
          sx={{
            height: "40px",
            textTransform: "none",
            borderRadius: "8px",
            borderColor: "#FF9800",
            color: "#FF9800",
            "&:hover": {
              borderColor: "#FF9800",
              backgroundColor: "rgba(255, 152, 0, 0.04)",
            },
          }}
        >
          Filters
        </Button> */}
      </Box>

      {/* Table Section */}
      <TableContainer
        component={Paper}
        sx={{ borderRadius: "12px", mx: 2, width: "auto", boxShadow: "none", border: "1px solid #E5E7EB" }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell>Student</StyledTableCell>
              <StyledTableCell>Batch</StyledTableCell>
              <StyledTableCell>Fees</StyledTableCell>
              <StyledTableCell>Status</StyledTableCell>
              <StyledTableCell>Date</StyledTableCell>
              {/* <StyledTableCell align="center">Action</StyledTableCell> */}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={30} sx={{ color: "#FF9800" }} />
                </TableCell>
              </TableRow>
            ) : paginatedRows.length > 0 ? (
              paginatedRows.map((row) => (
                <StyledTableRow key={row.id}>
                  <StyledTableCell sx={{ fontWeight: 500 }}>{row.student_name}</StyledTableCell>
                  <StyledTableCell>{row.batch_name}</StyledTableCell>
                  <StyledTableCell>₹{row.price}</StyledTableCell>
                  <StyledTableCell
                    sx={{
                      fontWeight: 600,
                      textTransform: "capitalize",
                      color:
                        row.payment_status?.toLowerCase() === "paid" || row.payment_status?.toLowerCase() === "captured"
                          ? "#1E8E3E !important"
                          : "#D93025 !important",
                    }}
                  >
                    {row.payment_status}
                  </StyledTableCell>

                  <StyledTableCell>{formatDate(row.created_at)}</StyledTableCell>
                  
                  {/* <StyledTableCell align="center">
                    {(row.payment_status?.toLowerCase() === "paid" || row.payment_status?.toLowerCase() === "captured") ? (
                      <IconButton size="small" onClick={() => handleOpenInvoice(row)}>
                        <VisibilityOutlinedIcon fontSize="small" sx={{ color: '#666' }} />
                      </IconButton>
                    ) : (
                      "-"
                    )}
                  </StyledTableCell> */}
                </StyledTableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3, color: "#666" }}>
                  No payments found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Footer Section */}
      <Box px={2} py={2} display="flex" justifyContent="space-between" alignItems="center">
        <Box display="flex" alignItems="center" gap={1} sx={{ fontSize: '14px', color: '#6B7280' }}>
          <span>Entries</span>
          <TextField
            select
            size="small"
            value={totalEntries === 0 ? 0 : rowsPerPage}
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

      {/* Modals */}
      <InvoiceModal 
        open={invoiceOpen} 
        onClose={() => setInvoiceOpen(false)} 
        data={selectedInvoice}
      />

      <FilterModal
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        selectedStudent={student}
        setSelectedStudent={setStudent}
        selectedBatch={batch}
        setSelectedBatch={setBatch}
        onApply={handleClose}
        onReset={() => {
          setStudent(null);
          setBatch(null);
        }}
      />
    </Box>
  );
};

export default Payments;