import React from "react";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const InvoiceModal = ({ open, onClose }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: "565px",
          maxWidth: "565px",
          height: "720px",              
          borderRadius: "16px",
          padding: "16px 20px 20px",
          display: "flex",
          flexDirection: "column",      
          overflow: "hidden",           
        },
      }}
      BackdropProps={{
        sx: {
          backdropFilter: "blur(6px)",
          backgroundColor: "rgba(0,0,0,0.4)",
        },
      }}
    >

      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mb={2}
      >
        <Typography
          variant="h6"
          sx={{ fontWeight: 600, color: "#F97316" }}
        >
          Invoice
        </Typography>

        <IconButton onClick={onClose}>
          <CloseIcon sx={{ color: "#F44336" }} />
        </IconButton>
      </Box>

      <Box
        sx={{
          flex: 1,                      
          overflowY: "auto",            
          display: "flex",
          justifyContent: "center",
          paddingRight: "6px",
          mb: 2,
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: "520px",
            minHeight: "680px",
            backgroundColor: "#FDE7CF",
            borderRadius: "12px",
            border: "1px solid #E5E7EB",
            padding: "16px",
            boxShadow: "0px 6px 20px rgba(0,0,0,0.08)",
          }}
        >
          <Box
            sx={{
              height: "100%",
              border: "1px solid #000",
              backgroundColor: "#FFEFD6",
              borderRadius: "6px",
            }}
          />
        </Box>
      </Box>

      {/* ================= FOOTER ================= */}
      <Box
        sx={{
          pt: 1,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Button
          variant="contained"
          sx={{
            backgroundColor: "#F97316",
            textTransform: "none",
            borderRadius: "8px",
            padding: "10px 28px",
            fontWeight: 600,
            "&:hover": {
              backgroundColor: "#EA580C",
            },
          }}
        >
          Download as PDF
        </Button>
      </Box>
    </Dialog>
  );
};

export default InvoiceModal;
