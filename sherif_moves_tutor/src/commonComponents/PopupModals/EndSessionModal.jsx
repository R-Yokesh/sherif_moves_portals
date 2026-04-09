import React from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CallEndIcon from '@mui/icons-material/CallEnd';

const EndSessionModal = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px',
          padding: '8px',
        },
      }}
    >
      <DialogContent sx={{ padding: '10px' }}>
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
          <Box display="flex" alignItems="center" gap={1}>
            <CallEndIcon sx={{ fontSize: 22, color: '#FF2C2C' }} />
            <Typography fontSize="18px" fontWeight={600}>
              End Session
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Divider */}
        <Box sx={{ height: '1px', backgroundColor: '#EAEAEA', my: 1.5 }} />

        {/* Content */}
        <Typography fontSize="15px" fontWeight={500} mb={0.5}>
          Are you sure you want to end this session?
        </Typography>
        <Typography fontSize="13px" color="#8B8B8B" mb={3}>
         Your live session is in progress. Do you want to end?
        </Typography>

        {/* Actions */}
        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: '24px',
              px: 4,
              py: 1,
              textTransform: 'none',
              color: '#000',
              borderColor: '#000',
              fontWeight: 600,
              '&:hover': { borderColor: '#000', backgroundColor: '#f5f5f5' },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={onConfirm}
            sx={{
              borderRadius: '24px',
              px: 4,
              py: 1,
              textTransform: 'none',
              backgroundColor: '#FF2C2C',
              fontWeight: 600,
              '&:hover': { backgroundColor: '#d32f2f' },
            }}
          >
            End Session
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default EndSessionModal;