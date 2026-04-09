import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  Divider,
  CircularProgress,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

// API Services
import { GetAPI } from "../../ApiServices/ApiServices";

// Assets
import BatchDetailsIcon from "../../assets/images/BatchesInfoIcon.svg";
import ScheduleIcon from "../../assets/images/ScheduleDetailsIcon.svg";

const BatchDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const batchId = location.state?.batchData?.id; // Get ID from navigation state

  const [batchData, setBatchData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (batchId) {
      fetchBatchDetails();
    } else {
      navigate("/batches"); // Redirect if no ID found
    }
  }, [batchId]);

  const fetchBatchDetails = () => {
    const token = localStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    GetAPI(
      `/tutor/batches/${batchId}`,
      (response) => {
        if (response?.success) {
          setBatchData(response.data);
        }
        setLoading(false);
      },
      headers,
    );
  };

  // Helper to format Date and Time for session cards
  const formatSessionDateTime = (dateStr, timeStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr).toLocaleDateString("en-GB"); // DD/MM/YYYY
    // Formatting time from 19:30:00 to 7:30 PM
    const [hours, minutes] = timeStr.split(":");
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;
    return `${date} | ${formattedHours}:${minutes} ${ampm}`;
  };

  // Helper to determine session status (logic based on date)
  const getSessionStatus = (sessionDate, mode) => {
    const today = new Date();
    const sDate = new Date(sessionDate);
    const isCompleted = today > sDate;
    const capitalizedMode = mode.charAt(0).toUpperCase() + mode.slice(1);
    return `${capitalizedMode} - ${isCompleted ? "Completed" : "Upcoming"}`;
  };

  // Helper component for info items
  const InfoItem = ({ label, value }) => (
    <Box sx={{ minWidth: "150px", mb: { xs: 2, md: 0 } }}>
      <Typography
        sx={{ fontWeight: 600, fontSize: "16px", color: "#111827", mb: 0.5 }}
      >
        {label}
      </Typography>
      <Typography sx={{ fontSize: "14px", color: "#6B7280" }}>
        {value || "N/A"}
      </Typography>
    </Box>
  );

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="80vh"
      >
        <CircularProgress sx={{ color: "#F97316" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, background: "#FCFCFC", minHeight: "100vh" }}>
      {/* Page Title */}
      <Typography
        sx={{ color: "#F97316", fontWeight: 600, fontSize: "24px", mb: 2 }}
      >
        Batches Details
      </Typography>

      {/* Breadcrumb */}
      <Box display="flex" alignItems="center" gap={1} mb={3}>
        <IconButton
          size="small"
          onClick={() => navigate("/batches")}
          sx={{
            border: "1px solid #E5E7EB",
            borderRadius: "6px",
            width: 28,
            height: 28,
          }}
        >
          <ArrowBackIosNewIcon sx={{ fontSize: 12, color: "#374151" }} />
        </IconButton>
        <Typography sx={{ fontSize: 14, color: "#6B7280" }}>
          Batches /
        </Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>
          Batches Details
        </Typography>
      </Box>

      {/* 1. Batches Info Card */}
      <Card
        sx={{
          borderRadius: "12px",
          border: "1px solid #F3F4F6",
          boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05)",
          mb: 3,
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" gap={1.5} mb={2}>
            <Box component="img" src={BatchDetailsIcon} sx={{ width: 24 }} />
            <Typography sx={{ fontWeight: 600, fontSize: "18px" }}>
              Batches Info
            </Typography>
          </Box>
          <Divider sx={{ mb: 3 }} />

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <InfoItem label="Batch" value={batchData?.batch_name} />
            <InfoItem label="Level" value={batchData?.level} />
            <InfoItem label="Tutor" value={batchData?.tutor_name} />
          </Box>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 10, mt: 3 }}>
            <InfoItem
              label="Duration"
              value={`${batchData?.start_time.slice(0, 5)} - ${batchData?.end_time.slice(0, 5)}`}
            />
            <InfoItem
              label="Session Type"
              value={batchData?.mode === "online" ? "Online Live" : "Offline"}
            />
          </Box>
        </CardContent>
      </Card>

      {/* 2. Schedule Section */}
      <Card
        sx={{
          borderRadius: "12px",
          border: "1px solid #F3F4F6",
          boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.05)",
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" gap={1.5} mb={4}>
            <Box component="img" src={ScheduleIcon} sx={{ width: 24 }} />
            <Typography sx={{ fontWeight: 600, fontSize: "18px" }}>
              Schedule
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: "20px",
              width: "100%",
            }}
          >
            {batchData?.sessions?.map((session, index) => {
              const statusText = getSessionStatus(
                session.session_date,
                session.mode,
              );
              const isOnline = session.mode.toLowerCase() === "online";
              const isCompleted = statusText.includes("Completed");

              return (
                <Box
                  key={session.id}
                  sx={{
                    flex: {
                      xs: "1 1 100%",
                      sm: "1 1 calc(50% - 20px)",
                      md: "1 1 calc(33.33% - 20px)",
                    },
                    border: "1px solid #F3F4F6",
                    borderRadius: "12px",
                    p: 2.5,
                    backgroundColor: "#FFFFFF",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      mb: 1,
                    }}
                  >
<Typography sx={{ fontWeight: 600, fontSize: "16px" }}>
  {batchData?.batch_name || "Batch"}
</Typography>
                    <Typography sx={{ fontSize: "11px", color: "#6B7280" }}>
                      {formatSessionDateTime(
                        session.session_date,
                        batchData.start_time,
                      )}
                    </Typography>
                  </Box>

<Typography
  sx={{
    fontSize: "13px",
    fontWeight: 500,
    color: session.mode.toLowerCase() === "online" ? "#16A34A" : "#B45309",
    mb: 3,
  }}
>
  {session.mode.charAt(0).toUpperCase() + session.mode.slice(1)}
</Typography>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 1.5,
                    }}
                  >
                    {!isOnline && (
                      <Button
                        disabled
                        sx={{
                          textTransform: "none",
                          borderRadius: "8px",
                          px: 3,
                          backgroundColor: "#F3F4F6 !important",
                          color: "#9CA3AF !important",
                          fontWeight: 600,
                        }}
                      >
                        Play
                      </Button>
                    )}
                    <Button
                      variant="contained"
                      onClick={() =>
                        navigate("/session-details", {
                          state: {
                            sessionData: {
                              id: session.id,
                              batchId: batchId, // VERY IMPORTANT
                              date: session.session_date,
                              // optional extras if needed
                            },
                          },
                        })
                      }
                      sx={{
                        background: "#F97316",
                        borderRadius: "8px",
                        textTransform: "none",
                        px: 3,
                        fontWeight: 600,
                        boxShadow: "none",
                        "&:hover": { background: "#EA580C", boxShadow: "none" },
                      }}
                    >
                      View
                    </Button>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default BatchDetails;
