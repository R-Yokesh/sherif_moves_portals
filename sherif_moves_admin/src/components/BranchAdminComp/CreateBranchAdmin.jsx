import React, { useState, useEffect } from "react";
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
import { useNavigate, useLocation } from "react-router-dom";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";
import branchIcon from "../../assets/images/BranchIcon.svg";
import adminIcon from "../../assets/images/BAdminIcon.svg";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

// 1. Import Toastify
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/* ---------------- Styled Components ---------------- */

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
  fontWeight: 500,
  marginBottom: "6px",
  color: "#1F2937",
  display: "flex",
  alignItems: "center",
  "& .asterisk": {
    color: "#EF4444",
    marginLeft: "3px",
  },
}));

const StyledTextField = styled(TextField)(() => ({
  "& .MuiOutlinedInput-root": {
    backgroundColor: "#F9FAFB",
    borderRadius: "8px",
    "& fieldset": { borderColor: "#E5E7EB" },
    "&:hover fieldset": { borderColor: "#D1D5DB" },
    "&.Mui-focused fieldset": { borderColor: "#F97316" },
  },
  "& .MuiInputBase-input": {
    padding: "12px 14px",
    fontSize: "14px",
  },
}));

const StyledSelect = styled(Select)(() => ({
  backgroundColor: "#F9FAFB",
  borderRadius: "8px",
  fontSize: "14px",
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "#E5E7EB",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "#D1D5DB",
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "#F97316",
  },
  "& .MuiSelect-select": {
    padding: "12px 14px",
  },
}));

/* ---------------- Main Component ---------------- */

const CreateBranchAdmin = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [tabValue, setTabValue] = useState(location.state?.activeTab || 1);

  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    branch_id: "",
  });

  /* ---------------- Fetch Branches ---------------- */

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const data = await GetAPI("/branches");
      setBranches(data);
    } catch (error) {
      console.error("Error fetching branches:", error);
    }
  };

  /* ---------------- Handle Change ---------------- */

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /* ---------------- Submit ---------------- */

  const handleSubmit = async () => {
    // Basic Validation
    if (!formData.full_name || !formData.email || !formData.password || !formData.branch_id) {
        toast.warn("Please fill in all required fields");
        return;
    }

    try {
      const payload = {
        full_name: formData.full_name,
        email: formData.email,
        password: formData.password,
        branch_id: formData.branch_id,
      };

      await PostAPI({
        url: "/admin/branch-admins/create",
        data: payload,
      });

      // 2. Use toast.success
      toast.success("Admin created successfully!");

      setFormData({
        full_name: "",
        email: "",
        password: "",
        branch_id: "",
      });

      // Delay navigation slightly so user sees the success toast
      setTimeout(() => {
        navigate(-1);
      }, 1500);
      
    } catch (error) {
      console.error("Error creating admin:", error);
      // 3. Use toast.error
      toast.error(error?.response?.data?.message || error?.message || "Something went wrong");
    }
  };

  return (
    <Box>
      {/* 4. Add ToastContainer to the render tree */}
      <ToastContainer position="top-right" autoClose={3000} />
      
      <HeaderPart />

      <Box px={4} py={3}>
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <IconButton
            size="small"
            onClick={() => navigate(-1)}
            sx={{
              border: "1px solid #E5E7EB",
              borderRadius: "6px",
              p: "4px",
            }}
          >
            <ArrowBackIosNewIcon sx={{ fontSize: 14 }} />
          </IconButton>

          <Typography sx={{ fontSize: "13px", color: "#6B7280" }}>
            Branch /{" "}
            <Box component="span" sx={{ fontWeight: 500, color: "#111827" }}>
              Create Admin
            </Box>
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: "26px",
            fontWeight: 600,
            color: "#F97316",
            mb: 3,
          }}
        >
          Create Admin
        </Typography>

        <Paper
          elevation={0}
          sx={{
            borderRadius: "14px",
            border: "1px solid #E5E7EB",
            overflow: "hidden",
          }}
        >
          <Box sx={{ borderBottom: "1px solid #E5E7EB" }}>
            {/* <Tabs
              value={tabValue}
              onChange={(e, val) => setTabValue(val)}
              sx={{
                "& .MuiTabs-indicator": {
                  backgroundColor: "#F97316",
                  height: 3,
                },
              }}
            >
              <StyledTab
                icon={<img src={branchIcon} alt="" width={18} />}
                label="Branch"
              />
              <StyledTab
                icon={<img src={adminIcon} alt="" width={18} />}
                label="Admin"
              />
            </Tabs> */}
          </Box>

          <Box px={4} py={4}>
            {tabValue === 1 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <Box display="flex" gap={3} flexWrap="wrap">
                  <Box flex="1 1 300px">
                    <FormLabel>
                      Full Name<span className="asterisk">*</span>
                    </FormLabel>
                    <StyledTextField
                      fullWidth
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                    />
                  </Box>

                  <Box flex="1 1 300px">
                    <FormLabel>
                      Branch Name<span className="asterisk">*</span>
                    </FormLabel>
                    <StyledSelect
                      fullWidth
                      name="branch_id"
                      value={formData.branch_id}
                      onChange={handleChange}
                      displayEmpty
                      IconComponent={KeyboardArrowDownIcon}
                    >
                      <MenuItem value="" disabled>
                        Select Branch
                      </MenuItem>

                      {branches.map((branch) => (
                        <MenuItem
                          key={branch.branch_id}
                          value={branch.branch_id}
                        >
                          {branch.branch_name}
                        </MenuItem>
                      ))}
                    </StyledSelect>
                  </Box>
                </Box>

                <Box display="flex" gap={3} flexWrap="wrap">
                  <Box flex="1 1 300px">
                    <FormLabel>
                      Email<span className="asterisk">*</span>
                    </FormLabel>
                    <StyledTextField
                      fullWidth
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </Box>

                  <Box flex="1 1 300px">
                    <FormLabel>
                      Password<span className="asterisk">*</span>
                    </FormLabel>
                    <StyledTextField
                      fullWidth
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                    />
                  </Box>
                </Box>
              </Box>
            )}
          </Box>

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
                px: 4,
                fontWeight: 600,
                color: "#EF4444",
                borderColor: "#EF4444",
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                borderRadius: "50px",
                px: 5,
                fontWeight: 600,
                backgroundColor: "#F97316",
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

export default CreateBranchAdmin;