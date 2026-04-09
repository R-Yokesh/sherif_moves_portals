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
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AddIcon from "@mui/icons-material/Add";

import { BsPersonCheck, BsPersonX } from "react-icons/bs";

import branchIcon from "../../assets/images/BranchIcon.svg";
import adminIcon from "../../assets/images/BAdminIcon.svg";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

import EnableBranchModal from "../../commonComponents/popupmodals/EnableBranchModal";
import DisableBranchModal from "../../commonComponents/popupmodals/DisableBranchModal";
import EnableUserModal from "../../commonComponents/popupmodals/EnableUserModal";
import DisableUserModal from "../../commonComponents/popupmodals/DisableUserModal";

import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";

import { GetAPI } from "../../ApiServices/ApiServices";

/* ---------------- Styled Table ---------------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#FFD9B0",
    fontWeight: 600,
    fontSize: "14px",
    padding: "12px 16px",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "14px",
    padding: "10px 16px",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(even)": { backgroundColor: "#fcfcfc" },
}));

/* ================================================== */

const BranchAdminList = () => {
  const navigate = useNavigate();

  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  const [branchData, setBranchData] = useState([]);
  const [adminData, setAdminData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  // Modal States
  const [selectedRow, setSelectedRow] = useState(null);
  const [openEnableBranch, setOpenEnableBranch] = useState(false);
  const [openDisableBranch, setOpenDisableBranch] = useState(false);
  const [openEnableUser, setOpenEnableUser] = useState(false);
  const [openDisableUser, setOpenDisableUser] = useState(false);

  /* ---------------- Headers ---------------- */
  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  /* ---------------- Fetch Branch ---------------- */
  const fetchBranches = async () => {
    try {
      setLoading(true);
      const response = await GetAPI("/branches", headers);

      const formatted = response.map((item) => ({
        id: item.branch_id,
        name: item.branch_name,
        location: item.location,
        status: item.is_active === 1 ? "Active" : "Deactivated",
      }));

      setBranchData(formatted);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Fetch Admin ---------------- */
  const fetchAdmins = async () => {
    try {
      setLoading(true);

      const response = await GetAPI("/admin/branch-admins/all", headers);

      // response = { success, count, data }

      const formatted = response?.data?.map((item) => ({
        id: item.id,
        name: item.full_name,
        branch: item.branch_name || "--",
        role: item.role_name || "--",
        email: item.email,
        status: item.is_active === 1 ? "Active" : "Deactivated",
      }));

      setAdminData(formatted || []);
    } catch (err) {
      console.error("Error fetching admins:", err);
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- Tab Change API Call ---------------- */
  useEffect(() => {
    setCurrentPage(1);
    if (tabValue === 0) {
      fetchBranches();
    } else {
      fetchAdmins();
    }
  }, [tabValue]);

  /* ---------------- Filtering ---------------- */
  const activeRows = tabValue === 0 ? branchData : adminData;

  const filteredRows = useMemo(() => {
    return activeRows.filter((row) =>
      Object.values(row)
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm, activeRows]);

  /* ---------------- Pagination Logic ---------------- */
  const totalPages = Math.ceil(filteredRows.length / entriesPerPage);

  const paginatedRows = filteredRows.slice(
    (currentPage - 1) * entriesPerPage,
    currentPage * entriesPerPage,
  );

  /* ---------------- Status Cell ---------------- */
  const StatusCell = ({ status }) => {
    const isDeactivated = status === "Deactivated";
    return (
      <StyledTableCell
        sx={{
          color: isDeactivated ? "#FF2525 !important" : "#008020 !important",
          fontWeight: 600,
        }}
      >
        {status}
      </StyledTableCell>
    );
  };

  /* ---------------- Action Click ---------------- */
  const handleActionClick = (row) => {
    setSelectedRow(row);
    const isActive = row.status === "Active";

    if (tabValue === 0) {
      isActive ? setOpenDisableBranch(true) : setOpenEnableBranch(true);
    } else {
      isActive ? setOpenDisableUser(true) : setOpenEnableUser(true);
    }
  };

  const handleConfirmAction = () => {
    console.log("Confirmed for:", selectedRow);

    setOpenEnableBranch(false);
    setOpenDisableBranch(false);
    setOpenEnableUser(false);
    setOpenDisableUser(false);
  };

  /* ================================================== */

  return (
    <Box>
      <HeaderPart title="Branch" />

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
                setSearchTerm("");
              }}
              sx={{
                minHeight: 40,
                "& .MuiTabs-indicator": {
                  backgroundColor: "#F97316",
                  height: 3,
                },
              }}
            >
              <Tab
                icon={<img src={branchIcon} alt="" width={16} />}
                iconPosition="start"
                label="Branches"
                sx={{
                  minHeight: 40,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "#6B7280",
                  "&.Mui-selected": {
                    color: "#F97316",
                  },
                }}
              />

              <Tab
                icon={<img src={adminIcon} alt="" width={16} />}
                iconPosition="start"
                label="Branch Admin"
                sx={{
                  minHeight: 40,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "#6B7280",
                  "&.Mui-selected": {
                    color: "#F97316",
                  },
                }}
              />
            </Tabs>
          </Box>

          <Box p={2}>
            {/* Search + Add */}
            <Box display="flex" justifyContent="space-between" mb={2}>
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
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    "& fieldset": {
                      borderColor: "#E5E7EB",
                    },
                    "&:hover fieldset": {
                      borderColor: "#F97316",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#F97316",
                    },
                  },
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
                startIcon={<AddIcon />}
                onClick={() => {
                  if (tabValue === 0) {
                    // If on Branches tab, go to Create Branch page
                    navigate("/create-branch");
                  } else {
                    // If on Branch Admin tab, go to Create Admin page
                    navigate("/create-branch-admin");
                  }
                }}
                sx={{
                  textTransform: "none",
                  borderRadius: "8px",
                  borderColor: "#F97316",
                  color: "#F97316",
                  fontWeight: 600,
                  "&:hover": {
                    borderColor: "#EA580C",
                    backgroundColor: "rgba(249, 115, 22, 0.04)",
                  },
                }}
              >
                {tabValue === 0 ? "Add Branch" : "Add User"}
              </Button>
            </Box>

            {/* Table */}
            <TableContainer sx={{ borderRadius: "8px" }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    {tabValue === 0 ? (
                      <>
                        <StyledTableCell>Branch Name</StyledTableCell>
                        <StyledTableCell>Location</StyledTableCell>
                        <StyledTableCell>Status</StyledTableCell>
                        {/* <StyledTableCell align="center">
                          Actions
                        </StyledTableCell> */}
                      </>
                    ) : (
                      <>
                        <StyledTableCell>Name</StyledTableCell>
                        <StyledTableCell>Branch Name</StyledTableCell>
                        {/* <StyledTableCell>Role</StyledTableCell> */}
                        <StyledTableCell>Email ID</StyledTableCell>
                        <StyledTableCell>Status</StyledTableCell>
                        {/* <StyledTableCell align="center">
                          Actions
                        </StyledTableCell> */}
                      </>
                    )}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {loading ? (
                    <TableRow>
                      <StyledTableCell colSpan={6} align="center">
                        <CircularProgress size={24} />
                      </StyledTableCell>
                    </TableRow>
                  ) : (
                    paginatedRows.map((row) => (
                      <StyledTableRow key={row.id}>
                        {tabValue === 0 ? (
                          <>
                            <StyledTableCell>{row.name}</StyledTableCell>
                            <StyledTableCell>{row.location}</StyledTableCell>
                            <StatusCell status={row.status} />
                          </>
                        ) : (
                          <>
                            <StyledTableCell>{row.name}</StyledTableCell>
                            <StyledTableCell>{row.branch}</StyledTableCell>
                            {/* <StyledTableCell>{row.role}</StyledTableCell> */}
                            <StyledTableCell>{row.email}</StyledTableCell>
                            <StatusCell status={row.status} />
                          </>
                        )}

                        {/* <StyledTableCell align="center">
                          <IconButton size="small">
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleActionClick(row)}
                          >
                            {row.status === "Active" ? (
                              <BsPersonX size={18} color="#FF2525" />
                            ) : (
                              <BsPersonCheck size={18} color="#008020" />
                            )}
                          </IconButton>
                        </StyledTableCell> */}
                      </StyledTableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination Footer */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mt={3}>
              <Box display="flex" alignItems="center" gap={1} sx={{ fontSize: '14px', color: '#6B7280' }}>
                <span>Entries</span>
                <TextField
                  select
                  size="small"
                  value={entriesPerPage}
                  onChange={(e) => {
                    setEntriesPerPage(Number(e.target.value));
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
                <span>of {filteredRows.length}</span>
              </Box>

              {filteredRows.length > 0 && (
                <NewPagination
                  currentPage={currentPage}
                  totalPages={Math.ceil(filteredRows.length / entriesPerPage)}
                  totalEntries={filteredRows.length}
                  entriesPerPage={entriesPerPage}
                  onPageChange={(page) => setCurrentPage(page)}
                />
              )}
            </Box>
          </Box>
        </Paper>
      </Box>

      {/* ================= MODALS RESTORED ================= */}

      <EnableBranchModal
        open={openEnableBranch}
        onClose={() => setOpenEnableBranch(false)}
        onConfirm={handleConfirmAction}
      />
      <DisableBranchModal
        open={openDisableBranch}
        onClose={() => setOpenDisableBranch(false)}
        onConfirm={handleConfirmAction}
      />
      <EnableUserModal
        open={openEnableUser}
        onClose={() => setOpenEnableUser(false)}
        onConfirm={handleConfirmAction}
      />
      <DisableUserModal
        open={openDisableUser}
        onClose={() => setOpenDisableUser(false)}
        onConfirm={handleConfirmAction}
      />
    </Box>
  );
};

export default BranchAdminList;
