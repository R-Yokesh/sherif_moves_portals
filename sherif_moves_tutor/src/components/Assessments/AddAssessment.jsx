import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  Paper,
  FormControl,
  IconButton,
  Avatar,
  Badge,
  Divider,
  Rating,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  ArrowBackIosNew as BackIcon,
  NotificationsNone as BellIcon,
  KeyboardArrowDown as DownIcon,
  InfoOutlined as InfoIcon,
  BookmarkBorder as DraftIcon,
} from "@mui/icons-material";
import { useNavigate, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { PostAPI, apiUrl } from '../../apiServices/ApiServices';

const PRIMARY_COLOR = '#F97316';

// ── Authenticated GET using fetch ─────────────────────────────────────────────
const getAuthToken = () => localStorage.getItem('token') || '';

const apiGet = async (path) => {
  const res = await fetch(`${apiUrl}${path}`, {
    headers: {
      'accept': 'application/json',
      'Authorization': `Bearer ${getAuthToken()}`,
    },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
};

const AddAssessmentForm = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const batch = location.state?.batch || null;
  const studentsList = batch?.students || [];

  // State for IDs already in draft for the selected student
  const [draftedAssessmentIds, setDraftedAssessmentIds] = useState([]);

  const [assessmentOptions, setAssessmentOptions] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [loadingTitles, setLoadingTitles] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState('');

  const [description, setDescription] = useState('');
  const [assessmentData, setAssessmentData] = useState(null);
  const [questionRatings, setQuestionRatings] = useState({});
  const [loadingForm, setLoadingForm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ── Debug log ──
  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('[Auth] token:', token ? '✅ found' : '❌ NULL');
  }, []);

  // ── 1. Fetch ALL assessment titles ──
  useEffect(() => {
    setLoadingTitles(true);
    apiGet('/tutor/assessments/titles')
      .then((json) => { if (json.success) setAssessmentOptions(json.data); })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingTitles(false));
  }, []);

  // ── 2. Fetch drafted assessments when student changes ──
  useEffect(() => {
    if (selectedStudent && batch?.id) {
      // Clear previous assessment selection when student changes
      setSelectedAssessmentId('');

      apiGet(`/tutor/assessments/drafts?batch_id=${batch.id}&student_id=${selectedStudent}`)
        .then((json) => {
          if (json.success) {
            // Extract the IDs of assessments that are already drafts
            const ids = json.data.map(item => item.assessment_id);
            setDraftedAssessmentIds(ids);
          }
        })
        .catch((err) => console.error("Error fetching drafts:", err));
    } else {
      setDraftedAssessmentIds([]);
    }
  }, [selectedStudent, batch?.id]);

  // ── 3. Fetch assessment detail when title changes ──
  useEffect(() => {
    if (!selectedAssessmentId) {
      setAssessmentData(null);
      setDescription('');
      setQuestionRatings({});
      return;
    }
    setLoadingForm(true);
    setError('');
    apiGet(`/admin/assessments/${selectedAssessmentId}`)
      .then((json) => {
        if (json.success) {
          setAssessmentData(json.data);
          setDescription(json.data.description || '');
          setQuestionRatings({});
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingForm(false));
  }, [selectedAssessmentId]);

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
    if (savingDraft || submitting || !selectedAssessmentId || !selectedStudent) return;
    setSavingDraft(true);
    setError('');

    PostAPI(
      {
        url: '/tutor/assessments/save-draft',
        data: {
          batch_id: batch.id,
          assessment_id: parseInt(selectedAssessmentId),
          student_id: parseInt(selectedStudent),
          ratings: buildRatings(),
        },
      },
      (res) => {
        if (res.success) {
          toast.success('Draft saved successfully!');
          setTimeout(() => navigate(-1), 1500);
        } else {
          toast.error(res.message || 'Failed to save draft');
          setSavingDraft(false);
        }
      }
    );
  };

  const handleSubmit = () => {
    if (submitting || savingDraft || !selectedAssessmentId || !selectedStudent) return;
    const ratings = buildRatings();
    if (ratings.length === 0) {
      toast.error('Please provide at least one rating before submitting.');
      return;
    }

    setSubmitting(true);
    PostAPI(
      {
        url: '/tutor/assessments/ratings',
        data: {
          batch_id: batch.id,
          assessment_id: parseInt(selectedAssessmentId),
          student_id: parseInt(selectedStudent),
          ratings,
        },
      },
      (res) => {
        if (res.success) {
          toast.success('Assessment submitted successfully!');
          setTimeout(() => navigate(-1), 1500);
        } else {
          toast.error(res.message || 'Failed to submit');
          setSubmitting(false);
        }
      }
    );
  };

  const isFormBusy = submitting || savingDraft;
  const canProceed = !!selectedAssessmentId && !!selectedStudent;

  return (
    <Box sx={{ backgroundColor: '#FFFAF6', minHeight: '100vh', pb: 4 }}>
      {/* Top Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 4, py: 1.5, bgcolor: '#fff', borderBottom: '1px solid #F1F5F9' }}>
        <Typography variant="h5" fontWeight={700} color={PRIMARY_COLOR}>Assessment</Typography>
        <Box display="flex" alignItems="center" gap={2}>
          <Badge color="error" variant="dot">
            <Box sx={{ p: 0.8, bgcolor: '#FFF7ED', borderRadius: '50%', display: 'flex' }}>
              <BellIcon sx={{ color: PRIMARY_COLOR, fontSize: 28 }} />
            </Box>
          </Badge>
          <Box display="flex" alignItems="center" gap={1} sx={{ cursor: 'pointer' }}>
            <Avatar src="https://i.pravatar.cc/150" sx={{ width: 40, height: 40 }} />
            <DownIcon fontSize="small" sx={{ color: '#64748B' }} />
          </Box>
        </Box>
      </Box>

      <Box sx={{ p: 4 }}>
        {/* Breadcrumb */}
        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <IconButton onClick={() => navigate(-1)} sx={{ bgcolor: '#fff', border: '1px solid #E2E8F0', borderRadius: '8px' }}>
            <BackIcon sx={{ fontSize: 14, color: '#64748B' }} />
          </IconButton>
          <Typography variant="body2" color="#64748B">
            Assessment / <span style={{ fontWeight: 700, color: '#1E293B' }}>Add Assessment</span>
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Assessment Info Card */}
        <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <Typography variant="h6" fontWeight={700} color="#1E293B" mb={2}>Assessment Info</Typography>
          <Divider sx={{ mb: 3 }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
            <Box><Typography variant="subtitle2" fontWeight={700}>Batch</Typography><Typography variant="body2" color="#94A3B8">{batch?.batch_name ?? '—'}</Typography></Box>
            <Box><Typography variant="subtitle2" fontWeight={700}>Total Students</Typography><Typography variant="body2" color="#94A3B8">{batch?.student_count ?? '—'}</Typography></Box>
            <Box><Typography variant="subtitle2" fontWeight={700}>Level</Typography><Typography variant="body2" color="#94A3B8">{batch?.batch_level_name ?? '—'}</Typography></Box>
            <Box><Typography variant="subtitle2" fontWeight={700}>Tutor</Typography><Typography variant="body2" color="#94A3B8">{batch?.tutor_name ?? '—'}</Typography></Box>
          </Box>
        </Paper>

        {/* Form Card */}
        <Paper elevation={0} sx={{ p: 4, borderRadius: '12px', border: '1px solid #E2E8F0', mb: 3 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3, mb: 2 }}>

            {/* Student Selector */}
            <Box>
              <Typography variant="body2" fontWeight={700} color="#1E293B" mb={1}>Student*</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  displayEmpty
                  disabled={studentsList.length === 0 || isFormBusy}
                  sx={{ borderRadius: '8px', bgcolor: '#F8FAFC' }}
                >
                  <MenuItem value="">Select Student</MenuItem>
                  {studentsList.map((student) => (
                    <MenuItem key={student.id} value={student.id}>{student.student_name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            <Box>
              <Typography variant="body2" fontWeight={700} color="#1E293B" mb={1}>Assessment Title*</Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={selectedAssessmentId}
                  onChange={(e) => setSelectedAssessmentId(e.target.value)}
                  displayEmpty
                  disabled={loadingTitles || isFormBusy || !selectedStudent}
                  sx={{ borderRadius: '8px', bgcolor: '#F8FAFC' }}
                >
                  <MenuItem value="">{loadingTitles ? 'Loading...' : 'Select Title'}</MenuItem>
                  {assessmentOptions
                    .filter((opt) => {
                      const isNotDrafted = !draftedAssessmentIds.includes(opt.assessment_id);

                    
                      const matchesBatchLevel = opt.level === batch?.batch_level_name;

                      return isNotDrafted && matchesBatchLevel;
                    })
                    .map((opt) => (
                      <MenuItem key={opt.assessment_id} value={opt.assessment_id}>
                        {opt.title} 
                      </MenuItem>
                    ))}
                </Select>
                {!selectedStudent && (
                  <Typography variant="caption" color="error">Please select a student first</Typography>
                )}
              </FormControl>
            </Box>

            {/* Description */}
            <Box>
              <Typography variant="body2" fontWeight={700} color="#1E293B" mb={1}>Description*</Typography>
              <TextField multiline rows={3} fullWidth value={description} InputProps={{ readOnly: true }} sx={{ bgcolor: '#F8FAFC' }} />
            </Box>
          </Box>

          {loadingForm && <Box textAlign="center" py={4}><CircularProgress size={30} sx={{ color: PRIMARY_COLOR }} /></Box>}

          {/* Dynamic Sections & Questions */}
          {!loadingForm && assessmentData?.sections?.map((section, sectionIndex) => (
            <Box key={section.section_id} sx={{ mt: 4 }}>
              <Typography variant="subtitle1" fontWeight={700} mb={2}>{section.section_name}</Typography>
              <Box sx={{ bgcolor: '#F8FAFC', p: 3, borderRadius: '12px' }}>
                {section.questions.map((question, questionIndex) => (
                  <Box key={question.question_id} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <Typography sx={{ minWidth: 20 }}>{questionIndex + 1}.</Typography>
                    <TextField size="small" value={question.question_text} disabled sx={{ bgcolor: '#fff', width: '600px', }} />
                    <Rating
                      value={questionRatings[`${sectionIndex}_${questionIndex}`] || 0}
                      onChange={(_, newValue) => handleRatingChange(sectionIndex, questionIndex, newValue)}
                      disabled={isFormBusy}
                      precision={0.5} 
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          ))}

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
            <Button
              variant="outlined"
              startIcon={savingDraft ? <CircularProgress size={16} /> : <DraftIcon />}
              onClick={handleSaveDraft}
              disabled={isFormBusy || !canProceed}
              sx={{ borderColor: PRIMARY_COLOR, color: PRIMARY_COLOR, borderRadius: '50px' }}
            >
              {savingDraft ? 'Saving...' : 'Save as Draft'}
            </Button>
            <Box display="flex" gap={2}>
              <Button onClick={() => navigate(-1)} disabled={isFormBusy} sx={{ color: 'red' }}>Cancel</Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={isFormBusy || !canProceed}
                sx={{ bgcolor: PRIMARY_COLOR, color: '#fff', px: 6, borderRadius: '50px' }}
              >
                {submitting ? <CircularProgress size={20} color="inherit" /> : 'Submit'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>
      <ToastContainer />
    </Box>
  );
};

export default AddAssessmentForm;