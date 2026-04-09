import React, { useRef } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  IconButton,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { useNavigate } from "react-router-dom";

import HeaderPart from "../../commonComponents/Header/HeaderPart";

/* ---------------- MOCK DATA ---------------- */
const mockVideoData = {
  title: "Introduction to React Hooks",
  thumbnailName: "react-hooks-thumbnail.jpg",
  videoUrl: "https://www.youtube.com/watch?v=dGcsHMXbSOA",
  description:
    "In this video, we cover the basics of React Hooks including useState, useEffect, and custom hooks. Perfect for beginners transitioning from class components.",
  duration: "12:45 mins",
};

/* -------- Common TextField Styles -------- */
const textFieldStyles = {
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "#d1d5db",
    },
    "&:hover fieldset": {
      borderColor: "#F97316",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#F97316",
      borderWidth: "1px",
    },
  },
};

const ViewUploadVideo = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const handleThumbnailClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = null; // allow same file reselect
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log("Selected thumbnail:", file.name);
    }
  };

  return (
    <Box>
      {/* Header */}
      <HeaderPart title="Upload Video" />

      {/* Breadcrumb */}
      <Box mt={1} display="flex" alignItems="center" gap={1}>
        <IconButton size="small" onClick={() => navigate(-1)}>
          <ArrowBackIosNewIcon fontSize="small" />
        </IconButton>
        <Typography fontSize="14px" color="#777">
          Video Library <span style={{ margin: "0 6px" }}>/</span>
          <b style={{ color: "#F97316" }}>View Upload Video</b>
        </Typography>
      </Box>

      {/* Form Card */}
      <Paper
        sx={{
          mx: 3,
          p: 3,
          mt: 3,
          borderRadius: "12px",
          bgcolor: "background.paper",
        }}
      >
        {/* First Row */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            mb: 3,
          }}
        >
          {/* Video Title */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Video Title<span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={mockVideoData.title}
              InputProps={{ readOnly: true }}
              sx={textFieldStyles}
            />
          </Box>

          {/* Thumbnail */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Thumbnail
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<CloudUploadOutlinedIcon />}
              onClick={handleThumbnailClick}
              sx={{
                height: "40px",
                borderColor: "#F97316",
                color: "#555",
                textTransform: "none",
                borderRadius: "8px",
                "&:hover": {
                  backgroundColor: "#FFF3E8",
                  borderColor: "#F97316",
                },
              }}
            >
              {mockVideoData.thumbnailName}
            </Button>

            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
          </Box>

          {/* Video URL */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Video<span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={mockVideoData.videoUrl}
              InputProps={{ readOnly: true }}
              sx={textFieldStyles}
            />
          </Box>
        </Box>

        {/* Second Row */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
          }}
        >
          {/* Description */}
          <Box sx={{ flex: 2 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Description
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              value={mockVideoData.description}
              InputProps={{ readOnly: true }}
              sx={textFieldStyles}
            />
          </Box>

          {/* Duration */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Duration<span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={mockVideoData.duration}
              InputProps={{ readOnly: true }}
              sx={textFieldStyles}
            />
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default ViewUploadVideo;
