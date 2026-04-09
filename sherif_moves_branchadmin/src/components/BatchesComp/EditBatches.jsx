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
    Radio,
    RadioGroup,
    FormControlLabel,
    InputAdornment,
    CircularProgress,
    FormHelperText,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useNavigate, useParams } from "react-router-dom";
import { GetAPI, PostAPI, PutAPI } from '../../ApiServices/ApiServices';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/* ---------------- Styled Components ---------------- */
const StyledTab = styled(Tab)(() => ({
    textTransform: "none",
    minHeight: 48,
    fontWeight: 600,
    fontSize: "14px",
    color: "#6B7280",
    "&.Mui-selected": {
        color: "#F97316",
    },
}));

const FormLabel = styled(Typography)(() => ({
    fontSize: "13px",
    fontWeight: 600,
    marginBottom: "6px",
    color: "#374151",
}));

const StyledTextField = styled(TextField)(({ error }) => ({
    "& .MuiOutlinedInput-root": {
        backgroundColor: "#F9FAFB",
        borderRadius: "8px",
        "& fieldset": { borderColor: error ? "#EF4444" : "#E5E7EB" },
        "&.Mui-focused fieldset": { borderColor: error ? "#EF4444" : "#F97316" },
    },
    "& .MuiInputBase-input": { padding: "10px 12px", fontSize: "14px" },
}));

const StyledSelect = styled(Select)(({ error }) => ({
    backgroundColor: "#F9FAFB",
    borderRadius: "8px",
    fontSize: "14px",
    "& .MuiOutlinedInput-notchedOutline": { borderColor: error ? "#EF4444" : "#E5E7EB" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderColor: error ? "#EF4444" : "#F97316",
    },
    "& .MuiSelect-select": { padding: "10px 12px" },
}));

/* ---------------- Days Selector Component ---------------- */
const DaysSelector = ({ selectedDays, onChange, maxDays, label, error }) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const handleDayToggle = (day) => {
        const currentIndex = selectedDays.indexOf(day);
        if (currentIndex === -1) {
            if (selectedDays.length < maxDays) {
                onChange([...selectedDays, day]);
            }
        } else {
            onChange(selectedDays.filter((d) => d !== day));
        }
    };

    return (
        <Box>
            <FormLabel sx={{ color: error ? "#EF4444" : "inherit" }}>{label}</FormLabel>
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 1,
                    p: 1.5,
                    bgcolor: '#F9FAFB',
                    borderRadius: '8px',
                    border: error ? '1px solid #EF4444' : '1px solid #E5E7EB',
                    minHeight: '48px'
                }}
            >
                {days.map((day) => {
                    const isSelected = selectedDays.includes(day);
                    return (
                        <Box
                            key={day}
                            onClick={() => handleDayToggle(day)}
                            sx={{
                                px: 2,
                                py: 0.75,
                                borderRadius: '20px',
                                fontSize: '13px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                bgcolor: isSelected ? '#F97316' : 'transparent',
                                color: isSelected ? 'white' : '#6B7280',
                                border: isSelected ? '1px solid #F97316' : '1px solid transparent',
                                transition: 'all 0.2s',
                                '&:hover': {
                                    bgcolor: isSelected ? '#EA580C' : '#F3F4F6',
                                },
                                minWidth: '60px',
                                textAlign: 'center'
                            }}
                        >
                            {day.slice(0, 3)}
                        </Box>
                    );
                })}
            </Box>
            {error && (
                <FormHelperText error sx={{ ml: 1 }}>{error}</FormHelperText>
            )}
            {selectedDays.length > 0 && !error && (
                <Typography sx={{ fontSize: '12px', color: '#6B7280', mt: 0.5 }}>
                    {selectedDays.length} day(s) selected: {selectedDays.map((d) => d.slice(0, 3)).join(', ')}
                </Typography>
            )}
            {selectedDays.length >= maxDays && !error && (
                <Typography sx={{ fontSize: '12px', color: '#F97316', mt: 0.5 }}>
                    Maximum {maxDays} days selected
                </Typography>
            )}
        </Box>
    );
};

/* ---------------- Main Component ---------------- */
const EditBatch = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [tabValue, setTabValue] = useState(0);
    const [loading, setLoading] = useState(false);
    const [fetchingTutors, setFetchingTutors] = useState(false);
    const [selectedDays, setSelectedDays] = useState([]);
    const [errors, setErrors] = useState({});

    // Form data state
    const [formData, setFormData] = useState({
        batch_name: "",
        level: "",
        frequency: "",
        duration: "01:00:00",
        monthly_sessions: "",
        fees: "",
        batch_count: "",
        branch_id: "",
        description: "",
        selected_days: [],
        mode: "online",
        // Scheduler
        start_date: "",
        end_date: "",
        start_time: "09:00:00",
        end_time: "10:00:00",
        tutor_id: "",
        is_schedule_active: true
    });

    // API data states
    const [levels, setLevels] = useState([]);
    const [frequencies, setFrequencies] = useState([]);
    const [tutors, setTutors] = useState([]);
    const [branches, setBranches] = useState([]);

    // Fetch initial API data and existing batch data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [levelsRes, frequenciesRes, branchesRes, batchRes] = await Promise.all([
                    GetAPI('/admin/batches/levels'),
                    GetAPI('/admin/batches/frequencies'),
                    GetAPI('/admin/branch-admins/all'),
                    GetAPI(`/branches/batches/${id}`)
                ]);

                setLevels(levelsRes.data || []);
                setFrequencies(frequenciesRes.data || []);
                setBranches(branchesRes.data || []);

                if (batchRes.data && batchRes.data.batch) {
                    const batch = batchRes.data.batch;
                    const initialData = {
                        batch_name: batch.batch_name || "",
                        level: batch.level || "",
                        frequency: batch.frequency || "",
                        duration: batch.duration || "01:00:00",
                        monthly_sessions: batch.total_sessions?.toString() || "",
                        fees: batch.fees?.toString() || "",
                        batch_count: batch.class_limit?.toString() || "",
                        branch_id: batch.branch_id?.toString() || "",
                        description: batch.description || "",
                        selected_days: batch.selected_days || [],
                        mode: batch.mode || "online",
                        start_date: batch.start_date ? batch.start_date.split('T')[0] : "",
                        end_date: batch.end_date ? batch.end_date.split('T')[0] : "",
                        start_time: batch.start_time || "09:00:00",
                        end_time: batch.end_time || "10:00:00",
                        tutor_id: batch.tutor_id?.toString() || "",
                        is_schedule_active: batch.is_schedule_active === 1
                    };
                    setFormData(initialData);
                    setSelectedDays(batch.selected_days || []);

                    // If we have initial scheduling data, fetch tutors immediately
                    if (initialData.start_date && initialData.end_date && initialData.frequency) {
                        fetchAvailableTutors(initialData);
                    }
                }
            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Failed to fetch batch data");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchData();
        }
    }, [id]);

    const fetchAvailableTutors = async (data) => {
        try {
            setFetchingTutors(true);
            const payload = {
                batch_id: id,
                start_date: data.start_date,
                end_date: data.end_date,
                start_time: data.start_time.length === 5 ? `${data.start_time}:00` : data.start_time,
                end_time: data.end_time.length === 5 ? `${data.end_time}:00` : data.end_time,
                frequency: data.frequency,
                selected_days: data.selected_days,
                mode: data.mode
            };

            const response = await PostAPI({
                url: '/admin/batches/available_tutors',
                data: payload
            });

            setTutors(response.data || []);
        } catch (error) {
            console.error("Error fetching available tutors:", error);
            toast.error(error.message || "Failed to fetch available tutors");
        } finally {
            setFetchingTutors(false);
        }
    };

    const validateField = (name, value) => {
        let error = "";
        switch (name) {
            case "batch_name":
                if (!value) error = "Batch name is required";
                break;
            case "level":
                if (!value) error = "Level is required";
                break;
            case "frequency":
                if (!value) error = "Frequency is required";
                break;
            case "fees":
                if (!value) error = "Fee is required";
                else if (isNaN(Number(value))) error = "Fee must be a number";
                break;
            case "batch_count":
                if (!value) {
                    error = "Batch count is required";
                } else if (isNaN(Number(value))) {
                    error = "Batch count must be a number";
                } else if (Number(value) <= 0) {
                    error = "Batch count must be greater than 0";
                }
                break;

            case "monthly_sessions":
                if (!value) {
                    error = "Monthly sessions is required";
                } else if (isNaN(Number(value))) {
                    error = "Monthly sessions must be a number";
                } else if (Number(value) <= 0) {
                    error = "Monthly sessions must be greater than 0";
                } else if (Number(value) > 31) {
                    error = "Monthly sessions cannot exceed 31";
                }
                break;
            case "start_date":
                if (!value) error = "Start date is required";
                break;
            case "end_date":
                if (!value) error = "End date is required";
                else if (formData.start_date && new Date(value) < new Date(formData.start_date)) {
                    error = "End date cannot be before start date";
                }
                break;
            case "start_time":
                if (!value) error = "Start time is required";
                break;
            case "end_time":
                if (!value) error = "End time is required";
                break;
            case "tutor_id":
                if (tabValue === 1 && !value) error = "Tutor is required";
                break;
            case "branch_id":
                if (!value) error = "Branch is required";
                break;
        }
        return error;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });

        // Clear error when user types
        if (errors[name]) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleFrequencyChange = (e) => {
        const frequency = e.target.value;
        setFormData({ ...formData, frequency: frequency });
        setSelectedDays([]);
        setFormData(prev => ({ ...prev, selected_days: [] }));

        if (errors.frequency) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors.frequency;
                delete newErrors.selected_days;
                return newErrors;
            });
        }
    };

    const handleDaysChange = (days) => {
        setSelectedDays(days);
        setFormData({ ...formData, selected_days: days });
        if (errors.selected_days) {
            setErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors.selected_days;
                return newErrors;
            });
        }
    };

    const requiresDaysSelection = () => {
        return formData.frequency && (
            formData.frequency === 'Weekly 2 classes' ||
            formData.frequency === 'Weekly 3 classes'
        );
    };

    const maxDaysForFrequency = () => {
        if (formData.frequency === 'Weekly 2 classes') return 2;
        if (formData.frequency === 'Weekly 3 classes') return 3;
        return 0;
    };

    const validateTab = (tab) => {
        const newErrors = {};

        if (tab === 0) {
            const requiredFields = ["batch_name", "level", "frequency", "fees", "branch_id", "batch_count", "monthly_sessions", "start_date", "end_date", "start_time", "end_time"];
            requiredFields.forEach(field => {
                const error = validateField(field, formData[field]);
                if (error) newErrors[field] = error;
            });

            if (requiresDaysSelection()) {
                const max = maxDaysForFrequency();
                if (selectedDays.length === 0) {
                    newErrors.selected_days = `Please select at least one day`;
                } else if (selectedDays.length !== max) {
                    newErrors.selected_days = `Please select exactly ${max} days`;
                }
            }
        } else if (tab === 1) {
            const requiredFields = ["tutor_id"];
            requiredFields.forEach(field => {
                const error = validateField(field, formData[field]);
                if (error) newErrors[field] = error;
            });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = async () => {
        if (validateTab(0)) {
            await fetchAvailableTutors(formData);
            setTabValue(1);
        }
    };

    const handleSubmit = async () => {
        if (!validateTab(1)) return;

        try {
            setLoading(true);

            const submitData = {
                ...formData,
                branch_id: parseInt(formData.branch_id),
                tutor_id: parseInt(formData.tutor_id),
                total_sessions: parseInt(formData.monthly_sessions) || 0,
                class_limit: parseInt(formData.batch_count) || 0,
                fees: parseInt(formData.fees) || 0,
                is_schedule_active: formData.is_schedule_active ? 1 : 0,
                start_time: formData.start_time.length === 5 ? `${formData.start_time}:00` : formData.start_time,
                end_time: formData.end_time.length === 5 ? `${formData.end_time}:00` : formData.end_time,
                duration: formData.duration.length === 5 ? `${formData.duration}:00` : formData.duration,
            };

            const response = await PutAPI({
                url: `/branches/batches/${id}`,
                data: submitData
            });

            console.log("Batch updated successfully:", response);
            toast.success("Batch updated successfully!");
            setTimeout(() => navigate("/batches"), 2000);
        } catch (error) {
            console.error("Error updating batch:", error);
            toast.error(error.message || 'Failed to update batch');
        } finally {
            setLoading(false);
        }
    };

    if (loading && tabValue === 0 && levels.length === 0) {
        return (
            <Box px={4} py={3} sx={{ bgcolor: "#f9fafb", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CircularProgress size={40} sx={{ color: "#F97316" }} />
            </Box>
        );
    }

    return (
        <Box px={4} py={3} sx={{ bgcolor: "#f9fafb", minHeight: "100vh" }}>
            <Typography sx={{ fontSize: "24px", fontWeight: 700, color: "#F97316", mb: 3 }}>
                Edit Batch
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
                    <Tabs
                        value={tabValue}
                        onChange={(e, val) => {
                            if (val > tabValue) {
                                if (validateTab(tabValue)) {
                                    if (val === 1) handleNext();
                                    else setTabValue(val);
                                }
                            } else {
                                setTabValue(val);
                            }
                        }}
                        sx={{
                            "& .MuiTabs-indicator": {
                                backgroundColor: "#F97316",
                                height: 3,
                            },
                        }}
                    >
                        <StyledTab label="Basic details" />
                        <StyledTab label="Class Scheduler" />
                    </Tabs>
                </Box>

                {/* Content */}
                <Box px={4} py={4}>
                    {/* ---------------- TAB 1 ---------------- */}
                    {tabValue === 0 && (
                        <Box display="flex" flexDirection="column" gap={3}>
                            {/* Row 1 */}
                            <Box display="flex" gap={3} flexWrap="wrap">
                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Batch Name <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        fullWidth
                                        name="batch_name"
                                        placeholder="Batch A"
                                        value={formData.batch_name}
                                        onChange={handleChange}
                                        error={!!errors.batch_name}
                                        helperText={errors.batch_name}
                                    />
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Batch Type <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <RadioGroup
                                        row
                                        name="mode"
                                        value={formData.mode}
                                        onChange={handleChange}
                                    >
                                        <FormControlLabel value="online" control={<Radio size="small" sx={{ color: '#F97316', '&.Mui-checked': { color: '#F97316' } }} />} label="Online" />
                                        <FormControlLabel value="offline" control={<Radio size="small" sx={{ color: '#F97316', '&.Mui-checked': { color: '#F97316' } }} />} label="Offline" />
                                    </RadioGroup>
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Level <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledSelect
                                        fullWidth
                                        name="level"
                                        value={formData.level}
                                        onChange={handleChange}
                                        displayEmpty
                                        error={!!errors.level}
                                    >
                                        <MenuItem value="" disabled>Select Level</MenuItem>
                                        {levels.map((level) => (
                                            <MenuItem key={level.id} value={level.name}>
                                                {level.name}
                                            </MenuItem>
                                        ))}
                                    </StyledSelect>
                                    {errors.level && <FormHelperText error>{errors.level}</FormHelperText>}
                                </Box>
                            </Box>

                            {/* Row 2 */}
                            <Box display="flex" gap={3} flexWrap="wrap">
                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Frequency <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledSelect
                                        fullWidth
                                        name="frequency"
                                        value={formData.frequency}
                                        onChange={handleFrequencyChange}
                                        displayEmpty
                                        error={!!errors.frequency}
                                    >
                                        <MenuItem value="" disabled>Select Frequency</MenuItem>
                                        {frequencies.map((freq) => (
                                            <MenuItem key={freq.id} value={freq.name}>
                                                {freq.name}
                                            </MenuItem>
                                        ))}
                                    </StyledSelect>
                                    {errors.frequency && <FormHelperText error>{errors.frequency}</FormHelperText>}
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Duration <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        fullWidth
                                        type="time"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleChange}
                                        inputProps={{ step: 1 }}
                                    />
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Monthly Sessions Count <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        fullWidth
                                        name="monthly_sessions"
                                        placeholder="10"
                                        value={formData.monthly_sessions}
                                        onChange={handleChange}
                                        error={!!errors.monthly_sessions}
                                        helperText={errors.monthly_sessions}
                                    />
                                </Box>
                            </Box>

                            {/* Conditional Selected Days Field */}
                            {requiresDaysSelection() && (
                                <DaysSelector
                                    selectedDays={selectedDays}
                                    onChange={handleDaysChange}
                                    maxDays={maxDaysForFrequency()}
                                    label={`Selected Days (${maxDaysForFrequency()} days max)`}
                                    error={errors.selected_days}
                                />
                            )}

                            {/* Row 3 (Moved from Scheduler) */}
                            <Box display="flex" gap={3} flexWrap="wrap">
                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Start Date <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        type="date"
                                        fullWidth
                                        name="start_date"
                                        value={formData.start_date}
                                        onChange={handleChange}
                                        error={!!errors.start_date}
                                        helperText={errors.start_date}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>End Date <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        type="date"
                                        fullWidth
                                        name="end_date"
                                        value={formData.end_date}
                                        onChange={handleChange}
                                        error={!!errors.end_date}
                                        helperText={errors.end_date}
                                        InputLabelProps={{ shrink: true }}
                                    />
                                </Box>
                            </Box>

                            {/* Row 4 (Moved from Scheduler) */}
                            <Box display="flex" gap={3} flexWrap="wrap">
                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Start Time <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        type="time"
                                        fullWidth
                                        name="start_time"
                                        value={formData.start_time}
                                        onChange={handleChange}
                                        error={!!errors.start_time}
                                        helperText={errors.start_time}
                                        InputLabelProps={{ shrink: true }}
                                        inputProps={{ step: 1 }}
                                    />
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>End Time <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        type="time"
                                        fullWidth
                                        name="end_time"
                                        value={formData.end_time}
                                        onChange={handleChange}
                                        error={!!errors.end_time}
                                        helperText={errors.end_time}
                                        InputLabelProps={{ shrink: true }}
                                        inputProps={{ step: 1 }}
                                    />
                                </Box>
                            </Box>

                            {/* Row 5 */}
                            <Box display="flex" gap={3} flexWrap="wrap">
                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Monthly Fee <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        fullWidth
                                        name="fees"
                                        placeholder="2500"
                                        value={formData.fees}
                                        onChange={handleChange}
                                        error={!!errors.fees}
                                        helperText={errors.fees}
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                        }}
                                    />
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Batch count <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledTextField
                                        fullWidth
                                        name="batch_count"
                                        placeholder="10"
                                        value={formData.batch_count}
                                        onChange={handleChange}
                                        error={!!errors.batch_count}
                                        helperText={errors.batch_count}
                                    />
                                </Box>

                                <Box flex={1} minWidth="250px">
                                    <FormLabel>Branch <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                    <StyledSelect
                                        fullWidth
                                        name="branch_id"
                                        value={formData.branch_id}
                                        onChange={handleChange}
                                        displayEmpty
                                        error={!!errors.branch_id}
                                    >
                                        <MenuItem value="" disabled>Select Branch</MenuItem>
                                        {branches.map((branch) => (
                                            <MenuItem key={branch.id} value={branch.branch_id.toString()}>
                                                {branch.branch_name}
                                            </MenuItem>
                                        ))}
                                    </StyledSelect>
                                    {errors.branch_id && <FormHelperText error>{errors.branch_id}</FormHelperText>}
                                </Box>
                            </Box>

                            {/* Description */}
                            <Box>
                                <FormLabel>Description</FormLabel>
                                <StyledTextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    name="description"
                                    placeholder="Will Display here"
                                    value={formData.description}
                                    onChange={handleChange}
                                />
                            </Box>
                        </Box>
                    )}

                    {/* ---------------- TAB 2 ---------------- */}
                    {tabValue === 1 && (
                        <Box display="flex" flexDirection="column" gap={3}>
                            <Box>
                                <FormLabel>Class Type</FormLabel>
                                <RadioGroup row name="mode" value={formData.mode} onChange={handleChange}>
                                    <FormControlLabel value="online" control={<Radio sx={{ color: '#F97316', '&.Mui-checked': { color: '#F97316' } }} />} label="Online" />
                                    <FormControlLabel value="offline" control={<Radio sx={{ color: '#F97316', '&.Mui-checked': { color: '#F97316' } }} />} label="Offline" />
                                    <FormControlLabel value="recorded" control={<Radio sx={{ color: '#F97316', '&.Mui-checked': { color: '#F97316' } }} />} label="Recorded" />
                                </RadioGroup>
                            </Box>

                            <Box>
                                <FormLabel>Tutor <span style={{ color: '#EF4444' }}>*</span></FormLabel>
                                {fetchingTutors ? (
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <CircularProgress size={20} sx={{ color: "#F97316" }} />
                                        <Typography variant="body2">Fetching available tutors...</Typography>
                                    </Box>
                                ) : (
                                    <>
                                        <StyledSelect
                                            fullWidth
                                            name="tutor_id"
                                            value={formData.tutor_id}
                                            onChange={handleChange}
                                            displayEmpty
                                            error={!!errors.tutor_id}
                                        >
                                            <MenuItem value="" disabled>Select Tutor</MenuItem>
                                            {tutors.length > 0 ? (
                                                tutors.map((tutor) => (
                                                    <MenuItem key={tutor.id} value={tutor.id.toString()}>
                                                        {tutor.tutor_name || tutor.full_name || "Unknown Tutor"}
                                                    </MenuItem>
                                                ))
                                            ) : (
                                                <MenuItem disabled>No tutors available for this slot</MenuItem>
                                            )}
                                        </StyledSelect>
                                        {errors.tutor_id && <FormHelperText error>{errors.tutor_id}</FormHelperText>}
                                    </>
                                )}
                            </Box>
                        </Box>
                    )}
                </Box>

                {/* Footer */}
                <Box display="flex" justifyContent="flex-end" gap={2} px={4} py={3} sx={{ borderTop: '1px solid #E5E7EB' }}>
                    <Button
                        variant="outlined"
                        onClick={() => navigate("/batches")}
                        sx={{
                            borderRadius: "50px",
                            px: 5,
                            fontWeight: 600,
                            color: "#FF4D4D",
                            borderColor: "#FF4D4D",
                            "&:hover": { borderColor: "#FF4D4D", bgcolor: "rgba(255, 77, 77, 0.04)" }
                        }}
                    >
                        Cancel
                    </Button>

                    {tabValue === 0 ? (
                        <Button
                            variant="contained"
                            onClick={handleNext}
                            disabled={loading || fetchingTutors}
                            sx={{
                                borderRadius: "50px",
                                px: 6,
                                backgroundColor: "#F97316",
                                "&:hover": { backgroundColor: "#EA580C" }
                            }}
                        >
                            {fetchingTutors ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Next"}
                        </Button>
                    ) : (
                        <Box display="flex" gap={2}>
                            <Button
                                variant="outlined"
                                onClick={() => setTabValue(0)}
                                sx={{
                                    borderRadius: "50px",
                                    px: 5,
                                    fontWeight: 600,
                                    color: "#F97316",
                                    borderColor: "#F97316",
                                }}
                            >
                                Back
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleSubmit}
                                disabled={loading}
                                sx={{
                                    borderRadius: "50px",
                                    px: 6,
                                    backgroundColor: "#F97316",
                                    "&:hover": { backgroundColor: "#EA580C" }
                                }}
                            >
                                {loading ? <CircularProgress size={20} sx={{ color: "white" }} /> : "Update"}
                            </Button>
                        </Box>
                    )}
                </Box>
            </Paper>
            <ToastContainer position="top-right" />
        </Box>
    );
};

export default EditBatch;
