import React, { useState, useEffect } from "react";
import {
  Box, Paper, Typography, Avatar, Divider, Grid, Switch
} from "@mui/material";

import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { GetAPI } from "../../apiServices/ApiServices";

import GoldMedal from "../../assets/images/MedalIcon1.svg";
import SilverMedal from "../../assets/images/MedalIcon2.svg";

import PersonIcon from "@mui/icons-material/Person";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import GroupsIcon from "@mui/icons-material/Groups";
import EditIcon from "@mui/icons-material/Edit";
import DefaultProfile from "../../assets/images/UserGreyIcon.jpg";

const STATIC_ACHIEVEMENTS = [
  {
    medal: GoldMedal,
    title: "Consistency & dedication",
    description: "100 classes Successfully Completed.",
  },
  {
    medal: GoldMedal,
    title: "Master Performer",
    description: "Outstanding class completion & Student Engagement.",
  },
  {
    medal: SilverMedal,
    title: "Consistent Tutor",
    description: "6+ Months of Active Teaching.",
  },
];

const Profile = () => {
  const [profileData, setProfileData] = useState(null);
  const [acceptSession, setAcceptSession] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    GetAPI(
      "/tutor/profile",
      (res) => {
        if (res?.success && res?.data) {
          setProfileData(res.data);
          setAcceptSession(res.data.availability?.accept_new_sessions ?? false);
        }
      },
      { Authorization: `Bearer ${token}` }
    );
  }, []);

  // ✅ Fixed — uses UTC methods to avoid IST timezone shift
  const formatDate = (dateStr) => {
    if (!dateStr) return "—";
    const date  = new Date(dateStr);
    const day   = String(date.getUTCDate()).padStart(2, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const year  = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    const [hour, min] = timeStr.split(":");
    const date = new Date();
    date.setHours(hour, min);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getDayShort = (dayName) => dayName?.slice(0, 3) ?? "";

  const basic        = profileData?.basic_info;
  const availability = profileData?.availability;
  const batches      = profileData?.assigned_batches;

  return (
    <Box>
      <HeaderPart title="Profile" />

      <Box p={3} sx={{ maxWidth: 1400, margin: "0 auto" }}>

        {/* Badge Banner */}
        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <img src={GoldMedal} width={28} alt="medal" />
          <Typography fontSize={14} color="#4B5563">
            You earned{" "}
            <span style={{ color: "#F97316", fontWeight: 600 }}>3 Badges</span>
          </Typography>
        </Box>

        {/* BASIC INFORMATION */}
        <Paper
          elevation={0}
          sx={{ border: "1px solid #E5E7EB", borderRadius: "12px", mb: 3, overflow: "hidden" }}
        >
          <Box display="flex" alignItems="center" gap={1} px={3} py={2}>
            <PersonIcon sx={{ color: "#F97316", fontSize: 20 }} />
            <Typography fontWeight={600} fontSize={16} color="#1F2937">
              Basic Information
            </Typography>
          </Box>

          <Divider />

          <Box px={3} py={3}>
            <Grid container spacing={3}>

              <Grid item xs={12} md={3}>
                <Box display="flex" gap={2} alignItems="center">
                  <Avatar src={DefaultProfile} sx={{ width: 56, height: 56 }} />
                  <Box>
                    <Typography fontWeight={600} fontSize={16}>
                      {basic?.tutor_name ?? "—"}
                    </Typography>
                    {/* <Box
                      display="flex" gap={0.5} alignItems="center"
                      sx={{ cursor: "pointer", color: "#F97316", mt: 0.5 }}
                    >
                      <EditIcon sx={{ fontSize: 14 }} />
                      <Typography fontSize={13} fontWeight={500}>
                        Edit Profile
                      </Typography>
                    </Box> */}
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} md={3}>
                <Typography fontSize={13} color="#6B7280" mb={0.5}>Phone</Typography>
                <Typography fontSize={14}>{basic?.contact_number ?? "—"}</Typography>
              </Grid>

              <Grid item xs={12} md={3}>
                <Typography fontSize={13} color="#6B7280" mb={0.5}>Email ID</Typography>
                <Typography fontSize={14}>{basic?.email ?? "—"}</Typography>
              </Grid>

            </Grid>
          </Box>
        </Paper>

        {/* ACHIEVEMENTS — static */}
        <Paper
          elevation={0}
          sx={{ border: "1px solid #F4CDA5", borderRadius: "12px", mb: 3, overflow: "hidden" }}
        >
          <Box display="flex" gap={1} alignItems="center" px={3} py={2}>
            <EmojiEventsIcon sx={{ color: "#F97316", fontSize: 20 }} />
            <Typography fontWeight={600} fontSize={16}>
              Your Achievement
            </Typography>
          </Box>

          <Divider />

          <Box px={3} py={3}>
            <Grid container spacing={4}>
              {STATIC_ACHIEVEMENTS.map((ach, idx) => (
                <Grid item xs={12} md={4} key={idx}>
                  <Box display="flex" gap={2}>
                    <img src={ach.medal} width={40} alt="medal" />
                    <Box>
                      <Typography fontWeight={600} fontSize={14}>{ach.title}</Typography>
                      <Typography fontSize={13} color="#6B7280">{ach.description}</Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Paper>

        {/* Bottom — Availability + Assigned Batches */}
        <Box display="flex" gap={3} sx={{ flexWrap: "wrap" }}>

          {/* Availability */}
          <Box sx={{ flex: 1, minWidth: "420px" }}>
            <Paper
              elevation={0}
              sx={{ border: "1px solid #E5E7EB", borderRadius: "12px", height: "100%", overflow: "hidden" }}
            >
              <Box display="flex" gap={1} alignItems="center" px={3} py={2}>
                <AccessTimeIcon sx={{ color: "#3B82F6", fontSize: 20 }} />
                <Typography fontWeight={600} fontSize={16}>Availability</Typography>
              </Box>

              <Divider />

              <Box px={3} py={3}>
                <Grid container spacing={3}>

                  <Grid item xs={6}>
                    <Typography fontSize={13} color="#6B7280">Start Date</Typography>
                    <Typography fontSize={14}>
                      {formatDate(availability?.start_date)}
                    </Typography>
                  </Grid>

                  <Grid item xs={6}>
                    <Typography fontSize={13} color="#6B7280">End Date</Typography>
                    <Typography fontSize={14}>
                      {formatDate(availability?.end_date)}
                    </Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography fontSize={13} color="#6B7280" mb={1}>
                      Accept New Sessions
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontSize={14} color={!acceptSession ? "#1F2937" : "#9CA3AF"}>
                        No
                      </Typography>
                      <Switch
                        checked={acceptSession}
                        onChange={() => setAcceptSession(!acceptSession)}
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": { color: "#F97316" },
                          "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                            backgroundColor: "#F97316",
                            opacity: 0.3,
                          },
                        }}
                      />
                      <Typography fontSize={14} color={acceptSession ? "#1F2937" : "#9CA3AF"}>
                        Yes
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12}>
                    <Typography fontSize={13} color="#6B7280" mb={1}>
                      My Class Schedule
                    </Typography>
                    {availability?.schedule?.length > 0 ? (
                      availability.schedule.map((slot, idx) => (
                        <Typography key={idx} fontSize={14} color="#4B5563">
                          {getDayShort(slot.day_name)} | {formatTime(slot.start_time)} –{" "}
                          {formatTime(slot.end_time)}
                        </Typography>
                      ))
                    ) : (
                      <Typography fontSize={14} color="#9CA3AF">
                        No schedule available
                      </Typography>
                    )}
                  </Grid>

                </Grid>
              </Box>
            </Paper>
          </Box>

          {/* Assigned Batches */}
          <Box sx={{ flex: 1, minWidth: "420px" }}>
            <Paper
              elevation={0}
              sx={{ border: "1px solid #E5E7EB", borderRadius: "12px", height: "100%", overflow: "hidden" }}
            >
              <Box display="flex" gap={1} alignItems="center" px={3} py={2}>
                <GroupsIcon sx={{ color: "#22C55E", fontSize: 20 }} />
                <Typography fontWeight={600} fontSize={16}>
                  Assigned Batches ({batches?.count ?? 0})
                </Typography>
              </Box>

              <Divider />

              <Box px={3} py={3}>
                <Grid container spacing={3}>
                  {batches?.batches?.length > 0 ? (
                    batches.batches.map((batch) => (
                      <Grid item xs={6} key={batch.id}>
                        <Typography fontSize={13} color="#6B7280">
                          Batch / Sessions
                        </Typography>
                        <Typography fontSize={14}>
                          {batch.batch_name} | {batch.total_sessions}
                        </Typography>
                      </Grid>
                    ))
                  ) : (
                    <Grid item xs={12}>
                      <Typography fontSize={14} color="#9CA3AF">
                        No batches assigned
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </Paper>
          </Box>

        </Box>
      </Box>
    </Box>
  );
};

export default Profile;