import React, { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box, Typography, Chip, Avatar, Tabs, Tab, IconButton,
  Divider, CircularProgress, Tooltip, Badge, Button, Alert,
} from "@mui/material";
import MicIcon             from "@mui/icons-material/Mic";
import MicOffIcon          from "@mui/icons-material/MicOff";
import VideocamIcon        from "@mui/icons-material/Videocam";
import VideocamOffIcon     from "@mui/icons-material/VideocamOff";
import CallEndIcon         from "@mui/icons-material/CallEnd";
import ChatIcon            from "@mui/icons-material/Chat";
import PersonIcon          from "@mui/icons-material/Person";
import FullscreenIcon      from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon  from "@mui/icons-material/FullscreenExit";
import PeopleIcon          from "@mui/icons-material/People";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";

import AgoraRTC from "agora-rtc-sdk-ng";
import { client } from "../../config/agoraClient";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { PostAPI } from "../../ApiServices/ApiServices";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSessionLock } from "../../context/SessionLockContext";

const OnlineLive = () => {
  const navigate     = useNavigate();
  const location     = useLocation();
  const sessionId    = location?.state?.sessionId;
  const sessionData  = location?.state?.sessionData;
  const tutorUid     = location?.state?.tutorUid ?? sessionData?.tutorInfo?.tutor_id ?? null;
  const token        = localStorage.getItem("token");

  const studentName  = sessionData?.studentInfo?.student_name || "Student";
  const studentEmail = sessionData?.studentInfo?.email        || "";
  const apiTutorName = sessionData?.tutorInfo?.tutor_name     || "Tutor";

  // ── Refs ──────────────────────────────────────────────────────────────────────
  const localVideoRef       = useRef(null);
  const tutorVideoRef       = useRef(null);
  const videoContainerRef   = useRef(null);
  const hasJoinedRef        = useRef(false);
  const localAudioRef       = useRef(null);
  const localVideoTrackRef  = useRef(null);
  const tutorUserRef        = useRef(null);
  const localUidRef         = useRef(null);
  const dataStreamIdRef     = useRef(null);

  // ── State ─────────────────────────────────────────────────────────────────────
  const [tutorUser,         setTutorUser]         = useState(null);
  const [tutorInfo,         setTutorInfo]         = useState({ hasAudio: false, hasVideo: false, joinTime: null });
  const [isJoining,         setIsJoining]         = useState(true);
  const [joinError,         setJoinError]         = useState(null);
  const [muted,             setMuted]             = useState(false);
  const [cameraOff,         setCameraOff]         = useState(false);
  const [tabValue,          setTabValue]          = useState(0);
  const [isFullscreen,      setIsFullscreen]      = useState(false);
  const [resolvedTutorName, setResolvedTutorName] = useState(apiTutorName);

  const { setSessionLocked } = useSessionLock();

  useEffect(() => {
    setSessionLocked(true);
    return () => { setSessionLocked(false); };
  }, []);

  // ── On mount: redirect if arriving after a confirmed refresh ──────────────────
  useEffect(() => {
    if (sessionStorage.getItem("session_redirect")) {
      sessionStorage.removeItem("session_redirect");
      navigate("/dashboard");
    }
  }, [navigate]);

  // ── Block refresh / close tab / browser close ─────────────────────────────────
  //
  // THE STAGING BUG EXPLAINED:
  // On HTTPS (staging), Chrome/Firefox use bfcache (Back-Forward Cache).
  // When the "Leave?" dialog appears and user clicks CANCEL, the browser
  // briefly fires `pagehide` (with e.persisted = true) then restores the page.
  // The old code had `doCleanup` wired to `beforeunload`, which ran Agora teardown
  // during this bfcache snapshot — killing mic/cam/connection even on Cancel.
  //
  // THE FIX:
  // 1. `beforeunload` → ONLY shows the dialog, nothing else.
  // 2. `pagehide`     → ONLY runs cleanup when e.persisted = false (truly leaving).
  //                     e.persisted = true means bfcache — skip cleanup entirely.
  // 3. `pageshow`     → Fires when bfcache restores the page after Cancel.
  //                     Re-plays Agora video tracks back into DOM elements.
  // 4. doCleanup is no longer attached to beforeunload at all.
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = ""; // Shows native "Leave site?" dialog
    };

    const handlePageHide = (e) => {
      if (!e.persisted) {
        // User confirmed leaving (refresh or close tab/browser)
        // Write flag so the reloaded page redirects to /dashboard
        sessionStorage.setItem("session_redirect", "1");
        // Sync cleanup of media tracks (async leave not reliable here)
        try { localAudioRef.current?.stop(); localAudioRef.current?.close(); } catch {}
        try { localVideoTrackRef.current?.stop(); localVideoTrackRef.current?.close(); } catch {}
      }
      // e.persisted = true → bfcache snapshot for Cancel path → do nothing
    };

    const handlePageShow = (e) => {
      if (e.persisted) {
        // Page restored from bfcache after user clicked Cancel on the dialog.
        // Agora video elements detach during bfcache freeze — re-play them.
        setTimeout(() => {
          if (localVideoTrackRef.current && localVideoRef.current) {
            localVideoTrackRef.current.play(localVideoRef.current);
          }
          if (tutorUserRef.current?.videoTrack && tutorVideoRef.current) {
            tutorUserRef.current.videoTrack.play(tutorVideoRef.current);
          }
        }, 200);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide",     handlePageHide);
    window.addEventListener("pageshow",     handlePageShow);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide",     handlePageHide);
      window.removeEventListener("pageshow",     handlePageShow);
    };
  }, []);

  // ── Block browser back button ─────────────────────────────────────────────────
  useEffect(() => {
    const handlePopState = () => window.history.pushState(null, "", window.location.href);
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // ── Role check ────────────────────────────────────────────────────────────────
  const isTutorUser = useCallback((user) => {
    if (!user) return false;
    const remoteUid = String(user.uid);
    if (localUidRef.current !== null && remoteUid === String(localUidRef.current)) return false;
    if (tutorUid !== null) return remoteUid === String(tutorUid);
    if (tutorUserRef.current !== null) return remoteUid === String(tutorUserRef.current.uid);
    return true;
  }, [tutorUid]);

  // ── Broadcast student name ────────────────────────────────────────────────────
  const broadcastStudentName = useCallback(async () => {
    try {
      if (dataStreamIdRef.current === null) {
        dataStreamIdRef.current = await client.createDataStream({ reliable: true, ordered: true });
      }
      const payload = JSON.stringify({
        type:  "USER_INFO",
        uid:   localUidRef.current,
        name:  studentName,
        email: studentEmail,
        role:  "student",
      });
      await client.sendStreamMessage(dataStreamIdRef.current, new TextEncoder().encode(payload));
    } catch (e) {
      console.warn("broadcastStudentName:", e);
    }
  }, [studentName, studentEmail]);

  // ── Cleanup (intentional leave only) ─────────────────────────────────────────
  const doCleanup = useCallback(async () => {
    try {
      if (localAudioRef.current) {
        localAudioRef.current.stop();
        localAudioRef.current.close();
        localAudioRef.current = null;
      }
      if (localVideoTrackRef.current) {
        localVideoTrackRef.current.stop();
        localVideoTrackRef.current.close();
        localVideoTrackRef.current = null;
      }
      if (client.connectionState === "CONNECTED") await client.leave();
    } catch (e) { console.error("Cleanup:", e); }
  }, []);

  // ── JOIN ──────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (hasJoinedRef.current) return;
    hasJoinedRef.current = true;

    const init = async () => {
      try {
        if (!sessionData?.appId) throw new Error("Missing session data");
        const { appId, channelName, rtcToken, uid } = sessionData;

        localUidRef.current = uid;

        if (client.connectionState !== "DISCONNECTED") await client.leave();
        await client.join(appId, channelName, rtcToken, uid);

        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
        const videoTrack = await AgoraRTC.createCameraVideoTrack();
        localAudioRef.current      = audioTrack;
        localVideoTrackRef.current = videoTrack;

        await client.publish([audioTrack, videoTrack]);

        setTimeout(() => {
          if (localVideoRef.current) videoTrack.play(localVideoRef.current);
        }, 100);

        setTimeout(broadcastStudentName, 500);

        for (const user of client.remoteUsers) {
          if (String(user.uid) === String(uid)) continue;
          try {
            if (user.hasVideo) {
              await client.subscribe(user, "video");
              if (isTutorUser(user)) {
                if (tutorUserRef.current === null) {
                  tutorUserRef.current = user;
                  setTutorUser(user);
                }
                setTutorInfo((prev) => ({
                  ...prev, hasVideo: true,
                  joinTime: prev.joinTime || new Date().toLocaleTimeString(),
                }));
                setTimeout(() => {
                  if (tutorVideoRef.current && user.videoTrack) {
                    user.videoTrack.play(tutorVideoRef.current);
                  }
                }, 300);
              }
            }
            if (user.hasAudio) {
              await client.subscribe(user, "audio");
              if (isTutorUser(user)) setTutorInfo((prev) => ({ ...prev, hasAudio: true }));
              user.audioTrack?.play();
            }
          } catch (e) {
            console.error("Failed to subscribe to existing user:", user.uid, e);
          }
        }

        setIsJoining(false);
      } catch (err) {
        console.error("Agora join error:", err);
        const msg = err?.message?.includes("token")
          ? "Session token expired. Please start again."
          : "Failed to connect to live session.";
        setJoinError(msg);
        toast.error(msg);
        setIsJoining(false);
      }
    };

    init();

    // Only cleanup on React unmount (intentional navigation away via the app).
    // NOT wired to beforeunload — that caused the bfcache staging bug.
    return () => { doCleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Data stream listener ──────────────────────────────────────────────────────
  useEffect(() => {
    const onStreamMessage = (uid, data) => {
      try {
        const text = new TextDecoder().decode(data);
        const msg  = JSON.parse(text);

        if (msg.type === "USER_INFO" && msg.name) {
          if (tutorUid !== null && String(msg.uid ?? uid) === String(tutorUid)) {
            setResolvedTutorName(msg.name);
          } else if (tutorUserRef.current && String(msg.uid ?? uid) === String(tutorUserRef.current.uid)) {
            setResolvedTutorName(msg.name);
          }
        }

        if (msg.type === "REQUEST_INFO") broadcastStudentName();
      } catch (e) { /* ignore malformed */ }
    };

    client.on("stream-message", onStreamMessage);
    return () => { client.off("stream-message", onStreamMessage); };
  }, [tutorUid, broadcastStudentName]);

  // ── Remote user events ────────────────────────────────────────────────────────
  useEffect(() => {
    const onPublished = async (user, mediaType) => {
      if (localUidRef.current !== null && String(user.uid) === String(localUidRef.current)) return;

      await client.subscribe(user, mediaType);
      const thisPerson = isTutorUser(user);

      if (thisPerson) {
        if (tutorUserRef.current === null) {
          tutorUserRef.current = user;
          setTutorUser(user);
        }

        setTutorInfo((prev) => ({
          hasAudio: mediaType === "audio" ? true : prev.hasAudio,
          hasVideo: mediaType === "video" ? true : prev.hasVideo,
          joinTime: prev.joinTime || new Date().toLocaleTimeString(),
        }));

        if (mediaType === "video") {
          const playTutorVideo = () => {
            if (tutorVideoRef.current && user.videoTrack) user.videoTrack.play(tutorVideoRef.current);
          };
          playTutorVideo();
          setTimeout(playTutorVideo, 200);
          setTimeout(playTutorVideo, 600);
        }

        if (mediaType === "audio") user.audioTrack?.play();
        setTimeout(broadcastStudentName, 400);
      } else {
        if (mediaType === "audio") user.audioTrack?.play();
      }
    };

    const onUnpublished = (user, mediaType) => {
      if (tutorUserRef.current && String(user.uid) === String(tutorUserRef.current.uid)) {
        setTutorInfo((prev) => ({
          ...prev,
          hasAudio: mediaType === "audio" ? false : prev.hasAudio,
          hasVideo: mediaType === "video" ? false : prev.hasVideo,
        }));
      }
    };

    const onLeft = (user) => {
      if (tutorUserRef.current && String(user.uid) === String(tutorUserRef.current.uid)) {
        tutorUserRef.current = null;
        setTutorUser(null);
        setTutorInfo({ hasAudio: false, hasVideo: false, joinTime: null });
      }
    };

    client.on("user-published",   onPublished);
    client.on("user-unpublished", onUnpublished);
    client.on("user-left",        onLeft);

    return () => {
      client.off("user-published",   onPublished);
      client.off("user-unpublished", onUnpublished);
      client.off("user-left",        onLeft);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTutorUser, broadcastStudentName]);

  useEffect(() => {
    if (tutorUser && tutorVideoRef.current && tutorUser.videoTrack) {
      tutorUser.videoTrack.play(tutorVideoRef.current);
    }
  }, [tutorUser]);

  // ── Fullscreen ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      videoContainerRef.current?.requestFullscreen?.().catch((e) => console.error("Fullscreen:", e.message));
    } else {
      document.exitFullscreen();
    }
  };

  // ── Controls ──────────────────────────────────────────────────────────────────
  const toggleMic = async () => {
    const track = localAudioRef.current;
    if (!track) return;
    const nowMuted = !muted;
    await track.setEnabled(!nowMuted);
    setMuted(nowMuted);
  };

  const toggleCamera = async () => {
    const track = localVideoTrackRef.current;
    if (!track) return;
    const nowOff = !cameraOff;
    await track.setEnabled(!nowOff);
    setCameraOff(nowOff);
  };

  const handleEndCall = async () => {
    try {
      await PostAPI(
        { url: "/session/leave", data: { session_id: sessionId }, headers: { Authorization: `Bearer ${token}` } },
        () => toast.success("Left the class")
      );
    } catch { console.error("Leave error"); }
    await doCleanup();
    navigate("/dashboard");
  };

  // ── Loading ───────────────────────────────────────────────────────────────────
  if (isJoining) {
    return (
      <Box sx={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 2 }}>
        <CircularProgress sx={{ color: "#F97316" }} />
        <Typography>Joining Live Class...</Typography>
      </Box>
    );
  }

  if (joinError) {
    return (
      <Box>
        <HeaderPart />
        <Box sx={{ p: 3 }}>
          <Alert severity="error" action={
            <Button color="inherit" size="small" onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>
          }>
            {joinError}
          </Alert>
        </Box>
      </Box>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <Box>
      <HeaderPart />
      <ToastContainer />
      <Box sx={{ background: "#f5f6f8", minHeight: "100vh", p: 3 }}>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <Typography variant="body2" onClick={handleEndCall}
            sx={{ color: "#6b7280", cursor: "pointer", "&:hover": { textDecoration: "underline" } }}>
            {"<"} Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: "#9ca3af" }}>/</Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: "#111827" }}>Online Live Class</Typography>
        </Box>

        <Box sx={{ background: "#fff", borderRadius: 3, p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
          <Typography>Session: <b>{sessionId}</b></Typography>
          <Chip
            icon={<FiberManualRecordIcon sx={{ fontSize: 14, color: "#f44336", animation: "pulse 1.5s infinite" }} />}
            label="Online Live"
            sx={{ background: "#ffebee", color: "#c62828", fontWeight: 600 }}
          />
        </Box>

        <Box sx={{ display: "flex", gap: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Box ref={videoContainerRef} sx={{ position: "relative", background: "#000", height: "75vh", borderRadius: 4, overflow: "hidden" }}>
              <Box ref={tutorVideoRef} sx={{ width: "100%", height: "100%", bgcolor: "#1a1a1a", display: "flex", alignItems: "center", justifyContent: "center", "& video": { width: "100% !important", height: "100% !important", objectFit: "contain", position: "absolute", top: 0, left: 0 } }}>
                {!tutorUser && <Typography color="#666" sx={{ zIndex: 1 }}>Waiting for Tutor to join...</Typography>}
              </Box>

              {tutorUser && !tutorInfo.hasVideo && (
                <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#1a1a1a", zIndex: 2 }}>
                  <Box sx={{ textAlign: "center" }}>
                    <Avatar sx={{ width: 90, height: 90, bgcolor: "#2196f3", fontSize: 36, mx: "auto", mb: 1 }}>{resolvedTutorName.charAt(0).toUpperCase()}</Avatar>
                    <Typography color="#aaa" variant="caption">{resolvedTutorName} · Camera Off</Typography>
                  </Box>
                </Box>
              )}

              <Box sx={{ position: "absolute", top: 16, left: 16, background: "rgba(0,0,0,0.65)", color: "#fff", borderRadius: 2, px: 1.5, py: 0.5, fontSize: 12, zIndex: 11, display: "flex", alignItems: "center", gap: 1 }}>
                <FiberManualRecordIcon sx={{ fontSize: 10, color: tutorUser ? "#4caf50" : "#9e9e9e" }} />
                {resolvedTutorName} (Tutor){tutorUser && !tutorInfo.hasAudio ? " · Muted" : ""}
              </Box>

              <Box sx={{ position: "absolute", bottom: 100, right: 20, width: 200, height: 150, borderRadius: 2, border: "2px solid #fff", bgcolor: "#333", overflow: "hidden", zIndex: 10, opacity: cameraOff ? 0 : 1, pointerEvents: cameraOff ? "none" : "auto", transition: "opacity 0.2s" }}>
                <Box ref={localVideoRef} sx={{ width: "100%", height: "100%", "& video": { width: "100% !important", height: "100% !important", objectFit: "cover", transform: "scaleX(-1)" } }} />
                <Box sx={{ position: "absolute", bottom: 0, left: 0, width: "100%", px: 1, py: 0.3, background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)", color: "#fff", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {studentName}{muted ? " · Muted" : ""}
                </Box>
              </Box>

              {cameraOff && (
                <Box sx={{ position: "absolute", bottom: 100, right: 20, width: 200, height: 150, borderRadius: 2, border: "2px solid #555", bgcolor: "#2a2a2a", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 1 }}>
                  <Avatar sx={{ bgcolor: "#f97316", width: 44, height: 44 }}>{studentName.charAt(0).toUpperCase()}</Avatar>
                  <Typography sx={{ color: "#888", fontSize: 11 }}>Cam Off</Typography>
                </Box>
              )}

              <Box sx={{ position: "absolute", bottom: 25, left: "50%", transform: "translateX(-50%)", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)", borderRadius: 6, px: 3, py: 1, display: "flex", gap: 2, zIndex: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
                <Tooltip title={muted ? "Unmute" : "Mute"}>
                  <IconButton onClick={toggleMic} sx={{ bgcolor: muted ? "rgba(244,67,54,0.1)" : "transparent" }}>
                    {muted ? <MicOffIcon color="error" /> : <MicIcon />}
                  </IconButton>
                </Tooltip>
                <Tooltip title={cameraOff ? "Start Camera" : "Stop Camera"}>
                  <IconButton onClick={toggleCamera} sx={{ bgcolor: cameraOff ? "rgba(244,67,54,0.1)" : "transparent" }}>
                    {cameraOff ? <VideocamOffIcon color="error" /> : <VideocamIcon />}
                  </IconButton>
                </Tooltip>
                <Tooltip title="Leave Class">
                  <IconButton onClick={handleEndCall} sx={{ background: "#f44336", color: "#fff", "&:hover": { background: "#d32f2f" } }}>
                    <CallEndIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Chat">
                  <IconButton onClick={() => setTabValue(1)}><ChatIcon /></IconButton>
                </Tooltip>
                <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
                  <IconButton onClick={toggleFullscreen}>
                    {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Box>

          <Box sx={{ width: 320, background: "#fff", borderRadius: 4, height: "75vh", display: "flex", flexDirection: "column", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ borderBottom: 1, borderColor: "divider" }}>
              <Tab icon={<PeopleIcon />} label="Class" iconPosition="start" sx={{ minHeight: 48 }} />
              <Tab icon={<ChatIcon />}   label="Chat"  iconPosition="start" sx={{ minHeight: 48 }} />
            </Tabs>

            <Box sx={{ p: 2, flex: 1, overflowY: "auto" }}>
              {tabValue === 0 && (
                <>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1, p: 1.5, borderRadius: 2, bgcolor: "#fff3e0", border: "1px solid #f97316" }}>
                    <Badge overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }} variant="dot" color="success">
                      <Avatar sx={{ bgcolor: "#F97316" }}>{studentName.charAt(0).toUpperCase()}</Avatar>
                    </Badge>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={600} noWrap>{studentName} (You)</Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>{studentEmail || "Connected"}</Typography>
                    </Box>
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <Tooltip title={muted ? "Muted" : "Mic On"}>
                        {muted ? <MicOffIcon sx={{ fontSize: 18, color: "#f44336" }} /> : <MicIcon sx={{ fontSize: 18, color: "#4caf50" }} />}
                      </Tooltip>
                      <Tooltip title={cameraOff ? "Camera Off" : "Camera On"}>
                        {cameraOff ? <VideocamOffIcon sx={{ fontSize: 18, color: "#f44336" }} /> : <VideocamIcon sx={{ fontSize: 18, color: "#4caf50" }} />}
                      </Tooltip>
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  {tutorUser ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, p: 1.5, borderRadius: 2, bgcolor: "#e3f2fd", border: "1px solid #90caf9" }}>
                      <Badge overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }} variant="dot" sx={{ "& .MuiBadge-badge": { backgroundColor: "#44b700", boxShadow: "0 0 0 2px #fff" } }}>
                        <Avatar sx={{ bgcolor: "#2196f3" }}>{resolvedTutorName.charAt(0).toUpperCase()}</Avatar>
                      </Badge>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>{resolvedTutorName} (Tutor)</Typography>
                        <Typography variant="caption" color="text.secondary">{tutorInfo.joinTime ? `Joined ${tutorInfo.joinTime}` : "In Class"}</Typography>
                      </Box>
                      <Box sx={{ display: "flex", gap: 0.5 }}>
                        <Tooltip title={tutorInfo.hasAudio ? "Mic On" : "Muted"}>
                          {tutorInfo.hasAudio ? <MicIcon sx={{ fontSize: 18, color: "#4caf50" }} /> : <MicOffIcon sx={{ fontSize: 18, color: "#f44336" }} />}
                        </Tooltip>
                        <Tooltip title={tutorInfo.hasVideo ? "Camera On" : "Camera Off"}>
                          {tutorInfo.hasVideo ? <VideocamIcon sx={{ fontSize: 18, color: "#4caf50" }} /> : <VideocamOffIcon sx={{ fontSize: 18, color: "#f44336" }} />}
                        </Tooltip>
                      </Box>
                    </Box>
                  ) : (
                    <Box sx={{ textAlign: "center", mt: 4, p: 3, bgcolor: "#f9f9f9", borderRadius: 2 }}>
                      <PeopleIcon sx={{ fontSize: 48, color: "#bdbdbd", mb: 1 }} />
                      <Typography color="text.secondary" variant="body2">Waiting for {resolvedTutorName} to join...</Typography>
                    </Box>
                  )}
                </>
              )}
              {tabValue === 1 && (
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 2 }}>
                  <ChatIcon sx={{ fontSize: 40, color: "#bdbdbd" }} />
                  <Typography variant="body2" color="text.secondary">Chat features coming soon.</Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>
      <style>{`@keyframes pulse{0%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.2)}100%{opacity:1;transform:scale(1)}}`}</style>
    </Box>
  );
};

export default OnlineLive;