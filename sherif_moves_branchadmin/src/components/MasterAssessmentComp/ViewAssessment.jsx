import React, { useEffect, useState } from 'react';
import {
  Box, 
  Typography, 
  Dialog, 
  DialogContent, 
  IconButton, 
  Paper, 
  Divider, 
  Grid, 
  Breadcrumbs, 
  Link as MuiLink,
  Button,
  CircularProgress
} from '@mui/material';
import {
  Close as CloseIcon, 
  NavigateNext, 
  Image as ImageIcon, 
  Visibility
} from "@mui/icons-material";
import { useParams, useNavigate } from 'react-router-dom';
import HeaderPart from '../../commonComponents/Header/HeaderPart';
import { GetAPI } from '../../ApiServices/ApiServices'; 
import { toast, ToastContainer } from 'react-toastify';

const PRIMARY_COLOR = '#F97316';

const ViewAssessment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [assessment, setAssessment] = useState({
    title: '',
    description: '',
    sections: [],
    level: '',
  });
  
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState({});
  const [openImage, setOpenImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const baseURL = import.meta.env.VITE_API_BASE_URL_IMAGE;

  /* ---------------- Helper: Get Full Image Path ---------------- */
  const getFullImagePath = (imageName) => {
    if (!imageName) return "";
    const cleanBase = baseURL?.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
    return `${cleanBase}/uploads/${imageName}`;
  };

  const handleOpenImage = (imgName) => {
    setSelectedImage(getFullImagePath(imgName));
    setOpenImage(true);
  };

  const handleCloseImage = () => {
    setSelectedImage(null);
    setOpenImage(false);
  };

  /* ---------------- Fetch Details ---------------- */
  useEffect(() => {
    const fetchAssessmentDetails = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const res = await GetAPI(`/branches/assessments/${id}`);
        
        if (res.success && res.data) {
          const { title, description, sections = [], level } = res.data;
          
          const formattedSections = sections.map((section) => ({
            sectionName: section.section_name,
            image: section.section_image || null,
            questions: (section.questions || []).map((q) => q.question_text),
          }));

          setAssessment({ 
            title, 
            description, 
            sections: formattedSections, 
            level: level || '' 
          });
        } else {
          toast.error(res.message || "Failed to load assessment");
        }
      } catch (error) {
        console.error("View Fetch Error:", error);
        toast.error("Error connecting to server");
      } finally {
        setLoading(false);
      }
    };

    fetchAssessmentDetails();
  }, [id]);

  const handleImageError = (index) => {
    setFailedImages((prev) => ({ ...prev, [index]: true }));
  };

  if (loading) {
    return (
      <Box p={10} textAlign="center">
        <CircularProgress sx={{ color: PRIMARY_COLOR }} />
        <Typography color="#64748B" mt={2} fontWeight={500}>Loading assessment details...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: '#F8FAFC', minHeight: '100vh', pb: 5 }}>
      <ToastContainer position="top-right" autoClose={3000} />
      <HeaderPart title="View Assessment Details" />

      <Box sx={{ px: { xs: 2, md: 5 }, py: 3 }}>
        {/* Breadcrumbs */}
        <Breadcrumbs 
          separator={<NavigateNext fontSize="small" />} 
          sx={{ mb: 3, color: '#64748B' }}
        >
          <MuiLink underline="hover" color="inherit" sx={{ cursor: 'pointer' }} onClick={() => navigate('/assessments')}>
            Assessment Master
          </MuiLink>
          <Typography color="text.primary" fontWeight={600}>View Assessment</Typography>
        </Breadcrumbs>

        {/* 1. General Info Card (Matches Create UI) */}
        <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: '12px', border: '1px solid #E2E8F0' }}>
          <Typography variant="h6" fontWeight={700} mb={3} color="#1E293B">
            General Information
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} color="#64748B" mb={1}>Assessment Title</Typography>
              <Typography variant="subtitle1" fontWeight={700} color="#1E293B">
                {assessment.title || 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} color="#64748B" mb={1}>Description</Typography>
              <Typography variant="subtitle1" color="#334155">
                {assessment.description || 'N/A'}
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <Typography variant="body2" fontWeight={600} color="#64748B" mb={1}>Level</Typography>
              <Box sx={{ display: 'inline-block', bgcolor: '#FFF7ED', px: 2, py: 0.5, borderRadius: '20px', border: '1px solid #FFEDD5' }}>
                 <Typography variant="body2" fontWeight={700} color={PRIMARY_COLOR}>
                   {assessment.level || 'N/A'}
                 </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* 2. Sections Loop (Matches Create Section Style) */}
        {assessment.sections.length > 0 ? (
          assessment.sections.map((section, sIdx) => (
            <Paper key={sIdx} elevation={0} sx={{ mb: 4, borderRadius: '12px', border: '1px solid #E2E8F0', overflow: 'hidden' }}>
              {/* Card Header matching Create Section Header */}
              <Box sx={{ backgroundColor: '#FFF7ED', px: 3, py: 2, display: 'flex', alignItems: 'center', borderBottom: '1px solid #FFEDD5' }}>
                <Typography fontWeight={700} color={PRIMARY_COLOR}>SECTION {sIdx + 1}</Typography>
              </Box>

              <Box sx={{ p: 3 }}>
                <Grid container spacing={3} mb={3}>
                  <Grid item xs={12} md={7}>
                    <Typography variant="body2" fontWeight={600} color="#64748B" mb={1}>Section Name</Typography>
                    <Typography variant="h6" fontWeight={700} color="#1E293B">{section.sectionName || 'N/A'}</Typography>
                  </Grid>

                  <Grid item xs={12} md={5}>
                    <Typography variant="body2" fontWeight={600} color="#64748B" mb={1}>Reference Image</Typography>
                    {section.image && !failedImages[sIdx] ? (
                      <Box sx={{ position: 'relative', width: 'fit-content', cursor: 'pointer', '&:hover .overlay': { opacity: 1 } }}>
                        <img 
                          src={getFullImagePath(section.image)} 
                          alt="section" 
                          style={{ height: '80px', width: '120px', borderRadius: '8px', border: '1px solid #E2E8F0', objectFit: 'cover' }} 
                          onError={() => handleImageError(sIdx)} 
                          onClick={() => handleOpenImage(section.image)}
                        />
                        <Box 
                          className="overlay" 
                          onClick={() => handleOpenImage(section.image)}
                          sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, bgcolor: 'rgba(0,0,0,0.4)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s' }}
                        >
                          <Visibility sx={{ color: '#fff' }} />
                        </Box>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#94A3B8', height: '56px', border: '1px dashed #CBD5E1', borderRadius: '8px', px: 2, bgcolor: '#F8FAFC' }}>
                        <ImageIcon fontSize="small" />
                        <Typography variant="body2" sx={{ fontStyle: 'italic' }}>No reference image</Typography>
                      </Box>
                    )}
                  </Grid>
                </Grid>

                <Divider sx={{ mb: 3 }} />

                <Typography variant="subtitle1" fontWeight={700} color="#1E293B" mb={2}>Questions</Typography>
                <Grid container spacing={2}>
                  {section.questions.length > 0 ? (
                    section.questions.map((q, qIdx) => (
                      <Grid item xs={12} key={qIdx}>
                        <Box sx={{ display: 'flex', gap: 2, p: 2, borderRadius: '8px', backgroundColor: '#F8FAFC', border: '1px solid #F1F5F9' }}>
                          <Typography variant="body2" fontWeight={800} color={PRIMARY_COLOR}>Q{qIdx + 1}.</Typography>
                          <Typography variant="body2" color="#334155" fontWeight={600}>{q}</Typography>
                        </Box>
                      </Grid>
                    ))
                  ) : (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="#94A3B8" sx={{ fontStyle: 'italic' }}>No questions added in this section.</Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </Paper>
          ))
        ) : (
          <Paper sx={{ p: 5, textAlign: 'center', border: '1px dashed #CBD5E1', borderRadius: '12px' }}>
            <Typography color="#94A3B8">No sections found for this assessment.</Typography>
          </Paper>
        )}

        {/* Footer Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, pt: 3, borderTop: '1px solid #E2E8F0' }}>
          <Button 
            variant="contained" 
            onClick={() => navigate(-1)}
            sx={{ 
              backgroundColor: '#1E293B', 
              px: 6, 
              py: 1.2, 
              borderRadius: '50px', 
              fontWeight: 700, 
              textTransform: 'none', 
              boxShadow: '0 4px 12px rgba(30, 41, 59, 0.2)',
              '&:hover': { backgroundColor: '#0F172A' } 
            }}
          >
            Back to List
          </Button>
        </Box>
      </Box>

      {/* Image Preview Dialog */}
      <Dialog open={openImage} onClose={handleCloseImage} maxWidth="md" fullWidth>
        <Box sx={{ p: 1, display: 'flex', justifyContent: 'flex-end', bgcolor: '#000' }}>
           <IconButton onClick={handleCloseImage} sx={{ color: '#fff' }}><CloseIcon /></IconButton>
        </Box>
        <DialogContent sx={{ p: 0, bgcolor: '#000', textAlign: 'center', pb: 2 }}>
          {selectedImage && (
            <img 
              src={selectedImage} 
              alt="Preview" 
              style={{ maxWidth: "100%", maxHeight: "80vh", objectFit: 'contain' }} 
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default ViewAssessment;