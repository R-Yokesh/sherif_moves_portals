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
  Button,
  IconButton,
  TextField,
  InputAdornment,
  CircularProgress,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import SearchIcon from "@mui/icons-material/Search";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";
import VideoDeleteModal from "../../commonComponents/popupmodals/VideoDeleteModal";
import { GetAPI, DeleteAPI } from "../../ApiServices/ApiServices";
import { toast, ToastContainer } from "react-toastify";

/* ---------- Styled Components ---------- */

const StyledTableCell = styled(TableCell)(({ theme }) => ({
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
  "&:last-child td, &:last-child th": {
    border: 0,
  },
}));

/* ---------- Component ---------- */

const VideoLibrary = () => {
  const navigate = useNavigate();
  
  // States
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

  /* ---------- Fetch Data ---------- */
  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      setLoading(true);
      const response = await GetAPI("/branches/video-library");
      if (response?.success) {
        setVideos(response.data || []);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Sort & Filter (LATEST ON TOP) ---------- */
  const filteredRows = useMemo(() => {
    // 1. Sort by ID Descending
    const sorted = [...videos].sort((a, b) => b.id - a.id);

    // 2. Filter by Search
    return sorted.filter((row) =>
      row.video_title?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, videos]);

  /* ---------- Pagination ---------- */
  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  /* ---------- Handlers ---------- */
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleDeleteClick = (id) => {
    setSelectedVideoId(id);
    setDeleteOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const res = await DeleteAPI({ url: `/admin/video-library/${selectedVideoId}` });
      if (res.success) {
        toast.success("Video deleted successfully");
        fetchVideos(); // Refresh list
      }
    } catch (error) {
      toast.error("Failed to delete video");
    } finally {
      setDeleteOpen(false);
    }
  };

  return (
    <Box>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart title="Video Library" />

      {/* Search & Upload */}
      <Box
        padding={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        flexWrap="wrap"
      >
        <TextField
          size="small"
          placeholder="Search by title"
          value={searchTerm}
          onChange={handleSearch}
          sx={{ width: 260, backgroundColor: "#fff", '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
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
          startIcon={<CloudUploadOutlinedIcon />}
          onClick={() => navigate("/upload-video")}
          sx={{
            borderColor: "#F97316",
            color: "#F97316",
            textTransform: "none",
            borderRadius: "50px",
            px: 3,
            fontWeight: 600,
            "&:hover": {
              borderColor: "#EA580C",
              backgroundColor: "#FFF3E8",
            },
          }}
        >
          Upload Video
        </Button> */}
      </Box>

      {/* Table */}
      <TableContainer component={Paper} sx={{ borderRadius: "12px", width: "auto", mx: 2, border: "1px solid #E5E7EB", boxShadow: "none" }}>
        <Table>
          <TableHead>
            <TableRow>
              <StyledTableCell>Video Title</StyledTableCell>
              <StyledTableCell>Duration</StyledTableCell>
              <StyledTableCell>Video URL</StyledTableCell>
              {/* <StyledTableCell align="center">Action</StyledTableCell> */}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 5 }}>
                  <CircularProgress size={30} sx={{ color: "#F97316" }} />
                </TableCell>
              </TableRow>
            ) : paginatedRows.length > 0 ? (
              paginatedRows.map((row) => (
                <StyledTableRow key={row.id}>
                  <StyledTableCell sx={{ fontWeight: 500 }}>
                    {row.video_title}
                  </StyledTableCell>
                  <StyledTableCell>{row.duration || "00:00"}</StyledTableCell>
                  <StyledTableCell>
                    {row.video_url ? (
                      <a href={row.video_url} target="_blank" rel="noopener noreferrer" style={{ color: "#3B82F6", textDecoration: 'none' }}>
                        View Video 
                      </a>
                    ) : (
                      "--"
                    )}
                  </StyledTableCell>
                  {/* <StyledTableCell align="center">
                    <IconButton size="small" onClick={() => navigate(`/view-upload-video/${row.id}`)}>
                      <VisibilityOutlinedIcon fontSize="small" sx={{ color: '#6B7280' }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => navigate(`/edit-upload-video/${row.id}`)}>
                      <EditOutlinedIcon fontSize="small" sx={{ color: '#F97316' }} />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDeleteClick(row.id)}>
                      <DeleteOutlineOutlinedIcon fontSize="small" sx={{ color: "#EF4444" }} />
                    </IconButton>
                  </StyledTableCell> */}
                </StyledTableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3, color: "#6B7280" }}>
                  No videos found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Footer */}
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

      <VideoDeleteModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={confirmDelete}
      />
    </Box>
  );
};

export default VideoLibrary;