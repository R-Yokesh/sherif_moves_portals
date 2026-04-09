



import React, { useState } from 'react';
import { Modal, Box, Typography, IconButton, Button } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShowQRCodeModal from './ShowQRCodeModal';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  bgcolor: 'white',
  boxShadow: 24,
  borderRadius: 4,
  maxWidth: 600,
  width: '90%',
  p: 3,
  textAlign: 'center',
};

const AssessmentSubmittedModal = ({ open, onClose, certificateSrc, onSendEmail, onShowQR }) => {
  const [showQRModal, setShowQRModal] = useState(false);
  const [pdfError, setPdfError] = useState(false);
  const [pdfLoaded, setPdfLoaded] = useState(false);

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={style}>
        <Box position="relative" mb={2}>
          <Typography variant="h6" fontWeight={600}>
            Certificate Preview
          </Typography>
          <IconButton onClick={onClose} sx={{ position: 'absolute', top: 0, right: 0 }}>
            <CloseIcon sx={{ color: 'red' }} />
          </IconButton>
        </Box>

        {certificateSrc ? (
          <Box sx={{ mt: 2, height: 400, overflow: 'auto', border: '1px solid #ccc', borderRadius: 2 }}>
            {!pdfLoaded && !pdfError && (
              <Typography sx={{ my: 2 }}>Loading certificate preview...</Typography>
            )}
            {pdfError ? (
              <Typography color="error">Failed to load certificate. Try downloading it.</Typography>
            ) : (
              <iframe
                src={certificateSrc}
                title="Certificate"
                width="100%"
                height="100%"
                style={{ border: 'none', display: pdfLoaded ? 'block' : 'none' }}
                onLoad={() => setPdfLoaded(true)}
                onError={() => setPdfError(true)}
              />
            )}
            <Button
              variant="contained"
              href={certificateSrc}
              download="certificate.pdf"
              sx={{ mt: 2, backgroundColor: '#473589', borderRadius: 2 }}
            >
              Download Certificate
            </Button>
          </Box>
        ) : (
          <Typography>No certificate available</Typography>
        )}

        <Box display="flex" justifyContent="center" gap={2} mt={3}>
          <Button
            variant="contained"
            onClick={onShowQR || (() => setShowQRModal(true))}
            sx={{ backgroundColor: '#473589', borderRadius: 2 }}
          >
            Show QR
          </Button>
          <Button
            variant="contained"
            onClick={onSendEmail}
            sx={{ backgroundColor: '#473589', borderRadius: 2 }}
          >
            Send Email
          </Button>
        </Box>

        <ShowQRCodeModal
          open={showQRModal}
          onClose={() => setShowQRModal(false)}
          certificateURL={certificateSrc || ''}
        />
      </Box>
    </Modal>
  );
};

export default AssessmentSubmittedModal;
