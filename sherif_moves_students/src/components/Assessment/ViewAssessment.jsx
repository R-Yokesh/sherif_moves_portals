import React, { useState, useEffect } from "react";
import {
  Box, Typography, Paper, CircularProgress, Alert, LinearProgress, 
  Rating, Accordion, AccordionSummary, AccordionDetails, IconButton
} from "@mui/material";
import {
  ArrowBackIosNew as BackIcon,
  ExpandMore as ExpandIcon,
  EventNote as CalendarIcon,
  PersonOutline as PersonIcon,
  StarRounded as StarIcon,
  TrendingUp as TrendIcon,
  Percent as PercentIcon,
  SchoolOutlined as BatchIcon
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { GetAPI } from "../../apiServices/ApiServices";
import HeaderPart from "../../commonComponents/Header/HeaderPart";

const PRIMARY_COLOR = "#F97316";

const parseRating = (r) => parseFloat(r || 0);

const getRatingColor = (score) => {
  if (score >= 4) return "#10B981"; 
  if (score >= 3) return "#F59E0B"; 
  if (score >= 2) return "#F97316"; 
  return "#EF4444"; 
};

const RatingDisplay = ({ value }) => {
  const stars = parseRating(value);
  const color = getRatingColor(stars);
  const percentage = (stars / 5) * 100;

  return (
    <Box sx={{ minWidth: { xs: "100%", md: 250 } }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
        <Rating value={stars} precision={0.1} readOnly size="small" sx={{ color: "#F59E0B" }} />
        <Typography variant="body2" fontWeight={800} sx={{ color }}>
          {stars.toFixed(1)} / 5
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={percentage}
        sx={{
          height: 6,
          borderRadius: 5,
          bgcolor: "#E2E8F0",
          "& .MuiLinearProgress-bar": { bgcolor: color, borderRadius: 5 },
        }}
      />
    </Box>
  );
};

const ViewAssessment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const assessmentSummary = location.state?.assessment || null;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!assessmentSummary) {
      setError("No assessment data found. Please return to the dashboard.");
      setLoading(false);
      return;
    }

    const { batch_id, assessment_id } = assessmentSummary;

    // Use the route you defined in your Express controller
    GetAPI(
      `/student/results/${assessment_id}?batch_id=${batch_id}`,
      (json) => {
        setLoading(false);
        if (json?.success && json.data) {
          // The backend already sends history sorted by attempt_no DESC
          setData(json.data); 
        } else {
          setError(json?.message || "Failed to load history.");
        }
      }
    );
  }, [assessmentSummary]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress sx={{ color: PRIMARY_COLOR }} />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: "#F8FAFC", minHeight: "100vh", pb: 6 }}>
      <HeaderPart title={"Assessment Details"} />

      <Box sx={{ maxWidth: "1800px", mx: "auto", p: 4 }}>
        
        {/* Back Navigation */}
        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <IconButton 
            onClick={() => navigate(-1)} 
            sx={{ 
              bgcolor: '#fff', 
              border: '1px solid #E2E8F0', 
              borderRadius: '8px',
              '&:hover': { bgcolor: '#f1f5f9' } 
            }}
          >
            <BackIcon sx={{ fontSize: 14, color: '#64748B' }} />
          </IconButton>
          <Typography variant="body2" color="#64748B">
            Assessments / <span style={{ fontWeight: 700, color: '#1E293B' }}>View Results</span>
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {/* Statistics Overview */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: "16px", border: "1px solid #E2E8F0", display: "flex", flexWrap: "wrap", gap: 5, bgcolor: "#fff" }}>
          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ p: 1.5, bgcolor: "#EFF6FF", borderRadius: "12px" }}><PersonIcon sx={{ color: "#3B82F6" }} /></Box>
            <Box>
              <Typography variant="caption" color="#64748B" fontWeight={600}>STUDENT</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="#1E293B">{data?.student_name}</Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ p: 1.5, bgcolor: "#F5F3FF", borderRadius: "12px" }}><BatchIcon sx={{ color: "#8B5CF6" }} /></Box>
            <Box>
              <Typography variant="caption" color="#64748B" fontWeight={600}>BATCH</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="#1E293B">{data?.batch_name || assessmentSummary?.batch_name}</Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ p: 1.5, bgcolor: "#FEF3C7", borderRadius: "12px" }}><StarIcon sx={{ color: "#D97706" }} /></Box>
            <Box>
              <Typography variant="caption" color="#64748B" fontWeight={600}>OVERALL AVG</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="#1E293B">{data?.average_rating} / 5.0</Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ p: 1.5, bgcolor: "#F0FDF4", borderRadius: "12px" }}><PercentIcon sx={{ color: "#16A34A" }} /></Box>
            <Box>
              <Typography variant="caption" color="#64748B" fontWeight={600}>PERCENTAGE</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="#1E293B">{data?.percentage}%</Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <Box sx={{ p: 1.5, bgcolor: "#F1F5F9", borderRadius: "12px" }}><TrendIcon sx={{ color: "#64748B" }} /></Box>
            <Box>
              <Typography variant="caption" color="#64748B" fontWeight={600}>TOTAL ATTEMPTS</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="#1E293B">{data?.history?.length || 0}</Typography>
            </Box>
          </Box>
        </Paper>

        <Typography variant="subtitle2" fontWeight={800} color="#64748B" mb={2} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <CalendarIcon fontSize="small" /> ATTEMPT HISTORY
        </Typography>

        {/* History Accordion List */}
        {data?.history?.map((attempt, index) => {
          // Calculate attempt average based on all questions in all sections
          const allRatings = attempt.sections?.flatMap((s) => s.questions.map((q) => parseRating(q.rating))) || [];
          const attemptAvg = allRatings.length > 0 ? (allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(2) : "—";
          const avgColor = getRatingColor(parseFloat(attemptAvg));

          return (
            <Accordion
              key={attempt.attempt_no}
              defaultExpanded={index === 0}
              sx={{ mb: 2, borderRadius: "16px !important", border: "1px solid #E2E8F0", "&:before": { display: "none" }, boxShadow: "none", overflow: "hidden" }}
            >
              <AccordionSummary expandIcon={<ExpandIcon />} sx={{ bgcolor: index === 0 ? "#FFF7ED" : "#fff", px: 3, py: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" pr={2}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Box sx={{ textAlign: "center", borderRight: "1px solid #CBD5E1", pr: 2 }}>
                      <Typography variant="h6" fontWeight={800} color="#1E293B">
                        {new Date(attempt.assessment_date).getUTCDate()}
                      </Typography>
                      <Typography variant="caption" fontWeight={700} color="#64748B" sx={{ textTransform: "uppercase" }}>
                        {new Date(attempt.assessment_date).toLocaleString('default', { month: 'short', timeZone: 'UTC' })}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" fontWeight={800} color="#1E293B">
                        Attempt #{attempt.attempt_no}
                      </Typography>
                      <Typography variant="caption" color="#64748B">
                        {new Date(attempt.assessment_date).toLocaleTimeString('en-IN', {
                          hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'UTC'
                        })} {attempt.rated_by ? `| Rated by: ${attempt.rated_by}` : ""}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ textAlign: "right" }}>
                    <Typography variant="caption" fontWeight={700} color="#64748B">ATTEMPT SCORE</Typography>
                    <Box display="flex" alignItems="center" gap={0.5} justifyContent="flex-end">
                      <StarIcon sx={{ color: avgColor, fontSize: 18 }} />
                      <Typography variant="h6" fontWeight={900} sx={{ color: avgColor }}>{attemptAvg}</Typography>
                    </Box>
                  </Box>
                </Box>
              </AccordionSummary>

              <AccordionDetails sx={{ p: 4, bgcolor: "#fff" }}>
                {attempt.sections.map((section, sIdx) => (
                  <Box key={section.section_id} mb={5}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                        <Typography variant="subtitle2" fontWeight={800} color={PRIMARY_COLOR} sx={{ textTransform: "uppercase", letterSpacing: 1 }}>
                        SECTION {sIdx + 1}: {section.section_name}
                        </Typography>
                        <Typography variant="caption" fontWeight={700} sx={{ bgcolor: "#F1F5F9", px: 1.5, py: 0.5, borderRadius: "6px" }}>
                            Sec Avg: {section.avg_rating?.toFixed(1) || "—"}
                        </Typography>
                    </Box>

                    <Box display="flex" flexDirection="column" gap={2}>
                      {section.questions.map((q, qIdx) => (
                        <Box key={qIdx} sx={{ p: 2, borderRadius: "12px", border: "1px solid #F1F5F9", bgcolor: "#F8FAFC", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 3 }}>
                          <Typography variant="body2" fontWeight={700} color="#64748B">{qIdx + 1}.</Typography>
                          <Typography variant="body2" fontWeight={600} color="#1E293B" sx={{ flex: 1, minWidth: "200px" }}>
                            {q.question_text}
                          </Typography>
                          <RatingDisplay value={q.rating} />
                        </Box>
                      ))}
                    </Box>
                  </Box>
                ))}
              </AccordionDetails>
            </Accordion>
          );
        })}
      </Box>
    </Box>
  );
};

export default ViewAssessment;