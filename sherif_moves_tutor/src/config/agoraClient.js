import AgoraRTC from "agora-rtc-sdk-ng";
export const client = AgoraRTC.createClient({ mode: "live", codec: "vp8" });
