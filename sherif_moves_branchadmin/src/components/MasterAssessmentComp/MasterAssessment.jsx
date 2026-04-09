import React, { useState, useMemo, useEffect } from 'react';
import {
  Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, IconButton, TextField, Typography, CircularProgress, MenuItem
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditNoteIcon from '@mui/icons-material/EditNote';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import HeaderPart from '../../commonComponents/Header/HeaderPart';
import DeleteAssessment from '../../commonComponents/popupmodals/DeleteAssessment';
import { GetAPI, DeleteAPI } from '../../ApiServices/ApiServices';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import NewPagination from '../../commonComponents/PaginationComp/NewPagination';

/* ---------------- Styled Components ---------------- */

const HeaderCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: '#ffe4c4', 
    color: '#1f2937',
    fontWeight: 600,
    fontSize: '14px',
    borderBottom: 'none',
  },
}));

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.body}`]: {
    fontSize: '14px',
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  '&:nth-of-type(even)': { backgroundColor: '#f9fafb' },
  '&:last-child td, &:last-child th': { border: 0 },
}));

/* ---------------- Main Component ---------------- */

const AssessmentTable = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(5); // Default to 5
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  /* ---------------- Fetch Data ---------------- */
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await GetAPI('/branches/assessments');
      
      if (res && res.success && Array.isArray(res.data)) {
        // Sort: Latest on Top (Descending ID)
        const sortedData = res.data.sort((a, b) => b.assessment_id - a.assessment_id);

        const formatted = sortedData.map(item => ({
          id: item.assessment_id,
          title: item.title,
          level: item.level,
          description: item.description,
          no_of_questions: item.no_of_questions,
        }));
        setData(formatted);
      } else {
        setData([]);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error('Failed to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ---------------- Delete Logic ---------------- */
  const handleDelete = async () => {
    if (!selectedAssessment?.id) return;
    try {
      const res = await DeleteAPI({ url: `/admin/assessments/${selectedAssessment.id}` });
      if (res.success) {
        toast.success('Assessment deleted successfully');
        setData((prev) => prev.filter(item => item.id !== selectedAssessment.id));
      }
    } catch (error) {
      toast.error('Error deleting assessment');
    } finally {
      setDeleteOpen(false);
    }
  };

  /* ---------------- Search & Filter Logic ---------------- */
  const filteredRows = useMemo(() => {
    return data.filter(row =>
      row.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, data]);

  /* ---------------- Pagination Calculations ---------------- */
  const totalEntries = filteredRows.length;
  const totalPages = Math.ceil(totalEntries / rowsPerPage);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, currentPage, rowsPerPage]);

  return (
    <Box>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart title="Assessment Master" />

      <Box p={4}>
        {/* Search & Add Button */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} gap={2}>
          <TextField
            variant="outlined"
            size="small"
            placeholder="Search Assessment"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            sx={{ width: 280, backgroundColor: '#fff', '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
          />
          {/* <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ backgroundColor: '#F97316', textTransform: 'none', borderRadius: '50px', fontWeight: 600, px: 3, '&:hover': { backgroundColor: '#EA580C' } }}
            onClick={() => navigate('/assessments/add-assessments')}
          >
            Add Assessment
          </Button> */}
        </Box>

        {/* Table Container */}
        <TableContainer component={Paper} sx={{ borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: 'none' }}>
          <Table>
            <TableHead>
              <TableRow>
                <HeaderCell>Assessment Title</HeaderCell>
                <HeaderCell>Description</HeaderCell>
                <HeaderCell>Level</HeaderCell>
                <HeaderCell>No. of Questions</HeaderCell>
                <HeaderCell align="center">Action</HeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={30} sx={{ color: '#F97316' }} />
                  </TableCell>
                </TableRow>
              ) : paginatedRows.length > 0 ? (
                paginatedRows.map(row => (
                  <StyledTableRow key={row.id}>
                    <StyledTableCell sx={{ fontWeight: 500 }}>{row.title}</StyledTableCell>
                    <StyledTableCell sx={{ color: '#4B5563', minWidth: 250, whiteSpace: 'normal', wordBreak: 'break-word' }}>{row.description}</StyledTableCell>
                    <StyledTableCell sx={{ color: '#4B5563' }}>{row.level}</StyledTableCell>
                    <StyledTableCell sx={{ color: '#6B7280' }}>{row.no_of_questions}</StyledTableCell>
                    <StyledTableCell align="center">
                      <IconButton size="small" onClick={() => navigate(`/assessments/view-assessment/${row.id}`)}>
                        <VisibilityOutlinedIcon fontSize="small" sx={{ color: '#9CA3AF' }} />
                      </IconButton>
                      {/* <IconButton size="small" onClick={() => navigate(`/assessments/edit-assessments/${row.id}`)}>
                        <EditNoteIcon fontSize="small" sx={{ color: '#F97316' }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => {
                        setSelectedAssessment(row);
                        setDeleteOpen(true);
                      }}>
                        <DeleteOutlineOutlinedIcon fontSize="small" sx={{ color: '#EF4444' }} />
                      </IconButton> */}
                    </StyledTableCell>
                  </StyledTableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 5, color: '#9CA3AF' }}>
                    No assessments available.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* --- PROPER PAGINATION FOOTER --- */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mt={3}
          px={1}
        >
          {/* Entries Selector */}
          <Box display="flex" alignItems="center" gap={1}>
            <Typography sx={{ fontSize: '14px', color: '#6B7280' }}>Entries</Typography>
            <TextField
              select
              size="small"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              sx={{ 
                width: '70px',
                '& .MuiOutlinedInput-input': { py: 0.7, fontSize: '14px', fontWeight: 600 } 
              }}
            >
              {[5, 10, 15, 20].map((option) => (
                <MenuItem key={option} value={option}>
                  {String(option).padStart(2, '0')}
                </MenuItem>
              ))}
            </TextField>
            <Typography sx={{ fontSize: '14px', color: '#6B7280' }}>
              of {totalEntries}
            </Typography>
          </Box>

          {/* Numeric Navigation */}
          {totalPages > 1 && (
            <NewPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalEntries={totalEntries}
              entriesPerPage={rowsPerPage}
              onPageChange={(page) => setCurrentPage(page)}
            />
          )}
        </Box>

        {/* Delete Confirmation Modal */}
        <DeleteAssessment
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          onSubmit={handleDelete}
          userName={selectedAssessment?.title}
        />
      </Box>
    </Box>
  );
};

export default AssessmentTable;