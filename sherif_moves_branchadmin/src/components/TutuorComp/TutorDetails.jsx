import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Skeleton,
} from "@mui/material";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { useNavigate, useParams } from "react-router-dom";

import StudentIcon from "../../assets/images/StudentInfoIcon.svg";
import { GetAPI } from "../../ApiServices/ApiServices";

const headerStyle = { background: "#E7C49F", fontWeight: 600 };

const EmptyRow = ({ colSpan, label }) => (
  <TableRow>
    <TableCell colSpan={colSpan} align="center" sx={{ color: "#9CA3AF", py: 3 }}>
      {label}
    </TableCell>
  </TableRow>
);

const formatTime = (time) => {
  if (!time) return "—";
  const [h, m] = time.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;
  return `${formattedHour}:${m} ${ampm}`;
};

const formatDate = (date) => {
  return date ? new Date(date).toLocaleDateString() : "—";
};

const TutorDetails = () => {
  const navigate = useNavigate();
  const { tutor_id } = useParams();

  const [loading, setLoading] = useState(true);
  const [tutorInfo, setTutorInfo] = useState(null);

  useEffect(() => {
    const fetchTutorProfile = async () => {
      try {
        setLoading(true);

        const response = await GetAPI(`/branches/tutors/${tutor_id}`);

        if (response?.data) {
          setTutorInfo(response.data);
        }
      } catch (error) {
        console.error("Error fetching tutor profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTutorProfile();
  }, [tutor_id]);

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Skeleton variant="text" width={200} height={36} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={120} sx={{ mb: 3, borderRadius: "12px" }} />
        <Skeleton variant="rounded" height={200} sx={{ mb: 3, borderRadius: "12px" }} />
        <Skeleton variant="rounded" height={200} sx={{ borderRadius: "12px" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, background: "#F9FAFB", minHeight: "100vh" }}>
      
      {/* Header */}
      <Typography sx={{ color: "#F97316", fontWeight: 600, fontSize: "22px", mb: 2 }}>
        Tutor Profile
      </Typography>

      <Box display="flex" alignItems="center" gap={1} mb={3}>
        <IconButton
          size="small"
          onClick={() => navigate(-1)}
          sx={{ border: "1px solid #E5E7EB", width: 28, height: 28 }}
        >
          <ArrowBackIosNewIcon sx={{ fontSize: 14 }} />
        </IconButton>
        <Typography sx={{ fontSize: 14, color: "#6B7280" }}>Tutors /</Typography>
        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Tutor Profile</Typography>
      </Box>

      {/* Tutor Info */}
      <Card sx={{ borderRadius: "12px", mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Box component="img" src={StudentIcon} sx={{ width: 22 }} />
            <Typography fontWeight={600}>Tutor Info</Typography>
          </Box>

          {tutorInfo ? (
            <Grid container spacing={3}>
              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Name</Typography>
                <Typography color="#6B7280">{tutorInfo.tutor_name}</Typography>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Email</Typography>
                <Typography color="#6B7280">{tutorInfo.email}</Typography>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Phone</Typography>
                <Typography color="#6B7280">{tutorInfo.contact_number}</Typography>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Status</Typography>
                <Typography sx={{ color: tutorInfo.is_active ? "#16A34A" : "#DC2626", fontWeight: 600 }}>
                  {tutorInfo.is_active ? "Active" : "Inactive"}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Branch</Typography>
                <Typography color="#6B7280">{tutorInfo.branch_name}</Typography>
              </Grid>

              <Grid item xs={12} sm={3}>
                <Typography fontWeight={600}>Created At</Typography>
                <Typography color="#6B7280">
                  {new Date(tutorInfo.created_at).toLocaleString()}
                </Typography>
              </Grid>
            </Grid>
          ) : (
            <Typography color="#9CA3AF">No tutor data</Typography>
          )}
        </CardContent>
      </Card>

      {/* Availability */}
      <Card sx={{ borderRadius: "12px", mb: 3 }}>
        <CardContent>
          <Typography fontWeight={600} mb={2}>Availability</Typography>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Day</TableCell>
                  <TableCell sx={headerStyle}>Mode</TableCell>
                  <TableCell sx={headerStyle}>Time</TableCell>
                  <TableCell sx={headerStyle}>Date Range</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {tutorInfo?.availability?.length > 0 ? (
                  tutorInfo.availability.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.day_name}</TableCell>
                      <TableCell>{row.mode}</TableCell>
                      <TableCell>
                        {formatTime(row.start_time)} - {formatTime(row.end_time)}
                      </TableCell>
                      <TableCell>
                        {formatDate(row.availability_start_date)} - {formatDate(row.availability_end_date)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <EmptyRow colSpan={4} label="No availability found" />
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Assigned Batches */}
      <Card sx={{ borderRadius: "12px", mb: 3 }}>
        <CardContent>
          <Typography fontWeight={600} mb={2}>Assigned Batches</Typography>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Batch</TableCell>
                  <TableCell sx={headerStyle}>Level</TableCell>
                  <TableCell sx={headerStyle}>Frequency</TableCell>
                  <TableCell sx={headerStyle}>Duration</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {tutorInfo?.assigned_batches?.length > 0 ? (
                  tutorInfo.assigned_batches.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.batch_name}</TableCell>
                      <TableCell>{row.level}</TableCell>
                      <TableCell>{row.frequency}</TableCell>
                      <TableCell>
                        {formatDate(row.start_date)} - {formatDate(row.end_date)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <EmptyRow colSpan={4} label="No batches assigned" />
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Sessions */}
      <Card sx={{ borderRadius: "12px" }}>
        <CardContent>
          <Typography fontWeight={600} mb={2}>Sessions</Typography>

          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={headerStyle}>Batch</TableCell>
                  <TableCell sx={headerStyle}>Date</TableCell>
                  <TableCell sx={headerStyle}>Time</TableCell>
                  <TableCell sx={headerStyle}>Status</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {tutorInfo?.sessions?.length > 0 ? (
                  tutorInfo.sessions.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.batch_name}</TableCell>
                      <TableCell>{formatDate(row.session_date)}</TableCell>
                      <TableCell>
                        {formatTime(row.start_time)} - {formatTime(row.end_time)}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color:
                            row.status === "scheduled"
                              ? "#2563EB"
                              : row.status === "completed"
                              ? "#16A34A"
                              : "#DC2626",
                        }}
                      >
                        {row.status}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <EmptyRow colSpan={4} label="No sessions found" />
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TutorDetails;