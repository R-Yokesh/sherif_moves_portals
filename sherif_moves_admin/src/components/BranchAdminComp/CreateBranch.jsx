import React, { useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  TextField,
  Paper,
  MenuItem,
  Select,
  Button,
  IconButton,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useNavigate } from "react-router-dom";
import { PostAPI } from "../../ApiServices/ApiServices";
import branchIcon from "../../assets/images/BranchIcon.svg";
import adminIcon from "../../assets/images/BAdminIcon.svg";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/* ---------------- Styled Components (Consistent with your design) ---------------- */

const StyledTab = styled(Tab)(() => ({
  textTransform: "none",
  minHeight: 48,
  fontWeight: 600,
  fontSize: "14px",
  color: "#6B7280",
  display: "flex",
  flexDirection: "row",
  gap: "8px",
  alignItems: "center",
  "&.Mui-selected": {
    color: "#F97316",
  },
}));

const FormLabel = styled(Typography)(() => ({
  fontSize: "14px",
  fontWeight: 600,
  marginBottom: "8px",
  color: "#1F2937",
}));

const StyledTextField = styled(TextField)(() => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#F9FAFB",
    borderRadius: "8px",
    "& fieldset": { borderColor: "#E5E7EB" },
    "&.Mui-focused fieldset": { borderColor: "#F97316" },
  },
  "& .MuiInputBase-input": { padding: "12px 14px", fontSize: "14px" },
}));

const StyledSelect = styled(Select)(() => ({
  backgroundColor: "#F9FAFB",
  borderRadius: "8px",
  fontSize: "14px",
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "#E5E7EB" },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#F97316" },
  "& .MuiSelect-select": { padding: "12px 14px" },
}));

/* ---------------- Main Component ---------------- */

const CreateBranch = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);

  // Form State based on your API requirements
  const [formData, setFormData] = useState({
    branch_name: "",
    location: "",
    contact_number: "", // Required by API
    event_mode: "offline", // Required by API
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (
      !formData.branch_name ||
      !formData.location ||
      !formData.contact_number
    ) {
      toast.warn("Please fill in all required fields");
      return;
    }

    try {
      await PostAPI({
        url: "/branches/create",
        data: formData,
      });

      toast.success("Branch created successfully!");
      setTimeout(() => navigate(-1), 1500);
    } catch (error) {
      toast.error(error?.message || "Failed to create branch");
    }
  };

  return (
    <Box>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart />

      <Box px={4} py={3}>
        {/* Breadcrumb */}
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <IconButton
            size="small"
            onClick={() => navigate(-1)}
            sx={{ border: "1px solid #E5E7EB", borderRadius: "6px", p: "4px" }}
          >
            <ArrowBackIosNewIcon sx={{ fontSize: 12 }} />
          </IconButton>
          <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
            Branch /{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "#111827" }}>
              Create Branch
            </Box>
          </Typography>
        </Box>

        <Typography
          variant="h4"
          sx={{ fontSize: "24px", fontWeight: 700, color: "#F97316", mb: 3 }}
        >
          Create Branch
        </Typography>

        <Paper
          elevation={0}
          sx={{
            borderRadius: "14px",
            border: "1px solid #E5E7EB",
            overflow: "hidden",
          }}
        >
          {/* Tabs */}
          <Box sx={{ borderBottom: "1px solid #E5E7EB" }}>
            {/* <Tabs value={tabValue} onChange={(e, val) => setTabValue(val)} sx={{ "& .MuiTabs-indicator": { backgroundColor: "#F97316", height: 3 } }}>
              <StyledTab icon={<img src={branchIcon} alt="" width={18} />} iconPosition="start" label="Branch" />
              <StyledTab icon={<img src={adminIcon} alt="" width={18} />} iconPosition="start" label="Admin" />
            </Tabs> */}
          </Box>

          <Box px={4} py={5}>
            {tabValue === 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <Box display="flex" gap={4}>
                  {/* Branch Name */}
                  <Box flex={1}>
                    <FormLabel>Branch Name</FormLabel>
                    <StyledTextField
                      fullWidth
                      name="branch_name"
                      placeholder="Enter here"
                      value={formData.branch_name}
                      onChange={handleChange}
                    />
                  </Box>

                  {/* Location */}
                  <Box flex={1}>
                    <FormLabel>Location</FormLabel>
                    {/* <StyledSelect
                      fullWidth
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      displayEmpty
                      IconComponent={KeyboardArrowDownIcon}
                    >
                      <MenuItem value="" disabled>Select Location</MenuItem>
                      <MenuItem value="Chennai">Chennai</MenuItem>
                      <MenuItem value="Bangalore">Bangalore</MenuItem>
                      <MenuItem value="Hyderabad">Hyderabad</MenuItem>
                    </StyledSelect> */}
                    <StyledTextField
                      fullWidth
                      name="location"
                      placeholder="Enter location"
                      value={formData.location}
                      onChange={handleChange}
                    />
                  </Box>
                </Box>

                <Box display="flex" gap={4}>
                  {/* Contact Number (Added to match API) */}
                  <Box flex={1}>
                    <FormLabel>Contact Number</FormLabel>
                    <StyledTextField
                      fullWidth
                      name="contact_number"
                      placeholder="e.g. 9876543210"
                      value={formData.contact_number}
                      onChange={handleChange}
                    />
                  </Box>

                  {/* Event Mode (Added to match API) */}
                  <Box flex={1}>
                    <FormLabel>Event Mode</FormLabel>
                    <StyledSelect
                      fullWidth
                      name="event_mode"
                      value={formData.event_mode}
                      onChange={handleChange}
                      IconComponent={KeyboardArrowDownIcon}
                    >
                      <MenuItem value="offline">Offline</MenuItem>
                      <MenuItem value="online">Online</MenuItem>
                    </StyledSelect>
                  </Box>
                </Box>
              </Box>
            )}
          </Box>

          {/* Footer Buttons */}
          <Box
            display="flex"
            justifyContent="flex-end"
            gap={2}
            px={4}
            py={3}
            sx={{ borderTop: "1px solid #F3F4F6" }}
          >
            <Button
              variant="outlined"
              onClick={() => navigate(-1)}
              sx={{
                borderRadius: "50px",
                px: 5,
                fontWeight: 600,
                color: "#FF4D4D",
                borderColor: "#FF4D4D",
                textTransform: "none",
                "&:hover": { borderColor: "#D32F2F" },
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                borderRadius: "50px",
                px: 6,
                fontWeight: 600,
                backgroundColor: "#F97316",
                textTransform: "none",
                "&:hover": { backgroundColor: "#EA580C" },
              }}
            >
              Save
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default CreateBranch;
