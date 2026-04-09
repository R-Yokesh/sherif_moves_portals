import React from 'react';
import { Dialog, DialogContent, Box, Typography, Button, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { BsPersonCheck } from "react-icons/bs";

const EnableBranchModal = ({ open, onClose, onConfirm }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: { borderRadius: '20px', padding: '8px' } }}
    >
      <DialogContent sx={{ padding: '10px' }}>
        {/* Header */}
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5}>
          <Box display="flex" alignItems="center" gap={1}>
            <BsPersonCheck size={22} color="#008020" />
            <Typography fontSize="18px" fontWeight={600}>Enable Branch</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* Divider */}
        <Box sx={{ height: '1px', backgroundColor: '#EAEAEA', my: 1.5 }} />

        {/* Content */}
        <Typography fontSize="15px" fontWeight={500} mb={0.5}>
          Are you sure you want to enable this branch?
        </Typography>
        <Typography fontSize="13px" color="#8B8B8B" mb={3}>
          This action can be reversed at any time.
        </Typography>

        {/* Actions */}
        <Box display="flex" justifyContent="center" gap={2}>
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: '24px', px: 4, py: 1, textTransform: 'none',
              color: '#000', borderColor: '#000', fontWeight: 600,
              '&:hover': { borderColor: '#000', backgroundColor: '#f5f5f5' },
            }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={onConfirm}
            sx={{
              borderRadius: '24px', px: 4, py: 1, textTransform: 'none',
              backgroundColor: '#F97316', fontWeight: 600, boxShadow: 'none',
              '&:hover': { backgroundColor: '#ea580c', boxShadow: 'none' },
            }}
          >
            Enable Branch
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default EnableBranchModal;