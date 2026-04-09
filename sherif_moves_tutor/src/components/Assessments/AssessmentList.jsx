import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Tabs,
  Tab,
  TextField,
  CircularProgress,
  Badge,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { GetAPI } from "../../ApiServices/ApiServices";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import NewPagination from "../../commonComponents/Pagination/NewPagination";
import DraftsList from "./DraftsList";
import CompletedList from "./CompletedList";

/* ---------------- Styled Table ---------------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#2E3646",
    color: "#fff",
    fontWeight: 600,
    fontSize: "14px",
    padding: "8px 12px",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
    color: "#000",
    padding: "10px 12px",
    whiteSpace: "nowrap",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(odd)": { backgroundColor: "#f5f5f5" },
  "&:nth-of-type(even)": { backgroundColor: "#fff" },
  "& td": { borderBottom: "none" },
}));

/* ---------------- Component ---------------- */

const AssessmentList = () => {
  const navigate = useNavigate();
  const [batches, setBatches] = useState([]);
  const [drafts, setDrafts] = useState([]); // Added state for drafts
  const [completed, setCompleted] = useState([]); // Added state for completed
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("batches");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  // Unified fetch function to ensure all counts are fresh
  const fetchAllData = useCallback(() => {
    setLoading(true);
    
    // 1. Fetch Batches
    GetAPI("/tutor/assessments/batches", (res) => {
      if (res?.success) setBatches(res.data || []);
    });

    // 2. Fetch Drafts (Source for orange badge)
    GetAPI("/tutor/assessments/drafts", (res) => {
      if (res?.success) setDrafts(res.data || []);
    });

    // 3. Fetch Completed (Source for green badge)
    GetAPI("/tutor/assessments/completed", (res) => {
      setLoading(false);
      if (res?.success) setCompleted(res.data || []);
    });
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Counts are now derived directly from the lengths of the specific arrays
  const draftCount = drafts.length;
  const completedCount = completed.length;

  /* ---------------- Tab Filtering (only for Batches tab) ---------------- */
  const filteredBatches = useMemo(() => {
    let tempBatches = batches;

    if (search) {
      tempBatches = tempBatches.filter(
        (batch) =>
          batch.batch_name?.toLowerCase().includes(search.toLowerCase()) ||
          batch.batch_level_name?.toLowerCase().includes(search.toLowerCase()) ||
          batch.tutor_name?.toLowerCase().includes(search.toLowerCase())
      );
    }

    return tempBatches;
  }, [batches, search]);

  const totalPages = Math.ceil(filteredBatches.length / rowsPerPage);
  const paginatedBatches = filteredBatches.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  if (loading) {
    return (
      <Box p={4} display="flex" justifyContent="center">
        <CircularProgress sx={{ color: "#F97316" }} />
      </Box>
    );
  }

  return (
    <>
      <HeaderPart title="Assessments" />

      {/* Tabs */}
      <Box px={3} pt={2}>
        <Tabs
          value={activeTab}
          onChange={(e, val) => {
            setActiveTab(val);
            setCurrentPage(1);
            setSearch("");
          }}
          sx={{
            "& .MuiTabs-indicator": { backgroundColor: "#F97316" },
            "& .MuiTab-root": {
              fontWeight: 600,
              textTransform: "none",
              fontSize: 14,
            },
            "& .Mui-selected": { color: "#F97316 !important" },
          }}
        >
          <Tab label="All Batches" value="batches" />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                Drafts
                {draftCount > 0 && (
                  <Box
                    sx={{
                      bgcolor: "#FFF7ED",
                      color: "#EA580C",
                      border: "1px solid #FDBA74",
                      borderRadius: "10px",
                      px: 1,
                      py: 0.1,
                      fontSize: 11,
                      fontWeight: 700,
                      lineHeight: 1.6,
                    }}
                  >
                    {draftCount}
                  </Box>
                )}
              </Box>
            }
            value="drafts"
          />
          <Tab
            label={
              <Box display="flex" alignItems="center" gap={1}>
                Completed
                {completedCount > 0 && (
                  <Box
                    sx={{
                      bgcolor: "#F0FDF4",
                      color: "#16A34A",
                      border: "1px solid #86EFAC",
                      borderRadius: "10px",
                      px: 1,
                      py: 0.1,
                      fontSize: 11,
                      fontWeight: 700,
                      lineHeight: 1.6,
                    }}
                  >
                    {completedCount}
                  </Box>
                )}
              </Box>
            }
            value="completed"
          />
        </Tabs>
      </Box>

      {/* Search Box — only show for Batches tab */}
      {activeTab === "batches" && (
        <Box px={3} py={2}>
          <TextField
            size="small"
            placeholder="Search batches, level, or tutor"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            sx={{ backgroundColor: "#fff", borderRadius: "10px", width: 300 }}
          />
        </Box>
      )}

      <Box px={3} pb={3} pt={activeTab !== "batches" ? 2 : 0}>
        {/* ─── Batches Tab ─── */}
        {activeTab === "batches" && (
          <>
            <TableContainer
              component={Paper}
              sx={{ borderRadius: "10px" }}
            >
              <Table>
                <TableHead>
                  <TableRow>
                    <StyledTableCell>Batch Name</StyledTableCell>
                    <StyledTableCell>Level</StyledTableCell>
                    <StyledTableCell>Tutor</StyledTableCell>
                    <StyledTableCell>Student Count</StyledTableCell>
                    <StyledTableCell>Action</StyledTableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedBatches.length > 0 ? (
                    paginatedBatches.map((batch) => (
                      <StyledTableRow key={batch.id}>
                        <StyledTableCell>{batch.batch_name}</StyledTableCell>
                        <StyledTableCell>
                          {batch.batch_level_name}
                        </StyledTableCell>
                        <StyledTableCell>{batch.tutor_name}</StyledTableCell>
                        <StyledTableCell>
                          {batch.students.length}
                        </StyledTableCell>
                        <StyledTableCell>
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              backgroundColor: "#F97316",
                              fontSize: "12px",
                              textTransform: "none",
                              borderRadius: "20px",
                              px: 2,
                              "&:hover": { backgroundColor: "#EA580C" },
                            }}
                            onClick={() =>
                              navigate("/add-assessments", {
                                state: { batch },
                              })
                            }
                          >
                            Add Assessment
                          </Button>
                        </StyledTableCell>
                      </StyledTableRow>
                    ))
                  ) : (
                    <TableRow>
                      <StyledTableCell colSpan={5} align="center">
                        No batches found
                      </StyledTableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {totalPages > 1 && (
              <Box mt={3}>
                <NewPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalEntries={filteredBatches.length}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              </Box>
            )}
          </>
        )}

        {/* ─── Drafts Tab ─── */}
        {activeTab === "drafts" && <DraftsList drafts={drafts} />}

        {/* ─── Completed Tab ─── */}
        {activeTab === "completed" && <CompletedList list={completed} />}
      </Box>

      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default AssessmentList;