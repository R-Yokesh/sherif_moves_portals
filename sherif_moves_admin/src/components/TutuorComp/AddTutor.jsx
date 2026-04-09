import React, { useState, useEffect } from "react";
import {
    Box, Tabs, Tab, TextField, Button, Switch, MenuItem,
    Typography, Paper, InputAdornment, CircularProgress,
} from "@mui/material";
import {
    PersonOutline, Schedule, ArrowBackIos,
    CalendarToday, AccessTime,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
};

const FieldLabel = ({ label, required }) => (
    <Typography sx={{ fontWeight: 600, fontSize: "13px", color: "#222", mb: "7px", display: "flex", alignItems: "center" }}>
        {label}
        {required && <span style={{ color: "red", marginLeft: 3 }}>*</span>}
    </Typography>
);

const ErrMsg = ({ msg }) =>
    msg ? (
        <Typography sx={{ fontSize: "11.5px", color: "#d32f2f", mt: "4px", ml: "2px" }}>
            {msg}
        </Typography>
    ) : null;

const inp = (hasError) => ({
    "& .MuiOutlinedInput-root": {
        borderRadius: "8px",
        backgroundColor: "#fff",
        fontSize: "14px",
        "& fieldset": { borderColor: hasError ? "#d32f2f" : "#e2e2e2" },
        "&:hover fieldset": { borderColor: hasError ? "#d32f2f" : "#ccc" },
        "&.Mui-focused fieldset": { borderColor: hasError ? "#d32f2f" : "#FF7A22", borderWidth: "1.5px" },
        "&.Mui-disabled": { backgroundColor: "#f5f5f5" },
        "&.Mui-disabled fieldset": { borderColor: "#ebebeb" },
    },
    "& .MuiInputBase-input": { fontSize: "14px", color: "#333" },
    "& .MuiInputBase-input::placeholder": { color: "#bbb", fontSize: "14px" },
    "& .MuiInputBase-input.Mui-disabled": { WebkitTextFillColor: "#bbb" },
});

const CustomDatePicker = ({ selected, onChange, placeholder, hasError, minDate }) => (
    <div style={{ width: "100%" }}>
        <DatePicker
            selected={selected}
            onChange={onChange}
            placeholderText={placeholder}
            minDate={minDate}
            dateFormat="dd/MM/yyyy"
            customInput={
                <TextField
                    fullWidth
                    placeholder={placeholder}
                    error={hasError}
                    sx={inp(hasError)}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <CalendarToday sx={{ color: "#bbb", fontSize: "20px" }} />
                            </InputAdornment>
                        ),
                    }}
                />
            }
        />
    </div>
);

const CustomTimePicker = ({ selected, onChange, placeholder, disabled, hasError }) => (
    <div style={{ width: "100%" }}>
        <DatePicker
            selected={selected}
            onChange={onChange}
            showTimeSelect
            showTimeSelectOnly
            timeIntervals={30}
            timeCaption="Time"
            dateFormat="h:mm aa"
            placeholderText={placeholder}
            disabled={disabled}
            customInput={
                <TextField
                    fullWidth
                    size="small"
                    placeholder={placeholder}
                    disabled={disabled}
                    error={hasError}
                    sx={inp(hasError)}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position="end">
                                <AccessTime sx={{ color: "#bbb", fontSize: "18px" }} />
                            </InputAdornment>
                        ),
                    }}
                />
            }
        />
    </div>
);

const PillBtn = ({ children, outlined, onClick, disabled, loading, sx: extra = {} }) => (
    <Button
        variant={outlined ? "outlined" : "contained"}
        onClick={onClick}
        disabled={disabled || loading}
        disableElevation
        sx={{
            borderRadius: "25px",
            textTransform: "none",
            fontWeight: 700,
            fontSize: "14px",
            px: 5,
            py: 1.1,
            minWidth: 120,
            ...(outlined
                ? { color: "#FF7A22", borderColor: "#FF7A22", "&:hover": { borderColor: "#e66a1d", backgroundColor: "#fff8f5" } }
                : { backgroundColor: "#FF7A22", color: "#fff", "&:hover": { backgroundColor: "#e66a1d" } }),
            ...extra,
        }}
    >
        {loading
            ? <CircularProgress size={18} sx={{ color: outlined ? "#FF7A22" : "#fff" }} />
            : children}
    </Button>
);

const switchSx = {
    "& .MuiSwitch-switchBase.Mui-checked": { color: "#FF7A22" },
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#FF7A22" },
    "& .MuiSwitch-track": { backgroundColor: "#ccc" },
};

/* ══════════════════════════════════════════════ */
const AddTutor = () => {
    const [tab, setTab] = useState(0);
    const navigate = useNavigate();

    const [branches, setBranches] = useState([]);
    const [branchLoading, setBranchLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        tutor_name: "",
        email: "",
        contact_number: "",
        specialization: "",
        branch_id: "",
        branch_name: "",
        mode: "",
        start_date: null,
        end_date: null,
        availability: days.reduce((acc, day) => {
            acc[day] = { enabled: false, start_time: null, end_time: null };
            return acc;
        }, {}),
    });

    const [profileErrors, setProfileErrors] = useState({});
    const [availErrors, setAvailErrors] = useState({});

    /* ─── Fetch branches ─── */
    useEffect(() => {
        const fetchBranches = async () => {
            setBranchLoading(true);
            try {
                const res = await GetAPI("/admin/branch-admins/all", getAuthHeaders());
                if (res?.success && Array.isArray(res.data)) {
                    // De-duplicate by branch_id — multiple admins can share the same branch
                    const seen = new Set();
                    const unique = res.data.reduce((acc, item) => {
                        if (item.branch_id && !seen.has(item.branch_id)) {
                            seen.add(item.branch_id);
                            acc.push({ branch_id: item.branch_id, branch_name: item.branch_name });
                        }
                        return acc;
                    }, []);
                    setBranches(unique);
                }
            } catch (err) {
                toast.error("Failed to load branches. Please refresh.");
            } finally {
                setBranchLoading(false);
            }
        };
        fetchBranches();
    }, []);

    const set = (field, value) => {
        setFormData(p => ({ ...p, [field]: value }));
        setProfileErrors(e => ({ ...e, [field]: "" }));
    };

    const toggleDay = (day) =>
        setFormData(p => ({
            ...p,
            availability: {
                ...p.availability,
                [day]: { ...p.availability[day], enabled: !p.availability[day].enabled },
            },
        }));

    const setTime = (day, field, value) => {
        setFormData(p => ({
            ...p,
            availability: {
                ...p.availability,
                [day]: { ...p.availability[day], [field]: value },
            },
        }));
        setAvailErrors(e => ({ ...e, [`${day}_${field}`]: "" }));
    };

const validateProfile = () => {
    const errs = {};
    if (!formData.tutor_name.trim()) errs.tutor_name = "Tutor name is required.";

    if (!formData.contact_number.trim())
        errs.contact_number = "Contact number is required.";
    else if (!/^\d{10}$/.test(formData.contact_number))
        errs.contact_number = "Enter a valid 10-digit number.";

    if (!formData.email.trim())
        errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        errs.email = "Enter a valid email address.";

    if (!formData.branch_id)
        errs.branch = "Please select a branch.";

    setProfileErrors(errs);
    return Object.keys(errs).length === 0;
};

    const validateAvailability = () => {
        const errs = {};
        if (!formData.mode) errs.mode = "Please select a mode.";
        if (!formData.start_date) errs.start_date = "Start date is required.";
        if (!formData.end_date) errs.end_date = "End date is required.";
        if (formData.start_date && formData.end_date && formData.end_date < formData.start_date)
            errs.end_date = "End date must be after start date.";

        const anyEnabled = days.some(d => formData.availability[d].enabled);
        if (!anyEnabled) errs.days = "Please enable at least one day.";

        days.forEach(day => {
            const { enabled, start_time, end_time } = formData.availability[day];
            if (enabled) {
                if (!start_time) errs[`${day}_start_time`] = "Required";
                if (!end_time) errs[`${day}_end_time`] = "Required";
                if (start_time && end_time && end_time < start_time)
                    errs[`${day}_end_time`] = "Must be after start";
            }
        });

        setAvailErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleNext = () => {
        if (validateProfile()) setTab(1);
    };

    const handleSave = async () => {
        if (!validateAvailability()) return;

        const availabilityPayload = days
            .filter(day => formData.availability[day].enabled)
            .map(day => ({
                mode: formData.mode,
                availability_start_date: format(formData.start_date, "yyyy-MM-dd"),
                availability_end_date: format(formData.end_date, "yyyy-MM-dd"),
                day_name: day,
                start_time: format(formData.availability[day].start_time, "HH:mm"),
                end_time: format(formData.availability[day].end_time, "HH:mm"),
                is_enabled: true,
            }));

        const payload = {
            tutor_name: formData.tutor_name.trim(),
            email: formData.email.trim(),
            contact_number: formData.contact_number.trim(),
            branch_id: formData.branch_id,
            availability: availabilityPayload,
        };

        setSubmitting(true);
        try {
            const res = await PostAPI({
                url: "/admin/tutors/onboard",
                data: payload,
                headers: getAuthHeaders(),
            });

            if (res?.success) {
                toast.success(res.message || "Tutor onboarded successfully!");
                setTimeout(() => navigate(-1), 1500); // slight delay so toast is visible
            }
        } catch (err) {
            toast.error(err?.message || "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    /* ─── Day card ─── */
    const DayCard = ({ day }) => {
        const { enabled, start_time, end_time } = formData.availability[day];
        const startErr = availErrors[`${day}_start_time`];
        const endErr = availErrors[`${day}_end_time`];

        return (
            <Box sx={{ flex: 1, border: "1px solid #e8e8e8", borderRadius: "10px", p: "14px 16px", backgroundColor: "#fafafa", minWidth: 0 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 1.5 }}>
                    <Switch checked={enabled} onChange={() => toggleDay(day)} size="small" sx={switchSx} />
                    <Typography sx={{ fontWeight: 700, fontSize: "13px", color: "#333" }}>{day}</Typography>
                </Box>

                <Box sx={{ mb: 1.5 }}>
                    <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#444", mb: "5px" }}>Start Time</Typography>
                    <CustomTimePicker
                        selected={start_time}
                        onChange={val => setTime(day, "start_time", val)}
                        disabled={!enabled}
                        placeholder="Select Time"
                        hasError={!!startErr}
                    />
                    <ErrMsg msg={startErr} />
                </Box>

                <Box>
                    <Typography sx={{ fontSize: "12px", fontWeight: 600, color: "#444", mb: "5px" }}>End Time</Typography>
                    <CustomTimePicker
                        selected={end_time}
                        onChange={val => setTime(day, "end_time", val)}
                        disabled={!enabled}
                        placeholder="Select Time"
                        hasError={!!endErr}
                    />
                    <ErrMsg msg={endErr} />
                </Box>
            </Box>
        );
    };

    const row1 = days.slice(0, 4);
    const row2 = days.slice(4);

    return (
        <Box sx={{ backgroundColor: "#fbfbfb", minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>

            {/* Toast container — place once at root level */}
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnHover
                draggable
                theme="light"
            />

            <HeaderPart title="Add Tutor" />

            <Box sx={{ px: 4, pt: 3, pb: 5 }}>
                <Box
                    onClick={() => navigate(-1)}
                    sx={{ display: "flex", alignItems: "center", gap: "3px", mb: 1.5, cursor: "pointer", width: "fit-content", "&:hover .bc": { color: "#FF7A22" } }}
                >
                    <ArrowBackIos sx={{ fontSize: "12px", color: "#999" }} />
                    <Typography className="bc" sx={{ fontSize: "13px", color: "#999", transition: "color .2s" }}>
                        Tutor&nbsp;/&nbsp;<strong style={{ color: "#555", fontWeight: 700 }}>Add Tutor</strong>
                    </Typography>
                </Box>

                <Typography sx={{ fontWeight: 700, fontSize: "24px", color: "#FF7A22", mb: 2.5 }}>
                    Add Tutor
                </Typography>

                <Tabs
                    value={tab}
                    onChange={(_, v) => setTab(v)}
                    TabIndicatorProps={{ style: { backgroundColor: "#FF7A22", height: 2.5 } }}
                    sx={{
                        minHeight: "40px",
                        "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "14px", minHeight: "40px", minWidth: 130, color: "#999", gap: "6px" },
                        "& .Mui-selected": { color: "#FF7A22 !important" },
                    }}
                >
                    <Tab icon={<PersonOutline sx={{ fontSize: "17px" }} />} iconPosition="start" label="Profile" />
                    <Tab icon={<Schedule sx={{ fontSize: "17px" }} />} iconPosition="start" label="Availability" />
                </Tabs>

                <Paper elevation={0} sx={{ p: "32px 36px", border: "1px solid #e8e8e8", borderRadius: "0 12px 12px 12px", backgroundColor: "#fff", minHeight: "500px" }}>

                    {/* ══ PROFILE TAB ══ */}
                    {tab === 0 && (
                        <Box>
                            <Box sx={{ display: "flex", gap: "24px", mb: "20px" }}>
                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Tutor Name" required />
                                    <TextField
                                        fullWidth
                                        placeholder="Enter here"
                                        value={formData.tutor_name}
                                        onChange={e => set("tutor_name", e.target.value)}
                                        error={!!profileErrors.tutor_name}
                                        sx={inp(!!profileErrors.tutor_name)}
                                    />
                                    <ErrMsg msg={profileErrors.tutor_name} />
                                </Box>

                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Contact Number" required />
                                    <TextField
                                        fullWidth
                                        placeholder="Enter here"
                                        value={formData.contact_number}
                                        onChange={e => {
                                            const v = e.target.value.replace(/\D/g, "").slice(0, 10);
                                            set("contact_number", v);
                                        }}
                                        error={!!profileErrors.contact_number}
                                        sx={inp(!!profileErrors.contact_number)}
                                    />
                                    <ErrMsg msg={profileErrors.contact_number} />
                                </Box>

                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Email" required />
                                    <TextField
                                        fullWidth
                                        placeholder="Enter here"
                                        value={formData.email}
                                        onChange={e => set("email", e.target.value)}
                                        error={!!profileErrors.email}
                                        sx={inp(!!profileErrors.email)}
                                    />
                                    <ErrMsg msg={profileErrors.email} />
                                </Box>
                            </Box>

                            <Box sx={{ display: "flex", gap: "24px", mb: "24px" }}>
                                {/* <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Specialization" required />
                                    <TextField
                                        select
                                        fullWidth
                                        value={formData.specialization}
                                        onChange={e => set("specialization", e.target.value)}
                                        error={!!profileErrors.specialization}
                                        sx={inp(!!profileErrors.specialization)}
                                        SelectProps={{
                                            displayEmpty: true,
                                            renderValue: v => v || <span style={{ color: "#bbb" }}>Select</span>,
                                        }}
                                    >
                                        <MenuItem value="Ballet">Ballet</MenuItem>
                                        <MenuItem value="HipHop">HipHop</MenuItem>
                                        <MenuItem value="Contemporary">Contemporary</MenuItem>
                                        <MenuItem value="Jazz">Jazz</MenuItem>
                                    </TextField>
                                    <ErrMsg msg={profileErrors.specialization} />
                                </Box> */}

                                {/* Branch dropdown — from API */}
                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Branch" required />
                                    <TextField
                                        select
                                        fullWidth
                                        value={formData.branch_id}
                                        onChange={e => {
                                            const selected = branches.find(b => b.branch_id === e.target.value);
                                            setFormData(p => ({
                                                ...p,
                                                branch_id: e.target.value,
                                                branch_name: selected?.branch_name || "",
                                            }));
                                            setProfileErrors(er => ({ ...er, branch: "" }));
                                        }}
                                        error={!!profileErrors.branch}
                                        sx={inp(!!profileErrors.branch)}
                                        SelectProps={{
                                            displayEmpty: true,
                                            renderValue: v =>
                                                branchLoading
                                                    ? <span style={{ color: "#bbb" }}>Loading...</span>
                                                    : v
                                                        ? branches.find(b => b.branch_id === v)?.branch_name
                                                        : <span style={{ color: "#bbb" }}>Select branch</span>,
                                        }}
                                    >
                                        {branchLoading ? (
                                            <MenuItem disabled>
                                                <CircularProgress size={16} sx={{ mr: 1 }} /> Loading...
                                            </MenuItem>
                                        ) : branches.length === 0 ? (
                                            <MenuItem disabled>No branches found</MenuItem>
                                        ) : (
                                            branches.map(b => (
                                                <MenuItem key={b.branch_id} value={b.branch_id}>
                                                    {b.branch_name}
                                                </MenuItem>
                                            ))
                                        )}
                                    </TextField>
                                    <ErrMsg msg={profileErrors.branch} />
                                </Box>

                                <Box sx={{ flex: 1 }} />
                            </Box>

                            <Box sx={{ display: "flex", justifyContent: "flex-end", mt: "60px" }}>
                                <PillBtn onClick={handleNext}>Next</PillBtn>
                            </Box>
                        </Box>
                    )}

                    {/* ══ AVAILABILITY TAB ══ */}
                    {tab === 1 && (
                        <Box>
                            <Box sx={{ display: "flex", gap: "24px", mb: "28px" }}>
                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Mode" required />
                                    <TextField
                                        select
                                        fullWidth
                                        value={formData.mode}
                                        onChange={e => {
                                            set("mode", e.target.value);
                                            setAvailErrors(p => ({ ...p, mode: "" }));
                                        }}
                                        error={!!availErrors.mode}
                                        sx={inp(!!availErrors.mode)}
                                        SelectProps={{
                                            displayEmpty: true,
                                            renderValue: v => v || <span style={{ color: "#bbb" }}>Select mode</span>,
                                        }}
                                    >
                                        <MenuItem value="Online">Online</MenuItem>
                                        <MenuItem value="Offline">Offline</MenuItem>
                                    </TextField>
                                    <ErrMsg msg={availErrors.mode} />
                                </Box>

                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="Start Date" required />
                                    <CustomDatePicker
                                        selected={formData.start_date}
                                        onChange={val => {
                                            setFormData(p => ({ ...p, start_date: val }));
                                            setAvailErrors(p => ({ ...p, start_date: "" }));
                                        }}
                                        placeholder="Select date"
                                        hasError={!!availErrors.start_date}
                                    />
                                    <ErrMsg msg={availErrors.start_date} />
                                </Box>

                                <Box sx={{ flex: 1 }}>
                                    <FieldLabel label="End Date" required />
                                    <CustomDatePicker
                                        selected={formData.end_date}
                                        onChange={val => {
                                            setFormData(p => ({ ...p, end_date: val }));
                                            setAvailErrors(p => ({ ...p, end_date: "" }));
                                        }}
                                        placeholder="Select date"
                                        hasError={!!availErrors.end_date}
                                        minDate={formData.start_date}
                                    />
                                    <ErrMsg msg={availErrors.end_date} />
                                </Box>
                            </Box>

                            {availErrors.days && (
                                <Typography sx={{ fontSize: "12px", color: "#d32f2f", mb: "10px" }}>
                                    {availErrors.days}
                                </Typography>
                            )}

                            <Box sx={{ display: "flex", gap: "14px", mb: "14px" }}>
                                {row1.map(day => <DayCard key={day} day={day} />)}
                            </Box>

                            <Box sx={{ display: "flex", gap: "14px", mb: "14px" }}>
                                {row2.map(day => <DayCard key={day} day={day} />)}
                                <Box sx={{ flex: 1 }} />
                            </Box>

                            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: "12px", mt: "40px" }}>
                                <PillBtn outlined onClick={() => setTab(0)} disabled={submitting}>Cancel</PillBtn>
                                <PillBtn onClick={handleSave} loading={submitting}>Save</PillBtn>
                            </Box>
                        </Box>
                    )}
                </Paper>
            </Box>
        </Box>
    );
};

export default AddTutor;