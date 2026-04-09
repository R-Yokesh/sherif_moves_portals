import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  Typography,
  Avatar,
  LinearProgress,
  CircularProgress,
  Button,
  IconButton,
  Tooltip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import LockIcon from "@mui/icons-material/Lock";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { GetAPI } from "../../ApiServices/ApiServices";

import StudentProfilePic from "../../assets/images/UserGreyIcon.jpg";
import SmileEmojiIcon from "../../assets/images/SmileEmojiIcon.svg";
import SadEmojiIcon from "../../assets/images/SadEmojiIcon.svg";
import level1 from "../../assets/images/level2.svg";
import level2 from "../../assets/images/level1.svg";
import level3 from "../../assets/images/level3.svg";
import level4 from "../../assets/images/level4.svg";
import level5 from "../../assets/images/level5.svg";
import level6 from "../../assets/images/level6.svg";
import level7 from "../../assets/images/level7.svg";
import level8 from "../../assets/images/level8.svg";
import level9 from "../../assets/images/level9.svg";
import level10 from "../../assets/images/level10.svg";

// All 10 badges — set `unlocked: true` when API releases them
const ALL_BADGES = [
  { id: 1, name: "First Step",      img: level1,  unlocked: false },
  { id: 2, name: "Quick Learner",   img: level2,  unlocked: false },
  { id: 3, name: "Consistent",      img: level3,  unlocked: false },
  { id: 4, name: "Star Performer",  img: level4,  unlocked: false },
  { id: 5, name: "Top Scorer",      img: level5,  unlocked: false },
  { id: 6, name: "Attendance Ace",  img: level6,  unlocked: false },
  { id: 7, name: "Team Player",     img: level7,  unlocked: false },
  { id: 8, name: "Challenge King",  img: level8,  unlocked: false },
  { id: 9, name: "Streak Master",   img: level9,  unlocked: false },
  { id: 10, name: "Legend",         img: level10, unlocked: false },
];

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const getNextFourMonths = () => {
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const idx = new Date().getMonth();
    return [0, 1, 2, 3].map((offset) => months[(idx + offset) % 12]);
  };

  const getEmoji = (val) => (parseInt(val) > 0 ? SmileEmojiIcon : SadEmojiIcon);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { setLoading(false); return; }

    GetAPI(
      "/student/profile",
      (data) => {
        if (data?.success && data?.data?.profile_details) {
          setProfile(data.data.profile_details);
        }
        setLoading(false);
      },
      { Authorization: `Bearer ${token}` }
    );
  }, []);

  if (loading) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography>Loading profile...</Typography>
      </Box>
    );
  }

  const nextFourMonths = getNextFourMonths();

  // Attendance / Assessment values — replace with real API values when available
  const attendance  = profile?.attendance  ?? 0;
  const assessment  = profile?.assessment  ?? 0;
  const levelProgress = profile?.level_progress ?? 0;
  const currentLevel  = profile?.current_level  ?? 1;

  const stats = [
    { label: "Attendance",  val: `${attendance}%`  },
    { label: "Assessment",  val: `${assessment}%`  },
  ];

  return (
    <Box sx={{ flexGrow: 1, backgroundColor: "#fff", minHeight: "100vh" }}>
      <HeaderPart title="Profile" />

      <Box p={3}>
        <Box sx={{ display: "flex", gap: 3, flexWrap: "nowrap" }}>

          {/* ───────── LEFT 60% ───────── */}
          <Box sx={{ flex: "0 0 60%", minWidth: 0 }}>

            {/* 1. Profile Card */}
            <Card
              elevation={0}
              sx={{
                p: 3, mb: 3,
                backgroundColor: "#FFF1E7",
                borderRadius: "16px",
                display: "flex",
                alignItems: "center",
                border: "1px solid #FFD8B1",
              }}
            >
              <Box sx={{ position: "relative" }}>
                <Avatar src={StudentProfilePic} sx={{ width: 100, height: 100, border: "3px solid #fff" }} />
                <IconButton
                  size="small"
                  sx={{
                    position: "absolute", bottom: 0, right: 0,
                    backgroundColor: "#F97316", color: "#fff",
                    "&:hover": { backgroundColor: "#ea580c" },
                    border: "2px solid #fff",
                  }}
                >
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </Box>
              <Box ml={3}>
                <Typography variant="h5" fontWeight="700" color="#F97316">
                  {profile?.student_name || "—"}
                </Typography>
                <Typography variant="body2" color="textSecondary" mt={0.5}>
                  {profile?.mobile_no || "—"} &nbsp;|&nbsp; {profile?.email || "—"} &nbsp;|&nbsp; {profile?.gender || "—"}
                </Typography>
              </Box>
            </Card>

            {/* 2. Statistics */}
            <Typography variant="h6" fontWeight="700" mb={2}>Statistics</Typography>
            <Grid container spacing={2} mb={4}>
              {stats.map((stat, i) => (
                <Grid item xs={6} key={i}>
                  <Card
                    elevation={0}
                    sx={{
                      border: "1px solid #E5E7EB",
                      borderRadius: "12px",
                      display: "flex",
                      alignItems: "center",
                      p: 2, gap: 2,
                    }}
                  >
                    <Box component="img" src={getEmoji(stat.val)} sx={{ width: 40, height: 40 }} />
                    <Box>
                      <Typography variant="h5" fontWeight="700" color="#F97316">{stat.val}</Typography>
                      <Typography variant="body2" color="textSecondary">{stat.label}</Typography>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* 3. Progress Graph */}
            <Typography variant="h6" fontWeight="700" mb={2}>📈 Progress Graph</Typography>
            <Box sx={{ display: "flex", gap: 2, mb: 4 }}>
              {nextFourMonths.map((month, idx) => {
                const monthVal = profile?.monthly_progress?.[month] ?? 0;
                return (
                  <Card
                    key={idx}
                    elevation={0}
                    sx={{ flex: 1, border: "1px solid #E5E7EB", borderRadius: "12px", p: 2, textAlign: "center" }}
                  >
                    <Typography variant="body2" fontWeight="600" mb={1}>{month}</Typography>
                    <Box position="relative" display="inline-flex">
                      <CircularProgress variant="determinate" value={100} size={70} thickness={5} sx={{ color: "#F3F4F6" }} />
                      <CircularProgress
                        variant="determinate"
                        value={monthVal}
                        size={70}
                        thickness={5}
                        sx={{ color: "#F97316", position: "absolute", left: 0, strokeLinecap: "round" }}
                      />
                      <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Typography variant="body2" fontWeight="700">{monthVal}%</Typography>
                      </Box>
                    </Box>
                  </Card>
                );
              })}
            </Box>

            {/* 4. Badges — all 10, locked until API unlocks */}
            <Typography variant="h6" fontWeight="700" mb={2}>🏅 Your Badges</Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5, mb: 2 }}>
              {ALL_BADGES.map((badge) => (
                <Tooltip
                  key={badge.id}
                  title={badge.unlocked ? badge.name : "Complete levels to unlock this badge"}
                  arrow
                  placement="top"
                >
                  <Card
                    elevation={0}
                    sx={{
                      width: 100,
                      height: 100,
                      border: `1px solid ${badge.unlocked ? "#FFD8B1" : "#E5E7EB"}`,
                      borderRadius: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: badge.unlocked ? "#FFF8F3" : "#FAFAFA",
                      position: "relative",
                      transition: "box-shadow 0.2s",
                      cursor: badge.unlocked ? "default" : "not-allowed",
                      flexShrink: 0,
                      "&:hover": badge.unlocked
                        ? { boxShadow: "0 4px 16px rgba(249,115,22,0.18)" }
                        : {},
                    }}
                  >
                    {!badge.unlocked && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 5, right: 5,
                          backgroundColor: "#E5E7EB",
                          borderRadius: "50%",
                          width: 18, height: 18,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          zIndex: 1,
                        }}
                      >
                        <LockIcon sx={{ fontSize: 11, color: "#9CA3AF" }} />
                      </Box>
                    )}
                    <Box
                      component="img"
                      src={badge.img}
                      sx={{
                        height: 44,
                        width: 44,
                        objectFit: "contain",
                        filter: badge.unlocked ? "none" : "grayscale(100%) opacity(0.35)",
                        transition: "filter 0.3s",
                      }}
                    />
                  </Card>
                </Tooltip>
              ))}
            </Box>
          </Box>

          {/* ───────── RIGHT 40% ───────── */}
          <Box sx={{ flex: "0 0 40%", minWidth: 0 }}>

            {/* Feedback Log */}
            <Card elevation={0} sx={{ border: "1px solid #E5E7EB", borderRadius: "16px", p: 2, mb: 3 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1" fontWeight="700">📝 Feedback Log</Typography>
                <Button size="small" sx={{ color: "#F97316", textTransform: "none", fontWeight: 600 }}>
                  View All
                </Button>
              </Box>
              <Box
                sx={{
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  py: 4, backgroundColor: "#FAFAFA", borderRadius: "12px",
                }}
              >
                <Typography variant="body2" color="textSecondary" align="center">No feedback available yet</Typography>
                <Typography variant="caption" color="textSecondary" align="center" sx={{ mt: 1 }}>
                  Feedback from your teachers will appear here
                </Typography>
              </Box>
            </Card>

            {/* Progress */}
            <Card elevation={0} sx={{ border: "1px solid #E5E7EB", borderRadius: "16px", p: 2, mb: 3 }}>
              <Typography variant="subtitle1" fontWeight="700" mb={2}>🎓 Progress</Typography>
              <Box display="flex" alignItems="center" gap={2}>
                <Box
                  sx={{
                    width: 45, height: 45,
                    bgcolor: levelProgress > 0 ? "#F97316" : "#9E9E9E",
                    borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#fff",
                    opacity: levelProgress > 0 ? 1 : 0.7,
                    fontSize: 22,
                    transition: "background-color 0.3s",
                  }}
                >
                  🏆
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography variant="body2" fontWeight="700">Level {currentLevel}</Typography>
                    <Typography variant="body2" fontWeight="700">{levelProgress}%</Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={levelProgress}
                    sx={{
                      height: 8, borderRadius: 5,
                      backgroundColor: "#FFF7ED",
                      "& .MuiLinearProgress-bar": { backgroundColor: "#F97316" },
                    }}
                  />
                </Box>
              </Box>
              <Typography variant="caption" color="textSecondary" display="block" mt={1}>
                {levelProgress > 0
                  ? `Keep going! You're ${levelProgress}% through Level ${currentLevel}.`
                  : "Complete activities to earn your first badge"}
              </Typography>
            </Card>

            {/* Batch History */}
            <Card elevation={0} sx={{ border: "1px solid #E5E7EB", borderRadius: "16px", p: 2 }}>
              <Typography variant="subtitle1" fontWeight="700" mb={2}>
                ⏳ Current Batch
              </Typography>
              <Box sx={{ p: 2, backgroundColor: "#FAFAFA", borderRadius: "12px" }}>
                <Typography variant="body2" fontWeight="600">
                  {profile?.batch_name}
                </Typography>
                <Typography variant="caption" color="textSecondary" display="block">
                  Frequency: {profile?.frequency}
                </Typography>
                <Typography variant="caption" color="textSecondary" display="block">
                  Start: {new Date(profile?.batch_start_date).toLocaleDateString()}
                </Typography>
              </Box>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Profile;