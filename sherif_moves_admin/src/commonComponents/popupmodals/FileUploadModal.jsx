import React, { useState } from 'react';
import {
  Box, Button, Modal, Typography, IconButton, Paper, LinearProgress
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { PostAPI } from '../../apiServices/ApiServices';
import { toast } from 'react-toastify';

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'white',
  borderRadius: 2,
  boxShadow: 24,
  p: 3,
};

const FileUploadModal = ({ open, onClose, onUpload }) => {
  const [file, setFile] = useState(null);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setUploadComplete(false);
      uploadFile(selected);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
      setUploadComplete(false);
      uploadFile(dropped);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setUploadComplete(false);
  };

  const uploadFile = (selectedFile) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    PostAPI(
      {
        url: '/students/import',
        data: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      },
      (response) => {
        setIsUploading(false);
        const isUploadSuccessful =
          response?.status === 'success' ||
          response?.message?.toLowerCase()?.includes('imported successfully');

        if (isUploadSuccessful) {
          toast.success(response?.message || 'File imported successfully!');
          setUploadComplete(true);

          setTimeout(() => {
            onUpload();        // Refresh student list
            handleRemove();    // Reset file
            onClose();         // Close modal
          }, 1000);
        } else {
          toast.error(response?.message || 'Failed to upload file');
          handleRemove();
        }
      },
      (error) => {
        setIsUploading(false);
        toast.error('An unexpected error occurred');
        console.error("API Error:", error);
        handleRemove();
      }
    );
  };

  const handleDownloadTemplate = async () => {
  const toastId = toast.loading("Preparing template for download...");
  try {
    const baseUrl = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem("token"); // ✅ Retrieve token from localStorage

    const response = await fetch(`${baseUrl}/students/download-template`, {
      headers: {
        Authorization: `Bearer ${token}`, // ✅ Set Authorization header
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'student_template.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    toast.update(toastId, {
      render: "Template download started!",
      type: "success",
      isLoading: false,
      autoClose: 2000,
    });
  } catch (error) {
    console.error("Download error:", error);
    toast.update(toastId, {
      render: "Failed to download template",
      type: "error",
      isLoading: false,
      autoClose: 2000,
    });
  }
};


  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={modalStyle}>
        <Box display="flex" justifyContent="space-between">
          <Typography fontWeight="bold" color="#473589">Import Excel</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon sx={{ color: 'red' }} />
          </IconButton>
        </Box>

        <Typography fontSize={13} color="gray" mt={1}>
          Select and upload the Excel or CSV
        </Typography>

        <Box
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          sx={{
            mt: 2,
            border: '2px dashed #ccc',
            borderRadius: '10px',
            p: 3,
            textAlign: 'center',
            backgroundColor: '#fafafa',
            cursor: 'pointer'
          }}
        >
          <CloudUploadIcon sx={{ fontSize: 40, color: '#8e8e8e' }} />
          <Typography>Choose a file or drag & drop it here</Typography>
          <Typography fontSize={13} color="gray">XLSX or CSV format, up to 5MB</Typography>
          <Button
            variant="contained"
            component="label"
            sx={{
              mt: 2,
              backgroundColor: '#473589',
              borderRadius: '20px',
              textTransform: 'none'
            }}
          >
            Browse File
            <input
              hidden
              type="file"
              onChange={handleFileChange}
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            />
          </Button>
        </Box>

        {file && (
          <Paper sx={{ mt: 3, p: 2, borderRadius: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Box display="flex" alignItems="center" gap={1}>
                {uploadComplete ? (
                  <CheckCircleIcon sx={{ color: 'green' }} />
                ) : (
                  <InsertDriveFileIcon sx={{ color: '#4caf50' }} />
                )}
                <Box>
                  <Typography fontSize={14}>{file.name}</Typography>
                  <Typography fontSize={12} color="gray">
                    {Math.round(file.size / 1024)} KB - {uploadComplete ? 'Upload complete' : 'Uploading...'}
                  </Typography>
                </Box>
              </Box>
              <IconButton onClick={handleRemove}>
                <CloseIcon fontSize="small" sx={{ color: 'red' }} />
              </IconButton>
            </Box>

            {isUploading && (
              <LinearProgress
                variant="indeterminate"
                sx={{ mt: 1, height: 6, borderRadius: 5 }}
              />
            )}
          </Paper>
        )}

        <Box textAlign="center" mt={3}>
          <Button
            variant="outlined"
            onClick={handleDownloadTemplate}
            sx={{
              borderRadius: '25px',
              textTransform: 'none',
              color: '#473589',
              borderColor: '#473589',
              fontSize: '16px',
              px: 4,
              py: 1.5,
              minWidth: '200px',
              height: '48px'
            }}
          >
            Download Template
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default FileUploadModal;
