import React, { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; // Required for styling
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Select,
  MenuItem,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

// Icons
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit"; // Requested
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SlideshowIcon from '@mui/icons-material/Slideshow'; // Requested
import SearchIcon from "@mui/icons-material/Search";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

/* ---------- Styled Components ---------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#FFD9B0", // Peach Header
    color: "#000",
    fontWeight: 600,
    fontSize: "14px",
    border: "none",
    whiteSpace: "nowrap",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "14px",
    color: "#333",
    padding: "10px 16px",
    borderBottom: "1px solid #f0f0f0",
  },
}));

const StyledTableRow = styled(TableRow)(() => ({
  "&:nth-of-type(even)": {
    backgroundColor: "#fafafa",
  },
}));

// MUI Input Style Wrapper for React-Datepicker
const CustomInput = React.forwardRef(({ value, onClick, placeholder, isTime }, ref) => (
  <TextField
    size="small"
    fullWidth
    value={value}
    onClick={onClick}
    placeholder={placeholder}
    ref={ref}
    sx={{ 
      '& .MuiOutlinedInput-root': { borderRadius: '8px', height: '40px' } 
    }}
    InputProps={{
      endAdornment: isTime ? (
        <InputAdornment position="end">
          <AccessTimeIcon sx={{ fontSize: 18, color: "#999" }} />
        </InputAdornment>
      ) : null,
    }}
  />
));

/* ---------- Main Component ---------- */

const CreateSession = () => {
  const [sessions] = useState([
    { id: 1, date: new Date("2026-01-20"), start: "13:00", end: "15:00", chapter: "Mobility", mode: "Recorded", tutor: "Tutor A" },
    { id: 2, date: new Date("2026-01-21"), start: "13:00", end: "15:00", chapter: "Mobility", mode: "Offline", tutor: "Tutor A" },
    { id: 3, date: new Date("2026-01-23"), start: "13:00", end: "15:00", chapter: "Mobility", mode: "Recorded", tutor: "Tutor A" },
    { id: 4, date: new Date("2026-01-24"), start: "13:00", end: "15:00", chapter: "Mobility", mode: "Offline", tutor: "Tutor A" },
  ]);

  const batchInfo = [
    { label: "Batch Name", value: "Batch A" },
    { label: "Level", value: "Beginner" },
    { label: "Frequency", value: "Weekly" },
    { label: "Type", value: "Online" },
    { label: "Start Date", value: "27/11/2025" },
    { label: "End Date", value: "08/12/2025" },
  ];

  return (
    <Box>
        <HeaderPart title="" />
    <Box sx={{ p: 3, backgroundColor: "#fff", minHeight: "100vh" }}>
      {/* Navigation */}
      <Box display="flex" alignItems="center" mb={2}>
        <IconButton size="small" sx={{ mr: 1, border: '1px solid #ddd' }}>
          <ArrowBackIosNewIcon sx={{ fontSize: 12 }} />
        </IconButton>
        <Breadcrumbs sx={{ fontSize: "14px" }}>
          <Link underline="hover" color="inherit" href="#">Batches</Link>
          <Typography color="text.primary" sx={{ fontWeight: 600 }}>Create Session</Typography>
        </Breadcrumbs>
      </Box>

      <Typography variant="h5" sx={{ color: "#F97316", fontWeight: 700, mb: 3 }}>
        Create Session
      </Typography>

      {/* Batch Details - Using Flex Layout for tight spacing */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: "12px", borderColor: "#E5E7EB" }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="nowrap" gap={4}>
          {batchInfo.map((item, idx) => (
            <Box key={idx}>
              <Typography sx={{ fontSize: "13px", fontWeight: 700, color: "#333" }}>{item.label}</Typography>
              <Typography sx={{ fontSize: "14px", color: "#666" }}>{item.value}</Typography>
            </Box>
          ))}
        </Box>
      </Paper>

      {/* Add Session Button */}
      <Box display="flex" justifyContent="flex-end" mb={2}>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          sx={{
            color: "#F97316",
            borderColor: "#F97316",
            textTransform: "none",
            borderRadius: "8px",
            fontWeight: 600,
            "&:hover": { borderColor: "#d96514" },
          }}
        >
          Add Session
        </Button>
      </Box>

      {/* Table Container with Horizontal Scroll */}
      <TableContainer component={Paper} sx={{ boxShadow: "none", border: "1px solid #E5E7EB", borderRadius: "12px", overflowX: "auto" }}>
        <Table sx={{ minWidth: 1100 }}> {/* Ensures table has enough width to not squash inputs */}
          <TableHead>
            <TableRow>
              <StyledTableCell sx={{ width: '160px' }}>Date</StyledTableCell>
              <StyledTableCell sx={{ width: '140px' }}>Start Time</StyledTableCell>
              <StyledTableCell sx={{ width: '140px' }}>End Time</StyledTableCell>
              <StyledTableCell sx={{ width: '160px' }}>Chapter</StyledTableCell>
              <StyledTableCell sx={{ width: '140px' }}>Mode</StyledTableCell>
              <StyledTableCell sx={{ width: '180px' }}>Assign Tutor</StyledTableCell>
              <StyledTableCell align="center">Action</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sessions.map((row) => (
              <StyledTableRow key={row.id}>
                <StyledTableCell>{row.date.toLocaleDateString('en-GB')}</StyledTableCell>
                <StyledTableCell>
                  <DatePicker selected={null} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Time" dateFormat="h:mm aa" customInput={<CustomInput placeholder={row.start} isTime />} />
                </StyledTableCell>
                <StyledTableCell>
                  <DatePicker selected={null} showTimeSelect showTimeSelectOnly timeIntervals={15} timeCaption="Time" dateFormat="h:mm aa" customInput={<CustomInput placeholder={row.end} isTime />} />
                </StyledTableCell>
                <StyledTableCell>
                  <Select size="small" fullWidth value={row.chapter} sx={{ borderRadius: '8px', height: '40px' }}>
                    <MenuItem value="Mobility">Mobility</MenuItem>
                  </Select>
                </StyledTableCell>
                <StyledTableCell>
                  <TextField size="small" fullWidth value={row.mode} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', height: '40px' } }} />
                </StyledTableCell>
                <StyledTableCell>
                  <TextField size="small" fullWidth value={row.tutor} sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', height: '40px' } }} />
                </StyledTableCell>
                <StyledTableCell align="center">
                  <Box display="flex" justifyContent="center" gap={0.5}>
                    <IconButton size="small"><EditIcon sx={{ color: "#F97316" }} /></IconButton>
                    {row.mode === "Recorded" ? (
                      <IconButton size="small"><SlideshowIcon sx={{ color: "#F97316" }} /></IconButton>
                    ) : (
                      <IconButton size="small"><DeleteOutlineIcon sx={{ color: "#333" }} /></IconButton>
                    )}
                  </Box>
                </StyledTableCell>
              </StyledTableRow>
            ))}

            {/* Input Row for New Entry */}
            <TableRow>
              <StyledTableCell>
                <DatePicker dateFormat="dd/MM/yyyy" customInput={<CustomInput placeholder="Enter Date" />} />
              </StyledTableCell>
              <StyledTableCell>
                <DatePicker showTimeSelect showTimeSelectOnly timeIntervals={15} dateFormat="h:mm aa" customInput={<CustomInput placeholder="Select Time" isTime />} />
              </StyledTableCell>
              <StyledTableCell>
                <DatePicker showTimeSelect showTimeSelectOnly timeIntervals={15} dateFormat="h:mm aa" customInput={<CustomInput placeholder="Select Time" isTime />} />
              </StyledTableCell>
              <StyledTableCell>
                <Select size="small" fullWidth displayEmpty value="" sx={{ borderRadius: '8px', height: '40px' }} renderValue={() => <span style={{ color: '#999' }}>Select Session</span>}>
                  <MenuItem value="Mobility">Mobility</MenuItem>
                </Select>
              </StyledTableCell>
              <StyledTableCell>
                <Select size="small" fullWidth displayEmpty value="" sx={{ borderRadius: '8px', height: '40px' }} renderValue={() => <span style={{ color: '#999' }}>Select Mode</span>}>
                  <MenuItem value="Online">Online</MenuItem>
                </Select>
              </StyledTableCell>
              <StyledTableCell>
                <TextField size="small" fullWidth placeholder="Select Tutor" 
                  InputProps={{ startAdornment: <SearchIcon sx={{ color: '#999', fontSize: 18, mr: 1 }} /> }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px', height: '40px' } }} 
                />
              </StyledTableCell>
              <StyledTableCell align="center">
                <Box display="flex" justifyContent="center" gap={0.5}>
                   <IconButton size="small"><EditIcon sx={{ color: "#F97316" }} /></IconButton>
                   <IconButton size="small"><DeleteOutlineIcon /></IconButton>
                </Box>
              </StyledTableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {/* Decorative Progress/Scroll Bar */}
      {/* <Box sx={{ mt: 2, height: '6px', width: '100%', backgroundColor: '#FFEBD6', borderRadius: '4px', overflow: 'hidden' }}>
        <Box sx={{ height: '100%', width: '45%', backgroundColor: '#F97316' }} />
      </Box> */}

      {/* Action Buttons - Right End */}
      <Box display="flex" justifyContent="flex-end" gap={2} mt={6}>
        <Button 
          variant="outlined" 
          sx={{ 
            color: "#FF3B30", borderColor: "#FF3B30", width: 140, borderRadius: '25px', textTransform: 'none', fontWeight: 600,
            "&:hover": { borderColor: "#cc2f26", backgroundColor: "rgba(255, 59, 48, 0.04)" } 
          }}
        >
          Cancel
        </Button>
        <Button 
          variant="contained" 
          sx={{ 
            backgroundColor: "#F97316", width: 140, borderRadius: '25px', textTransform: 'none', fontWeight: 600,
            "&:hover": { backgroundColor: "#d96514" } 
          }}
        >
          Save
        </Button>
      </Box>
    </Box>
    </Box>
  );
};

export default CreateSession;