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
  IconButton,
  TextField,
  InputAdornment,
  Button,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import InvoiceModal from "../../commonComponents/popupmodals/InvoiceModal";
import FilterModal from "../../commonComponents/popupmodals/FiltersModal";

import { GetAPI } from "../../apiServices/ApiServices";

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
  "&:nth-of-type(odd)": {
    backgroundColor: "#ffffff",
  },
  "&:nth-of-type(even)": {
    backgroundColor: "#f7f7f7",
  },
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

/* ---------- Component ---------- */

const Payments = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const rowsPerPage = 5;

  /* ---------- Fetch API ---------- */

  useEffect(() => {
    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    // Passing empty filters
    const url = "/student/payments?start_date=&end_date=&payment_status=";

    GetAPI(
      url,
      (data) => {
        if (data?.success) {
          setRows(data.data || []);
        }
        setLoading(false);
      },
      headers,
    );
  }, []);

  /* ---------- Format API Data ---------- */

  const formattedRows = useMemo(() => {
    return rows.map((item) => ({
      batch: item.batch_name,
      date: new Date(item.created_at).toLocaleDateString("en-GB"),
      amount: Number(item.amount || 0),
      mode: item.payment_mode?.toUpperCase() || "-",
      status: item.payment_status === "paid" ? "Paid" : "Pending",
    }));
  }, [rows]);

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
  }, [filteredRows, currentPage]);

  /* ---------- Total Fee ---------- */

  const totalFee = rows.reduce((sum, row) => {
    return sum + Number(row.amount || 0);
  }, 0);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Box>
      {/* Header */}
      <HeaderPart title="Payments" />

      {/* Search & Filter */}
      <Box px={2} py={2} display="flex" alignItems="center" gap={1.5}>
        <TextField
          size="small"
          placeholder="Search"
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

      {/* Total Fee */}
      <Box px={2} pb={1.5}>
        <Typography fontSize="14px">
          <strong>Total Fee : </strong> ₹{totalFee.toLocaleString()}
        </Typography>
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        sx={{ borderRadius: "12px", width: "auto", mx: 2 }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell>Batch</StyledTableCell>
              <StyledTableCell>Date</StyledTableCell>
              <StyledTableCell>Amount</StyledTableCell>
              <StyledTableCell>Mode</StyledTableCell>
              <StyledTableCell>Status</StyledTableCell>
              {/* <StyledTableCell align="center">Invoice</StyledTableCell> */}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <StyledTableRow>
                <StyledTableCell colSpan={6} align="center">
                  Loading...
                </StyledTableCell>
              </StyledTableRow>
            ) : paginatedRows.length === 0 ? (
              <StyledTableRow>
                <StyledTableCell colSpan={6} align="center">
                  No Payments Found
                </StyledTableCell>
              </StyledTableRow>
            ) : (
              paginatedRows.map((row, index) => (
                <StyledTableRow key={index}>
                  <StyledTableCell>{row.batch}</StyledTableCell>
                  <StyledTableCell>{row.date}</StyledTableCell>
                  <StyledTableCell>
                    ₹{row.amount.toLocaleString()}
                  </StyledTableCell>
                  <StyledTableCell>{row.mode}</StyledTableCell>

                  <StyledTableCell>
                    <span
                      style={{
                        fontWeight: 600,
                        color: row.status === "Paid" ? "#008020" : "#FF2525",
                      }}
                    >
                      {row.status}
                    </span>
                  </StyledTableCell>

                  {/* <StyledTableCell align="center">
                    <IconButton
                      size="small"
                      onClick={() => setInvoiceOpen(true)}
                    >
                      <VisibilityOutlinedIcon fontSize="small" />
                    </IconButton>
                  </StyledTableCell> */}
                </StyledTableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <Box px={2}>
        <NewPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalEntries={totalEntries}
          entriesPerPage={rowsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </Box>

      {/* Modals */}
      <InvoiceModal open={invoiceOpen} onClose={() => setInvoiceOpen(false)} />

      <FilterModal
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        onApply={handleClose}
        onReset={handleClose}
      />
    </Box>
  );
};

export default Payments;
