import React, { useState } from "react";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  TextField,
  InputAdornment,
  Button
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

import { toast } from "react-toastify";
import { PostAPI } from "../../apiServices/ApiServices";

const ChangePasswordModal = ({ open, handleClose }) => {
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    const updatedData = {
      ...formData,
      [name]: value
    };

    setFormData(updatedData);

    // Validate password match
    if (
      updatedData.newPassword &&
      updatedData.confirmPassword &&
      updatedData.newPassword !== updatedData.confirmPassword
    ) {
      setErrors({
        confirmPassword: "Passwords do not match"
      });
    } else {
      setErrors({});
    }
  };

  const isFormValid =
    formData.oldPassword &&
    formData.newPassword &&
    formData.confirmPassword &&
    !errors.confirmPassword;

  const handleSubmit = () => {
    if (!isFormValid) return;

    const token = localStorage.getItem("token");

    const payload = {
      currentPassword: formData.oldPassword,
      newPassword: formData.newPassword,
      confirmPassword: formData.confirmPassword
    };

    setLoading(true);

    PostAPI(
      {
        url: "/auth/change-password",
        data: payload,
        headers: {
          Authorization: `Bearer ${token}`
        }
      },
      (res) => {
        setLoading(false);

        if (res.success) {
          toast.success(res.message || "Password updated successfully");

          setFormData({
            oldPassword: "",
            newPassword: "",
            confirmPassword: ""
          });

          handleClose();
        } else {
          toast.error(res.message || "Failed to change password");
        }
      }
    );
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <Box sx={{ padding: "30px", position: "relative" }}>

        {/* Close Icon */}
        <IconButton
          onClick={handleClose}
          sx={{ position: "absolute", right: 10, top: 10 }}
        >
          <CloseIcon />
        </IconButton>

        {/* Title */}
        <Typography
          variant="h5"
          align="center"
          sx={{ color: "#F97316", fontWeight: 600, mb: 1 }}
        >
          Change Password
        </Typography>

        <Typography align="center" sx={{ color: "#666", mb: 3 }}>
          Enter your new password
        </Typography>

        {/* Old Password */}
        <Typography sx={{ mb: 1 }}>Old Password</Typography>
        <TextField
          fullWidth
          name="oldPassword"
          placeholder="Enter Old Password"
          type={showOld ? "text" : "password"}
          value={formData.oldPassword}
          onChange={handleChange}
          sx={{ mb: 2 }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowOld(!showOld)}>
                  {showOld ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            )
          }}
        />

        {/* New Password */}
        <Typography sx={{ mb: 1 }}>New Password</Typography>
        <TextField
          fullWidth
          name="newPassword"
          placeholder="Enter New Password"
          type={showNew ? "text" : "password"}
          value={formData.newPassword}
          onChange={handleChange}
          error={!!errors.confirmPassword}
          sx={{ mb: 2 }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowNew(!showNew)}>
                  {showNew ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            )
          }}
        />

        {/* Confirm Password */}
        <Typography sx={{ mb: 1 }}>Confirm New Password</Typography>
        <TextField
          fullWidth
          name="confirmPassword"
          placeholder="Enter Password"
          type={showConfirm ? "text" : "password"}
          value={formData.confirmPassword}
          onChange={handleChange}
          error={!!errors.confirmPassword}
          helperText={errors.confirmPassword}
          sx={{ mb: 3 }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            )
          }}
        />

        {/* Button */}
        <Button
          fullWidth
          variant="contained"
          onClick={handleSubmit}
          disabled={!isFormValid || loading}
          sx={{
            backgroundColor: isFormValid ? "#F97316" : "#D1D5DB",
            borderRadius: "25px",
            padding: "10px",
            fontWeight: 600,
            textTransform: "none",
            "&:hover": {
              backgroundColor: isFormValid ? "#EA580C" : "#D1D5DB"
            }
          }}
        >
          {loading ? "Updating..." : "Change Password"}
        </Button>

      </Box>
    </Dialog>
  );
};

export default ChangePasswordModal;