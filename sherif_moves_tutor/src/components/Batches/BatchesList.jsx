import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Tabs,
  Tab,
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
  CircularProgress,
} from "@mui/material";

import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import FilterListAltIcon from "@mui/icons-material/FilterListAlt";

import upcomingIcon from "../../assets/images/UpcomingSessionsIcon.svg";
import completedIcon from "../../assets/images/CompletedSessionsIcon.svg";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";

import { PostAPI } from "../../ApiServices/ApiServices";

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
  "&:nth-of-type(odd)": { backgroundColor: "#fff" },
  "&:nth-of-type(even)": { backgroundColor: "#fafafa" },
}));

const BatchesList = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------------- DATE STATUS LOGIC ---------------- */

  const getBatchStatus = (start, end) => {
    const today = new Date();
    const startDate = new Date(start);
    const endDate = new Date(end);

    today.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    if (today < startDate) return "Upcoming";
    if (today >= startDate && today <= endDate) return "In Progress";
    return "Completed";
  };

  /* ---------------- API CALL ---------------- */

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = () => {
    const token = localStorage.getItem("token");

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const payload = {
      level: "",
      from_date: "",
      to_date: "",
    };

    PostAPI(
      {
        url: "/tutor/batches",
        data: payload,
        headers,
      },
      (response) => {
        if (response?.success) {
          const formatted = response.data.map((item) => {
            const status = getBatchStatus(item.start_date, item.end_date);

            return {
              id: item.id,
              batch: item.batch_name,
              level: item.level,
              sessions: item.session_count,
              students: item.student_count,
              status,
            };
          });

          setBatches(formatted);
        }

        setLoading(false);
      }
    );
  };

  /* ---------------- Tab Filter ---------------- */

  const tabFilteredData = useMemo(() => {
    if (tabValue === 0) {
      return batches.filter(
        (row) => row.status === "Upcoming" || row.status === "In Progress"
      );
    }

    return batches.filter((row) => row.status === "Completed");
  }, [batches, tabValue]);

  /* ---------------- Search ---------------- */

  const filteredRows = useMemo(() => {
    return tabFilteredData.filter((row) =>
      Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, tabFilteredData]);

  /* ---------------- Pagination ---------------- */

  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  /* ---------------- Status Color ---------------- */

  const getStatusColor = (status) => {
    switch (status) {
      case "Upcoming":
        return "#008020";
      case "In Progress":
        return "#AB6208";
      case "Completed":
        return "#6B7280";
      default:
        return "#000";
    }
  };

  return (
    <Box>
      <HeaderPart title="Batches" />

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
          {/* Tabs */}

          <Box sx={{ borderBottom: "1px solid #E5E7EB", px: 2 }}>
            <Tabs
              value={tabValue}
              onChange={(e, newValue) => {
                setTabValue(newValue);
                setCurrentPage(1);
              }}
              sx={{
                "& .MuiTabs-indicator": {
                  backgroundColor: "#F97316",
                },
              }}
            >
              <Tab
                icon={<img src={upcomingIcon} width={16} alt="" />}
                iconPosition="start"
                label="Upcoming"
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  color: "#6B7280",
                  "&.Mui-selected": {
                    color: "#F97316",
                  },
                }}
              />

              <Tab
                icon={<img src={completedIcon} width={16} alt="" />}
                iconPosition="start"
                label="Completed"
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  color: "#6B7280",
                  "&.Mui-selected": {
                    color: "#F97316",
                  },
                }}
              />
            </Tabs>
          </Box>

          <Box p={2}>
            {/* Search */}

            <Box display="flex" gap={2} mb={2}>
              <TextField
                size="small"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                sx={{ width: 250 }}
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
                  textTransform: "none",
                  borderRadius: "8px",
                }}
              >
                Filters
              </Button> */}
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
                      <StyledTableCell>Batch</StyledTableCell>
                      <StyledTableCell>Level</StyledTableCell>
                      <StyledTableCell>Sessions</StyledTableCell>
                      <StyledTableCell>Students</StyledTableCell>

                      {tabValue === 0 && (
                        <StyledTableCell>Status</StyledTableCell>
                      )}

                      <StyledTableCell align="center">
                        Action
                      </StyledTableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {paginatedRows.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={tabValue === 0 ? 6 : 5}
                          align="center"
                        >
                          No Batches Found
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedRows.map((row) => (
                        <StyledTableRow key={row.id}>
                          <StyledTableCell>{row.batch}</StyledTableCell>
                          <StyledTableCell>{row.level}</StyledTableCell>
                          <StyledTableCell>{row.sessions}</StyledTableCell>
                          <StyledTableCell>{row.students}</StyledTableCell>

                          {tabValue === 0 && (
                            <StyledTableCell
                              sx={{
                                color: getStatusColor(row.status),
                                fontWeight: 600,
                              }}
                            >
                              {row.status}
                            </StyledTableCell>
                          )}

                          <StyledTableCell align="center">
<IconButton
  size="small"
  onClick={() =>
    navigate("/batch-details", {
      state: { batchData: row },
    })
  }
>
  <VisibilityOutlinedIcon fontSize="small" />
</IconButton>
                          </StyledTableCell>
                        </StyledTableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* Pagination */}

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
        </Paper>
      </Box>
    </Box>
  );
};

export default BatchesList;