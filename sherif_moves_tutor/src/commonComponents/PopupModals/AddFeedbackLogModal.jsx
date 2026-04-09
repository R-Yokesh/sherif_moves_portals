import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  TextField,
  Button,
  Rating,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import { PostAPI } from "../../apiServices/ApiServices";
import { toast } from "react-toastify";

const AddFeedbackLogModal = ({
  open,
  handleClose,
  studentId,
  batchId,
  studentName,
}) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

const handleSubmit = () => {
  if (!rating) {
    toast.error("Please select rating");
    return;
  }

  if (!studentId || !batchId) {
    toast.error("Missing student or batch info");
    return;
  }

  const token = localStorage.getItem("token");

  const payload = {
    student_id: studentId,
    batch_id: batchId,
    rating: rating,
    comments: comment,
  };

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  PostAPI(
    {
      url: "/tutor/feedback",
      data: payload,
      headers,
    },
    (response) => {
      if (response?.success) {
        toast.success("Feedback sent successfully 🎉");

        // reset fields
        setRating(0);
        setComment("");

        // ✅ IMPORTANT FIX → delay closing
        setTimeout(() => {
          handleClose();
        }, 800);
      } else {
        toast.error(response?.message || "Failed to add feedback");
      }
    }
  );
};

  return (
    <Dialog open={open} onClose={handleClose}>
      <DialogContent sx={{ width: 420, borderRadius: "12px", p: 3 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography
            sx={{ color: "#F97316", fontWeight: 600, fontSize: "18px" }}
          >
            Student Feedback
          </Typography>

          <IconButton size="small" onClick={handleClose}>
            <CloseIcon sx={{ color: "#EF4444" }} />
          </IconButton>
        </Box>

        <Box sx={{ borderBottom: "1px solid #E5E7EB", my: 1 }} />

        {/* Student Name + Rating */}
        <Box display="flex" justifyContent="space-between" mt={2}>
          <Box>
            <Typography fontSize={13} color="#6B7280">
              Student Name
            </Typography>
            <Typography fontWeight={500}>
              {studentName || "—"}
            </Typography>
          </Box>

          <Box textAlign="right">
            <Typography fontSize={13} color="#6B7280">
              Rating
            </Typography>

            <Box display="flex" alignItems="center" gap={1}>
              <Rating
                value={rating}
                onChange={(event, newValue) => {
                  setRating(newValue);
                }}
                precision={1}
                sx={{
                  color: "#F59E0B",
                }}
              />

              <Typography fontSize={12} color="#6B7280">
                {rating || 0}/05
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Comments */}
        <Box mt={3}>
          <Typography fontSize={13} color="#6B7280" mb={1}>
            Comments
          </Typography>

          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="Enter here"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "10px",
              },
            }}
          />
        </Box>

        {/* Buttons */}
        <Box display="flex" justifyContent="flex-end" gap={2} mt={3}>
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{
              borderColor: "#F97316",
              color: "#F97316",
              textTransform: "none",
              borderRadius: "8px",
              px: 3,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={!rating}
            onClick={handleSubmit}
            sx={{
              background: "#F97316",
              textTransform: "none",
              borderRadius: "8px",
              px: 3,
              "&:hover": {
                background: "#EA580C",
              },
            }}
          >
            Submit
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddFeedbackLogModal;