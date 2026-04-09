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
  CircularProgress,
  Typography,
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
  "&:nth-of-type(even)": {
    backgroundColor: "#f7f7f7",
  },
}));

/* ---------- Component ---------- */

const SessionsList = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------- Date Format ---------- */

  const formatDate = (iso) => {
    if (!iso) return "-";
    const d = new Date(iso);

    const options = {
      weekday: "short",
      day: "numeric",
      month: "short",
    };

    return d.toLocaleDateString("en-US", options);
  };

  /* ---------- Time Format ---------- */

  const formatTime = (timeStr) => {
    if (!timeStr) return "";

    const [h, m] = timeStr.split(":");

    let hour = parseInt(h, 10);
    const minute = m;

    const ampm = hour >= 12 ? "PM" : "AM";

    hour = hour % 12 || 12;

    return `${hour}:${minute} ${ampm}`;
  };

  /* ---------- Fetch API ---------- */

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);

      const res = await GetAPI("/branches/dashboard");

      if (res.success && res.data?.upcoming_sessions) {
        setSessions(res.data.upcoming_sessions);
      } else {
        setSessions([]);
      }
    } catch (error) {
      console.error("Fetch Sessions Error:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Search ---------- */

  const filteredRows = useMemo(() => {
    return sessions.filter(
      (row) =>
        row.batch_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.tutor_name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sessions, searchTerm]);

  /* ---------- Pagination ---------- */

  const totalEntries = filteredRows.length;

  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  /* ---------- UI ---------- */

  return (
    <Box>

      <HeaderPart title="Upcoming Sessions" />

      {/* Search Section */}

      <Box px={2} py={2} display="flex" alignItems="center" gap={1.5}>

        <TextField
          size="small"
          placeholder="Search by Batch or Tutor"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          sx={{
            width: 280,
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

        <Button
          variant="outlined"
          startIcon={<FilterListAltIcon />}
          sx={{
            height: "40px",
            textTransform: "none",
            borderRadius: "8px",
            borderColor: "#E5E7EB",
            color: "#6B7280",
          }}
        >
          Filters
        </Button>

      </Box>

      {/* Table */}

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: "12px",
          mx: 2,
          boxShadow: "none",
          border: "1px solid #E5E7EB",
        }}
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
              {/* <StyledTableCell align="center">Action</StyledTableCell> */}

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

                <StyledTableRow key={row.session_id}>

                  <StyledTableCell sx={{ fontWeight: 500 }}>
                    {row.batch_name}
                  </StyledTableCell>

                  <StyledTableCell>
                    {formatDate(row.session_date)}
                  </StyledTableCell>

                  <StyledTableCell>
                    {formatTime(row.start_time)} - {formatTime(row.end_time)}
                  </StyledTableCell>

                  <StyledTableCell>
                    {row.tutor_name}
                  </StyledTableCell>

                  <StyledTableCell>

                    <Typography
                      sx={{
                        color: "#F97316",
                        fontWeight: 500,
                        fontSize: "14px",
                      }}
                    >
                      {row.batch_mode === "offline"
                        ? "Physical"
                        : "Live Online"}
                    </Typography>

                  </StyledTableCell>

                  <StyledTableCell>

                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: "14px",
                        color:
                          row.status === "live"
                            ? "#008020"
                            : "#6B7280",
                      }}
                    >
                      {row.status}
                    </Typography>

                  </StyledTableCell>

                  {/* <StyledTableCell align="center">

                    <Box display="flex" justifyContent="center" gap={0.5}>

                      <IconButton size="small">
                        <EditNoteIcon sx={{ color: "#F97316" }} />
                      </IconButton>

                      <IconButton size="small">
                        <DeleteOutlineIcon sx={{ color: "#1F2937" }} />
                      </IconButton>

                      <IconButton size="small">
                        <PersonAddOutlinedIcon sx={{ color: "#10B981" }} />
                      </IconButton>

                    </Box>

                  </StyledTableCell> */}

                </StyledTableRow>

              ))

            ) : (

              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  No sessions found
                </TableCell>
              </TableRow>

            )}

          </TableBody>

        </Table>

      </TableContainer>

      {/* Pagination */}

      <Box
        px={2}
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
            SelectProps={{ native: true }}
            sx={{ width: 80 }}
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

    </Box>
  );
};

export default SessionsList;