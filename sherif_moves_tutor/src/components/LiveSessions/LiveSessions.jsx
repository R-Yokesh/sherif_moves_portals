import React, { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box, Typography, Chip, Tabs, Tab, IconButton, Alert, Button,
  Avatar, ListItem, ListItemAvatar, ListItemText, Badge, Tooltip,
} from "@mui/material";
import FiberManualRecordIcon   from "@mui/icons-material/FiberManualRecord";
import MicIcon                 from "@mui/icons-material/Mic";
import MicOffIcon              from "@mui/icons-material/MicOff";
import VideocamIcon            from "@mui/icons-material/Videocam";
import VideocamOffIcon         from "@mui/icons-material/VideocamOff";
import CallEndIcon             from "@mui/icons-material/CallEnd";
import ChatIcon                from "@mui/icons-material/Chat";
import PeopleIcon              from "@mui/icons-material/People";
import FullscreenIcon          from "@mui/icons-material/Fullscreen";
import FullscreenExitIcon      from "@mui/icons-material/FullscreenExit";
import PersonIcon              from "@mui/icons-material/Person";
import ArrowBackIosNewIcon     from "@mui/icons-material/ArrowBackIosNew";
import ArrowForwardIosIcon     from "@mui/icons-material/ArrowForwardIos";
import PushPinIcon             from "@mui/icons-material/PushPin";
import PushPinOutlinedIcon     from "@mui/icons-material/PushPinOutlined";
import RadioButtonCheckedIcon  from "@mui/icons-material/RadioButtonChecked";
import StopCircleIcon          from "@mui/icons-material/StopCircle";

import AgoraRTC from "agora-rtc-sdk-ng";
import { client } from "../../config/agoraClient";
import HeaderPart from "../../commonComponents/Header/HeaderPart";
import { PostAPI, GetAPI } from "../../ApiServices/ApiServices";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useSessionLock } from "../../context/SessionLockContext";
import EndSessionModal from "../../commonComponents/PopupModals/EndSessionModal";

const toastConfig = { position: "top-right", autoClose: 3000 };

const CARD_W  = 240;
const CARD_GAP = 12;

const LiveSessions = () => {
  const navigate    = useNavigate();
  const location    = useLocation();
  const sessionId   = location?.state?.sessionId;
  const sessionData = location?.state?.sessionData;
  const token       = localStorage.getItem("token");

  const tutorName  = sessionData?.tutorInfo?.tutor_name || "Tutor";
  const tutorEmail = sessionData?.tutorInfo?.email       || "";

  // ── Refs ──────────────────────────────────────────────────────────────────────
  const localVideoRef       = useRef(null);
  const videoContainerRef   = useRef(null);
  const remoteVideoRefs     = useRef({});
  const pinnedMainRef       = useRef(null);
  const tutorStripRef       = useRef(null);
  const stripRef            = useRef(null);
  const hasJoinedRef        = useRef(false);
  const localAudioRef       = useRef(null);
  const localVideoTrackRef  = useRef(null);
  const dataStreamIdRef     = useRef(null);
  const broadcastTimersRef  = useRef([]);
  const remoteUserObjRef    = useRef({});

  // ── State ─────────────────────────────────────────────────────────────────────
  const [isJoining,          setIsJoining]          = useState(true);
  const [joinError,          setJoinError]          = useState(null);
  const [muted,              setMuted]              = useState(false);
  const [cameraOff,          setCameraOff]          = useState(false);
  const [tabValue,           setTabValue]           = useState(0);
  const [isFullscreen,       setIsFullscreen]       = useState(false);
  const [remoteUsersInfo,    setRemoteUsersInfo]    = useState({});
  const [uidNameMap,         setUidNameMap]         = useState({});
  const [pinnedUid,          setPinnedUid]          = useState(null);
  const [isRecording,        setIsRecording]        = useState(false);
  // Prevents double-clicks while the start/stop API call is in-flight
  const [isRecordingLoading, setIsRecordingLoading] = useState(false);
  const [showEndModal,       setShowEndModal]       = useState(false);

  const { setSessionLocked } = useSessionLock();

  useEffect(() => {
    setSessionLocked(true);
    return () => { setSessionLocked(false); };
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("session_redirect")) {
      sessionStorage.removeItem("session_redirect");
      navigate("/dashboard");
    }
  }, [navigate]);

  useEffect(() => {
    const handleBeforeUnload = (e) => { e.preventDefault(); e.returnValue = ""; };
    const handlePageHide = (e) => {
      if (!e.persisted) {
        sessionStorage.setItem("session_redirect", "1");
        try { localAudioRef.current?.stop(); localAudioRef.current?.close(); } catch {}
        try { localVideoTrackRef.current?.stop(); localVideoTrackRef.current?.close(); } catch {}
      }
    };
    const handlePageShow = (e) => {
      if (e.persisted) {
        setTimeout(() => {
          if (localVideoTrackRef.current) {
            const target = pinnedUid ? tutorStripRef.current : localVideoRef.current;
            if (target) localVideoTrackRef.current.play(target);
          }
          Object.values(remoteUserObjRef.current).forEach((userObj) => {
            const isPinned  = userObj.uid === pinnedUid;
            const container = isPinned ? pinnedMainRef.current : remoteVideoRefs.current[userObj.uid];
            if (userObj?.videoTrack && container) userObj.videoTrack.play(container);
          });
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinnedUid]);

  useEffect(() => {
    const handlePopState = () => window.history.pushState(null, "", window.location.href);
    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const fetchParticipants = useCallback(async () => {
    try {
      await GetAPI(
        { url: `/api/session/participants?session_id=${sessionId}`, headers: { Authorization: `Bearer ${token}` } },
        (res) => {
          const list = res?.data?.participants || res?.participants || [];
          if (!list.length) return;
          setUidNameMap((prev) => {
            const updated = { ...prev };
            list.forEach((p) => { if (p.uid && p.name && !updated[p.uid]) updated[p.uid] = p.name; });
            return updated;
          });
        }
      );
    } catch { /* silent */ }
  }, [sessionId, token]);

  const ensureDataStream = useCallback(async () => {
    if (dataStreamIdRef.current !== null) return dataStreamIdRef.current;
    dataStreamIdRef.current = await client.createDataStream({ reliable: true, ordered: true });
    return dataStreamIdRef.current;
  }, []);

  const broadcastTutorName = useCallback(async () => {
    if (client.connectionState !== "CONNECTED") return;
    try {
      const streamId = await ensureDataStream();
      const payload  = JSON.stringify({ type: "USER_INFO", uid: sessionData?.uid, name: tutorName, email: tutorEmail, role: "tutor" });
      await client.sendStreamMessage(streamId, new TextEncoder().encode(payload));
    } catch (e) { console.warn("broadcastTutorName:", e); }
  }, [ensureDataStream, sessionData?.uid, tutorName, tutorEmail]);

  const broadcastWithRetries = useCallback((delays = [400, 1200, 2800, 5500]) => {
    broadcastTimersRef.current.forEach(clearTimeout);
    broadcastTimersRef.current = delays.map((ms) => setTimeout(broadcastTutorName, ms));
  }, [broadcastTutorName]);

  const doCleanup = useCallback(async () => {
    broadcastTimersRef.current.forEach(clearTimeout);
    try {
      if (localAudioRef.current) { localAudioRef.current.stop(); localAudioRef.current.close(); localAudioRef.current = null; }
      if (localVideoTrackRef.current) { localVideoTrackRef.current.stop(); localVideoTrackRef.current.close(); localVideoTrackRef.current = null; }
      if (client.connectionState === "CONNECTED") await client.leave();
    } catch (e) { console.error("Cleanup error:", e); }
  }, []);

  // ── JOIN ──────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (hasJoinedRef.current) return;
    hasJoinedRef.current = true;
    const init = async () => {
      try {
        if (!sessionData?.appId) throw new Error("Missing session data");
        const { appId, channelName, rtcToken, uid } = sessionData;
        if (client.connectionState !== "DISCONNECTED") await client.leave();
        await client.join(appId, channelName, rtcToken, uid);
        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack();
        const videoTrack = await AgoraRTC.createCameraVideoTrack();
        localAudioRef.current      = audioTrack;
        localVideoTrackRef.current = videoTrack;
        await client.publish([audioTrack, videoTrack]);
        setTimeout(() => { if (localVideoRef.current) videoTrack.play(localVideoRef.current); }, 100);
        broadcastWithRetries();
        setIsJoining(false);
      } catch (err) {
        console.error("Agora join error:", err);
        const msg = err?.message?.includes("token") ? "Session token expired. Please start again." : "Failed to join session.";
        setJoinError(msg);
        toast.error(msg, toastConfig);
        setIsJoining(false);
      }
    };
    init();
    return () => { doCleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onStreamMessage = (uid, data) => {
      try {
        const msg = JSON.parse(new TextDecoder().decode(data));
        if (msg.type === "USER_INFO" && msg.name) {
          const key = msg.uid ?? uid;
          setUidNameMap((prev) => prev[key] === msg.name ? prev : { ...prev, [key]: msg.name });
        }
        if (msg.type === "REQUEST_INFO") broadcastTutorName();
      } catch { /* ignore */ }
    };
    client.on("stream-message", onStreamMessage);
    return () => { client.off("stream-message", onStreamMessage); };
  }, [broadcastTutorName]);

  useEffect(() => {
    const onPublished = async (user, mediaType) => {
      await client.subscribe(user, mediaType);
      remoteUserObjRef.current[user.uid] = user;
      setRemoteUsersInfo((prev) => ({
        ...prev,
        [user.uid]: {
          ...prev[user.uid],
          uid:      user.uid,
          hasAudio: mediaType === "audio" ? true  : (prev[user.uid]?.hasAudio ?? false),
          hasVideo: mediaType === "video" ? true  : (prev[user.uid]?.hasVideo ?? false),
          joinTime: prev[user.uid]?.joinTime || new Date().toLocaleTimeString(),
        },
      }));
      if (mediaType === "video") {
        setTimeout(() => {
          setPinnedUid((currentPin) => {
            const isPinned  = user.uid === currentPin;
            const container = isPinned ? pinnedMainRef.current : remoteVideoRefs.current[user.uid];
            if (container && user.videoTrack) user.videoTrack.play(container);
            return currentPin;
          });
        }, 150);
      }
      if (mediaType === "audio") { user.audioTrack?.play(); }
    };
    const onUnpublished = (user, mediaType) => {
      setRemoteUsersInfo((prev) => ({
        ...prev,
        [user.uid]: {
          ...prev[user.uid],
          hasAudio: mediaType === "audio" ? false : (prev[user.uid]?.hasAudio ?? false),
          hasVideo: mediaType === "video" ? false : (prev[user.uid]?.hasVideo ?? false),
        },
      }));
    };
    const onJoined = (user) => {
      remoteUserObjRef.current[user.uid] = user;
      setRemoteUsersInfo((prev) => ({
        ...prev,
        [user.uid]: prev[user.uid] ?? { uid: user.uid, hasAudio: false, hasVideo: false, joinTime: new Date().toLocaleTimeString() },
      }));
      broadcastWithRetries([300, 1000, 2500]);
      fetchParticipants();
    };
    const onLeft = (user) => {
      delete remoteUserObjRef.current[user.uid];
      setPinnedUid((cur) => cur === user.uid ? null : cur);
      setRemoteUsersInfo((prev) => { const next = { ...prev }; delete next[user.uid]; return next; });
    };
    client.on("user-published",   onPublished);
    client.on("user-unpublished", onUnpublished);
    client.on("user-joined",      onJoined);
    client.on("user-left",        onLeft);
    return () => {
      client.off("user-published",   onPublished);
      client.off("user-unpublished", onUnpublished);
      client.off("user-joined",      onJoined);
      client.off("user-left",        onLeft);
    };
  }, [broadcastWithRetries, fetchParticipants]);

  useEffect(() => {
    Object.values(remoteUsersInfo).forEach((info) => {
      if (!info.hasVideo) return;
      const userObj   = remoteUserObjRef.current[info.uid];
      const isPinned  = info.uid === pinnedUid;
      const container = isPinned ? pinnedMainRef.current : remoteVideoRefs.current[info.uid];
      if (userObj?.videoTrack && container) userObj.videoTrack.play(container);
    });
  }, [remoteUsersInfo, pinnedUid]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localVideoTrackRef.current) {
        const target = pinnedUid ? tutorStripRef.current : localVideoRef.current;
        if (target) localVideoTrackRef.current.play(target);
      }
      Object.values(remoteUserObjRef.current).forEach((userObj) => {
        if (!userObj?.videoTrack) return;
        const isPinned  = userObj.uid === pinnedUid;
        const container = isPinned ? pinnedMainRef.current : remoteVideoRefs.current[userObj.uid];
        if (container) userObj.videoTrack.play(container);
      });
    }, 150);
    return () => clearTimeout(timer);
  }, [pinnedUid]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener("fullscreenchange",       onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange",       onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (isFullscreen) document.exitFullscreen?.();
    else videoContainerRef.current?.requestFullscreen?.();
  };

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

  // ── Server-side recording: START ──────────────────────────────────────────────
  // Sends session_id to the backend which triggers Agora Cloud Recording.
  // The backend acquires a resourceId, starts the recording, and stores the
  // sid + resourceId internally for later use when stopping.
  const startRecording = useCallback(async () => {
    setIsRecordingLoading(true);
    try {
      await PostAPI(
        {
          url: "/session/start_recording",
          data: { session_id: sessionId },
          headers: { Authorization: `Bearer ${token}` },
        },
        () => {
          setIsRecording(true);
          toast.success("Recording started", { ...toastConfig, autoClose: 2000 });
        }
      );
    } catch {
      toast.error("Failed to start recording", toastConfig);
    } finally {
      setIsRecordingLoading(false);
    }
  }, [sessionId, token]);

  // ── Server-side recording: STOP ───────────────────────────────────────────────
  // Tells the backend to stop the Agora Cloud Recording job. The video is then
  // processed and stored server-side. videoUrl in the response will be populated
  // once Agora finishes processing (may be null immediately after stop).
  const stopRecording = useCallback(async () => {
    setIsRecordingLoading(true);
    try {
      await PostAPI(
        {
          url: "/session/stop_recording",
          data: { session_id: sessionId },
          headers: { Authorization: `Bearer ${token}` },
        },
        () => {
          setIsRecording(false);
          toast.success("Recording stopped — video will be available shortly.", { ...toastConfig, autoClose: 4000 });
        }
      );
    } catch {
      toast.error("Failed to stop recording", toastConfig);
      setIsRecording(false); // reset UI even on error so button doesn't stay stuck
    } finally {
      setIsRecordingLoading(false);
    }
  }, [sessionId, token]);

  // Toggle used by the Record button — blocks double-clicks via isRecordingLoading
  const toggleRecording = useCallback(async () => {
    if (isRecordingLoading) return;
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  }, [isRecording, isRecordingLoading, startRecording, stopRecording]);

  // ── End call: stop recording first (if active), then session, then cleanup ────
  const handleEndCall = async () => {
    // Stop cloud recording before ending so the backend can cleanly finalise the job
    if (isRecording) {
      await stopRecording();
    }
    try {
      await PostAPI(
        { url: "/session/stop", data: { session_id: sessionId }, headers: { Authorization: `Bearer ${token}` } },
        () => toast.success("Session Ended", toastConfig)
      );
    } catch { toast.error("Failed to stop session", toastConfig); }
    await doCleanup();
    navigate("/dashboard");
  };

  const handlePinToggle = useCallback((uid) => {
    setPinnedUid((cur) => cur === uid ? null : uid);
  }, []);

  const scrollStripLeft  = () => stripRef.current?.scrollBy({ left: -(CARD_W + CARD_GAP), behavior: "smooth" });
  const scrollStripRight = () => stripRef.current?.scrollBy({ left:  (CARD_W + CARD_GAP), behavior: "smooth" });

  const remoteInfoList = Object.values(remoteUsersInfo);
  const stripList      = pinnedUid ? remoteInfoList.filter((i) => i.uid !== pinnedUid) : remoteInfoList;
  const showArrows     = (pinnedUid ? stripList.length + 1 : stripList.length) >= 3;

  if (isJoining) {
    return (
      <Box>
        <HeaderPart />
        <Box sx={{ height: "80vh", display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 2 }}>
          <Typography>Joining Session...</Typography>
          <Box sx={{ width: 40, height: 40, borderRadius: "50%", border: "3px solid #f97316", borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
          <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        </Box>
      </Box>
    );
  }

  if (joinError) {
    return (
      <Box>
        <HeaderPart />
        <Box sx={{ p: 3 }}>
          <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>}>
            {joinError}
          </Alert>
        </Box>
      </Box>
    );
  }

  const pinnedInfo         = pinnedUid ? remoteUsersInfo[pinnedUid] : null;
  const pinnedResolvedName = pinnedUid ? (uidNameMap[pinnedUid] || `Student ${pinnedUid}`) : null;

  return (
    <Box>
      <HeaderPart />
      <ToastContainer />
      <Box sx={{ background: "#f5f6f8", minHeight: "100vh", p: 3 }}>

        <Box sx={{ background: "#fff", borderRadius: 3, p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography>Session ID <b>{sessionId}</b></Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {isRecording && (
              <Chip
                icon={<FiberManualRecordIcon sx={{ fontSize: 12, color: "#f44336", animation: "recPulse 1.2s ease-in-out infinite" }} />}
                label="REC"
                size="small"
                sx={{ background: "#ffebee", color: "#c62828", fontWeight: 700, fontSize: 11, border: "1px solid #ef9a9a", letterSpacing: 1 }}
              />
            )}
            <Chip
              icon={<FiberManualRecordIcon sx={{ fontSize: 14, color: "#f44336", animation: "pulse 1.5s infinite" }} />}
              label="Online Live"
              sx={{ background: "#ffebee", color: "#c62828", fontWeight: 600 }}
            />
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 3, alignItems: "flex-start" }}>
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>

            <Box ref={videoContainerRef} sx={{ position: "relative", background: "#000", height: "60vh", borderRadius: 4, overflow: "hidden" }}>

              {!pinnedUid && (
                <>
                  <Box ref={localVideoRef} sx={{ width: "100%", height: "100%", bgcolor: "#1a1a1a", "& video": { width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" } }} />
                  {cameraOff && (
                    <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "#1a1a1a", zIndex: 2 }}>
                      <Avatar sx={{ width: 100, height: 100, bgcolor: "#f97316" }}><PersonIcon sx={{ fontSize: 56 }} /></Avatar>
                    </Box>
                  )}
                  <Box sx={{ position: "absolute", top: 16, left: 16, background: "rgba(0,0,0,0.6)", color: "#fff", borderRadius: 2, px: 1.5, py: 0.5, fontSize: 12, zIndex: 10, display: "flex", alignItems: "center", gap: 1 }}>
                    <FiberManualRecordIcon sx={{ fontSize: 10, color: "#4caf50" }} />
                    {tutorName} (Host){muted ? " · Muted" : ""}{cameraOff ? " · Cam Off" : ""}
                  </Box>
                </>
              )}

              {pinnedUid && (
                <>
                  <Box ref={pinnedMainRef} sx={{ width: "100%", height: "100%", bgcolor: "#1a1a1a", "& video": { width: "100%", height: "100%", objectFit: "cover" } }} />
                  {pinnedInfo && !pinnedInfo.hasVideo && (
                    <Box sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", bgcolor: "#1a1a1a", zIndex: 2, gap: 1 }}>
                      <Avatar sx={{ width: 100, height: 100, bgcolor: "#2196f3", fontSize: 38, fontWeight: 700 }}>
                        {pinnedResolvedName?.charAt(0).toUpperCase() || "S"}
                      </Avatar>
                      <Typography sx={{ color: "#888", fontSize: 12, display: "flex", alignItems: "center", gap: 0.5 }}>
                        <VideocamOffIcon sx={{ fontSize: 14 }} /> Camera Off
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ position: "absolute", top: 16, left: 16, background: "rgba(0,0,0,0.6)", color: "#fff", borderRadius: 2, px: 1.5, py: 0.5, fontSize: 12, zIndex: 10, display: "flex", alignItems: "center", gap: 1 }}>
                    <FiberManualRecordIcon sx={{ fontSize: 10, color: "#4caf50" }} />
                    {pinnedResolvedName} (Pinned)
                    {pinnedInfo && !pinnedInfo.hasAudio ? " · Muted" : ""}
                    {pinnedInfo && !pinnedInfo.hasVideo ? " · Cam Off" : ""}
                  </Box>
                  <Tooltip title="Unpin student">
                    <IconButton onClick={() => setPinnedUid(null)} sx={{ position: "absolute", top: 12, right: 12, zIndex: 10, bgcolor: "rgba(249,115,22,0.85)", color: "#fff", "&:hover": { bgcolor: "#f97316" } }}>
                      <PushPinIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                </>
              )}

              {/* Controls bar */}
              <Box sx={{ position: "absolute", bottom: 20, left: 0, right: 0, display: "flex", justifyContent: "center", px: 2, zIndex: 10, pointerEvents: "none" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0, background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)", borderRadius: "40px", px: 2, py: "6px", boxShadow: "0 4px 20px rgba(0,0,0,0.2)", pointerEvents: "auto" }}>

                  <Tooltip title={muted ? "Unmute" : "Mute"}>
                    <IconButton onClick={toggleMic} sx={{ bgcolor: muted ? "rgba(244,67,54,0.1)" : "transparent", mx: 0.5 }}>
                      {muted ? <MicOffIcon sx={{ color: "#f44336" }} /> : <MicIcon />}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title={cameraOff ? "Turn On Camera" : "Turn Off Camera"}>
                    <IconButton onClick={toggleCamera} sx={{ bgcolor: cameraOff ? "rgba(244,67,54,0.1)" : "transparent", mx: 0.5 }}>
                      {cameraOff ? <VideocamOffIcon sx={{ color: "#f44336" }} /> : <VideocamIcon />}
                    </IconButton>
                  </Tooltip>

                  <Box sx={{ width: "1px", height: 28, bgcolor: "rgba(0,0,0,0.12)", mx: 1.5, flexShrink: 0 }} />

                  {/* ── Record button — shows spinner while API is in-flight ──────── */}
                  <Tooltip title={isRecordingLoading ? "Please wait..." : isRecording ? "Stop recording" : "Start recording"}>
                    <Box
                      onClick={toggleRecording}
                      sx={{
                        display: "flex", alignItems: "center", gap: 0.8,
                        cursor: isRecordingLoading ? "not-allowed" : "pointer",
                        userSelect: "none",
                        opacity: isRecordingLoading ? 0.65 : 1,
                        bgcolor: isRecording ? "rgba(244,67,54,0.08)" : "rgba(0,0,0,0.04)",
                        border: isRecording ? "1px solid rgba(244,67,54,0.4)" : "1px solid rgba(0,0,0,0.12)",
                        borderRadius: "20px",
                        px: 1.5, py: 0.6, mx: 0.5,
                        transition: "all 0.2s",
                        "&:hover": { bgcolor: isRecordingLoading ? undefined : isRecording ? "rgba(244,67,54,0.15)" : "rgba(0,0,0,0.08)" },
                        position: "relative",
                      }}
                    >
                      {isRecording && !isRecordingLoading && (
                        <Box sx={{ position: "absolute", inset: -2, borderRadius: "22px", border: "1.5px solid #f44336", animation: "recRipple 1.4s ease-out infinite", pointerEvents: "none" }} />
                      )}
                      {isRecordingLoading
                        ? <Box sx={{ width: 20, height: 20, borderRadius: "50%", border: "2px solid #ccc", borderTopColor: "#f97316", animation: "spin 0.8s linear infinite", flexShrink: 0 }} />
                        : isRecording
                          ? <StopCircleIcon sx={{ fontSize: 20, color: "#f44336" }} />
                          : <RadioButtonCheckedIcon sx={{ fontSize: 20, color: "#9e9e9e" }} />
                      }
                      <Typography sx={{ fontSize: 12, fontWeight: 600, lineHeight: 1, color: isRecording ? "#f44336" : "#757575", letterSpacing: "0.3px" }}>
                        {isRecordingLoading
                          ? (isRecording ? "Stopping..." : "Starting...")
                          : isRecording ? "Stop REC" : "Record"
                        }
                      </Typography>
                    </Box>
                  </Tooltip>

                  <Box sx={{ width: "1px", height: 28, bgcolor: "rgba(0,0,0,0.12)", mx: 1.5, flexShrink: 0 }} />

                  <Tooltip title="End Session">
                    <IconButton onClick={() => setShowEndModal(true)} sx={{ bgcolor: "#f44336", color: "#fff", mx: 0.5, "&:hover": { bgcolor: "#d32f2f" } }}>
                      <CallEndIcon />
                    </IconButton>
                  </Tooltip>

                  <Box sx={{ width: "1px", height: 28, bgcolor: "rgba(0,0,0,0.12)", mx: 1.5, flexShrink: 0 }} />

                  <Tooltip title="Chat">
                    <IconButton onClick={() => setTabValue(1)} sx={{ mx: 0.5 }}>
                      <ChatIcon />
                    </IconButton>
                  </Tooltip>

                  <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}>
                    <IconButton onClick={toggleFullscreen} sx={{ mx: 0.5, display: { xs: "none", sm: "flex" } }}>
                      {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>

            {/* Student strip */}
            {remoteInfoList.length > 0 && !isFullscreen && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {showArrows && (
                  <IconButton onClick={scrollStripLeft} size="small" sx={{ flexShrink: 0, bgcolor: "#fff", border: "1px solid #e0e0e0", borderRadius: 2, boxShadow: "0 1px 4px rgba(0,0,0,0.1)", "&:hover": { bgcolor: "#f5f5f5", borderColor: "#bdbdbd" }, width: 36, height: 36 }}>
                    <ArrowBackIosNewIcon sx={{ fontSize: 16, color: "#616161" }} />
                  </IconButton>
                )}
                <Box sx={{ flex: 1, minWidth: 0, overflow: "hidden", borderRadius: 2 }}>
                  <Box ref={stripRef} sx={{ display: "flex", gap: `${CARD_GAP}px`, overflowX: "auto", px: "4px", py: "4px", "&::-webkit-scrollbar": { display: "none" }, msOverflowStyle: "none", scrollBehavior: "smooth" }}>
                    {pinnedUid && (
                      <Box sx={{ width: CARD_W, height: 140, minWidth: CARD_W, borderRadius: 3, overflow: "hidden", backgroundColor: "#1a1a1a", position: "relative", boxShadow: "0 6px 16px rgba(0,0,0,0.35)", border: "2px solid #f97316", "& video": { width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" } }}>
                        <Box ref={tutorStripRef} sx={{ width: "100%", height: "100%" }} />
                        {cameraOff && (
                          <Box sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", bgcolor: "#2a2a2a", gap: 0.5 }}>
                            <Avatar sx={{ width: 52, height: 52, bgcolor: "#f97316", fontSize: 20, fontWeight: 700 }}>{tutorName.charAt(0).toUpperCase()}</Avatar>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, mt: 0.5 }}>
                              <VideocamOffIcon sx={{ fontSize: 11, color: "#888" }} />
                              <Typography sx={{ fontSize: 10, color: "#888" }}>Cam Off</Typography>
                            </Box>
                          </Box>
                        )}
                        {muted && (
                          <Box sx={{ position: "absolute", top: 8, right: 8, bgcolor: "#f44336", borderRadius: "50%", p: 0.4, display: "flex", zIndex: 2 }}>
                            <MicOffIcon sx={{ fontSize: 14, color: "#fff" }} />
                          </Box>
                        )}
                        <Box sx={{ position: "absolute", bottom: 0, left: 0, width: "100%", px: 1, py: 0.5, zIndex: 2, background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)", color: "#fff", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {tutorName} (You · Host)
                        </Box>
                        <Box sx={{ position: "absolute", top: 8, left: 8, bgcolor: "#f97316", borderRadius: 1, px: 0.8, py: 0.3, zIndex: 2 }}>
                          <Typography sx={{ fontSize: 10, color: "#fff", fontWeight: 700, lineHeight: 1 }}>HOST</Typography>
                        </Box>
                      </Box>
                    )}
                    {stripList.map((info) => {
                      const resolvedName = uidNameMap[info.uid];
                      const displayName  = resolvedName || `Student ${info.uid}`;
                      const avatarLetter = resolvedName ? resolvedName.charAt(0).toUpperCase() : "S";
                      return (
                        <Box key={info.uid} onClick={() => handlePinToggle(info.uid)} sx={{ width: CARD_W, height: 140, minWidth: CARD_W, borderRadius: 3, overflow: "hidden", backgroundColor: "#1a1a1a", position: "relative", boxShadow: "0 6px 16px rgba(0,0,0,0.35)", border: "2px solid rgba(255,255,255,0.1)", cursor: "pointer", transition: "border-color 0.2s, transform 0.2s", "&:hover": { borderColor: "#f97316", transform: "scale(1.03)" }, "& video": { width: "100%", height: "100%", objectFit: "cover" } }}>
                          <Box ref={(el) => { remoteVideoRefs.current[info.uid] = el; }} sx={{ width: "100%", height: "100%" }} />
                          {!info.hasVideo && (
                            <Box sx={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", bgcolor: "#2a2a2a", gap: 0.5 }}>
                              <Avatar sx={{ width: 52, height: 52, bgcolor: "#2196f3", fontSize: 20, fontWeight: 700 }}>{avatarLetter}</Avatar>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.4, mt: 0.5 }}>
                                <VideocamOffIcon sx={{ fontSize: 11, color: "#888" }} />
                                <Typography sx={{ fontSize: 10, color: "#888" }}>Cam Off</Typography>
                              </Box>
                            </Box>
                          )}
                          {!info.hasAudio && (
                            <Box sx={{ position: "absolute", top: 8, right: 8, bgcolor: "#f44336", borderRadius: "50%", p: 0.4, display: "flex", zIndex: 2 }}>
                              <MicOffIcon sx={{ fontSize: 14, color: "#fff" }} />
                            </Box>
                          )}
                          <Box sx={{ position: "absolute", top: 8, left: 8, zIndex: 3, opacity: 0, transition: "opacity 0.2s", ".MuiBox-root:hover > &": { opacity: 1 }, bgcolor: "rgba(0,0,0,0.55)", borderRadius: "50%", p: 0.4, display: "flex" }}>
                            <PushPinOutlinedIcon sx={{ fontSize: 14, color: "#fff" }} />
                          </Box>
                          <Box sx={{ position: "absolute", bottom: 0, left: 0, width: "100%", px: 1, py: 0.5, zIndex: 2, background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)", color: "#fff", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {displayName}{!info.hasVideo ? " · Cam Off" : ""}{!info.hasAudio ? " · Muted" : ""}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
                {showArrows && (
                  <IconButton onClick={scrollStripRight} size="small" sx={{ flexShrink: 0, bgcolor: "#fff", border: "1px solid #e0e0e0", borderRadius: 2, boxShadow: "0 1px 4px rgba(0,0,0,0.1)", "&:hover": { bgcolor: "#f5f5f5", borderColor: "#bdbdbd" }, width: 36, height: 36 }}>
                    <ArrowForwardIosIcon sx={{ fontSize: 16, color: "#616161" }} />
                  </IconButton>
                )}
              </Box>
            )}
          </Box>

          {/* Sidebar */}
          <Box sx={{ width: 320, minWidth: 320, flexShrink: 0, background: "#fff", borderRadius: 4, height: "75vh", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 2px 10px rgba(0,0,0,0.05)" }}>
            <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ borderBottom: 1, borderColor: "divider" }}>
              <Tab icon={<PeopleIcon />} label={`Participants (${remoteInfoList.length + 1})`} iconPosition="start" sx={{ minHeight: 48, fontSize: 13 }} />
              <Tab icon={<ChatIcon />} label="Chat" iconPosition="start" sx={{ minHeight: 48 }} />
            </Tabs>
            <Box sx={{ p: 2, flex: 1, overflowY: "auto" }}>
              {tabValue === 0 && (
                <>
                  <ListItem sx={{ bgcolor: "#fff3e0", borderRadius: 2, mb: 2, border: "1px solid #f97316" }}>
                    <ListItemAvatar>
                      <Badge overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }} variant="dot" sx={{ "& .MuiBadge-badge": { backgroundColor: "#44b700", boxShadow: "0 0 0 2px #fff" } }}>
                        <Avatar sx={{ bgcolor: "#f97316", fontWeight: 700 }}>{tutorName.charAt(0).toUpperCase()}</Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={`${tutorName} (You · Host)`}
                      secondary={tutorEmail || "Connected"}
                      primaryTypographyProps={{ fontWeight: 600, noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                    />
                    <Box sx={{ display: "flex", gap: 0.5 }}>
                      <Tooltip title={muted ? "Muted" : "Mic On"}>
                        {muted ? <MicOffIcon sx={{ fontSize: 18, color: "#f44336" }} /> : <MicIcon sx={{ fontSize: 18, color: "#4caf50" }} />}
                      </Tooltip>
                      <Tooltip title={cameraOff ? "Camera Off" : "Camera On"}>
                        {cameraOff ? <VideocamOffIcon sx={{ fontSize: 18, color: "#f44336" }} /> : <VideocamIcon sx={{ fontSize: 18, color: "#4caf50" }} />}
                      </Tooltip>
                    </Box>
                  </ListItem>

                  {remoteInfoList.map((info) => {
                    const resolvedName = uidNameMap[info.uid];
                    const displayName  = resolvedName || `Student ${info.uid}`;
                    const avatarLetter = resolvedName ? resolvedName.charAt(0).toUpperCase() : "S";
                    const isPinned     = info.uid === pinnedUid;
                    return (
                      <ListItem key={info.uid} sx={{ borderRadius: 2, mb: 1, border: isPinned ? "1px solid #f97316" : "1px solid #f0f0f0", bgcolor: isPinned ? "#fff3e0" : "transparent", "&:hover": { bgcolor: isPinned ? "#ffe0b2" : "#f5f5f5" } }}>
                        <ListItemAvatar>
                          <Badge overlap="circular" anchorOrigin={{ vertical: "bottom", horizontal: "right" }} variant="dot" sx={{ "& .MuiBadge-badge": { backgroundColor: "#44b700", boxShadow: "0 0 0 2px #fff" } }}>
                            <Avatar sx={{ bgcolor: "#2196f3", fontWeight: 700 }}>{avatarLetter}</Avatar>
                          </Badge>
                        </ListItemAvatar>
                        <ListItemText primary={displayName} secondary={`Joined ${info.joinTime || "just now"}`} primaryTypographyProps={{ fontWeight: 600, noWrap: true }} />
                        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                          <Tooltip title={info.hasAudio ? "Mic On" : "Muted"}>
                            {info.hasAudio ? <MicIcon sx={{ fontSize: 18, color: "#4caf50" }} /> : <MicOffIcon sx={{ fontSize: 18, color: "#f44336" }} />}
                          </Tooltip>
                          <Tooltip title={info.hasVideo ? "Camera On" : "Camera Off"}>
                            {info.hasVideo ? <VideocamIcon sx={{ fontSize: 18, color: "#4caf50" }} /> : <VideocamOffIcon sx={{ fontSize: 18, color: "#f44336" }} />}
                          </Tooltip>
                          <Tooltip title={isPinned ? "Unpin" : "Pin to main"}>
                            <IconButton size="small" onClick={() => handlePinToggle(info.uid)} sx={{ ml: 0.5, color: isPinned ? "#f97316" : "#bdbdbd", "&:hover": { color: "#f97316" } }}>
                              {isPinned ? <PushPinIcon sx={{ fontSize: 16 }} /> : <PushPinOutlinedIcon sx={{ fontSize: 16 }} />}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </ListItem>
                    );
                  })}

                  {remoteInfoList.length === 0 && (
                    <Box sx={{ textAlign: "center", mt: 4, p: 3, bgcolor: "#f9f9f9", borderRadius: 2 }}>
                      <PeopleIcon sx={{ fontSize: 48, color: "#bdbdbd", mb: 1 }} />
                      <Typography color="text.secondary" variant="body2">Waiting for students to join...</Typography>
                    </Box>
                  )}
                </>
              )}
              {tabValue === 1 && (
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 2 }}>
                  <ChatIcon sx={{ fontSize: 48, color: "#bdbdbd" }} />
                  <Typography color="text.secondary" variant="body2">Chat feature coming soon...</Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      <EndSessionModal
        open={showEndModal}
        onClose={() => setShowEndModal(false)}
        onConfirm={async () => {
          setShowEndModal(false);
          await handleEndCall();
        }}
      />

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.6;transform:scale(1.15)} }
        @keyframes ripple { 0%{transform:scale(.8);opacity:1} 100%{transform:scale(2.4);opacity:0} }
        @keyframes recPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.25;transform:scale(1.35)} }
        @keyframes recRipple { 0%{transform:scale(1);opacity:0.75} 100%{transform:scale(1.9);opacity:0} }
        @keyframes spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
      `}</style>
    </Box>
  );
};

export default LiveSessions;