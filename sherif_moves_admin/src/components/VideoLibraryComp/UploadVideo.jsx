import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  IconButton,
  CircularProgress,
} from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import UploadPhotoModal from "../../commonComponents/popupmodals/UploadPhotoModal";
import { PostAPI } from "../../ApiServices/ApiServices";

/* -------- Common TextField Styles -------- */
const textFieldStyles = {
  "& .MuiOutlinedInput-root": {
    "& fieldset": { borderColor: "#d1d5db" },
    "&:hover fieldset": { borderColor: "#F97316" },
    "&.Mui-focused fieldset": { borderColor: "#F97316", borderWidth: "1px" },
  },
};

const UploadVideo = () => {
  const navigate = useNavigate();

  // State for Form Data
  const [formData, setFormData] = useState({
    video_title: "",
    video_url: "",
    description: "",
    duration: "",
  });

  const [loading, setLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  // Handle Text Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailClick = () => {
    setShowUploadModal(true);
  };

  const handleFileSelect = (file) => {
    setThumbnailFile(file);
    setShowUploadModal(false);
  };

  // API Submission
  const handleSubmit = async () => {
    // Validation
    if (!formData.video_title || !formData.video_url || !formData.duration) {
      toast.warn("Please fill in all required fields (*)");
      return;
    }

    if (!thumbnailFile) {
      toast.warn("Please upload a thumbnail image");
      return;
    }

    setLoading(true);

    try {
      // Create FormData object for multipart/form-data
      const data = new FormData();
      data.append("video_title", formData.video_title);
      data.append("video_url", formData.video_url);
      data.append("description", formData.description);
      data.append("duration", formData.duration);
      data.append("thumbnail", thumbnailFile);

      const response = await PostAPI({
        url: "/admin/video-library",
        data: data,
        // The PostAPI utility usually handles headers, 
        // but FormData needs multipart/form-data which browser sets automatically
      });

      if (response.success) {
        toast.success("Video uploaded successfully!");
        setTimeout(() => {
          navigate(-1);
        }, 1500);
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error?.message || "Failed to upload video");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart title="Upload Video" />

      {/* Breadcrumb */}
      <Box mt={1} px={3} display="flex" alignItems="center" gap={1}>
        <IconButton size="small" onClick={() => navigate(-1)}>
          <ArrowBackIosNewIcon fontSize="small" />
        </IconButton>
        <Typography fontSize="14px" color="#777">
          Video Library <span style={{ margin: "0 6px" }}>/</span>
          <b style={{ color: "#F97316" }}>Upload Video</b>
        </Typography>
      </Box>

      {/* Form Card */}
      <Paper sx={{ mx: 3, p: 3, mt: 3, borderRadius: "12px", bgcolor: "background.paper" }}>
        {/* First Row */}
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 3, mb: 3 }}>
          {/* Video Title */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Video Title<span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              name="video_title"
              value={formData.video_title}
              onChange={handleInputChange}
              placeholder="Enter here"
              sx={textFieldStyles}
            />
          </Box>

          {/* Thumbnail */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Thumbnail<span style={{ color: "red" }}>*</span>
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<CloudUploadOutlinedIcon />}
              onClick={handleThumbnailClick}
              sx={{
                height: "40px",
                borderColor: thumbnailFile ? "#10B981" : "#F97316",
                color: thumbnailFile ? "#10B981" : "#F97316",
                textTransform: "none",
                borderRadius: "8px",
                "&:hover": { borderColor: "#F97316", backgroundColor: "#FFF3E8" },
              }}
            >
              {thumbnailFile ? thumbnailFile.name : "Upload Image"}
            </Button>
          </Box>

          {/* Video URL */}
          <Box sx={{ flex: 1 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Video URL<span style={{ color: "red" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              name="video_url"
              value={formData.video_url}
              onChange={handleInputChange}
              placeholder="Enter Video URL here"
              sx={textFieldStyles}
            />
          </Box>
        </Box>

        {/* Second Row */}
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 3, mb: 4 }}>
          {/* Description */}
          <Box sx={{ flex: 2 }}>
            <Typography fontSize="14px" fontWeight={600} mb={0.5}>
              Description
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter here"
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
              name="duration"
              value={formData.duration}
              onChange={handleInputChange}
              placeholder="e.g. 05:30"
              sx={textFieldStyles}
            />
          </Box>
        </Box>

        {/* Footer Buttons */}
        <Box display="flex" justifyContent="flex-end" gap={2}>
          <Button
            variant="outlined"
            onClick={() => navigate(-1)}
            disabled={loading}
            sx={{
              borderColor: "#ef4444",
              color: "#ef4444",
              textTransform: "none",
              borderRadius: "20px",
              px: 4,
              "&:hover": { borderColor: "#dc2626", backgroundColor: "#fef2f2" },
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={loading}
            sx={{
              backgroundColor: "#F97316",
              textTransform: "none",
              borderRadius: "20px",
              px: 5,
              minWidth: "120px",
              "&:hover": { backgroundColor: "#E65C00" },
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : "Submit"}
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

export default UploadVideo;