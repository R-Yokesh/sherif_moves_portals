import React from "react";
import {
  Popover,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Autocomplete,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";

const students = ["Student A", "Student B", "Student C"];
const batches = ["Batch A", "Batch B", "Batch C"];

const FilterModal = ({
  anchorEl,
  open,
  onClose,
  selectedStudent,
  setSelectedStudent,
  selectedBatch,
  setSelectedBatch,
  onApply,
  onReset,
}) => {
  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      PaperProps={{
        sx: {
          width: "320px",
          borderRadius: "12px",
          padding: "16px",
          boxShadow: "0px 8px 30px rgba(0,0,0,0.2)",
        },
      }}
    >
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography sx={{ fontWeight: 600, color: "#F97316" }}>
          Filter
        </Typography>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon sx={{ color: "#F44336" }} />
        </IconButton>
      </Box>

      <Divider sx={{ my: 1.5 }} />

      {/* Student */}
      <Typography sx={{ fontSize: "13px", fontWeight: 500, mb: 0.5 }}>
        Student
      </Typography>
      <Autocomplete
        size="small"
        options={students}
        value={selectedStudent}
        onChange={(e, value) => setSelectedStudent(value)}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Select Student"
            InputProps={{
              ...params.InputProps,
              startAdornment: <SearchIcon sx={{ fontSize: 18, mr: 1 }} />,
            }}
          />
        )}
      />

      {/* Batch */}
      <Typography sx={{ fontSize: "13px", fontWeight: 500, mt: 2, mb: 0.5 }}>
        Batch
      </Typography>
      <Autocomplete
        size="small"
        options={batches}
        value={selectedBatch}
        onChange={(e, value) => setSelectedBatch(value)}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Select Batch"
            InputProps={{
              ...params.InputProps,
              startAdornment: <SearchIcon sx={{ fontSize: 18, mr: 1 }} />,
            }}
          />
        )}
      />

      {/* Footer Buttons */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mt={2}
      >
        <Button
          variant="outlined"
          onClick={onReset}
          sx={{
            textTransform: "none",
            borderRadius: "8px",
            color: "#F97316",
            borderColor: "#F97316",
            "&:hover": {
              borderColor: "#EA580C",
              backgroundColor: "rgba(249, 115, 22, 0.04)",
            },
          }}
        >
          Reset
        </Button>

        <Button
          variant="contained"
          onClick={onApply}
          sx={{
            backgroundColor: "#F97316",
            textTransform: "none",
            borderRadius: "8px",
            "&:hover": {
              backgroundColor: "#EA580C",
            },
          }}
        >
          Apply
        </Button>
      </Box>
    </Popover>
  );
};

export default FilterModal;
