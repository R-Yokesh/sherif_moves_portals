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
  Typography,
  Link,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import SearchIcon from "@mui/icons-material/Search";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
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

const SessionsList = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------- Helpers: Date & Time Formatting ---------- */
  const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);
    const options = { weekday: "short", day: "numeric", month: "short" };
    return d.toLocaleDateString("en-US", options);
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [h, m] = timeStr.split(":");
    let hour = parseInt(h, 10);
    const minute = m;
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  };

  /* ---------- Fetch API (Upcoming Sessions) ---------- */
  useEffect(() => {
    fetchUpcomingSessions();
  }, []);

  const fetchUpcomingSessions = async () => {
    try {
      setLoading(true);
      const res = await GetAPI("/admin/dashboard/upcoming");
      if (res.success && Array.isArray(res.data)) {
        setSessions(res.data);
      }
    } catch (error) {
      console.error("Fetch Upcoming Sessions Error:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Search & Filter Logic ---------- */
  const filteredRows = useMemo(() => {
    return sessions.filter((row) =>
      row.batch_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.tutor_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, sessions]);

  /* ---------- Pagination Logic ---------- */
  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  // Reset to first page when total pages change or current page becomes invalid
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <Box>
      <HeaderPart title="Upcoming Sessions" />

      {/* Toolbar Section */}
      <Box px={2} py={2} display="flex" alignItems="center" gap={1.5}>
        <TextField
          size="small"
          placeholder="Search by Batch or Tutor"
          value={searchTerm}
          onChange={handleSearch}
          sx={{ width: 280, backgroundColor: "#fff", '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        {/* <Button
          variant="outlined"
          startIcon={<FilterListAltIcon />}
          sx={{
            height: "40px",
            textTransform: "none",
            borderRadius: "8px",
            borderColor: "#E5E7EB",
            color: "#6B7280",
            "&:hover": { borderColor: "#F97316", backgroundColor: "rgba(249, 115, 22, 0.04)" },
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
              <StyledTableCell>Batch</StyledTableCell>
              <StyledTableCell>Date</StyledTableCell>
              <StyledTableCell>Time</StyledTableCell>
              <StyledTableCell>Tutor</StyledTableCell>
              <StyledTableCell>Type</StyledTableCell>
              <StyledTableCell>Status</StyledTableCell>
              <StyledTableCell align="center">Action</StyledTableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  <CircularProgress size={30} sx={{ color: "#F97316" }} />
                </TableCell>
              </TableRow>
            ) : paginatedRows.length > 0 ? (
              paginatedRows.map((row) => (
                <StyledTableRow key={row.id}>
                  {/* Batch Column */}
                  <StyledTableCell sx={{ fontWeight: 500 }}>{row.batch_name}</StyledTableCell>

                  {/* Formatted Date */}
                  <StyledTableCell>{formatDate(row.session_date)}</StyledTableCell>

                  {/* Formatted Time Range */}
                  <StyledTableCell>
                    {`${formatTime(row.start_time)} - ${formatTime(row.end_time)}`}
                  </StyledTableCell>

                  {/* Tutor Column */}
                  <StyledTableCell>{row.tutor_name}</StyledTableCell>

                  {/* Type Column (Orange Text) */}
                  <StyledTableCell>
                    <Typography sx={{ color: "#F97316", fontSize: "14px", fontWeight: 500 }}>
                      {row.batch_mode === "offline" ? "Physical" : "Live Online"}
                    </Typography>
                  </StyledTableCell>

                  {/* Status Column */}
                  <StyledTableCell>
                    <Typography
                      sx={{
                        fontSize: "14px",
                        fontWeight: 600,
                        color: row.status === "live" ? "#008020" : "#6B7280"
                      }}
                    >
                      {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                    </Typography>
                  </StyledTableCell>

                  {/* Action Column */}
                  <StyledTableCell align="center">
                    <Box display="flex" justifyContent="center" gap={0.5}>
                      <IconButton size="small" onClick={() => navigate(`/edit-session/${row.batch_id}`, {
                        state: { batchId: row.batch_id }
                      })}>
                        <EditNoteIcon sx={{ color: "#F97316" }} />
                      </IconButton>
                    </Box>
                  </StyledTableCell>
                </StyledTableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3, color: "#666" }}>
                  No upcoming sessions found.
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

        {totalEntries > 0 && (
          <NewPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        )}
      </Box>
    </Box>
  );
};

export default SessionsList;