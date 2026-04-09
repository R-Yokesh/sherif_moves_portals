import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  IconButton,
  Paper,
  Divider,
  Grid,
  Breadcrumbs,
  Link as MuiLink,
  CircularProgress
} from '@mui/material';
import {
  Add,
  CloudUpload,
  DeleteOutline,
  NavigateNext,
  Image as ImageIcon
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import HeaderPart from '../../commonComponents/Header/HeaderPart';
import { GetAPI, PutAPI, DeleteAPI } from '../../ApiServices/ApiServices';
import { toast, ToastContainer } from 'react-toastify';

const PRIMARY_COLOR = '#F97316';

const EditAssessment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('');
  const [levels, setLevels] = useState([]); // Dynamic Levels State
  const [sections, setSections] = useState([]);
  
  // UI Loading States
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [loadingLevels, setLoadingLevels] = useState(false);

  /* ---------------- Fetch Levels and Details ---------------- */
  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await Promise.all([fetchAssessmentLevels(), fetchAssessmentDetails()]);
      setLoading(false);
    };
    initData();
  }, [id]);

  const fetchAssessmentLevels = async () => {
    try {
      setLoadingLevels(true);
      const res = await GetAPI('/admin/assessments/levels');
      if (res?.success && Array.isArray(res.data)) {
        setLevels(res.data);
      }
    } catch (error) {
      console.error("Error fetching levels:", error);
    } finally {
      setLoadingLevels(false);
    }
  };

  const fetchAssessmentDetails = async () => {
    if (!id) return;
    try {
      const res = await GetAPI(`/admin/assessments/${id}`);
      if (res.success && res.data) {
        const { title, description, sections = [], level: assessmentLevel } = res.data;
        setTitle(title);
        setDescription(description);
        setLevel(assessmentLevel || '');

        const formatted = sections.map(section => ({
          sectionId: section.section_id,
          sectionName: section.section_name,
          image: section.section_image || null,
          questions: (section.questions || []).map(q => ({
            questionId: q.question_id,
            questionText: q.question_text
          }))
        }));
        setSections(formatted);
      }
    } catch (err) {
      toast.error('Failed to fetch assessment details');
    }
  };

  /* ---------------- Handlers ---------------- */
  const handleAddSection = () => {
    setSections([...sections, { sectionId: null, sectionName: '', image: null, questions: [{ questionId: null, questionText: '' }] }]);
  };

  const handleSectionChange = (index, field, value) => {
    const updated = [...sections];
    updated[index][field] = value;
    setSections(updated);
  };

  const handleQuestionChange = (sectionIndex, questionIndex, value) => {
    const updated = [...sections];
    updated[sectionIndex].questions[questionIndex].questionText = value;
    setSections(updated);
  };

  const handleAddQuestion = (sectionIndex) => {
    const updated = [...sections];
    updated[sectionIndex].questions.push({ questionId: null, questionText: '' });
    setSections(updated);
  };

  const handleImageChange = (e, sectionIndex) => {
    const file = e.target.files[0];
    if (file) {
      const updated = [...sections];
      updated[sectionIndex].image = file;
      setSections(updated);
    }
  };

  const removeImage = (sectionIndex) => {
    const updated = [...sections];
    updated[sectionIndex].image = null;
    setSections(updated);
  };

  /* ---------------- Delete API Calls ---------------- */
  const handleDeleteQuestion = async (sectionIndex, questionIndex) => {
    const questionToDelete = sections[sectionIndex].questions[questionIndex];

    if (questionToDelete?.questionId) {
      try {
        const res = await DeleteAPI({ url: `/admin/assessments/questions/${questionToDelete.questionId}` });
        if (res?.success) {
          toast.success("Question deleted");
          const updated = [...sections];
          updated[sectionIndex].questions.splice(questionIndex, 1);
          setSections(updated);
        }
      } catch (err) {
        toast.error("Delete failed");
      }
    } else {
      const updated = [...sections];
      if (updated[sectionIndex].questions.length > 1) {
        updated[sectionIndex].questions.splice(questionIndex, 1);
        setSections(updated);
      }
    }
  };

  const handleDeleteSection = async (sectionIndex) => {
    const sectionToDelete = sections[sectionIndex];
    if (sectionToDelete?.sectionId) {
      try {
        const res = await DeleteAPI({ url: `/admin/assessments/sections/${sectionToDelete.sectionId}` });
        if (res?.success) {
          toast.success("Section deleted");
          const updated = [...sections];
          updated.splice(sectionIndex, 1);
          setSections(updated);
        }
      } catch (err) {
        toast.error("Delete failed");
      }
    } else {
      const updated = [...sections];
      updated.splice(sectionIndex, 1);
      setSections(updated);
    }
  };

  /* ---------------- Submit ---------------- */
  const handleSubmit = async () => {
    try {
      setSubmitLoading(true);
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("is_active", "1");
      formData.append("level", level);

      let totalQuestions = 0;
      const formattedSections = sections.map((section) => {
        totalQuestions += section.questions.length;
        if (section.image && typeof section.image !== 'string') {
          formData.append("section_image", section.image);
        }
        return {
          section_id: section.sectionId,
          section_name: section.sectionName,
          image_status: (section.image && typeof section.image !== 'string') ? 'new' : (section.image ? 'old' : 'removed'),
          existing_image: typeof section.image === 'string' ? section.image : null,
          questions: section.questions.map(q => ({
            question_id: q.questionId,
            question_text: q.questionText,
          })),
        };
      });

      formData.append("no_of_questions", totalQuestions);
      formData.append("sections", JSON.stringify(formattedSections));

      const res = await PutAPI({ url: `/admin/assessments/${id}`, data: formData });
      if (res?.success) {
        toast.success("Updated successfully!");
        setTimeout(() => navigate("/assessments"), 1500);
      }
    } catch (error) {
      toast.error(error?.message || "Update failed");
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) return (
    <Box p={10} textAlign="center">
      <CircularProgress sx={{ color: PRIMARY_COLOR }} />
      <Typography mt={2}>Loading details...</Typography>
    </Box>
  );

  return (
    <Box sx={{ backgroundColor: '#F8FAFC', minHeight: '100vh', pb: 5 }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart title="Edit Assessment" />

      <Box sx={{ px: { xs: 2, md: 5 }, py: 3 }}>
        <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3, color: '#64748B' }}>
          <MuiLink underline="hover" color="inherit" sx={{ cursor: 'pointer' }} onClick={() => navigate('/assessments')}>
            Assessment Master
          </MuiLink>
          <Typography color="text.primary" fontWeight={600}>Edit Assessment</Typography>
        </Breadcrumbs>

        {/* General Info */}
        <Paper elevation={0} sx={{ p: 4, mb: 4, borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <Typography variant="h6" fontWeight={700} mb={3} color="#1E293B">General Information</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} mb={1}>Assessment Title</Typography>
              <TextField fullWidth size="small" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} mb={1}>Description</Typography>
              <TextField fullWidth size="small" value={description} onChange={(e) => setDescription(e.target.value)} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} mb={1}>Level</Typography>
              <TextField
                select
                size="small"
                fullWidth
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                SelectProps={{ native: true }}
              >
                <option value="">{loadingLevels ? "Loading..." : "Select level"}</option>
                {levels.map((lvl, idx) => (
                  <option key={idx} value={lvl}>{lvl}</option>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* Dynamic Sections */}
        {sections.map((section, sIdx) => (
          <Paper key={sIdx} elevation={0} sx={{ mb: 4, borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
            <Box sx={{ backgroundColor: '#FFF7ED', px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography fontWeight={700} color={PRIMARY_COLOR}>SECTION {sIdx + 1}</Typography>
              <IconButton onClick={() => handleDeleteSection(sIdx)} size="small" sx={{ color: '#EF4444' }}>
                <DeleteOutline fontSize="small" />
              </IconButton>
            </Box>

            <Box sx={{ p: 3 }}>
              <Grid container spacing={3} mb={3}>
                <Grid item xs={12} md={7}>
                  <Typography variant="body2" fontWeight={600} mb={1}>Section Name</Typography>
                  <TextField fullWidth size="small" value={section.sectionName} onChange={(e) => handleSectionChange(sIdx, 'sectionName', e.target.value)} />
                </Grid>
                <Grid item xs={12} md={5}>
                  <Typography variant="body2" fontWeight={600} mb={1}>Reference Image</Typography>
                  {!section.image ? (
                    <Button variant="outlined" component="label" fullWidth startIcon={<CloudUpload />} sx={{ height: '40px', borderStyle: 'dashed', textTransform: 'none' }}>
                      Upload Image
                      <input hidden type="file" accept="image/*" onChange={(e) => handleImageChange(e, sIdx)} />
                    </Button>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, border: '1px solid #F97316', borderRadius: 1, backgroundColor: '#FFF7ED' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <ImageIcon sx={{ color: PRIMARY_COLOR }} />
                        <Typography variant="body2" noWrap sx={{ maxWidth: '150px' }}>
                          {typeof section.image === 'string' ? section.image : section.image.name}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={() => removeImage(sIdx)}><DeleteOutline fontSize="small" color="error" /></IconButton>
                    </Box>
                  )}
                </Grid>
              </Grid>

              <Divider sx={{ mb: 3 }} />

              <Box display="flex" justifyContent="space-between" mb={2}>
                <Typography variant="subtitle1" fontWeight={700}>Questions</Typography>
                <Button size="small" startIcon={<Add />} onClick={() => handleAddQuestion(sIdx)} sx={{ color: PRIMARY_COLOR }}>Add Question</Button>
              </Box>

              <Grid container spacing={2}>
                {section.questions.map((q, qIdx) => (
                  <Grid item xs={12} key={qIdx}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Typography variant="body2" fontWeight={600} color="#94A3B8">Q{qIdx + 1}.</Typography>
                      <TextField fullWidth size="small" value={q.questionText} onChange={(e) => handleQuestionChange(sIdx, qIdx, e.target.value)} />
                      <IconButton onClick={() => handleDeleteQuestion(sIdx, qIdx)} size="small"><DeleteOutline fontSize="small" sx={{ color: '#EF4444' }} /></IconButton>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Paper>
        ))}

        <Box display="flex" justifyContent="center" mb={4}>
          <Button variant="outlined" onClick={handleAddSection} startIcon={<Add />} sx={{ borderColor: PRIMARY_COLOR, color: PRIMARY_COLOR, px: 4, borderRadius: '50px' }}>
            Add New Section
          </Button>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 3, borderTop: '1px solid #E2E8F0' }}>
          <Button variant="text" onClick={() => navigate(-1)} sx={{ color: '#64748B' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} disabled={submitLoading} sx={{ backgroundColor: PRIMARY_COLOR, px: 5, borderRadius: '50px', fontWeight: 700, '&:hover': { backgroundColor: '#EA580C' } }}>
            {submitLoading ? <CircularProgress size={24} color="inherit" /> : "Update Assessment"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default EditAssessment;