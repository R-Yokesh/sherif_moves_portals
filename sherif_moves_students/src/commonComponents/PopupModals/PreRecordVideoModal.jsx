import React, { useState, useEffect, useRef } from "react";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Divider,
  Chip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WifiOffIcon from "@mui/icons-material/WifiOff";
import OndemandVideoIcon from "@mui/icons-material/OndemandVideo";
import RemoveRedEyeOutlinedIcon from "@mui/icons-material/RemoveRedEyeOutlined";

const PreRecordVideoModal = ({ open, handleClose, session, batchData }) => {
  const [showPlayer, setShowPlayer] = useState(false);
  const videoRef = useRef(null);

  const isOffline   = session?.mode === "offline";
  const isPreRecord = session?.mode === "pre_record";

  const modeLabel = isOffline ? "Offline Session" : "Pre-Recorded";
  const modeColor = isOffline ? "#D97706" : "#16A34A";
  const modeBg    = isOffline ? "#FEF3C7" : "#DCFCE7";

  const video         = session?.rawSession?.video || {};
  const videoUrl      = video.url         || "";
  const thumbnailUrl  = video.thumbnail   || "";
  const videoTitle    = video.title       || "Pre-Recorded Session";
  const videoDesc     = video.description || "";
  const videoDuration = video.duration    || "";

  // Reset on close
  useEffect(() => {
    if (!open) setShowPlayer(false);
  }, [open]);

  // Once video element is in DOM, force play immediately
  useEffect(() => {
    if (showPlayer && videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay blocked by browser — user can tap play manually
      });
    }
  }, [showPlayer]);

  const handlePlayClick = () => {
    if (!videoUrl) return;
    setShowPlayer(true);
  };

  const handleClose_ = () => {
    setShowPlayer(false);
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose_}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "20px",
          p: "20px 20px 24px",
          overflow: "hidden",
          backgroundColor: "#FAFAFA",
          boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
        },
      }}
    >
      {/* Close button */}
      <IconButton
        onClick={handleClose_}
        sx={{
          position: "absolute", right: 14, top: 14, zIndex: 10,
          color: "#fff", backgroundColor: "#E53935", width: 30, height: 30,
          "&:hover": { backgroundColor: "#C62828" },
        }}
      >
        <CloseIcon sx={{ fontSize: 16 }} />
      </IconButton>

      {/* ── Info bar ──────────────────────────────────────────────────────── */}
      <Box
        sx={{
          display: "flex", alignItems: "center", flexWrap: "wrap",
          gap: "6px 0", background: "#F5F5F5", borderRadius: "40px",
          px: 2.5, py: 1.2, mt: 2.5, mb: 2,
        }}
      >
        {[
          { label: "Batch", value: batchData?.batch_name || "Batch 1" },
          { label: "Level", value: batchData?.level      || "Level 1" },
        ].map(({ label, value }) => (
          <React.Fragment key={label}>
            <Typography fontSize="13px" color="#555" sx={{ px: 1.5 }}>
              {label}&nbsp;
              <Box component="span" fontWeight={700} color="#111">{value}</Box>
            </Typography>
            <Divider orientation="vertical" sx={{ mx: 0.5, height: 16, alignSelf: "center" }} />
          </React.Fragment>
        ))}

        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5 }}>
          <AccessTimeIcon sx={{ fontSize: 14, color: "#555" }} />
          <Typography fontSize="13px" color="#555">
            Time&nbsp;
            <Box component="span" fontWeight={600} color="#111">
              {session?.startTimeRaw || ""}
            </Box>
          </Typography>
        </Box>

        {videoDuration && (
          <>
            <Divider orientation="vertical" sx={{ mx: 0.5, height: 16, alignSelf: "center" }} />
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, px: 1.5 }}>
              <RemoveRedEyeOutlinedIcon sx={{ fontSize: 14, color: "#555" }} />
              <Typography fontSize="13px" color="#555">
                Duration&nbsp;
                <Box component="span" fontWeight={600} color="#111">{videoDuration}</Box>
              </Typography>
            </Box>
          </>
        )}

        <Divider orientation="vertical" sx={{ mx: 0.5, height: 16, alignSelf: "center" }} />

        <Box sx={{ px: 1 }}>
          <Chip
            size="small"
            icon={
              isOffline
                ? <WifiOffIcon sx={{ fontSize: "13px !important", color: `${modeColor} !important` }} />
                : <OndemandVideoIcon sx={{ fontSize: "13px !important", color: `${modeColor} !important` }} />
            }
            label={modeLabel}
            sx={{
              backgroundColor: modeBg, color: modeColor, fontWeight: 700,
              fontSize: "12px", border: `1px solid ${modeColor}40`,
              "& .MuiChip-icon": { ml: "6px" },
            }}
          />
        </Box>
      </Box>

      {/* ── Offline view ──────────────────────────────────────────────────── */}
      {isOffline && (
        <Box
          sx={{
            borderRadius: "16px", border: "2px dashed #F97316",
            background: "linear-gradient(135deg, #FFF7ED 0%, #FEF3C7 100%)",
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", minHeight: "320px", gap: 2, px: 4, py: 6,
          }}
        >
          <WifiOffIcon sx={{ fontSize: 64, color: "#F97316", opacity: 0.85 }} />
          <Typography fontSize="20px" fontWeight={700} color="#92400E" textAlign="center">
            This is an Offline Session
          </Typography>
          <Typography fontSize="14px" color="#B45309" textAlign="center" maxWidth={420}>
            This session takes place in person and does not have a video recording.
            Please attend at your scheduled venue and time.
          </Typography>
          <Box sx={{ mt: 1, px: 3, py: 1, borderRadius: "12px", backgroundColor: "#FED7AA", border: "1px solid #F97316" }}>
            <Typography fontSize="13px" fontWeight={600} color="#92400E">
              📍 Scheduled: {session?.date}&nbsp;|&nbsp;{session?.time}
            </Typography>
          </Box>
        </Box>
      )}

      {/* ── Pre-recorded video player ─────────────────────────────────────── */}
      {isPreRecord && (
        <Box sx={{ borderRadius: "14px", overflow: "hidden", background: "#000" }}>

          {/* Video title + description */}
          {(videoTitle || videoDesc) && (
            <Box sx={{ px: 2, py: 1.5, background: "#111" }}>
              {videoTitle && (
                <Typography fontSize="15px" fontWeight={700} color="#fff">
                  {videoTitle}
                </Typography>
              )}
              {videoDesc && (
                <Typography fontSize="12px" color="rgba(255,255,255,0.6)" mt={0.4}>
                  {videoDesc}
                </Typography>
              )}
            </Box>
          )}

          {/* Thumbnail → click to play */}
          {!showPlayer ? (
            <Box
              onClick={handlePlayClick}
              sx={{
                position: "relative", width: "100%", height: "420px",
                cursor: videoUrl ? "pointer" : "default",
                background: "#000",
                display: "flex", alignItems: "center", justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {thumbnailUrl ? (
                <Box
                  component="img"
                  src={thumbnailUrl}
                  alt={videoTitle}
                  sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  onError={(e) => { e.target.style.display = "none"; }}
                />
              ) : (
                <Box
                  sx={{
                    width: "100%", height: "100%",
                    background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
                  }}
                />
              )}

              {/* Dark overlay */}
              <Box sx={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)" }} />

              {/* Play button */}
              {videoUrl && (
                <Box
                  sx={{
                    position: "absolute",
                    width: 72, height: 72, borderRadius: "50%",
                    background: "rgba(0,0,0,0.65)",
                    backdropFilter: "blur(4px)",
                    border: "2px solid rgba(255,255,255,0.3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "transform 0.2s, background 0.2s",
                    "&:hover": { transform: "scale(1.1)", background: "#F97316" },
                  }}
                >
                  <Box
                    sx={{
                      width: 0, height: 0,
                      borderTop: "14px solid transparent",
                      borderBottom: "14px solid transparent",
                      borderLeft: "22px solid #fff",
                      ml: "4px",
                    }}
                  />
                </Box>
              )}

              {/* No video fallback */}
              {!videoUrl && (
                <Typography sx={{ position: "absolute", color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>
                  No video available
                </Typography>
              )}
            </Box>
          ) : (
            /* Native video player — ref used to force play on mount */
            <Box sx={{ width: "100%", height: "420px", background: "#000" }}>
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                style={{ width: "100%", height: "100%", display: "block", objectFit: "contain" }}
              />
            </Box>
          )}
        </Box>
      )}
    </Dialog>
  );
};

export default PreRecordVideoModal;