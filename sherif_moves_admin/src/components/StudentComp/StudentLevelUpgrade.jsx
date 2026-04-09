import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";
import { toast } from "react-toastify";
import {
    Box,
    Typography,
    IconButton,
    Grid,
    Card,
    Select,
    MenuItem,
    FormControl,
    TextField,
    Button,
    Divider,
    CircularProgress,
    Stack,
    InputAdornment,
    FormHelperText,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import SearchIcon from "@mui/icons-material/Search";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import usericon from "../../assets/images/userIcon.svg";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

// --- Styled Components ---

const PageWrapper = styled(Box)(() => ({
    background: "#fdfdfd",
    minHeight: "100vh",
    padding: "20px 40px",
    fontFamily: "'Inter', sans-serif",
}));

const Breadcrumb = styled(Box)(() => ({
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#64748b",
    fontSize: "14px",
    marginBottom: "20px",
    "& .active": { color: "#1e293b", fontWeight: 600 },
}));

const SectionCard = styled(Card)(() => ({
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
    boxShadow: "0px 2px 4px rgba(0,0,0,0.02)",
    padding: "24px",
    marginBottom: "24px",
    background: "#fff",
}));

const InfoLabel = styled(Typography)(() => ({
    color: "#1e293b",
    fontSize: "15px",
    fontWeight: 600,
    marginBottom: "10px",
}));

const InfoValue = styled(Typography)(() => ({
    color: "#475569",
    fontSize: "14px",
    fontWeight: 500,
}));

const FormLabel = styled(Typography)(() => ({
    fontSize: "15px",
    fontWeight: 600,
    color: "#1e293b",
    marginBottom: "12px",
    "& span": { color: "#ef4444", marginLeft: "2px" },
}));

const StyledSelect = styled(Select)(() => ({
    borderRadius: "12px",
    backgroundColor: "#F8FAFC",
    height: "45px",
    "& .MuiOutlinedInput-notchedOutline": {
        borderColor: "#E2E8F0",
    },
    "& .MuiSelect-select": {
        display: 'flex',
        alignItems: 'center',
        paddingLeft: '0px'
    }
}));

const StyledTextField = styled(TextField)(() => ({
    "& .MuiOutlinedInput-root": {
        borderRadius: "12px",
        backgroundColor: "#F8FAFC",
        "& fieldset": { borderColor: "#E2E8F0" },
    },
}));

const StudentUpgradeBatch = () => {
    const navigate = useNavigate();
    const { student_id } = useParams();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [studentInfo, setStudentInfo] = useState(null);
    const [batches, setBatches] = useState([]);
    const [errors, setErrors] = useState({});

    const [formData, setFormData] = useState({
        new_batch_id: "",
        payment_status: "",
        change_reason: "",
    });

    useEffect(() => {
        fetchInitialData();
    }, [student_id]);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [studentRes, batchRes] = await Promise.all([
                GetAPI(`/admin/students/details/${student_id}`),
                GetAPI(`/admin/students/batches/${student_id}`),
            ]);
            if (studentRes?.data?.student_info) {
                setStudentInfo(studentRes.data.student_info);
            }
            setBatches(batchRes.data || []);
        } catch (error) {
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    const validate = () => {
        let tempErrors = {};
        if (!formData.new_batch_id) tempErrors.new_batch_id = "Batch is required";
        if (!formData.payment_status) tempErrors.payment_status = "Status is required";
        if (!formData.change_reason) tempErrors.change_reason = "Reason is required";
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleSave = async () => {
        if (!validate()) return;
        setSubmitting(true);
        try {
            const response = await PostAPI({
                url: `/admin/students/${student_id}/upgrade_batch`,
                data: formData,
            });
            if (response?.success) {
                toast.success("Student promoted successfully!");
                navigate("/students");
            }
        } catch (error) {
            toast.error("Promotion failed");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress sx={{ color: "#F97316" }} /></Box>;

    return (
        <>
        <HeaderPart title="Promote Student" />
        <PageWrapper>
            {/* Breadcrumb Section */}
            <Breadcrumb>
                <IconButton size="small" onClick={() => navigate(-1)} sx={{ p: 0, border: '1px solid #E2E8F0', mr: 1 }}>
                    <ArrowBackIosNewRoundedIcon sx={{ fontSize: 12 }} />
                </IconButton>
                Students / <span className="active">Promote Student</span>
            </Breadcrumb>

            {/* Section 1: Student Info */}
            <SectionCard>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                    <Box component="img" src={usericon} sx={{ width: 24, height: 24 }} />
                    <Typography variant="subtitle1" fontWeight={700} sx={{ color: "#1e293b" }}>Student Info</Typography>
                </Stack>
                <Divider sx={{ mb: 3, opacity: 0.6 }} />

                <Grid container spacing={2} justifyContent="space-between">
                    <Grid item xs={12} sm={6} md={1.7}>
                        <InfoLabel>Student Name</InfoLabel>
                        <InfoValue>{studentInfo?.student_name || "N/A"}</InfoValue>
                    </Grid>
                    <Grid item xs={12} sm={6} md={1.5}>
                        <InfoLabel>Age/Gender</InfoLabel>
                        <InfoValue>{studentInfo?.age || "N/A"}/{studentInfo?.gender || "N/A"}</InfoValue>
                    </Grid>
                    <Grid item xs={12} sm={6} md={1.5}>
                        <InfoLabel>Experience</InfoLabel>
                        <InfoValue>{studentInfo?.level || "N/A"}</InfoValue>
                    </Grid>
                    <Grid item xs={12} sm={6} md={1.5}>
                        <InfoLabel>Current Batch</InfoLabel>
                        <InfoValue>{studentInfo?.batch_name || "N/A"}</InfoValue>
                    </Grid>

                    <Grid item xs={12} sm={6} md={1.8}>
                        <InfoLabel>Phone Number</InfoLabel>
                        <InfoValue>{studentInfo?.mobile_no || "N/A"}</InfoValue>
                    </Grid>
                    <Grid item xs={12} sm={6} md={1}>
                        <InfoLabel>Payment</InfoLabel>
                        <Typography sx={{ color: "#22C55E", fontSize: "14px", fontWeight: 600 }}>
                            {studentInfo?.payment_status || "N/A"}
                        </Typography>
                    </Grid>
                </Grid>
            </SectionCard>

            {/* Section 2: Form Workflow */}
            <SectionCard>
                <Grid container spacing={3}>
                    {/* Assign Batch */}
                    <Grid item xs={12} md={4}>
                        <FormLabel>Assign Batch<span>*</span></FormLabel>
                        <FormControl fullWidth error={!!errors.new_batch_id}>
                            <StyledSelect
                                value={formData.new_batch_id}
                                displayEmpty
                                IconComponent={KeyboardArrowDownIcon}
                                startAdornment={
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ color: "#94a3b8", fontSize: 20, ml: 1 }} />
                                    </InputAdornment>
                                }
                                onChange={(e) => setFormData({ ...formData, new_batch_id: e.target.value })}
                            >
                                <MenuItem value="" disabled><Typography sx={{ color: "#94a3b8", fontSize: '14px' }}>Select Batch</Typography></MenuItem>
                                {batches.map((b) => (
                                    <MenuItem key={b.id} value={b.id}>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>

                                            {/* Batch Name */}
                                            <Typography sx={{ fontSize: "14px", color: "#1e293b", fontWeight: 500 }}>
                                                {b.batch_name}
                                            </Typography>

                                            {/* Level Badge */}
                                            <Box
                                                sx={{
                                                    fontSize: "12px",
                                                    fontWeight: 600,
                                                    px: 1.5,
                                                    py: 0.3,
                                                    borderRadius: "999px",
                                                    bgcolor: "#EEF2FF",   
                                                    color: "#4F46E5",     
                                                    border: "1px solid #C7D2FE"
                                                }}
                                            >
                                                {b.level}
                                            </Box>
                                        </Box>
                                    </MenuItem>
                                ))}
                            </StyledSelect>
                            {errors.new_batch_id && <FormHelperText>{errors.new_batch_id}</FormHelperText>}
                        </FormControl>
                    </Grid>

                    {/* Payment Status */}
                    <Grid item xs={12} md={4}>
                        <FormLabel>Post-Upgrade Payment Status<span>*</span></FormLabel>
                        <FormControl fullWidth error={!!errors.payment_status}>
                            <StyledSelect
                                value={formData.payment_status}
                                displayEmpty
                                IconComponent={KeyboardArrowDownIcon}
                                startAdornment={
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ color: "#94a3b8", fontSize: 20, ml: 1 }} />
                                    </InputAdornment>
                                }
                                onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })}
                            >
                                <MenuItem value="" disabled><Typography sx={{ color: "#94a3b8", fontSize: '14px' }}>Select</Typography></MenuItem>
                                <MenuItem value="Paid">Paid</MenuItem>
                                <MenuItem value="Pending">Pending</MenuItem>
                            </StyledSelect>
                            {errors.payment_status && <FormHelperText>{errors.payment_status}</FormHelperText>}
                        </FormControl>
                    </Grid>

                    {/* Reason */}
                    <Grid item xs={12} md={4}>
                        <FormLabel>Reason for Promotion<span>*</span></FormLabel>
                        <StyledTextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Enter here"
                            value={formData.change_reason}
                            onChange={(e) => setFormData({ ...formData, change_reason: e.target.value })}
                            error={!!errors.change_reason}
                            helperText={errors.change_reason}
                        />
                    </Grid>
                </Grid>

                {/* Footer Buttons */}
                <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 4 }}>
                    <Button
                        onClick={() => navigate(-1)}
                        variant="outlined"
                        sx={{
                            color: "#ef4444",
                            borderColor: "#ef4444",
                            textTransform: "none",
                            fontWeight: 700,
                            px: 5,
                            py: 1,
                            borderRadius: "25px",
                            "&:hover": { bgcolor: "#fef2f2", borderColor: "#ef4444" }
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={submitting}
                        sx={{
                            bgcolor: "#F97316",
                            textTransform: "none",
                            fontWeight: 700,
                            px: 7,
                            py: 1,
                            borderRadius: "25px",
                            boxShadow: 'none',
                            "&:hover": { bgcolor: "#EA580C", boxShadow: 'none' }
                        }}
                    >
                        {submitting ? <CircularProgress size={24} sx={{ color: "white" }} /> : "Save"}
                    </Button>
                </Stack>
            </SectionCard>
        </PageWrapper>
        </>
    );
};

export default StudentUpgradeBatch;