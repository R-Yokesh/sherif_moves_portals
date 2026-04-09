import React, { useState } from "react";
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
import UploadPhotoModal from "../../commonComponents/popupmodals/UploadPhotoModal";

/* ---------------- MOCK DATA ---------------- */
const initialVideoData = {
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

const EditUploadVideo = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialVideoData);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const handleChange = (field) => (event) => {
    setFormData({ ...formData, [field]: event.target.value });
  };

  const handleThumbnailClick = () => {
    setShowUploadModal(true);
  };

  const handleFileSelect = (file) => {
    if (file) {
      setFormData({ ...formData, thumbnailName: file.name });
      // Optional: store the actual File if you need to upload it later
      // setFormData({ ...formData, thumbnailFile: file, thumbnailName: file.name });
      console.log("Selected thumbnail file:", file);
    }
  };

  const handleSave = () => {
    console.log("Saved Data:", formData);
    // → Here you would normally send formData to your backend (with thumbnailFile if stored)
  };

  return (
    <Box>
      {/* Header */}
      <HeaderPart title="Edit Upload Video" />

      {/* Breadcrumb */}
      <Box mt={1} display="flex" alignItems="center" gap={1}>
        <IconButton size="small" onClick={() => navigate(-1)}>
          <ArrowBackIosNewIcon fontSize="small" />
        </IconButton>
        <Typography fontSize="14px" color="#777">
          Video Library <span style={{ margin: "0 6px" }}>/</span>
          <b style={{ color: "#F97316" }}>Edit Upload Video</b>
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
              value={formData.title}
              onChange={handleChange("title")}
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
                color: "#F97316",           // ← made consistent with UploadVideo
                textTransform: "none",
                borderRadius: "8px",
                "&:hover": {
                  borderColor: "#F97316",
                  backgroundColor: "#FFF3E8",
                },
              }}
            >
              {formData.thumbnailName || "Upload Image"}
            </Button>
          </Box>

          {/* Video URL */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Video<span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              value={formData.videoUrl}
              onChange={handleChange("videoUrl")}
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
            mb: 4,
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
              value={formData.description}
              onChange={handleChange("description")}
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
              value={formData.duration}
              onChange={handleChange("duration")}
              sx={textFieldStyles}
            />
          </Box>
        </Box>

        {/* Footer Buttons */}
        <Box display="flex" justifyContent="flex-end" gap={2}>
          <Button
            variant="outlined"
            onClick={() => navigate(-1)}
            sx={{
              borderColor: "#ef4444",
              color: "#ef4444",
              textTransform: "none",
              borderRadius: "20px",
              px: 4,
              "&:hover": {
                borderColor: "#dc2626",
                backgroundColor: "#fef2f2",
                color: "#dc2626",
              },
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSave}
            sx={{
              backgroundColor: "#F97316",
              textTransform: "none",
              borderRadius: "20px",
              px: 4,
              "&:hover": {
                backgroundColor: "#E65C00",
              },
            }}
          >
            Save
          </Button>
        </Box>
      </Paper>

      {/* Upload Photo Modal */}
      {showUploadModal && (
        <UploadPhotoModal
          accept="image/*"
          onClose={() => setShowUploadModal(false)}
          onFileSelect={handleFileSelect}
        />
      )}
    </Box>
  );
};

export default EditUploadVideo;