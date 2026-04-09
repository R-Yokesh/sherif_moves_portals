import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { GetAPI, PostAPI } from "../../ApiServices/ApiServices";
import {
  Box,
  Typography,
  Breadcrumbs,
  Link,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Select,
  MenuItem,
  IconButton,
  InputAdornment,
  CircularProgress,
  Alert,
  Tooltip,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";

import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SlideshowIcon from "@mui/icons-material/Slideshow";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import NewPagination from "../../commonComponents/PaginationComp/NewPagination";
import { DEFAULT_ROWS_PER_PAGE } from "../../config/paginationConfig";

/* ---------- Styled Components (Identical to your UI) ---------- */

const StyledTableCell = styled(TableCell)(() => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: "#FFD9B0",
    color: "#000",
    fontWeight: 600,
    fontSize: "14px",
    border: "none",
    whiteSpace: "nowrap",
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: "14px",
    color: "#333",
    padding: "10px 16px",
    borderBottom: "1px solid #f0f0f0",
  },
}));

const StyledTableRow = styled(TableRow)(({ isediting, isnew }) => ({
  "&:nth-of-type(even)": {
    backgroundColor: isediting === "true" || isnew === "true" ? "#FFF7F0" : "#fafafa",
  },
  "&:nth-of-type(odd)": {
    backgroundColor: isediting === "true" || isnew === "true" ? "#FFF7F0" : "#fff",
  },
  ...(isediting === "true" && { outline: "2px solid #F97316", outlineOffset: "-2px" }),
  ...(isnew === "true" && { outline: "2px dashed #F97316", outlineOffset: "-2px" }),
}));

const CustomInput = React.forwardRef(({ value, onClick, placeholder, isTime }, ref) => (
  <TextField
    size="small"
    fullWidth
    value={value}
    onClick={onClick}
    placeholder={placeholder}
    ref={ref}
    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", height: "40px" } }}
    InputProps={{
      endAdornment: isTime ? (
        <InputAdornment position="end">
          <AccessTimeIcon sx={{ fontSize: 18, color: "#999" }} />
        </InputAdornment>
      ) : null,
    }}
  />
));

/* ---------- Helper Functions ---------- */

const getDayOfWeek = (date) => {
  if (!date) return "";
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return days[new Date(date).getDay()];
};

const formatDate = (dateString) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
};

const formatTime = (timeString) => {
  if (!timeString || timeString === "-") return "-";
  const [hours, minutes] = timeString.split(":");
  const date = new Date();
  date.setHours(parseInt(hours), parseInt(minutes));
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
};

const parseTimeToDate = (timeStr) => {
  if (!timeStr || timeStr === "-") return null;
  const d = new Date();
  if (timeStr.includes("AM") || timeStr.includes("PM")) {
    const [time, modifier] = timeStr.split(" ");
    let [hours, minutes] = time.split(":");
    if (modifier === "PM" && hours !== "12") hours = String(parseInt(hours) + 12);
    if (modifier === "AM" && hours === "12") hours = "00";
    d.setHours(parseInt(hours), parseInt(minutes), 0);
  } else {
    const [hours, minutes] = timeString.split(":");
    d.setHours(parseInt(hours), parseInt(minutes), 0);
  }
  return d;
};

const formatAPIDate = (date) => (date instanceof Date ? date.toISOString().split("T")[0] : "");

const formatAPITime = (timeString) => {
  if (!timeString || timeString === "-") return "00:00:00";
  const date = parseTimeToDate(timeString);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:00`;
};

/* ================================================= */

const EditSessions = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: batchId } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [batchData, setBatchData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [tutors, setTutors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [branchId, setBranchId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [editRow, setEditRow] = useState({});
  const [showNewRow, setShowNewRow] = useState(false);
  const [newRow, setNewRow] = useState({ rawDate: null, startTime: "", endTime: "", chapter: "Mobility", mode: "online", tutor_id: null });

  const [entriesPerPage, setEntriesPerPage] = useState(DEFAULT_ROWS_PER_PAGE || 10);
  const [currentPage, setCurrentPage] = useState(1);

  /* ---- Integrated Fetch ---- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        // 1. Fetch Batch Details (Header)
        const batchRes = await GetAPI(`/admin/batches/${batchId}`, { Authorization: `Bearer ${token}` });
        if (batchRes?.success) {
          setBatchData(batchRes.data.batch);
          setBranchId(batchRes.data.batch.branch_id);
        }

        // 2. Fetch Sessions List (The Integration)
        const sessionRes = await GetAPI(`/admin/sessions/list/${batchId}`, { Authorization: `Bearer ${token}` });
        if (sessionRes?.success) {
          const mapped = sessionRes.data.map((s) => ({
            ...s,
            date: formatDate(s.session_date),
            rawDate: new Date(s.session_date),
            startTime: formatTime(s.start_time),
            endTime: formatTime(s.end_time),
            mode: s.mode.charAt(0).toUpperCase() + s.mode.slice(1),
            tutor: s.tutor_name || "-",
            isNew: false,
          }));
          setSessions(mapped);
        }

        // 3. Tutors
        const tutorRes = await GetAPI("/admin/tutors");
        if (tutorRes?.success) setTutors(tutorRes.data || []);

      } catch (err) {
        setError("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    if (batchId) fetchData();
  }, [batchId]);

  const isPastSession = (date) => {
    const sessionDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return sessionDate < today;
  };

  /* ---- Action Handlers ---- */
  const handleEditClick = (row) => {
    if (isPastSession(row.rawDate)) {
      setError("Cannot edit sessions that are in the past.");
      return;
    }
    setEditingId(row.id);
    setEditRow({ ...row });
  };

  const handleEditSave = (id) => {
    const selectedTutor = tutors.find((t) => t.id === editRow.tutor_id);
    setSessions((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, ...editRow, tutor: selectedTutor ? selectedTutor.tutor_name : s.tutor } : s
      )
    );
    setEditingId(null);
  };

  const handleNewRowSave = () => {
    const selectedTutor = tutors.find((t) => t.id === newRow.tutor_id);
    const entry = {
      id: `new-${Date.now()}`,
      batch_id: Number(batchId),
      branch_id: branchId,
      date: newRow.rawDate ? formatDate(newRow.rawDate) : "-",
      rawDate: newRow.rawDate || new Date(),
      startTime: newRow.startTime || "-",
      endTime: newRow.endTime || "-",
      chapter: newRow.chapter || "Mobility",
      mode: newRow.mode.charAt(0).toUpperCase() + newRow.mode.slice(1),
      tutor: selectedTutor ? selectedTutor.tutor_name : "-",
      tutor_id: newRow.tutor_id,
      status: "scheduled",
      isNew: true,
    };
    setSessions((prev) => [entry, ...prev]);
    setShowNewRow(false);
    setNewRow({ rawDate: null, startTime: "", endTime: "", chapter: "Mobility", mode: "online", tutor_id: null });
  };

  /* ---- Bulk Save Logic ---- */
  const handleSaveAll = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);

    try {
      // Map entire session state to requested format
      const finalSessionsArray = sessions.map((s) => ({
        id: String(s.id).startsWith("new-") ? null : Number(s.id),
        batch_id: Number(batchId),
        branch_id: Number(branchId),
        session_date: formatAPIDate(s.rawDate),
        day_of_week: getDayOfWeek(s.rawDate),
        start_time: formatAPITime(s.startTime),
        end_time: formatAPITime(s.endTime),
        chapter: s.chapter,
        mode: s.mode.toLowerCase(),
        tutor_id: Number(s.tutor_id),
        video_id: s.video_id || null,
        status: s.status || "scheduled"
      }));

      const payload = {
        batch_id: Number(batchId),
        branch_id: Number(branchId),
        sessions: finalSessionsArray
      };

      const res = await PostAPI({ url: "/admin/sessions/bulk-save", data: payload });

      if (res?.success) {
        navigate(-1);
      } else {
        setError(res?.message || "Unable to save sessions.");
      }
    } catch (err) {
      setError("Error while saving. Please check your data.");
    } finally {
      setSaving(false);
    }
  };

  const totalPages = useMemo(() => Math.ceil(sessions.length / entriesPerPage), [sessions.length, entriesPerPage]);
  const paginatedSessions = useMemo(() => sessions.slice((currentPage - 1) * entriesPerPage, currentPage * entriesPerPage), [sessions, currentPage, entriesPerPage]);

  /* ---- Helper Renderers ---- */
  const renderDateCell = (val, onChange) => (
    <DatePicker selected={val} onChange={onChange} dateFormat="dd/MM/yyyy" minDate={new Date()} customInput={<CustomInput placeholder="Select Date" />} />
  );
  const renderTimeCell = (val, onChange, placeholder) => (
    <DatePicker
      selected={parseTimeToDate(val)}
      onChange={(d) => onChange(d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }))}
      showTimeSelect showTimeSelectOnly timeIntervals={15} dateFormat="h:mm aa"
      customInput={<CustomInput isTime placeholder={placeholder} />}
    />
  );
  const renderSelectCell = (val, onChange, options) => (
    <Select size="small" fullWidth value={val} displayEmpty onChange={(e) => onChange(e.target.value)} sx={{ borderRadius: "8px", height: "40px" }}>
      {options.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)}
    </Select>
  );
  const renderTutorCell = (val, onChange) => (
    <Select size="small" fullWidth value={val || ""} displayEmpty onChange={(e) => onChange(e.target.value)} sx={{ borderRadius: "8px", height: "40px" }}>
      {tutors.map((t) => <MenuItem key={t.id} value={t.id}>{t.tutor_name} ({t.id})</MenuItem>)}
    </Select>
  );

  if (loading) return <Box p={3} minHeight="100vh" display="flex" justifyContent="center" alignItems="center"><CircularProgress sx={{ color: "#F97316" }} /></Box>;

  return (
    <Box>
      <HeaderPart title="" />
      <Box sx={{ p: 3, backgroundColor: "#f9fafb", minHeight: "100vh" }}>

        {/* Breadcrumb */}
        <Box display="flex" alignItems="center" mb={2}>
          <IconButton size="small" sx={{ mr: 1, border: "1px solid #ddd" }} onClick={() => navigate(-1)}>
            <ArrowBackIosNewIcon sx={{ fontSize: 12 }} />
          </IconButton>
          <Breadcrumbs sx={{ fontSize: "14px" }}>
            <Link underline="hover" color="inherit" onClick={() => navigate(-1)} sx={{ cursor: "pointer" }}>Batches</Link>
            <Typography color="text.primary" sx={{ fontWeight: 600 }}>Edit Session</Typography>
          </Breadcrumbs>
        </Box>

        <Typography variant="h5" sx={{ color: "#F97316", fontWeight: 700, mb: 3 }}>Edit Session</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

        {/* Batch Details (Read Only) */}
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: "12px", backgroundColor: "#fff" }}>
          <Box sx={{ display: "inline-flex", px: 1.5, py: 0.4, borderRadius: "20px", backgroundColor: "#FFF1E7", border: "1px solid #FFD8B1", mb: 1.5 }}>
            <Typography sx={{ fontSize: "11px", fontWeight: 700, color: "#F97316" }}>BATCH DETAILS · READ ONLY</Typography>
          </Box>
          <Box display="flex" gap={4} flexWrap="wrap">
            <Box>
              <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#9CA3AF" }}>BATCH NAME</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>{batchData?.batch_name || "-"}</Typography>
            </Box>
            <Box>
              <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#9CA3AF" }}>TUTOR</Typography>
              <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>{batchData?.tutor_name || "-"}</Typography>
            </Box>
          </Box>
        </Paper>

        {/* Sessions Table */}
        <Paper variant="outlined" sx={{ borderRadius: "12px", overflow: "hidden" }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" px={2} py={1.5} borderBottom="1px solid #F3F4F6" bgcolor="#fff">
            <Typography sx={{ fontSize: "14px", fontWeight: 700 }}>Sessions</Typography>
            <Button variant="outlined" startIcon={<AddIcon />} onClick={() => setShowNewRow(true)} sx={{ color: "#F97316", borderColor: "#F97316", textTransform: "none", borderRadius: "8px" }}>
              Add Session
            </Button>
          </Box>

          <TableContainer>
            <Table sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <StyledTableCell>Date</StyledTableCell>
                  <StyledTableCell>Start Time</StyledTableCell>
                  <StyledTableCell>End Time</StyledTableCell>
                  <StyledTableCell>Chapter</StyledTableCell>
                  <StyledTableCell>Mode</StyledTableCell>
                  <StyledTableCell>Tutor</StyledTableCell>
                  <StyledTableCell align="center">Action</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {showNewRow && (
                  <StyledTableRow isnew="true">
                    <StyledTableCell>{renderDateCell(newRow.rawDate, (d) => setNewRow({ ...newRow, rawDate: d }))}</StyledTableCell>
                    <StyledTableCell>{renderTimeCell(newRow.startTime, (v) => setNewRow({ ...newRow, startTime: v }), "Start")}</StyledTableCell>
                    <StyledTableCell>{renderTimeCell(newRow.endTime, (v) => setNewRow({ ...newRow, endTime: v }), "End")}</StyledTableCell>
                    <StyledTableCell>{renderSelectCell(newRow.chapter, (v) => setNewRow({ ...newRow, chapter: v }), ["Mobility", "Strength", "Flexibility"])}</StyledTableCell>
                    <StyledTableCell>{renderSelectCell(newRow.mode, (v) => setNewRow({ ...newRow, mode: v }), ["online", "offline"])}</StyledTableCell>
                    <StyledTableCell>{renderTutorCell(newRow.tutor_id, (v) => setNewRow({ ...newRow, tutor_id: v }))}</StyledTableCell>
                    <StyledTableCell align="center">
                      <Box display="flex" justifyContent="center" gap={1}>
                        <IconButton size="small" onClick={handleNewRowSave} sx={{ backgroundColor: "#F97316", color: "#fff" }}><CheckIcon fontSize="small" /></IconButton>
                        <IconButton size="small" onClick={() => setShowNewRow(false)} sx={{ backgroundColor: "#eee" }}><CloseIcon fontSize="small" /></IconButton>
                      </Box>
                    </StyledTableCell>
                  </StyledTableRow>
                )}

                {paginatedSessions.map((row) => {
                  const isEditing = editingId === row.id;
                  const isPast = isPastSession(row.rawDate);
                  return (
                    <StyledTableRow key={row.id} isediting={isEditing ? "true" : "false"}>
                      <StyledTableCell>{isEditing ? renderDateCell(editRow.rawDate, (d) => setEditRow({ ...editRow, rawDate: d })) : row.date}</StyledTableCell>
                      <StyledTableCell>{isEditing ? renderTimeCell(editRow.startTime, (v) => setEditRow({ ...editRow, startTime: v }), row.startTime) : row.startTime}</StyledTableCell>
                      <StyledTableCell>{isEditing ? renderTimeCell(editRow.endTime, (v) => setEditRow({ ...editRow, endTime: v }), row.endTime) : row.endTime}</StyledTableCell>
                      <StyledTableCell>{isEditing ? renderSelectCell(editRow.chapter, (v) => setEditRow({ ...editRow, chapter: v }), ["Mobility", "Strength", "Flexibility"]) : row.chapter}</StyledTableCell>
                      <StyledTableCell>{isEditing ? renderSelectCell(editRow.mode.toLowerCase(), (v) => setEditRow({ ...editRow, mode: v }), ["online", "offline"]) : row.mode}</StyledTableCell>
                      <StyledTableCell>{isEditing ? renderTutorCell(editRow.tutor_id, (v) => setEditRow({ ...editRow, tutor_id: v })) : row.tutor}</StyledTableCell>
                      <StyledTableCell align="center">
                        <Box display="flex" justifyContent="center" gap={0.5}>
                          {isEditing ? (
                            <>
                              <IconButton size="small" onClick={() => handleEditSave(row.id)} sx={{ backgroundColor: "#F97316", color: "#fff" }}><CheckIcon fontSize="small" /></IconButton>
                              <IconButton size="small" onClick={() => setEditingId(null)} sx={{ backgroundColor: "#eee" }}><CloseIcon fontSize="small" /></IconButton>
                            </>
                          ) : !isPast ? (
                            <>
                              <IconButton size="small" onClick={() => handleEditClick(row)} sx={{ color: "#F97316" }}><EditIcon fontSize="small" /></IconButton>
                              <IconButton size="small" onClick={() => setSessions(sessions.filter(s => s.id !== row.id))} sx={{ color: "#EF4444" }}><DeleteOutlineIcon fontSize="small" /></IconButton>
                            </>
                          ) : (
                            <Typography sx={{ fontSize: "12px", color: "#9CA3AF" }}>Completed</Typography>
                          )}
                        </Box>
                      </StyledTableCell>
                    </StyledTableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Pagination Footer */}
          <Box px={2} py={2} display="flex" justifyContent="space-between" alignItems="center" borderTop="1px solid #F3F4F6">
            <Box display="flex" alignItems="center" gap={1} sx={{ fontSize: "14px", color: "#6B7280" }}>
              <span>Entries</span>
              <TextField select size="small" value={entriesPerPage} onChange={(e) => { setEntriesPerPage(Number(e.target.value)); setCurrentPage(1); }} sx={{ width: 90 }} SelectProps={{ native: true }}>
                <option value={5}>05</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </TextField>
              <span>of {sessions.length}</span>
            </Box>
            <NewPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </Box>
        </Paper>

        <Box display="flex" justifyContent="flex-end" gap={2} mt={4}>
          <Button variant="outlined" onClick={() => navigate(-1)} sx={{ color: "#FF3B30", borderColor: "#FF3B30", borderRadius: "25px", width: 140 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveAll} disabled={saving} sx={{ backgroundColor: "#F97316", borderRadius: "25px", width: 140 }}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default EditSessions;