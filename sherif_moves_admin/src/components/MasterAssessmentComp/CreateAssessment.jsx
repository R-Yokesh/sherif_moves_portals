import React, { useState, useEffect } from 'react';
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
  Link as MuiLink
} from '@mui/material';
import {
  Add,
  CloudUpload,
  DeleteOutline,
  NavigateNext,
  Image as ImageIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import HeaderPart from '../../commonComponents/Header/HeaderPart';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { PostAPI, GetAPI } from '../../ApiServices/ApiServices';

const PRIMARY_COLOR = '#F97316';

const CreateAssessment = () => {
  const navigate = useNavigate();
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('');
  const [levels, setLevels] = useState([]); // Dynamic Levels from API
  const [loadingLevels, setLoadingLevels] = useState(false);
  const [sections, setSections] = useState([
    {
      sectionName: '',
      image: null,
      questions: ['']
    }
  ]);

  // --- Fetch Levels on Mount ---
  useEffect(() => {
    fetchAssessmentLevels();
  }, []);

  const fetchAssessmentLevels = async () => {
    try {
      setLoadingLevels(true);
      const res = await GetAPI('/admin/assessments/levels');
      if (res?.success && Array.isArray(res.data)) {
        setLevels(res.data);
      } else {
        toast.error("Failed to load assessment levels");
      }
    } catch (error) {
      console.error("Error fetching levels:", error);
    } finally {
      setLoadingLevels(false);
    }
  };

  // --- Dynamic Form Handlers ---
  const handleAddSection = () => {
    setSections([...sections, { sectionName: '', image: null, questions: [''] }]);
  };

  const handleSectionChange = (index, field, value) => {
    const updated = [...sections];
    updated[index][field] = value;
    setSections(updated);
  };

  const handleQuestionChange = (sectionIndex, questionIndex, value) => {
    const updated = [...sections];
    updated[sectionIndex].questions[questionIndex] = value;
    setSections(updated);
  };

  const handleAddQuestion = (sectionIndex) => {
    const updated = [...sections];
    updated[sectionIndex].questions.push('');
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

  const handleDeleteQuestion = (sectionIndex, questionIndex) => {
    const updated = [...sections];
    if (updated[sectionIndex].questions.length > 1) {
      updated[sectionIndex].questions.splice(questionIndex, 1);
      setSections(updated);
    }
  };

  const handleDeleteSection = (sectionIndex) => {
    if (sections.length > 1) {
      const updated = [...sections];
      updated.splice(sectionIndex, 1);
      setSections(updated);
    }
  };

  // --- Submit Logic ---
  const handleSubmit = async () => {
    // Basic Validation
    if (!title || !level) {
      toast.warning("Assessment Title and Level are required!");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("level", level);

    let totalQuestionsCount = 0;

    const formattedSections = sections.map((section, index) => {
      totalQuestionsCount += section.questions.length;

      if (section.image) {
        // Appending binary image with unique key
        formData.append(`section_image_${index}`, section.image);
      }

      return {
        section_name: section.sectionName,
        image_field: section.image ? `section_image_${index}` : null,
        questions: section.questions.map(q => ({
          question_text: q,
        })),
      };
    });

    formData.append("no_of_questions", totalQuestionsCount);
    formData.append("sections", JSON.stringify(formattedSections));

    try {
      const res = await PostAPI({
        url: "/admin/assessments",
        data: formData,
      });

      if (res?.success) {
        toast.success("Assessment created successfully!");
        setTimeout(() => navigate("/assessments"), 1500);
      } else {
        toast.error(res?.message || "Failed to create assessment");
      }
    } catch (error) {
      toast.error(error?.message || "Network error occurred");
    }
  };

  return (
    <Box sx={{ backgroundColor: '#F8FAFC', minHeight: '100vh', pb: 5 }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart title="Create New Assessment" />
      
      <Box sx={{ px: { xs: 2, md: 5 }, py: 3 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 3, color: '#64748B' }}>
          <MuiLink underline="hover" color="inherit" sx={{ cursor: 'pointer' }} onClick={() => navigate('/assessments')}>
            Assessment Master
          </MuiLink>
          <Typography color="text.primary" fontWeight={600}>Create New Assessment</Typography>
        </Breadcrumbs>

        {/* 1. General Info Section */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <Typography variant="h6" fontWeight={700} mb={3} color="#1E293B">General Information</Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} mb={1}>Assessment Title<span style={{color:'red'}}>*</span></Typography>
              <TextField fullWidth size="small" placeholder="Enter title" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} mb={1}>Description</Typography>
              <TextField fullWidth size="small" placeholder="Brief description" value={description} onChange={(e) => setDescription(e.target.value)} />
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} mb={1}>Level<span style={{color:'red'}}>*</span></Typography>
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

        {/* 2. Dynamic Sections Loop */}
        {sections.map((section, sIdx) => (
          <Paper key={sIdx} elevation={0} sx={{ p: 0, mb: 4, borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
            <Box sx={{ backgroundColor: '#FFF7ED', px: 3, py: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #FFEDD5' }}>
              <Typography fontWeight={700} color={PRIMARY_COLOR}>SECTION {sIdx + 1}</Typography>
              {sections.length > 1 && (
                <IconButton onClick={() => handleDeleteSection(sIdx)} size="small" sx={{ color: '#EF4444' }}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              )}
            </Box>

            <Box sx={{ p: 3 }}>
              <Grid container spacing={3} mb={3}>
                <Grid item xs={12} md={7}>
                  <Typography variant="body2" fontWeight={600} mb={1}>Section Name</Typography>
                  <TextField fullWidth size="small" placeholder="e.g. Logical Reasoning" value={section.sectionName} onChange={(e) => handleSectionChange(sIdx, 'sectionName', e.target.value)} />
                </Grid>
                <Grid item xs={12} md={5}>
                  <Typography variant="body2" fontWeight={600} mb={1}>Reference Image (Optional)</Typography>
                  {!section.image ? (
                    <Button variant="outlined" component="label" fullWidth startIcon={<CloudUpload />} sx={{ height: '40px', borderStyle: 'dashed', borderColor: '#CBD5E1', color: '#64748B', textTransform: 'none' }}>
                      Upload Image
                      <input hidden type="file" accept="image/*" onChange={(e) => handleImageChange(e, sIdx)} />
                    </Button>
                  ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, border: '1px solid #F97316', borderRadius: 1, backgroundColor: '#FFF7ED' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <ImageIcon sx={{ color: PRIMARY_COLOR }} />
                        <Typography variant="body2" noWrap sx={{ maxWidth: '150px' }}>{section.image.name}</Typography>
                      </Box>
                      <IconButton size="small" onClick={() => removeImage(sIdx)}>
                        <DeleteOutline fontSize="small" color="error" />
                      </IconButton>
                    </Box>
                  )}
                </Grid>
              </Grid>

              <Divider sx={{ mb: 3 }} />

              <Box sx={{ px: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1" fontWeight={700}>Questions</Typography>
                  <Button size="small" startIcon={<Add />} onClick={() => handleAddQuestion(sIdx)} sx={{ color: PRIMARY_COLOR, fontWeight: 600 }}>Add Question</Button>
                </Box>

                <Grid container spacing={2}>
                  {section.questions.map((q, qIdx) => (
                    <Grid item xs={12} key={qIdx}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Typography variant="body2" fontWeight={600} color="#94A3B8" sx={{ minWidth: '25px' }}>Q{qIdx + 1}.</Typography>
                        <TextField fullWidth size="small" placeholder="Type question..." value={q} onChange={(e) => handleQuestionChange(sIdx, qIdx, e.target.value)} />
                        {section.questions.length > 1 && (
                          <IconButton onClick={() => handleDeleteQuestion(sIdx, qIdx)} size="small">
                            <DeleteOutline fontSize="small" sx={{ color: '#94A3B8' }} />
                          </IconButton>
                        )}
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Box>
          </Paper>
        ))}

        {/* 3. Add New Section Button */}
        <Box display="flex" justifyContent="center" mb={4}>
          <Button variant="outlined" onClick={handleAddSection} startIcon={<Add />} sx={{ borderColor: PRIMARY_COLOR, color: PRIMARY_COLOR, px: 4, borderRadius: '50px', fontWeight: 600 }}>
            Add New Section
          </Button>
        </Box>

        {/* 4. Global Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 3, borderTop: '1px solid #E2E8F0' }}>
          <Button variant="text" onClick={() => navigate(-1)} sx={{ color: '#64748B', fontWeight: 600 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ backgroundColor: PRIMARY_COLOR, px: 5, borderRadius: '50px', fontWeight: 700, '&:hover': { backgroundColor: '#EA580C' } }}>
            Save Assessment
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default CreateAssessment;