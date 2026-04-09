import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  Popover,
  Stack,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import SchoolIcon from "@mui/icons-material/School";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideo";
import WifiOffIcon from "@mui/icons-material/WifiOff";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import PreRecordVideoModal from "../../commonComponents/PopupModals/PreRecordVideoModal";
import { PostAPI } from "../../apiServices/ApiServices";

/* ---------- Styled Components ---------- */

const CalendarContainer = styled(Paper)(() => ({
  borderRadius: "12px",
  border: "1px solid #E0E0E0",
  overflow: "hidden",
  margin: "0 16px",
  boxShadow: "none",
}));

const DayHeader = styled(Box)({
  padding: "12px",
  textAlign: "center",
  fontWeight: 600,
  fontSize: "12px",
  color: "#333",
  borderBottom: "1px solid #E0E0E0",
  textTransform: "uppercase",
});

const DateCell = styled(Box)(({ isCurrentMonth }) => ({
  minHeight: "100px",
  borderRight: "1px solid #E0E0E0",
  borderBottom: "1px solid #E0E0E0",
  padding: "8px",
  backgroundColor: isCurrentMonth ? "#fff" : "#FAFAFA",
  "&:last-child": { borderRight: "none" },
  display: "flex",
  flexDirection: "column",
  gap: "4px",
}));

const StatusDot = styled("span")(({ color }) => ({
  height: "10px",
  width: "10px",
  backgroundColor: color,
  borderRadius: "50%",
  display: "inline-block",
  marginRight: "6px",
}));

/* ---------- Helpers ---------- */

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const WEEKDAYS = ["MON","TUE","WED","THU","FRI","SAT","SUN"];

const getModeColor = (mode) => {
  switch (mode?.toLowerCase()) {
    case "online":
    case "online live":   return "#2E7D32";
    case "offline":
    case "physical":      return "#B8860B";
    case "pre_record":
    case "pre-recorded":
    case "prerecorded":   return "#ED6C02";
    default:              return "#2E7D32";
  }
};

const getModeLabel = (mode) => {
  switch (mode?.toLowerCase()) {
    case "online":
    case "online live":   return "Online Live";
    case "offline":
    case "physical":      return "Offline";
    case "pre_record":
    case "pre-recorded":
    case "prerecorded":   return "Pre-Recorded";
    default:              return mode ?? "Online Live";
  }
};

const formatTime = (timeStr) => {
  if (!timeStr) return "";
  const [hour, min] = timeStr.split(":");
  const d = new Date();
  d.setHours(Number(hour), Number(min));
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
};

const buildCalendarGrid = (year, month) => {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysInPrevMonth = new Date(year, month - 1, 0).getDate();
  const cells = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const m = month - 1 === 0 ? 12 : month - 1;
    const y = month - 1 === 0 ? year - 1 : year;
    cells.push({ day: d, isCurrentMonth: false, dateStr: `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}` });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, isCurrentMonth: true, dateStr: `${year}-${String(month).padStart(2,"0")}-${String(d).padStart(2,"0")}` });
  }

  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    const m = month + 1 === 13 ? 1 : month + 1;
    const y = month + 1 === 13 ? year + 1 : year;
    for (let d = 1; d <= needed; d++) {
      cells.push({ day: d, isCurrentMonth: false, dateStr: `${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}` });
    }
  }

  return cells;
};

const getTodayStr = () => {
  const t = new Date();
  return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
};

const isFutureSession = (dateString) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const sessionDate = new Date(dateString);
  sessionDate.setHours(0, 0, 0, 0);
  return sessionDate > today;
};

/* ---------- Component ---------- */

const Schedule = () => {
  const navigate = useNavigate();
  const today = new Date();

  const [currentMonth,    setCurrentMonth]    = useState(today.getMonth() + 1);
  const [currentYear,     setCurrentYear]     = useState(today.getFullYear());
  const [sessions,        setSessions]        = useState([]);
  const [sessionLoading,  setSessionLoading]  = useState(false);

  // Popover state
  const [anchorEl,  setAnchorEl]  = useState(null);
  const [hoverData, setHoverData] = useState(null);

  // PreRecordVideoModal state — mirrors Dashboard
  const [openVideoModal,   setOpenVideoModal]   = useState(false);
  const [selectedSession,  setSelectedSession]  = useState(null);
  const [batchData,        setBatchData]        = useState(null);

  const todayStr = getTodayStr();

  const toastConfig = {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    theme: "light",
  };

  /* ---- Fetch sessions ---- */
  useEffect(() => {
    const token = localStorage.getItem("token");
    PostAPI(
      {
        url: "/student/schedule",
        data: { month: currentMonth, year: currentYear },
        headers: { Authorization: `Bearer ${token}` },
      },
      (res) => {
        if (res?.success && res?.data?.sessions) {
          setSessions(res.data.sessions);
          // capture batch info if API returns it (same shape as dashboard)
          if (res.data.batch) setBatchData(res.data.batch);
        } else {
          setSessions([]);
        }
      }
    );
  }, [currentMonth, currentYear]);

  /* ---- Join live session — identical to Dashboard ---- */
  const joinSession = (sessionId) => {
    const token = localStorage.getItem("token");
    setSessionLoading(true);
    PostAPI(
      {
        url: "/session/join",
        data: { session_id: sessionId },
        headers: { Authorization: `Bearer ${token}` },
      },
      (response) => {
        setSessionLoading(false);
        if (response && response.appId) {
          toast.success("Joining live session...", toastConfig);
          navigate("/online-live", {
            state: { sessionId, sessionData: response },
          });
        } else {
          toast.error(
            response?.message || "Failed to join session. It might not be active.",
            toastConfig
          );
        }
      }
    );
  };

  /* ---- Month navigation ---- */
  const handlePrevMonth = () => {
    if (currentMonth === 1) { setCurrentMonth(12); setCurrentYear((y) => y - 1); }
    else                    { setCurrentMonth((m) => m - 1); }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) { setCurrentMonth(1); setCurrentYear((y) => y + 1); }
    else                     { setCurrentMonth((m) => m + 1); }
  };

  /* ---- Popover open/close ---- */
  const handleSessionClick = (e, session) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
    setHoverData(session);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
    setHoverData(null);
  };

  /* ---- Main action — mirrors Dashboard.handleSessionClick ---- */
  const handleActionClick = (session) => {
    handlePopoverClose();

    const isLocked = isFutureSession(session.session_date);

    if (isLocked) {
      toast.info("This session is not available yet.", toastConfig);
      return;
    }

    const mode = session.mode?.toLowerCase();

    // Offline or Pre-Recorded → open PreRecordVideoModal
    if (mode === "offline" || mode === "pre_record") {
      const sessionItem = {
        mode: session.mode,
        date: (() => {
          const d = new Date(session.session_date);
          return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
        })(),
        time: `${formatTime(session.start_time)}–${formatTime(session.end_time)}`,
        startTimeRaw: formatTime(session.start_time),
        rawSession: session,
      };
      setSelectedSession(sessionItem);
      setOpenVideoModal(true);
      return;
    }

    // Online → join live session
    if (mode === "online") {
      joinSession(session.session_id);
    }
  };

  /* ---- Modal close ---- */
  const handleCloseModal = () => {
    setOpenVideoModal(false);
    setSelectedSession(null);
  };

  const open = Boolean(anchorEl);

  // Flip popover left if < 320px space on right
  const openLeft =
    anchorEl && anchorEl.getBoundingClientRect().right > window.innerWidth - 320;

  /* ---- Session map by UTC date ---- */
  const sessionMap = {};
  sessions.forEach((s) => {
    const d   = new Date(s.session_date);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
    if (!sessionMap[key]) sessionMap[key] = [];
    sessionMap[key].push(s);
  });

  const calendarCells = buildCalendarGrid(currentYear, currentMonth);

  // Is hoverData session today?
  const isHoverToday = hoverData
    ? (() => {
        const d   = new Date(hoverData.session_date);
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`;
        return key === todayStr;
      })()
    : false;

  const isHoverLocked = hoverData ? isFutureSession(hoverData.session_date) : false;
  const isOfflineMode = hoverData?.mode?.toLowerCase() === "offline";
  const isPreRecord   = hoverData?.mode?.toLowerCase() === "pre_record";

  // Button label + colour — mirrors Dashboard behaviour
  const getActionLabel = () => {
    if (isHoverLocked) return "Not Yet Available";
    if (isOfflineMode) return "View Session Info";
    if (isPreRecord)   return "Watch Recording";
    return isHoverToday ? "Join Now" : "Not Yet Available";
  };

  const isActionEnabled = !isHoverLocked && (isOfflineMode || isPreRecord || isHoverToday);

  return (
    <Box sx={{ pb: 4 }}>
      <HeaderPart title="Schedule" />
      <ToastContainer />

      {/* Session joining overlay */}
      {sessionLoading && (
        <Box sx={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
          bgcolor: "rgba(255,255,255,0.7)",
          display: "flex", justifyContent: "center", alignItems: "center",
          zIndex: 9999,
        }}>
          <CircularProgress sx={{ color: "#F97316" }} />
          <Typography sx={{ ml: 2, fontWeight: 500 }}>Connecting to Live Class...</Typography>
        </Box>
      )}

      {/* Legend */}
      <Stack direction="row" spacing={4} px={2} pt={2} pb={1} justifyContent="center">
        <Box display="flex" alignItems="center">
          <StatusDot color="#2E7D32" />
          <Typography fontSize="13px" color="#2E7D32" fontWeight={500}>Online Live</Typography>
        </Box>
        <Box display="flex" alignItems="center">
          <StatusDot color="#B8860B" />
          <Typography fontSize="13px" color="#B8860B" fontWeight={500}>Offline</Typography>
        </Box>
        <Box display="flex" alignItems="center">
          <StatusDot color="#ED6C02" />
          <Typography fontSize="13px" color="#ED6C02" fontWeight={500}>Pre-Recorded</Typography>
        </Box>
      </Stack>

      {/* Calendar Header */}
      <Box px={2} py={2} display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6" fontWeight={600}>
          {MONTH_NAMES[currentMonth - 1]}, {currentYear}
        </Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton
            size="small"
            onClick={handlePrevMonth}
            sx={{ border: "1px solid #E0E0E0", borderRadius: "8px" }}
          >
            <ChevronLeftIcon fontSize="small" />
          </IconButton>
          <Button
            variant="outlined"
            size="small"
            onClick={handleNextMonth}
            endIcon={<ChevronRightIcon />}
            sx={{
              textTransform: "none",
              borderRadius: "8px",
              color: "#000",
              borderColor: "#E0E0E0",
            }}
          >
            Next Month
          </Button>
        </Box>
      </Box>

      {/* Calendar Grid */}
      <CalendarContainer>
        <Box display="grid" gridTemplateColumns="repeat(7, 1fr)">
          {WEEKDAYS.map((day) => (
            <DayHeader key={day}>{day}</DayHeader>
          ))}

          {calendarCells.map((cell, idx) => {
            const cellSessions = sessionMap[cell.dateStr] || [];
            const isToday      = cell.dateStr === todayStr && cell.isCurrentMonth;

            return (
              <DateCell
                key={idx}
                isCurrentMonth={cell.isCurrentMonth}
                sx={{ border: isToday ? "1.5px solid #ED6C02" : "" }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Typography
                    fontSize="12px"
                    fontWeight={500}
                    color={cell.isCurrentMonth ? "#666" : "#ccc"}
                  >
                    {String(cell.day).padStart(2, "0")}
                  </Typography>
                  {isToday && (
                    <Box sx={{
                      bgcolor: "#ED6C02", color: "#fff",
                      fontSize: "9px", px: 0.8, borderRadius: "4px",
                    }}>
                      Today
                    </Box>
                  )}
                </Box>

                {cellSessions.map((session) => {
                  const color   = getModeColor(session.mode);
                  const locked  = isFutureSession(session.session_date);
                  return (
                    <Box
                      key={session.session_id}
                      onClick={(e) => handleSessionClick(e, session)}
                      sx={{
                        cursor: locked ? "not-allowed" : "pointer",
                        mt: 1,
                        opacity: locked ? 0.5 : 1,
                      }}
                    >
                      <Box display="flex" alignItems="center">
                        <StatusDot color={color} />
                        <Typography fontSize="12px" fontWeight={600} color={color}>
                          Schedule
                        </Typography>
                      </Box>
                      <Typography fontSize="10px" color="#666" sx={{ ml: 2 }}>
                        🕒 {formatTime(session.start_time)}
                      </Typography>
                    </Box>
                  );
                })}
              </DateCell>
            );
          })}
        </Box>
      </CalendarContainer>

      {/* POPOVER */}
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handlePopoverClose}
        anchorOrigin={{
          vertical: "center",
          horizontal: openLeft ? "left" : "right",
        }}
        transformOrigin={{
          vertical: "center",
          horizontal: openLeft ? "right" : "left",
        }}
        slotProps={{
          paper: {
            sx: {
              p: 2,
              width: 300,
              borderRadius: "16px",
              boxShadow: "0px 10px 30px rgba(0,0,0,0.1)",
              border: "1px solid #f0f0f0",
            },
          },
        }}
        disableRestoreFocus
      >
        {hoverData && (
          <Box position="relative">
            <IconButton
              size="small"
              onClick={handlePopoverClose}
              sx={{ position: "absolute", right: -15, top: -8 }}
            >
              <CloseIcon fontSize="small" sx={{ color: "red" }} />
            </IconButton>

            <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
              <CalendarMonthIcon sx={{ color: "#1976d2" }} />
              <Typography variant="subtitle1" fontWeight={700}>Schedule</Typography>
            </Stack>

            <Box sx={{ borderTop: "1px solid #f0f0f0", pt: 1.5 }}>
              <Stack spacing={1.5}>

                {/* Date + status badge */}
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography fontSize="13px" color="#666">
                    🕒 {(() => {
                      const d = new Date(hoverData.session_date);
                      return `${String(d.getUTCDate()).padStart(2,"0")}/${String(d.getUTCMonth()+1).padStart(2,"0")}/${d.getUTCFullYear()}`;
                    })()} — {formatTime(hoverData.start_time)}
                  </Typography>
                  <Typography
                    fontSize="12px"
                    fontWeight={600}
                    sx={{
                      px: 1,
                      py: 0.3,
                      borderRadius: "6px",
                      bgcolor: isHoverLocked
                        ? "#F3F4F6"
                        : isHoverToday
                          ? "#DCFCE7"
                          : "#FEF3C7",
                      color: isHoverLocked
                        ? "#9CA3AF"
                        : isHoverToday
                          ? "#16A34A"
                          : "#D97706",
                    }}
                  >
                    {isHoverLocked ? "Upcoming" : isHoverToday ? "Today" : "Past"}
                  </Typography>
                </Box>

                {/* Tutor */}
                <Box display="flex" alignItems="center" gap={1}>
                  <SchoolIcon fontSize="small" sx={{ color: "#666" }} />
                  <Typography fontSize="13px">{hoverData.tutor_name}</Typography>
                </Box>

                {/* Mode */}
                <Box display="flex" alignItems="center" gap={1}>
                  {isOfflineMode
                    ? <WifiOffIcon fontSize="small" sx={{ color: getModeColor(hoverData.mode) }} />
                    : isPreRecord
                      ? <OndemandVideoIcon fontSize="small" sx={{ color: getModeColor(hoverData.mode) }} />
                      : <PlayArrowIcon fontSize="small" sx={{ color: getModeColor(hoverData.mode) }} />
                  }
                  <Typography
                    fontSize="13px"
                    color={getModeColor(hoverData.mode)}
                    fontWeight={500}
                  >
                    {getModeLabel(hoverData.mode)}
                  </Typography>
                </Box>

                {/* Action button — same rules as Dashboard session click */}
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={
                    isOfflineMode
                      ? <WifiOffIcon />
                      : isPreRecord
                        ? <OndemandVideoIcon />
                        : <PlayArrowIcon />
                  }
                  disabled={!isActionEnabled}
                  onClick={() => handleActionClick(hoverData)}
                  sx={{
                    bgcolor: isActionEnabled
                      ? isOfflineMode
                        ? "#D97706"
                        : isPreRecord
                          ? "#ED6C02"
                          : "#2E7D32"
                      : "#E5E7EB",
                    color: isActionEnabled ? "#fff" : "#9CA3AF",
                    borderRadius: "8px",
                    textTransform: "none",
                    "&:hover": {
                      bgcolor: isActionEnabled
                        ? isOfflineMode
                          ? "#B45309"
                          : isPreRecord
                            ? "#d96202"
                            : "#1B5E20"
                        : "#E5E7EB",
                    },
                    "&.Mui-disabled": {
                      bgcolor: "#E5E7EB",
                      color: "#9CA3AF",
                    },
                  }}
                >
                  {getActionLabel()}
                </Button>

              </Stack>
            </Box>
          </Box>
        )}
      </Popover>

      {/* PreRecordVideoModal — identical to Dashboard usage */}
      <PreRecordVideoModal
        open={openVideoModal}
        handleClose={handleCloseModal}
        session={selectedSession}
        batchData={batchData}
      />
    </Box>
  );
};

export default Schedule;