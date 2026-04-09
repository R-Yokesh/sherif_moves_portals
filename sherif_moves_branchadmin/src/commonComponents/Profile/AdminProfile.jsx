import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Divider,
  Grid,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import EditNoteIcon from "@mui/icons-material/EditNote";
import PersonIcon from "@mui/icons-material/Person";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import HeaderPart from "../Header/HeaderPart";
import { GetAPI, PutAPI } from "../../ApiServices/ApiServices";

/* ---------------- Styled Components ---------------- */

const ProfileCard = styled(Paper)(() => ({
  borderRadius: "12px",
  border: "1px solid #E5E7EB",
  boxShadow: "none",
  overflow: "hidden",
  marginTop: "24px",
}));

const SectionHeader = styled(Box)(() => ({
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "16px 24px",
}));

const InfoLabel = styled(Typography)(() => ({
  fontSize: "16px",
  fontWeight: 600,
  color: "#111827",
  marginBottom: "4px",
}));

const InfoValue = styled(Typography)(() => ({
  fontSize: "14px",
  color: "#6B7280",
}));

const EditLink = styled(Box)(() => ({
  display: "flex",
  alignItems: "center",
  gap: "4px",
  color: "#F97316",
  fontSize: "12px",
  fontWeight: 600,
  cursor: "pointer",
  marginTop: "4px",
  "&:hover": {
    textDecoration: "underline",
  },
}));

/* ---------------- Main Component ---------------- */

const AdminProfile = () => {
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    profile_image: null,
  });

  // Base URL for images from your config
  const imageBaseURL = import.meta.env.VITE_API_BASE_URL_IMAGE || "http://localhost:5000";

  /* ---------------- Fetch Profile Data ---------------- */
  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const res = await GetAPI("/branches/profile");
      if (res.success) {
        setProfile(res.data);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  /* ---------------- Handle Image Upload ---------------- */
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Create FormData for multipart/form-data upload
    const formData = new FormData();
    formData.append("full_name", profile.full_name);
    formData.append("email", profile.email);
    formData.append("profile_image", file);

    try {
      const res = await PutAPI({
        url: "/admin/profile",
        data: formData,
      });

      if (res.success) {
        toast.success("Profile updated Successfully");
        fetchProfileData(); // Refresh to show new image
      }
    } catch (error) {
      toast.error(error?.message || "Failed to upload image");
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="80vh">
        <CircularProgress sx={{ color: "#F97316" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: "#FFFFFF", minHeight: "100vh" }}>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <HeaderPart />

      <Box px={4} py={2}>
        <Typography variant="h5" sx={{ color: "#F97316", fontWeight: 700, fontSize: "24px" }}>
          Profile
        </Typography>

        <ProfileCard>
          <SectionHeader>
            <Box sx={{ bgcolor: "#FFF7ED", p: 0.5, borderRadius: "4px", display: "flex" }}>
              <PersonIcon sx={{ color: "#F97316", fontSize: "20px" }} />
            </Box>
            <Typography sx={{ fontWeight: 700, fontSize: "18px", color: "#111827" }}>
              Basic Information
            </Typography>
          </SectionHeader>

          <Divider sx={{ borderColor: "#F3F4F6" }} />

          <Box p={3} px={4}>
            <Grid container spacing={4} alignItems="center">
              {/* Profile Photo & full_name */}
              <Grid item xs={12} md={4}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    // Constructs URL: http://localhost:5000/uploads/filefull_name.png
                    src={profile.profile_image ? `${imageBaseURL}/uploads/${profile.profile_image}` : ""}
                    sx={{ width: 64, height: 64, border: "1px solid #E5E7EB" }}
                  >
                    {/* Fallback to first letter if no image */}
                    {!profile.profile_image && profile.full_name?.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography sx={{ fontSize: "14px", color: "#111827", fontWeight: 500 }}>
                      {profile.full_name || "Branch Admin"}
                    </Typography>
                    
                    {/* Hidden File Input */}
                    <input
                      type="file"
                      hidden
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleImageChange}
                    />

                    {/* <EditLink onClick={() => fileInputRef.current.click()}>
                      <EditNoteIcon sx={{ fontSize: "18px" }} />
                      Edit Profile Photo
                    </EditLink> */}
                  </Box>
                </Box>
              </Grid>

              {/* Phone Information (Hardcoded as it's not in your API response) */}
              <Grid item xs={12} md={4}>
                <Box>
                  <InfoLabel>full_name</InfoLabel>
                  <InfoValue>{profile.full_name || "Admin"}</InfoValue>
                </Box>
              </Grid>

              {/* Email Information */}
              <Grid item xs={12} md={4}>
                <Box>
                  <InfoLabel>Email ID</InfoLabel>
                  <InfoValue>{profile.email || "N/A"}</InfoValue>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </ProfileCard>
      </Box>
    </Box>
  );
};

export default AdminProfile;