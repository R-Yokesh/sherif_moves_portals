import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  Avatar,
  Badge,
  Divider,
  Rating,
  CircularProgress,
  Alert,
  Chip,
} from "@mui/material";
import {
  ArrowBackIosNew as BackIcon,
  NotificationsNone as BellIcon,
  KeyboardArrowDown as DownIcon,
  InfoOutlined as InfoIcon,
  BookmarkBorder as DraftIcon,
  EditNote as ResumeIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
// IMPORT FIX: Added 'apiUrl' here
import { GetAPI, PostAPI, apiUrl } from "../../apiServices/ApiServices";

const PRIMARY_COLOR = "#F97316";

const ResumeDraftForm = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Get the image base URL from env or fallback to splitting the apiUrl
  const IMAGE_BASE = import.meta.env.VITE_API_BASE_URL_IMAGE || (apiUrl || "").split("/api")[0];

  // Draft summary passed from DraftsList
  const draftSummary = location.state?.draft || null;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Full draft details
  const [batchInfo, setBatchInfo] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);
  const [description, setDescription] = useState("");
  const [questionRatings, setQuestionRatings] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  /* ── Load draft details on mount ──────────────────────────────────────── */
  useEffect(() => {
    if (!draftSummary) {
      setError("No draft information found. Please go back and try again.");
      setLoading(false);
      return;
    }

    const { batch_id, assessment_id, student_id } = draftSummary;

    let assessmentResult = null;

    // Step 1: Get assessment structure
    GetAPI(`/admin/assessments/${assessment_id}`, (assessmentJson) => {
      if (assessmentJson?.success) {
        assessmentResult = assessmentJson.data;
        setAssessmentData(assessmentJson.data);
        setDescription(assessmentJson.data.description || "");
      }

      // Step 2: Get saved draft ratings
      GetAPI(
        `/tutor/assessments/drafts/details?batch_id=${batch_id}&assessment_id=${assessment_id}&student_id=${student_id}`,
        (draftJson) => {
          if (draftJson?.success && draftJson.data?.sections && assessmentResult) {
            const prefilled = {};
            draftJson.data.sections.forEach((section) => {
              section.questions.forEach((q) => {
                const secIdx = assessmentResult.sections?.findIndex(
                  (s) => s.section_id === section.section_id
                );
                if (secIdx !== -1) {
                  const qIndex = assessmentResult.sections[secIdx].questions?.findIndex(
                    (aq) => aq.question_id === q.question_id
                  );
                  if (qIndex !== -1 && q.rating > 0) {
                    prefilled[`${secIdx}_${qIndex}`] = q.rating;
                  }
                }
              });
            });
            setQuestionRatings(prefilled);
          }

          // Step 3: Get batch info
          GetAPI(`/tutor/assessments/batches`, (batchesJson) => {
            if (batchesJson?.success) {
              const found = batchesJson.data.find((b) => b.id === batch_id);
              setBatchInfo(found || null);
            }
            setLoading(false);
          });
        }
      );
    });
  }, [draftSummary]);

  const handleRatingChange = (sectionIndex, questionIndex, newValue) => {
    setQuestionRatings((prev) => ({
      ...prev,
      [`${sectionIndex}_${questionIndex}`]: newValue,
    }));
  };

  const buildRatings = () => {
    const ratings = [];
    assessmentData?.sections?.forEach((section, sectionIndex) => {
      section.questions.forEach((question, questionIndex) => {
        const ratingValue = questionRatings[`${sectionIndex}_${questionIndex}`];
        if (ratingValue && ratingValue > 0) {
          ratings.push({
            section_id: section.section_id,
            question_id: question.question_id,
            rating: ratingValue,
          });
        }
      });
    });
    return ratings;
  };

  const handleSaveDraft = () => {
    if (savingDraft || submitting) return;
    setSavingDraft(true); // Button disables here
    setError("");

    PostAPI(
      {
        url: "/tutor/assessments/save-draft",
        data: {
          batch_id: draftSummary.batch_id,
          assessment_id: parseInt(draftSummary.assessment_id),
          student_id: parseInt(draftSummary.student_id),
          ratings: buildRatings(),
        },
      },
      (res) => {
        if (res.success) {
          toast.success("Draft updated successfully!");
          setSuccess("Draft updated successfully!");
          // Keep savingDraft true to keep button disabled during redirect
          setTimeout(() => navigate(-1), 1500);
        } else {
          setSavingDraft(false); // Re-enable only on failure
          toast.error(res.message || "Failed to save draft");
          setError(res.message || "Failed to save draft");
        }
      }
    );
  };

  const handleSubmit = () => {
    if (submitting || savingDraft) return;

    const ratings = buildRatings();
    if (ratings.length === 0) {
      toast.error("Please provide at least one rating before submitting.");
      return;
    }

    setSubmitting(true); // Button disables here
    setError("");

    PostAPI(
      {
        url: "/tutor/assessments/ratings",
        data: {
          batch_id: draftSummary.batch_id,
          assessment_id: parseInt(draftSummary.assessment_id),
          student_id: parseInt(draftSummary.student_id),
          ratings,
        },
      },
      (res) => {
        if (res.success) {
          toast.success("Assessment submitted successfully!");
          setSuccess("Assessment submitted successfully!");
          // Notice: We DON'T setSubmitting(false) here so it stays disabled during the wait
          setTimeout(() => navigate("/assessments"), 1500);
        } else {
          // Only re-enable if there is an error so the user can fix it and try again
          setSubmitting(false);
          toast.error(res.message || "Failed to submit");
          setError(res.message || "Failed to submit");
        }
      }
    );
  };

  const isFormBusy = submitting || savingDraft;

  const totalQuestions = assessmentData?.sections?.reduce(
    (acc, s) => acc + s.questions.length,
    0
  ) || 0;

  const ratedCount = Object.values(questionRatings).filter((v) => v > 0).length;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress sx={{ color: PRIMARY_COLOR }} />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: "#FFFAF6", minHeight: "100vh", pb: 4 }}>
      {/* Top Header */}
      <HeaderPart title={"Assessments"} />

      <Box sx={{ p: 4 }}>
        {/* Breadcrumb */}
        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <IconButton
            onClick={() => navigate(-1)}
            sx={{
              bgcolor: "#fff",
              border: "1px solid #E2E8F0",
              p: 0.5,
              borderRadius: "8px",
              "&:hover": { bgcolor: "#F8FAFC" },
            }}
          >
            <BackIcon sx={{ fontSize: 14, color: "#64748B" }} />
          </IconButton>
          <Typography variant="body2" color="#64748B" sx={{ fontSize: "14px" }}>
            Assessment / Drafts /{" "}
            <span style={{ fontWeight: 700, color: "#1E293B" }}>Resume Draft</span>
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        {/* Draft Banner */}
        <Box
          sx={{
            mb: 3,
            p: 2,
            borderRadius: "12px",
            bgcolor: "#FFF7ED",
            border: "1px solid #FDBA74",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <ResumeIcon sx={{ color: PRIMARY_COLOR, fontSize: 24 }} />
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="#1E293B">
                Resuming Draft Assessment
              </Typography>
              <Typography variant="body2" color="#64748B">
                You have previously saved ratings. Continue where you left off.
              </Typography>
            </Box>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <Chip
              label={`${ratedCount} / ${totalQuestions} rated`}
              size="small"
              sx={{
                bgcolor: ratedCount === totalQuestions ? "#F0FDF4" : "#FFF7ED",
                color: ratedCount === totalQuestions ? "#16A34A" : "#EA580C",
                fontWeight: 700,
                border: `1px solid ${ratedCount === totalQuestions ? "#86EFAC" : "#FDBA74"}`,
              }}
            />
          </Box>
        </Box>

        {/* Assessment Info Card */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
          <Box display="flex" alignItems="center" gap={1.5} mb={2}>
            <Box sx={{ bgcolor: "#FFF7ED", p: 0.5, borderRadius: "4px" }}>
              <span style={{ fontSize: "20px" }}>🎨</span>
            </Box>
            <Typography variant="h6" fontWeight={700} color="#1E293B">
              Assessment Info
            </Typography>
          </Box>
          <Divider sx={{ mb: 3, borderColor: "#F1F5F9" }} />
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 2 }}>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="#1E293B" mb={0.5}>
                Batch
              </Typography>
              <Typography variant="body2" color="#94A3B8">
                {draftSummary?.batch_name || batchInfo?.batch_name || "—"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="#1E293B" mb={0.5}>
                Student
              </Typography>
              <Typography variant="body2" color="#94A3B8">
                {draftSummary?.student_name || "—"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="#1E293B" mb={0.5}>
                Assessment Title
              </Typography>
              <Typography variant="body2" color="#94A3B8">
                {draftSummary?.assessment_title || "—"}
              </Typography>
            </Box>
            <Box>
              <Typography variant="subtitle2" fontWeight={700} color="#1E293B" mb={0.5}>
                Status
              </Typography>
              <Chip
                label="Draft"
                size="small"
                sx={{
                  bgcolor: "#FFF7ED",
                  color: "#EA580C",
                  fontWeight: 700,
                  fontSize: 11,
                  border: "1px solid #FDBA74",
                }}
              />
            </Box>
          </Box>
        </Paper>

        {/* Form Card */}
        <Paper elevation={0} sx={{ p: 4, borderRadius: "12px", border: "1px solid #E2E8F0", mb: 3 }}>
          {description && (
            <Box mb={3}>
              <Typography variant="body2" fontWeight={700} color="#1E293B" mb={1}>
                Description
              </Typography>
              <TextField
                multiline
                rows={2}
                fullWidth
                value={description}
                disabled
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", bgcolor: "#F8FAFC", width: '500px' } }}
              />
            </Box>
          )}

          {assessmentData?.sections?.map((section, sectionIndex) => (
            <Box key={section.section_id} sx={{ mt: 3 }}>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, mb: 3 }}>
                <Box>
                  <Typography variant="body2" fontWeight={700} color="#1E293B" mb={1}>
                    Section Name
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    value={section.section_name}
                    disabled
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "8px", bgcolor: "#F8FAFC" },
                      "& .Mui-disabled": { WebkitTextFillColor: "#1E293B" },
                    }}
                  />
                </Box>
                <Box>
                  <Typography variant="body2" fontWeight={700} color="#1E293B" mb={1}>
                    Section Image
                  </Typography>
                  {section.section_image && (
                    <Box sx={{ width: 60, height: 60, borderRadius: "8px", overflow: "hidden", border: "1px solid #E2E8F0" }}>
                      <img
                        src={`${IMAGE_BASE}/uploads/${section.section_image}`}
                        alt="section"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                    </Box>
                  )}
                </Box>
              </Box>

              <Box sx={{ bgcolor: "#F8FAFC", p: 3, borderRadius: "12px", border: "1px solid #F1F5F9" }}>
                <Box display="flex" alignItems="center" gap={1} mb={2.5}>
                  <Typography variant="subtitle2" fontWeight={700} color="#1E293B">
                    Questions
                  </Typography>
                  <InfoIcon sx={{ fontSize: 18, color: "#64748B" }} />
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                  {section.questions.map((question, questionIndex) => {
                    const key = `${sectionIndex}_${questionIndex}`;
                    const hasRating = (questionRatings[key] || 0) > 0;
                    return (
                      <Box
                        key={question.question_id}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          p: 1.5,
                          borderRadius: "8px",
                          bgcolor: hasRating ? "#FFFBF7" : "#fff",
                          border: `1px solid ${hasRating ? "#FDBA74" : "#E2E8F0"}`,
                          transition: "all 0.2s",
                        }}
                      >
                        <Typography variant="body2" color="#64748B" sx={{ minWidth: "20px", fontWeight: 600 }}>
                          {questionIndex + 1}.
                        </Typography>
                        <TextField
                          size="small"
                          value={question.question_text}
                          disabled
                          sx={{
                            width: "60%",
                            minWidth: "250px",
                            maxWidth: "500px",
                            "& .MuiOutlinedInput-root": { borderRadius: "8px", bgcolor: "#fff" },
                          }}
                        />
                        <Box display="flex" alignItems="center" gap={1.5} sx={{ minWidth: "200px", justifyContent: "flex-end" }}>
                          <Typography variant="body2" fontWeight={700} color="#1E293B">
                            Rating:
                          </Typography>
                          <Rating
                            value={questionRatings[key] || 0}
                            precision={0.5}
                            onChange={(_, newValue) =>
                              handleRatingChange(sectionIndex, questionIndex, newValue)
                            }
                            disabled={isFormBusy}
                            sx={{
                              color: "#EA580C",
                              "& .MuiRating-iconEmpty": { color: "#CBD5E1" },
                            }}
                          />
                          {hasRating && (
                            <Typography variant="body2" color={PRIMARY_COLOR} fontWeight={700}>
                              {questionRatings[key]}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </Box>
          ))}

          {/* Button Row */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", mt: 4 }}>
            {/* <Button
              variant="outlined"
              startIcon={
                savingDraft
                  ? <CircularProgress size={16} sx={{ color: PRIMARY_COLOR }} />
                  : <DraftIcon />
              }
              onClick={handleSaveDraft}
              disabled={isFormBusy}
              sx={{
                borderColor: PRIMARY_COLOR,
                color: PRIMARY_COLOR,
                px: 4,
                py: 1,
                borderRadius: "50px",
                fontWeight: 700,
                textTransform: "none",
                "&:hover": { borderColor: "#EA580C", bgcolor: "rgba(249,115,22,0.06)" },
                "&.Mui-disabled": { borderColor: "#CBD5E1", color: "#94A3B8" },
              }}
            >
              {savingDraft ? "Saving..." : "Update Draft"}
            </Button> */}

            <Box display="flex" gap={2}>
              <Button
                variant="outlined"
                onClick={() => navigate(-1)}
                disabled={isFormBusy}
                sx={{
                  borderColor: "red",
                  color: "red",
                  px: 6,
                  py: 1,
                  borderRadius: "50px",
                  fontWeight: 700,
                  textTransform: "none",
                  "&:hover": { borderColor: "#d32f2f", bgcolor: "rgba(211,47,47,0.04)" },
                }}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={isFormBusy}
                sx={{
                  backgroundColor: isFormBusy ? "#CBD5E1" : PRIMARY_COLOR,
                  color: isFormBusy ? "#94A3B8" : "#fff",
                  px: 6,
                  py: 1,
                  borderRadius: "50px",
                  fontWeight: 700,
                  textTransform: "none",
                  boxShadow: "none",
                  "&:hover": { backgroundColor: "#EA580C", boxShadow: "none" },
                }}
              >
                {submitting
                  ? <CircularProgress size={20} sx={{ color: "white" }} />
                  : "Submit Final"
                }
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        theme="light"
      />
    </Box>
  );
};

export default ResumeDraftForm;